import type { INodeProperties } from 'n8n-workflow';

// WeChat Official Accounts, 8 operations. Texts mirror the API's own request schemas.

// A live read can take up to 90 seconds. body: {} so operations with only optional inputs still post JSON.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 100000, body: {} },
});

export const wechatOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['wechat'],
			},
		},
		options: [
			{
				name: 'Get Account',
				value: 'account',
				action: 'Get wechat official accounts account',
				description:
					'An official account: name, original ID, description, avatar and whether it is a subscription or a service account. WeChat publishes no follower counts. 6 credits; nothing found and failed calls are free.',
				routing: request('/api/v1/wechat/account'),
			},
			{
				name: 'Get Account Articles',
				value: 'accountArticles',
				action: 'Get wechat official accounts account articles',
				description:
					"The latest articles of an official account, newest first, up to 30 a page. For some accounts WeChat gives only the first page. position is the article's place in the push it was sent with: 1 is the headline. 6 credits; nothing found and failed calls are free.",
				routing: request('/api/v1/wechat/account/articles'),
			},
			{
				name: 'Get Account Articles Today',
				value: 'accountArticlesToday',
				action: 'Get wechat official accounts account articles today',
				description:
					'Articles an official account published today, China time. Empty when it has not published today. 6 credits; nothing found and failed calls are free.',
				routing: request('/api/v1/wechat/account/articles/today'),
			},
			{
				name: 'Get Article',
				value: 'article',
				action: 'Get wechat official accounts article',
				description:
					'One article in full: text, HTML, images, author, account, hashtags, date and the region it was published from. 4 credits; nothing found and failed calls are free.',
				routing: request('/api/v1/wechat/article'),
			},
			{
				name: 'Get Article Comments',
				value: 'articleComments',
				action: 'Get wechat official accounts article comments',
				description:
					"The comments shown under an article, up to 260 in one answer, with like and reply counts, date and the commenter's country and province. An account chooses which comments it shows. 5 credits; nothing found and failed calls are free.",
				routing: request('/api/v1/wechat/article/comments'),
			},
			{
				name: 'Get Article Metrics',
				value: 'articleMetrics',
				action: 'Get wechat official accounts article metrics',
				description:
					'Read, like, recommend (Wow), share, favorite and comment counts of an article. WeChat shows a read count above 100,000 as 100001. 4 credits; nothing found and failed calls are free.',
				routing: request('/api/v1/wechat/article/metrics'),
			},
			{
				name: 'Get Comment Replies',
				value: 'articleCommentsReplies',
				action: 'Get wechat official accounts comment replies',
				description:
					"Replies to one comment under an article, with like count, date and the author's country and province. Reply IDs count up from 1 inside each comment. 5 credits; nothing found and failed calls are free.",
				routing: request('/api/v1/wechat/article/comments/replies'),
			},
			{
				name: 'Search',
				value: 'search',
				action: 'Search wechat official accounts',
				description:
					'Articles by WeChat official accounts that match a keyword, up to 20, with title, summary, cover, account name and date. 6 credits; nothing found and failed calls are free.',
				routing: request('/api/v1/wechat/search'),
			},
		],
		default: 'search',
	},
];

export const wechatFields: INodeProperties[] = [
	{
		displayName: 'Account',
		name: 'account',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['wechat'],
				operation: ['account'],
			},
		},
		placeholder: 'rmrbwx',
		description:
			'WeChat ID of the official account, its original ID (gh_...), or a link to one of its articles. Not a personal WeChat ID.',
		routing: {
			request: {
				body: {
					account: '={{ String($value).trim() || undefined }}',
				},
			},
		},
	},
	{
		displayName: 'Account',
		name: 'account',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['wechat'],
				operation: ['accountArticles', 'accountArticlesToday'],
			},
		},
		placeholder: 'rmrbwx',
		description:
			'WeChat ID of the official account, its original ID (gh_...), its exact full name, or a link to one of its articles. Not a personal WeChat ID.',
		routing: {
			request: {
				body: {
					account: '={{ String($value).trim() || undefined }}',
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
				resource: ['wechat'],
				operation: ['article', 'articleComments', 'articleMetrics'],
			},
		},
		placeholder:
			'https://mp.weixin.qq.com/s?__biz=MjM5MjAxNDM4MA==&mid=2667051955&idx=1&sn=cd228e040159aeb81a09650fe29bfcd9',
		description:
			'Article link on mp.weixin.qq.com, as returned by search and account/articles. Temporary links that carry a signature and timestamp may not open.',
		routing: {
			request: {
				body: {
					url: '={{ String($value).trim() || undefined }}',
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
				resource: ['wechat'],
				operation: ['articleCommentsReplies'],
			},
		},
		placeholder:
			'https://mp.weixin.qq.com/s?__biz=MzkxMzI2NjEyMQ==&mid=2247495969&idx=1&sn=33559c2b635ab1ea6a0bf8e68a716eff',
		description:
			'Article link on mp.weixin.qq.com, as returned by search and account/articles. Temporary links that carry a signature and timestamp may not open.',
		routing: {
			request: {
				body: {
					url: '={{ String($value).trim() || undefined }}',
				},
			},
		},
	},
	{
		displayName: 'Comment ID',
		name: 'comment_id',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['wechat'],
				operation: ['articleCommentsReplies'],
			},
		},
		placeholder: '464459030404794990',
		description:
			'ID of a comment from article/comments of the same article, with reply_count above 0',
		routing: {
			request: {
				body: {
					comment_id: '={{ String($value).trim() || undefined }}',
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
				resource: ['wechat'],
				operation: ['search'],
			},
		},
		placeholder: 'Tesla',
		routing: {
			request: {
				body: {
					keyword: '={{ String($value).trim() || undefined }}',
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
				resource: ['wechat'],
				operation: ['accountArticles', 'accountArticlesToday', 'articleCommentsReplies'],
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
				resource: ['wechat'],
				operation: ['search'],
			},
		},
		placeholder: 'Add Option',
		options: [
			{
				displayName: 'Category',
				name: 'category',
				type: 'options',
				default: 'all',
				options: [
					{
						name: 'All',
						value: 'all',
					},
					{
						name: 'Hot',
						value: 'hot',
					},
					{
						name: 'Latest',
						value: 'latest',
					},
				],
				description: "WeChat's own search tabs: all, latest or hot articles",
				routing: {
					request: {
						body: {
							category: '={{ $value }}',
						},
					},
				},
			},
		],
	},
];
