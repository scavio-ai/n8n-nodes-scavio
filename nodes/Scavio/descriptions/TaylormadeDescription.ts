import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['taylormade'], operation, ...extra },
});

// TaylorMade (taylormadegolf.com and its UK store). 5 operations, 1 credit each on every market. credits_used is the
// truth. Every operation usually answers in 5 to 70 s, up to about 180 s with a retry, so each carries a 180s timeout.
// Country (us, gb) is offered on Search Products, Get Category and Get Product and sent only when it is not us; Get
// Reviews and Get Search Suggestions are US only. Sorts: price_asc and price_desc. Get Category needs exactly one of
// Category Path or Category URL; Get Product and Get Reviews need Product ID or Product URL. Filters are a JSON object
// {facets[].id: value or [values]}, at most 6 facets. Suggestions need 3 characters. The backend checks these (refused
// inputs: 400, not charged).
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 180000, body: {} },
});

const SITE = "TaylorMade's own online store (taylormadegolf.com and taylormadegolf.co.uk).";
const US_SITE = "TaylorMade's own US online store (taylormadegolf.com), the only store this operation covers.";
const CREDITS = 'Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit.';
const MARKETS =
	"United States (USD) or United Kingdom (GBP), chosen with Country; each is the store's own catalog and prices.";
const PRICES =
	"Prices are as shown by TaylorMade in the store's currency, with the struck price where the site shows one and the site's own texts as written; Scavio computes no saving. An item whose price the store does not show on the page (such as See Price in Cart) carries no price, a price-hidden flag and the store's message; a separate price for signed-in members is flagged and never returned.";
const PRICE =
	'price, highest price, price text, struck price and its text, price-hidden flag, price message and member-price flag';
const ROW = `product ID, name, URL, ${PRICE}, badges, promotions and colors (value, name)`;
const GRID =
	"the store, country, language, currency, sort and the sort the site reports it used, page, page size, total (the site's own count), has more, count, the filters and price band sent, the facets (the site's own filters, each with options carrying value, label, selected flag and, for the price band, its lowest and highest price, with no count per option; send a facet's ID and option values back in Filters exactly as given), the sorts and notes";
const GROUP =
	'An item without a price can be a page that groups several products. Lists show no stock or ratings: use Get Product.';
const TIME = 'Usually 5 to 70 seconds, up to about 180 seconds with a retry, so allow up to 180 seconds.';

const TEXT = '={{ String($value).trim() || undefined }}';
const JSON_OBJECT =
	'={{ (() => { const f = typeof $value === "string" ? JSON.parse($value || "{}") : $value; return f && Object.keys(f).length ? f : undefined; })() }}';

const gridOptions = (prefix: string): INodeProperties['options'] => [
	{
		displayName: 'Filters (JSON)',
		name: `${prefix}Filters`,
		type: 'json',
		default: '{}',
		description:
			'The site\'s own filters from an earlier answer\'s facets, a facet ID to one option value or an array of them exactly as returned and at most 6, e.g. {"tm_player_type": "Game Improvement"}',
		routing: { request: { body: { filters: JSON_OBJECT } } },
	},
	{
		displayName: 'Max Price',
		name: `${prefix}MaxPrice`,
		type: 'number',
		default: 0,
		typeOptions: { minValue: 0, maxValue: 100000000 },
		description: "Highest price in the store's currency, or 0 for no limit",
		routing: { request: { body: { max_price: '={{ $value || undefined }}' } } },
	},
	{
		displayName: 'Min Price',
		name: `${prefix}MinPrice`,
		type: 'number',
		default: 0,
		typeOptions: { minValue: 0, maxValue: 100000000 },
		description: "Lowest price in the store's currency (the price band options carry both ends)",
		routing: { request: { body: { min_price: '={{ $value }}' } } },
	},
	{
		displayName: 'Page',
		name: `${prefix}Page`,
		type: 'number',
		default: 1,
		typeOptions: { minValue: 1, maxValue: 60 },
		description: 'Page, 1 to 60, of 24 items each',
		routing: { request: { body: { page: '={{ $value }}' } } },
	},
	{
		displayName: 'Sort',
		name: `${prefix}Sort`,
		type: 'options',
		default: 'default',
		options: [
			{ name: 'Price: High to Low', value: 'price_desc' },
			{ name: 'Price: Low to High', value: 'price_asc' },
			{ name: "Site's Default Order", value: 'default' },
		],
		description: "The site's own order unless a price sort is picked",
		routing: { request: { body: { sort: '={{ $value === "default" ? undefined : $value }}' } } },
	},
];

