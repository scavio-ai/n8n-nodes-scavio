import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['sharkninja'], operation, ...extra },
});

// SharkNinja (sharkninja.com and its country stores, where Shark and Ninja are sold on one site). 6 operations, 1
// credit each on every market. credits_used is the truth. Get Reviews usually takes 20 to 60 s, up to about 180 s, so
// it carries a 180s timeout; pages usually answer in 2 to 15 s and Get Variant and Get Search Suggestions in 1 to 8 s,
// so those carry 60s. Country (us, ca, gb, de, fr, pl, mx) is offered on Search Products, Get Category, Get Product,
// Get Variant and Get Search Suggestions and sent only when it is not us; Language (en or fr) shows for Canada only
// and is sent only when it is fr. Get Reviews is US only. Sorts per store: best_match, price_asc and price_desc
// everywhere, top_sellers on ca, pl and mx, highest_rated on ca and pl, most_popular on mx. Get Category needs exactly
// one of Category Path or Category URL; Get Product and Get Reviews need Product ID or Product URL. Filters are a JSON
// object {facets[].id: value or [values]}, at most 6 facets with Brand counted as one, exactly as an answer returns
// them. The backend checks these (refused inputs: 400, not charged).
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
		displayName: 'Brand',
		name: `${prefix}Brand`,
		type: 'options',
		default: 'any',
		options: [
			{ name: 'Any', value: 'any' },
			{ name: 'Ninja', value: 'ninja' },
			{ name: 'Shark', value: 'shark' },
		],
		description: "The site's own brand filter, which counts as one of the 6 filters",
		routing: { request: { body: { brand: '={{ $value === "any" ? undefined : $value }}' } } },
	},
	{
		displayName: 'Filters (JSON)',
		name: `${prefix}Filters`,
		type: 'json',
		default: '{}',
		description:
			'The site\'s own filters from an earlier answer\'s facets, a facet ID to one option value or an array of them exactly as returned and at most 6 with Brand included, e.g. {"classificationSubSubCategory": "Air Fryers"}',
		routing: { request: { body: { filters: JSON_FILTERS } } },
	},
	{
		displayName: 'Max Price',
		name: `${prefix}MaxPrice`,
		type: 'number',
		default: 0,
		typeOptions: { minValue: 0, maxValue: 1000000 },
		description: "Highest price in the store's currency, 0 for none",
		routing: { request: { body: { max_price: '={{ $value > 0 ? $value : undefined }}' } } },
	},
	{
		displayName: 'Min Price',
		name: `${prefix}MinPrice`,
		type: 'number',
		default: 0,
		typeOptions: { minValue: 0, maxValue: 1000000 },
		description: "Lowest price in the store's currency (the price band options carry their own lowest and highest price)",
		routing: { request: { body: { min_price: '={{ $value > 0 ? $value : undefined }}' } } },
	},
	{
		displayName: 'Page',
		name: `${prefix}Page`,
		type: 'number',
		default: 1,
		typeOptions: { minValue: 1, maxValue: 60 },
		description: 'Page, 1 to 60, of 16 items each',
		routing: { request: { body: { page: '={{ $value }}' } } },
	},
	{
		displayName: 'Sort',
		name: `${prefix}Sort`,
		type: 'options',
		default: 'default',
		options: [
			{ name: 'Best Matches', value: 'best_match' },
			{ name: 'Highest Rated (Canada and Poland Only)', value: 'highest_rated' },
			{ name: 'Most Popular (Mexico Only)', value: 'most_popular' },
			{ name: 'Price: High to Low', value: 'price_desc' },
			{ name: 'Price: Low to High', value: 'price_asc' },
			{ name: "Site's Default Order", value: 'default' },
			{ name: 'Top Sellers (Canada, Poland and Mexico Only)', value: 'top_sellers' },
		],
		description: "The site's own default order unless another sort the chosen store offers is picked",
		routing: { request: { body: { sort: '={{ $value === "default" ? undefined : $value }}' } } },
	},
];

export const sharkninjaOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['sharkninja'] } },
		options: [
			{
				name: 'Get Category',
				value: 'category',
				action: 'Get a sharkninja category',
				description: 'One category page by path or link, 16 items a page',
				routing: request('/api/v1/sharkninja/category', FAST_TIMEOUT),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a sharkninja product',
				description: 'One product by model number or link',
				routing: request('/api/v1/sharkninja/product', FAST_TIMEOUT),
			},
			{
				name: 'Get Reviews',
				value: 'reviews',
				action: 'Get sharkninja product reviews',
				description: 'The reviews of a product by model number or link as its page loads them',
				routing: request('/api/v1/sharkninja/reviews', SLOW_TIMEOUT),
			},
			{
				name: 'Get Search Suggestions',
				value: 'suggestions',
				action: 'Get sharkninja search suggestions',
				description: 'What the search box suggests for the words typed so far',
				routing: request('/api/v1/sharkninja/suggestions', FAST_TIMEOUT),
			},
			{
				name: 'Get Variant',
				value: 'variant',
				action: 'Get a sharkninja variant',
				description: 'One variant of a product by its model number when that color is picked',
				routing: request('/api/v1/sharkninja/variant', FAST_TIMEOUT),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search sharkninja products',
				description: "The results of the site's search box for the words typed, 16 items a page",
				routing: request('/api/v1/sharkninja/search', FAST_TIMEOUT),
			},
		],
		default: 'search',
	},
];

