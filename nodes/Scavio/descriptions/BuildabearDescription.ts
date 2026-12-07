import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['buildabear'], operation, ...extra },
});

// Build-A-Bear Workshop (buildabear.com, the US store): US only, USD. 7 operations, 1 credit each. credits_used is the
// truth. Every operation carries a 180s timeout (most answers 1 to 8 s, a page of 48 20 s or more). Get Product and
// Get Store Availability need a Product ID or a Product URL (if both, the same product); Get Listing needs exactly one
// of Path or URL; Get Stores and Get Store Availability need a ZIP code or a point. Filters are sent as
// {facet attribute id: value or [values]}: the id is free text (an answer's facets[].attribute, such as color,
// filtersAnimal or filtersOccasion; not a fixed list), one row per value, rows with the same id become an array, a
// value is sent whole (never split on commas); at most 8 ids and 10 values each. The backend checks these (refused
// inputs: 400, not charged). Country is not offered as a field: us is the only market and the default.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 180000, body: {} },
});

const ITEM_OPS = ['product', 'storeAvailability'];
const PLACE_OPS = ['stores', 'storeAvailability'];

const SITE = 'Build-A-Bear Workshop (buildabear.com, the US store), US only, prices in USD.';
const ONE = 'Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit.';
const PRICES =
	'Price is the price as shown by Build-A-Bear and was price a struck list price shown next to it; Scavio computes no discount or saving.';
const ROW =
	'product ID, name, URL, image, price, was price, in stock, product line, variant, category, badges and promo message';
const GRID = `up to 48 per page (12 by default), with the total, has more, facets (attribute, label, options with value and selected; send an attribute and a value back in Filters; the site shows no facet counts) and the site's price bands; one row per item (${ROW})`;
const STORE =
	'store ID, name, address, city, state, postal code, country, latitude, longitude, business phone, hours and the build party flag';
const HOURS =
	'Hours are the dated list of days the site shows for each workshop, as given: it can lag, so read it as the usual hours by weekday. The US store finder also lists Canadian workshops, returned as listed with their country.';
const SLOW = 'A page of 48 can take 20 seconds or more.';

const TEXT = '={{ String($value).trim() || undefined }}';
// Filters: one {name, value} row per value of the fixed collection, sent as {name: value} or {name: [values]} when a
// name repeats. Each value is sent whole (never split on commas); rows with an empty name or value are dropped.
const FILTER_ROWS =
	'={{ (() => { const rows = (($value && $value.filter) || []).map((r) => ({ name: String(r.name ?? "").trim(), value: String(r.value ?? "").trim() })).filter((r) => r.name && r.value); if (!rows.length) return undefined; const out = rows.reduce((acc, r) => { acc[r.name] = (acc[r.name] || []).concat([r.value]); return acc; }, {}); Object.keys(out).forEach((k) => { if (out[k].length === 1) out[k] = out[k][0]; }); return out; })() }}';

const SORTS = [
	{ name: 'Alphabetical', value: 'alphabetical' },
	{ name: 'Best Match', value: 'best_match' },
	{ name: 'Best Sellers', value: 'best_sellers' },
	{ name: 'Newest', value: 'newest' },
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
						placeholder: 'filtersAnimal',
						description:
							"The facet attribute ID as an earlier answer's facets give it, such as color, filtersAnimal or filtersOccasion",
					},
					{
						displayName: 'Value',
						name: 'value',
						type: 'string',
						default: '',
						placeholder: 'Teddy Bears',
						description:
							"One value as that facet's options give it, kept whole even when it contains a comma, such as Teddy Bears or Pink",
					},
				],
			},
		],
		routing: { request: { body: { filters: FILTER_ROWS } } },
	},
	{
		displayName: 'Max Price',
		name: `${prefix}MaxPrice`,
		type: 'number',
		default: 100,
		typeOptions: { minValue: 0, maxValue: 10000 },
		description: "Maximum price in USD, such as a price band's max price",
		routing: { request: { body: { max_price: '={{ $value }}' } } },
	},
	{
		displayName: 'Min Price',
		name: `${prefix}MinPrice`,
		type: 'number',
		default: 0,
		typeOptions: { minValue: 0, maxValue: 10000 },
		description: "Minimum price in USD, such as a price band's min price",
		routing: { request: { body: { min_price: '={{ $value }}' } } },
	},
	{
		displayName: 'Page',
		name: `${prefix}Page`,
		type: 'number',
		default: 1,
		typeOptions: { minValue: 1, maxValue: 100 },
		description: 'Page, 1 to 100',
		routing: { request: { body: { page: '={{ $value }}' } } },
	},
	{
		displayName: 'Page Size',
		name: `${prefix}PageSize`,
		type: 'number',
		default: 12,
		typeOptions: { minValue: 1, maxValue: 48 },
		description: "Items per page, 1 to 48 (default 12, the site's own page)",
		routing: { request: { body: { page_size: '={{ $value }}' } } },
	},
	{
		displayName: 'Sort',
		name: `${prefix}Sort`,
		type: 'options',
		default: 'best_match',
		options: SORTS,
		description: "One of the site's six sorts, left out for the site's default order",
		routing: { request: { body: { sort: '={{ $value }}' } } },
	},
];

