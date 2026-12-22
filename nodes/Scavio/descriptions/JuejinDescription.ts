import type { INodeProperties } from 'n8n-workflow';

// Juejin, 1 operation. Texts mirror the API's own request schemas.

// A live read can take up to 90 seconds. body: {} so operations with only optional inputs still post JSON.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 100000, body: {} },
});

export const juejinOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['juejin'],
			},
		},
		options: [
			{
				name: 'Get Recommended',
				value: 'recommended',
				action: 'Get juejin recommended',
				description:
					'Articles from the recommended feed of Juejin, a Chinese developer community, up to 18 a page: title, excerpt, author, tags, cover, and view, like, comment and bookmark counts. Later pages repeat some articles, so remove duplicates by ID; the feed usually ends after three or four pages. 10 credits; nothing found and failed calls are free.',
				routing: request('/api/v1/juejin/recommended'),
			},
		],
		default: 'recommended',
	},
];

export const juejinFields: INodeProperties[] = [
	{
		displayName: 'Additional Options',
		name: 'additionalOptions',
		type: 'collection',
		default: {},
		displayOptions: {
			show: {
				resource: ['juejin'],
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
					'Next_cursor from the previous response, sent with the same parameters within 24 hours',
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
