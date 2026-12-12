import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['victoriassecret'], operation, ...extra },
});

// Victoria's Secret and PINK (victoriassecret.com; brand vs, the default, or pink; country us, the default, ca or de, each
// in its own currency). 5 operations, 1 credit each. credits_used is the truth. Usually 2 to 10 s; allow 60 s (the
// backend's own text), so the request timeout is 60 s. Brand and Country are sent only when they differ from the defaults
// (Victoria's Secret, United States). Get Product takes a Product ID or a URL; Get Category exactly one of a Listing ID or a
// URL (a link's market and brand must agree with Country and Brand); Offset needs a Section ID; Get Stores takes a place or
// coordinates. Filters are a JSON object {facets[].id: value or [values]}, at most 10 facets and 20 values each. The backend
// checks these (refused inputs: 400, not charged). A product or listing the site does not have is a charged 404.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 60000, body: {} },
});

const SITE = "Victoria's Secret (victoriassecret.com), for Victoria's Secret or PINK.";
const CREDITS = 'Costs 1 credit. Failed calls and refused inputs are not charged; a not-found is charged.';
const MARKETS = 'United States (default, USD), Canada (CAD) or Germany (EUR).';
const PRICES =
	"Prices are as shown by Victoria's Secret in the market's currency: the price it asks now and the original price it shows next to a sale price (empty when it shows only one), with the site's own price text. Savings are never computed. Badges and callouts are the site's own labels and texts as it shows them.";
const TIME = 'Usually 2 to 10 seconds; allow up to 60 seconds.';
const ROW =
	"ID, style ID, color code, name, collection, label, URL, price, original price, price text, original price text, multi-buy text, clearance flag, rating, review count, colors, image and badges";

const TEXT = '={{ String($value).trim() || undefined }}';
const JSON_FILTERS =
	'={{ (() => { const f = typeof $value === "string" ? JSON.parse($value || "{}") : $value; return f && Object.keys(f).length ? f : undefined; })() }}';

const BRAND_OPS = ['search', 'category', 'categories'];
const MARKET_OPS = ['search', 'product', 'category'];

const SEARCH_SORTS = [
	{ name: 'Newest', value: 'newest' },
	{ name: 'Price: High to Low', value: 'price_desc' },
	{ name: 'Price: Low to High', value: 'price_asc' },
	{ name: 'Rating', value: 'rating' },
	{ name: 'Relevance', value: 'relevance' },
];

const CATEGORY_SORTS = [
	{ name: 'Best Sellers', value: 'best_sellers' },
	{ name: 'Newest', value: 'newest' },
	{ name: 'Price: High to Low', value: 'price_desc' },
	{ name: 'Price: Low to High', value: 'price_asc' },
	{ name: 'Recommended', value: 'recommended' },
	{ name: 'Sale', value: 'sale' },
	{ name: 'Top Rated', value: 'top_rated' },
];

const filtersOption = (prefix: string): INodeProperties => ({
	displayName: 'Filters (JSON)',
	name: `${prefix}Filters`,
	type: 'json',
	default: '{}',
	description:
		'The site\'s own filters from an earlier answer\'s facets: a facet\'s ID to one value or a list of up to 20 (any of them), up to 10 facets, e.g. {"sizes": "34D"}. The facet "brand" is the site\'s own sub-brand list, not the Brand field.',
	routing: { request: { body: { filters: JSON_FILTERS } } },
});

