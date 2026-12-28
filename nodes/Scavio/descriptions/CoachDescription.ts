import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['coach'], operation, ...extra },
});

// Coach (brand coach, the default: coach.com in the US, Canada in English or French, Australia) and Kate Spade Outlet
// (brand katespadeoutlet: katespadeoutlet.com, US only). 9 operations, 1 credit each for Coach and 2 for Kate Spade
// Outlet. credits_used is the truth. Calls usually answer in 2 to 9 s (product pages 5 to 16 s), so every operation
// carries a 60s timeout. Brand, Market and Language are sent only when they differ from the defaults (Coach, United
// States, English). Market and Language are offered on Search Products, Get Product and Get Inventory only (every other
// operation is US only); Canada and Australia are Coach only and French is Canada only. Get Category needs exactly one
// of Path or URL; Get Product needs one of Product ID or Product URL; category sorts other than relevance and price are
// Kate Spade Outlet only; a link must match the brand. Filters are a JSON object {facets[].id: value or [values]}, values
// exactly as an answer returns them (a label is matched too), at most 10 facets and 20 values each. The backend checks
// these (refused inputs: 400, not charged).
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 60000, body: {} },
});

const MARKET_OPS = ['search', 'product', 'inventory'];
const ALL_OPS = ['search', 'category', 'categories', 'product', 'inventory', 'storeStock', 'stores', 'reviews', 'suggestions'];

const TEXT = '={{ String($value).trim() || undefined }}';
const JSON_FILTERS =
	'={{ (() => { const f = typeof $value === "string" ? JSON.parse($value || "{}") : $value; return f && Object.keys(f).length ? f : undefined; })() }}';

const SEARCH_SORTS = [
	{ name: 'Price: High to Low', value: 'price_desc' },
	{ name: 'Price: Low to High', value: 'price_asc' },
	{ name: 'Relevance', value: 'relevance' },
	{ name: 'Top Rated', value: 'top_rated' },
];

const CATEGORY_SORTS = [
	{ name: 'Almost Gone (Kate Spade Outlet Only)', value: 'almost_gone' },
	{ name: 'Best Sellers (Kate Spade Outlet Only)', value: 'best_sellers' },
	{ name: 'Newest (Kate Spade Outlet Only)', value: 'newest' },
	{ name: 'Price: High to Low', value: 'price_desc' },
	{ name: 'Price: Low to High', value: 'price_asc' },
	{ name: 'Relevance', value: 'relevance' },
	{ name: 'Top Rated (Kate Spade Outlet Only)', value: 'top_rated' },
];

const REVIEW_SORTS = [
	{ name: 'Highest Rating', value: 'highest_rating' },
	{ name: 'Lowest Rating', value: 'lowest_rating' },
	{ name: 'Newest', value: 'newest' },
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

const filtersOption = (prefix: string): INodeProperties => ({
	displayName: 'Filters (JSON)',
	name: `${prefix}Filters`,
	type: 'json',
	default: '{}',
	description:
		'The site\'s own filters from an earlier answer\'s facets: a facet\'s ID to one value or a list, up to 10 facets, exactly as returned, e.g. {"colorVal": "Black", "familyCollection": "New York"}',
	routing: { request: { body: { filters: JSON_FILTERS } } },
});

const pageOption = (prefix: string): INodeProperties => ({
	displayName: 'Page',
	name: `${prefix}Page`,
	type: 'number',
	default: 1,
	typeOptions: { minValue: 1, maxValue: 100 },
	description: 'Page, 1 to 100',
	routing: { request: { body: { page: '={{ $value }}' } } },
});

export const coachOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['coach'] } },
		options: [
			{
				name: 'Get Categories',
				value: 'categories',
				action: 'Get coach categories',
				description: "The site's own navigation, every category once in its order",
				routing: request('/api/v1/coach/categories'),
			},
			{
				name: 'Get Category',
				value: 'category',
				action: 'Get coach category products',
				description: 'The items of one category by path or link',
				routing: request('/api/v1/coach/category'),
			},
			{
				name: 'Get Inventory',
				value: 'inventory',
				action: 'Get coach online inventory',
				description: "The site's own exact online units of one color",
				routing: request('/api/v1/coach/inventory'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a coach product',
				description: 'One product by ID or link',
				routing: request('/api/v1/coach/product'),
			},
			{
				name: 'Get Reviews',
				value: 'reviews',
				action: 'Get coach reviews',
				description: "A style's reviews by UPC, newest, highest or lowest rating first, up to 100 per call",
				routing: request('/api/v1/coach/reviews'),
			},
			{
				name: 'Get Search Suggestions',
				value: 'suggestions',
				action: 'Get coach search suggestions',
				description: "The site's own search box suggestions as a shopper types",
				routing: request('/api/v1/coach/suggestions'),
			},
			{
				name: 'Get Store Stock',
				value: 'storeStock',
				action: 'Get coach store stock',
				description: "The site's own exact units of one variant at each store near a US ZIP code",
				routing: request('/api/v1/coach/store-stock'),
			},
			{
				name: 'Get Stores',
				value: 'stores',
				action: 'Get coach stores',
				description: "The site's own store finder",
				routing: request('/api/v1/coach/stores'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search coach products',
				description: "Keyword search with the site's own page size",
				routing: request('/api/v1/coach/search'),
			},
		],
		default: 'search',
	},
];

