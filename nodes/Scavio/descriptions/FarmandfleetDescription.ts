import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['farmandfleet'], operation, ...extra },
});

// Blain's Farm & Fleet (farmandfleet.com, one US store; stores in WI, IL, IA and MI): US only, USD. 6 operations, 2
// credits each. credits_used is the truth. Calls usually answer in 2 to 6 s, so every operation carries a 60s timeout.
// Get Category needs exactly one of Slug or URL; Get Product needs one of Blain Number or Product URL; Get Store Stock
// needs a Store Number with exactly one of Blain Number / Product URL or Query (Sort, Page and Filters only with a
// query); Get Stores takes Max Stores only with a ZIP code. Filters are a JSON object {facet param: value or [values]}:
// params as an answer's facets[].param gives them (such as brand, offer_category or price_range), values the plain text
// facets[].options[].value shows, at most 10 params and 20 values each; a value with a comma directly followed by a
// character is two values. On Get Deals an offer_category filter is the same thing as Offers. The backend checks these
// (refused inputs: 400, not charged). Country is not offered as a field: us is the only market and the default.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 60000, body: {} },
});

const SITE =
	"Blain's Farm & Fleet (farmandfleet.com, one US store; stores in Wisconsin, Illinois, Iowa and Michigan), US only, prices in USD.";
const TWO = 'Failed calls and refused inputs are not charged; a not-found is charged. Costs 2 credits.';
const PRICES =
	"Prices are as shown by Blain's Farm & Fleet: the current price and price text the page shows today, its regular price, the was price it shows next to a sale price and its own price label (such as Today's Price, Sale or Clearance). Where the page hides a price (such as See Lower Price in Cart), the current price is empty, the price-hidden flag is true and the MAP-safe price is the price the page does show. Scavio computes no saving.";
const ROW =
	"Blain number, name, brand, maker's item number, UPC, URL, image, current price, regular price, price text, price label, was price, savings text, low and high price, price-hidden flag and text, MAP-safe price, clearance and sale flags, promo price with its start and end, promotion, flag text, BOGO text, shipping message, new, best seller, highest rated, sponsored and sold-out flags, rating, review count, options available, colors, Blain's own exact online units and the order limit";
const GRID = `60 per page, with the total (the site's own count), total pages, has more, the filters sent, the facets (param, name, type, options with value, label, count and selected; send a param and a value back in Filters exactly as given) and the site's six sorts; one row per item (${ROW}). Online units are Blain's own exact figure, never derived by Scavio. A keyword the site sends to a category page answers that page's items with the requested sort, page and filters, and names the page`;
const FAST = 'Usually answers in 2 to 6 seconds.';
const PRODUCT_OPS = ['product', 'storeStock'];

const TEXT = '={{ String($value).trim() || undefined }}';
const JSON_FILTERS =
	'={{ (() => { const f = typeof $value === "string" ? JSON.parse($value || "{}") : $value; return f && Object.keys(f).length ? f : undefined; })() }}';

const SORTS = [
	{ name: 'Best Match', value: 'best_match' },
	{ name: 'Best Sellers', value: 'best_sellers' },
	{ name: 'Highest Rated', value: 'highest_rated' },
	{ name: 'Price: High to Low', value: 'price_desc' },
	{ name: 'Price: Low to High', value: 'price_asc' },
	{ name: 'Title: A to Z', value: 'name_asc' },
];

const OFFERS = [
	{ name: 'Clearance', value: 'clearance' },
	{ name: 'Free Shipping', value: 'free_shipping' },
	{ name: 'On Sale', value: 'on_sale' },
	{ name: 'Rewards Offer', value: 'rewards_offer' },
	{ name: 'Special Offer', value: 'special_offer' },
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
		displayName: 'Filters (JSON)',
		name: `${prefix}Filters`,
		type: 'json',
		default: '{}',
		description:
			'The site\'s own filters from an earlier answer\'s facets: a facet param to one value or a list, up to 10 params, e.g. {"brand": ["The Original Muck Boot Company"], "offer_category": "On Sale"}',
		routing: { request: { body: { filters: JSON_FILTERS } } },
	},
	{
		displayName: 'Page',
		name: `${prefix}Page`,
		type: 'number',
		default: 1,
		typeOptions: { minValue: 1, maxValue: 200 },
		description: 'Page, 1 to 200, with 60 items per page',
		routing: { request: { body: { page: '={{ $value }}' } } },
	},
	{
		displayName: 'Sort',
		name: `${prefix}Sort`,
		type: 'options',
		default: 'best_match',
		options: SORTS,
		description: "One of the site's six sorts (best match, the page's own order, by default)",
		routing: { request: { body: { sort: '={{ $value }}' } } },
	},
];

