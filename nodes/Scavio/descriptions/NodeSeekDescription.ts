import type { INodeProperties } from 'n8n-workflow';

// NodeSeek, 5 operations. Texts mirror the API's own request schemas.

// A live read can take up to 90 seconds. body: {} so operations with only optional inputs still post JSON.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 100000, body: {} },
});

export const nodeseekOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['nodeseek'],
			},
		},
		options: [
			{
				name: 'Get Category Posts',
				value: 'categoryPosts',
				action: 'Get nodeseek category posts',
				description:
					"Posts in one NodeSeek category in the site's order, about 100 a page, pinned posts first. NodeSeek lists only title, author and category here: excerpt and created_at are usually null, and the post endpoint has the full text and date. Pages can overlap by a few posts, so remove duplicates by ID. 1 credit; nothing found and failed calls are free.",
				routing: request('/api/v1/nodeseek/category/posts'),
			},
			{
				name: 'Get Latest',
				value: 'latest',
				action: 'Get nodeseek latest',
				description:
					'The newest posts across NodeSeek, a Chinese forum about servers and hosting, 20 a page and up to 100 in total, with title, excerpt, category, author and date. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/nodeseek/latest'),
			},
			{
				name: 'Get Post',
				value: 'post',
				action: 'Get nodeseek post',
				description:
					'One NodeSeek post: title, full text, category, author, date, and view and like counts. comment_count is filled only when all replies fit on one page. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/nodeseek/post'),
			},
			{
				name: 'Get Post Comments',
				value: 'postComments',
				action: 'Get nodeseek post comments',
				description:
					'Replies to a NodeSeek post in floor order, up to 10 a page, with the text, like count and author. The opening post is not among them. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/nodeseek/post/comments'),
			},
			{
				name: 'Get Profile',
				value: 'profile',
				action: 'Get nodeseek profile',
				description:
					'A NodeSeek user by number: name, bio, level, coin and stardust balances, post, comment, follower and following counts, roles and join date. 4 credits; nothing found and failed calls are free.',
				routing: request('/api/v1/nodeseek/profile'),
			},
		],
		default: 'categoryPosts',
	},
];

export const nodeseekFields: INodeProperties[] = [
	{
		displayName: 'Category',
		name: 'category',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['nodeseek'],
				operation: ['categoryPosts'],
			},
		},
		placeholder: 'trade',
		description: 'Category slug as in nodeseek.com/categories/trade, e.g. trade, daily, info',
		routing: {
			request: {
				body: {
					category: '={{ String($value).trim() || undefined }}',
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
				resource: ['nodeseek'],
				operation: ['post', 'postComments'],
			},
		},
		placeholder: 'https://www.nodeseek.com/post-1148004-1',
		description: 'Post link, or its number',
		routing: {
			request: {
				body: {
					url: '={{ String($value).trim() || undefined }}',
				},
			},
		},
	},
	{
		displayName: 'User ID',
		name: 'user_id',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['nodeseek'],
				operation: ['profile'],
			},
		},
		placeholder: '1',
		description: 'User number (author.user_id of a post or comment), or a user page link',
		routing: {
			request: {
				body: {
					user_id: '={{ String($value).trim() || undefined }}',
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
				resource: ['nodeseek'],
				operation: ['categoryPosts', 'latest', 'postComments'],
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
