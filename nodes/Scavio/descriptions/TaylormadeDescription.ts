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
				description: 'One category page by path or link, 24 items a page',
				routing: request('/api/v1/taylormade/category'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a taylormade product',
				description: 'One product by ID or link',
				routing: request('/api/v1/taylormade/product'),
			},
			{
				name: 'Get Reviews',
				value: 'reviews',
				action: 'Get taylormade product reviews',
				description: "The first 8 reviews of a product by ID or link, in the site's order",
				routing: request('/api/v1/taylormade/reviews'),
			},
			{
				name: 'Get Search Suggestions',
				value: 'suggestions',
				action: 'Get taylormade search suggestions',
				description: 'What the search box suggests for the words typed so far, at least 3 characters',
				routing: request('/api/v1/taylormade/suggestions'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search taylormade products',
				description: "The results of the site's search box for the words typed, 24 items a page",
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
