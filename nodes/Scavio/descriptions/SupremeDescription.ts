import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[]) => ({
	show: { resource: ['supreme'], operation },
});

// Supreme's online stores (us, eu, uk, jp) and Supreme's own shops. 3 operations, 1 credit each on every market.
// credits_used is the truth. There is no search endpoint: Get Catalog returns the store's current list and Keyword filters
// that one answer. Every operation usually answers in 1 to 6 s, sometimes about 25 s, and carries a 120s timeout. Market is
// sent only when not us, so a product link picks its own store. The backend checks handle / url (one of the two) and the
// market (refused inputs: 400, not charged). A closed store or a waiting page is an uncharged 503.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 120000, body: {} },
});

const TEXT = '={{ String($value).trim() || undefined }}';

export const supremeOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['supreme'] } },
		options: [
			{
				name: 'Get Catalog',
				value: 'catalog',
				action: 'Get the supreme catalog',
				description: "The items in Supreme's current online shop",
				routing: request('/api/v1/supreme/catalog'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a supreme product',
				description: 'One item in one color by its handle or link',
				routing: request('/api/v1/supreme/product'),
			},
			{
				name: 'Get Stores',
				value: 'stores',
				action: 'Get supreme stores',
				description: "Supreme's own shops worldwide",
				routing: request('/api/v1/supreme/stores'),
			},
		],
		default: 'catalog',
	},
];

export const supremeFields: INodeProperties[] = [
	// -- Market: Get Catalog, Get Product --
	{
		displayName: 'Market',
		name: 'supremeMarket',
		type: 'options',
		default: 'us',
		options: [
			{ name: 'Europe (EUR)', value: 'eu' },
			{ name: 'Japan (JPY)', value: 'jp' },
			{ name: 'United Kingdom (GBP)', value: 'uk' },
			{ name: 'United States (USD)', value: 'us' },
		],
		displayOptions: show(['catalog', 'product']),
		description:
			"The Supreme online store, which has its own items and handles. Leave it on United States with a product URL: the link's store picks the market.",
		routing: { request: { body: { market: '={{ $value === "us" ? undefined : $value }}' } } },
	},

	// -- Get Catalog --
	{
		displayName: 'Category',
		name: 'supremeCatalogCategory',
		type: 'options',
		default: 'all',
		options: [
			{ name: 'Accessories', value: 'accessories' },
			{ name: 'All', value: 'all' },
			{ name: 'Bags', value: 'bags' },
			{ name: 'Hats', value: 'hats' },
			{ name: 'Jackets', value: 'jackets' },
			{ name: 'New', value: 'new' },
			{ name: 'Pants', value: 'pants' },
			{ name: 'Sale', value: 'sale' },
			{ name: 'Shirts', value: 'shirts' },
			{ name: 'Shoes', value: 'shoes' },
			{ name: 'Shorts', value: 'shorts' },
			{ name: 'Skate', value: 'skate' },
			{ name: 'Sweatshirts', value: 'sweatshirts' },
			{ name: 'T-Shirts', value: 't-shirts' },
			{ name: 'Tops / Sweaters', value: 'tops-sweaters' },
		],
		displayOptions: show(['catalog']),
		description: "One category of the store's menu, or the whole list",
		routing: { request: { body: { category: '={{ $value === "all" ? undefined : $value }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'supremeCatalogOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['catalog']),
		options: [
			{
				displayName: 'Keyword',
				name: 'supremeCatalogKeyword',
				type: 'string',
				default: '',
				placeholder: 'box logo',
				description:
					'Keeps the items of this one list that match every word. Each word must start a word of the name, color, style code or category. A filter, not a site search.',
				routing: { request: { body: { keyword: TEXT } } },
			},
			{
				displayName: 'Max Items',
				name: 'supremeCatalogLimit',
				type: 'number',
				default: 50,
				typeOptions: { minValue: 1, maxValue: 500 },
				description: 'The most items to return, 1 to 500. Without this option every match is returned.',
				routing: { request: { body: { limit: '={{ $value }}' } } },
			},
		],
	},

	// -- Get Product --
	{
		displayName: 'Handle',
		name: 'supremeProductHandle',
		type: 'string',
		default: '',
		placeholder: 'zwliej0szfmljotq',
		displayOptions: show(['product']),
		description:
			'A product handle as Get Catalog lists it for the same market, given instead of a product URL',
		routing: { request: { body: { handle: TEXT } } },
	},
	{
		displayName: 'Product URL',
		name: 'supremeProductUrl',
		type: 'string',
		default: '',
		placeholder: 'https://us.supreme.com/products/zwliej0szfmljotq',
		displayOptions: show(['product']),
		description: 'Or a product link as Get Catalog lists it, whose store picks the market',
		routing: { request: { body: { url: TEXT } } },
	},

	// -- Get Stores --
	{
		displayName: 'City',
		name: 'supremeStoresCity',
		type: 'string',
		default: '',
		placeholder: 'Seoul',
		displayOptions: show(['stores']),
		description: 'Part of the shop name or address, or empty for every shop',
		routing: { request: { body: { city: TEXT } } },
	},
];
