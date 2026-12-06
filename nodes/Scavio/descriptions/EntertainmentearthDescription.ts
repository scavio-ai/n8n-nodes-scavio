import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['entertainmentearth'], operation, ...extra },
});

// Entertainment Earth (entertainmentearth.com, the US store): US only, USD. 7 operations, 1 credit each. credits_used is
// the truth. Every operation carries a 180s timeout (search and product answers take about 3 to 15 s and can reach about
// 60 s). Get Product needs an Item Number or a Product URL (if both, the same product); Get Listing needs exactly one of
// Path or URL. Filters are sent as {facet name: value or [values]}: the name is free text (an answer's
// facets[].attribute, such as Theme, Product Type or Company; not a fixed list), one row per value, rows with the same
// name become an array, a value is the plain text facets[].options[].value shows, sent as is (never split on commas:
// Monsters, Inc. stays one value; the price band $251+ keeps its plus); at most 8 names and 10 values each. On Get Deals,
// sort, page, page size, filters and availability apply to the Not Mint section only, so its options show only there.
// The backend checks these (refused inputs: 400, not charged). Country is not offered as a field: us is the only market
// and the default.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 180000, body: {} },
});

const SITE = 'Entertainment Earth (entertainmentearth.com, the US store), US only, prices in USD.';
const ONE = 'Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit.';
const PRICES =
	'Price is the price as shown by Entertainment Earth and was price a struck price shown next to it; Scavio computes no discount or saving.';
const STOCK =
	"Availability is the site's own stock words (such as In Stock, Sold Out or Estimated to Arrive in February 2027), arrival month the pre-order arrival month and year exactly as shown (the site gives no day and none is added), and stock note the site's own low-stock words.";
const ROW =
	'item number, name, URL, image, price, was price, price label, availability, arrival month, pre-order flag, stock note, ribbons, sizes, free USA shipping, company, theme, product type, collection, character, studio and special feature';
const GRID = `60, 99 or 198 per page (60 by default), with the total, has more, the site's own echo of the filters it applied and facets (attribute, label, options with value, label, count and selected; send an attribute and a value back in Filters exactly as given); one row per item (${ROW})`;
const SLOW = 'Answers can take up to about 60 seconds.';

const TEXT = '={{ String($value).trim() || undefined }}';
// Filters: one {name, value} row per value of the fixed collection, sent as {name: value} or {name: [values]} when a
// name repeats. Each value is sent whole and as typed (never split on commas); rows with an empty name or value are
// dropped.
const FILTER_ROWS =
	'={{ (() => { const rows = (($value && $value.filter) || []).map((r) => ({ name: String(r.name ?? "").trim(), value: String(r.value ?? "").trim() })).filter((r) => r.name && r.value); if (!rows.length) return undefined; const out = rows.reduce((acc, r) => { acc[r.name] = (acc[r.name] || []).concat([r.value]); return acc; }, {}); Object.keys(out).forEach((k) => { if (out[k].length === 1) out[k] = out[k][0]; }); return out; })() }}';

const SORTS = [
	{ name: 'Best Sellers', value: 'best_sellers' },
	{ name: 'Hot Off The Truck', value: 'hot_off_the_truck' },
	{ name: 'Name: A to Z', value: 'name_asc' },
	{ name: 'Name: Z to A', value: 'name_desc' },
	{ name: 'Newly Added', value: 'newly_added' },
	{ name: 'Price: High to Low', value: 'price_desc' },
	{ name: 'Price: Low to High', value: 'price_asc' },
];

const sorted = (opts: INodeProperties[]): INodeProperties[] =>
	[...opts].sort((a, b) => a.displayName.localeCompare(b.displayName));

const options = (
	name: string,
	operations: string[],
	opts: INodeProperties[],
	extra: Record<string, string[]> = {},
): INodeProperties => ({
	displayName: 'Additional Options',
	name,
	type: 'collection',
	placeholder: 'Add Option',
	default: {},
	displayOptions: show(operations, extra),
	options: sorted(opts),
});

