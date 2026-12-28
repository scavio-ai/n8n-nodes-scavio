import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['dafiti'], operation, ...extra },
});

// Dafiti (dafiti.com.br, the Brazilian fashion marketplace), 7 operations, 1 credit each; credits_used is the truth.
// Brazil only, BRL. Listings (usually 15 to 160 s), Get Product (6 to 35 s) and Get Reviews (2 to 20 s by SKU, 10 to
// 70 s by product ID or link) carry a 300s timeout; Get Sizes and Stock takes 2 to 15 s and carries 180s.
const request = (url: string, timeout: number, emptyBody = false) => ({
	request: { method: 'POST' as const, url, timeout, ...(emptyBody ? { body: {} } : {}) },
});
const SLOW_MS = 300000;
const FAST_MS = 180000;

const listingOptions = (prefix: string, operation: string): INodeProperties => ({
	displayName: 'Additional Options',
	name: `${prefix}Options`,
	type: 'collection',
	placeholder: 'Add Option',
	default: {},
	displayOptions: show([operation]),
	options: [
		{
			displayName: 'Page',
			name: `${prefix}Page`,
			type: 'number',
			default: 1,
			typeOptions: { minValue: 1, maxValue: 2000 },
			description: 'Results page (48 results per page plus the sponsored slots)',
			routing: { request: { body: { page: '={{ $value > 1 ? $value : undefined }}' } } },
		},
		{
			displayName: 'Sort',
			name: `${prefix}Sort`,
			type: 'options',
			default: 'popularity',
			description: "The site's 5 sorts",
			options: [
				{ name: 'Discount', value: 'discount' },
				{ name: 'Newest', value: 'newest' },
				{ name: 'Popularity', value: 'popularity' },
				{ name: 'Price: High to Low', value: 'price_desc' },
				{ name: 'Price: Low to High', value: 'price_asc' },
			],
			routing: { request: { body: { sort: '={{ $value === "popularity" ? undefined : $value }}' } } },
		},
	],
});

export const dafitiOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['dafiti'] } },
		options: [
			{
				name: 'Get Brand Products',
				value: 'brand',
				action: 'Get dafiti brand products',
				description: "One brand's listing of Dafiti",
				routing: request('/api/v1/dafiti/brand', SLOW_MS),
			},
			{
				name: 'Get Category Products',
				value: 'category',
				action: 'Get dafiti category products',
				description: 'One Dafiti department or category listing',
				routing: request('/api/v1/dafiti/category', SLOW_MS),
			},
			{
				name: 'Get Deals',
				value: 'deals',
				action: 'Get dafiti outlet deals',
				description: 'The outlet of Dafiti',
				routing: request('/api/v1/dafiti/deals', SLOW_MS, true),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a dafiti product',
				description: 'One product of Dafiti by product ID, SKU or link',
				routing: request('/api/v1/dafiti/product', SLOW_MS),
			},
			{
				name: 'Get Reviews',
				value: 'reviews',
				action: 'Get dafiti product reviews',
				description: 'Customer reviews of one Dafiti product',
				routing: request('/api/v1/dafiti/reviews', SLOW_MS),
			},
			{
				name: 'Get Sizes and Stock',
				value: 'sizes',
				action: 'Get dafiti sizes and stock',
				description: 'Every size of one Dafiti product by SKU, with its stock',
				routing: request('/api/v1/dafiti/sizes', FAST_MS),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search dafiti products',
				description: 'Search Dafiti by keyword',
				routing: request('/api/v1/dafiti/search', SLOW_MS),
			},
		],
		default: 'search',
	},
];

