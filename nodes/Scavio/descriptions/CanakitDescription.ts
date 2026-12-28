import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['canakit'], operation, ...extra },
});

// CanaKit, CanaKit's own online store (Raspberry Pi kits and boards, Arduino, electronic kits and parts),
// www.canakit.com. 2 operations, 1 credit each; credits_used is the truth. No keyword search. One backend time
// constant, TIME "Usually 1 to 5 s; allow 30 s.", so every request timeout is 30 s. Get Category answers the whole
// category at once (the store shows no pages, sorts or filters), USD only: no Country there (the backend accepts us
// only and refuses ca on category). Get Product takes a Product URL or a Slug (both is a 400) and a Country: us
// (default, not sent, USD) or ca (CAD, the store's own Canadian prices). The backend checks these (refused inputs:
// 400, not charged). An unknown category or product is a charged 404.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 30000, body: {} },
});

const TEXT = '={{ String($value).trim() || undefined }}';

export const canakitOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['canakit'] } },
		options: [
			{
				name: 'Get Category',
				value: 'category',
				action: 'Get a canakit category',
				description: "A whole CanaKit category by its path or link, in the store's own order",
				routing: request('/api/v1/canakit/category'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a canakit product',
				description: 'One CanaKit product by its link or slug, in USD or, with Country Canada, in CAD',
				routing: request('/api/v1/canakit/product'),
			},
		],
		default: 'category',
	},
];

export const canakitFields: INodeProperties[] = [
	// -- Get Category --
	{
		displayName: 'Category',
		name: 'canakitCategory',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'raspberry-pi-5',
		displayOptions: show(['category']),
		description:
			"A category path as the store's links name it, e.g. raspberry-pi-5, raspberry-pi/pi-pico, raspberry-pi/pi-4-kits, raspberry-pi/pi-500, arduino/boards, arduino/arduino-kits, accessories/cables, accessories/breadboards or electronic-kits/color-organs (raspberry-pi, arduino, electronic-kits, accessories or categories list subcategories; the subcategories of an earlier answer give the paths below a category); or a CanaKit category link without a query, such as https://www.canakit.com/raspberry-pi-5",
		routing: { request: { body: { category: TEXT } } },
	},

	// -- Get Product --
	{
		displayName: 'Product URL',
		name: 'canakitProductUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.canakit.com/raspberry-pi-5-8gb.html',
		displayOptions: show(['product']),
		description: "A CanaKit product link as a product's link from Get Category gives it",
		routing: { request: { body: { url: TEXT } } },
	},
	{
		displayName: 'Slug',
		name: 'canakitProductSlug',
		type: 'string',
		default: '',
		placeholder: 'canakit-raspberry-pi-5-starter-kit-turbine-black',
		displayOptions: show(['product']),
		description:
			"Or the product page name as a product's slug from Get Category gives it (the link without https://www.canakit.com/ and .html, e.g. raspberry-pi-5-8gb), given instead of a URL",
		routing: { request: { body: { slug: TEXT } } },
	},
	{
		displayName: 'Country',
		name: 'canakitCountry',
		type: 'options',
		default: 'us',
		options: [
			{ name: 'Canada (CAD)', value: 'ca' },
			{ name: 'United States (USD)', value: 'us' },
		],
		displayOptions: show(['product']),
		description:
			'The prices: the United States in USD (default) or Canada in CAD, as canakit.com shows them for Canada',
		routing: { request: { body: { country: '={{ $value === "us" ? undefined : $value }}' } } },
	},
];