const placeFields = (prefix: string, operations: string[]): INodeProperties[] => [
	{
		displayName: 'Find By',
		name: `${prefix}By`,
		type: 'options',
		default: 'zip',
		options: [
			{ name: 'US ZIP Code', value: 'zip' },
			{ name: 'Coordinates', value: 'point' },
		],
		displayOptions: show(operations),
		description: 'Look workshops up near a US ZIP code, or near a point (outside the US, use coordinates)',
	},
	{
		displayName: 'ZIP Code',
		name: `${prefix}Zip`,
		type: 'string',
		required: true,
		default: '',
		placeholder: '63103',
		displayOptions: show(operations, { [`${prefix}By`]: ['zip'] }),
		routing: { request: { body: { zip: '={{ String($value).trim() }}' } } },
		description: 'A 5-digit US ZIP code, placed at its center point',
	},
	{
		displayName: 'Latitude',
		name: `${prefix}Latitude`,
		type: 'number',
		required: true,
		default: 0,
		typeOptions: { minValue: -90, maxValue: 90, numberPrecision: 6 },
		displayOptions: show(operations, { [`${prefix}By`]: ['point'] }),
		routing: { request: { body: { latitude: '={{ $value }}' } } },
		description: 'Latitude of the point, such as 43.6532 for Toronto',
	},
	{
		displayName: 'Longitude',
		name: `${prefix}Longitude`,
		type: 'number',
		required: true,
		default: 0,
		typeOptions: { minValue: -180, maxValue: 180, numberPrecision: 6 },
		displayOptions: show(operations, { [`${prefix}By`]: ['point'] }),
		routing: { request: { body: { longitude: '={{ $value }}' } } },
		description: 'Longitude of the point, such as -79.3832 for Toronto',
	},
	options(`${prefix}Options`, operations, [
		{
			displayName: 'Radius',
			name: `${prefix}Radius`,
			type: 'options',
			default: 30,
			options: [
				{ name: '15 Miles', value: 15 },
				{ name: '30 Miles', value: 30 },
				{ name: '50 Miles', value: 50 },
			],
			description: "Miles, one of the store picker's own options (default 30)",
			routing: { request: { body: { radius: '={{ $value === 30 ? undefined : $value }}' } } },
		},
	]),
];

