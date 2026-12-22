import type { INodeProperties } from 'n8n-workflow';

// Zhihu, 27 operations. Texts mirror the API's own request schemas.

// A live read can take up to 90 seconds. body: {} so operations with only optional inputs still post JSON.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 100000, body: {} },
});

export const zhihuOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['zhihu'],
			},
		},
		options: [
			{
				name: 'Get Article Endorsement',
				value: 'articleEndorsement',
				action: 'Get zhihu article endorsement',
				description:
					'The line Zhihu shows under an article about who endorsed it, such as how many people liked it, and what kind of line it is. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/zhihu/article/endorsement'),
			},
			{
				name: 'Get Article Related',
				value: 'articleRelated',
				action: 'Get zhihu article related',
				description:
					'Articles Zhihu recommends under an article, up to 12 a page, with text and like counts. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/zhihu/article/related'),
			},
			{
				name: 'Get Column Posts',
				value: 'columnPosts',
				action: 'Get zhihu column posts',
				description:
					'The 10 newest articles, answers and ideas of a Zhihu column. Zhihu shows visitors no older ones. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/zhihu/column/posts'),
			},
			{
				name: 'Get Comment Replies',
				value: 'postCommentsReplies',
				action: 'Get zhihu comment replies',
				description:
					'Replies to one comment on a Zhihu answer or article, 20 a page, with likes and who is answered. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/zhihu/post/comments/replies'),
			},
			{
				name: 'Get Pin',
				value: 'pin',
				action: 'Get zhihu pin',
				description:
					'One Zhihu idea (pin, a short post): text, images, dates, like, comment, repost and collect counts and author. A video idea also carries its cover image. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/zhihu/pin'),
			},
			{
				name: 'Get Pin Comments',
				value: 'pinComments',
				action: 'Get zhihu pin comments',
				description:
					"The first 20 comments on a Zhihu idea, in Zhihu's order, with like and reply counts. There are no further pages. 1 credit; nothing found and failed calls are free.",
				routing: request('/api/v1/zhihu/pin/comments'),
			},
			{
				name: 'Get Post',
				value: 'post',
				action: 'Get zhihu post',
				description:
					'One Zhihu answer or article with its full text, date, like, comment and collect counts and author. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/zhihu/post'),
			},
			{
				name: 'Get Post Comments',
				value: 'postComments',
				action: 'Get zhihu post comments',
				description:
					"The first 20 comments on a Zhihu answer or article, in Zhihu's order, with like and reply counts. There are no further pages: read the replies to a comment with post/comments/replies. 1 credit; nothing found and failed calls are free.",
				routing: request('/api/v1/zhihu/post/comments'),
			},
			{
				name: 'Get Profile',
				value: 'profile',
				action: 'Get zhihu profile',
				description:
					'A Zhihu account: name, bio, avatar, follower, answer and article counts and likes received. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/zhihu/profile'),
			},
			{
				name: 'Get Question',
				value: 'question',
				action: 'Get zhihu question',
				description:
					'A Zhihu question: title, description, topics, answer, follower, visit, comment and like counts, dates and who asked it. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/zhihu/question'),
			},
			{
				name: 'Get Question Answers',
				value: 'questionAnswers',
				action: 'Get zhihu question answers',
				description:
					'Top answers to a Zhihu question with full text, likes, comments, collects and thanks. Zhihu shows visitors only a few, often 3 to 5 and never more than 20, and there are no further pages. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/zhihu/question/answers'),
			},
			{
				name: 'Get Question Comments',
				value: 'questionComments',
				action: 'Get zhihu question comments',
				description:
					"Comments on a Zhihu question itself, not on its answers, 10 a page, in Zhihu's order. 1 credit; nothing found and failed calls are free.",
				routing: request('/api/v1/zhihu/question/comments'),
			},
			{
				name: 'Get Question Related',
				value: 'questionRelated',
				action: 'Get zhihu question related',
				description:
					'Up to 5 questions Zhihu shows beside a question, with answer, follower and comment counts. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/zhihu/question/related'),
			},
			{
				name: 'Get Search Suggestions',
				value: 'searchSuggestions',
				action: 'Get zhihu search suggestions',
				description:
					"Up to 10 searches Zhihu suggests while a keyword is typed, in Zhihu's order. 1 credit; nothing found and failed calls are free.",
				routing: request('/api/v1/zhihu/search/suggestions'),
			},
			{
				name: 'Get Suggested Searches',
				value: 'searchDiscover',
				action: 'Get zhihu suggested searches',
				description:
					"About 12 searches from the discover box of Zhihu's search page, in Zhihu's order, with its hot or new label. 1 credit; nothing found and failed calls are free.",
				routing: request('/api/v1/zhihu/search/discover'),
			},
			{
				name: 'Get Trending',
				value: 'trending',
				action: 'Get zhihu trending',
				description:
					"The 30 questions on Zhihu's hot list now, in rank order, with the heat score Zhihu shows and answer and follower counts. 1 credit; nothing found and failed calls are free.",
				routing: request('/api/v1/zhihu/trending'),
			},
			{
				name: 'Get Trending Searches',
				value: 'searchTrending',
				action: 'Get zhihu trending searches',
				description:
					"About 30 searches Zhihu rotates in its search box now, in Zhihu's order, with its hot or new label. 1 credit; nothing found and failed calls are free.",
				routing: request('/api/v1/zhihu/search/trending'),
			},
			{
				name: 'Get User Answers',
				value: 'userAnswers',
				action: 'Get zhihu user answers',
				description:
					'Answers a Zhihu account has written, newest first, 20 a page, with the question title, full text and like and comment counts. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/zhihu/user/answers'),
			},
			{
				name: 'Get User Articles',
				value: 'userArticles',
				action: 'Get zhihu user articles',
				description:
					'Up to 20 articles a Zhihu account has published, with text and like and comment counts. There are no further pages. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/zhihu/user/articles'),
			},
			{
				name: 'Get User Pins',
				value: 'userPins',
				action: 'Get zhihu user pins',
				description:
					"Ideas (pins, Zhihu's short posts) of an account, newest first, 20 a page, with images and like, comment, repost and collect counts. 1 credit; nothing found and failed calls are free.",
				routing: request('/api/v1/zhihu/user/pins'),
			},
			{
				name: 'Search',
				value: 'search',
				action: 'Search zhihu',
				description:
					'Zhihu answers and articles that match a keyword, up to 20 a page, with like, comment and collect counts and the author. Filter by answers or articles and sort by relevance, newest or most liked. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/zhihu/search'),
			},
			{
				name: 'Search Columns',
				value: 'searchColumns',
				action: 'Search zhihu columns',
				description:
					'Zhihu columns (blogs run by one author) that match a keyword, 20 a page, with follower, like and article counts. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/zhihu/search/columns'),
			},
			{
				name: 'Search Ebooks',
				value: 'searchEbooks',
				action: 'Search zhihu ebooks',
				description:
					'Ebooks on Zhihu, and chapters inside them, that match a keyword, about 20 a page, with an extract. type is publication for a whole book and publication_chapter for a chapter. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/zhihu/search/ebooks'),
			},
			{
				name: 'Search Papers',
				value: 'searchPapers',
				action: 'Search zhihu papers',
				description:
					'Chinese journal papers listed on Zhihu that match a keyword, with abstract, authors, keywords, journal, year, volume and issue. The number per page varies. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/zhihu/search/papers'),
			},
			{
				name: 'Search Premium',
				value: 'searchPremium',
				action: 'Search zhihu premium',
				description:
					"Zhihu's paid stories and columns that match a keyword, 20 a page: title, opening lines, the series it belongs to, likes and comments. The paid text itself is not included. Chinese keywords work best. 1 credit; nothing found and failed calls are free.",
				routing: request('/api/v1/zhihu/search/premium'),
			},
			{
				name: 'Search Topics',
				value: 'searchTopics',
				action: 'Search zhihu topics',
				description:
					'Up to 20 Zhihu topics that match a keyword, with follower, question and visit counts. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/zhihu/search/topics'),
			},
			{
				name: 'Search Users',
				value: 'searchUsers',
				action: 'Search zhihu users',
				description:
					'Zhihu accounts that match a name or keyword, 20 a page, with bio, follower, answer and article counts and likes received. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/zhihu/search/users'),
			},
		],
		default: 'search',
	},
];

