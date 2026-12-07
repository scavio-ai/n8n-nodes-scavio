import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[]) => ({
	show: { resource: ['hersheys'], operation },
});

// The Hershey's Store (shop.hersheys.com, US, USD). 5 operations, 1 credit each. credits_used is the truth. Operations
// usually answer in 1 to 10 s and carry a 120s timeout; Get Reviews takes 15 to 30 s and carries 180s. Sorts:
// customer_favorites (the store's own order, sent as nothing), best_selling, newest, price_asc, price_desc. Get Category
// needs exactly one of Category Path or Category URL; Get Product and Get Reviews need Product ID or Product URL. Filters
// are a JSON object {facets[].id: value or [values]}, at most 6 facets. The backend checks these (refused inputs: 400,
// not charged).
const request = (url: string, timeout = 120000) => ({
	request: { method: 'POST' as const, url, timeout, body: {} },
});

const SITE = "The Hershey's Store (shop.hersheys.com, US).";
const CREDITS = 'Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit.';
const PRICES =
	"Prices are in US dollars as shown by The Hershey's Store, with the struck price where the store shows one; Scavio computes no saving. Promotions are the store's offers as written; an offer such as 5 for $25 is not part of the price.";
const ROW =
	'product ID, name, brand, URL, price, struck price, available flag, stock line, badges, promotions, bag type, and cool-ship and exclusive flags';
const GRID =
	"the store, country, currency, the filters and price band sent, sort, page, page size, total (the store's own count), has more, count, the facets (the store's own filters, each with options carrying value, selected flag and, for the price band, its lowest and highest price, with no count per option; send a facet's ID and option values back in Filters exactly as given), the store's categories for these results (name, path) and notes";
const LISTS =
	'The stock line in a list is shown only where an item cannot be bought. Past the last page the list is empty and the total null. A filter value the store does not know gives a charged empty list, and a filter it ignores a charged 404.';
const TIME = 'Usually 1 to 10 seconds; allow up to 120 seconds.';
const REVIEWS_TIME = 'Usually 15 to 30 seconds; allow up to 180 seconds.';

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
			'The store\'s own filters from an earlier answer\'s facets, a facet ID to one option value or an array of them exactly as returned and at most 6, e.g. {"by-chocolate-type": "Dark Chocolate"}',
		routing: { request: { body: { filters: JSON_OBJECT } } },
	},
	{
		displayName: 'Max Price',
		name: `${prefix}MaxPrice`,
		type: 'number',
		default: 0,
		typeOptions: { minValue: 0, maxValue: 100000 },
		description: 'Highest price in US dollars, or 0 for no limit',
		routing: { request: { body: { max_price: '={{ $value || undefined }}' } } },
	},
	{
		displayName: 'Min Price',
		name: `${prefix}MinPrice`,
		type: 'number',
		default: 0,
		typeOptions: { minValue: 0, maxValue: 100000 },
		description: 'Lowest price in US dollars, or 0 for no limit',
		routing: { request: { body: { min_price: '={{ $value || undefined }}' } } },
	},
	{
		displayName: 'Page',
		name: `${prefix}Page`,
		type: 'number',
		default: 1,
		typeOptions: { minValue: 1, maxValue: 60 },
		description: 'Page, 1 to 60, of 36 items each',
		routing: { request: { body: { page: '={{ $value }}' } } },
	},
	{
		displayName: 'Sort',
		name: `${prefix}Sort`,
		type: 'options',
		default: 'customer_favorites',
		options: [
			{ name: 'Best Selling', value: 'best_selling' },
			{ name: 'Customer Favorites', value: 'customer_favorites' },
			{ name: 'Newest', value: 'newest' },
			{ name: 'Price: High to Low', value: 'price_desc' },
			{ name: 'Price: Low to High', value: 'price_asc' },
		],
		description: "The store's own order is Customer Favorites",
		routing: { request: { body: { sort: '={{ $value === "customer_favorites" ? undefined : $value }}' } } },
	},
];

