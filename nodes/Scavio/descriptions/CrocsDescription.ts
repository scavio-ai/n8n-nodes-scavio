import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['crocs'], operation, ...extra },
});

// Crocs (crocs.com and its country storefronts). 3 operations, 1 credit each on every market. credits_used is the
// truth. Calls usually answer in 2 to 8 s (Australia and Singapore up to about 12 s), so every operation carries a 60s
// timeout. Country is offered on Search Products and Get Product (12 storefronts) and sent only when it is not the
// United States; Language shows for Canada only and is sent only when French. Get Category is US only. Get Category
// needs exactly one of Path or URL; Get Product needs one of Product ID or Product URL; Color must match a color in
// Product ID. Filters are a JSON object {facets[].id: value or [values]} with ids lifestyle, size, color, jibbitable
// and jibbitz, values exactly as an answer returns them, at most 20 values each. The backend checks these (refused
// inputs: 400, not charged).
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 60000, body: {} },
});

const MARKET_OPS = ['search', 'product'];

const TEXT = '={{ String($value).trim() || undefined }}';
const JSON_FILTERS =
	'={{ (() => { const f = typeof $value === "string" ? JSON.parse($value || "{}") : $value; return f && Object.keys(f).length ? f : undefined; })() }}';

const SORTS = [
	{ name: 'Best Sellers', value: 'best_sellers' },
	{ name: 'Newest', value: 'newest' },
	{ name: 'Price: High to Low', value: 'price_desc' },
	{ name: 'Price: Low to High', value: 'price_asc' },
	{ name: 'Recommended', value: 'recommended' },
	{ name: 'Top Rated', value: 'top_rated' },
];

const sorted = (opts: INodeProperties[]): INodeProperties[] =>
	[...opts].sort((a, b) => a.displayName.localeCompare(b.displayName));

const gridOptions = (prefix: string, operation: string): INodeProperties => ({
	displayName: 'Additional Options',
	name: `${prefix}Options`,
	type: 'collection',
	placeholder: 'Add Option',
	default: {},
	displayOptions: show([operation]),
	options: sorted([
		{
			displayName: 'Filters (JSON)',
			name: `${prefix}Filters`,
			type: 'json',
			default: '{}',
			description:
				'The site\'s own filters from an earlier answer\'s facets: a facet\'s ID (lifestyle, size, color, jibbitable or jibbitz) to one value or a list, exactly as returned, e.g. {"lifestyle": "Platforms and Wedges", "color": ["black", "white"]}',
			routing: { request: { body: { filters: JSON_FILTERS } } },
		},
		{
			displayName: 'Max Price',
			name: `${prefix}MaxPrice`,
			type: 'number',
			default: 0,
			typeOptions: { minValue: 0, numberPrecision: 2 },
			description: "Highest price in the storefront's currency, where 0 sets no bound",
			routing: { request: { body: { price_max: '={{ $value || undefined }}' } } },
		},
		{
			displayName: 'Min Price',
			name: `${prefix}MinPrice`,
			type: 'number',
			default: 0,
			typeOptions: { minValue: 0, numberPrecision: 2 },
			description: "Lowest price in the storefront's currency, where 0 sets no bound",
			routing: { request: { body: { price_min: '={{ $value || undefined }}' } } },
		},
		{
			displayName: 'Page',
			name: `${prefix}Page`,
			type: 'number',
			default: 1,
			typeOptions: { minValue: 1, maxValue: 42 },
			description: 'Page, 1 to 42, as the site stops at 42 pages of 24 items',
			routing: { request: { body: { page: '={{ $value }}' } } },
		},
		{
			displayName: 'Sort',
			name: `${prefix}Sort`,
			type: 'options',
			default: 'recommended',
			options: SORTS,
			description: "Recommended (the site's own order) by default, or one of the site's five other sorts",
			routing: { request: { body: { sort: '={{ $value }}' } } },
		},
	]),
});

