import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[]) => ({
	show: { resource: ['asics'], operation },
});

// ASICS' online stores in the UK and EU (asics.com). 4 operations, 2 credits each on every market. credits_used is the
// truth. Every operation usually answers in 2 to 20 s and carries a 120s timeout. Country (gb, de, fr, it, es, nl) is on
// search, categories and product and sent only when not gb; Get Category takes a full link, whose storefront picks the
// country. The US storefront is not available. Sorts: most_popular (the site's own order, sent as nothing), newest,
// price_asc, price_desc. No filters. Get Product needs exactly one of Product ID or Product URL. The backend checks these
// (refused inputs: 400, not charged).
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 120000, body: {} },
});

const TEXT = '={{ String($value).trim() || undefined }}';

const listOptions = (prefix: string): INodeProperties['options'] => [
	{
		displayName: 'Page',
		name: `${prefix}Page`,
		type: 'number',
		default: 1,
		typeOptions: { minValue: 1, maxValue: 100 },
		description: 'Page, 1 to 100, of 24 items each',
		routing: { request: { body: { page: '={{ $value }}' } } },
	},
	{
		displayName: 'Sort',
		name: `${prefix}Sort`,
		type: 'options',
		default: 'most_popular',
		options: [
			{ name: 'Most Popular', value: 'most_popular' },
			{ name: 'Newest', value: 'newest' },
			{ name: 'Price: High to Low', value: 'price_desc' },
			{ name: 'Price: Low to High', value: 'price_asc' },
		],
		description: "Most Popular is the site's own order",
		routing: { request: { body: { sort: '={{ $value === "most_popular" ? undefined : $value }}' } } },
	},
];

export const asicsOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['asics'] } },
		options: [
			{
				name: 'Get Categories',
				value: 'categories',
				action: 'Get asics categories',
				description: "The product categories in the site's menu, named in the storefront's language",
				routing: request('/api/v1/asics/categories'),
			},
			{
				name: 'Get Category',
				value: 'category',
				action: 'Get an asics category',
				description: 'One category by its link, 24 items a page',
				routing: request('/api/v1/asics/category'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get an asics product',
				description: 'One product by ID or link',
				routing: request('/api/v1/asics/product'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search asics products',
				description: 'Keyword search, 24 items a page',
				routing: request('/api/v1/asics/search'),
			},
		],
		default: 'search',
	},
];

export const asicsFields: INodeProperties[] = [
	// -- Market: search, categories, product --
	{
		displayName: 'Country',
		name: 'asicsCountry',
		type: 'options',
		default: 'gb',
		options: [
			{ name: 'France (EUR)', value: 'fr' },
			{ name: 'Germany (EUR)', value: 'de' },
			{ name: 'Italy (EUR)', value: 'it' },
			{ name: 'Netherlands (EUR)', value: 'nl' },
			{ name: 'Spain (EUR)', value: 'es' },
			{ name: 'United Kingdom (GBP)', value: 'gb' },
		],
		displayOptions: show(['search', 'categories', 'product']),
		description:
			"The ASICS storefront, which answers in its own language and currency and must match a link's storefront. The US storefront is not available.",
		routing: { request: { body: { country: '={{ $value === "gb" ? undefined : $value }}' } } },
	},

	// -- Search Products --
	{
		displayName: 'Query',
		name: 'asicsSearchQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'gel-kayano',
		displayOptions: show(['search']),
		description: "Keywords in the storefront's language, up to 100 characters",
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'asicsSearchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['search']),
		options: listOptions('asicsSearch'),
	},

	// -- Get Category --
	{
		displayName: 'Category URL',
		name: 'asicsCategoryUrl',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'https://www.asics.com/gb/en-gb/mens-running-shoes/c/as10201000/',
		displayOptions: show(['category']),
		description:
			'A category link as Get Categories or the categories of a product list it. Links are per storefront, and the link picks the country.',
		routing: { request: { body: { url: '={{ String($value).trim() }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'asicsCategoryOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['category']),
		options: listOptions('asicsCategory'),
	},

	// -- Get Product --
	{
		displayName: 'Product ID',
		name: 'asicsProductId',
		type: 'string',
		default: '',
		placeholder: '1011C167-001',
		displayOptions: show(['product']),
		description: 'A style and color as a search row gives it, given instead of a product URL',
		routing: { request: { body: { product_id: TEXT } } },
	},
	{
		displayName: 'Product URL',
		name: 'asicsProductUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.asics.com/gb/en-gb/gel-kayano-33/p/1011C167-001.html',
		displayOptions: show(['product']),
		description: 'Or a product link on an offered storefront, which picks the country',
		routing: { request: { body: { url: TEXT } } },
	},
];
