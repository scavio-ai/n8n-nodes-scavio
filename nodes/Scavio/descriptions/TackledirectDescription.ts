import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['tackledirect'], operation, ...extra },
});

// TackleDirect (tackledirect.com, one US store): US only, USD. 5 operations, 1 credit each. credits_used is the truth.
// Search Products, Get Product and Get Search Suggestions usually answer in 1 to 5 s and Get Reviews in 10 to 20 s, so
// they carry a 60s timeout; Get Product Group can take 20 to 60 s and carries 180s. Search Products needs a query or
// filters (filters alone browse the store); Get Product needs exactly one of Product URL or SKU. Filters are a JSON
// object {facet param: value, [values] or {low, high}}: params as an answer's facets[].param gives them (such as
// manufacturer, nt_tackle_type or nt_item_availability), values the plain text facets[].options[].value shows, at most
// 10 params and 20 values each; the range facets (ss_price, pd_rating, item_on_sale_percent) take one range, "low-high"
// with * for an open end or {low, high}. Items on sale and closeouts are filters; there is no category operation. The
// backend checks these (refused inputs: 400, not charged). Country is not offered as a field: us is the only market and
// the default.
const request = (url: string, timeout = 60000) => ({
	request: { method: 'POST' as const, url, timeout, body: {} },
});

const SITE = 'TackleDirect (tackledirect.com, one US store), US only, prices in USD.';
const ONE = 'Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit.';
const ANON =
	'Anonymous view only: items the site sells to its members only are not offered and no member price is returned. The site publishes no unit counts.';
const ROW =
	"SKU, product ID, name, brand, URL, image, Our Price, the struck-through MSRP, the price range for a page whose models differ in price, sale flag, the site's own sale percent figure, the site's own stock code and words (1 In-Stock, 2 Available, 3 Pre-Order), free shipping and new flags, rating, has options, its models' SKUs, offers, the site's own tags and the date added";
const FAST = 'Usually answers in 1 to 5 seconds.';

const TEXT = '={{ String($value).trim() || undefined }}';
const JSON_FILTERS =
	'={{ (() => { const f = typeof $value === "string" ? JSON.parse($value || "{}") : $value; return f && Object.keys(f).length ? f : undefined; })() }}';

const SORTS = [
	{ name: 'Best Selling', value: 'best_selling' },
	{ name: 'Highest Rated', value: 'highest_rated' },
	{ name: 'Most Popular', value: 'most_popular' },
	{ name: 'Newest', value: 'newest' },
	{ name: 'Price: High to Low', value: 'price_desc' },
	{ name: 'Price: Low to High', value: 'price_asc' },
	{ name: 'Relevance', value: 'relevance' },
];

const sorted = (opts: INodeProperties[]): INodeProperties[] =>
	[...opts].sort((a, b) => a.displayName.localeCompare(b.displayName));

export const tackledirectOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['tackledirect'] } },
		options: [
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a tackledirect product',
				description: `One product by link or SKU as its page shows it: name, brand, URL, product ID, SKU, UPC, MPN, GTIN, item type (product or group), the price with the site's own label (Now), the Was price, the site's own % Off text, MSRP and You save text (each only when the page shows it), price-hidden flag and call-for-price message, in-stock and purchasable flags, purchasing and stock messages, availability, rating, rating count, review family, Prop 65 text and breadcrumbs. Prices are as shown by TackleDirect and Scavio computes no saving. No image field: use the image of a Search Products row. A group page shows no price of its own: send its URL to Get Product Group. An unknown link or SKU is a charged 404. ${ANON} ${FAST} ${SITE} ${ONE}`,
				routing: request('/api/v1/tackledirect/product'),
			},
			{
				name: 'Get Product Group',
				value: 'productGroup',
				action: 'Get a tackledirect product group',
				description: `Every model of a page for several models (rods in several lengths and powers, line in several tests): name, brand, URL, MPN, image, count and each model's SKU, name, link, price, currency, availability (the page's own code, such as InStock, OutOfStock or PreOrder), in-stock flag and image. Prices are as shown by TackleDirect; send a model's link to Get Product for its Was and MSRP prices. An unknown link is a charged 404. ${ANON} Can take 20 to 60 seconds, so it carries a 180-second timeout; an attempt that fails at the source is retried once, then answered as an unbilled 502. ${SITE} ${ONE}`,
				routing: request('/api/v1/tackledirect/product-group', 180000),
			},
			{
				name: 'Get Reviews',
				value: 'reviews',
				action: 'Get tackledirect reviews',
				description: `A product's review rollup (rating, review count, the 1 to 5 star breakdown with the site's own percent text, the share who recommend it as shown) and the first 10 reviews its page shows, in its own order, with no paging: rating, title, text, date, the site's Verified Buyer badge, pros and cons. Reviews are filed per product family, so models of one family share them. Reviewer names and locations are never returned. Usually answers in 10 to 20 seconds. An unknown link is a charged 404. ${SITE} ${ONE}`,
				routing: request('/api/v1/tackledirect/reviews'),
			},
			{
				name: 'Get Search Suggestions',
				value: 'suggestions',
				action: 'Get tackledirect search suggestions',
				description: `The searches the site's search box suggests for a few letters, in its own order (its completion first). Send one as the query of Search Products. ${FAST} ${SITE} ${ONE}`,
				routing: request('/api/v1/tackledirect/suggestions'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search tackledirect products',
				description: `Keyword search, or a browse of the whole store by filters alone, 50 items per page up to page 200 (the first page shows 49: its 50th slot is the site's own banner), with the site's seven sorts and its own filters with counts: query, sort, page, total (the site's own count), total pages, has more, the page the search box sends the keywords to when it does, corrected query, did you mean, the filters sent and applied, the facets (param, label, type, options with value, label, count and selected; send a param and a value back in Filters exactly as given) and one row per item (${ROW}). Prices are as shown by TackleDirect and Scavio computes no saving. Items on sale and closeouts are filters, such as {"nt_item_availability": "On Sale"}; there is no category operation. A row with has options is a page for several models: send its URL to Get Product Group. ${ANON} ${FAST} ${SITE} ${ONE}`,
				routing: request('/api/v1/tackledirect/search'),
			},
		],
		default: 'search',
	},
];

