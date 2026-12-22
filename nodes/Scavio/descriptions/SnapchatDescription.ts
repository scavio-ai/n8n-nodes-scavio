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
					'One Spotlight video by link: text, hashtags, view and share counts, duration, date, author and media links. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/snapchat/post'),
			},
			{
				name: 'Get Profile',
				value: 'profile',
				action: 'Get snapchat profile',
				description:
					'A public Snapchat profile: name, bio, subscriber count, verification, category, website, images, related accounts, and how many lenses, highlights and Spotlight videos it shows. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/snapchat/profile'),
			},
			{
				name: 'Get User Posts',
				value: 'userPosts',
				action: 'Get snapchat user posts',
				description:
					'The latest Spotlight videos on a profile in one answer, newest first, with description, date, media links and view counts where Snapchat shows them. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/snapchat/user/posts'),
			},
			{
				name: 'Get User Stories',
				value: 'userStories',
				action: 'Get snapchat user stories',
				description:
					"The snaps in a profile's current public story, with media and thumbnail links. Empty when the profile has no public story to show. 1 credit; nothing found and failed calls are free.",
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
