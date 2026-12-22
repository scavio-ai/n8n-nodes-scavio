import type { INodeProperties } from 'n8n-workflow';

// Telegram, 8 operations. Texts mirror the API's own request schemas.

// A live read can take up to 90 seconds. body: {} so operations with only optional inputs still post JSON.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 100000, body: {} },
});

export const telegramOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['telegram'],
			},
		},
		options: [
			{
				name: 'Get Channel',
				value: 'channel',
				action: 'Get telegram channel',
				description:
					'A public Telegram channel: name, description, avatar, subscriber count, how many photos, videos and links it has posted, and whether it is verified. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/telegram/channel'),
			},
			{
				name: 'Get Channel Posts',
				value: 'channelPosts',
				action: 'Get telegram channel posts',
				description:
					'The 20 newest posts of a public Telegram channel, newest first, with text, view count, media and link preview. There are no further pages: use channel/search to reach older posts. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/telegram/channel/posts'),
			},
			{
				name: 'Get Group',
				value: 'group',
				action: 'Get telegram group',
				description:
					'A public Telegram group or channel: numeric ID, type, title, description, member count, members online, creation date, and the verified, scam and fake marks. It does not list members. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/telegram/group'),
			},
			{
				name: 'Get Post',
				value: 'post',
				action: 'Get telegram post',
				description:
					'One post of a public Telegram channel: text, view count, date, media, link preview, reactions, author signature and where it was forwarded from. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/telegram/post'),
			},
			{
				name: 'Get Post Comments',
				value: 'postComments',
				action: 'Get telegram post comments',
				description:
					'Comments under a post of a public Telegram channel, newest first, up to 50 a page, with reactions, and the total number of comments. Empty when the channel has comments turned off. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/telegram/post/comments'),
			},
			{
				name: 'Get User',
				value: 'user',
				action: 'Get telegram user',
				description:
					'The public profile of a Telegram bot or account: name, bio, avatar, links in the bio, and the verified, scam and fake marks. Bots also carry their monthly user count. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/telegram/user'),
			},
			{
				name: 'Search',
				value: 'search',
				action: 'Search telegram',
				description:
					'Posts of public Telegram channels that match a keyword, 20 a page, with view count and reactions. Filter by post date: a dated search is slower and can take over a minute. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/telegram/search'),
			},
			{
				name: 'Search Channel Posts',
				value: 'channelSearch',
				action: 'Search telegram channel posts',
				description:
					'Posts of one public Telegram channel that contain a keyword, across its whole history, newest first, 20 a page. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/telegram/channel/search'),
			},
		],
		default: 'search',
	},
];

export const telegramFields: INodeProperties[] = [
	{
		displayName: 'Username',
		name: 'username',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['telegram'],
				operation: ['channel', 'channelPosts', 'channelSearch', 'group'],
			},
		},
		placeholder: 'telegram',
		description:
			'Public username, with or without @, or a t.me link. Private invite links do not work.',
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
				resource: ['telegram'],
				operation: ['channelSearch'],
			},
		},
		placeholder: 'stories',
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
				resource: ['telegram'],
				operation: ['post', 'postComments'],
			},
		},
		placeholder: 'https://t.me/telegram/400',
		description:
			'Link of a post in a public channel: https://t.me/&lt;channel&gt;/&lt;post number&gt;',
		routing: {
			request: {
				body: {
					url: '={{ String($value).trim() || undefined }}',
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
				resource: ['telegram'],
				operation: ['search'],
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
		displayName: 'Username',
		name: 'username',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['telegram'],
				operation: ['user'],
			},
		},
		placeholder: 'BotFather',
		description:
			'Public username, with or without @, or a t.me link. Private invite links do not work.',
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
				resource: ['telegram'],
				operation: ['channelSearch', 'postComments'],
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
				resource: ['telegram'],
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
				displayName: 'Since',
				name: 'since',
				type: 'string',
				default: '',
				placeholder: '2026-12-01',
				description: 'Only posts from this date on',
				routing: {
					request: {
						body: {
							since: '={{ String($value).trim() || undefined }}',
						},
					},
				},
			},
			{
				displayName: 'Until',
				name: 'until',
				type: 'string',
				default: '',
				placeholder: '2026-12-01',
				description: 'Only posts up to this date',
				routing: {
					request: {
						body: {
							until: '={{ String($value).trim() || undefined }}',
						},
					},
				},
			},
		],
	},
];