export const dafitiFields: INodeProperties[] = [
	// -- Search Products --
	{
		displayName: 'Query',
		name: 'dafitiQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'tenis',
		displayOptions: show(['search']),
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
		description: 'Search keywords in Portuguese, as a shopper types them (1 to 100 characters)',
	},
	listingOptions('dafitiSearch', 'search'),

	// -- Get Category Products --
	{
		displayName: 'Category',
		name: 'dafitiCategory',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'calcados-femininos/tenis',
		displayOptions: show(['category']),
		routing: { request: { body: { category: '={{ String($value).trim() }}' } } },
		description:
			'A department or category path of 1 to 3 levels as the site writes it (breadcrumbs URL), e.g. calcados-femininos, calcados-femininos/tenis, or its dafiti.com.br link',
	},
	listingOptions('dafitiCategory', 'category'),

	// -- Get Brand Products --
	{
		displayName: 'Brand',
		name: 'dafitiBrand',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'asics',
		displayOptions: show(['brand']),
		routing: { request: { body: { brand: '={{ String($value).trim() }}' } } },
		description: 'A brand as the site writes it in its link, e.g. asics, nike, farm-rio, or its dafiti.com.br link',
	},
	listingOptions('dafitiBrand', 'brand'),

	// -- Get Deals --
	listingOptions('dafitiDeals', 'deals'),

	// -- Get Product --
	{
		displayName: 'Look Up By',
		name: 'dafitiProductBy',
		type: 'options',
		default: 'product_id',
		options: [
			{ name: 'Product ID', value: 'product_id' },
			{ name: 'SKU', value: 'sku' },
			{ name: 'URL', value: 'url' },
		],
		displayOptions: show(['product']),
	},
	{
		displayName: 'Product',
		name: 'dafitiProduct',
		type: 'string',
		required: true,
		default: '',
		placeholder: '15221282',
		displayOptions: show(['product']),
		routing: {
			request: {
				body: {
					product_id: '={{ $parameter["dafitiProductBy"] === "product_id" ? String($value).trim() : undefined }}',
					sku: '={{ $parameter["dafitiProductBy"] === "sku" ? String($value).trim() : undefined }}',
					url: '={{ $parameter["dafitiProductBy"] === "url" ? String($value).trim() : undefined }}',
				},
			},
		},
		description:
			'The number at the end of a Dafiti product link (product_id of a listing), the Dafiti SKU (sku of a listing, or one size of it) or a dafiti.com.br product link, as chosen in Look Up By',
	},

	// -- Get Reviews --
	{
		displayName: 'Look Up By',
		name: 'dafitiReviewsBy',
		type: 'options',
		default: 'sku',
		options: [
			{ name: 'Product ID', value: 'product_id' },
			{ name: 'SKU', value: 'sku' },
			{ name: 'URL', value: 'url' },
		],
		displayOptions: show(['reviews']),
	},
	{
		displayName: 'Product',
		name: 'dafitiReviewsProduct',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'SA232SHF08PKSX',
		displayOptions: show(['reviews']),
		routing: {
			request: {
				body: {
					sku: '={{ $parameter["dafitiReviewsBy"] === "sku" ? String($value).trim() : undefined }}',
					product_id: '={{ $parameter["dafitiReviewsBy"] === "product_id" ? String($value).trim() : undefined }}',
					url: '={{ $parameter["dafitiReviewsBy"] === "url" ? String($value).trim() : undefined }}',
				},
			},
		},
		description:
			'The Dafiti SKU (sku of a listing, or one size of it; the fastest way in), the number at the end of a Dafiti product link or a dafiti.com.br product link, as chosen in Look Up By',
	},
	{
		displayName: 'Additional Options',
		name: 'dafitiReviewsOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['reviews']),
		options: [
			{
				displayName: 'Filter',
				name: 'dafitiReviewsFilter',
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
				name: 'dafitiReviewsPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 200 },
				description: 'Reviews page, 1 to 200',
				routing: { request: { body: { page: '={{ $value > 1 ? $value : undefined }}' } } },
			},
			{
				displayName: 'Reviews Per Page',
				name: 'dafitiReviewsPerPage',
				type: 'number',
				default: 20,
				typeOptions: { minValue: 1, maxValue: 100 },
				description: 'Reviews per page, 1 to 100',
				routing: { request: { body: { per_page: '={{ $value === 20 ? undefined : $value }}' } } },
			},
			{
				displayName: 'Sort',
				name: 'dafitiReviewsSort',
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
				name: 'dafitiReviewsRating',
				type: 'number',
				default: 0,
				typeOptions: { minValue: 0, maxValue: 5 },
				description: 'Only reviews with this many stars, 1 to 5 (0 for every rating). Not combined with Filter.',
				routing: { request: { body: { rating: '={{ $value > 0 ? $value : undefined }}' } } },
			},
		],
	},

	// -- Get Sizes and Stock --
	{
		displayName: 'SKU',
		name: 'dafitiSizesSku',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'AS296SCU17ARY',
		displayOptions: show(['sizes']),
		routing: { request: { body: { sku: '={{ String($value).trim() }}' } } },
		description: 'The Dafiti SKU (sku of a listing), or one size of it (sizes sku)',
	},
];
