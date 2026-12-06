import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['journeys'], operation, ...extra },
});

// Journeys and Journeys Kidz (journeys.com, the US store): US only, USD. 9 operations, 1 credit each. credits_used is
// the truth. Every operation carries a 180s timeout (search, category, brand, store stock, suggestions and reviews can
// take 20 s or more; store stock about 15 to 45 s and over a minute at times). Get Category needs exactly one of Path
// or URL, Get Brand one of Brand or URL, Get Store one of Store Slug or Store URL; Get Product, Get Store Stock and Get
// Reviews need a Handle or a Product URL (if both, the same product). Filters are sent as {facet name: value or
// [values]}: the name is free text (an answer's facets[].attribute, such as brand, womens-sizes, price or product-type;
// not a fixed list), one row per value, rows with the same name become an array, a value is the plain text
// facets[].options[].value shows (such as $50 - $75) and may NOT contain a comma (the site splits on commas: add a row
// per value); at most 8 names and 10 values each. The page size is fixed at 48, so it is not offered. The backend checks
// these (refused inputs: 400, not charged). Country is not offered as a field: us is the only market and the default.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 180000, body: {} },
});

const SITE = 'Journeys and Journeys Kidz (journeys.com, the US store), US only, prices in USD.';
const ONE = 'Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit.';
const PRICES =
	"Price is the price as shown by Journeys and list price the list price it shows next to it; the sale flag is the site's own. Scavio computes no discount or saving.";
const FIGURES =
	"Quantity (the site's own stock quantity for the style, all sizes together) and times bought (the site's own popularity figure for the style) are Journeys' own figures exactly as its grid gives them, never derived or totalled by Scavio.";
const ROW =
	'style ID, name, brand, handle, URL, price, list price, sale flag, quantity, times bought, rating, review count, badges, minimum-advertised-price flag, genders, images and other colors with their prices';
const GRID = `48 per page (the site's fixed page size), with the total, total pages, has more, the site's own echo of the filters it applied, the sorts and facets (attribute, label, options with value, label, count and selected; send an attribute and a value back in Filters exactly as given); one row per item (${ROW})`;
const SLOW = 'Answers can take 20 seconds or more.';
const PRODUCT_OPS = ['product', 'storeStock', 'reviews'];

const TEXT = '={{ String($value).trim() || undefined }}';
// Filters: one {name, value} row per value of the fixed collection, sent as {name: value} or {name: [values]} when a
// name repeats. Each value is sent whole and as typed; rows with an empty name or value are dropped. A value with a
// comma is refused by the backend (400, not charged).
const FILTER_ROWS =
	'={{ (() => { const rows = (($value && $value.filter) || []).map((r) => ({ name: String(r.name ?? "").trim(), value: String(r.value ?? "").trim() })).filter((r) => r.name && r.value); if (!rows.length) return undefined; const out = rows.reduce((acc, r) => { acc[r.name] = (acc[r.name] || []).concat([r.value]); return acc; }, {}); Object.keys(out).forEach((k) => { if (out[k].length === 1) out[k] = out[k][0]; }); return out; })() }}';

const SORTS = [
	{ name: 'Best Sellers', value: 'best_sellers' },
	{ name: 'Most Relevant', value: 'relevance' },
	{ name: 'New', value: 'newest' },
	{ name: 'Price: High to Low', value: 'price_desc' },
	{ name: 'Price: Low to High', value: 'price_asc' },
];

const sorted = (opts: INodeProperties[]): INodeProperties[] =>
	[...opts].sort((a, b) => a.displayName.localeCompare(b.displayName));

const options = (name: string, operations: string[], opts: INodeProperties[]): INodeProperties => ({
	displayName: 'Additional Options',
	name,
	type: 'collection',
	placeholder: 'Add Option',
	default: {},
	displayOptions: show(operations),
	options: sorted(opts),
});

const kidz = (prefix: string): INodeProperties => ({
	displayName: 'Kidz',
	name: `${prefix}Kidz`,
	type: 'boolean',
	default: false,
	description: 'Whether to use the Journeys Kidz section of the site',
	routing: { request: { body: { kidz: '={{ $value || undefined }}' } } },
});

const gridOptions = (prefix: string): INodeProperties[] => [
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
						placeholder: 'price',
						description:
							"The facet name as an earlier answer's facets give it, such as brand, gender, womens-sizes, price or product-type",
					},
					{
						displayName: 'Value',
						name: 'value',
						type: 'string',
						default: '',
						placeholder: '$50 - $75',
						description:
							"One value as the text that facet's options show, such as casual shoes, which may not contain a comma (add a row for each value)",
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
		typeOptions: { minValue: 1, maxValue: 100 },
		description: 'Page, 1 to 100, of 48 items each',
		routing: { request: { body: { page: '={{ $value }}' } } },
	},
	{
		displayName: 'Sort',
		name: `${prefix}Sort`,
		type: 'options',
		default: 'relevance',
		options: SORTS,
		description: "One of the site's five sorts, most relevant by default",
		routing: { request: { body: { sort: '={{ $value }}' } } },
	},
];

