import type { INodeProperties } from 'n8n-workflow';

// Discourse, 3 operations. Texts mirror the API's own request schemas.

// A live read can take up to 90 seconds. body: {} so operations with only optional inputs still post JSON.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 100000, body: {} },
});

export const discourseOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['discourse'],
			},
		},
		options: [
			{
				name: 'Get Latest',
				value: 'latest',
				action: 'Get discourse latest',
				description:
					'Topics with the latest activity on a supported Discourse forum',
				routing: request('/api/v1/discourse/latest'),
			},
			{
				name: 'Get Topic',
				value: 'topic',
				action: 'Get discourse topic',
				description:
					'A topic with its view, reply and like counts and its first posts in full text',
				routing: request('/api/v1/discourse/topic'),
			},
			{
				name: 'Search',
				value: 'search',
				action: 'Search discourse',
				description:
					'Posts and replies that match a keyword on one supported forum',
				routing: request('/api/v1/discourse/search'),
			},
		],
		default: 'search',
	},
];

export const discourseFields: INodeProperties[] = [
	{
		displayName: 'Keyword',
		name: 'keyword',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['discourse'],
				operation: ['search'],
			},
		},
		placeholder: 'qwen',
		routing: {
			request: {
				body: {
					keyword: '={{ String($value).trim() || undefined }}',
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
				resource: ['discourse'],
				operation: ['topic'],
			},
		},
		placeholder: 'https://discuss.huggingface.co/t/some-topic/193250',
		description: "Topic link, or the topic's number together with forum",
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
				resource: ['discourse'],
				operation: ['latest', 'search'],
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
			{
				displayName: 'Forum',
				name: 'forum',
				type: 'options',
				default: 'huggingface',
				options: [
					{
						name: 'Cursor',
						value: 'cursor',
					},
					{
						name: 'Huggingface',
						value: 'huggingface',
					},
					{
						name: 'Openai',
						value: 'openai',
					},
					{
						name: 'Pytorch',
						value: 'pytorch',
					},
				],
				description: 'Forum: huggingface (default), pytorch, openai or cursor',
				routing: {
					request: {
						body: {
							forum: '={{ $value }}',
						},
					},
				},
			},
		],
	},
	{
		displayName: 'Additional Options',
		name: 'additionalOptions',
		type: 'collection',
		default: {},
		displayOptions: {
			show: {
				resource: ['discourse'],
				operation: ['topic'],
			},
		},
		placeholder: 'Add Option',
		options: [
			{
				displayName: 'Forum',
				name: 'forum',
				type: 'options',
				default: 'huggingface',
				options: [
					{
						name: 'Cursor',
						value: 'cursor',
					},
					{
						name: 'Huggingface',
						value: 'huggingface',
					},
					{
						name: 'Openai',
						value: 'openai',
					},
					{
						name: 'Pytorch',
						value: 'pytorch',
					},
				],
				description: 'Forum: huggingface (default), pytorch, openai or cursor',
				routing: {
					request: {
						body: {
							forum: '={{ $value }}',
						},
					},
				},
			},
		],
	},
];