export const farmandfleetOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['farmandfleet'] } },
		options: [
			{
				name: 'Get Category',
				value: 'category',
				action: 'Get farm and fleet category products',
				description: `The items of one category page by slug or link, sorted, filtered and paged like Search Products, ${GRID}. ${PRICES} A slug without a page is a charged 404. ${FAST} ${SITE} ${TWO}`,
				routing: request('/api/v1/farmandfleet/category'),
			},
			{
				name: 'Get Deals',
				value: 'deals',
				action: 'Get farm and fleet deals',
				description: `The site's Today's Deals page by its own Current Offers (clearance, on sale, rewards offer, special offer, free shipping; all five by default, items in any of them), sorted, filtered and paged like Search Products, ${GRID}. Rewards Offer prices and offers are for members of the site's rewards program. ${PRICES} ${FAST} ${SITE} ${TWO}`,
				routing: request('/api/v1/farmandfleet/deals'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a farm and fleet product',
				description: `One item by Blain number or link as its page shows it: Blain number, name, brand, maker's item number, GTIN-13, URL, group URL, department, images, features, key attributes, specifications, warranty, the prices and price label, promotions, Blain's own exact online units and online status, ship message, sold-out, coming-soon, online, pickup and local delivery flags, incoming stock (units on the way with their delay in days, as given; no date is computed), order limits, Prop 65 flag, rating, review count, up to the 10 newest reviews the page carries (date, rating, title, text; no paging, no reviewer names), the site's own popularity figures exactly as the page shows them (such as 5+ in carts now; display values, never sales figures, never derived or totalled by Scavio) and the variants, each size or color its own Blain number. ${PRICES} Units at a store and the aisle: Get Store Stock. An unknown Blain number is a charged 404. ${FAST} ${SITE} ${TWO}`,
				routing: request('/api/v1/farmandfleet/product'),
			},
			{
				name: 'Get Store Stock',
				value: 'storeStock',
				action: 'Get farm and fleet store stock',
				description: `Blain's own exact units of one item (by Blain number or link) or of a search's items (by query) at one store: units on hand, units offered for pickup and local delivery, the aisle, the not-carried flag, the nearest store the page names when this one has none, incoming stock, online units and the prices, with the store's address, published phone and auto center phone, and its hours and auto center hours. Units are Blain's own figures exactly as given, never derived or totalled by Scavio. A query answers like Search Products, ${GRID}, each row also carrying the store units, pickup units and aisle. ${PRICES} An unknown store number or Blain number is a charged 404. ${FAST} ${SITE} ${TWO}`,
				routing: request('/api/v1/farmandfleet/store-stock'),
			},
			{
				name: 'Get Stores',
				value: 'stores',
				action: 'Get farm and fleet stores',
				description: `Every Blain's Farm & Fleet store as the site lists it, by state or nearest first from a US ZIP code (10 by default, up to 50): store number, name, address, city, state, postal code, latitude, longitude, published phone, URL and, with a ZIP code, the straight-line distance in miles computed by Scavio, plus the weekly hours the store list gives. Send a store number to Get Store Stock. ${FAST} ${SITE} ${TWO}`,
				routing: request('/api/v1/farmandfleet/stores'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search farm and fleet products',
				description: `Keyword search with the site's six sorts (best match, best sellers, highest rated, title A to Z, price low to high and high to low) and its own filters with counts, ${GRID}. Send a Blain number to Get Product or Get Store Stock. ${PRICES} ${FAST} ${SITE} ${TWO}`,
				routing: request('/api/v1/farmandfleet/search'),
			},
		],
		default: 'search',
	},
];

