import type { INodeProperties } from 'n8n-workflow';

// Truth Social, 5 operations. Texts mirror the API's own request schemas.

// A live read can take up to 90 seconds. body: {} so operations with only optional inputs still post JSON.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 100000, body: {} },
});

export const truthsocialOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['truthsocial'],
			},
		},
		options: [
			{
				name: 'Get Post',
				value: 'post',
				action: 'Get truth social post',
				description:
					'One post by link: text, author, like, repost and reply counts, hashtags and media links. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/truthsocial/post'),
			},
			{
				name: 'Get Profile',
				value: 'profile',
				action: 'Get truth social profile',
				description:
					'A Truth Social account: name, bio, website, location, verification, follower, following and post counts, and when it joined. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/truthsocial/profile'),
			},
			{
				name: 'Get Trending',
				value: 'trending',
				action: 'Get truth social trending',
				description:
					'Posts trending on Truth Social now, 20 a page, with their authors and like, repost and reply counts. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/truthsocial/trending'),
			},
			{
				name: 'Get User Posts',
				value: 'userPosts',
				action: 'Get truth social user posts',
				description:
					"An account's posts, newest first, 20 a page, with like, repost and reply counts, hashtags and media links. 1 credit; nothing found and failed calls are free.",
				routing: request('/api/v1/truthsocial/user/posts'),
			},
			{
				name: 'Get User Replies',
				value: 'userReplies',
				action: 'Get truth social user replies',
				description:
					'Replies an account wrote, up to 20 a page, each with the ID of the post it answers. These are not the replies other people left on its posts. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/truthsocial/user/replies'),
			},
		],
		default: 'post',
	},
];

export const truthsocialFields: INodeProperties[] = [
	{
		displayName: 'URL',
		name: 'url',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['truthsocial'],
				operation: ['post'],
			},
		},
		placeholder: 'https://truthsocial.com/@realDonaldTrump/117826655702262998',
		description: 'Post link, as returned in URL by user/posts',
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
				resource: ['truthsocial'],
				operation: ['profile', 'userPosts', 'userReplies'],
			},
		},
		placeholder: 'realDonaldTrump',
		description: 'Truth Social username, with or without @, or a profile link',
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
				resource: ['truthsocial'],
				operation: ['trending', 'userPosts', 'userReplies'],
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
