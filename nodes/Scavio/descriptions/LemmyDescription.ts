import type { INodeProperties } from 'n8n-workflow';

// Lemmy, 4 operations. Texts mirror the API's own request schemas.

// A live read can take up to 90 seconds. body: {} so operations with only optional inputs still post JSON.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 100000, body: {} },
});

export const lemmyOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['lemmy'],
			},
		},
		options: [
			{
				name: 'Get Community Comments',
				value: 'communityComments',
				action: 'Get lemmy community comments',
				description:
					'Comments on the posts of one community, 10 a page. Each comment carries its votes, its depth and the post it belongs to. sort orders the posts the comments are taken from. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/lemmy/community/comments'),
			},
			{
				name: 'Get Community Posts',
				value: 'communityPosts',
				action: 'Get lemmy community posts',
				description:
					'Posts of one community, 20 a page, with score, votes and comment count. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/lemmy/community/posts'),
			},
			{
				name: 'Get Feed',
				value: 'feed',
				action: 'Get lemmy feed',
				description:
					'Posts from all communities a Lemmy server knows, 20 a page. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/lemmy/feed'),
			},
			{
				name: 'Search',
				value: 'search',
				action: 'Search lemmy',
				description:
					'Posts that match a keyword, as seen from one Lemmy server, 20 a page, with score, votes and comment count. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/lemmy/search'),
			},
		],
		default: 'search',
	},
];

export const lemmyFields: INodeProperties[] = [
	{
		displayName: 'Community',
		name: 'community',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['lemmy'],
				operation: ['communityComments', 'communityPosts'],
			},
		},
		placeholder: 'technology',
		description:
			'Community name, name@server for a community of another server, or a community link',
		routing: {
			request: {
				body: {
					community: '={{ String($value).trim() || undefined }}',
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
				resource: ['lemmy'],
				operation: ['search'],
			},
		},
		placeholder: 'linux',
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
				resource: ['lemmy'],
				operation: ['communityComments'],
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
				displayName: 'Instance',
				name: 'instance',
				type: 'string',
				default: '',
				placeholder: 'lemmy.world',
				description: 'Lemmy server to read from. Default lemmy.world.',
				routing: {
					request: {
						body: {
							instance: '={{ String($value).trim() || undefined }}',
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
						name: 'Most Comments',
						value: 'most_comments',
					},
					{
						name: 'New',
						value: 'new',
					},
					{
						name: 'New Comments',
						value: 'new_comments',
					},
					{
						name: 'Top',
						value: 'top',
					},
				],
				description: 'Order of the posts. Default most_comments.',
				routing: {
					request: {
						body: {
							sort: '={{ $value }}',
						},
					},
				},
			},
			{
				displayName: 'Time Range',
				name: 'time_range',
				type: 'options',
				default: 'hour',
				options: [
					{
						name: '12 Hours',
						value: '12_hours',
					},
					{
						name: '3 Months',
						value: '3_months',
					},
					{
						name: '6 Hours',
						value: '6_hours',
					},
					{
						name: '6 Months',
						value: '6_months',
					},
					{
						name: '9 Months',
						value: '9_months',
					},
					{
						name: 'All',
						value: 'all',
					},
					{
						name: 'Day',
						value: 'day',
					},
					{
						name: 'Hour',
						value: 'hour',
					},
					{
						name: 'Month',
						value: 'month',
					},
					{
						name: 'Week',
						value: 'week',
					},
					{
						name: 'Year',
						value: 'year',
					},
				],
				description: 'Period for sort top. Default week.',
				routing: {
					request: {
						body: {
							time_range: '={{ $value }}',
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
				resource: ['lemmy'],
				operation: ['communityPosts', 'search'],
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
				displayName: 'Instance',
				name: 'instance',
				type: 'string',
				default: '',
				placeholder: 'lemmy.world',
				description: 'Lemmy server to read from. Default lemmy.world.',
				routing: {
					request: {
						body: {
							instance: '={{ String($value).trim() || undefined }}',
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
						name: 'Most Comments',
						value: 'most_comments',
					},
					{
						name: 'New',
						value: 'new',
					},
					{
						name: 'New Comments',
						value: 'new_comments',
					},
					{
						name: 'Top',
						value: 'top',
					},
				],
				description: 'Order of the posts. Default hot.',
				routing: {
					request: {
						body: {
							sort: '={{ $value }}',
						},
					},
				},
			},
			{
				displayName: 'Time Range',
				name: 'time_range',
				type: 'options',
				default: 'hour',
				options: [
					{
						name: '12 Hours',
						value: '12_hours',
					},
					{
						name: '3 Months',
						value: '3_months',
					},
					{
						name: '6 Hours',
						value: '6_hours',
					},
					{
						name: '6 Months',
						value: '6_months',
					},
					{
						name: '9 Months',
						value: '9_months',
					},
					{
						name: 'All',
						value: 'all',
					},
					{
						name: 'Day',
						value: 'day',
					},
					{
						name: 'Hour',
						value: 'hour',
					},
					{
						name: 'Month',
						value: 'month',
					},
					{
						name: 'Week',
						value: 'week',
					},
					{
						name: 'Year',
						value: 'year',
					},
				],
				description: 'Period for sort top. Default week.',
				routing: {
					request: {
						body: {
							time_range: '={{ $value }}',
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
				resource: ['lemmy'],
				operation: ['feed'],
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
				displayName: 'Instance',
				name: 'instance',
				type: 'string',
				default: '',
				placeholder: 'lemmy.world',
				description: 'Lemmy server to read from. Default lemmy.world.',
				routing: {
					request: {
						body: {
							instance: '={{ String($value).trim() || undefined }}',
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
						name: 'Most Comments',
						value: 'most_comments',
					},
					{
						name: 'New',
						value: 'new',
					},
					{
						name: 'New Comments',
						value: 'new_comments',
					},
					{
						name: 'Top',
						value: 'top',
					},
				],
				description: 'Order of the posts. Default active.',
				routing: {
					request: {
						body: {
							sort: '={{ $value }}',
						},
					},
				},
			},
			{
				displayName: 'Time Range',
				name: 'time_range',
				type: 'options',
				default: 'hour',
				options: [
					{
						name: '12 Hours',
						value: '12_hours',
					},
					{
						name: '3 Months',
						value: '3_months',
					},
					{
						name: '6 Hours',
						value: '6_hours',
					},
					{
						name: '6 Months',
						value: '6_months',
					},
					{
						name: '9 Months',
						value: '9_months',
					},
					{
						name: 'All',
						value: 'all',
					},
					{
						name: 'Day',
						value: 'day',
					},
					{
						name: 'Hour',
						value: 'hour',
					},
					{
						name: 'Month',
						value: 'month',
					},
					{
						name: 'Week',
						value: 'week',
					},
					{
						name: 'Year',
						value: 'year',
					},
				],
				description: 'Period for sort top. Default week.',
				routing: {
					request: {
						body: {
							time_range: '={{ $value }}',
						},
					},
				},
			},
		],
	},
];
