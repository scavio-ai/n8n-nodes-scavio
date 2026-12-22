import type { INodeProperties } from 'n8n-workflow';

// Behance, 1 operation. Texts mirror the API's own request schemas.

// A live read can take up to 90 seconds. body: {} so operations with only optional inputs still post JSON.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 100000, body: {} },
});

export const behanceOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['behance'],
			},
		},
		options: [
			{
				name: 'Search Users',
				value: 'searchUsers',
				action: 'Search behance users',
				description:
					'Designers, studios and other creatives that match a keyword (a name or a field of work), 20 a page, with location, company, social links, and follower, appreciation and view counts. Finds people, not projects. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/behance/search/users'),
			},
		],
		default: 'searchUsers',
	},
];

export const behanceFields: INodeProperties[] = [
	{
		displayName: 'Keyword',
		name: 'keyword',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['behance'],
				operation: ['searchUsers'],
			},
		},
		placeholder: 'branding',
		routing: {
			request: {
				body: {
					keyword: '={{ String($value).trim() || undefined }}',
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
				resource: ['behance'],
				operation: ['searchUsers'],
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
