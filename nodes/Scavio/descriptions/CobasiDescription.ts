import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['cobasi'], operation, ...extra },
});

// Cobasi (cobasi.com.br, the Brazilian pet store of Grupo Petz Cobasi), 11 operations, 1 credit each; credits_used is
// the truth. Brazil only, BRL. Listings, product, stores and store take 10 to 90 s and carry a 300s timeout; reviews,
// questions, availability and suggestions take 2 to 6 s and carry 120s.
const request = (url: string, timeout: number, emptyBody = false) => ({
	request: { method: 'POST' as const, url, timeout, ...(emptyBody ? { body: {} } : {}) },
});
const SLOW_MS = 300000;
const FAST_MS = 120000;

const byName = (a: INodeProperties, b: INodeProperties) =>
	a.displayName.localeCompare(b.displayName);
const sorted = (options: INodeProperties[]) => options.sort(byName);

const pageOption = (name: string, max: number, description: string): INodeProperties => ({
	displayName: 'Page',
	name,
	type: 'number',
	default: 1,
	typeOptions: { minValue: 1, maxValue: max },
	description,
	routing: { request: { body: { page: '={{ $value > 1 ? $value : undefined }}' } } },
});

const searchSortOption = (name: string): INodeProperties => ({
	displayName: 'Sort',
	name,
	type: 'options',
	default: 'relevance',
	options: [
		{ name: 'Largest Discount', value: 'discount_desc' },
		{ name: 'Price: High to Low', value: 'price_desc' },
		{ name: 'Price: Low to High', value: 'price_asc' },
		{ name: 'Relevance', value: 'relevance' },
	],
	routing: { request: { body: { sort: '={{ $value === "relevance" ? undefined : $value }}' } } },
});

const listingSortOption = (name: string): INodeProperties => ({
	displayName: 'Sort',
	name,
	type: 'options',
	default: 'top_selling',
	options: [
		{ name: 'Price: High to Low', value: 'price_desc' },
		{ name: 'Price: Low to High', value: 'price_asc' },
		{ name: 'Top Selling', value: 'top_selling' },
	],
	routing: { request: { body: { sort: '={{ $value === "top_selling" ? undefined : $value }}' } } },
});

const listingOptions = (prefix: string, operations: string[]): INodeProperties => ({
	displayName: 'Additional Options',
	name: `${prefix}Options`,
	type: 'collection',
	placeholder: 'Add Option',
	default: {},
	displayOptions: show(operations),
	options: sorted([
		pageOption(`${prefix}Page`, 50, 'Results page, 1 to 50, 20 products each'),
		listingSortOption(`${prefix}Sort`),
	]),
});

const productField = (name: string, operations: string[]): INodeProperties => ({
	displayName: 'Product ID or URL',
	name,
	type: 'string',
	required: true,
	default: '',
	placeholder: '3934097',
	displayOptions: show(operations),
	routing: {
		request: {
			body: {
				product_id: '={{ /^https?:/i.test(String($value).trim()) ? undefined : String($value).trim() }}',
				url: '={{ /^https?:/i.test(String($value).trim()) ? String($value).trim() : undefined }}',
			},
		},
	},
	description:
		'The Cobasi product ID (product_id of a listing; the number before /p in a product link) or a Cobasi product link',
});

export const cobasiOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['cobasi'] } },
		options: [
			{
				name: 'Get Brand Products',
				value: 'brand',
				action: 'Get cobasi brand products',
				description: 'The products of one brand at Cobasi',
				routing: request('/api/v1/cobasi/brand', SLOW_MS),
			},
			{
				name: 'Get Category Products',
				value: 'category',
				action: 'Get cobasi category products',
				description: 'One Cobasi category by path',
				routing: request('/api/v1/cobasi/category', SLOW_MS),
			},
			{
				name: 'Get Deals',
				value: 'deals',
				action: 'Get cobasi deals',
				description: 'The Cobasi deals page',
				routing: request('/api/v1/cobasi/deals', SLOW_MS, true),
			},
			{
				name: 'Get Pickup and Delivery',
				value: 'availability',
				action: 'Get cobasi pickup and delivery',
				description: 'Pickup and delivery for one Cobasi SKU at a Brazilian CEP, for the quantity asked',
				routing: request('/api/v1/cobasi/availability', FAST_MS),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a cobasi product',
				description: 'One Cobasi product by product ID or link',
				routing: request('/api/v1/cobasi/product', SLOW_MS),
			},
			{
				name: 'Get Questions',
				value: 'questions',
				action: 'Get cobasi questions',
				description: "Shopper questions about one Cobasi product with Cobasi's answers, 4 per page",
				routing: request('/api/v1/cobasi/questions', FAST_MS),
			},
			{
				name: 'Get Reviews',
				value: 'reviews',
				action: 'Get cobasi reviews',
				description: "Customer reviews of one Cobasi product, in Cobasi's own recent-review order",
				routing: request('/api/v1/cobasi/reviews', FAST_MS),
			},
			{
				name: 'Get Search Suggestions',
				value: 'suggestions',
				action: 'Get cobasi search suggestions',
				description: 'The Cobasi search suggestions for the start of a search',
				routing: request('/api/v1/cobasi/suggestions', FAST_MS),
			},
			{
				name: 'Get Store',
				value: 'store',
				action: 'Get a cobasi store',
				description: 'One Cobasi store by slug or link',
				routing: request('/api/v1/cobasi/store', SLOW_MS),
			},
			{
				name: 'Get Stores',
				value: 'stores',
				action: 'Get cobasi stores',
				description: 'The Cobasi store directory, narrowed by state and city',
				routing: request('/api/v1/cobasi/stores', SLOW_MS, true),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search cobasi products',
				description: 'Cobasi keyword search',
				routing: request('/api/v1/cobasi/search', SLOW_MS),
			},
		],
		default: 'search',
	},
];

