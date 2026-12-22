import type { INodeProperties } from 'n8n-workflow';

// V2EX, 4 operations. Texts mirror the API's own request schemas.

// A live read can take up to 90 seconds. body: {} so operations with only optional inputs still post JSON.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 100000, body: {} },
});

export const v2exOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['v2ex'],
			},
		},
		options: [
			{
				name: 'Get Node Posts',
				value: 'nodePosts',
				action: 'Get v2ex node posts',
				description:
					'The newest topics in one V2EX node (its name for a board), about 10 in one answer, with the full text, author and reply count. 6 credits; nothing found and failed calls are free.',
				routing: request('/api/v1/v2ex/node/posts'),
			},
			{
				name: 'Get Post',
				value: 'post',
				action: 'Get v2ex post',
				description:
					'One V2EX topic: title, full text, node, author, reply count, and when it was posted and last edited. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/v2ex/post'),
			},
			{
				name: 'Get Profile',
				value: 'profile',
				action: 'Get v2ex profile',
				description:
					'A V2EX member: member number, avatar and join date. The bio, website, GitHub, Twitter and location are filled only when the member gave them. 4 credits; nothing found and failed calls are free.',
				routing: request('/api/v1/v2ex/profile'),
			},
			{
				name: 'Get Trending',
				value: 'trending',
				action: 'Get v2ex trending',
				description:
					"Today's hot topics on V2EX, about 10 in one answer, with the full text, node, author and reply count. 5 credits; nothing found and failed calls are free.",
				routing: request('/api/v1/v2ex/trending'),
			},
		],
		default: 'nodePosts',
	},
];

export const v2exFields: INodeProperties[] = [
	{
		displayName: 'Node',
		name: 'node',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['v2ex'],
				operation: ['nodePosts'],
			},
		},
		placeholder: 'python',
		description: 'Node slug as in v2ex.com/go/python, e.g. python, jobs, create, apple',
		routing: {
			request: {
				body: {
					node: '={{ String($value).trim() || undefined }}',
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
				resource: ['v2ex'],
				operation: ['post'],
			},
		},
		placeholder: 'https://www.v2ex.com/t/1266501',
		description: 'Topic link, or its number',
		routing: {
			request: {
				body: {
					url: '={{ String($value).trim() || undefined }}',
				},
			},
		},
	},
	{
		displayName: 'Username',
		name: 'username',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['v2ex'],
				operation: ['profile'],
			},
		},
		placeholder: 'Livid',
		description: 'V2EX username or profile link',
		routing: {
			request: {
				body: {
					username: '={{ String($value).trim() || undefined }}',
				},
			},
		},
	},
];
