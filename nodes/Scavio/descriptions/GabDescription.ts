import type { INodeProperties } from 'n8n-workflow';

// Gab, 4 operations. Texts mirror the API's own request schemas.

// A live read can take up to 90 seconds. body: {} so operations with only optional inputs still post JSON.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 100000, body: {} },
});

export const gabOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['gab'],
			},
		},
		options: [
			{
				name: 'Get Post',
				value: 'post',
				action: 'Get gab post',
				description:
					'One Gab post: text, media, author, and like, repost and reply counts. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/gab/post'),
			},
			{
				name: 'Get Post Comments',
				value: 'postComments',
				action: 'Get gab post comments',
				description:
					'Replies to a Gab post, up to 20, with their like, repost and reply counts. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/gab/post/comments'),
			},
			{
				name: 'Get Profile',
				value: 'profile',
				action: 'Get gab profile',
				description:
					'A Gab account: name, bio, avatar, follower, following and post counts, and when it joined. For some accounts Gab shows only the name, bio and avatar; the other fields are then null. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/gab/profile'),
			},
			{
				name: 'Get User Posts',
				value: 'userPosts',
				action: 'Get gab user posts',
				description:
					"An account's latest posts, usually 8, with like, repost and reply counts. Older posts are not available. 1 credit; nothing found and failed calls are free.",
				routing: request('/api/v1/gab/user/posts'),
			},
		],
		default: 'post',
	},
];

export const gabFields: INodeProperties[] = [
	{
		displayName: 'URL',
		name: 'url',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['gab'],
				operation: ['post', 'postComments'],
			},
		},
		placeholder: 'https://gab.com/gab/posts/117649313363174874',
		description: 'Link of a Gab post',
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
				resource: ['gab'],
				operation: ['profile', 'userPosts'],
			},
		},
		placeholder: 'gab',
		description: 'Gab username, with or without @, or a profile link',
		routing: {
			request: {
				body: {
					username: '={{ String($value).trim() || undefined }}',
				},
			},
		},
	},
];
