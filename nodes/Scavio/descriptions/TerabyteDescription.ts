import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['terabyte'], operation, ...extra },
});

// Terabyteshop (terabyteshop.com.br, Brazil's PC-parts store), 9 operations, 1 credit each; credits_used is the truth.
// Brazil only, BRL. Search, product and listings usually take 5 to 30 s, up to about 90 s, and carry a 240s timeout;
// reviews, coupons, trending searches and the PC builder take 2 to 6 s and carry 120s.
const request = (url: string, timeout: number, emptyBody = false) => ({
	request: { method: 'POST' as const, url, timeout, ...(emptyBody ? { body: {} } : {}) },
});
const SLOW_MS = 240000;
const FAST_MS = 120000;

const byName = (a: INodeProperties, b: INodeProperties) =>
	a.displayName.localeCompare(b.displayName);
const sorted = (options: INodeProperties[]) => options.sort(byName);

const ID = '={{ String($value).trim() || undefined }}';

const productField = (name: string, operations: string[]): INodeProperties => ({
	displayName: 'Product ID or URL',
	name,
	type: 'string',
	required: true,
	default: '',
	placeholder: '41251',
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
		'The Terabyteshop product ID (product_id of a listing; the number after /produto/ in a product link) or a product link on www.terabyteshop.com.br',
});

const categoryField = (name: string, operations: string[]): INodeProperties => ({
	displayName: 'Category',
	name,
	type: 'string',
	required: true,
	default: '',
	placeholder: 'hardware/placas-de-video',
	displayOptions: show(operations),
	routing: { request: { body: { category: '={{ String($value).trim() }}' } } },
	description:
		'A category path as the site writes it, e.g. hardware/placas-de-video, hardware/processadores, monitores, perifericos/mouse',
});

/** Sort, page and sub-category shared by the category, brand and deal listings. */
const gridOptions = (prefix: string): INodeProperties[] => [
	{
		displayName: 'Page',
		name: `${prefix}Page`,
		type: 'number',
		default: 1,
		typeOptions: { minValue: 1, maxValue: 400 },
		description: 'Results page, 1-based, 30 products each',
		routing: { request: { body: { page: '={{ $value > 1 ? $value : undefined }}' } } },
	},
	{
		displayName: 'Sort',
		name: `${prefix}Sort`,
		type: 'options',
		default: 'relevance',
		options: [
			{ name: 'Price: High to Low', value: 'price_desc' },
			{ name: 'Price: Low to High', value: 'price_asc' },
			{ name: 'Relevance', value: 'relevance' },
		],
		routing: { request: { body: { sort: '={{ $value === "relevance" ? undefined : $value }}' } } },
	},
	{
		displayName: 'Subcategory',
		name: `${prefix}Subcategory`,
		type: 'string',
		default: '',
		placeholder: 'Placa de Vídeo',
		description: 'A sub-category name exactly as facets subcategories name lists it',
		routing: { request: { body: { subcategory: ID } } },
	},
];

const filtersOption = (prefix: string): INodeProperties => ({
	displayName: 'Filters (JSON)',
	name: `${prefix}Filters`,
	type: 'json',
	default: '{}',
	description:
		'Spec filters, at most 5 keys: key -> value or [values], keys and values exactly as facets attributes key and values list them, e.g. {"modelo": "RTX 5070"}',
	routing: {
		request: {
			body: {
				filters:
					'={{ (() => { const f = typeof $value === "string" ? JSON.parse($value || "{}") : $value; return f && Object.keys(f).length ? f : undefined; })() }}',
			},
		},
	},
});

