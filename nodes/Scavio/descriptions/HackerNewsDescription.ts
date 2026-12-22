import type { INodeProperties } from 'n8n-workflow';

// Hacker News, 6 operations. Texts mirror the API's own request schemas.

// A live read can take up to 90 seconds. body: {} so operations with only optional inputs still post JSON.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 100000, body: {} },
});

export const hackernewsOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['hackernews'],
			},
		},
		options: [
			{
				name: 'Get Ask',
				value: 'ask',
				action: 'Get hacker news ask',
				description:
					'Ask HN posts, newest first, 20 a page, with the text of the question. 3 credits; nothing found and failed calls are free.',
				routing: request('/api/v1/hackernews/ask'),
			},
			{
				name: 'Get Front Page',
				value: 'frontPage',
				action: 'Get hacker news front page',
				description:
					'The stories on the Hacker News front page now, up to 30, in the order of the page. 4 credits; nothing found and failed calls are free.',
				routing: request('/api/v1/hackernews/front-page'),
			},
			{
				name: 'Get Post Comments',
				value: 'postComments',
				action: 'Get hacker news post comments',
				description:
					'The comments of a story in thread order, 100 a page. Each comment carries its depth and the item it answers. A story without comments answers an empty list. 10 credits; nothing found and failed calls are free.',
				routing: request('/api/v1/hackernews/post/comments'),
			},
			{
				name: 'Get Profile',
				value: 'profile',
				action: 'Get hacker news profile',
				description:
					'A Hacker News user: karma and the text of the profile. Usernames are case-sensitive. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/hackernews/profile'),
			},
			{
				name: 'Get Show',
				value: 'show',
				action: 'Get hacker news show',
				description:
					'Show HN posts, newest first, 20 a page, with the link that was submitted. 3 credits; nothing found and failed calls are free.',
				routing: request('/api/v1/hackernews/show'),
			},
			{
				name: 'Search',
				value: 'search',
				action: 'Search hacker news',
				description:
					'Stories that match a keyword, 20 a page, by relevance or newest first, with points and comment count. Up to 50 pages. 3 credits; nothing found and failed calls are free.',
				routing: request('/api/v1/hackernews/search'),
			},
		],
		default: 'search',
	},
];

export const hackernewsFields: INodeProperties[] = [
	{
		displayName: 'URL',
		name: 'url',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['hackernews'],
				operation: ['postComments'],
			},
		},
		placeholder: 'https://news.ycombinator.com/item?ID=8863',
		description: 'Link of the story, or its number',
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
				resource: ['hackernews'],
				operation: ['profile'],
			},
		},
		placeholder: 'pg',
		description: 'Username, or a profile link',
		routing: {
			request: {
				body: {
					username: '={{ String($value).trim() || undefined }}',
				},
			},
		},
	},
	{
		displayName: 'Keyword',
		name: 'keyword',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['hackernews'],
				operation: ['search'],
			},
		},
		placeholder: 'postgres',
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
				resource: ['hackernews'],
				operation: ['ask', 'postComments', 'show'],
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
	{
		displayName: 'Additional Options',
		name: 'additionalOptions',
		type: 'collection',
		default: {},
		displayOptions: {
			show: {
				resource: ['hackernews'],
				operation: ['search'],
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
				displayName: 'Sort',
				name: 'sort',
				type: 'options',
				default: 'relevance',
				options: [
					{
						name: 'Latest',
						value: 'latest',
					},
					{
						name: 'Relevance',
						value: 'relevance',
					},
				],
				description: 'Default relevance',
				routing: {
					request: {
						body: {
							sort: '={{ $value }}',
						},
					},
				},
			},
		],
	},
];
