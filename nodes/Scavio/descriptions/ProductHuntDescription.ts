import type { INodeProperties } from 'n8n-workflow';

// Product Hunt, 4 operations. Texts mirror the API's own request schemas.

// A live read can take up to 90 seconds. body: {} so operations with only optional inputs still post JSON.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 100000, body: {} },
});

export const producthuntOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['producthunt'],
			},
		},
		options: [
			{
				name: 'Get Launch',
				value: 'launch',
				action: 'Get product hunt launch',
				description:
					"One Product Hunt launch by its number: name, tagline, current vote count, whether it was featured, and its rank of the day when it placed. A site's Product Hunt badge carries the number as post_id. 1 credit; nothing found and failed calls are free.",
				routing: request('/api/v1/producthunt/launch'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get product hunt product',
				description:
					'A Product Hunt product: name, tagline, description, website, topics, rating, review and follower counts, and its latest launch. 2 credits; nothing found and failed calls are free.',
				routing: request('/api/v1/producthunt/product'),
			},
			{
				name: 'Get Product Reviews',
				value: 'productReviews',
				action: 'Get product hunt product reviews',
				description:
					'Up to 20 reviews of a product as shown on its page: star ratings out of 5, what the reviewer likes and dislikes, tagged pros and cons, votes and author. Not every review of a much-reviewed product is included. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/producthunt/product/reviews'),
			},
			{
				name: 'Get Trending',
				value: 'trending',
				action: 'Get product hunt trending',
				description:
					"Products launching on Product Hunt today, 20 a page, in the site's order: name, tagline and link. Votes are not included. 1 credit; nothing found and failed calls are free.",
				routing: request('/api/v1/producthunt/trending'),
			},
		],
		default: 'launch',
	},
];

export const producthuntFields: INodeProperties[] = [
	{
		displayName: 'Launch ID',
		name: 'launch_id',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['producthunt'],
				operation: ['launch'],
			},
		},
		placeholder: '106091',
		description: 'Launch number, or a badge link that carries post_id',
		routing: {
			request: {
				body: {
					launch_id: '={{ String($value).trim() || undefined }}',
				},
			},
		},
	},
	{
		displayName: 'URL',
		name: 'url',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['producthunt'],
				operation: ['product', 'productReviews'],
			},
		},
		placeholder: 'https://www.producthunt.com/products/notion',
		description: 'Product link, or its short name (notion)',
		routing: {
			request: {
				body: {
					url: '={{ String($value).trim() || undefined }}',
				},
			},
		},
	},
	{
		displayName: 'Additional Options',
		name: 'additionalOptions',
		type: 'collection',
		default: {},
		displayOptions: {
			show: {
				resource: ['producthunt'],
				operation: ['trending'],
			},
		},
		placeholder: 'Add Option',
		options: [
			{
				displayName: 'Cursor',
				name: 'cursor',
				type: 'string',
				default: '',
				description:
					'The next_cursor from the previous response, sent with the same parameters within 24 hours',
				routing: {
					request: {
						body: {
							cursor: '={{ ["", "0"].includes(String($value).trim()) ? undefined : $value }}',
						},
					},
				},
			},
		],
	},
];
