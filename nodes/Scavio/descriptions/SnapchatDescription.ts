import type { INodeProperties } from 'n8n-workflow';

// Snapchat, 4 operations. Texts mirror the API's own request schemas.

// A live read can take up to 90 seconds. body: {} so operations with only optional inputs still post JSON.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 100000, body: {} },
});

export const snapchatOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['snapchat'],
			},
		},
		options: [
			{
				name: 'Get Post',
				value: 'post',
				action: 'Get snapchat post',
				description:
					'One Spotlight video by link',
				routing: request('/api/v1/snapchat/post'),
			},
			{
				name: 'Get Profile',
				value: 'profile',
				action: 'Get snapchat profile',
				description:
					'A public Snapchat profile',
				routing: request('/api/v1/snapchat/profile'),
			},
			{
				name: 'Get User Posts',
				value: 'userPosts',
				action: 'Get snapchat user posts',
				description:
					'The latest Spotlight videos on a profile, newest first',
				routing: request('/api/v1/snapchat/user/posts'),
			},
			{
				name: 'Get User Stories',
				value: 'userStories',
				action: 'Get snapchat user stories',
				description:
					"The snaps in a profile's current public story, with media and thumbnail links",
				routing: request('/api/v1/snapchat/user/stories'),
			},
		],
		default: 'post',
	},
];

export const snapchatFields: INodeProperties[] = [
	{
		displayName: 'URL',
		name: 'url',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['snapchat'],
				operation: ['post'],
			},
		},
		placeholder:
			'https://www.snapchat.com/@nba/spotlight/W7_EDlXWTBiXAEEniNoMPwAAYbGh5aGVzc3JiAZat0fvOAZataWKlAAAAAw',
		description: 'Link of a Spotlight video',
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
				resource: ['snapchat'],
				operation: ['profile', 'userPosts', 'userStories'],
			},
		},
		placeholder: 'nba',
		description: 'Snapchat username of a public profile, with or without @, or a profile link',
		routing: {
			request: {
				body: {
					username: '={{ String($value).trim() || undefined }}',
				},
			},
		},
	},
];