export const cobasiFields: INodeProperties[] = [
	// -- Search Products --
	{
		displayName: 'Query',
		name: 'cobasiQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'ração golden',
		displayOptions: show(['search']),
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
		description: 'Search keywords in Portuguese, as shoppers type them (1 to 200 characters)',
	},
	{
		displayName: 'Additional Options',
		name: 'cobasiSearchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['search']),
		options: sorted([
			{
				displayName: 'Filters',
				name: 'cobasiSearchFilters',
				type: 'string',
				default: '',
				placeholder: 'brand/golden, porte/racas-pequenas',
				description:
					'Facet filter values exactly as facets values value lists them, comma-separated, up to 10, e.g. brand/golden, category-1/cachorro',
				routing: {
					request: {
						body: {
							filters:
								'={{ (() => { const a = String($value ?? "").split(",").map((s) => s.trim()).filter(Boolean); return a.length ? a : undefined; })() }}',
						},
					},
				},
			},
			pageOption('cobasiSearchPage', 50, 'Results page, 1 to 50, 20 products each'),
			searchSortOption('cobasiSearchSort'),
		]),
	},

	// -- Get Category Products --
	{
		displayName: 'Category',
		name: 'cobasiCategory',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'cachorro/racao',
		displayOptions: show(['category']),
		routing: { request: { body: { category: '={{ String($value).trim() }}' } } },
		description:
			"A category path (a product's categories path, a category's subcategories path, or the path after /c/ in a category link), e.g. cachorro or cachorro/racao/racao-seca",
	},
	listingOptions('cobasiCategory', ['category']),

	// -- Get Brand Products --
	{
		displayName: 'Brand',
		name: 'cobasiBrand',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'golden',
		displayOptions: show(['brand']),
		routing: { request: { body: { brand: '={{ String($value).trim() }}' } } },
		description: 'A brand as its Cobasi link shows it (the part after /m/), e.g. golden, premier or gran-plus',
	},
	listingOptions('cobasiBrand', ['brand']),

	// -- Get Deals --
	{
		displayName: 'Additional Options',
		name: 'cobasiDealsOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['deals']),
		options: sorted([
			pageOption('cobasiDealsPage', 50, 'Results page, 1 to 50, 20 products each'),
			searchSortOption('cobasiDealsSort'),
		]),
	},

	// -- Get Product, Get Reviews, Get Questions --
	productField('cobasiProduct', ['product']),
	productField('cobasiReviewsProduct', ['reviews', 'questions']),
	{
		displayName: 'Page',
		name: 'cobasiReviewsPage',
		type: 'number',
		default: 1,
		typeOptions: { minValue: 1, maxValue: 500 },
		displayOptions: show(['reviews', 'questions']),
		description: 'Page, 1-based, 4 per page',
		routing: { request: { body: { page: '={{ $value > 1 ? $value : undefined }}' } } },
	},

	// -- Get Pickup and Delivery --
	{
		displayName: 'SKU ID',
		name: 'cobasiSkuId',
		type: 'string',
		required: true,
		default: '',
		placeholder: '934097',
		displayOptions: show(['availability']),
		routing: { request: { body: { sku_id: '={{ String($value).trim() }}' } } },
		description: 'The Cobasi SKU ID (skus sku_id of a product or a listing item; one size or variant)',
	},
	{
		displayName: 'CEP',
		name: 'cobasiCep',
		type: 'string',
		required: true,
		default: '',
		placeholder: '01310-100',
		displayOptions: show(['availability']),
		routing: { request: { body: { cep: '={{ String($value).trim() }}' } } },
		description: 'The Brazilian CEP to pick up near or deliver to (8 digits)',
	},
	{
		displayName: 'Quantity',
		name: 'cobasiQuantity',
		type: 'number',
		default: 1,
		typeOptions: { minValue: 1, maxValue: 10 },
		displayOptions: show(['availability']),
		description: 'Units, 1 to 10',
		routing: { request: { body: { quantity: '={{ $value > 1 ? $value : undefined }}' } } },
	},

	// -- Get Search Suggestions --
	{
		displayName: 'Query',
		name: 'cobasiSuggestionsQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'areia gato',
		displayOptions: show(['suggestions']),
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
		description: 'The start of a search, as a shopper types it (1 to 100 characters)',
	},

	// -- Get Stores --
	{
		displayName: 'Additional Options',
		name: 'cobasiStoresOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['stores']),
		options: [
			{
				displayName: 'City',
				name: 'cobasiStoresCity',
				type: 'string',
				default: '',
				placeholder: 'São Paulo',
				description: 'A city name; accents and case are ignored',
				routing: { request: { body: { city: '={{ String($value).trim() || undefined }}' } } },
			},
			{
				displayName: 'State',
				name: 'cobasiStoresState',
				type: 'string',
				default: '',
				placeholder: 'SP',
				description: 'A Brazilian state code (UF), e.g. SP or RJ',
				routing: { request: { body: { state: '={{ String($value).trim().toUpperCase() || undefined }}' } } },
			},
		],
	},

	// -- Get Store --
	{
		displayName: 'Store Slug or URL',
		name: 'cobasiStore',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'cobasi-americana',
		displayOptions: show(['store']),
		routing: {
			request: {
				body: {
					slug: '={{ /^https?:/i.test(String($value).trim()) ? undefined : String($value).trim() }}',
					url: '={{ /^https?:/i.test(String($value).trim()) ? String($value).trim() : undefined }}',
				},
			},
		},
		description: 'The store slug (stores slug of Get Stores) or a Cobasi store link (www.cobasi.com.br/lojas/slug)',
	},
];