export const buildabearOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['buildabear'] } },
		options: [
			{
				name: 'Get Categories',
				value: 'categories',
				action: 'Get build a bear categories',
				description: `The site menu: top sections with their columns and links (name, category ID, path, URL, children), each path an input of Get Listing. The category ID is the site's own ID for the category. ${SITE} ${ONE}`,
				routing: request('/api/v1/buildabear/categories'),
			},
			{
				name: 'Get Listing',
				value: 'listing',
				action: 'Get a build a bear listing',
				description: `The items of one listing page (a category, character or collection page from Get Categories, new arrivals or the sale page) by path or link, sorted, filtered and paged like Search Products, ${GRID}. A path the site moves elsewhere answers with the page it went to. ${PRICES} A path that is not a listing is a charged 404. ${SLOW} ${SITE} ${ONE}`,
				routing: request('/api/v1/buildabear/listing'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a build a bear product',
				description: `One product by ID or link as its product page loads it: name, URL, product type (standard or bundle), UPC, MPN, SKU, product brand, price, was price, availability (the page's own stock word), availability messages, in-stock date, available, ready to order, online, online only, available for in-store pickup, sellable in store, minimum and maximum quantity, badge, rating (average only), color, eye color, friend height, specs, filter attributes, bundle items (a gift set's parts, each with its own price as shown), promotions (the site's own offers, never applied to a price), options, features, shipping rate, breadcrumbs, FAQs and images. ${PRICES} The site shows no unit counts; reviews are not available. A dead ID is a charged 404. ${SITE} ${ONE}`,
				routing: request('/api/v1/buildabear/product'),
			},
			{
				name: 'Get Search Suggestions',
				value: 'suggestions',
				action: 'Get build a bear search suggestions',
				description: `The search box's suggestions for what has been typed: a did-you-mean spelling when the site offers one (text and URL) and products (product ID, name, URL, image and price). Send a product ID to Get Product. ${SITE} ${ONE}`,
				routing: request('/api/v1/buildabear/suggestions'),
			},
			{
				name: 'Get Store Availability',
				value: 'storeAvailability',
				action: 'Get build a bear store availability',
				description: `Which workshops near a US ZIP code or a point have one product, as the site's store picker shows it: yes or no per workshop only, no unit counts (checked for a quantity of 1). Returns the nearby workshop count, the in-stock count, the workshops that have it (${STORE}) and the other nearby workshops (store ID and name). A workshop listed as having the item may still sell out. Use a gift set's own ID for the set, or a bundle item's ID for one piece. ${HOURS} ${SITE} ${ONE}`,
				routing: request('/api/v1/buildabear/store-availability'),
			},
			{
				name: 'Get Stores',
				value: 'stores',
				action: 'Get build a bear stores',
				description: `Build-A-Bear Workshop locations near a US ZIP code or a point within 15, 30 or 50 miles, nearest first: ${STORE}. The build party flag is the site's own party flag for the workshop. ${HOURS} ${SITE} ${ONE}`,
				routing: request('/api/v1/buildabear/stores'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search build a bear products',
				description: `Keyword search with the site's six sorts (best match, best sellers, newest, alphabetical, price), filters as facet attribute IDs from an earlier answer and a price range, ${GRID}. The site sends some keywords (a character or collection) to its listing page: the answer names it and the items are that page's, with your sort, filters and page re-applied. ${PRICES} ${SLOW} ${SITE} ${ONE}`,
				routing: request('/api/v1/buildabear/search'),
			},
		],
		default: 'search',
	},
];

export const buildabearFields: INodeProperties[] = [
	// -- Search Products --
	{
		displayName: 'Query',
		name: 'buildabearSearchQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'unicorn',
		displayOptions: show(['search']),
		description: 'Keywords',
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},

	// -- Get Listing --
	{
		displayName: 'Path',
		name: 'buildabearListingPath',
		type: 'string',
		default: '',
		placeholder: '/stuffed-animals',
		displayOptions: show(['listing']),
		description:
			'A listing path from Get Categories (such as /stuffed-animals, /sale or /stuffed-animals/shop-by-character/stitch), given instead of a URL',
		routing: { request: { body: { path: TEXT } } },
	},
	{
		displayName: 'URL',
		name: 'buildabearListingUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.buildabear.com/sale',
		displayOptions: show(['listing']),
		description:
			'Or a listing link on buildabear.com, whose own filters, price band and sort are kept unless you set your own',
		routing: { request: { body: { url: TEXT } } },
	},
	options('buildabearSearchOptions', ['search'], gridOptions('buildabearSearch')),
	options('buildabearListingOptions', ['listing'], gridOptions('buildabearListing')),

	// -- Get Product / Get Store Availability --
	{
		displayName: 'Product ID',
		name: 'buildabearPid',
		type: 'string',
		default: '',
		placeholder: '028682',
		displayOptions: show(ITEM_OPS),
		description:
			'A product ID keeping its leading zeros (a search row or the ID ending a product link; a gift set ID joins several IDs with underscores, such as 35078_35060), given instead of a product URL',
		routing: { request: { body: { pid: TEXT } } },
	},
	{
		displayName: 'Product URL',
		name: 'buildabearProductUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.buildabear.com/disney-stitch-plush/028682.html',
		displayOptions: show(ITEM_OPS),
		description: 'Or a product link on buildabear.com',
		routing: { request: { body: { url: TEXT } } },
	},

	// -- Get Stores / Get Store Availability --
	...placeFields('buildabearPlace', PLACE_OPS),

	// -- Get Search Suggestions --
	{
		displayName: 'Query',
		name: 'buildabearSuggestionsQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'stitch',
		displayOptions: show(['suggestions']),
		description: 'What has been typed so far',
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
];
