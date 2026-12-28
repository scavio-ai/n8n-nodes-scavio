import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['renner'], operation, ...extra },
});

// Lojas Renner (lojasrenner.com.br, the Brazilian fashion retailer), 7 operations, 1 credit each; credits_used is the
// truth. Brazil only, BRL. Listings are slow at the source (usually 30 to 200 s) and carry a 300s timeout; product,
// SKU price and stores take 5 to 30 s, reviews 2 to 20 s, and carry 240s.
const request = (url: string, timeout: number, emptyBody = false) => ({
	request: { method: 'POST' as const, url, timeout, ...(emptyBody ? { body: {} } : {}) },
});
const LIST_MS = 300000;
const FAST_MS = 240000;

const byName = (a: INodeProperties, b: INodeProperties) =>
	a.displayName.localeCompare(b.displayName);
const sorted = (options: INodeProperties[]) => options.sort(byName);

/** A comma-separated list as one value or an array, or undefined when empty. */
const LIST_VALUE =
	'={{ (() => { const a = String($value ?? "").split(",").map((s) => s.trim()).filter(Boolean); return a.length === 0 ? undefined : a.length === 1 ? a[0] : a; })() }}';

/** Filters, page and sort shared by every listing. */
const gridOptions = (prefix: string): INodeProperties[] => [
	{
		displayName: 'Filters',
		name: `${prefix}Filters`,
		type: 'string',
		default: '',
		placeholder: 'xv9uau',
		description:
			'Refinement ID(s) from a listing (refinements values filter), comma-separated, up to 10: category, sold by, brand, size, colour, gender or region',
		routing: { request: { body: { filters: LIST_VALUE } } },
	},
	{
		displayName: 'Page',
		name: `${prefix}Page`,
		type: 'number',
		default: 1,
		typeOptions: { minValue: 1, maxValue: 200 },
		description: 'Results page, 1 to 200 (48 per page)',
		routing: { request: { body: { page: '={{ $value > 1 ? $value : undefined }}' } } },
	},
	{
		displayName: 'Sort',
		name: `${prefix}Sort`,
		type: 'options',
		default: 'relevance',
		description: "The site's sorts",
		options: [
			{ name: 'Best Selling', value: 'best_selling' },
			{ name: 'Discount', value: 'discount' },
			{ name: 'Name: A to Z', value: 'name_asc' },
			{ name: 'Name: Z to A', value: 'name_desc' },
			{ name: 'Newest', value: 'newest' },
			{ name: 'Price: High to Low', value: 'price_desc' },
			{ name: 'Price: Low to High', value: 'price_asc' },
			{ name: 'Relevance', value: 'relevance' },
		],
		routing: { request: { body: { sort: '={{ $value === "relevance" ? undefined : $value }}' } } },
	},
];

const listingOptions = (name: string, operation: string, extra: INodeProperties[] = []): INodeProperties => ({
	displayName: 'Additional Options',
	name,
	type: 'collection',
	placeholder: 'Add Option',
	default: {},
	displayOptions: show([operation]),
	options: sorted([...gridOptions(name), ...extra]),
});

const productField = (name: string, operations: string[]): INodeProperties => ({
	displayName: 'Product ID or URL',
	name,
	type: 'string',
	required: true,
	default: '',
	placeholder: '931758127',
	displayOptions: show(operations),
	routing: {
		request: {
			body: {
				product_id: '={{ /^https?:/i.test(String($value).trim()) ? undefined : String($value).trim() }}',
				url: '={{ /^https?:/i.test(String($value).trim()) ? String($value).trim() : undefined }}',
			},
		},
	},
	description: 'The Lojas Renner product ID (product_id of a listing) or a lojasrenner.com.br product link',
});

export const rennerOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['renner'] } },
		options: [
			{
				name: 'Get Category Products',
				value: 'category',
				action: 'Get lojas renner category products',
				description: 'One category listing of Lojas Renner',
				routing: request('/api/v1/renner/category', LIST_MS),
			},
			{
				name: 'Get Deals',
				value: 'deals',
				action: 'Get lojas renner deals',
				description: 'A Lojas Renner promotion list',
				routing: request('/api/v1/renner/deals', LIST_MS, true),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a lojas renner product',
				description: 'One product of Lojas Renner by product ID or link',
				routing: request('/api/v1/renner/product', FAST_MS),
			},
			{
				name: 'Get Reviews',
				value: 'reviews',
				action: 'Get lojas renner product reviews',
				description: 'Customer reviews of one Lojas Renner product',
				routing: request('/api/v1/renner/reviews', FAST_MS),
			},
			{
				name: 'Get SKU Price',
				value: 'sku_price',
				action: 'Get the price of a lojas renner size',
				description: 'Price and stock flags for one size, by product ID and SKU',
				routing: request('/api/v1/renner/sku-price', FAST_MS),
			},
			{
				name: 'Get Stores',
				value: 'stores',
				action: 'Get lojas renner stores for a cep',
				description: 'The physical stores of Lojas Renner',
				routing: request('/api/v1/renner/stores', FAST_MS),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search lojas renner products',
				description: 'Search Lojas Renner by keyword',
				routing: request('/api/v1/renner/search', LIST_MS),
			},
		],
		default: 'search',
	},
];

