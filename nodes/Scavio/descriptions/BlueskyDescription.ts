import type { INodeProperties } from 'n8n-workflow';

// Bluesky, 6 operations. Texts mirror the API's own request schemas.

// A live read can take up to 90 seconds. body: {} so operations with only optional inputs still post JSON.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 100000, body: {} },
});

export const blueskyOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['bluesky'],
			},
		},
		options: [
			{
				name: 'Get Post Thread',
				value: 'postThread',
				action: 'Get bluesky post thread',
				description:
					'A post and its replies. Each reply carries its depth and the post it answers. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/bluesky/post/thread'),
			},
			{
				name: 'Get Profile',
				value: 'profile',
				action: 'Get bluesky profile',
				description:
					'A Bluesky account: name, bio, avatar, banner, follower, following and post counts, and when it joined. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/bluesky/profile'),
			},
			{
				name: 'Get User Followers',
				value: 'userFollowers',
				action: 'Get bluesky user followers',
				description:
					'Accounts that follow an account, 30 a page. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/bluesky/user/followers'),
			},
			{
				name: 'Get User Following',
				value: 'userFollowing',
				action: 'Get bluesky user following',
				description:
					'Accounts an account follows, 30 a page. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/bluesky/user/following'),
			},
			{
				name: 'Get User Posts',
				value: 'userPosts',
				action: 'Get bluesky user posts',
				description:
					"An account's posts and reposts, newest first, 20 a page, with like, repost, reply, quote and bookmark counts. 1 credit; nothing found and failed calls are free.",
				routing: request('/api/v1/bluesky/user/posts'),
			},
			{
				name: 'Search Users',
				value: 'searchUsers',
				action: 'Search bluesky users',
				description:
					'Accounts that match a keyword, 20 a page. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/bluesky/search/users'),
			},
		],
		default: 'postThread',
	},
];

export const blueskyFields: INodeProperties[] = [
	{
		displayName: 'URL',
		name: 'url',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['bluesky'],
				operation: ['postThread'],
			},
		},
		placeholder: 'https://bsky.app/profile/bsky.app/post/3n4xmoj7k2c26',
		description: 'Post link, or the ID (at://...) of a post from user/posts',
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
				resource: ['bluesky'],
				operation: ['profile', 'userFollowers', 'userFollowing', 'userPosts'],
			},
		},
		placeholder: 'bsky.app',
		description: 'Full Bluesky handle, with or without @, or a profile link',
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
				resource: ['bluesky'],
				operation: ['searchUsers'],
			},
		},
		placeholder: 'nasa',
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
				resource: ['bluesky'],
				operation: ['searchUsers', 'userFollowers', 'userFollowing', 'userPosts'],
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
