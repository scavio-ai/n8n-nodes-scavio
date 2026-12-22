import type { INodeProperties } from 'n8n-workflow';
import { BY_ID } from './SocialShared';

// Threads on /api/v2/.
// Operation and parameter names never change: saved workflows depend on them. See SocialShared.ts for the
// parameters that only older workflows use.

// A live read can take up to 90 seconds. body: {} so operations with only optional inputs still post JSON.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 100000, body: {} },
});

export const threadsOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['threads'],
			},
		},
		options: [
			{
				name: 'Get Post',
				value: 'post',
				action: 'Get a threads post',
				description: 'A single post by ID or threads.net link. 2 credits. Nothing found is free.',
				routing: request('/api/v2/threads/post'),
			},
			{
				name: 'Get Post Comments',
				value: 'postComments',
				action: 'Get threads post comments',
				description:
					'Replies to a post, including replies to replies, 10 per page. 2 credits. Nothing found is free.',
				routing: request('/api/v2/threads/post/comments'),
			},
			{
				name: 'Get Profile',
				value: 'profile',
				action: 'Get a threads profile',
				description: 'Profile details for a Threads user. 4 credits. Nothing found is free.',
				routing: request(
					'={{ (!$parameter.username && !!$parameter.user_id) ? "/api/v1/threads/profile" : "/api/v2/threads/profile" }}',
				),
			},
			{
				name: 'Get User Posts',
				value: 'userPosts',
				action: 'Get threads user posts',
				description: "A user's Threads posts, 10 per page. 4 credits. Nothing found is free.",
				routing: request(
					'={{ (!$parameter.username && !!$parameter.user_id) ? "/api/v1/threads/user/posts" : "/api/v2/threads/user/posts" }}',
				),
			},
			{
				name: 'Get User Replies',
				value: 'userReplies',
				action: 'Get threads user replies',
				description:
					"A user's replies, each after the post it answers. 4 credits. Nothing found is free.",
				routing: request(
					'={{ (!$parameter.username && !!$parameter.user_id) ? "/api/v1/threads/user/replies" : "/api/v2/threads/user/replies" }}',
				),
			},
			{
				name: 'Search Users',
				value: 'searchUsers',
				action: 'Search threads users',
				description: 'Search Threads profiles by name or handle. 2 credits. Nothing found is free.',
				routing: request('/api/v2/threads/search/users'),
			},
		],
		default: 'profile',
	},
];

export const threadsFields: INodeProperties[] = [
	{
		displayName: 'Lookup By',
		name: 'postLookup',
		type: 'options',
		default: 'url',
		displayOptions: {
			show: {
				resource: ['threads'],
				operation: ['post'],
			},
		},
		noDataExpression: true,
		options: [
			{
				name: 'Post ID',
				value: 'post_id',
			},
			{
				name: 'Post URL',
				value: 'url',
			},
		],
		description: 'Whether to identify the post by its ID or by its full threads.net URL',
	},
	{
		displayName: 'Post URL',
		name: 'url',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['threads'],
				operation: ['post'],
				postLookup: ['url'],
			},
		},
		placeholder: 'https://www.threads.net/@zuck/post/C1a2b3c4d5e',
		description: 'Full threads.net post URL',
		routing: {
			request: {
				body: {
					url: '={{ $value }}',
				},
			},
		},
	},
	{
		displayName: 'Post ID',
		name: 'post_id',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['threads'],
				operation: ['post'],
				postLookup: ['post_id'],
			},
		},
		placeholder: '3141592653589793238',
		description: 'Numeric post ID, or the shortcode from the post link',
		routing: {
			request: {
				body: {
					post_id: '={{ $value }}',
				},
			},
		},
	},
	{
		displayName: 'Post ID',
		name: 'post_id',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['threads'],
				operation: ['postComments'],
			},
		},
		placeholder: '3141592653589793238',
		description: 'Numeric post ID, or the shortcode from the post link',
		routing: {
			request: {
				body: {
					post_id: '={{ $value }}',
				},
			},
		},
	},
	{
		displayName: 'Username',
		name: 'username',
		type: 'string',
		default: '',
		displayOptions: {
			show: {
				resource: ['threads'],
				operation: ['profile', 'userPosts', 'userReplies'],
			},
		},
		placeholder: 'natgeo',
		description: 'A Threads handle, with or without the @',
		routing: {
			request: {
				body: {
					username: '={{ String($value).trim() || undefined }}',
				},
			},
		},
	},
	{
		displayName: 'User ID (Previous Version)',
		name: 'user_id',
		type: 'string',
		default: '',
		displayOptions: {
			show: {
				resource: ['threads'],
				operation: ['profile', 'userPosts', 'userReplies'],
			},
		},
		description: BY_ID,
		routing: {
			request: {
				body: {
					user_id: '={{ $parameter.username ? undefined : String($value).trim() || undefined }}',
				},
			},
		},
	},
	{
		displayName: 'Query',
		name: 'query',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['threads'],
				operation: ['searchUsers'],
			},
		},
		placeholder: 'travel photographer',
		description: 'Name or handle; the first 50 characters are used',
		routing: {
			request: {
				body: {
					query: '={{ $value }}',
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
				resource: ['threads'],
				operation: ['postComments', 'userPosts', 'userReplies'],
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
