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
					'Articles from the recommended feed of Juejin, a Chinese developer community, up to 18 at a time: title, excerpt, author, tags, cover, and view, like, comment and bookmark counts. The feed changes over time; there is no second page. 10 credits; nothing found and failed calls are free.',
				routing: request('/api/v1/juejin/recommended'),
			},
		],
		default: 'recommended',
	},
];

export const juejinFields: INodeProperties[] = [];
