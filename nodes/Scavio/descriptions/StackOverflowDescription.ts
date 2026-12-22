import type { INodeProperties } from 'n8n-workflow';

// Stack Overflow, 5 operations. Texts mirror the API's own request schemas.

// A live read can take up to 90 seconds. body: {} so operations with only optional inputs still post JSON.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 100000, body: {} },
});

export const stackoverflowOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['stackoverflow'],
			},
		},
		options: [
			{
				name: 'Get Post',
				value: 'post',
				action: 'Get stack overflow post',
				description:
					'One question with its full text, score, views, tags and the ID of the accepted answer. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/stackoverflow/post'),
			},
			{
				name: 'Get Post Answers',
				value: 'postAnswers',
				action: 'Get stack overflow post answers',
				description:
					'The answers to a question with their full text, 20 a page, highest score first unless sort says otherwise. 9 credits; nothing found and failed calls are free.',
				routing: request('/api/v1/stackoverflow/post/answers'),
			},
			{
				name: 'Get Profile',
				value: 'profile',
				action: 'Get stack overflow profile',
				description:
					'A user: reputation, gold, silver and bronze badges, location, website and when the account was created. 4 credits; nothing found and failed calls are free.',
				routing: request('/api/v1/stackoverflow/profile'),
			},
			{
				name: 'Get Trending',
				value: 'trending',
				action: 'Get stack overflow trending',
				description:
					'Questions that are hot now, or the top voted, newest, recently active, or hot this week or month, 20 a page. Can be limited to tags. 3 credits; nothing found and failed calls are free.',
				routing: request('/api/v1/stackoverflow/trending'),
			},
			{
				name: 'Search',
				value: 'search',
				action: 'Search stack overflow',
				description:
					'Questions that match a keyword, 20 a page, with score, answer count, views and tags. Works on the other Stack Exchange sites too. The full question text is in the post endpoint. 3 credits; nothing found and failed calls are free.',
				routing: request('/api/v1/stackoverflow/search'),
			},
		],
		default: 'search',
	},
];

export const stackoverflowFields: INodeProperties[] = [
	{
		displayName: 'URL',
		name: 'url',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['stackoverflow'],
				operation: ['post', 'postAnswers'],
			},
		},
		placeholder: 'https://stackoverflow.com/questions/11227809',
		description: "Question link, or the question's number together with site",
		routing: {
			request: {
				body: {
					url: '={{ String($value).trim() || undefined }}',
				},
			},
		},
	},
	{
		displayName: 'User ID',
		name: 'user_id',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['stackoverflow'],
				operation: ['profile'],
			},
		},
		placeholder: '22656',
		description: 'User number, or a profile link',
		routing: {
			request: {
				body: {
					user_id: '={{ String($value).trim() || undefined }}',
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
				resource: ['stackoverflow'],
				operation: ['search'],
			},
		},
		placeholder: 'python asyncio',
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
				resource: ['stackoverflow'],
				operation: ['post', 'profile'],
			},
		},
		placeholder: 'Add Option',
		options: [
			{
				displayName: 'Site',
				name: 'site',
				type: 'string',
				default: '',
				placeholder: 'stackoverflow',
				description:
					'Stack Exchange site: stackoverflow (default), serverfault, superuser, askubuntu, math,',
				routing: {
					request: {
						body: {
							site: '={{ String($value).trim() || undefined }}',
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
				resource: ['stackoverflow'],
				operation: ['postAnswers'],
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
				displayName: 'Site',
				name: 'site',
				type: 'string',
				default: '',
				placeholder: 'stackoverflow',
				description:
					'Stack Exchange site: stackoverflow (default), serverfault, superuser, askubuntu, math,',
				routing: {
					request: {
						body: {
							site: '={{ String($value).trim() || undefined }}',
						},
					},
				},
			},
			{
				displayName: 'Sort',
				name: 'sort',
				type: 'options',
				default: 'votes',
				options: [
					{
						name: 'Active',
						value: 'active',
					},
					{
						name: 'Newest',
						value: 'newest',
					},
					{
						name: 'Votes',
						value: 'votes',
					},
				],
				description: 'Default votes',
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
	{
		displayName: 'Additional Options',
		name: 'additionalOptions',
		type: 'collection',
		default: {},
		displayOptions: {
			show: {
				resource: ['stackoverflow'],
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
				displayName: 'Site',
				name: 'site',
				type: 'string',
				default: '',
				placeholder: 'stackoverflow',
				description:
					'Stack Exchange site: stackoverflow (default), serverfault, superuser, askubuntu, math,',
				routing: {
					request: {
						body: {
							site: '={{ String($value).trim() || undefined }}',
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
						name: 'Active',
						value: 'active',
					},
					{
						name: 'Newest',
						value: 'newest',
					},
					{
						name: 'Relevance',
						value: 'relevance',
					},
					{
						name: 'Votes',
						value: 'votes',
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
			{
				displayName: 'Tag',
				name: 'tag',
				type: 'string',
				default: '',
				placeholder: 'python',
				description:
					'Only questions with this tag. Several, up to 5, separated by semicolons: python;asyncio.',
				routing: {
					request: {
						body: {
							tag: '={{ String($value).trim() || undefined }}',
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
				resource: ['stackoverflow'],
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
			{
				displayName: 'Site',
				name: 'site',
				type: 'string',
				default: '',
				placeholder: 'stackoverflow',
				description:
					'Stack Exchange site: stackoverflow (default), serverfault, superuser, askubuntu, math,',
				routing: {
					request: {
						body: {
							site: '={{ String($value).trim() || undefined }}',
						},
					},
				},
			},
			{
				displayName: 'Sort',
				name: 'sort',
				type: 'options',
				default: 'hot',
				options: [
					{
						name: 'Active',
						value: 'active',
					},
					{
						name: 'Hot',
						value: 'hot',
					},
					{
						name: 'Month',
						value: 'month',
					},
					{
						name: 'Newest',
						value: 'newest',
					},
					{
						name: 'Votes',
						value: 'votes',
					},
					{
						name: 'Week',
						value: 'week',
					},
				],
				description: 'Default hot. week and month are the hot questions of that period.',
				routing: {
					request: {
						body: {
							sort: '={{ $value }}',
						},
					},
				},
			},
			{
				displayName: 'Tag',
				name: 'tag',
				type: 'string',
				default: '',
				placeholder: 'python',
				description:
					'Only questions with this tag. Several, up to 5, separated by semicolons: python;asyncio.',
				routing: {
					request: {
						body: {
							tag: '={{ String($value).trim() || undefined }}',
						},
					},
				},
			},
		],
	},
];