export const victoriassecretOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['victoriassecret'] } },
		options: [
			{
				name: 'Get Categories',
				value: 'categories',
				action: 'Get victoriassecret categories',
				description: `The brand's main menu on the US store: the store, brand, country, count, categories (name, URL, ID, listing flag, children with their group) and notes. A node with the listing flag has an ID to send to Get Category; the same IDs work for Canada and Germany where the site carries the listing. ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/victoriassecret/categories'),
			},
			{
				name: 'Get Category',
				value: 'category',
				action: 'Get a victoriassecret category',
				description: `One listing by ID or link, such as push-up bras, new arrivals or sale: the store, brand, country, currency, ID, sort, filters sent, filters the site did not apply, the site's total, its sections (ID, name, total, offset, count, next offset, and up to 100 items each: ${ROW}, plus color, new flag and callouts), the facets (ID, name, options with value, name, available and selected), the seven sorts and notes. More of one section with a Section ID and Offset. ${MARKETS} ${PRICES} A listing the site does not have is a charged 404. ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/victoriassecret/category'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a victoriassecret product',
				description: `One product by ID or link: the store, country, currency, requested, ID, brand, collection, name, category, class, URL, new, out-of-stock and gift-card flags, the site's own callouts, size labels (e.g. Band and Cup), the featured style and color, the price range, and every style (style ID, name, label, description, fabric) with its colors (code, name, color, title, images, badges) and every size (size, band, cup, variant ID, price, original price, price text, price type, clearance flag, the site's own status and availability, the size's online stock figure as the site's product data carries it, callouts), and notes. Rating and reviews are not on the product (search and category carry rating and review count). Models' names and measurements are never returned. ${MARKETS} ${PRICES} A product the site does not have is a charged 404. ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/victoriassecret/product'),
			},
			{
				name: 'Get Stores',
				value: 'stores',
				action: 'Get victoriassecret stores',
				description: `The Victoria's Secret and PINK stores near a US ZIP code, a place or a point, nearest first (up to 15), as the site's own store locator lists them: the query, the point searched from, count, and each store's ID, name, banner, address, published store phone, distance in miles, map point, regular weekly hours (holiday hours not included), what the store carries, its services and URL, and notes. Store stock is not offered. ${TIME} ${CREDITS}`,
				routing: request('/api/v1/victoriassecret/stores'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search victoriassecret products',
				description: `What the site finds for the words typed, up to 100 items a page: the store, brand, country, currency, query, sort, filters sent, filters the site did not apply, the site's total, count, next page token, has more, the items (${ROW}), the facets with counts (ID, name, options with value, name, count and selected), the five sorts and notes. Send an item's ID to Get Product. For Canada and Germany a price sort follows the site's US prices, so local prices can be a little out of order (the notes say so). ${MARKETS} ${PRICES} ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/victoriassecret/search'),
			},
		],
		default: 'search',
	},
];

export const victoriassecretFields: INodeProperties[] = [
	{
		displayName: 'Brand',
		name: 'victoriasBrand',
		type: 'options',
		default: 'vs',
		options: [
			{ name: 'PINK', value: 'pink' },
			{ name: "Victoria's Secret", value: 'vs' },
		],
		displayOptions: show(BRAND_OPS),
		description: "Victoria's Secret (the default) or PINK. With a listing URL, the link's brand is used.",
		routing: { request: { body: { brand: '={{ $value === "vs" ? undefined : $value }}' } } },
	},
	{
		displayName: 'Country',
		name: 'victoriasCountry',
		type: 'options',
		default: 'us',
		options: [
			{ name: 'Canada (CAD)', value: 'ca' },
			{ name: 'Germany (EUR)', value: 'de' },
			{ name: 'United States (USD)', value: 'us' },
		],
		displayOptions: show(MARKET_OPS),
		description: "The store's market. With a URL, the link's market is used and must agree with it.",
		routing: { request: { body: { country: '={{ $value === "us" ? undefined : $value }}' } } },
	},

	// -- Search Products --
	{
		displayName: 'Query',
		name: 'victoriasSearchQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'push up bra',
		displayOptions: show(['search']),
		description: "Words typed into the site's search box, up to 100 characters",
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'victoriasSearchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['search']),
		options: [
			filtersOption('victoriasSearch'),
			{
				displayName: 'Next Page',
				name: 'victoriasSearchNextPage',
				type: 'string',
				default: '',
				description:
					'The next_page_token of the previous answer, unchanged, with the same query, brand, country, sort and filters: the next page',
				routing: { request: { body: { page_token: TEXT } } },
			},
			{
				displayName: 'Sort',
				name: 'victoriasSearchSort',
				type: 'options',
				default: 'relevance',
				options: SEARCH_SORTS,
				description: "Relevance (the site's own order) by default, or one of the site's four other sorts",
				routing: { request: { body: { sort: '={{ $value }}' } } },
			},
		],
	},

	// -- Get Product --
	{
		displayName: 'Product ID',
		name: 'victoriasProductId',
		type: 'string',
		default: '',
		placeholder: '5000000002',
		displayOptions: show(['product']),
		description: "An item's ID from Search Products or Get Category, the number in a product link, given instead of a URL",
		routing: { request: { body: { id: TEXT } } },
	},
	{
		displayName: 'Product URL',
		name: 'victoriasProductUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.victoriassecret.com/us/vs/bras-catalog/5000000002',
		displayOptions: show(['product']),
		description: 'Or a product link; its market is read from it',
		routing: { request: { body: { url: TEXT } } },
	},

	// -- Get Category --
	{
		displayName: 'Listing ID',
		name: 'victoriasCategoryId',
		type: 'string',
		default: '',
		placeholder: 'c7a41272-69c9-4233-88f1-b76770be9149',
		displayOptions: show(['category']),
		description: 'A listing ID from Get Categories, given instead of a URL',
		routing: { request: { body: { id: TEXT } } },
	},
	{
		displayName: 'Listing URL',
		name: 'victoriasCategoryUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.victoriassecret.com/us/vs/bras/push-up',
		displayOptions: show(['category']),
		description: 'Or a listing link; its market and brand are read from it',
		routing: { request: { body: { url: TEXT } } },
	},
	{
		displayName: 'Additional Options',
		name: 'victoriasCategoryOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['category']),
		options: [
			filtersOption('victoriasCategory'),
			{
				displayName: 'Offset',
				name: 'victoriasCategoryOffset',
				type: 'number',
				default: 0,
				typeOptions: { minValue: 0, maxValue: 5000 },
				description: 'With a Section ID: the position to start at (the next offset of that section)',
				routing: { request: { body: { offset: '={{ $value || undefined }}' } } },
			},
			{
				displayName: 'Section ID',
				name: 'victoriasCategorySectionId',
				type: 'string',
				default: '',
				description: "A section's ID from an earlier answer for this listing: more items of that section, with Offset",
				routing: { request: { body: { section_id: TEXT } } },
			},
			{
				displayName: 'Sort',
				name: 'victoriasCategorySort',
				type: 'options',
				default: 'recommended',
				options: CATEGORY_SORTS,
				description: "Recommended (the site's own order) by default, or one of the site's six other sorts",
				routing: { request: { body: { sort: '={{ $value }}' } } },
			},
		],
	},

	// -- Get Stores --
	{
		displayName: 'Search By',
		name: 'victoriasStoresMode',
		type: 'options',
		default: 'place',
		options: [
			{ name: 'ZIP Code or Place', value: 'place' },
			{ name: 'Coordinates', value: 'coordinates' },
		],
		displayOptions: show(['stores']),
		description: 'Find stores near a US ZIP code or place, or near a point',
	},
	{
		displayName: 'ZIP Code or Place',
		name: 'victoriasStoresQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: '10001',
		displayOptions: show(['stores'], { victoriasStoresMode: ['place'] }),
		description: 'A US ZIP code or a place such as "Chicago, IL"',
		routing: { request: { body: { query: TEXT } } },
	},
	{
		displayName: 'Latitude',
		name: 'victoriasStoresLatitude',
		type: 'number',
		required: true,
		default: 0,
		typeOptions: { minValue: -90, maxValue: 90, numberPrecision: 6 },
		displayOptions: show(['stores'], { victoriasStoresMode: ['coordinates'] }),
		description: 'Latitude of the point to search from',
		routing: { request: { body: { latitude: '={{ $value }}' } } },
	},
	{
		displayName: 'Longitude',
		name: 'victoriasStoresLongitude',
		type: 'number',
		required: true,
		default: 0,
		typeOptions: { minValue: -180, maxValue: 180, numberPrecision: 6 },
		displayOptions: show(['stores'], { victoriasStoresMode: ['coordinates'] }),
		description: 'Longitude of the point to search from',
		routing: { request: { body: { longitude: '={{ $value }}' } } },
	},
];
