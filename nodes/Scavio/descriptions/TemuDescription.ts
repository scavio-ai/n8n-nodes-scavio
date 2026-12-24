import type { INodeProperties } from 'n8n-workflow';

// Temu US: 2 operations, backend routes/temu.ts. A product is read by its link or its ID, from one field.
const show = (operation: string[]) => ({ show: { resource: ['temu'], operation } });
const request = (url: string) => ({
	request: { method: 'POST' as const, url: `/api/v1/temu/${url}`, timeout: 100000, body: {} },
});

export const temuOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['temu'] } },
		options: [
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a temu product',
				description:
					'One product on the US store of Temu by link or ID: price in USD, original price, discount, brand, categories, images, videos, specifications, every variant with its own price and stock, rating, units sold as shown by Temu, and the shop. The main price is the headline price Temu shows, and a variant can cost more. Costs 8 credits. Nothing found, refused inputs and failed calls are free.',
				routing: request('product'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search temu products',
				description:
					'Search the US store of Temu: title, price in USD, original price, discount, rating, review count, units sold as shown by Temu, product and shop ID, image and link. Usually 10 to 20 products, 40 at most, with no second page and no price filter. Usually takes 17 to 75 seconds. Costs 5 credits. Nothing found, refused inputs and failed calls are free.',
				routing: request('search'),
			},
		],
		default: 'search',
	},
];

export const temuFields: INodeProperties[] = [
	{
		displayName: 'Query',
		name: 'query',
		type: 'string',
		default: '',
		required: true,
		placeholder: 'yoga mat',
		displayOptions: show(['search']),
		description: 'Search words, up to 200 characters',
		routing: { request: { body: { query: '={{ $value }}' } } },
	},
	{
		displayName: 'Sort By',
		name: 'sort_by',
		type: 'options',
		options: [
			{ name: 'Newest', value: 'newest' },
			{ name: 'Popular', value: 'popular' },
			{ name: 'Price: High to Low', value: 'price_desc' },
			{ name: 'Price: Low to High', value: 'price_asc' },
			{ name: 'Relevance', value: 'relevance' },
		],
		default: 'relevance',
		displayOptions: show(['search']),
		description: 'Order of the results',
		routing: { request: { body: { sort_by: '={{ $value }}' } } },
	},
	{
		displayName: 'Product URL or ID',
		name: 'product',
		type: 'string',
		default: '',
		required: true,
		placeholder: 'https://www.temu.com/goods.html?goods_id=601099519151014',
		displayOptions: show(['product']),
		description:
			'Link of the product on Temu, with goods_id or ending in -g-ID.html, or the product_id from a search. Short links are not read.',
		routing: {
			request: {
				body: {
					url: '={{ /^\\d+$/.test(String($value).trim()) ? undefined : String($value).trim() }}',
					product_id: '={{ /^\\d+$/.test(String($value).trim()) ? String($value).trim() : undefined }}',
				},
			},
		},
	},
];