export const terabyteOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['terabyte'] } },
		options: [
			{
				name: 'Get Brand Products',
				value: 'brand',
				action: 'Get terabyteshop brand products',
				description: "One brand's products in one Terabyteshop category",
				routing: request('/api/v1/terabyte/brand', SLOW_MS),
			},
			{
				name: 'Get Category Products',
				value: 'category',
				action: 'Get terabyteshop category products',
				description: 'One Terabyteshop category by path',
				routing: request('/api/v1/terabyte/category', SLOW_MS),
			},
			{
				name: 'Get Coupons',
				value: 'coupons',
				action: 'Get terabyteshop coupons',
				description: 'The active Terabyteshop coupons',
				routing: request('/api/v1/terabyte/coupons', FAST_MS, true),
			},
			{
				name: 'Get Deals',
				value: 'deals',
				action: 'Get terabyteshop deals',
				description: 'The Terabyteshop deal listings',
				routing: request('/api/v1/terabyte/deals', SLOW_MS, true),
			},
			{
				name: 'Get PC Builder',
				value: 'pc_builder',
				action: 'Get the terabyteshop pc builder',
				description: 'The Full Custom PC builder of Terabyteshop',
				routing: request('/api/v1/terabyte/pc-builder', FAST_MS, true),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a terabyteshop product',
				description: 'One Terabyteshop product by product ID or link',
				routing: request('/api/v1/terabyte/product', SLOW_MS),
			},
			{
				name: 'Get Reviews',
				value: 'reviews',
				action: 'Get terabyteshop reviews',
				description: 'Customer reviews of one Terabyteshop product, newest to oldest, 5 per page',
				routing: request('/api/v1/terabyte/reviews', FAST_MS),
			},
			{
				name: 'Get Trending Searches',
				value: 'trending_searches',
				action: 'Get terabyteshop trending searches',
				description: 'The top Terabyteshop search terms, as the site ranks them, up to 48',
				routing: request('/api/v1/terabyte/trending-searches', FAST_MS, true),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search terabyteshop products',
				description: 'Terabyteshop keyword search, up to 100 per page',
				routing: request('/api/v1/terabyte/search', SLOW_MS),
			},
		],
		default: 'search',
	},
];

