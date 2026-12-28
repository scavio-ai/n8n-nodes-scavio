import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['onrunning'], operation, ...extra },
});

// On (www.on.com, the On running brand's own store). 4 operations, 1 credit each on every market. credits_used is the
// truth. Search Products and Get Category can take 15 to 80 s, so they carry a 180s timeout; Get Product and Get Stores
// answer in a few seconds and carry 60s. Country is offered on Get Product only (7 stores) and sent only when it is not
// the United States; the store's own language is the default, so Language is not offered. Search Products, Get
// Category and Get Stores are US only. Get Product needs exactly one of Product Path or Product URL; Get Category takes
// Path or URL, not both. Filters are a JSON object {facets[].id: value} with ONE value per filter, at most 6 filters,
// exactly as an answer returns them. The backend checks these (refused inputs: 400, not charged).
const request = (url: string, timeout: number) => ({
	request: { method: 'POST' as const, url, timeout, body: {} },
});
const SLOW_TIMEOUT = 180000;
const FAST_TIMEOUT = 60000;

const TEXT = '={{ String($value).trim() || undefined }}';
const JSON_FILTERS =
	'={{ (() => { const f = typeof $value === "string" ? JSON.parse($value || "{}") : $value; return f && Object.keys(f).length ? f : undefined; })() }}';

const SORTS = [
	{ name: 'Featured', value: 'featured' },
	{ name: 'Newest', value: 'newest' },
	{ name: 'Price: High to Low', value: 'price_desc' },
	{ name: 'Price: Low to High', value: 'price_asc' },
];

export const onrunningOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['onrunning'] } },
		options: [
			{
				name: 'Get Category',
				value: 'category',
				action: 'Get on category products',
				description: "The items of one listing by path or link on the US store, in the site's four sorts",
				routing: request('/api/v1/onrunning/category', SLOW_TIMEOUT),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get an on product',
				description: 'One product color by path or link, with every size',
				routing: request('/api/v1/onrunning/product', FAST_TIMEOUT),
			},
			{
				name: 'Get Stores',
				value: 'stores',
				action: 'Get on stores',
				description: "On's own stores worldwide, optionally narrowed by region, city or words",
				routing: request('/api/v1/onrunning/stores', FAST_TIMEOUT),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search on products',
				description: "What the search box in the site's navigation shows for the words typed",
				routing: request('/api/v1/onrunning/search', SLOW_TIMEOUT),
			},
		],
		default: 'search',
	},
];

export const onrunningFields: INodeProperties[] = [
	// -- Search Products --
	{
		displayName: 'Query',
		name: 'onrunningSearchQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'cloudsurfer',
		displayOptions: show(['search']),
		description: "Words typed into the site's search box, up to 112 characters",
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},

	// -- Get Category --
	{
		displayName: 'Path',
		name: 'onrunningCategoryPath',
		type: 'string',
		default: '',
		placeholder: 'shoes',
		displayOptions: show(['category']),
		description: "A listing's path as the site links it, such as shoes, trail-running or shoes/cloudmonster, empty for the whole shop",
		routing: { request: { body: { path: TEXT } } },
	},
	{
		displayName: 'URL',
		name: 'onrunningCategoryUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.on.com/en-us/shop/trail-running',
		displayOptions: show(['category']),
		description: 'Or a listing link on the US store, whose sort and page are kept unless you set your own',
		routing: { request: { body: { url: TEXT } } },
	},
	{
		displayName: 'Additional Options',
		name: 'onrunningCategoryOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['category']),
		options: [
			{
				displayName: 'Filters (JSON)',
				name: 'onrunningCategoryFilters',
				type: 'json',
				default: '{}',
				description:
					'The site\'s own filters from an earlier answer\'s facets, one value per facet ID exactly as returned, e.g. {"terrain": "all_terrain", "colorCodes": "black"}',
				routing: { request: { body: { filters: JSON_FILTERS } } },
			},
			{
				displayName: 'Page',
				name: 'onrunningCategoryPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 18 },
				description: 'Page, 1 to 18, where a deeper page takes longer',
				routing: { request: { body: { page: '={{ $value }}' } } },
			},
			{
				displayName: 'Sort',
				name: 'onrunningCategorySort',
				type: 'options',
				default: 'featured',
				options: SORTS,
				description: "Featured (the site's own order) by default, or one of the site's three other sorts",
				routing: { request: { body: { sort: '={{ $value }}' } } },
			},
		],
	},

	// -- Get Product --
	{
		displayName: 'Product Path',
		name: 'onrunningProductPath',
		type: 'string',
		default: '',
		placeholder: '/products/cloudmonster-3-hyper-ls-u-3ug1001/unisex/white-cherrywood-shoes-3UG10016459',
		displayOptions: show(['product']),
		description: "A product's path as the site links it (a row's product path), given instead of a product URL",
		routing: { request: { body: { path: TEXT } } },
	},
	{
		displayName: 'Product URL',
		name: 'onrunningProductUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.on.com/en-us/products/cloud-6-m-3mf1007/mens/black-black-shoes-3MF10071043',
		displayOptions: show(['product']),
		description: "Or a product link on an offered On store, whose locale picks the market",
		routing: { request: { body: { url: TEXT } } },
	},
	{
		displayName: 'Country',
		name: 'onrunningCountry',
		type: 'options',
		default: 'us',
		options: [
			{ name: 'Australia (AUD)', value: 'au' },
			{ name: 'Canada (CAD, French)', value: 'ca' },
			{ name: 'Germany (EUR, German)', value: 'de' },
			{ name: 'Japan (JPY, Japanese)', value: 'jp' },
			{ name: 'South Korea (KRW, Korean)', value: 'kr' },
			{ name: 'United Kingdom (GBP)', value: 'gb' },
			{ name: 'United States (USD)', value: 'us' },
		],
		displayOptions: show(['product']),
		description: "The On store, which answers in its own currency and language and must match a product URL's store",
		routing: { request: { body: { country: '={{ $value === "us" ? undefined : $value }}' } } },
	},

	// -- Get Stores --
	{
		displayName: 'Additional Options',
		name: 'onrunningStoresOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['stores']),
		options: [
			{
				displayName: 'City',
				name: 'onrunningStoresCity',
				type: 'string',
				default: '',
				placeholder: 'New York',
				description: "A city, matched in the page's city groups and addresses",
				routing: { request: { body: { city: TEXT } } },
			},
			{
				displayName: 'Query',
				name: 'onrunningStoresQuery',
				type: 'string',
				default: '',
				description: 'Words matched in store names, cities and addresses',
				routing: { request: { body: { query: TEXT } } },
			},
			{
				displayName: 'Region',
				name: 'onrunningStoresRegion',
				type: 'string',
				default: '',
				placeholder: 'North America',
				description: 'One of the regions of an earlier answer: Asia, Europe, North America, Oceania or South America',
				routing: { request: { body: { region: TEXT } } },
			},
		],
	},
];