export const hersheysOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['hersheys'] } },
		options: [
			{
				name: 'Get Category',
				value: 'category',
				action: 'Get a hersheys category',
				description: `One category by path or link, 36 items a page: a brand, a candy type, a season, gifts or the sale items. Returns ${GRID}, with the path, URL and the items (${ROW}). Some categories are seasonal. ${LISTS} ${PRICES} A page without products is a charged 404. ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/hersheys/category'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a hersheys product',
				description: `One product by its UPC or link: the store, country, currency, requested, product ID, UPC (null for clothing), name, brand, URL, price, struck price, available flag, stock line, in-stock date (the store's expected date, only when it is in the future), highest order quantity, sizes of clothing (size, available flag, price, struck price), badges, promotions, cool-ship flag (the store can ship it in cooled packaging), exclusive flag, bag type, candy type, apparel cut and fit, features (the page's bullet points), breadcrumbs (name, path) and notes. No unit counts, nutrition facts, ingredients or images. ${PRICES} A product the store does not have is a charged 404. ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/hersheys/product'),
			},
			{
				name: 'Get Reviews',
				value: 'reviews',
				action: 'Get hersheys product reviews',
				description: `Ratings, reviews and questions of one product by its UPC or link: the store, country, currency, requested, total ratings, listed reviews, average rating, rating distribution, recommended and not-recommended counts, secondary rating averages, question and answer counts, count, the first 8 reviews, most relevant first (ID, rating, highest rating, title, text, date, recommended flag, product reviewed, language, helpful and unhelpful votes, verified-purchaser, incentivized and syndicated flags, secondary ratings, photo count and the date of the brand's reply), the first 10 questions with their answers (null when the questions did not load) and notes. Later ones are not available. The total also counts ratings without text, so a product can have a rating and no listed review. Names, IDs and locations of the people who wrote them are never returned, and e-mail addresses and phone numbers in the texts are replaced. A product the store does not have is a charged 404. ${REVIEWS_TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/hersheys/reviews', 180000),
			},
			{
				name: 'Get Search Suggestions',
				value: 'suggestions',
				action: 'Get hersheys search suggestions',
				description: `What the search box shows for the letters typed so far: the store, country, currency, query, count, the words it proposes, popular searches (the store's own, which do not depend on the letters), brands, products (product ID, name, URL) and notes. Suggested products carry no price: send a product ID to Get Product. ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/hersheys/suggestions'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search hersheys products',
				description: `What the store finds for the words typed, 36 items a page: ${GRID}, with the query, the opened URL and the items (${ROW}). For some words (such as sale) the store opens a category page instead: the items are then that category's and the opened URL names it. ${LISTS} ${PRICES} ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/hersheys/search'),
			},
		],
		default: 'search',
	},
];

export const hersheysFields: INodeProperties[] = [
	// -- Search Products --
	{
		displayName: 'Query',
		name: 'hersheysSearchQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'kisses',
		displayOptions: show(['search']),
		description: "Words typed into the store's search box, up to 100 characters",
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'hersheysSearchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['search']),
		options: gridOptions('hersheysSearch'),
	},

	// -- Get Category --
	{
		displayName: 'Category Path',
		name: 'hersheysCategoryPath',
		type: 'string',
		default: '',
		placeholder: '/our-brands/kisses',
		displayOptions: show(['category']),
		description:
			'A category path as the categories or breadcrumbs of an answer list it, given instead of a category URL',
		routing: { request: { body: { path: TEXT } } },
	},
	{
		displayName: 'Category URL',
		name: 'hersheysCategoryUrl',
		type: 'string',
		default: '',
		placeholder: 'https://shop.hersheys.com/our-brands/kisses/',
		displayOptions: show(['category']),
		description: 'Or a category link on shop.hersheys.com, such as the opened URL of a search',
		routing: { request: { body: { url: TEXT } } },
	},
	{
		displayName: 'Additional Options',
		name: 'hersheysCategoryOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['category']),
		options: gridOptions('hersheysCategory'),
	},

	// -- Get Product, Get Reviews --
	{
		displayName: 'Product ID',
		name: 'hersheysProductId',
		type: 'string',
		default: '',
		placeholder: '034000021031',
		displayOptions: show(['product', 'reviews']),
		description:
			'The 12-digit UPC, or the 13-digit store number of clothing, as a search row gives it, given instead of a product URL',
		routing: { request: { body: { pid: TEXT } } },
	},
	{
		displayName: 'Product URL',
		name: 'hersheysProductUrl',
		type: 'string',
		default: '',
		placeholder: 'https://shop.hersheys.com/.../034000021031.html',
		displayOptions: show(['product', 'reviews']),
		description: 'Or a product link on shop.hersheys.com as a search row gives it',
		routing: { request: { body: { url: TEXT } } },
	},

	// -- Get Search Suggestions --
	{
		displayName: 'Query',
		name: 'hersheysSuggestionsQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'kis',
		displayOptions: show(['suggestions']),
		description: 'The letters typed so far, up to 100 characters',
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
];
