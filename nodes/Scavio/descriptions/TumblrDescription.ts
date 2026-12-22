import type { INodeProperties } from 'n8n-workflow';

// Tumblr, 3 operations. Texts mirror the API's own request schemas.

// A live read can take up to 90 seconds. body: {} so operations with only optional inputs still post JSON.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 100000, body: {} },
});

export const tumblrOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['tumblr'],
			},
		},
		options: [
			{
				name: 'Get Profile',
				value: 'profile',
				action: 'Get tumblr profile',
				description:
					'A Tumblr blog: name, description, link and the time of its latest post. Tumblr does not publish follower counts. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/tumblr/profile'),
			},
			{
				name: 'Get Tag',
				value: 'tag',
				action: 'Get tumblr tag',
				description:
					'Public posts that carry a tag, newest first, up to 20 a page, with full text, tags, type and note count. Notes are likes, reblogs and replies together. 9 credits; nothing found and failed calls are free.',
				routing: request('/api/v1/tumblr/tag'),
			},
			{
				name: 'Get User Posts',
				value: 'userPosts',
				action: 'Get tumblr user posts',
				description:
					"A blog's posts, newest first, up to 20 a page, with full text, tags, type and note count. Notes are likes, reblogs and replies together. 9 credits; nothing found and failed calls are free.",
				routing: request('/api/v1/tumblr/user/posts'),
			},
		],
		default: 'profile',
	},
];

export const tumblrFields: INodeProperties[] = [
	{
		displayName: 'Username',
		name: 'username',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['tumblr'],
				operation: ['profile', 'userPosts'],
			},
		},
		placeholder: 'nasa',
		description: 'Blog name, or a blog link such as https://nasa.tumblr.com',
		routing: {
			request: {
				body: {
					username: '={{ String($value).trim() || undefined }}',
				},
			},
		},
	},
	{
		displayName: 'Tag',
		name: 'tag',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['tumblr'],
				operation: ['tag'],
			},
		},
		placeholder: 'nasa',
		description: 'Tag, with or without #',
		routing: {
			request: {
				body: {
					tag: '={{ String($value).trim() || undefined }}',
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
				resource: ['tumblr'],
				operation: ['tag', 'userPosts'],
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
				displayName: 'Post Type',
				name: 'post_type',
				type: 'options',
				default: 'text',
				options: [
					{
						name: 'Audio',
						value: 'audio',
					},
					{
						name: 'Link',
						value: 'link',
					},
					{
						name: 'Photo',
						value: 'photo',
					},
					{
						name: 'Quote',
						value: 'quote',
					},
					{
						name: 'Text',
						value: 'text',
					},
					{
						name: 'Video',
						value: 'video',
					},
				],
				description:
					'Only posts of this type; a page then holds fewer posts. All types when left out.',
				routing: {
					request: {
						body: {
							post_type: '={{ $value }}',
						},
					},
				},
			},
		],
	},
];