export const sharkninjaFields: INodeProperties[] = [
	// -- Market: Search Products, Get Category, Get Product, Get Variant, Get Search Suggestions --
	{
		displayName: 'Country',
		name: 'sharkninjaCountry',
		type: 'options',
		default: 'us',
		options: [
			{ name: 'Canada (CAD)', value: 'ca' },
			{ name: 'France (EUR)', value: 'fr' },
			{ name: 'Germany (EUR)', value: 'de' },
			{ name: 'Mexico (MXN)', value: 'mx' },
			{ name: 'Poland (PLN)', value: 'pl' },
			{ name: 'United Kingdom (GBP)', value: 'gb' },
			{ name: 'United States (USD)', value: 'us' },
		],
		displayOptions: show(MARKET_OPS),
		description: "The SharkNinja store, which answers in its own currency and language and must match a link's store",
		routing: { request: { body: { country: '={{ $value === "us" ? undefined : $value }}' } } },
	},
	{
		displayName: 'Language',
		name: 'sharkninjaLanguage',
		type: 'options',
		default: 'en',
		options: [
			{ name: 'English', value: 'en' },
			{ name: 'French', value: 'fr' },
		],
		displayOptions: show(MARKET_OPS, { sharkninjaCountry: ['ca'] }),
		description: 'The language of the Canadian store, the only store with two',
		routing: { request: { body: { language: '={{ $value === "en" ? undefined : $value }}' } } },
	},

	// -- Search Products --
	{
		displayName: 'Query',
		name: 'sharkninjaSearchQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'air fryer',
		displayOptions: show(['search']),
		description: "Words typed into the site's search box, up to 100 characters",
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'sharkninjaSearchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['search']),
		options: gridOptions('sharkninjaSearch'),
	},

	// -- Get Category --
	{
		displayName: 'Category Path',
		name: 'sharkninjaCategoryPath',
		type: 'string',
		default: '',
		placeholder: '/kitchen/small-kitchen-appliances',
		displayOptions: show(['category']),
		description: 'A category path as breadcrumbs and the site menu link it, given instead of a category URL',
		routing: { request: { body: { path: TEXT } } },
	},
	{
		displayName: 'Category URL',
		name: 'sharkninjaCategoryUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.sharkninja.com/vacuums-air-care/vacuum-cleaners',
		displayOptions: show(['category']),
		description: 'Or a category link on a SharkNinja store, whose store and language pick the market',
		routing: { request: { body: { url: TEXT } } },
	},
	{
		displayName: 'Additional Options',
		name: 'sharkninjaCategoryOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['category']),
		options: gridOptions('sharkninjaCategory'),
	},

	// -- Get Product --
	{
		displayName: 'Product ID',
		name: 'sharkninjaProductId',
		type: 'string',
		default: '',
		placeholder: 'AF181',
		displayOptions: show(['product']),
		description: 'A model number as a search row or a product link gives it, given instead of a product URL',
		routing: { request: { body: { pid: TEXT } } },
	},
	{
		displayName: 'Product URL',
		name: 'sharkninjaProductUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.sharkninja.com/ninja-air-fryer-pro-xl-6-in-1/AF181.html',
		displayOptions: show(['product']),
		description: 'Or a product link on a SharkNinja store, whose store and language pick the market',
		routing: { request: { body: { url: TEXT } } },
	},

	// -- Get Variant --
	{
		displayName: 'Variant ID',
		name: 'sharkninjaVariantId',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'AF181SD',
		displayOptions: show(['variant']),
		description: 'A variant model number, the SKU of a Get Product variant or the variant ID of a search row color',
		routing: { request: { body: { variant_id: '={{ String($value).trim() }}' } } },
	},

	// -- Get Search Suggestions --
	{
		displayName: 'Query',
		name: 'sharkninjaSuggestionsQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'blend',
		displayOptions: show(['suggestions']),
		description: 'Words typed into the search box so far, up to 100 characters',
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},

	// -- Get Reviews --
	{
		displayName: 'Product ID',
		name: 'sharkninjaReviewsId',
		type: 'string',
		default: '',
		placeholder: 'BC151WH',
		displayOptions: show(['reviews']),
		description: 'A model number as a search row or Get Product gives it, given instead of a product URL',
		routing: { request: { body: { pid: TEXT } } },
	},
	{
		displayName: 'Product URL',
		name: 'sharkninjaReviewsUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.sharkninja.com/ninja-blast-portable-blender-white/BC151WH.html',
		displayOptions: show(['reviews']),
		description: 'Or a product link on the US store',
		routing: { request: { body: { url: TEXT } } },
	},
];