const gridOptions = (prefix: string): INodeProperties[] => [
	{
		displayName: 'Availability',
		name: `${prefix}Availability`,
		type: 'options',
		default: 'in_stock',
		options: [
			{ name: 'In-Stock', value: 'in_stock' },
			{ name: 'Pre-Order', value: 'pre_order' },
		],
		description: "In-stock or pre-order items only, as the site's own Show switch, left out for all",
		routing: { request: { body: { availability: '={{ $value }}' } } },
	},
	{
		displayName: 'Filters',
		name: `${prefix}Filters`,
		type: 'fixedCollection',
		typeOptions: { multipleValues: true },
		placeholder: 'Add Filter',
		default: {},
		description:
			"Up to 8 filters with up to 10 values each, one value per row (rows with the same attribute are sent together and match any of their values), each exactly as an earlier answer's facets give it",
		options: [
			{
				displayName: 'Filter',
				name: 'filter',
				values: [
					{
						displayName: 'Attribute',
						name: 'name',
						type: 'string',
						default: '',
						placeholder: 'Theme',
						description:
							"The facet name as an earlier answer's facets give it, such as Theme, Product Type, Company or Character",
					},
					{
						displayName: 'Value',
						name: 'value',
						type: 'string',
						default: '',
						placeholder: 'Monsters, Inc.',
						description:
							"One value as the text that facet's options show, such as Vinyl Figures, kept whole even when it contains a comma",
					},
				],
			},
		],
		routing: { request: { body: { filters: FILTER_ROWS } } },
	},
	{
		displayName: 'Page',
		name: `${prefix}Page`,
		type: 'number',
		default: 1,
		typeOptions: { minValue: 1, maxValue: 200 },
		description: 'Page, 1 to 200',
		routing: { request: { body: { page: '={{ $value }}' } } },
	},
	{
		displayName: 'Page Size',
		name: `${prefix}PageSize`,
		type: 'options',
		default: 60,
		options: [
			{ name: '60', value: 60 },
			{ name: '99', value: 99 },
			{ name: '198', value: 198 },
		],
		description: "Items per page, one of the site's own page sizes (60 by default)",
		routing: { request: { body: { page_size: '={{ $value }}' } } },
	},
	{
		displayName: 'Sort',
		name: `${prefix}Sort`,
		type: 'options',
		default: 'best_sellers',
		options: SORTS,
		description: "One of the site's seven sorts, left out for the site's default order",
		routing: { request: { body: { sort: '={{ $value }}' } } },
	},
];

export const entertainmentearthOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['entertainmentearth'] } },
		options: [
			{
				name: 'Get Categories',
				value: 'categories',
				action: 'Get entertainment earth categories',
				description: `The site's A-Z lists of companies, themes, product types or characters (its Top 100, the full list or one letter): each category's name, item count as shown (the full list shows names without counts or images), path, URL and image, with the site's own A-Z links. Send a path to Get Listing. ${SITE} ${ONE}`,
				routing: request('/api/v1/entertainmentearth/categories'),
			},
			{
				name: 'Get Deals',
				value: 'deals',
				action: 'Get entertainment earth deals',
				description: `The site's deals page (its current offers, each with its title, path, URL, its own details text and the items it shows) or the Not Mint section (the site's discounted listing of items whose packaging is not guaranteed mint, with the struck price next to the price), sorted, filtered and paged like Search Products, ${GRID}. Sort, page, page size, filters and availability apply to the Not Mint section only. ${PRICES} ${SLOW} ${SITE} ${ONE}`,
				routing: request('/api/v1/entertainmentearth/deals'),
			},
			{
				name: 'Get Drop Zone',
				value: 'dropZone',
				action: 'Get the entertainment earth drop zone',
				description: `The site's Drop Zone calendar of upcoming product launches: status, date and time (Pacific Time) exactly as shown (the site shows no year), label (the site's own company and product type line), titles, product (item number and URL) and image. A launch that has happened carries the site's own status, such as Just Dropped, and the product it links to (send its item number to Get Product). Launch times are set and changed by the site. ${SITE} ${ONE}`,
				routing: request('/api/v1/entertainmentearth/drop-zone'),
			},
			{
				name: 'Get Listing',
				value: 'listing',
				action: 'Get an entertainment earth listing',
				description: `The items of one listing page (a theme, product type, company, character, collection or shop page, or a combination) by path or link, sorted, filtered and paged like Search Products, ${GRID}. ${PRICES} ${STOCK} A path that is not a listing is a charged 404. ${SLOW} ${SITE} ${ONE}`,
				routing: request('/api/v1/entertainmentearth/listing'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get an entertainment earth product',
				description: `One product by item number or link as its product page shows it: item number, name, URL, brand, price, was price, savings text (the site's own words, as shown), availability, arrival month, pre-order, in-stock and sold-out flags, sizes for apparel (each with its own item number), stock note, free USA shipping, mint-condition guarantee and Not Mint notice, shipping notes, UPC, company, theme, product type, character, collection, studio, age, country of origin, package size and weight, specs, breadcrumbs, see-all links, images, complete-your-collection and also-bought items. ${PRICES} ${STOCK} The site shows no reviews. A dead item number is a charged 404. ${SLOW} ${SITE} ${ONE}`,
				routing: request('/api/v1/entertainmentearth/product'),
			},
			{
				name: 'Get Search Suggestions',
				value: 'suggestions',
				action: 'Get entertainment earth search suggestions',
				description: `The search box's suggestions for what has been typed: term, type (the site's own kind: shop, theme, collection, character, company or item), count, path, URL and query. Send a path to Get Listing and an item suggestion's query to Search Products. A suggestion's count is the site's own figure and is not always the listing's total. ${SITE} ${ONE}`,
				routing: request('/api/v1/entertainmentearth/suggestions'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search entertainment earth products',
				description: `Keyword or item number search with the site's seven sorts (best sellers, price, newly added, hot off the truck, name), filters as facet names from an earlier answer and an in-stock or pre-order switch, ${GRID}. A keyword the site answers with one of its landing pages returns that page's items, named in the answer; an item number the site sends to its product returns that product's item number and URL. ${PRICES} ${STOCK} ${SLOW} ${SITE} ${ONE}`,
				routing: request('/api/v1/entertainmentearth/search'),
			},
		],
		default: 'search',
	},
];

