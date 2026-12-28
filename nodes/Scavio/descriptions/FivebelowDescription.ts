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
				description: "Five Below's category map as its category pages list it",
				routing: request('/api/v1/fivebelow/categories'),
			},
			{
				name: 'Get Category',
				value: 'category',
				action: 'Get five below category products',
				description: "One category's products by path or link",
				routing: request('/api/v1/fivebelow/category'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a five below product',
				description: 'One product by slug or link',
				routing: request('/api/v1/fivebelow/product'),
			},
			{
				name: 'Get Search Suggestions',
				value: 'suggestions',
				action: 'Get five below search suggestions',
				description: 'Five Below search suggestions, or trending searches for empty text',
				routing: request('/api/v1/fivebelow/suggestions'),
			},
			{
				name: 'Get Store',
				value: 'store',
				action: 'Get a five below store',
				description: 'One Five Below store by its page link or by state, city and store ID',
				routing: request('/api/v1/fivebelow/store'),
			},
			{
				name: 'Get Store Stock',
				value: 'storeStock',
				action: 'Get five below store stock',
				description: 'Exact units per SKU of one product at one store and online',
				routing: request('/api/v1/fivebelow/store-stock'),
			},
			{
				name: 'Get Stores',
				value: 'stores',
				action: 'Get five below stores',
				description: "Five Below's store directory",
				routing: request('/api/v1/fivebelow/stores'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search five below products',
				description: "Five Below's own search, 24 per page in the site's order",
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
