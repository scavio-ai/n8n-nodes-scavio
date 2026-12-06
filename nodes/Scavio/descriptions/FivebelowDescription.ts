import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['fivebelow'], operation, ...extra },
});

// Five Below (fivebelow.com): US only, USD, prices national. 8 operations, 1 credit each. credits_used is the truth.
// Every operation carries a 180s timeout (search, category, store stock and suggestions take 10 to 40 s). Get Product
// and Get Store Stock need a slug or a product URL; Get Category needs exactly one of Category Path or Category URL;
// Get Stores needs State (City goes with State) or a Directory URL, not both; Get Store needs a Store URL, or State,
// City and Store ID together; Get Store Stock needs the Store ID with that store's own latitude and longitude (from Get
// Store). The backend checks these (refused inputs: 400, not charged).
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 180000, body: {} },
});

const PRODUCT_OPS = ['product', 'storeStock'];

const SITE = 'Five Below (fivebelow.com), US only, prices in USD.';
const ONE =
	'Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit.';
const PRICES =
	'Prices are as shown by Five Below and national (one price online and for every store, no store price); the site shows no was or compare-at price: the clearance flag and the multi-buy sticker text (e.g. "4 for $5") are its own and are never applied by Scavio to a price.';
const ROW =
	'position, slug, name, URL, department, class, price, highest price, currency, clearance flag, sticker, order limit, average units sold over the past 7 and 14 days, pickup and local delivery flags, in-stock-online flag, image and variants (SKU, style, size, price, sticker, in-stock-online flag, image)';
const LISTING =
	"The total and the rows are Five Below's online listing (items available to ship); a store's own assortment is not part of the count. The in-stock-online flag is not a unit count: exact units come from Get Store Stock.";
const UNITS =
	"Average units sold over the past 7 / 14 days are Five Below's own published figures, as given by the site; Scavio derives nothing from them (empty when the site gives none).";
const UNITS_ROWS = `${UNITS} A listing normally carries only the 7-day figure; Get Product has both.`;
const SLOW = 'Answers take 10 to 40 seconds.';

const TEXT = '={{ String($value).trim() || undefined }}';