export const zhihuFields: INodeProperties[] = [
	{
		displayName: 'Article',
		name: 'article',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['zhihu'],
				operation: ['articleEndorsement', 'articleRelated'],
			},
		},
		placeholder: 'https://zhuanlan.zhihu.com/p/582594777',
		description: 'Article ID or link',
		routing: {
			request: {
				body: {
					article: '={{ String($value).trim() || undefined }}',
				},
			},
		},
	},
	{
		displayName: 'Column',
		name: 'column',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['zhihu'],
				operation: ['columnPosts'],
			},
		},
		placeholder: 'pydatalysis',
		description: 'Column ID or link. Find one with search/columns.',
		routing: {
			request: {
				body: {
					column: '={{ String($value).trim() || undefined }}',
				},
			},
		},
	},
	{
		displayName: 'Pin',
		name: 'pin',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['zhihu'],
				operation: ['pin', 'pinComments'],
			},
		},
		placeholder: 'https://www.zhihu.com/pin/2111886344028938886',
		description: "ID or link of an idea, Zhihu's short post",
		routing: {
			request: {
				body: {
					pin: '={{ String($value).trim() || undefined }}',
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
				resource: ['zhihu'],
				operation: ['post', 'postComments', 'postCommentsReplies'],
			},
		},
		placeholder: 'https://www.zhihu.com/question/314817883/answer/619744795',
		description: 'Link of an answer or an article',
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
				resource: ['zhihu'],
				operation: ['postCommentsReplies'],
			},
		},
		placeholder: '606669865',
		description: 'ID of a comment with a reply_count above 0, from post/comments',
		routing: {
			request: {
				body: {
					comment_id: '={{ String($value).trim() || undefined }}',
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
				resource: ['zhihu'],
				operation: ['profile', 'userAnswers', 'userArticles', 'userPins'],
			},
		},
		placeholder: 'hua-wei-62-16',
		description:
			'Zhihu username: the last part of a profile link, or the link itself. Not the display name: find the username with search/users.',
		routing: {
			request: {
				body: {
					username: '={{ String($value).trim() || undefined }}',
				},
			},
		},
	},
	{
		displayName: 'Question',
		name: 'question',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['zhihu'],
				operation: ['question', 'questionAnswers', 'questionComments', 'questionRelated'],
			},
		},
		placeholder: 'https://www.zhihu.com/question/314817883',
		description: 'Question ID or link. A link to one of its answers works too.',
		routing: {
			request: {
				body: {
					question: '={{ String($value).trim() || undefined }}',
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
				resource: ['zhihu'],
				operation: [
					'search',
					'searchColumns',
					'searchEbooks',
					'searchPapers',
					'searchSuggestions',
					'searchTopics',
				],
			},
		},
		placeholder: 'Python',
		routing: {
			request: {
				body: {
					keyword: '={{ String($value).trim() || undefined }}',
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
				resource: ['zhihu'],
				operation: ['searchPremium'],
			},
		},
		placeholder: '悬疑',
		routing: {
			request: {
				body: {
					keyword: '={{ String($value).trim() || undefined }}',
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
				resource: ['zhihu'],
				operation: ['searchUsers'],
			},
		},
		placeholder: 'Huawei',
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
				resource: ['zhihu'],
				operation: [
					'articleRelated',
					'postCommentsReplies',
					'questionComments',
					'searchColumns',
					'searchEbooks',
					'searchPapers',
					'searchPremium',
					'searchUsers',
					'userAnswers',
					'userPins',
				],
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
					'Next_cursor from the previous response, sent with the same parameters within 24 hours',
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
				resource: ['zhihu'],
				operation: ['questionAnswers'],
			},
		},
		placeholder: 'Add Option',
		options: [
			{
				displayName: 'Sort',
				name: 'sort',
				type: 'options',
				default: 'default',
				options: [
					{
						name: 'Default',
						value: 'default',
					},
					{
						name: 'Newest',
						value: 'newest',
					},
				],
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
				resource: ['zhihu'],
				operation: ['search'],
			},
		},
		placeholder: 'Add Option',
		options: [
			{
				displayName: 'Content Type',
				name: 'content_type',
				type: 'options',
				default: 'all',
				options: [
					{
						name: 'All',
						value: 'all',
					},
					{
						name: 'Answer',
						value: 'answer',
					},
					{
						name: 'Article',
						value: 'article',
					},
				],
				routing: {
					request: {
						body: {
							content_type: '={{ $value }}',
						},
					},
				},
			},
			{
				displayName: 'Cursor',
				name: 'cursor',
				type: 'string',
				default: '',
				description:
					'Next_cursor from the previous response, sent with the same parameters within 24 hours',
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
				default: 'relevance',
				options: [
					{
						name: 'Most Liked',
						value: 'most_liked',
					},
					{
						name: 'Newest',
						value: 'newest',
					},
					{
						name: 'Relevance',
						value: 'relevance',
					},
				],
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
];
