import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['bhphoto'], operation, ...extra },
});

// B&H Photo (bhphotovideo.com): US store only, USD, so no Country field (the backend defaults to us). 2 operations,
// 2 credits each; credits_used is the truth. Usually 4 to 12 s; allow 90 s (the backend's own text), so the request
// timeout is 90 s. Filter is a JSON object with ONE filter per search in total: one facet id with one value
// ({facet id: value}); a second pair is refused. Get Product takes a Product Number or a Product URL, never both. The
// backend checks these (refused inputs: 400, not charged). A number the site does not know is a charged 404; a refused
// request from the site is an uncharged 502.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 90000, body: {} },
});

const SITE =
	'B&H Photo (bhphotovideo.com: cameras, lenses, audio, lighting, computers and pro video gear); United States only, prices in USD. Scavio is not affiliated with B&H Photo.';
const CREDITS = 'Costs 2 credits. Failed calls and refused inputs are not charged; a not-found is charged.';
const PRICES =
	'Prices are in USD as shown by B&H Photo: the price it shows now, the higher price it shows struck through beside it and its own savings labels with the amounts it prints. Savings are never computed; an item whose price the site does not show comes back with an empty price.';
const STOCK =
	'Stock status and the stock message are both the site\'s own, returned apart: B&H Photo shows "In Stock" for the status IN_STOCK and the message for every other status. The site shows no unit counts.';
const REFUSED = 'When the site refuses a request, the answer is an uncharged 502: try again later.';
const TIME = 'Usually 4 to 12 seconds; allow up to 90 seconds.';

const TEXT = '={{ String($value).trim() || undefined }}';
const JSON_FILTERS =
	'={{ (() => { const f = typeof $value === "string" ? JSON.parse($value || "{}") : $value; return f && Object.keys(f).length ? f : undefined; })() }}';

const SORTS = [
	{ name: 'Best Match', value: 'relevance' },
	{ name: 'Best Sellers', value: 'best_sellers' },
	{ name: 'Brand: A to Z', value: 'brand_asc' },
	{ name: 'Brand: Z to A', value: 'brand_desc' },
	{ name: 'Most Rated', value: 'most_rated' },
	{ name: 'Newest', value: 'newest' },
	{ name: 'Price: High to Low', value: 'price_desc' },
	{ name: 'Price: Low to High', value: 'price_asc' },
	{ name: 'Top Rated', value: 'top_rated' },
];

export const bhphotoOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['bhphoto'] } },
		options: [
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a bhphoto product',
				description: `One product by its B&H number or page link: the store, country, currency, requested and the product (ID, B&H number, manufacturer part, UPC, name, brand, authorized-dealer flag, URL, image, price, regular price, savings labels, price notices, stock status and message, the site's delivery estimate with the place it assumed, which can change between requests, pickup status at its New York City SuperStore with that store's published address, the lowest used, open-box and refurbished offer, every configuration and kit option with its own price and stock, rating and review count (no review text), key features, what is in the box, specifications, mail-in rebates, protection plans with their prices, the per-order limit, places it cannot ship to, flags) and notes. A number the site does not know is a charged 404. ${PRICES} ${STOCK} ${REFUSED} ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/bhphoto/product'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search bhphoto products',
				description: `What the site finds for the words typed, 28 items a page: the store, country, currency, query, sort, filter sent, filter the site did not apply, page, page size, the site's total, page count, count, has more, the items (ID, B&H number, manufacturer part, name, URL, image, price, regular price, savings labels, price notices, stock status, the site's stock message and the text its results page prints beside the item, returned apart, rating, review count, badge, key features, the lowest used, open-box and refurbished offer, mail-in rebates, shipping type, store pickup, flags), the facets with counts (category, brand, savings and stock incl. in stock only, rating and the category's own specs), the price span of the results, the nine sorts, related searches, the site's used count and notes. Send an item's ID to Get Product. ${PRICES} ${STOCK} ${REFUSED} ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/bhphoto/search'),
			},
		],
		default: 'search',
	},
];

export const bhphotoFields: INodeProperties[] = [
	// -- Search Products --
	{
		displayName: 'Query',
		name: 'bhphotoSearchQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'sony a7 iv',
		displayOptions: show(['search']),
		description: "Words typed into the site's search box, up to 200 characters",
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'bhphotoSearchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['search']),
		options: [
			{
				displayName: 'Filter (JSON)',
				name: 'bhphotoSearchFilters',
				type: 'json',
				default: '{}',
				description:
					'ONE filter per search in total, one {facet ID: value} pair from an earlier answer\'s facets, e.g. {"fct_a_filter_by": "03_INSTOCK"} for in-stock items or {"fct_brand_name": "sandisk"}. A second pair or a list of values is refused (not charged); there is no price filter. A filter the site did not apply comes back as unmatched.',
				routing: { request: { body: { filters: JSON_FILTERS } } },
			},
			{
				displayName: 'Page',
				name: 'bhphotoSearchPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 100 },
				description: 'Page, 1 to 100, 28 items a page',
				routing: { request: { body: { page: '={{ $value || undefined }}' } } },
			},
			{
				displayName: 'Sort',
				name: 'bhphotoSearchSort',
				type: 'options',
				default: 'relevance',
				options: SORTS,
				description: "Best Match (the site's own order) by default, best sellers, brand, rating, newest or price",
				routing: { request: { body: { sort: '={{ $value === "relevance" ? undefined : $value }}' } } },
			},
		],
	},

	// -- Get Product --
	{
		displayName: 'Product Number',
		name: 'bhphotoProductId',
		type: 'string',
		default: '',
		placeholder: '1667800',
		displayOptions: show(['product']),
		description:
			"B&H Photo's product number (an item's ID from Search Products, the number in a product link before -REG), given instead of a URL",
		routing: { request: { body: { id: TEXT } } },
	},
	{
		displayName: 'Product URL',
		name: 'bhphotoProductUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.bhphotovideo.com/c/product/1667800-REG/sony_ilce_7m4_b_alpha_a7_iv_mirrorless.html',
		displayOptions: show(['product']),
		description: 'Or one product page link of the site (new items; used and open-box offers come with the product)',
		routing: { request: { body: { url: TEXT } } },
	},
];