const CATEGORY_SORTS = [
	{ name: 'Best Seller', value: 'best_seller' },
	{ name: 'Featured', value: 'featured' },
	{ name: 'New Arrivals', value: 'new_arrivals' },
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

const pageOption = (name: string): INodeProperties => ({
	displayName: 'Page',
	name,
	type: 'number',
	default: 1,
	typeOptions: { minValue: 1, maxValue: 42 },
	description: 'Page, 1 to 42, 24 per page',
	routing: { request: { body: { page: '={{ $value }}' } } },
});

export const fivebelowOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['fivebelow'] } },
		options: [
			{
				name: 'Get Categories',
				value: 'categories',
				action: 'Get five below categories',
				description: `Five Below's category map as its category pages list it: path, name with its parents, title, level, parent path, URL and the site's featured-page flag. A path goes to Get Category. Takes no input. ${SITE} ${ONE}`,
				routing: request('/api/v1/fivebelow/categories'),
			},
			{
				name: 'Get Category',
				value: 'category',
				action: 'Get five below category products',
				description: `One category's products by path or link, 24 per page, in one of the category page's own sorts (featured, best seller, new arrivals, price low to high or high to low), with the total, total pages and facets; one row per product (${ROW}). Clearance is a category: it lists the items the site marks as clearance. ${LISTING} ${UNITS_ROWS} ${PRICES} An unknown path is a charged 404. ${SLOW} ${SITE} ${ONE}`,
				routing: request('/api/v1/fivebelow/category'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a five below product',
				description: `One product by slug or link: brand, department, sub-department, class, style number, price range, clearance flag, average units sold over the past 7 and 14 days, description (the product's bullet points), categories and every variant (SKU (Five Below's item number), UPC, price, color, style, size, product state, price state, clearance flag, sticker, order limit, release date, pickup and local delivery flags, age, flavor, images). ${UNITS} ${PRICES} Not offered: reviews and questions (the site has none), a weekly ad, store prices. The slug goes to Get Store Stock. An unknown slug is a charged 404. ${SITE} ${ONE}`,
				routing: request('/api/v1/fivebelow/product'),
			},
			{
				name: 'Get Search Suggestions',
				value: 'suggestions',
				action: 'Get five below search suggestions',
				description: `The search box's suggestions for the text typed (up to 5) and the trending searches it shows for an empty box (up to 5). A suggestion goes to Search Products. ${SLOW} ${SITE} ${ONE}`,
				routing: request('/api/v1/fivebelow/suggestions'),
			},
			{
				name: 'Get Store',
				value: 'store',
				action: 'Get a five below store',
				description: `One Five Below store by its page link (from Get Stores) or by state, city and store ID: store ID, names, address, business phone, latitude, longitude, time zone, weekly hours, upcoming holiday hours, hours note, services and the site's own flags (pickup in store, same-day delivery, helium balloons, coming soon, closed), open date and URL. Use the store ID, latitude and longitude with Get Store Stock. An unknown store is a charged 404. ${SITE} ${ONE}`,
				routing: request('/api/v1/fivebelow/store'),
			},
			{
				name: 'Get Store Stock',
				value: 'storeStock',
				action: 'Get five below store stock',
				description: `Exact units per SKU of one product at one Five Below store and at the online ship center, as Five Below's product page shows them at the time of the request (empty where the page gave no figure). Two steps first: Get Stores (state and city) gives the store's page link, Get Store gives its store ID, latitude and longitude. Returns the product, the store (address, business phone, pickup and same-day delivery flags), the ship center and per variant its SKU, color, style, size, price, store units, store in-stock flag, ship center units and ship center in-stock flag. One store per request; stores near a ZIP code are not offered. An unknown slug is a charged 404; coordinates for which the site answers another store are a charged 404 naming that store (send the store's own latitude and longitude from Get Store). ${SLOW} ${SITE} ${ONE}`,
				routing: request('/api/v1/fivebelow/store-stock'),
			},
			{
				name: 'Get Stores',
				value: 'stores',
				action: 'Get five below stores',
				description: `Five Below's store directory: by state, its cities with a store (name, slug, URL); by state and city or a directory state or city link, that city's stores (store ID, names, address, business phone, time zone, weekly hours, URL). A store's URL goes to Get Store for its coordinates and holiday hours. Stores near a ZIP code are not offered. An unknown state or city is a charged 404. ${SITE} ${ONE}`,
				routing: request('/api/v1/fivebelow/stores'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search five below products',
				description: `Five Below's own search, 24 per page in the site's order (the search page has no sort menu; for sorts use Get Category), with the total, total pages and facets; one row per product (${ROW}). A keyword the site answers with a category page returns that category's products (first page) and names the category. The search reaches about the first 1,000 results. ${LISTING} ${UNITS_ROWS} ${PRICES} ${SLOW} ${SITE} ${ONE}`,
				routing: request('/api/v1/fivebelow/search'),
			},
		],
		default: 'search',
	},
];