export const farmandfleetFields: INodeProperties[] = [
	// -- Search Products --
	{
		displayName: 'Query',
		name: 'farmandfleetSearchQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'muck boots',
		displayOptions: show(['search']),
		description: 'Keywords to search for',
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
	options('farmandfleetSearchOptions', ['search'], gridOptions('farmandfleetSearch')),

	// -- Get Category --
	{
		displayName: 'Slug',
		name: 'farmandfleetCategorySlug',
		type: 'string',
		default: '',
		placeholder: 'dog-food',
		displayOptions: show(['category']),
		description: "A category page's slug as the site links it, such as dog-food, chainsaws or work-boots, given instead of a URL",
		routing: { request: { body: { slug: TEXT } } },
	},
	{
		displayName: 'URL',
		name: 'farmandfleetCategoryUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.farmandfleet.com/dog-food/',
		displayOptions: show(['category']),
		description: 'Or a category link on farmandfleet.com, whose sort, page and filters are kept unless you set your own',
		routing: { request: { body: { url: TEXT } } },
	},
	options('farmandfleetCategoryOptions', ['category'], gridOptions('farmandfleetCategory')),

	// -- Get Deals --
	{
		displayName: 'Offers',
		name: 'farmandfleetDealsOffers',
		type: 'multiOptions',
		default: [],
		options: OFFERS,
		displayOptions: show(['deals']),
		description: "The site's own Current Offers to show, items in any of them (all five when none is selected)",
		routing: { request: { body: { offer: '={{ $value && $value.length ? $value : undefined }}' } } },
	},
	options('farmandfleetDealsOptions', ['deals'], gridOptions('farmandfleetDeals')),

	// -- Get Product, Get Store Stock --
	{
		displayName: 'Store Number',
		name: 'farmandfleetStockStore',
		type: 'string',
		required: true,
		default: '',
		placeholder: '22',
		displayOptions: show(['storeStock']),
		description: 'A store number from Get Stores, such as 22 for Madison, WI',
		routing: { request: { body: { store: '={{ String($value).trim() }}' } } },
	},
	{
		displayName: 'Blain Number',
		name: 'farmandfleetBlainNumber',
		type: 'string',
		default: '',
		placeholder: '725537',
		displayOptions: show(PRODUCT_OPS),
		description: "The item's Blain number from a search row or a product's variants, given instead of a product URL (each size or color has its own)",
		routing: { request: { body: { blain_number: TEXT } } },
	},
	{
		displayName: 'Product URL',
		name: 'farmandfleetProductUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.farmandfleet.com/products/725537.html',
		displayOptions: show(PRODUCT_OPS),
		description: 'Or a product link on farmandfleet.com',
		routing: { request: { body: { url: TEXT } } },
	},
	{
		displayName: 'Query',
		name: 'farmandfleetStockQuery',
		type: 'string',
		default: '',
		placeholder: 'muck boots',
		displayOptions: show(['storeStock']),
		description: "Or keywords, to get a search's items with their units and aisle at the store instead of one item",
		routing: { request: { body: { query: TEXT } } },
	},
	options('farmandfleetStockOptions', ['storeStock'], gridOptions('farmandfleetStock')),

	// -- Get Stores --
	options('farmandfleetStoresOptions', ['stores'], [
		{
			displayName: 'Max Stores',
			name: 'farmandfleetStoresMaxStores',
			type: 'number',
			default: 10,
			typeOptions: { minValue: 1, maxValue: 50 },
			description: 'With a ZIP code, how many of the nearest stores to list, 1 to 50 (10 by default)',
			routing: { request: { body: { max_stores: '={{ $value }}' } } },
		},
		{
			displayName: 'State',
			name: 'farmandfleetStoresState',
			type: 'string',
			default: '',
			placeholder: 'WI',
			description: 'Only stores in this state, a 2-letter code: WI, IL, IA or MI',
			routing: { request: { body: { state: TEXT } } },
		},
		{
			displayName: 'ZIP Code',
			name: 'farmandfleetStoresZip',
			type: 'string',
			default: '',
			placeholder: '53716',
			description: 'A 5-digit US ZIP code to list the stores nearest first, with their distance',
			routing: { request: { body: { zip: TEXT } } },
		},
	]),
];
