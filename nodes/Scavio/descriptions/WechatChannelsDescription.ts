import type { INodeProperties } from 'n8n-workflow';

// WeChat Channels, 3 operations. Texts mirror the API's own request schemas.

// A live read can take up to 90 seconds. body: {} so operations with only optional inputs still post JSON.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 100000, body: {} },
});

export const wechatChannelsOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['wechatChannels'],
			},
		},
		options: [
			{
				name: 'Get Profile',
				value: 'profile',
				action: 'Get wechat channels profile',
				description:
					'A WeChat Channels account: name, bio, avatar, region, verification, video and collection counts, live hours and linked WeChat accounts. The follower count is filled only for accounts that show it. 6 credits; nothing found and failed calls are free.',
				routing: request('/api/v1/wechat-channels/profile'),
			},
			{
				name: 'Get Video',
				value: 'video',
				action: 'Get wechat channels video',
				description:
					'One WeChat Channels video: title, description, cover, length, size, author, and like, favorite, share and comment counts. WeChat rounds like and favorite counts above 10,000 to the hundreds, and shows every count from 100,000 up as 100002. 5 credits; nothing found and failed calls are free.',
				routing: request('/api/v1/wechat-channels/video'),
			},
			{
				name: 'Get Video Comments',
				value: 'videoComments',
				action: 'Get wechat channels video comments',
				description:
					"Top-level comments on a WeChat Channels video, up to 25 a page, with like count, date and the commenter's region. The author's username is filled only for commenters who have a Channels account. 6 credits; nothing found and failed calls are free.",
				routing: request('/api/v1/wechat-channels/video/comments'),
			},
		],
		default: 'profile',
	},
];

export const wechatChannelsFields: INodeProperties[] = [
	{
		displayName: 'Username',
		name: 'username',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['wechatChannels'],
				operation: ['profile'],
			},
		},
		placeholder: 'sphi9BjV8GK0Zsl',
		description:
			"Channel ID shown on the account's page (sph...), or the account ID (v2_...@finder) from a video's author.username",
		routing: {
			request: {
				body: {
					username: '={{ String($value).trim() || undefined }}',
				},
			},
		},
	},
	{
		displayName: 'Video',
		name: 'video',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['wechatChannels'],
				operation: ['video', 'videoComments'],
			},
		},
		placeholder: '15082111255489153148',
		description: 'Numeric video ID',
		routing: {
			request: {
				body: {
					video: '={{ String($value).trim() || undefined }}',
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
				resource: ['wechatChannels'],
				operation: ['videoComments'],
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
