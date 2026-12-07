import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['adidas'], operation, ...extra },
});

// adidas (adidas.com, the US store): US only, USD. 8 operations, 2 credits each. credits_used is the truth. Calls
// usually answer in 2 to 7 s, so every operation carries a 60s timeout. Get Category needs exactly one of Path or URL;
// Get Product and Get Availability need one of Article or Product URL; Get Stores needs exactly one of a ZIP code or
// Latitude + Longitude (together). Filters are a JSON object {facets[].options[].param: value or [values]}, params and
// values exactly as an answer returns them (such as searchcolor, division, v_size_en_us, price_min or price_max), at
// most 10 params and 20 values each; several values of one facet match any of them. The backend checks these (refused
// inputs: 400, not charged). Country is not offered as a field: us is the only market and the default.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 60000, body: {} },
});

const SITE = 'adidas (adidas.com, the US store), US only, prices in USD.';
const TWO = 'Failed calls and refused inputs are not charged; a not-found is charged. Costs 2 credits.';
const PRICES =
	"Prices are as shown by adidas: the standard (list) price, the sale price it sells at today (the same figure when the item is not on sale) and the site's own sale percentage text. Scavio computes no saving. A member-only or app-only price is never returned as a price.";
const ROW =
	"article number (product ID), model number (model ID), name, subtitle, URL, image, standard price, sale price, sale percentage, badge, division, category, sport, rating, rating count, orderable and preorderable flags, online-from and preview-to dates, flash sale and personalizable flags, extra checkout options, color count, color articles and available sizes";
const GRID = `48 per page, with the total (the site's own count), total pages, has more, the page title, breadcrumbs, the filters the site applied, the filters sent, the facets (param, title, type, multiselect, options with param, value, label, count and selected; send an option's param and value back in Filters exactly as given) and the sorts; one row per item (${ROW}). Online units per size: Get Availability`;
const FAST = 'Usually answers in 2 to 7 seconds.';
const ARTICLE_OPS = ['product', 'availability'];

const TEXT = '={{ String($value).trim() || undefined }}';
const JSON_FILTERS =
	'={{ (() => { const f = typeof $value === "string" ? JSON.parse($value || "{}") : $value; return f && Object.keys(f).length ? f : undefined; })() }}';

const SORTS = [
	{ name: 'Newest', value: 'newest' },
	{ name: 'Price: High to Low', value: 'price_desc' },
	{ name: 'Price: Low to High', value: 'price_asc' },
	{ name: 'Relevance', value: 'relevance' },
	{ name: 'Top Sellers', value: 'top_sellers' },
];

const REVIEW_SORTS = [
	{ name: 'Helpful', value: 'helpful' },
	{ name: 'Newest', value: 'newest' },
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
			'The site\'s own filters from an earlier answer\'s facets: an option\'s param to one value or a list, up to 10 params, exactly as returned, e.g. {"searchcolor": "white", "division": "shoes"}',
		routing: { request: { body: { filters: JSON_FILTERS } } },
	},
	{
		displayName: 'Page',
		name: `${prefix}Page`,
		type: 'number',
		default: 1,
		typeOptions: { minValue: 1, maxValue: 100 },
		description: 'Page, 1 to 100, with 48 items per page',
		routing: { request: { body: { page: '={{ $value }}' } } },
	},
	{
		displayName: 'Sort',
		name: `${prefix}Sort`,
		type: 'options',
		default: 'relevance',
		options: SORTS,
		description: "Relevance (the site's own order) by default, or one of the site's four sorts",
		routing: { request: { body: { sort: '={{ $value }}' } } },
	},
];

