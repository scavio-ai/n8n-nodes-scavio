import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['cea'], operation, ...extra },
});

// C&A Brasil (cea.com.br, the Brazilian arm of the C&A fashion chain), 11 operations, 1 credit each; credits_used is
// the truth. Brazil only, BRL. Listings usually take 5 to 100 s and carry a 300s timeout; reviews take 2 to 20 s, the
// others 2 to 15 s, and carry 180s.
const request = (url: string, timeout: number, emptyBody = false) => ({
	request: { method: 'POST' as const, url, timeout, ...(emptyBody ? { body: {} } : {}) },
});
const SLOW_MS = 300000;
const FAST_MS = 180000;

const byName = (a: INodeProperties, b: INodeProperties) =>
	a.displayName.localeCompare(b.displayName);
const sorted = (options: INodeProperties[]) => options.sort(byName);

const ID = '={{ String($value).trim() || undefined }}';

/** Page, page size and sort shared by every listing. */
const gridOptions = (prefix: string): INodeProperties[] => [
	{
		displayName: 'Page',
		name: `${prefix}Page`,
		type: 'number',
		default: 1,
		typeOptions: { minValue: 1, maxValue: 50 },
		description: 'Results page, 1 to 50 (the site pages at most 50 pages deep)',
		routing: { request: { body: { page: '={{ $value > 1 ? $value : undefined }}' } } },
	},
	{
		displayName: 'Page Size',
		name: `${prefix}PageSize`,
		type: 'number',
		default: 24,
		typeOptions: { minValue: 1, maxValue: 24 },
		description: 'Products per page, 1 to 24',
		routing: { request: { body: { page_size: '={{ $value !== 24 ? $value : undefined }}' } } },
	},
	{
		displayName: 'Sort',
		name: `${prefix}Sort`,
		type: 'options',
		default: 'relevance',
		description: "The site's sorts",
		options: [
			{ name: 'Best Sellers', value: 'best_sellers' },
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

const listingOptions = (name: string, operation: string): INodeProperties => ({
	displayName: 'Additional Options',
	name,
	type: 'collection',
	placeholder: 'Add Option',
	default: {},
	displayOptions: show([operation]),
	options: gridOptions(name),
});

const CATEGORY_HELP =
	'A category path of 1 to 3 levels (path of Get Categories: department, category, subcategory), e.g. moda-feminina, moda-feminina/roupas, moda-feminina/roupas/blusas, or its cea.com.br link';
const BRAND_HELP =
	"A brand as the site's Marcas filter writes it (Get Facets, key marcas), e.g. palomino, clock-house, yessica, angelo-litrico, or a partner brand";

const cepField = (name: string, operation: string, description: string): INodeProperties => ({
	displayName: 'CEP',
	name,
	type: 'string',
	required: true,
	default: '',
	placeholder: '01310-100',
	displayOptions: show([operation]),
	routing: { request: { body: { cep: '={{ String($value).trim() }}' } } },
	description,
});

export const ceaOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['cea'] } },
		options: [
			{
				name: 'Get Brand Products',
				value: 'brand',
				action: 'Get c and a brasil brand products',
				description: "One brand's products on C&A Brasil",
				routing: request('/api/v1/cea/brand', SLOW_MS),
			},
			{
				name: 'Get Categories',
				value: 'categories',
				action: 'Get the c and a brasil department tree',
				description: 'The department tree of C&A Brasil',
				routing: request('/api/v1/cea/categories', FAST_MS, true),
			},
			{
				name: 'Get Category Products',
				value: 'category',
				action: 'Get c and a brasil category products',
				description: 'One department, category or subcategory of C&A Brasil',
				routing: request('/api/v1/cea/category', SLOW_MS),
			},
			{
				name: 'Get Deals',
				value: 'deals',
				action: 'Get c and a brasil promotion collection products',
				description: 'One C&A Brasil promotion collection by collection ID',
				routing: request('/api/v1/cea/deals', SLOW_MS),
			},
			{
				name: 'Get Facets',
				value: 'facets',
				action: 'Get c and a brasil filter values',
				description: 'The filter values of C&A Brasil for a query, or one category, brand or collection',
				routing: request('/api/v1/cea/facets', FAST_MS, true),
			},
			{
				name: 'Get Pickup Points',
				value: 'stores',
				action: 'Get c and a brasil pickup points near a cep',
				description: 'The pickup points near a CEP on C&A Brasil, nearest first',
				routing: request('/api/v1/cea/stores', FAST_MS),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a c and a brasil product',
				description: 'One product of C&A Brasil by product ID, size SKU, slug or link',
				routing: request('/api/v1/cea/product', FAST_MS),
			},
			{
				name: 'Get Reviews',
				value: 'reviews',
				action: 'Get c and a brasil product reviews',
				description: 'Customer reviews of one C&A Brasil product',
				routing: request('/api/v1/cea/reviews', FAST_MS),
			},
			{
				name: 'Get Search Suggestions',
				value: 'suggestions',
				action: 'Get c and a brasil search suggestions',
				description: 'C&A Brasil search suggestions for a partial query',
				routing: request('/api/v1/cea/suggestions', FAST_MS, true),
			},
			{
				name: 'Get Shipping',
				value: 'shipping',
				action: 'Get a c and a brasil delivery quote',
				description: 'The delivery quote of C&A Brasil for one size and a CEP',
				routing: request('/api/v1/cea/shipping', FAST_MS),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search c and a brasil products',
				description: "Search C&A Brasil by keyword, in the site's sorts, up to 24 per page",
				routing: request('/api/v1/cea/search', SLOW_MS),
			},
		],
		default: 'search',
	},
];