export const tackledirectFields: INodeProperties[] = [
	// -- Search Products --
	{
		displayName: 'Query',
		name: 'tackledirectSearchQuery',
		type: 'string',
		default: '',
		placeholder: 'gamakatsu octopus hook',
		displayOptions: show(['search']),
		description: 'Keywords to search for, which may be left empty when Filters are set to browse the whole store by filters',
		routing: { request: { body: { query: TEXT } } },
	},
	{
		displayName: 'Additional Options',
		name: 'tackledirectSearchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['search']),
		options: sorted([
			{
				displayName: 'Filters (JSON)',
				name: 'tackledirectSearchFilters',
				type: 'json',
				default: '{}',
				description:
					'The site\'s own filters from an earlier answer\'s facets, a facet param to one value, a list or a range for price, rating and sale percent, e.g. {"manufacturer": ["Gamakatsu"], "ss_price": {"low": 10, "high": 24.99}}',
				routing: { request: { body: { filters: JSON_FILTERS } } },
			},
			{
				displayName: 'Page',
				name: 'tackledirectSearchPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 200 },
				description: 'Page, 1 to 200, with 50 items per page',
				routing: { request: { body: { page: '={{ $value }}' } } },
			},
			{
				displayName: 'Sort',
				name: 'tackledirectSearchSort',
				type: 'options',
				default: 'relevance',
				options: SORTS,
				description: "One of the site's seven sorts (relevance by default)",
				routing: { request: { body: { sort: '={{ $value }}' } } },
			},
		]),
	},

	// -- Get Product --
	{
		displayName: 'Product URL',
		name: 'tackledirectProductUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.tackledirect.com/ocean-tackle-international-oti-5106-10-raptor-lure-hooks-10-0-3pk.html',
		displayOptions: show(['product']),
		description: 'A product link on tackledirect.com from a search row, given instead of a SKU',
		routing: { request: { body: { url: TEXT } } },
	},
	{
		displayName: 'SKU',
		name: 'tackledirectProductSku',
		type: 'string',
		default: '',
		placeholder: 'OTI-5106-10',
		displayOptions: show(['product']),
		description: "Or a SKU as the site writes it, from a search row or its models' SKUs",
		routing: { request: { body: { sku: TEXT } } },
	},

	// -- Get Product Group, Get Reviews --
	{
		displayName: 'Product URL',
		name: 'tackledirectPageUrl',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'https://www.tackledirect.com/penn-ally-ii-boat-conventional-rods.html',
		displayOptions: show(['productGroup', 'reviews']),
		description: 'A product link on tackledirect.com from a search row',
		routing: { request: { body: { url: '={{ String($value).trim() }}' } } },
	},

	// -- Get Search Suggestions --
	{
		displayName: 'Query',
		name: 'tackledirectSuggestionsQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'penn re',
		displayOptions: show(['suggestions']),
		description: "The letters typed into the site's search box, at least 2",
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
];
