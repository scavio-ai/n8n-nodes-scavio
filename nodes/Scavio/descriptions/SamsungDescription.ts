import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[]) => ({
	show: { resource: ['samsung'], operation },
});

// Samsung US Store, Samsung's own US online store (phones, tablets, watches, TVs, monitors, appliances, storage),
// www.samsung.com/us, USD only. 1 operation, Get Product, 1 credit; credits_used is the truth. No keyword search and no
// category listings. One backend time constant, TIME "Usually 2 to 10 s; allow 45 s.", so the request timeout is 45 s.
// Get Product takes a Product URL (a buy page, a -sku- model page, or the path after /us/) and an optional Model Code
// from an earlier answer's variants. country is us only, so it is left out. The backend checks these (refused inputs:
// 400, not charged). An unknown product, or a model code the page does not list, is a charged 404.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 45000, body: {} },
});

const TEXT = '={{ String($value).trim() || undefined }}';

export const samsungOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['samsung'] } },
		options: [
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a samsung product',
				description: 'One Samsung US Store product by its link',
				routing: request('/api/v1/samsung/product'),
			},
		],
		default: 'product',
	},
];

export const samsungFields: INodeProperties[] = [
	{
		displayName: 'Product URL',
		name: 'samsungProductUrl',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'https://www.samsung.com/us/smartphones/galaxy-s26-ultra/buy/',
		displayOptions: show(['product']),
		description:
			'A Samsung US product link: a buy page (e.g. https://www.samsung.com/us/smartphones/galaxy-s26-ultra/buy/) or a model page (e.g. https://www.samsung.com/us/tvs/qled-tv/65-inch-neo-qled-4k-qn90h-sku-qn65qn90hafxza/), or its path after /us/ (e.g. smartphones/galaxy-s26-ultra/buy). Each model in an earlier answer gives its own link.',
		routing: { request: { body: { url: TEXT } } },
	},
	{
		displayName: 'Model Code',
		name: 'samsungModelCode',
		type: 'string',
		default: '',
		placeholder: 'SM-S948ULBAATT',
		displayOptions: show(['product']),
		description:
			"Optional: one of the models the page lists, as a model's code from an earlier answer gives it (e.g. another colour, storage or carrier). Empty: the model the link names.",
		routing: { request: { body: { model_code: TEXT } } },
	},
];
