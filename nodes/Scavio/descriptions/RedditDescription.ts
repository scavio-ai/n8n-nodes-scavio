import type { INodeProperties } from 'n8n-workflow';
import { PREVIOUS_VERSION } from './SocialShared';

// Reddit on /api/v2/. No v2 exists for: Get User Comments, Search Comments, Search Subreddits.
// Operation and parameter names never change: saved workflows depend on them. See SocialShared.ts for the
// parameters that only older workflows use.

// A live read can take up to 90 seconds. body: {} so operations with only optional inputs still post JSON.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 100000, body: {} },
});

export const redditOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['reddit'],
			},
		},
		options: [
			{
				name: 'Get Comment Replies',
				value: 'commentReplies',
				action: 'Get reddit comment replies',
				description:
					"Replies to a comment, including replies to replies, by the comment's reply_cursor. 1 credit; nothing found is free.",
				routing: request(
					'={{ ![""].includes(String($parameter.additionalOptions?.sort ?? "")) ? "/api/v1/reddit/post/comments/replies" : "/api/v2/reddit/post/comments/replies" }}',
				),
			},
			{
				name: 'Get Popular',
				value: 'popular',
				action: 'Get reddit popular feed',
				description: 'The site-wide popular feed. 1 credit; nothing found is free.',
				routing: request('/api/v2/reddit/popular'),
			},
			{
				name: 'Get Post',
				value: 'post',
				action: 'Get a reddit post',
				description:
					'Full details for a single post, by ID, link or share link. 1 credit; nothing found is free.',
				routing: request('/api/v2/reddit/post'),
			},
			{
				name: 'Get Post Comments',
				value: 'postComments',
				action: 'Get reddit post comments',
				description:
					"Comments on a post, in Reddit's own order. Each comment carries a reply_cursor for its replies. 1 credit; nothing found is free.",
				routing: request(
					'={{ ![""].includes(String($parameter.additionalOptions?.sort ?? "")) ? "/api/v1/reddit/post/comments" : "/api/v2/reddit/post/comments" }}',
				),
			},
			{
				name: 'Get Search Suggestions',
				value: 'suggestions',
				action: 'Get reddit search suggestions',
				description: 'Autocomplete suggestions for a query. 1 credit; nothing found is free.',
				routing: request('/api/v2/reddit/search/suggestions'),
			},
			{
				name: 'Get Subreddit',
				value: 'subreddit',
				action: 'Get a reddit subreddit',
				description:
					'Metadata for a subreddit: members, weekly visitors, description, type, icon and creation date. 1 credit; nothing found is free.',
				routing: request('/api/v2/reddit/subreddit'),
			},
			{
				name: 'Get Subreddit Posts',
				value: 'subredditPosts',
				action: 'Get reddit subreddit posts',
				description: "A subreddit's post feed. 1 credit; nothing found is free.",
				routing: request(
					'={{ ["CONTROVERSIAL"].includes(String($parameter.additionalOptions?.sort ?? "")) ? "/api/v1/reddit/subreddit/posts" : "/api/v2/reddit/subreddit/posts" }}',
				),
			},
			{
				name: 'Get Trending',
				value: 'trending',
				action: 'Get reddit trending searches',
				description: 'Current trending search queries. 1 credit; nothing found is free.',
				routing: request('/api/v2/reddit/trending'),
			},
			{
				name: 'Get User',
				value: 'user',
				action: 'Get a reddit user',
				description: "A redditor's profile and karma. 1 credit; nothing found is free.",
				routing: request('/api/v2/reddit/user'),
			},
			{
				name: 'Get User Comments',
				value: 'userComments',
				action: 'Get reddit user comments',
				description: "Get a redditor's comments",
				routing: {
					request: {
						method: 'POST',
						url: '/api/v1/reddit/user/comments',
					},
				},
			},
			{
				name: 'Get User Posts',
				value: 'userPosts',
				action: 'Get reddit user posts',
				description: "A redditor's submitted posts. 1 credit; nothing found is free.",
				routing: request(
					'={{ ["CONTROVERSIAL"].includes(String($parameter.additionalOptions?.sort ?? "")) ? "/api/v1/reddit/user/posts" : "/api/v2/reddit/user/posts" }}',
				),
			},
			{
				name: 'Search Comments',
				value: 'searchComments',
				action: 'Search reddit comments',
				description:
					'Search Reddit comments by keyword. Each result carries the comment text, author, score and date, plus the post and subreddit it was left on. Costs 1 credit.',
				routing: {
					request: {
						method: 'POST',
						url: '/api/v1/reddit/search/comments',
					},
				},
			},
			{
				name: 'Search Posts',
				value: 'search',
				action: 'Search reddit posts',
				description: "Search Reddit posts, with each post's text. 1 credit; nothing found is free.",
				routing: request('/api/v2/reddit/search'),
			},
			{
				name: 'Search Subreddits',
				value: 'searchSubreddits',
				action: 'Search subreddits',
				description:
					'Find subreddits by keyword, with subscriber counts, descriptions and NSFW flags. Costs 1 credit.',
				routing: {
					request: {
						method: 'POST',
						url: '/api/v1/reddit/search/subreddits',
					},
				},
			},
		],
		default: 'search',
	},
];

