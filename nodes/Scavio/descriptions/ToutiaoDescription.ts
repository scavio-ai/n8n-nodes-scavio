import type { INodeProperties } from 'n8n-workflow';

// Toutiao, 7 operations. Texts mirror the API's own request schemas.

// A live read can take up to 90 seconds. body: {} so operations with only optional inputs still post JSON.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 100000, body: {} },
});

export const toutiaoOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['toutiao'],
			},
		},
		options: [
			{
				name: 'Get Article',
				value: 'article',
				action: 'Get toutiao article',
				description:
					'One Toutiao article with its full text, author, region, and read, like, comment, share and impression counts. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/toutiao/article'),
			},
			{
				name: 'Get Post Comments',
				value: 'postComments',
				action: 'Get toutiao post comments',
				description:
					'Comments on a Toutiao article or video, 20 a page, with like and reply counts, author and location. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/toutiao/post/comments'),
			},
			{
				name: 'Get Profile',
				value: 'profile',
				action: 'Get toutiao profile',
				description:
					'A Toutiao account: name, bio, avatar, verification, location, and follower, following and like counts. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/toutiao/profile'),
			},
			{
				name: 'Get Trending',
				value: 'trending',
				action: 'Get toutiao trending',
				description:
					'The Toutiao hot list now, about 50 topics in one call: title, link, rank, heat score, label and categories. A pinned topic comes first and has no rank or score. 5 credits; nothing found and failed calls are free.',
				routing: request('/api/v1/toutiao/trending'),
			},
			{
				name: 'Get User Posts',
				value: 'userPosts',
				action: 'Get toutiao user posts',
				description:
					"An account's articles, videos and short posts, newest first, 20 a page, with read, play, like, comment and share counts. 1 credit; nothing found and failed calls are free.",
				routing: request('/api/v1/toutiao/user/posts'),
			},
			{
				name: 'Get Video',
				value: 'video',
				action: 'Get toutiao video',
				description:
					'One Toutiao video: title, duration, cover, a temporary video file link, author with follower count, and play, like, comment, share, save and impression counts. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/toutiao/video'),
			},
			{
				name: 'Search User Posts',
				value: 'userSearch',
				action: 'Search toutiao user posts',
				description:
					'Posts of one account that match a keyword, 20 a page. Toutiao content is in Chinese, so Chinese keywords find the most. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/toutiao/user/search'),
			},
		],
		default: 'article',
	},
];

export const toutiaoFields: INodeProperties[] = [
	{
		displayName: 'URL',
		name: 'url',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['toutiao'],
				operation: ['article'],
			},
		},
		placeholder: 'https://www.toutiao.com/article/7722001522942362155/',
		description: 'Article link, or its number',
		routing: {
			request: {
				body: {
					url: '={{ String($value).trim() || undefined }}',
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
				resource: ['toutiao'],
				operation: ['postComments'],
			},
		},
		placeholder: 'https://www.toutiao.com/video/7688643131876589618/',
		description: 'Article or video link',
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
				resource: ['toutiao'],
				operation: ['profile', 'userPosts'],
			},
		},
		placeholder: 'https://www.toutiao.com/c/user/4377795668/',
		description: 'Profile link, account number, or the user_id of an author in another response',
		routing: {
			request: {
				body: {
					user_id: '={{ String($value).trim() || undefined }}',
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
				resource: ['toutiao'],
				operation: ['userSearch'],
			},
		},
		placeholder: 'MS4wLjABAAAAP09LrX61xFpIWrgGdBDqkp-5om9Lans_kuIZ_ipAGRE',
		description:
			"Profile link with a token (https://www.toutiao.com/c/user/token/...), or the user_id of a video's author. An account number does not work here.",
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
				resource: ['toutiao'],
				operation: ['userSearch'],
			},
		},
		placeholder: '中国',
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
				resource: ['toutiao'],
				operation: ['video'],
			},
		},
		placeholder: 'https://www.toutiao.com/video/7688643131876589618/',
		description: 'Video link, or its number',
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
				resource: ['toutiao'],
				operation: ['postComments', 'userPosts', 'userSearch'],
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
