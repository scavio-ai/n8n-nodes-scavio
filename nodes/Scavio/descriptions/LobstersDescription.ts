import type { INodeProperties } from 'n8n-workflow';

// Lobsters, 7 operations. Texts mirror the API's own request schemas.

// A live read can take up to 90 seconds. body: {} so operations with only optional inputs still post JSON.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 100000, body: {} },
});

export const lobstersOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['lobsters'],
			},
		},
		options: [
			{
				name: 'Get Latest',
				value: 'latest',
				action: 'Get lobsters latest',
				description:
					'The newest stories on Lobsters, 25 a page, with the submitted link, tags, score and comment count. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/lobsters/latest'),
			},
			{
				name: 'Get Post',
				value: 'post',
				action: 'Get lobsters post',
				description:
					'One Lobsters story: title, text, submitted link, tags, score (upvotes minus downvotes), comment count, author and date. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/lobsters/post'),
			},
			{
				name: 'Get Post Comments',
				value: 'postComments',
				action: 'Get lobsters post comments',
				description:
					'Every comment on a Lobsters story in one answer, in page order. parent_id names the comment a reply answers, and depth is its nesting level, 0 for a direct comment on the story. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/lobsters/post/comments'),
			},
			{
				name: 'Get Profile',
				value: 'profile',
				action: 'Get lobsters profile',
				description:
					'A Lobsters user: name, avatar and profile link. The bio, join date and story count are filled only when the profile shows them. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/lobsters/profile'),
			},
			{
				name: 'Get Tag Posts',
				value: 'tagPosts',
				action: 'Get lobsters tag posts',
				description:
					'Stories under one Lobsters tag, 25 a page. The tags endpoint lists every tag. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/lobsters/tag/posts'),
			},
			{
				name: 'Get Tags',
				value: 'tags',
				action: 'Get lobsters tags',
				description:
					'Every tag on Lobsters in one answer: name, description, category, and whether it is active, for media, or limited to privileged users. 2 credits; nothing found and failed calls are free.',
				routing: request('/api/v1/lobsters/tags'),
			},
			{
				name: 'Get Trending',
				value: 'trending',
				action: 'Get lobsters trending',
				description:
					"The hottest stories on Lobsters in the site's order, 25 a page, with the submitted link, tags, score and comment count. text is filled only on stories that have a text of their own. 1 credit; nothing found and failed calls are free.",
				routing: request('/api/v1/lobsters/trending'),
			},
		],
		default: 'latest',
	},
];

export const lobstersFields: INodeProperties[] = [
	{
		displayName: 'URL',
		name: 'url',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['lobsters'],
				operation: ['post', 'postComments'],
			},
		},
		placeholder: 'https://lobste.rs/s/ptiq4n',
		description: 'Story link, or its short ID',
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
				resource: ['lobsters'],
				operation: ['profile'],
			},
		},
		placeholder: 'jcs',
		description: 'Lobsters username or profile link',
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
				resource: ['lobsters'],
				operation: ['tagPosts'],
			},
		},
		placeholder: 'rust',
		description: 'Tag name from the tags endpoint',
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
				resource: ['lobsters'],
				operation: ['latest', 'tagPosts', 'trending'],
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
