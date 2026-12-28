import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['lg'], operation, ...extra },
});

// LG (www.lg.com/us, LG's own US shop: TVs, monitors, laptops, home appliances, audio): the US shop only, USD, so no
// Country field. 3 operations, 1 credit each; credits_used is the truth. No keyword search: browse with Get Categories
// and Get Category. Usually 2 to 11 s; allow 60 s (the backend's own text), so the request timeout is 60 s. Get Product
// takes a Product Path (two parts, e.g. tvs/lg-oled48c6pua-oled-4k-tv; never a bare SKU) or a Product URL, Get Category a
// Category Path (one part, e.g. monitors) or a Category URL, never both; a URL must be on www.lg.com under /us/ and its
// query is not applied. A listing gives its first 48 items with no page, sort or filter. The backend checks these
// (refused inputs: 400, not charged). A page LG does not have is a charged 404.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 60000, body: {} },
});

const TEXT = '={{ String($value).trim() || undefined }}';

export const lgOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['lg'] } },
		options: [
			{
				name: 'Get Categories',
				value: 'categories',
				action: 'Get the lg product menu',
				description: "LG's main product menu",
				routing: request('/api/v1/lg/categories'),
			},
			{
				name: 'Get Category',
				value: 'category',
				action: 'Get an lg category',
				description: 'One LG product listing by its path or link',
				routing: request('/api/v1/lg/category'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get an lg product',
				description: 'One LG product by its path or link',
				routing: request('/api/v1/lg/product'),
			},
		],
		default: 'category',
	},
];

export const lgFields: INodeProperties[] = [
	// -- Get Product --
	{
		displayName: 'Product Path',
		name: 'lgProductPath',
		type: 'string',
		default: '',
		placeholder: 'tvs/lg-oled48c6pua-oled-4k-tv',
		displayOptions: show(['product']),
		description:
			'The part of a product link after /us/, two parts, as Get Category gives it (an item path) or an option path of an earlier answer, given instead of a URL',
		routing: { request: { body: { path: TEXT } } },
	},
	{
		displayName: 'Product URL',
		name: 'lgProductUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.lg.com/us/monitors/lg-39gx950b-b-gaming-monitor',
		displayOptions: show(['product']),
		description: "Or one product link of LG's US shop",
		routing: { request: { body: { url: TEXT } } },
	},

	// -- Get Category --
	{
		displayName: 'Category Path',
		name: 'lgCategoryPath',
		type: 'string',
		default: '',
		placeholder: 'monitors',
		displayOptions: show(['category']),
		description:
			'A listing path, one part, as Get Categories gives it (or a sub-listing path of an earlier answer), e.g. monitors, laptops, refrigerators, washers or oled-tvs, given instead of a URL',
		routing: { request: { body: { path: TEXT } } },
	},
	{
		displayName: 'Category URL',
		name: 'lgCategoryUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.lg.com/us/refrigerators',
		displayOptions: show(['category']),
		description: "Or one listing link of LG's US shop; its query (filters, sorts) is not applied",
		routing: { request: { body: { url: TEXT } } },
	},
];