export const coachFields: INodeProperties[] = [
	{
		displayName: 'Brand',
		name: 'coachBrand',
		type: 'options',
		default: 'coach',
		options: [
			{ name: 'Coach', value: 'coach' },
			{ name: 'Kate Spade Outlet', value: 'katespadeoutlet' },
		],
		displayOptions: show(ALL_OPS),
		description: 'Coach (coach.com, 1 credit per call) or Kate Spade Outlet (katespadeoutlet.com, US only, 2 credits per call)',
		routing: { request: { body: { brand: '={{ $value === "coach" ? undefined : $value }}' } } },
	},
	{
		displayName: 'Market',
		name: 'coachCountry',
		type: 'options',
		default: 'us',
		options: [
			{ name: 'Australia (AUD, Coach Only)', value: 'au' },
			{ name: 'Canada (CAD, Coach Only)', value: 'ca' },
			{ name: 'United States (USD)', value: 'us' },
		],
		displayOptions: show(MARKET_OPS),
		description: 'The US storefront by default, or the Coach storefront for Canada or Australia',
		routing: { request: { body: { country: '={{ $value === "us" ? undefined : $value }}' } } },
	},
	{
		displayName: 'Language',
		name: 'coachLanguage',
		type: 'options',
		default: 'en',
		options: [
			{ name: 'English', value: 'en' },
			{ name: 'French (Canada Only)', value: 'fr' },
		],
		displayOptions: show(MARKET_OPS),
		description: 'English, or French on the Canadian Coach storefront',
		routing: { request: { body: { language: '={{ $value === "en" ? undefined : $value }}' } } },
	},

	// -- Search Products --
	{
		displayName: 'Query',
		name: 'coachSearchQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'tabby',
		displayOptions: show(['search']),
		description: 'Keywords to search for',
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
	options('coachSearchOptions', ['search'], [
		filtersOption('coachSearch'),
		pageOption('coachSearch'),
		{
			displayName: 'Sort',
			name: 'coachSearchSort',
			type: 'options',
			default: 'relevance',
			options: SEARCH_SORTS,
			description: "Relevance (the site's own order) by default, or one of the site's three other sorts",
			routing: { request: { body: { sort: '={{ $value }}' } } },
		},
	]),

	// -- Get Category --
	{
		displayName: 'Path',
		name: 'coachCategoryPath',
		type: 'string',
		default: '',
		placeholder: 'women/handbags/shoulder-bags-hobos',
		displayOptions: show(['category']),
		description: "A category's path as the site links it, such as women/handbags/shoulder-bags-hobos or sale/view-all, given instead of a URL",
		routing: { request: { body: { path: TEXT } } },
	},
	{
		displayName: 'URL',
		name: 'coachCategoryUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.coach.com/shop/sale/view-all',
		displayOptions: show(['category']),
		description: 'Or a category link on the brand\'s site, whose sort, page and filters are kept unless you set your own',
		routing: { request: { body: { url: TEXT } } },
	},
	options('coachCategoryOptions', ['category'], [
		filtersOption('coachCategory'),
		pageOption('coachCategory'),
		{
			displayName: 'Page Size',
			name: 'coachCategoryPageSize',
			type: 'number',
			default: 48,
			typeOptions: { minValue: 1, maxValue: 48 },
			description: 'Items per page, 1 to 48',
			routing: { request: { body: { page_size: '={{ $value }}' } } },
		},
		{
			displayName: 'Sort',
			name: 'coachCategorySort',
			type: 'options',
			default: 'relevance',
			options: CATEGORY_SORTS,
			description: "Relevance (the page's own order) by default, price either way, or a Kate Spade Outlet sort",
			routing: { request: { body: { sort: '={{ $value }}' } } },
		},
	]),

	// -- Get Product --
	{
		displayName: 'Product ID',
		name: 'coachProductId',
		type: 'string',
		default: '',
		placeholder: 'CCX04-B4BAT',
		displayOptions: show(['product']),
		description: "A color ID, style or size variant ID as the site gives it (a search row's color ID or product ID), given instead of a product URL",
		routing: { request: { body: { id: TEXT } } },
	},
	{
		displayName: 'Product URL',
		name: 'coachProductUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.coach.com/products/tabby-shoulder-bag-26/CCX04-B4BAT.html',
		displayOptions: show(['product']),
		description: "Or a product link on the brand's site",
		routing: { request: { body: { url: TEXT } } },
	},

	// -- Get Inventory --
	{
		displayName: 'Color ID',
		name: 'coachInventoryVgId',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'CCX04-B4BAT',
		displayOptions: show(['inventory']),
		description: "A color's ID as STYLE-COLOR, from a search row's color ID or a product's colors",
		routing: { request: { body: { vg_id: '={{ String($value).trim() }}' } } },
	},

	// -- Get Store Stock --
	{
		displayName: 'Variant ID',
		name: 'coachStockProductId',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'CCX04 B4BAT',
		displayOptions: show(['storeStock']),
		description: "One variant, from a search row's product ID or a size's variant ID in Get Inventory or Get Product",
		routing: { request: { body: { product_id: '={{ String($value).trim() }}' } } },
	},
	{
		displayName: 'ZIP Code',
		name: 'coachStockZip',
		type: 'string',
		required: true,
		default: '',
		placeholder: '10001',
		displayOptions: show(['storeStock']),
		description: 'A 5-digit US ZIP code to check the stores nearest it',
		routing: { request: { body: { zip: '={{ String($value).trim() }}' } } },
	},
	options('coachStockOptions', ['storeStock'], [
		{
			displayName: 'Start',
			name: 'coachStockStart',
			type: 'number',
			default: 0,
			typeOptions: { minValue: 0, maxValue: 200 },
			description: 'Stores to skip as a multiple of 5, so the next five start at the next start of an earlier answer',
			routing: { request: { body: { start: '={{ $value }}' } } },
		},
	]),

	// -- Get Stores --
	{
		displayName: 'ZIP Code',
		name: 'coachStoresZip',
		type: 'string',
		required: true,
		default: '',
		placeholder: '77056',
		displayOptions: show(['stores']),
		description: 'A 5-digit US ZIP code to list the stores near it',
		routing: { request: { body: { zip: '={{ String($value).trim() }}' } } },
	},
	options('coachStoresOptions', ['stores'], [
		{
			displayName: 'Radius (Miles)',
			name: 'coachStoresRadius',
			type: 'options',
			default: 100,
			options: [
				{ name: '10', value: 10 },
				{ name: '100', value: 100 },
				{ name: '20', value: 20 },
				{ name: '250', value: 250 },
				{ name: '50', value: 50 },
			],
			description: "The site's own radius choices in miles",
			routing: { request: { body: { radius: '={{ $value }}' } } },
		},
	]),

	// -- Get Reviews --
	{
		displayName: 'UPC',
		name: 'coachReviewsUpc',
		type: 'string',
		required: true,
		default: '',
		placeholder: '198685389098',
		displayOptions: show(['reviews']),
		description: "A UPC of the style from a product's UPC or its variants",
		routing: { request: { body: { upc: '={{ String($value).trim() }}' } } },
	},
	options('coachReviewsOptions', ['reviews'], [
		{
			displayName: 'Limit',
			name: 'coachReviewsLimit',
			type: 'number',
			default: 20,
			typeOptions: { minValue: 1, maxValue: 100 },
			description: 'Max number of results to return',
			routing: { request: { body: { limit: '={{ $value }}' } } },
		},
		{
			displayName: 'Offset',
			name: 'coachReviewsOffset',
			type: 'number',
			default: 0,
			typeOptions: { minValue: 0, maxValue: 10000 },
			description: 'How many reviews to skip, so the next page is the offset plus the limit',
			routing: { request: { body: { offset: '={{ $value }}' } } },
		},
		{
			displayName: 'Sort',
			name: 'coachReviewsSort',
			type: 'options',
			default: 'newest',
			options: REVIEW_SORTS,
			description: 'Newest first by default, or the highest or lowest rating first',
			routing: { request: { body: { sort: '={{ $value }}' } } },
		},
	]),

	// -- Get Search Suggestions --
	{
		displayName: 'Query',
		name: 'coachSuggestionsQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'wallet',
		displayOptions: show(['suggestions']),
		description: 'What a shopper has typed so far',
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
];