export const journeysOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['journeys'] } },
		options: [
			{
				name: 'Get Brand',
				value: 'brand',
				action: 'Get journeys brand products',
				description: `The items of one brand page by slug or link, sorted, filtered and paged like Search Products, ${GRID}. ${PRICES} ${FIGURES} A brand without a page is a charged 404. ${SLOW} ${SITE} ${ONE}`,
				routing: request('/api/v1/journeys/brand'),
			},
			{
				name: 'Get Category',
				value: 'category',
				action: 'Get journeys category products',
				description: `The items of one category page (products, collections, women, men, or the Kidz section's pages) by path or link, sorted, filtered and paged like Search Products, ${GRID}. ${PRICES} ${FIGURES} A path that is not a category page is a charged 404. ${SLOW} ${SITE} ${ONE}`,
				routing: request('/api/v1/journeys/category'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a journeys product',
				description: `One product by handle or link as its page shows it: style ID, name, brand, department, color, material, handle, URL, price, list price, lowest and highest size price, promo text, badges, rating, review count, purchasable and no-longer-available flags, free shipping, returnable, minimum-advertised-price flag, attributes, feature bullets, images, related colors with their prices, and every size (SKU, size ID, size text, short size, size code, UPC, price, list price, in-stock units, warehouse units, on-order units, backorder date and availability). ${PRICES} The size units are the site's own inventory figures exactly as its product record gives them, never derived or totalled by Scavio. Send a size or its size ID to Get Store Stock. A dead handle is a charged 404. ${SITE} ${ONE}`,
				routing: request('/api/v1/journeys/product'),
			},
			{
				name: 'Get Reviews',
				value: 'reviews',
				action: 'Get journeys reviews',
				description: `A product's review rollup (average rating, rating and review counts, the 1 to 5 star histogram, the recommended ratio, and the fit, comfort and quality histograms where shown; it can span every color of the style) and the reviews of the widget's first page only, the 5 newest (later pages are not offered): review ID, rating, headline, comments, date, bottom line, fit, comfort and quality, verified-buyer and staff flags, helpful and not-helpful votes and photo count. Reviewer names and locations are never returned. Ratings and texts are as shown by Journeys. ${SLOW} ${SITE} ${ONE}`,
				routing: request('/api/v1/journeys/reviews'),
			},
			{
				name: 'Get Search Suggestions',
				value: 'suggestions',
				action: 'Get journeys search suggestions',
				description: `The search box's own suggestions for what has been typed, in its order: terms (send one to Search Products) and products (style ID, name, brand, handle, URL, price, list price, sale flag and image; send a handle to Get Product). The Kidz option asks the Journeys Kidz search box. ${PRICES} ${SLOW} ${SITE} ${ONE}`,
				routing: request('/api/v1/journeys/suggestions'),
			},
			{
				name: 'Get Store',
				value: 'store',
				action: 'Get a journeys store',
				description: `One store by slug or link as its page shows it: store number, name, title, banner, slug, URL, mall, address, city, state, postal code, country, published phone, latitude, longitude, weekly hours as shown (holiday hours can differ) and image. A dead slug is a charged 404. ${SITE} ${ONE}`,
				routing: request('/api/v1/journeys/store'),
			},
			{
				name: 'Get Store Stock',
				value: 'storeStock',
				action: 'Get journeys store stock',
				description: `The exact units of one size at the nearby stores the site's own pickup check shows for a US ZIP code, nearest first: per store its store number, name, banner, mall, address, published phone, latitude, longitude, distance in miles, units (the site's own figure for the size), pickup and ship-to-store flags and hours, with the size as the size picker shows it, its size ID and the number of stores with units. The site leaves out stores in Puerto Rico, Hawaii and Alaska from this check. A size the product does not offer is a charged 404 that lists its sizes. This check takes about 15 to 45 seconds and can take over a minute, and the site sometimes refuses its own store check: Scavio retries, otherwise the call fails and is not charged. ${SITE} ${ONE}`,
				routing: request('/api/v1/journeys/store-stock'),
			},
			{
				name: 'Get Stores',
				value: 'stores',
				action: 'Get journeys stores',
				description: `Every store the site's directory lists for a state (Journeys, Journeys Kidz, SHI by Journeys and Underground by Journeys stores), in the site's own order: store number, name, banner, slug, URL, mall, address, city, state, postal code, country, published phone, latitude and longitude. Send a slug to Get Store for its hours. ${SITE} ${ONE}`,
				routing: request('/api/v1/journeys/stores'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search journeys products',
				description: `Keyword search with the site's five sorts (most relevant, new, best sellers, price), filters as facet names from an earlier answer and a Journeys Kidz switch, ${GRID}. A keyword the site answers with one of its category or brand pages returns that page's items, named in the answer. ${PRICES} ${FIGURES} ${SLOW} ${SITE} ${ONE}`,
				routing: request('/api/v1/journeys/search'),
			},
		],
		default: 'search',
	},
];