export const adidasOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['adidas'] } },
		options: [
			{
				name: 'Get Availability',
				value: 'availability',
				action: 'Get adidas online stock per size',
				description: `Online stock per size of one article by article number or link: the article's status, extra checkout options and every size with its SKU, size, the site's own status (such as IN_STOCK or NOT_AVAILABLE) and adidas' own online units, exact below 15. The site caps the figure at 15: a size at the cap has empty online units, online units text 15+ and the capped flag true (at least 15 units, never a plain 15). Units are adidas' own figures, never derived or totalled by Scavio. A store's exact units of one size: Get Store Stock with the size's SKU. An unknown article is a charged 404. ${FAST} ${SITE} ${TWO}`,
				routing: request('/api/v1/adidas/availability'),
			},
			{
				name: 'Get Category',
				value: 'category',
				action: 'Get adidas category products',
				description: `The items of one category page by path or link, sorted, filtered and paged like Search Products, ${GRID}. ${PRICES} A path that is not one of the site's category pages is a charged 404. ${FAST} ${SITE} ${TWO}`,
				routing: request('/api/v1/adidas/category'),
			},
			{
				name: 'Get Deals',
				value: 'deals',
				action: 'Get adidas sale products',
				description: `The site's own Sale page: every item adidas has on sale with its standard price, sale price and sale percentage as shown. Narrow it with the site's own filters (such as division, sale percentage or color); sorted, filtered and paged like Search Products, ${GRID}. ${PRICES} ${FAST} ${SITE} ${TWO}`,
				routing: request('/api/v1/adidas/deals'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get an adidas product',
				description: `One article by article number or link as the site gives it: model number, base model number, name, subtitle, URL, brand, color, gender, category, sport, franchise, product line, product type, fit, materials, closure, partners, breadcrumbs, current price, standard price, sale price and discount text, on-sale and outlet flags, other price types (names only), badges, promo callouts as shown, orderable flag, max order quantity, the site's own launch flags (flash sale, preview, waiting room, special launch), member flags as given, highlights, images, every size with its SKU and GTIN, and the model's other colors with their standard price. Prices are as shown by adidas and Scavio computes no saving; a member-only or app-only price is never returned as a price (when the current price differs from both the standard and the sale price, it is empty, with a note). Reviews: Get Reviews with the model number. An unknown article is a charged 404. ${FAST} ${SITE} ${TWO}`,
				routing: request('/api/v1/adidas/product'),
			},
			{
				name: 'Get Reviews',
				value: 'reviews',
				action: 'Get adidas reviews',
				description: `A model's reviews, newest or most helpful first, 1 to 10 per call with offset paging, with the site's own total (which can include English reviews from its other storefronts) and has more: review ID, title, text, rating, rating range, recommended, date, date text, locale, color, badges, incentivized and verified purchaser flags, helpful and unhelpful votes, photo count and response count. Reviewer names and the site's AI-written review summary are never returned. ${FAST} ${SITE} ${TWO}`,
				routing: request('/api/v1/adidas/reviews'),
			},
			{
				name: 'Get Store Stock',
				value: 'storeStock',
				action: 'Get adidas store stock',
				description: `The status (such as IN_STOCK, LOW_ON_STOCK or OUT_OF_STOCK) and exact units of one size, by SKU, at one store, by store ID, as adidas gives them. Units are adidas' own figure exactly as given, never derived or totalled by Scavio. Store IDs: Get Stores; SKUs: Get Availability or Get Product. A store or SKU without a stock record is a charged 404. ${FAST} ${SITE} ${TWO}`,
				routing: request('/api/v1/adidas/store-stock'),
			},
			{
				name: 'Get Stores',
				value: 'stores',
				action: 'Get adidas stores',
				description: `Up to 20 adidas stores nearest a US ZIP code (from its center) or a point, as the site's own store finder lists them (Originals, Outlet and concept stores among them): store ID, name, street, city, published phone, latitude, longitude, the site's own distance in km, store features and weekly hours (24-hour times). Send a store ID to Get Store Stock. ${FAST} ${SITE} ${TWO}`,
				routing: request('/api/v1/adidas/stores'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search adidas products',
				description: `Keyword search with the site's own order or its four sorts (price low to high and high to low, newest, top sellers) and its own filters with counts, ${GRID}. Also returns the keyword the site searched and its own match pass. Send an article number to Get Product or Get Availability, a model number to Get Reviews. ${PRICES} ${FAST} ${SITE} ${TWO}`,
				routing: request('/api/v1/adidas/search'),
			},
		],
		default: 'search',
	},
];