export const taylormadeOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['taylormade'] } },
		options: [
			{
				name: 'Get Category',
				value: 'category',
				action: 'Get a taylormade category',
				description: `One category page by path (such as /drivers/, /irons/ or /putters/, as breadcrumbs link it) or link, 24 items a page: ${GRID}, with the path, URL and title, and the items (${ROW}). Filters include family, player type, hand, flex, price band and sale. ${GROUP} ${MARKETS} ${PRICES} A path without a product list is a charged 404. ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/taylormade/category'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a taylormade product',
				description: `One product by ID or link as its page gives it: the store, country, language, currency, requested, redirected flag, product ID, master ID, name, brand, URL, ${PRICE}, the site's stock text and available flag as the page opens, badges, loyalty points, breadcrumbs (name, URL), options (hand, shaft, flex, loft, color or size, each value with its selected and selectable flags), custom options (the custom-build choices, each value with its upcharge and upcharge text), rating (average and count, US store) and notes. Upcharges, such as 420 and +$420.00 for a shaft, are returned as shown and never added into a price; the custom options are empty for a product without them, and can be empty when the page had not finished loading them. No unit counts, stock per variant or store stock. ${MARKETS} ${PRICES} A product the store does not offer is a charged 404. ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/taylormade/product'),
			},
			{
				name: 'Get Reviews',
				value: 'reviews',
				action: 'Get taylormade product reviews',
				description: `The first 8 reviews of a product by ID or link, in the site's order, with the site's own totals: the store, country, language, currency, requested, count, name, review product ID, total ratings, listed reviews, average rating, rating distribution, recommended and not-recommended counts, the reviews (ID, rating, highest rating, title, text, date, recommended flag, product reviewed, language, helpful and unhelpful votes, verified-purchaser, incentivized and syndicated flags, secondary ratings, photo count, TaylorMade's own reply, pros, cons and the site's loyalty-points badge) and notes. Later pages of reviews are not available. Reviewer names, nicknames, IDs and locations are never returned. A product the store does not offer is a charged 404. ${TIME} ${US_SITE} ${CREDITS}`,
				routing: request('/api/v1/taylormade/reviews'),
			},
			{
				name: 'Get Search Suggestions',
				value: 'suggestions',
				action: 'Get taylormade search suggestions',
				description: `What the search box suggests for the words typed so far, at least 3 characters: the store, country, language, currency, query, count, product count, term count, up to 3 products (product ID, name, URL), the searches it proposes and notes. The box shows no prices. Send a product ID to Get Product (some IDs open a page that groups several products). ${TIME} ${US_SITE} ${CREDITS}`,
				routing: request('/api/v1/taylormade/suggestions'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search taylormade products',
				description: `The results of the site's search box for the words typed, 24 items a page: ${GRID}, with the query, the landing URL and the items (${ROW}). TaylorMade answers some words (such as tp5 or headcover) with one of its own pages: the landing URL names it and its items are returned; with a sort, filter, price band or later page such a search is a charged 404 that names the page to send to Get Category. ${GROUP} ${MARKETS} ${PRICES} ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/taylormade/search'),
			},
		],
		default: 'search',
	},
];

export const taylormadeFields: INodeProperties[] = [
	// -- Market: Search Products, Get Category, Get Product --
	{
		displayName: 'Country',
		name: 'taylormadeCountry',
		type: 'options',
		default: 'us',
		options: [
			{ name: 'United Kingdom (GBP)', value: 'gb' },
			{ name: 'United States (USD)', value: 'us' },
		],
		displayOptions: show(['search', 'category', 'product']),
		description: "The TaylorMade store, which answers in its own currency and must match a link's store",
		routing: { request: { body: { country: '={{ $value === "us" ? undefined : $value }}' } } },
	},

	// -- Search Products --
	{
		displayName: 'Query',
		name: 'taylormadeSearchQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'spider putter',
		displayOptions: show(['search']),
		description: "Words typed into the site's search box, up to 100 characters",
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'taylormadeSearchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['search']),
		options: gridOptions('taylormadeSearch'),
	},

	// -- Get Category --
	{
		displayName: 'Category Path',
		name: 'taylormadeCategoryPath',
		type: 'string',
		default: '',
		placeholder: '/drivers/',
		displayOptions: show(['category']),
		description: 'A category path as breadcrumbs and the site menu link it, given instead of a category URL',
		routing: { request: { body: { path: TEXT } } },
	},
	{
		displayName: 'Category URL',
		name: 'taylormadeCategoryUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.taylormadegolf.com/drivers/',
		displayOptions: show(['category']),
		description: 'Or a category link on a TaylorMade store, such as the landing URL of a search, whose store picks the market',
		routing: { request: { body: { url: TEXT } } },
	},
	{
		displayName: 'Additional Options',
		name: 'taylormadeCategoryOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['category']),
		options: gridOptions('taylormadeCategory'),
	},

	// -- Get Product, Get Reviews --
	{
		displayName: 'Product ID',
		name: 'taylormadeProductId',
		type: 'string',
		default: '',
		placeholder: 'DW-TC416',
		displayOptions: show(['product', 'reviews']),
		description: 'A product ID as a search row or the end of a product link gives it, given instead of a product URL',
		routing: { request: { body: { pid: TEXT } } },
	},
	{
		displayName: 'Product URL',
		name: 'taylormadeProductUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.taylormadegolf.com/.../DW-TC416.html',
		displayOptions: show(['product', 'reviews']),
		description: 'Or a product link on a TaylorMade store, whose store picks the market (Get Reviews takes US links only)',
		routing: { request: { body: { url: TEXT } } },
	},

	// -- Get Search Suggestions --
	{
		displayName: 'Query',
		name: 'taylormadeSuggestionsQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'putter',
		displayOptions: show(['suggestions']),
		description: 'Words typed into the search box so far, 3 to 100 characters',
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
];
