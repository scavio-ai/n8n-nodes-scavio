import type { INodeProperties } from 'n8n-workflow';

// Mastodon, 4 operations. Texts mirror the API's own request schemas.

// A live read can take up to 90 seconds. body: {} so operations with only optional inputs still post JSON.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 100000, body: {} },
});

export const mastodonOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['mastodon'],
			},
		},
		options: [
			{
				name: 'Get Profile',
				value: 'profile',
				action: 'Get mastodon profile',
				description:
					'Looks up a Mastodon account: display name, full handle, server and profile link. Follower counts and the bio are not included. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/mastodon/profile'),
			},
			{
				name: 'Get Timeline',
				value: 'timeline',
				action: 'Get mastodon timeline',
				description:
					'The newest public posts a server sees, its own and those of other servers, 20 a page. Some servers, mastodon.social among them, keep this timeline closed and return nothing. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/mastodon/timeline'),
			},
			{
				name: 'Get Trending',
				value: 'trending',
				action: 'Get mastodon trending',
				description:
					'Posts trending on a Mastodon server now, up to 20 a page, with like, reblog and reply counts. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/mastodon/trending'),
			},
			{
				name: 'Get User Posts',
				value: 'userPosts',
				action: 'Get mastodon user posts',
				description:
					"An account's posts, newest first, 20 a page, with like, reblog and reply counts. Reblogs of other accounts are marked is_reblog and carry no text or counts. 1 credit; nothing found and failed calls are free.",
				routing: request('/api/v1/mastodon/user/posts'),
			},
		],
		default: 'profile',
	},
];

export const mastodonFields: INodeProperties[] = [
	{
		displayName: 'Username',
		name: 'username',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['mastodon'],
				operation: ['profile', 'userPosts'],
			},
		},
		placeholder: 'Mastodon@mastodon.social',
		description:
			'Account with its server (user@server), or a profile link. A name without a server is looked up on mastodon.social.',
		routing: {
			request: {
				body: {
					username: '={{ String($value).trim() || undefined }}',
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
				resource: ['mastodon'],
				operation: ['timeline'],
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
				placeholder: 'fosstodon.org',
				description: 'Server domain. fosstodon.org when left out.',
				routing: {
					request: {
						body: {
							instance: '={{ String($value).trim() || undefined }}',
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
				resource: ['mastodon'],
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
				displayName: 'Instance',
				name: 'instance',
				type: 'string',
				default: '',
				placeholder: 'fosstodon.org',
				description: 'Server domain. mastodon.social when left out.',
				routing: {
					request: {
						body: {
							instance: '={{ String($value).trim() || undefined }}',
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
				resource: ['mastodon'],
				operation: ['userPosts'],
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
