import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['yeti'], operation, ...extra },
});

// YETI (www.yeti.com and www.yeti.ca, the brand's own store). 7 operations, 1 credit each on every market.
// credits_used is the truth. Search Products and Get Category usually take 2 to 25 s, up to about 95 s, and Get
// Reviews usually 20 to 75 s, up to about 180 s, so those three carry a 180s timeout; Get Product, Get Variant, Get
// Search Suggestions and Get Stores answer in 1 to 20 s and carry 60s. Country (us, ca) and Language (en, es on us,
// fr on ca) are offered on Search Products, Get Category, Get Product, Get Variant and Get Search Suggestions and sent
// only when they are not the default (us, en); Get Reviews and Get Stores are US only. Get Category needs exactly one
// of Category Path or Category URL; Get Product and Get Reviews need Product ID or Product URL; Get Variant needs a
// Variant ID alone, or a Master ID with a Color and / or a Size; Get Stores takes a Store ID or a Store URL, not both.
// Filters are a JSON object {facets[].id: value or [values]}, at most 6 facets, exactly as an answer returns them.
// The backend checks these (refused inputs: 400, not charged).
const request = (url: string, timeout: number) => ({
	request: { method: 'POST' as const, url, timeout, body: {} },
});
const SLOW_TIMEOUT = 180000;
const FAST_TIMEOUT = 60000;

const TEXT = '={{ String($value).trim() || undefined }}';
const JSON_FILTERS =
	'={{ (() => { const f = typeof $value === "string" ? JSON.parse($value || "{}") : $value; return f && Object.keys(f).length ? f : undefined; })() }}';

const MARKET_OPS = ['search', 'category', 'product', 'variant', 'suggestions'];

const gridOptions = (prefix: string): INodeProperties['options'] => [
	{
		displayName: 'Filters (JSON)',
		name: `${prefix}Filters`,
		type: 'json',
		default: '{}',
		description:
			'The site\'s own filters from an earlier answer\'s facets, a facet ID to one option value or an array of them exactly as returned and at most 6, e.g. {"productType": "Gift Sets"}',
		routing: { request: { body: { filters: JSON_FILTERS } } },
	},
	{
		displayName: 'Max Price',
		name: `${prefix}MaxPrice`,
		type: 'number',
		default: 0,
		typeOptions: { minValue: 0, maxValue: 100000 },
		description: "Highest price in the store's currency, 0 for none",
		routing: { request: { body: { max_price: '={{ $value > 0 ? $value : undefined }}' } } },
	},
	{
		displayName: 'Min Price',
		name: `${prefix}MinPrice`,
		type: 'number',
		default: 0,
		typeOptions: { minValue: 0, maxValue: 100000 },
		description: "Lowest price in the store's currency (the price band options carry their own lowest and highest price)",
		routing: { request: { body: { min_price: '={{ $value > 0 ? $value : undefined }}' } } },
	},
	{
		displayName: 'Page',
		name: `${prefix}Page`,
		type: 'number',
		default: 1,
		typeOptions: { minValue: 1, maxValue: 60 },
		description: 'Page, 1 to 60, of 32 items each',
		routing: { request: { body: { page: '={{ $value }}' } } },
	},
	{
		displayName: 'Sort',
		name: `${prefix}Sort`,
		type: 'options',
		default: 'default',
		options: [
			{ name: 'Best Matches', value: 'best_matches' },
			{ name: 'Best Selling', value: 'best_selling' },
			{ name: 'Newest', value: 'newest' },
			{ name: 'Price: High to Low', value: 'price_desc' },
			{ name: 'Price: Low to High', value: 'price_asc' },
			{ name: "Site's Default Order", value: 'default' },
		],
		description: "The site's own default order unless another of its five sorts is picked",
		routing: { request: { body: { sort: '={{ $value === "default" ? undefined : $value }}' } } },
	},
];

export const yetiOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['yeti'] } },
		options: [
			{
				name: 'Get Category',
				value: 'category',
				action: 'Get a yeti category',
				description: 'One category page by path or link, 32 items a page',
				routing: request('/api/v1/yeti/category', SLOW_TIMEOUT),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a yeti product',
				description: 'One product by ID or link',
				routing: request('/api/v1/yeti/product', FAST_TIMEOUT),
			},
			{
				name: 'Get Reviews',
				value: 'reviews',
				action: 'Get yeti product reviews',
				description: "The newest reviews of a product by ID or link, up to 8, with the site's own totals",
				routing: request('/api/v1/yeti/reviews', SLOW_TIMEOUT),
			},
			{
				name: 'Get Search Suggestions',
				value: 'suggestions',
				action: 'Get yeti search suggestions',
				description: 'What the search box suggests for the words typed so far',
				routing: request('/api/v1/yeti/suggestions', FAST_TIMEOUT),
			},
			{
				name: 'Get Stores',
				value: 'stores',
				action: 'Get yeti stores',
				description: "YETI's own retail stores",
				routing: request('/api/v1/yeti/stores', FAST_TIMEOUT),
			},
			{
				name: 'Get Variant',
				value: 'variant',
				action: 'Get a yeti variant',
				description: 'One color and size of a product by variant or master ID',
				routing: request('/api/v1/yeti/variant', FAST_TIMEOUT),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search yeti products',
				description: "The results of the site's search box for the words typed, 32 items a page",
				routing: request('/api/v1/yeti/search', SLOW_TIMEOUT),
			},
		],
		default: 'search',
	},
];