export const adidasFields: INodeProperties[] = [
	// -- Search Products --
	{
		displayName: 'Query',
		name: 'adidasSearchQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'samba',
		displayOptions: show(['search']),
		description: 'Keywords to search for',
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
	options('adidasSearchOptions', ['search'], gridOptions('adidasSearch')),

	// -- Get Category --
	{
		displayName: 'Path',
		name: 'adidasCategoryPath',
		type: 'string',
		default: '',
		placeholder: 'women-running-shoes',
		displayOptions: show(['category']),
		description: "A category page's path as the site links it, such as women-running-shoes, samba or boys-youth-shoes, given instead of a URL",
		routing: { request: { body: { path: TEXT } } },
	},
	{
		displayName: 'URL',
		name: 'adidasCategoryUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.adidas.com/us/women-running-shoes',
		displayOptions: show(['category']),
		description: 'Or a category link on adidas.com, whose sort, page and filters are kept unless you set your own',
		routing: { request: { body: { url: TEXT } } },
	},
	options('adidasCategoryOptions', ['category'], gridOptions('adidasCategory')),

	// -- Get Deals --
	options('adidasDealsOptions', ['deals'], gridOptions('adidasDeals')),

	// -- Get Product, Get Availability --
	{
		displayName: 'Article',
		name: 'adidasArticle',
		type: 'string',
		default: '',
		placeholder: 'B75806',
		displayOptions: show(ARTICLE_OPS),
		description: "The article number from a search row's product ID or a product's colors, given instead of a product URL",
		routing: { request: { body: { article: TEXT } } },
	},
	{
		displayName: 'Product URL',
		name: 'adidasProductUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.adidas.com/us/samba-og-shoes/B75806.html',
		displayOptions: show(ARTICLE_OPS),
		description: 'Or a product link on adidas.com',
		routing: { request: { body: { url: TEXT } } },
	},

	// -- Get Reviews --
	{
		displayName: 'Model Number',
		name: 'adidasReviewsModel',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'SAMBAU2312',
		displayOptions: show(['reviews']),
		description: "The model number from a search row's model ID or a product's model number",
		routing: { request: { body: { model: '={{ String($value).trim() }}' } } },
	},
	options('adidasReviewsOptions', ['reviews'], [
		{
			displayName: 'Limit',
			name: 'adidasReviewsLimit',
			type: 'number',
			default: 10,
			typeOptions: { minValue: 1, maxValue: 10 },
			description: 'Max number of results to return',
			routing: { request: { body: { limit: '={{ $value }}' } } },
		},
		{
			displayName: 'Offset',
			name: 'adidasReviewsOffset',
			type: 'number',
			default: 0,
			typeOptions: { minValue: 0, maxValue: 10000 },
			description: 'How many reviews to skip, so the next page is the offset plus the limit',
			routing: { request: { body: { offset: '={{ $value }}' } } },
		},
		{
			displayName: 'Sort',
			name: 'adidasReviewsSort',
			type: 'options',
			default: 'newest',
			options: REVIEW_SORTS,
			description: 'Newest first by default, or the most helpful first',
			routing: { request: { body: { sort: '={{ $value }}' } } },
		},
	]),

	// -- Get Stores --
	{
		displayName: 'ZIP Code',
		name: 'adidasStoresZip',
		type: 'string',
		default: '',
		placeholder: '90012',
		displayOptions: show(['stores']),
		description: 'A 5-digit US ZIP code to list the stores nearest its center, given instead of a latitude and longitude',
		routing: { request: { body: { zip: TEXT } } },
	},
	options('adidasStoresOptions', ['stores'], [
		{
			displayName: 'Latitude',
			name: 'adidasStoresLatitude',
			type: 'number',
			default: 0,
			typeOptions: { minValue: -90, maxValue: 90, numberPrecision: 6 },
			description: 'Or a point instead of a ZIP code: its latitude, set together with the longitude',
			routing: { request: { body: { latitude: '={{ $value }}' } } },
		},
		{
			displayName: 'Longitude',
			name: 'adidasStoresLongitude',
			type: 'number',
			default: 0,
			typeOptions: { minValue: -180, maxValue: 180, numberPrecision: 6 },
			description: "The point's longitude, set together with the latitude",
			routing: { request: { body: { longitude: '={{ $value }}' } } },
		},
	]),

	// -- Get Store Stock --
	{
		displayName: 'Store ID',
		name: 'adidasStockStoreId',
		type: 'string',
		required: true,
		default: '',
		placeholder: '9990004026',
		displayOptions: show(['storeStock']),
		description: 'An adidas store ID from Get Stores',
		routing: { request: { body: { store_id: '={{ String($value).trim() }}' } } },
	},
	{
		displayName: 'SKU',
		name: 'adidasStockSku',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'B75806_590',
		displayOptions: show(['storeStock']),
		description: "One size's SKU from Get Availability or a product's sizes",
		routing: { request: { body: { sku: '={{ String($value).trim() }}' } } },
	},
];