export const fivebelowFields: INodeProperties[] = [
	// -- Search Products --
	{
		displayName: 'Query',
		name: 'fivebelowSearchQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'headphones',
		displayOptions: show(['search']),
		description: "Keywords, as typed in Five Below's search box",
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
	options('fivebelowSearchOptions', ['search'], [pageOption('fivebelowSearchPage')]),

	// -- Get Category --
	{
		displayName: 'Category Path',
		name: 'fivebelowCategoryPath',
		type: 'string',
		default: '',
		placeholder: 'tech/headphone-shop',
		displayOptions: show(['category']),
		description:
			'A category path from Get Categories (the part of a category link after /categories/). Give a path or a category URL.',
		routing: { request: { body: { path: TEXT } } },
	},
	{
		displayName: 'Category URL',
		name: 'fivebelowCategoryUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.fivebelow.com/categories/tech/headphone-shop',
		displayOptions: show(['category']),
		description: 'Or a Five Below category link',
		routing: { request: { body: { url: TEXT } } },
	},
	options('fivebelowCategoryOptions', ['category'], [
		pageOption('fivebelowCategoryPage'),
		{
			displayName: 'Sort',
			name: 'fivebelowCategorySort',
			type: 'options',
			default: 'featured',
			options: CATEGORY_SORTS,
			description: "The category page's own sort menu (default Featured)",
			routing: { request: { body: { sort: '={{ $value }}' } } },
		},
	]),

	// -- Get Product / Get Store Stock --
	{
		displayName: 'Slug',
		name: 'fivebelowProductSlug',
		type: 'string',
		default: '',
		placeholder: 'bluetooth-elite-wireless-headphones-with-mic',
		displayOptions: show(PRODUCT_OPS),
		description:
			'A product slug from Search Products or Get Category, or the last part of a product link. Give a slug or a product URL.',
		routing: { request: { body: { slug: TEXT } } },
	},
	{
		displayName: 'Product URL',
		name: 'fivebelowProductUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.fivebelow.com/products/bluetooth-elite-wireless-headphones-with-mic',
		displayOptions: show(PRODUCT_OPS),
		description: 'Or a Five Below product link',
		routing: { request: { body: { url: TEXT } } },
	},
	{
		displayName: 'Store ID',
		name: 'fivebelowStockStoreId',
		type: 'string',
		required: true,
		default: '',
		placeholder: '8116',
		displayOptions: show(['storeStock']),
		description: 'A store number from Get Store (or Get Stores)',
		routing: { request: { body: { store_id: '={{ String($value).trim() }}' } } },
	},
	{
		displayName: 'Latitude',
		name: 'fivebelowStockLatitude',
		type: 'number',
		required: true,
		default: 0,
		typeOptions: { numberPrecision: 6 },
		placeholder: '40.775507',
		displayOptions: show(['storeStock']),
		description: "The store's latitude from Get Store",
		routing: { request: { body: { latitude: '={{ $value }}' } } },
	},
	{
		displayName: 'Longitude',
		name: 'fivebelowStockLongitude',
		type: 'number',
		required: true,
		default: 0,
		typeOptions: { numberPrecision: 6 },
		placeholder: '-73.91115',
		displayOptions: show(['storeStock']),
		description: "The store's longitude from Get Store",
		routing: { request: { body: { longitude: '={{ $value }}' } } },
	},

	// -- Get Stores --
	{
		displayName: 'State',
		name: 'fivebelowStoresState',
		type: 'string',
		default: '',
		placeholder: 'TX',
		displayOptions: show(['stores']),
		description:
			"A 2-letter US state: its cities with a store, or with City that city's stores. Give a state or a directory URL.",
		routing: { request: { body: { state: TEXT } } },
	},
	{
		displayName: 'City',
		name: 'fivebelowStoresCity',
		type: 'string',
		default: '',
		placeholder: 'Dallas',
		displayOptions: show(['stores']),
		description: "With State: one city's stores, as the directory lists it",
		routing: { request: { body: { city: TEXT } } },
	},
	{
		displayName: 'Directory URL',
		name: 'fivebelowStoresUrl',
		type: 'string',
		default: '',
		placeholder: 'https://locations.fivebelow.com/tx/dallas',
		displayOptions: show(['stores']),
		description: 'Or a store directory state or city page',
		routing: { request: { body: { url: TEXT } } },
	},

	// -- Get Store --
	{
		displayName: 'Store URL',
		name: 'fivebelowStoreUrl',
		type: 'string',
		default: '',
		placeholder: 'https://locations.fivebelow.com/ny/astoria/22-23-31st-street',
		displayOptions: show(['store']),
		description:
			"A store page (a store's URL from Get Stores). Give a store URL, or State, City and Store ID together.",
		routing: { request: { body: { url: TEXT } } },
	},
	{
		displayName: 'State',
		name: 'fivebelowStoreState',
		type: 'string',
		default: '',
		placeholder: 'NY',
		displayOptions: show(['store']),
		description: 'Or a 2-letter US state, with City and Store ID',
		routing: { request: { body: { state: TEXT } } },
	},
	{
		displayName: 'City',
		name: 'fivebelowStoreCity',
		type: 'string',
		default: '',
		placeholder: 'Astoria',
		displayOptions: show(['store']),
		description: "With State and Store ID: the store's city",
		routing: { request: { body: { city: TEXT } } },
	},
	{
		displayName: 'Store ID',
		name: 'fivebelowStoreId',
		type: 'string',
		default: '',
		placeholder: '8116',
		displayOptions: show(['store']),
		description: 'With State and City: a store number from Get Stores',
		routing: { request: { body: { store_id: TEXT } } },
	},

	// -- Get Search Suggestions --
	{
		displayName: 'Query',
		name: 'fivebelowSuggestionsQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'slime',
		displayOptions: show(['suggestions']),
		description: 'What has been typed so far',
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
];