export const journeysFields: INodeProperties[] = [
	// -- Search Products --
	{
		displayName: 'Query',
		name: 'journeysSearchQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'dr martens',
		displayOptions: show(['search']),
		description: 'Keywords to search for',
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
	options('journeysSearchOptions', ['search'], [...gridOptions('journeysSearch'), kidz('journeysSearch')]),

	// -- Get Category --
	{
		displayName: 'Path',
		name: 'journeysCategoryPath',
		type: 'string',
		default: '',
		placeholder: '/products/mens-sale-shoes',
		displayOptions: show(['category']),
		description:
			"A category path as the site links it (/products/, /collections/, /women/ or /men/ and a slug, or the Kidz section's /kidz/ pages), given instead of a URL",
		routing: { request: { body: { path: TEXT } } },
	},
	{
		displayName: 'URL',
		name: 'journeysCategoryUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.journeys.com/products/mens-sale-shoes',
		displayOptions: show(['category']),
		description:
			'Or a category link on journeys.com, whose own filters, page and sort are kept unless you set your own',
		routing: { request: { body: { url: TEXT } } },
	},
	options('journeysCategoryOptions', ['category'], gridOptions('journeysCategory')),

	// -- Get Brand --
	{
		displayName: 'Brand',
		name: 'journeysBrand',
		type: 'string',
		default: '',
		placeholder: 'vans',
		displayOptions: show(['brand']),
		description:
			"The brand page's slug as the site links it (such as vans, dr-martens or new-balance), given instead of a URL",
		routing: { request: { body: { brand: TEXT } } },
	},
	{
		displayName: 'URL',
		name: 'journeysBrandUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.journeys.com/brand/vans',
		displayOptions: show(['brand']),
		description:
			'Or a brand link on journeys.com (a /kidz/brand/ link too), whose own filters, page and sort are kept unless you set your own',
		routing: { request: { body: { url: TEXT } } },
	},
	options('journeysBrandOptions', ['brand'], [...gridOptions('journeysBrand'), kidz('journeysBrand')]),

	// -- Get Product, Get Store Stock, Get Reviews --
	{
		displayName: 'Handle',
		name: 'journeysHandle',
		type: 'string',
		default: '',
		placeholder: 'vans-old-skool-skate-shoe-black-498066',
		displayOptions: show(PRODUCT_OPS),
		description:
			"The product's handle as the site links it (a search row's handle: its slug and style ID, as the style ID alone does not open a product page), given instead of a product URL",
		routing: { request: { body: { handle: TEXT } } },
	},
	{
		displayName: 'Product URL',
		name: 'journeysProductUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.journeys.com/product/vans-old-skool-skate-shoe-black-498066',
		displayOptions: show(PRODUCT_OPS),
		description: 'Or a product link on journeys.com (a /kidz/product/ link too)',
		routing: { request: { body: { url: TEXT } } },
	},
	{
		displayName: 'Size',
		name: 'journeysStockSize',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'Mens 8/Womens 9.5',
		displayOptions: show(['storeStock']),
		description:
			"The size as the product's size picker shows it (a size from Get Product, such as Mens 8/Womens 9.5 or Womens 7), its short value or its size ID",
		routing: { request: { body: { size: '={{ String($value).trim() }}' } } },
	},
	{
		displayName: 'ZIP Code',
		name: 'journeysStockZip',
		type: 'string',
		required: true,
		default: '',
		placeholder: '90210',
		displayOptions: show(['storeStock']),
		description: 'A 5-digit US ZIP code, whose nearby stores are checked',
		routing: { request: { body: { zip: '={{ String($value).trim() }}' } } },
	},
	options('journeysProductOptions', PRODUCT_OPS, [kidz('journeysProduct')]),

	// -- Get Stores --
	{
		displayName: 'State',
		name: 'journeysStoresState',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'tn',
		displayOptions: show(['stores']),
		description:
			"A 2-letter code the site's store directory lists, one of the 50 states without DC or pr for Puerto Rico",
		routing: { request: { body: { state: '={{ String($value).trim() }}' } } },
	},

	// -- Get Store --
	{
		displayName: 'Store Slug',
		name: 'journeysStoreSlug',
		type: 'string',
		default: '',
		placeholder: 'journeys-tanger-outlets-nashville',
		displayOptions: show(['store']),
		description: "A store's slug from Get Stores, given instead of a store URL",
		routing: { request: { body: { slug: TEXT } } },
	},
	{
		displayName: 'Store URL',
		name: 'journeysStoreUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.journeys.com/store/journeys-tanger-outlets-nashville',
		displayOptions: show(['store']),
		description: 'Or a store link on journeys.com',
		routing: { request: { body: { url: TEXT } } },
	},

	// -- Get Search Suggestions --
	{
		displayName: 'Query',
		name: 'journeysSuggestionsQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'nik',
		displayOptions: show(['suggestions']),
		description: 'What has been typed so far',
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
	options('journeysSuggestionsOptions', ['suggestions'], [kidz('journeysSuggestions')]),
];
