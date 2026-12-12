import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['playstationdirect'], operation, ...extra },
});

// PlayStation Direct (direct.playstation.com, Sony's own US store): US store only, USD, so no Country field (the backend
// defaults to us). 2 operations, 1 credit each; credits_used is the truth. Usually 2 to 15 s; allow 60 s (the backend's own
// text), so the request timeout is 60 s. Get Product takes Product Codes (up to 100, comma-separated, sent as one string)
// or a Product URL, never both. Filters are a JSON object {facet id: value or [values]}. The backend checks these (refused
// inputs: 400, not charged). Codes the store does not know are listed in not_found; when none is known the answer is a
// charged 404. A waiting-room answer is an uncharged 503.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 60000, body: {} },
});

const SITE = "PlayStation Direct (direct.playstation.com, Sony's own US store); United States only, prices in USD.";
const CREDITS = 'Costs 1 credit. Failed calls and refused inputs are not charged; a not-found is charged.';
const PRICES =
	"Prices are in USD as shown by PlayStation Direct: the price it asks now and, while the store runs a promotion on an item, the regular price it shows beside it with the promotion's start and end dates (UTC), plus the store's own price text. Savings are never computed.";
const STOCK =
	"Stock status is the store's own (in stock, out of stock, coming soon) with its low-stock flag; the store shows no unit counts. The badge is the store's own (DEAL, EXCLUSIVE, COMING_SOON); a DEAL badge does not always come with a lower price.";
const QUEUE =
	'When the store holds visitors in its waiting room (its queue on busy release days), the answer is an uncharged 503: try again later.';
const TIME = 'Usually 2 to 15 seconds; allow up to 60 seconds.';

const TEXT = '={{ String($value).trim() || undefined }}';
const JSON_FILTERS =
	'={{ (() => { const f = typeof $value === "string" ? JSON.parse($value || "{}") : $value; return f && Object.keys(f).length ? f : undefined; })() }}';

const SORTS = [
	{ name: 'Name: A to Z', value: 'name_asc' },
	{ name: 'Name: Z to A', value: 'name_desc' },
	{ name: 'Newest', value: 'newest' },
	{ name: 'Price: High to Low', value: 'price_desc' },
	{ name: 'Price: Low to High', value: 'price_asc' },
];

export const playstationdirectOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['playstationdirect'] } },
		options: [
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a playstationdirect product',
				description: `Up to 100 products by product code in one call, or one by its page link: the store, country, currency, requested, URL, count, the products (ID, name, overline, base product, price, regular price, price text, regular price text, promotion start and end, stock status, low-stock flag, purchasable, pre-order flag, release date and the store's release date text, the store's per-order limit (empty when it sets no number), sign-in-to-buy and PlayStation Plus flags, badge, primary category, category path with codes, compatibility notices), the codes the store does not know (not found) and notes. When no code is known the answer is a charged 404. ${PRICES} ${STOCK} ${QUEUE} ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/playstationdirect/product'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search playstationdirect products',
				description: `What the store finds for the words typed, or the whole store when no words are sent (PS5 consoles, controllers, headsets, accessories, games, Certified Refurbished hardware and merchandise), up to 100 items a page: the store, country, currency, query, sort, filters sent, filters the store did not apply, page, page size, the store's total, page count, count, has more, the items (ID, name, URL, image, price, regular price, price text, regular price text, promotion start and end, stock status, low-stock flag, pre-order flag, release date, sign-in-to-buy and PlayStation Plus flags, badge, base product), the facets with counts (ID, name, multi-select, options with value, name, count and selected), the five sorts, the store's page for these words and notes. Send an item's ID to Get Product. ${PRICES} ${STOCK} ${QUEUE} ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/playstationdirect/search'),
			},
		],
		default: 'search',
	},
];

export const playstationdirectFields: INodeProperties[] = [
	// -- Search Products --
	{
		displayName: 'Query',
		name: 'psdirectSearchQuery',
		type: 'string',
		default: '',
		placeholder: 'dualsense',
		displayOptions: show(['search']),
		description: "Words typed into the store's search box, up to 100 characters. Leave empty to list the whole store.",
		routing: { request: { body: { query: TEXT } } },
	},
	{
		displayName: 'Additional Options',
		name: 'psdirectSearchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['search']),
		options: [
			{
				displayName: 'Filters (JSON)',
				name: 'psdirectSearchFilters',
				type: 'json',
				default: '{}',
				description:
					'The store\'s own filters, one value or a list per facet (up to 10 each, 20 in all), e.g. {"genre": ["Action", "Adventure"]}, {"badge": "DEAL"} or {"category": "SIECategory112"}. Facet IDs: playable_device, featured_games, genre, age_rating (values from an earlier answer\'s facets), category (a category code from a product\'s category path) and badge (DEAL, EXCLUSIVE, COMING_SOON; a DEAL badge does not always come with a lower price).',
				routing: { request: { body: { filters: JSON_FILTERS } } },
			},
			{
				displayName: 'Page',
				name: 'psdirectSearchPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 50 },
				description: 'Page, 1 to 50',
				routing: { request: { body: { page: '={{ $value || undefined }}' } } },
			},
			{
				displayName: 'Page Size',
				name: 'psdirectSearchPageSize',
				type: 'number',
				default: 24,
				typeOptions: { minValue: 1, maxValue: 100 },
				description: 'Items per page, 1 to 100 (default 24)',
				routing: { request: { body: { page_size: '={{ $value || undefined }}' } } },
			},
			{
				displayName: 'Sort',
				name: 'psdirectSearchSort',
				type: 'options',
				default: 'newest',
				options: SORTS,
				description: "Newest (the store's own Most Recent order) by default, by name or by price",
				routing: { request: { body: { sort: '={{ $value === "newest" ? undefined : $value }}' } } },
			},
		],
	},

	// -- Get Product --
	{
		displayName: 'Product Codes',
		name: 'psdirectProductIds',
		type: 'string',
		default: '',
		placeholder: '1000039935, 1000035016',
		displayOptions: show(['product']),
		description:
			"1 to 100 of the store's product codes (an item's ID from Search Products), comma-separated, given instead of a URL. One call costs 1 credit whatever the count.",
		routing: { request: { body: { ids: TEXT } } },
	},
	{
		displayName: 'Product URL',
		name: 'psdirectProductUrl',
		type: 'string',
		default: '',
		placeholder: 'https://direct.playstation.com/en-us/buy-accessories/dualsense-wireless-controller',
		displayOptions: show(['product']),
		description: 'Or one product page link of the store',
		routing: { request: { body: { url: TEXT } } },
	},
];