export const entertainmentearthFields: INodeProperties[] = [
	// -- Search Products --
	{
		displayName: 'Query',
		name: 'entertainmentearthSearchQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'black series',
		displayOptions: show(['search']),
		description: 'Keywords or an item number',
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
	options('entertainmentearthSearchOptions', ['search'], gridOptions('entertainmentearthSearch')),

	// -- Get Listing --
	{
		displayName: 'Path',
		name: 'entertainmentearthListingPath',
		type: 'string',
		default: '',
		placeholder: '/s/godzilla/t',
		displayOptions: show(['listing']),
		description:
			'A listing path as the site links it (such as /s/godzilla/t, /s/vinyl-figures/p or /s/hasbro/c), given instead of a URL',
		routing: { request: { body: { path: TEXT } } },
	},
	{
		displayName: 'URL',
		name: 'entertainmentearthListingUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.entertainmentearth.com/s/godzilla/t',
		displayOptions: show(['listing']),
		description:
			'Or a listing link on entertainmentearth.com, whose own filters, page size, page and sort are kept unless you set your own',
		routing: { request: { body: { url: TEXT } } },
	},
	options('entertainmentearthListingOptions', ['listing'], gridOptions('entertainmentearthListing')),

	// -- Get Product --
	{
		displayName: 'Item Number',
		name: 'entertainmentearthSku',
		type: 'string',
		default: '',
		placeholder: 'SUP82734Z',
		displayOptions: show(['product']),
		description:
			'An Entertainment Earth item number (a search row or the code ending a product link), given instead of a product URL',
		routing: { request: { body: { sku: TEXT } } },
	},
	{
		displayName: 'Product URL',
		name: 'entertainmentearthProductUrl',
		type: 'string',
		default: '',
		placeholder:
			'https://www.entertainmentearth.com/product/gi-joe-classified-series-208-duke-6inch-action-figure/hsg2286',
		displayOptions: show(['product']),
		description: 'Or a product link on entertainmentearth.com',
		routing: { request: { body: { url: TEXT } } },
	},

	// -- Get Categories --
	options('entertainmentearthCategoriesOptions', ['categories'], [
		{
			displayName: 'Kind',
			name: 'entertainmentearthCategoriesKind',
			type: 'options',
			default: 'company',
			options: [
				{ name: 'Character', value: 'character' },
				{ name: 'Company', value: 'company' },
				{ name: 'Product Type', value: 'product_type' },
				{ name: 'Theme', value: 'theme' },
			],
			description: 'Which A-Z list to read, companies by default',
			routing: { request: { body: { kind: '={{ $value }}' } } },
		},
		{
			displayName: 'Letter',
			name: 'entertainmentearthCategoriesLetter',
			type: 'string',
			default: 'top',
			placeholder: 'g',
			description:
				"Top for the site's Top 100 (the default), all for the full list, one letter from a to z, or # for names starting with a digit",
			routing: { request: { body: { letter: TEXT } } },
		},
	]),

	// -- Get Deals --
	{
		displayName: 'Section',
		name: 'entertainmentearthDealsSection',
		type: 'options',
		default: 'deals',
		options: [
			{ name: 'Deals', value: 'deals' },
			{ name: 'Not Mint', value: 'not_mint' },
		],
		displayOptions: show(['deals']),
		description: "The site's deals page with its current offers, or its discounted Not Mint listing",
		routing: { request: { body: { section: '={{ $value }}' } } },
	},
	options('entertainmentearthDealsOptions', ['deals'], gridOptions('entertainmentearthDeals'), {
		entertainmentearthDealsSection: ['not_mint'],
	}),

	// -- Get Search Suggestions --
	{
		displayName: 'Query',
		name: 'entertainmentearthSuggestionsQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'godz',
		displayOptions: show(['suggestions']),
		description: 'What has been typed so far',
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
];
