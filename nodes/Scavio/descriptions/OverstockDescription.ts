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

const SITE =
	'Overstock (overstock.com), the online furniture, rugs and home store. Scavio is not affiliated with Overstock.';
const CREDITS =
	'Costs 1 credit. Failed calls and refused inputs are not charged; a not-found is charged.';
const MARKET = 'One market: the United States, prices in USD.';
const PRICES =
	'Prices are as shown on Overstock: the price and, where the page prints one, the struck-through reference price with its type (e.g. MSRP) and the saving and percent exactly as printed. Savings are never computed.';
const TIME = 'Usually 3 to 12 seconds; allow up to 60 seconds.';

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
				description: `The first page of one Overstock category (rugs, lighting, sofas, outdoor furniture) by link or path: up to 69 items in the site's Best Selling order. Returns the store, country, currency, site, category name, link, page, items per page, the page count the site states, the order, count, the items (product ID, item ID, name, link (null on a tile without one), price as shown, rating, review count, image) and notes. Only the first page of a category is returned: later pages, sorting and keyword search are not offered. Send an item's link to Get Product for the reference price, options and specifications. A link without an item list is a charged not-found. ${MARKET} ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/overstock/category'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get an overstock product',
				description: `One Overstock item by link. Returns the store, country, currency, site, product ID, name, link, brand, SKU, the price as shown, the reference price (price, type such as MSRP, saving and percent as printed), the sale flag, availability (InStock, OutOfStock), whether it is in stock, rating and review count (null and 0 on an item not yet reviewed), every option (size, colour, set) with its own price, reference price, sale flag, status, units available and low-stock flag as the site gives them, the specifications, the category path with links, the images and notes. Review texts are not returned. An unknown item is a charged not-found. ${MARKET} ${PRICES} ${TIME} ${SITE} ${CREDITS}`,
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
