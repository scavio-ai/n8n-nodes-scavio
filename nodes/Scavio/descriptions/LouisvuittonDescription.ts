import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[]) => ({
	show: { resource: ['louisvuitton'], operation },
});

// Louis Vuitton's online store (louisvuitton.com). 4 operations, 2 credits each on every market. credits_used is the
// truth. There is no search endpoint: the path is Get Categories -> Get Category -> Get Product. Every operation usually
// answers in 3 to 15 s and carries a 120s timeout. Country (us, fr, jp) is on categories only and sent only when not us:
// category and product take a full link, whose storefront picks the country. Get Stores is US only. The backend checks
// the links (refused inputs: 400, not charged).
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 120000, body: {} },
});

const TEXT = '={{ String($value).trim() || undefined }}';

export const louisvuittonOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['louisvuitton'] } },
		options: [
			{
				name: 'Get Categories',
				value: 'categories',
				action: 'Get louis vuitton categories',
				description: "Louis Vuitton's category menu",
				routing: request('/api/v1/louisvuitton/categories'),
			},
			{
				name: 'Get Category',
				value: 'category',
				action: 'Get a louis vuitton category',
				description: 'One category by its link, up to 24 items a page',
				routing: request('/api/v1/louisvuitton/category'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a louis vuitton product',
				description: 'One product by its link',
				routing: request('/api/v1/louisvuitton/product'),
			},
			{
				name: 'Get Stores',
				value: 'stores',
				action: 'Get louis vuitton stores',
				description: "Louis Vuitton's US stores, by state or city",
				routing: request('/api/v1/louisvuitton/stores'),
			},
		],
		default: 'categories',
	},
];

export const louisvuittonFields: INodeProperties[] = [
	// -- Get Categories --
	{
		displayName: 'Country',
		name: 'louisvuittonCountry',
		type: 'options',
		default: 'us',
		options: [
			{ name: 'France (EUR)', value: 'fr' },
			{ name: 'Japan (JPY)', value: 'jp' },
			{ name: 'United States (USD)', value: 'us' },
		],
		displayOptions: show(['categories']),
		description:
			'The Louis Vuitton storefront, whose links then keep Get Category and Get Product on the same storefront',
		routing: { request: { body: { country: '={{ $value === "us" ? undefined : $value }}' } } },
	},

	// -- Get Category --
	{
		displayName: 'Category URL',
		name: 'louisvuittonCategoryUrl',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'https://us.louisvuitton.com/eng-us/women/handbags/all-handbags/_/N-tfr7qdp',
		displayOptions: show(['category']),
		description:
			'A category link as Get Categories or the categories of a product list it. Filtered and search links are refused.',
		routing: { request: { body: { url: '={{ String($value).trim() }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'louisvuittonCategoryOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['category']),
		options: [
			{
				displayName: 'Page',
				name: 'louisvuittonCategoryPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 100 },
				description: 'Page, 1 to 100, of up to 24 items each',
				routing: { request: { body: { page: '={{ $value }}' } } },
			},
		],
	},

	// -- Get Product --
	{
		displayName: 'Product URL',
		name: 'louisvuittonProductUrl',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'https://us.louisvuitton.com/eng-us/products/high-rise-monogram-nvprod4690067v/M46784',
		displayOptions: show(['product']),
		description:
			'A product link ending in the SKU, as a category item or a product variant gives it. A SKU alone does not work.',
		routing: { request: { body: { url: '={{ String($value).trim() }}' } } },
	},

	// -- Get Stores --
	{
		displayName: 'State',
		name: 'louisvuittonStoresState',
		type: 'string',
		default: '',
		placeholder: 'NY',
		displayOptions: show(['stores']),
		description: 'A two-letter US state code, such as NY, or empty for every state',
		routing: { request: { body: { state: TEXT } } },
	},
	{
		displayName: 'City',
		name: 'louisvuittonStoresCity',
		type: 'string',
		default: '',
		placeholder: 'New York',
		displayOptions: show(['stores']),
		description: 'Part of the city or store name',
		routing: { request: { body: { city: TEXT } } },
	},
];