export const crocsOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['crocs'] } },
		options: [
			{
				name: 'Get Category',
				value: 'category',
				action: 'Get crocs category products',
				description: 'The items of one category by path or link on crocs.com, the US storefront',
				routing: request('/api/v1/crocs/category'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a crocs product',
				description: 'One product by ID or link, every color and size',
				routing: request('/api/v1/crocs/product'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search crocs products',
				description: "Keyword search with the site's own order or one of its five sorts",
				routing: request('/api/v1/crocs/search'),
			},
		],
		default: 'search',
	},
];

export const crocsFields: INodeProperties[] = [
	{
		displayName: 'Country',
		name: 'crocsCountry',
		type: 'options',
		default: 'us',
		options: [
			{ name: 'Australia (AUD)', value: 'au' },
			{ name: 'Canada (CAD)', value: 'ca' },
			{ name: 'Europe, Crocs.eu (EUR, English)', value: 'eu' },
			{ name: 'Finland (EUR)', value: 'fi' },
			{ name: 'France (EUR)', value: 'fr' },
			{ name: 'Germany (EUR)', value: 'de' },
			{ name: 'Japan (JPY)', value: 'jp' },
			{ name: 'Netherlands (EUR)', value: 'nl' },
			{ name: 'Singapore (SGD)', value: 'sg' },
			{ name: 'South Korea (KRW)', value: 'kr' },
			{ name: 'United Kingdom (GBP)', value: 'gb' },
			{ name: 'United States (USD)', value: 'us' },
		],
		displayOptions: show(MARKET_OPS),
		description: "The Crocs storefront, which answers in its own currency and language",
		routing: { request: { body: { country: '={{ $value === "us" ? undefined : $value }}' } } },
	},
	{
		displayName: 'Language',
		name: 'crocsLanguage',
		type: 'options',
		default: 'en',
		options: [
			{ name: 'English', value: 'en' },
			{ name: 'French', value: 'fr' },
		],
		displayOptions: show(MARKET_OPS, { crocsCountry: ['ca'] }),
		description: 'English or French on the Canadian storefront',
		routing: { request: { body: { language: '={{ $value === "en" ? undefined : $value }}' } } },
	},

	// -- Search Products --
	{
		displayName: 'Query',
		name: 'crocsSearchQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'clog',
		displayOptions: show(['search']),
		description: 'Keywords to search for',
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
	gridOptions('crocsSearch', 'search'),

	// -- Get Category --
	{
		displayName: 'Path',
		name: 'crocsCategoryPath',
		type: 'string',
		default: '',
		placeholder: 'women/footwear',
		displayOptions: show(['category']),
		description: "A category's path as the site links it, such as women/footwear, footwear/clogs or sale, given instead of a URL",
		routing: { request: { body: { path: TEXT } } },
	},
	{
		displayName: 'URL',
		name: 'crocsCategoryUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.crocs.com/c/sale',
		displayOptions: show(['category']),
		description: 'Or a category link on crocs.com, whose sort, page, filters and price range are kept unless you set your own',
		routing: { request: { body: { url: TEXT } } },
	},
	gridOptions('crocsCategory', 'category'),

	// -- Get Product --
	{
		displayName: 'Product ID',
		name: 'crocsProductId',
		type: 'string',
		default: '',
		placeholder: '10001',
		displayOptions: show(['product']),
		description: "A product ID (a search row's product ID), a color of it such as 10001-001 or one size such as 10001-001-M4W6, given instead of a product URL",
		routing: { request: { body: { id: TEXT } } },
	},
	{
		displayName: 'Product URL',
		name: 'crocsProductUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.crocs.com/p/classic-clog/10001.html',
		displayOptions: show(['product']),
		description: 'Or a product link on a Crocs storefront, whose color is kept',
		routing: { request: { body: { url: TEXT } } },
	},
	{
		displayName: 'Additional Options',
		name: 'crocsProductOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['product']),
		options: [
			{
				displayName: 'Color ID',
				name: 'crocsProductCid',
				type: 'string',
				default: '',
				placeholder: '001',
				description: "One color's ID from the product's colors, so the variants list that color's sizes only",
				routing: { request: { body: { color: TEXT } } },
			},
		],
	},
];
