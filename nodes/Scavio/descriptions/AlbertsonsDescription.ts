import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['albertsons'], operation, ...extra },
});

// The Albertsons Companies grocery banners (Safeway, Vons, Pavilions, Albertsons, Jewel-Osco, ACME Markets, Shaw's,
// Star Market, Tom Thumb, Randalls, Carrs, Haggen): US only, USD, one banner per request (banner, default safeway). 6
// operations, 1 credit each. credits_used is the truth. Every operation carries a 180s timeout (answers usually take
// 3 to 25 s; weekly ad and suggestions 15 to 60 s). Get Product needs a Product ID or a Product URL (if both, the same
// product); Get Department needs a Department or a Department URL (not both) and a Store ID unless the link carries
// loc=; a banner that contradicts a link's site is refused; Get Weekly Ad takes no store. The backend checks these
// (refused inputs: 400, not charged).
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 180000, body: {} },
});

const ALL_OPS = ['categories', 'department', 'product', 'stores', 'suggestions', 'weekly_ad'];

const TEXT = '={{ String($value).trim() || undefined }}';

export const albertsonsOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['albertsons'] } },
		options: [
			{
				name: 'Get Categories',
				value: 'categories',
				action: 'Get albertsons categories',
				description: 'The departments menu of one banner',
				routing: request('/api/v1/albertsons/categories'),
			},
			{
				name: 'Get Department',
				value: 'department',
				action: 'Get an albertsons department',
				description: 'One department for one store',
				routing: request('/api/v1/albertsons/department'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get an albertsons product',
				description: "One product by product ID or link, for the banner's default store",
				routing: request('/api/v1/albertsons/product'),
			},
			{
				name: 'Get Search Suggestions',
				value: 'suggestions',
				action: 'Get albertsons search suggestions',
				description: 'The suggestions the search box of one banner shows for what a shopper has typed',
				routing: request('/api/v1/albertsons/suggestions'),
			},
			{
				name: 'Get Stores',
				value: 'stores',
				action: 'Get albertsons stores',
				description: 'The grocery stores of one banner near a US ZIP code',
				routing: request('/api/v1/albertsons/stores'),
			},
			{
				name: 'Get Weekly Ad',
				value: 'weekly_ad',
				action: 'Get an albertsons weekly ad',
				description: "The current weekly ad of one banner for its default store and that store's division",
				routing: request('/api/v1/albertsons/weekly-ad'),
			},
		],
		default: 'product',
	},
];

export const albertsonsFields: INodeProperties[] = [
	// -- Banner: every operation --
	{
		displayName: 'Banner',
		name: 'albertsonsBanner',
		type: 'options',
		default: 'safeway',
		options: [
			{ name: 'ACME Markets', value: 'acmemarkets' },
			{ name: 'Albertsons', value: 'albertsons' },
			{ name: 'Carrs', value: 'carrsqc' },
			{ name: 'Haggen', value: 'haggen' },
			{ name: 'Jewel-Osco', value: 'jewelosco' },
			{ name: 'Pavilions', value: 'pavilions' },
			{ name: 'Randalls', value: 'randalls' },
			{ name: 'Safeway', value: 'safeway' },
			{ name: "Shaw's", value: 'shaws' },
			{ name: 'Star Market', value: 'starmarket' },
			{ name: 'Tom Thumb', value: 'tomthumb' },
			{ name: 'Vons', value: 'vons' },
		],
		displayOptions: show(ALL_OPS),
		description:
			"The banner's own site (default Safeway, which sends none). With a product or department link, keep Safeway or pick the link's banner: the link sets the banner itself.",
		routing: { request: { body: { banner: '={{ $value === "safeway" ? undefined : $value }}' } } },
	},

	// -- Get Product --
	{
		displayName: 'Product ID',
		name: 'albertsonsProductId',
		type: 'string',
		default: '',
		placeholder: '960536091',
		displayOptions: show(['product']),
		description:
			'A product ID (digits) from a Get Department row. The same ID works on every banner. Give a product ID or a product URL.',
		routing: { request: { body: { product_id: TEXT } } },
	},
	{
		displayName: 'Product URL',
		name: 'albertsonsProductUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.safeway.com/shop/pd/oatly-full-fat-oatmilk-64-oz/960536091',
		displayOptions: show(['product']),
		description: "Or a product link on a banner's site",
		routing: { request: { body: { url: TEXT } } },
	},

	// -- Get Department --
	{
		displayName: 'Department',
		name: 'albertsonsDepartment',
		type: 'string',
		default: '',
		placeholder: 'breakfast-cereal',
		displayOptions: show(['department']),
		description:
			'A department as Get Categories gives it (its department value). Give a department or a department URL.',
		routing: { request: { body: { department: TEXT } } },
	},
	{
		displayName: 'Department URL',
		name: 'albertsonsDepartmentUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.safeway.com/shop/mf/aisles/breakfast-cereal?loc=1635',
		displayOptions: show(['department']),
		description: "Or a department link on a banner's site, where loc= names the store",
		routing: { request: { body: { url: TEXT } } },
	},
	{
		displayName: 'Store ID',
		name: 'albertsonsStoreId',
		type: 'string',
		default: '',
		placeholder: '3132',
		displayOptions: show(['department']),
		description:
			'The store whose prices and stock to show, a store ID (digits) from Get Stores. Required unless the department URL carries loc=.',
		routing: { request: { body: { store_id: TEXT } } },
	},

	// -- Get Categories --
	{
		displayName: 'Additional Options',
		name: 'albertsonsCategoriesOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['categories']),
		options: [
			{
				displayName: 'Store ID',
				name: 'albertsonsCategoriesStoreId',
				type: 'string',
				default: '',
				placeholder: '2053',
				description: 'A store ID (digits) from Get Stores, so that each department carries its department ID',
				routing: { request: { body: { store_id: TEXT } } },
			},
		],
	},

	// -- Get Stores --
	{
		displayName: 'ZIP Code',
		name: 'albertsonsZip',
		type: 'string',
		required: true,
		default: '',
		placeholder: '94611',
		displayOptions: show(['stores']),
		description: 'A 5-digit US ZIP code',
		routing: { request: { body: { zip: '={{ String($value).trim() }}' } } },
	},

	// -- Get Search Suggestions --
	{
		displayName: 'Query',
		name: 'albertsonsQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'chees',
		displayOptions: show(['suggestions']),
		description: 'What a shopper has typed so far, 2 to 50 letters, digits, spaces or common punctuation',
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
];