export const redditFields: INodeProperties[] = [
	{
		displayName: 'Post ID',
		name: 'post_id',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['reddit'],
				operation: ['commentReplies', 'postComments'],
			},
		},
		placeholder: 't3_1v6ngaf',
		description: 'Post fullname (t3_...) or bare ID',
		routing: {
			request: {
				body: {
					post_id: '={{ $value }}',
				},
			},
		},
	},
	{
		displayName: 'Reply Cursor',
		name: 'cursor',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['reddit'],
				operation: ['commentReplies'],
			},
		},
		description: 'Reply_cursor of a comment from Get Post Comments',
		routing: {
			request: {
				body: {
					cursor: '={{ $value }}',
				},
			},
		},
	},
	{
		displayName: 'Lookup By',
		name: 'postLookup',
		type: 'options',
		default: 'url',
		displayOptions: {
			show: {
				resource: ['reddit'],
				operation: ['post'],
			},
		},
		noDataExpression: true,
		options: [
			{
				name: 'Post ID',
				value: 'post_id',
			},
			{
				name: 'Post URL',
				value: 'url',
			},
		],
		description: 'Whether to identify the post by its ID or by its full URL',
	},
	{
		displayName: 'Post URL',
		name: 'url',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['reddit'],
				operation: ['post'],
				postLookup: ['url'],
			},
		},
		placeholder: 'https://www.reddit.com/r/programming/comments/abc123/example/',
		description: 'Full Reddit post URL (typically returned by Search Posts)',
		routing: {
			request: {
				body: {
					url: '={{ $value }}',
				},
			},
		},
	},
	{
		displayName: 'Post ID',
		name: 'post_id',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['reddit'],
				operation: ['post'],
				postLookup: ['post_id'],
			},
		},
		placeholder: 't3_1v6ngaf',
		description: 'Post fullname (t3_...) or bare ID',
		routing: {
			request: {
				body: {
					post_id: '={{ $value }}',
				},
			},
		},
	},
	{
		displayName: 'Query',
		name: 'query',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['reddit'],
				operation: ['suggestions', 'searchComments', 'search', 'searchSubreddits'],
			},
		},
		placeholder: 'n8n automation',
		description: 'Reddit search query',
		routing: {
			request: {
				body: {
					query: '={{ $value }}',
				},
			},
		},
	},
	{
		displayName: 'Subreddit',
		name: 'subreddit',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['reddit'],
				operation: ['subreddit', 'subredditPosts'],
			},
		},
		placeholder: 'AskReddit',
		description: 'The subreddit name (without r/)',
		routing: {
			request: {
				body: {
					subreddit: '={{ $value }}',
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
				resource: ['reddit'],
				operation: ['user', 'userComments', 'userPosts'],
			},
		},
		placeholder: 'spez',
		description: 'The redditor username (without u/)',
		routing: {
			request: {
				body: {
					username: '={{ $value }}',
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
				resource: ['reddit'],
				operation: ['commentReplies'],
			},
		},
		placeholder: 'Add Option',
		options: [
			{
				displayName: 'Sort (Previous Version)',
				name: 'sort',
				type: 'options',
				default: 'TOP',
				options: [
					{
						name: 'Best',
						value: 'BEST',
					},
					{
						name: 'Controversial',
						value: 'CONTROVERSIAL',
					},
					{
						name: 'Hot',
						value: 'HOT',
					},
					{
						name: 'New',
						value: 'NEW',
					},
					{
						name: 'Top',
						value: 'TOP',
					},
				],
				description: PREVIOUS_VERSION,
				routing: {
					request: {
						body: {
							sort: '={{ [""].includes(String($value)) ? undefined : $value }}',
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
				resource: ['reddit'],
				operation: ['popular', 'search'],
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
				resource: ['reddit'],
				operation: ['postComments'],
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
				displayName: 'Sort (Previous Version)',
				name: 'sort',
				type: 'options',
				default: 'TOP',
				options: [
					{
						name: 'Best',
						value: 'BEST',
					},
					{
						name: 'Controversial',
						value: 'CONTROVERSIAL',
					},
					{
						name: 'Hot',
						value: 'HOT',
					},
					{
						name: 'New',
						value: 'NEW',
					},
					{
						name: 'Top',
						value: 'TOP',
					},
				],
				description: PREVIOUS_VERSION,
				routing: {
					request: {
						body: {
							sort: '={{ [""].includes(String($value)) ? undefined : $value }}',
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
				resource: ['reddit'],
				operation: ['subredditPosts'],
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
				displayName: 'Sort',
				name: 'sort',
				type: 'options',
				default: 'HOT',
				options: [
					{
						name: 'Best',
						value: 'BEST',
					},
					{
						name: 'Controversial (Previous Version)',
						value: 'CONTROVERSIAL',
						description: PREVIOUS_VERSION,
					},
					{
						name: 'Hot',
						value: 'HOT',
					},
					{
						name: 'New',
						value: 'NEW',
					},
					{
						name: 'Rising',
						value: 'RISING',
					},
					{
						name: 'Top',
						value: 'TOP',
					},
				],
				description: 'HOT (default), NEW, TOP, BEST or RISING',
				routing: {
					request: {
						body: {
							sort: '={{ $value }}',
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
				resource: ['reddit'],
				operation: ['userComments'],
			},
		},
		placeholder: 'Add Option',
		options: [
			{
				displayName: 'Cursor',
				name: 'cursor',
				type: 'string',
				default: '',
				description: 'Pagination cursor returned from a previous response',
				routing: {
					request: {
						body: {
							cursor: '={{ $value }}',
						},
					},
				},
			},
			{
				displayName: 'Sort',
				name: 'sort',
				type: 'options',
				default: 'NEW',
				options: [
					{
						name: 'Best',
						value: 'BEST',
					},
					{
						name: 'Controversial',
						value: 'CONTROVERSIAL',
					},
					{
						name: 'Hot',
						value: 'HOT',
					},
					{
						name: 'New',
						value: 'NEW',
					},
					{
						name: 'Top',
						value: 'TOP',
					},
				],
				description: 'Sort order',
				routing: {
					request: {
						body: {
							sort: '={{ $value }}',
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
				resource: ['reddit'],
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
			{
				displayName: 'Sort',
				name: 'sort',
				type: 'options',
				default: 'NEW',
				options: [
					{
						name: 'Best',
						value: 'BEST',
					},
					{
						name: 'Controversial (Previous Version)',
						value: 'CONTROVERSIAL',
						description: PREVIOUS_VERSION,
					},
					{
						name: 'Hot',
						value: 'HOT',
					},
					{
						name: 'New',
						value: 'NEW',
					},
					{
						name: 'Top',
						value: 'TOP',
					},
				],
				description: 'NEW (default), HOT, TOP or BEST',
				routing: {
					request: {
						body: {
							sort: '={{ $value }}',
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
				resource: ['reddit'],
				operation: ['searchComments'],
			},
		},
		placeholder: 'Add Option',
		options: [
			{
				displayName: 'Cursor',
				name: 'cursor',
				type: 'string',
				default: '',
				description: 'The next_cursor from the previous response',
				routing: {
					request: {
						body: {
							cursor: '={{ $value }}',
						},
					},
				},
			},
			{
				displayName: 'Sort',
				name: 'sort',
				type: 'options',
				default: 'RELEVANCE',
				options: [
					{
						name: 'Hot',
						value: 'HOT',
					},
					{
						name: 'New',
						value: 'NEW',
					},
					{
						name: 'Relevance',
						value: 'RELEVANCE',
					},
					{
						name: 'Top',
						value: 'TOP',
					},
				],
				description: 'Sort order for comment results',
				routing: {
					request: {
						body: {
							sort: '={{ $value }}',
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
				resource: ['reddit'],
				operation: ['searchSubreddits'],
			},
		},
		placeholder: 'Add Option',
		options: [
			{
				displayName: 'Cursor',
				name: 'cursor',
				type: 'string',
				default: '',
				description: 'The next_cursor from the previous response',
				routing: {
					request: {
						body: {
							cursor: '={{ $value }}',
						},
					},
				},
			},
		],
	},
];