export const yetiFields: INodeProperties[] = [
	// -- Market: Search Products, Get Category, Get Product, Get Variant, Get Search Suggestions --
	{
		displayName: 'Country',
		name: 'yetiCountry',
		type: 'options',
		default: 'us',
		options: [
			{ name: 'Canada (CAD)', value: 'ca' },
			{ name: 'United States (USD)', value: 'us' },
		],
		displayOptions: show(MARKET_OPS),
		description: "The YETI store, which answers in its own currency and must match a link's store",
		routing: { request: { body: { country: '={{ $value === "us" ? undefined : $value }}' } } },
	},
	{
		displayName: 'Language',
		name: 'yetiLanguage',
		type: 'options',
		default: 'en',
		options: [
			{ name: 'English', value: 'en' },
			{ name: 'French (Canada Only)', value: 'fr' },
			{ name: 'Spanish (United States Only)', value: 'es' },
		],
		displayOptions: show(MARKET_OPS),
		description: 'The store language: English on both stores, Spanish on the US store, French on the Canadian store',
		routing: { request: { body: { language: '={{ $value === "en" ? undefined : $value }}' } } },
	},

	// -- Search Products --
	{
		displayName: 'Query',
		name: 'yetiSearchQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'tumbler',
		displayOptions: show(['search']),
		description: "Words typed into the site's search box, up to 100 characters",
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'yetiSearchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['search']),
		options: gridOptions('yetiSearch'),
	},

	// -- Get Category --
	{
		displayName: 'Category Path',
		name: 'yetiCategoryPath',
		type: 'string',
		default: '',
		placeholder: '/bags/backpacks',
		displayOptions: show(['category']),
		description: 'A category path as breadcrumbs and the site menu link it, given instead of a category URL',
		routing: { request: { body: { path: TEXT } } },
	},
	{
		displayName: 'Category URL',
		name: 'yetiCategoryUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.yeti.com/coolers/hard-coolers',
		displayOptions: show(['category']),
		description: 'Or a category link on yeti.com or yeti.ca, whose store and language pick the market',
		routing: { request: { body: { url: TEXT } } },
	},
	{
		displayName: 'Additional Options',
		name: 'yetiCategoryOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['category']),
		options: gridOptions('yetiCategory'),
	},

	// -- Get Product --
	{
		displayName: 'Product ID',
		name: 'yetiProductId',
		type: 'string',
		default: '',
		placeholder: '21071503813',
		displayOptions: show(['product']),
		description: "A product ID as a search row gives it, or a style ID the site uses such as rambler-30oz, given instead of a product URL",
		routing: { request: { body: { pid: TEXT } } },
	},
	{
		displayName: 'Product URL',
		name: 'yetiProductUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.yeti.com/drinkware/tumblers/21071503813.html',
		displayOptions: show(['product']),
		description: 'Or a product link on yeti.com or yeti.ca, whose store and language pick the market',
		routing: { request: { body: { url: TEXT } } },
	},

	// -- Get Variant --
	{
		displayName: 'Variant ID',
		name: 'yetiVariantId',
		type: 'string',
		default: '',
		placeholder: '21071503808',
		displayOptions: show(['variant']),
		description: 'A variant number, the product ID of Get Product or of a search row, sent alone',
		routing: { request: { body: { variant_id: TEXT } } },
	},
	{
		displayName: 'Master ID',
		name: 'yetiVariantMasterId',
		type: 'string',
		default: '',
		placeholder: 'rambler',
		displayOptions: show(['variant']),
		description: 'Or the master ID Get Product gives, sent with a color and / or a size',
		routing: { request: { body: { master_id: TEXT } } },
	},
	{
		displayName: 'Color',
		name: 'yetiVariantShade',
		type: 'string',
		default: '',
		placeholder: 'black',
		displayOptions: show(['variant']),
		description: 'A color value as the options of Get Product list it, sent with the master ID',
		routing: { request: { body: { color: TEXT } } },
	},
	{
		displayName: 'Size',
		name: 'yetiVariantSize',
		type: 'string',
		default: '',
		placeholder: '30-oz',
		displayOptions: show(['variant']),
		description: 'A size value as the options of Get Product list it, sent with the master ID',
		routing: { request: { body: { size: TEXT } } },
	},

	// -- Get Search Suggestions --
	{
		displayName: 'Query',
		name: 'yetiSuggestionsQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'rambler',
		displayOptions: show(['suggestions']),
		description: 'Words typed into the search box so far, up to 100 characters',
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},

	// -- Get Reviews --
	{
		displayName: 'Product ID',
		name: 'yetiReviewsId',
		type: 'string',
		default: '',
		placeholder: '21071503813',
		displayOptions: show(['reviews']),
		description: 'A product ID as a search row or Get Product gives it, given instead of a product URL',
		routing: { request: { body: { pid: TEXT } } },
	},
	{
		displayName: 'Product URL',
		name: 'yetiReviewsUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.yeti.com/drinkware/tumblers/21071503813.html',
		displayOptions: show(['reviews']),
		description: 'Or a product link on the US store',
		routing: { request: { body: { url: TEXT } } },
	},

	// -- Get Stores --
	{
		displayName: 'Store ID',
		name: 'yetiStoreId',
		type: 'string',
		default: '',
		placeholder: 'houston-store',
		displayOptions: show(['stores']),
		description: "Empty for the store list, or a store ID from the list for that store's address, phone and hours",
		routing: { request: { body: { store_id: TEXT } } },
	},
	{
		displayName: 'Store URL',
		name: 'yetiStoreUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.yeti.com/houston-store.html',
		displayOptions: show(['stores']),
		description: 'Or a store page link, given instead of a store ID',
		routing: { request: { body: { url: TEXT } } },
	},
];