export const ceaFields: INodeProperties[] = [
	// -- Search Products --
	{
		displayName: 'Query',
		name: 'ceaQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'vestido',
		displayOptions: show(['search']),
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
		description: 'Search keywords in Portuguese (1 to 100 characters)',
	},
	listingOptions('ceaSearchOptions', 'search'),

	// -- Get Category Products --
	{
		displayName: 'Category',
		name: 'ceaCategory',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'moda-feminina/roupas',
		displayOptions: show(['category']),
		routing: { request: { body: { category: '={{ String($value).trim() }}' } } },
		description: CATEGORY_HELP,
	},
	listingOptions('ceaCategoryOptions', 'category'),

	// -- Get Brand Products --
	{
		displayName: 'Brand',
		name: 'ceaBrand',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'palomino',
		displayOptions: show(['brand']),
		routing: { request: { body: { brand: '={{ String($value).trim() }}' } } },
		description: BRAND_HELP,
	},
	listingOptions('ceaBrandOptions', 'brand'),

	// -- Get Deals --
	{
		displayName: 'Collection ID',
		name: 'ceaCollectionId',
		type: 'string',
		required: true,
		default: '',
		placeholder: '19727',
		displayOptions: show(['deals']),
		routing: { request: { body: { collection_id: '={{ String($value).trim() }}' } } },
		description: 'A promotion collection ID (collection_ids of a listing)',
	},
	listingOptions('ceaDealsOptions', 'deals'),

	// -- Get Facets --
	{
		displayName: 'Query',
		name: 'ceaFacetsQuery',
		type: 'string',
		default: '',
		placeholder: 'jeans',
		displayOptions: show(['facets']),
		routing: { request: { body: { query: ID } } },
		description: 'Search keywords; or leave empty and give one of Category, Brand or Collection ID',
	},
	{
		displayName: 'Additional Options',
		name: 'ceaFacetsOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['facets']),
		description: 'At most one of Brand, Category or Collection ID',
		options: sorted([
			{
				displayName: 'Brand',
				name: 'ceaFacetsBrand',
				type: 'string',
				default: '',
				placeholder: 'palomino',
				description: BRAND_HELP,
				routing: { request: { body: { brand: ID } } },
			},
			{
				displayName: 'Category',
				name: 'ceaFacetsCategory',
				type: 'string',
				default: '',
				placeholder: 'moda-feminina/roupas',
				description: CATEGORY_HELP,
				routing: { request: { body: { category: ID } } },
			},
			{
				displayName: 'Collection ID',
				name: 'ceaFacetsCollectionId',
				type: 'string',
				default: '',
				placeholder: '19727',
				description: 'A promotion collection ID (collection_ids of a listing)',
				routing: { request: { body: { collection_id: ID } } },
			},
		]),
	},

	// -- Get Search Suggestions --
	{
		displayName: 'Query',
		name: 'ceaSuggestionsQuery',
		type: 'string',
		default: '',
		placeholder: 'jaq',
		displayOptions: show(['suggestions']),
		routing: { request: { body: { query: ID } } },
		description: 'The start of a search; leave empty for the top searches alone',
	},

	// -- Get Product --
	{
		displayName: 'Look Up By',
		name: 'ceaProductBy',
		type: 'options',
		default: 'product_id',
		options: [
			{ name: 'Product ID', value: 'product_id' },
			{ name: 'Size SKU', value: 'sku' },
			{ name: 'Slug', value: 'slug' },
			{ name: 'URL', value: 'url' },
		],
		displayOptions: show(['product']),
	},
	{
		displayName: 'Product',
		name: 'ceaProduct',
		type: 'string',
		required: true,
		default: '',
		placeholder: '4536055',
		displayOptions: show(['product']),
		routing: {
			request: {
				body: {
					product_id: '={{ $parameter["ceaProductBy"] === "product_id" ? String($value).trim() : undefined }}',
					sku: '={{ $parameter["ceaProductBy"] === "sku" ? String($value).trim() : undefined }}',
					slug: '={{ $parameter["ceaProductBy"] === "slug" ? String($value).trim() : undefined }}',
					url: '={{ $parameter["ceaProductBy"] === "url" ? String($value).trim() : undefined }}',
				},
			},
		},
		description:
			'The product ID (product_id of a listing), the SKU of one size (sizes sku), the product slug (the link path before /p) or a cea.com.br product link, as chosen in Look Up By',
	},

	// -- Get Reviews --
	{
		displayName: 'Product ID',
		name: 'ceaReviewsProductId',
		type: 'string',
		required: true,
		default: '',
		placeholder: '3700395',
		displayOptions: show(['reviews']),
		routing: { request: { body: { product_id: '={{ String($value).trim() }}' } } },
		description: 'The product ID (product_id of a listing or of Get Product), not a size SKU or the reference',
	},
	{
		displayName: 'Additional Options',
		name: 'ceaReviewsOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['reviews']),
		options: [
			{
				displayName: 'Filter',
				name: 'ceaReviewsFilter',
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
				name: 'ceaReviewsPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 200 },
				description: 'Reviews page, 1 to 200',
				routing: { request: { body: { page: '={{ $value > 1 ? $value : undefined }}' } } },
			},
			{
				displayName: 'Reviews Per Page',
				name: 'ceaReviewsPerPage',
				type: 'number',
				default: 20,
				typeOptions: { minValue: 1, maxValue: 100 },
				description: 'Reviews per page, 1 to 100',
				routing: { request: { body: { per_page: '={{ $value === 20 ? undefined : $value }}' } } },
			},
			{
				displayName: 'Sort',
				name: 'ceaReviewsSort',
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
				name: 'ceaReviewsRating',
				type: 'number',
				default: 0,
				typeOptions: { minValue: 0, maxValue: 5 },
				description: 'Only reviews with this many stars, 1 to 5 (0 for every rating). Not combined with Filter.',
				routing: { request: { body: { rating: '={{ $value > 0 ? $value : undefined }}' } } },
			},
		],
	},

	// -- Get Shipping --
	{
		displayName: 'SKU',
		name: 'ceaShippingSku',
		type: 'string',
		required: true,
		default: '',
		placeholder: '6493983',
		displayOptions: show(['shipping']),
		routing: { request: { body: { sku: '={{ String($value).trim() }}' } } },
		description: 'The ID of one size (sizes sku from Get Product or a listing)',
	},
	cepField('ceaShippingCep', 'shipping', 'The Brazilian CEP (postal code, 8 digits) to deliver to'),

	// -- Get Pickup Points --
	cepField('ceaStoresCep', 'stores', 'The Brazilian CEP (postal code, 8 digits) to list the pickup points near'),
];
