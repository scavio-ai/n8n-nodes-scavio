import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['overstock'], operation, ...extra },
});

// Overstock (overstock.com), the online furniture, rugs and home store. 2 operations, 1 credit each; credits_used is
// the truth. One market, the United States in USD: no country param. One backend time constant, TIME "Usually 3 to 12
// s; allow 60 s.", so every request timeout is 60 s. Get Category: url or path (/c/<name>?t=<number>), exactly one;
// page 1 only (up to 69 items in the site's Best Selling order), so no page or sort field; no keyword search. Get
// Product: url only. The backend checks the rest (category and product link forms; refused inputs: 400, not charged).
// An unknown item or a link without an item list is a charged 404.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 60000, body: {} },
});

const TEXT = '={{ String($value).trim() || undefined }}';

export const overstockOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['overstock'] } },
		options: [
			{
				name: 'Get Category',
				value: 'category',
				action: 'Get an overstock category',
				description: 'The first page of one Overstock category by link or path',
				routing: request('/api/v1/overstock/category'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get an overstock product',
				description: 'One Overstock item by link',
				routing: request('/api/v1/overstock/product'),
			},
		],
		default: 'category',
	},
];

export const overstockFields: INodeProperties[] = [
	// -- Get Category --
	{
		displayName: 'Look Up By',
		name: 'overstockCategoryMode',
		type: 'options',
		default: 'url',
		options: [
			{ name: 'Category Link', value: 'url' },
			{ name: 'Category Path', value: 'path' },
		],
		displayOptions: show(['category']),
		description: 'A category link, or its path with its t number',
	},
	{
		displayName: 'Category URL',
		name: 'overstockCategoryUrl',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'https://www.overstock.com/c/rugs?t=17602',
		displayOptions: show(['category'], { overstockCategoryMode: ['url'] }),
		description:
			"An Overstock category link (/c/ followed by the category name and its t number), as the site's menus and a product's category path give it",
		routing: { request: { body: { url: TEXT } } },
	},
	{
		displayName: 'Category Path',
		name: 'overstockCategoryPath',
		type: 'string',
		required: true,
		default: '',
		placeholder: '/c/lighting?t=31087',
		displayOptions: show(['category'], { overstockCategoryMode: ['path'] }),
		description: "The category link's path with its t number, e.g. /c/lighting?t=31087",
		routing: { request: { body: { path: TEXT } } },
	},

	// -- Get Product --
	{
		displayName: 'Product URL',
		name: 'overstockProductUrl',
		type: 'string',
		required: true,
		default: '',
		placeholder:
			'https://www.overstock.com/Home-Garden/Alexander-Home-Charlotte-Modern-Ombre-Area-Rug/33416090/product.html',
		displayOptions: show(['product']),
		description:
			"An Overstock product link (ending in /product.html) as an item's link from Get Category gives it",
		routing: { request: { body: { url: TEXT } } },
	},
];
