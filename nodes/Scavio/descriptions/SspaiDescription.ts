import type { INodeProperties } from 'n8n-workflow';

// SSPAI, 1 operation. Texts mirror the API's own request schemas.

// A live read can take up to 90 seconds. body: {} so operations with only optional inputs still post JSON.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 100000, body: {} },
});

export const sspaiOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['sspai'],
			},
		},
		options: [
			{
				name: 'Get Recommended',
				value: 'recommended',
				action: 'Get sspai recommended',
				description:
					'Articles recommended on the front page of SSPAI, a Chinese site about apps, devices and productivity, about 10 a page: title, excerpt, author, cover, like and comment counts, and whether the article is free to read. 6 credits; nothing found and failed calls are free.',
				routing: request('/api/v1/sspai/recommended'),
			},
		],
		default: 'recommended',
	},
];

export const sspaiFields: INodeProperties[] = [
	{
		displayName: 'Additional Options',
		name: 'additionalOptions',
		type: 'collection',
		default: {},
		displayOptions: {
			show: {
				resource: ['sspai'],
				operation: ['recommended'],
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