export const terabyteFields: INodeProperties[] = [
	// -- Search Products --
	{
		displayName: 'Query',
		name: 'terabyteQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'rtx 5060',
		displayOptions: show(['search']),
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
		description: 'Search keywords in Portuguese, as shoppers type them (1 to 120 characters)',
	},
	{
		displayName: 'Additional Options',
		name: 'terabyteSearchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['search']),
		options: [
			{
				displayName: 'Page',
				name: 'terabyteSearchPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 100 },
				description: 'Results page, 1-based',
				routing: { request: { body: { page: '={{ $value > 1 ? $value : undefined }}' } } },
			},
			{
				displayName: 'Page Size',
				name: 'terabyteSearchPageSize',
				type: 'number',
				default: 24,
				typeOptions: { minValue: 1, maxValue: 100 },
				description: 'Products per page, 1 to 100',
				routing: { request: { body: { page_size: '={{ $value !== 24 ? $value : undefined }}' } } },
			},
			{
				displayName: 'Sort',
				name: 'terabyteSearchSort',
				type: 'options',
				default: 'relevance',
				description: "Applied by Scavio to the returned page (the site's search ignores sorting)",
				options: [
					{ name: 'Best Sellers', value: 'best_sellers' },
					{ name: 'Most Reviewed', value: 'most_reviewed' },
					{ name: 'Price: High to Low', value: 'price_desc' },
					{ name: 'Price: Low to High', value: 'price_asc' },
					{ name: 'Relevance', value: 'relevance' },
					{ name: 'Top Rated', value: 'top_rated' },
				],
				routing: { request: { body: { sort: '={{ $value === "relevance" ? undefined : $value }}' } } },
			},
		],
	},

	// -- Get Product, Get Reviews --
	productField('terabyteProduct', ['product']),
	productField('terabyteReviewsProduct', ['reviews']),
	{
		displayName: 'Page',
		name: 'terabyteReviewsPage',
		type: 'number',
		default: 1,
		typeOptions: { minValue: 1, maxValue: 400 },
		displayOptions: show(['reviews']),
		description: 'Page, 1-based, 5 reviews each (newest to oldest)',
		routing: { request: { body: { page: '={{ $value > 1 ? $value : undefined }}' } } },
	},

	// -- Get Category Products --
	categoryField('terabyteCategory', ['category']),
	{
		displayName: 'Additional Options',
		name: 'terabyteCategoryOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['category']),
		options: sorted([...gridOptions('terabyteCategory'), filtersOption('terabyteCategory')]),
	},

	// -- Get Brand Products --
	categoryField('terabyteBrandCategory', ['brand']),
	{
		displayName: 'Brand or Brand ID',
		name: 'terabyteBrand',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'Logitech',
		displayOptions: show(['brand']),
		routing: {
			request: {
				body: {
					brand_id: '={{ /^\\d{1,9}$/.test(String($value).trim()) ? String($value).trim() : undefined }}',
					brand: '={{ /^\\d{1,9}$/.test(String($value).trim()) ? undefined : String($value).trim() }}',
				},
			},
		},
		description:
			'A brand name as facets brands name lists it (case and accents ignored), or its brand_id; a number is read as the brand ID',
	},
	{
		displayName: 'Additional Options',
		name: 'terabyteBrandOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['brand']),
		options: sorted([...gridOptions('terabyteBrand'), filtersOption('terabyteBrand')]),
	},

	// -- Get Deals --
	{
		displayName: 'Deal',
		name: 'terabyteDeal',
		type: 'options',
		default: 'black_friday',
		displayOptions: show(['deals']),
		options: [
			{ name: 'Black Friday', value: 'black_friday' },
			{ name: 'Free Shipping', value: 'free_shipping' },
			{ name: 'Open Box', value: 'open_box' },
		],
		routing: { request: { body: { deal: '={{ $value === "black_friday" ? undefined : $value }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'terabyteDealsOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['deals']),
		options: sorted([
			{
				displayName: 'Brand ID',
				name: 'terabyteDealsBrandId',
				type: 'string',
				default: '',
				placeholder: '39',
				description: 'One brand (facets brands brand_id)',
				routing: { request: { body: { brand_id: ID } } },
			},
			...gridOptions('terabyteDeals'),
		]),
	},

	// -- Get Coupons --
	{
		displayName: 'Additional Options',
		name: 'terabyteCouponsOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['coupons']),
		options: [
			{
				displayName: 'Coupon Category',
				name: 'terabyteCouponsCategory',
				type: 'string',
				default: '',
				placeholder: 'placa-mae',
				description: 'A coupon category slug (coupon_categories slug), e.g. placa-mae, memoria-ram: its coupons',
				routing: { request: { body: { category: ID } } },
			},
			{
				displayName: 'Coupon Code',
				name: 'terabyteCouponsCode',
				type: 'string',
				default: '',
				placeholder: 'BLACKDT3',
				description: 'One coupon code: the coupon and the products it covers',
				routing: { request: { body: { code: ID } } },
			},
		],
	},

	// -- Get Trending Searches --
	{
		displayName: 'Max Terms',
		name: 'terabyteTrendingMax',
		type: 'number',
		default: 48,
		typeOptions: { minValue: 1, maxValue: 48 },
		displayOptions: show(['trending_searches']),
		description: 'How many terms to return, 1 to 48 (48 is all the site lists)',
		routing: { request: { body: { limit: '={{ $value < 48 ? $value : undefined }}' } } },
	},

	// -- Get PC Builder --
	{
		displayName: 'Additional Options',
		name: 'terabyteBuilderOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['pc_builder']),
		options: [
			{
				displayName: 'Group ID',
				name: 'terabyteBuilderGroupId',
				type: 'string',
				default: '',
				placeholder: '21065',
				description: 'A component group of that platform (groups group_id): its options; needs Platform ID',
				routing: { request: { body: { group_id: ID } } },
			},
			{
				displayName: 'Platform ID',
				name: 'terabyteBuilderPlatformId',
				type: 'string',
				default: '',
				placeholder: '18613',
				description: 'A builder platform (platforms platform_id): its component groups; empty for the list of platforms',
				routing: { request: { body: { platform_id: ID } } },
			},
		],
	},
];