export const rennerFields: INodeProperties[] = [
	// -- Search Products --
	{
		displayName: 'Query',
		name: 'rennerQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'camiseta',
		displayOptions: show(['search']),
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
		description: 'Search keywords in Portuguese, as a shopper types them (1 to 120 characters)',
	},
	listingOptions('rennerSearchOptions', 'search'),

	// -- Get Category Products --
	{
		displayName: 'Category',
		name: 'rennerCategory',
		type: 'string',
		required: true,
		default: '',
		placeholder: '4zo6za',
		displayOptions: show(['category']),
		routing: { request: { body: { category: '={{ String($value).trim() }}' } } },
		description:
			'A category by its navigation ID (4zo6za is Feminino; breadcrumbs URL and the category refinements carry them), or a lojasrenner.com.br /c/ link or path ending in /-/N-(ID)',
	},
	listingOptions('rennerCategoryOptions', 'category'),

	// -- Get Deals --
	listingOptions('rennerDealsOptions', 'deals', [
		{
			displayName: 'List',
			name: 'rennerDealsList',
			type: 'string',
			default: '',
			placeholder: '1l95pyv',
			description:
				"A list by its navigation ID or a lojasrenner.com.br /lista/ link; empty for 1l95pyv, the site's list of every discounted product",
			routing: { request: { body: { list: '={{ String($value).trim() || undefined }}' } } },
		},
	]),

	// -- Get Product --
	productField('rennerProduct', ['product']),
	{
		displayName: 'SKU',
		name: 'rennerProductSku',
		type: 'string',
		default: '',
		placeholder: '931758282',
		displayOptions: show(['product']),
		routing: { request: { body: { sku: '={{ String($value).trim() || undefined }}' } } },
		description: "Optional SKU to show (colors sku or a size's SKU): picks the colour and size",
	},

	// -- Get SKU Price --
	productField('rennerSkuProduct', ['sku_price']),
	{
		displayName: 'SKU',
		name: 'rennerSku',
		type: 'string',
		required: true,
		default: '',
		placeholder: '931758135',
		displayOptions: show(['sku_price']),
		routing: { request: { body: { sku: '={{ String($value).trim() }}' } } },
		description: 'The size SKU (sizes sku of Get Product)',
	},

	// -- Get Reviews --
	productField('rennerReviewsProduct', ['reviews']),
	{
		displayName: 'Additional Options',
		name: 'rennerReviewsOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['reviews']),
		options: [
			{
				displayName: 'Filter',
				name: 'rennerReviewsFilter',
				type: 'options',
				default: 'all',
				description: 'Positive is ratings 3 to 5, negative ratings 1 to 2. Not combined with Star Rating.',
				options: [
					{ name: 'All', value: 'all' },
					{ name: 'Negative', value: 'negative' },
					{ name: 'Positive', value: 'positive' },
					{ name: 'With Photos', value: 'with_photos' },
				],
				routing: { request: { body: { filter: '={{ $value === "all" ? undefined : $value }}' } } },
			},
			{
				displayName: 'Page',
				name: 'rennerReviewsPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 200 },
				description: 'Reviews page, 1 to 200',
				routing: { request: { body: { page: '={{ $value > 1 ? $value : undefined }}' } } },
			},
			{
				displayName: 'Reviews Per Page',
				name: 'rennerReviewsPerPage',
				type: 'number',
				default: 20,
				typeOptions: { minValue: 1, maxValue: 100 },
				description: 'Reviews per page, 1 to 100',
				routing: { request: { body: { per_page: '={{ $value === 20 ? undefined : $value }}' } } },
			},
			{
				displayName: 'Sort',
				name: 'rennerReviewsSort',
				type: 'options',
				default: 'newest',
				description: 'Newest first, or the most helpful votes at the top',
				options: [
					{ name: 'Most Helpful', value: 'most_helpful' },
					{ name: 'Newest', value: 'newest' },
				],
				routing: { request: { body: { sort: '={{ $value === "newest" ? undefined : $value }}' } } },
			},
			{
				displayName: 'Star Rating',
				name: 'rennerReviewsRating',
				type: 'number',
				default: 0,
				typeOptions: { minValue: 0, maxValue: 5 },
				description: 'Only reviews with this many stars, 1 to 5 (0 for every rating). Not combined with Filter.',
				routing: { request: { body: { rating: '={{ $value > 0 ? $value : undefined }}' } } },
			},
		],
	},

	// -- Get Stores --
	{
		displayName: 'CEP',
		name: 'rennerStoresCep',
		type: 'string',
		required: true,
		default: '',
		placeholder: '01310-100',
		displayOptions: show(['stores']),
		routing: { request: { body: { cep: '={{ String($value).trim() }}' } } },
		description: 'A Brazilian CEP (postal code, 8 digits)',
	},
];
