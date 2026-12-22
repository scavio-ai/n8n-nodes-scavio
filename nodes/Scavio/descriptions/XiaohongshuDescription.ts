import type { INodeProperties } from 'n8n-workflow';

// Xiaohongshu, 18 operations. Texts mirror the API's own request schemas.

// A live read can take up to 90 seconds. body: {} so operations with only optional inputs still post JSON.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 100000, body: {} },
});

export const xiaohongshuOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['xiaohongshu'],
			},
		},
		options: [
			{
				name: 'Get Comment Replies',
				value: 'postCommentsReplies',
				action: 'Get xiaohongshu comment replies',
				description:
					'Replies to one comment on a note, up to 10 a page. Xiaohongshu hides the user IDs here, so authors carry their red_id and name. 4 credits; nothing found and failed calls are free.',
				routing: request('/api/v1/xiaohongshu/post/comments/replies'),
			},
			{
				name: 'Get Hashtag',
				value: 'hashtag',
				action: 'Get xiaohongshu hashtag',
				description:
					'A hashtag topic: name, description, view count and how many notes discuss it. 4 credits; nothing found and failed calls are free.',
				routing: request('/api/v1/xiaohongshu/hashtag'),
			},
			{
				name: 'Get Hashtag Posts',
				value: 'hashtagPosts',
				action: 'Get xiaohongshu hashtag posts',
				description:
					'Notes under a hashtag topic, up to 20 a page, with title, images, date and like count. Other counts and the text are often missing here: post has them. 4 credits; nothing found and failed calls are free.',
				routing: request('/api/v1/xiaohongshu/hashtag/posts'),
			},
			{
				name: 'Get Post',
				value: 'post',
				action: 'Get xiaohongshu post',
				description:
					'One note in full: text, images, topics, like, collect, comment and share counts, and author. For the video file use post/video. 4 credits; nothing found and failed calls are free.',
				routing: request('/api/v1/xiaohongshu/post'),
			},
			{
				name: 'Get Post Comments',
				value: 'postComments',
				action: 'Get xiaohongshu post comments',
				description:
					'Top-level comments on a note, up to 15 a page, with like and reply counts, region, images and the first replies. The default order changes between calls, so pages can repeat or miss a comment: newest is stable. 4 credits; nothing found and failed calls are free.',
				routing: request('/api/v1/xiaohongshu/post/comments'),
			},
			{
				name: 'Get Post Video',
				value: 'postVideo',
				action: 'Get xiaohongshu post video',
				description:
					'The video file of a video note, with its length and size. 4 credits; nothing found and failed calls are free.',
				routing: request('/api/v1/xiaohongshu/post/video'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get xiaohongshu product',
				description:
					'One product in the Xiaohongshu shop: price, stock, units sold, category, images, attributes, and the shop with its rating and sales. 4 credits; nothing found and failed calls are free.',
				routing: request('/api/v1/xiaohongshu/product'),
			},
			{
				name: 'Get Product Reviews',
				value: 'productReviews',
				action: 'Get xiaohongshu product reviews',
				description:
					'Buyer reviews of a product, 20 a page, with product, service and delivery ratings, text, images, tags and the variant bought. created_at is exact to the day. 4 credits; nothing found and failed calls are free.',
				routing: request('/api/v1/xiaohongshu/product/reviews'),
			},
			{
				name: 'Get Profile',
				value: 'profile',
				action: 'Get xiaohongshu profile',
				description:
					'An account: name, bio, avatar, region, follower, following and post counts, and the likes and collects its notes received. 4 credits; nothing found and failed calls are free.',
				routing: request('/api/v1/xiaohongshu/profile'),
			},
			{
				name: 'Get Search Suggestions',
				value: 'searchSuggestions',
				action: 'Get xiaohongshu search suggestions',
				description:
					'What the Xiaohongshu search box suggests for a text, usually 12 to 15 rows. A row of type user is a suggested account and carries it in user. 4 credits; nothing found and failed calls are free.',
				routing: request('/api/v1/xiaohongshu/search/suggestions'),
			},
			{
				name: 'Get Trending',
				value: 'trending',
				action: 'Get xiaohongshu trending',
				description:
					'Notes Xiaohongshu recommends on its explore page right now, about 20 a page, with title, cover and author name. Use post for the counts and the text. 4 credits; nothing found and failed calls are free.',
				routing: request('/api/v1/xiaohongshu/trending'),
			},
			{
				name: 'Get Trending Searches',
				value: 'trendingSearches',
				action: 'Get xiaohongshu trending searches',
				description:
					'The Xiaohongshu hot search list: usually 20 terms in rank order, with the heat figure the site shows. Refreshed about once an hour. 4 credits; nothing found and failed calls are free.',
				routing: request('/api/v1/xiaohongshu/trending/searches'),
			},
			{
				name: 'Get User Followers',
				value: 'userFollowers',
				action: 'Get xiaohongshu user followers',
				description:
					'Accounts that follow an account, up to 20 a page. Many accounts hide this list, and the answer is then empty. 4 credits; nothing found and failed calls are free.',
				routing: request('/api/v1/xiaohongshu/user/followers'),
			},
			{
				name: 'Get User Following',
				value: 'userFollowing',
				action: 'Get xiaohongshu user following',
				description:
					'Accounts an account follows, up to 20 a page, with bio and verification. Many accounts hide this list, and the answer is then empty. 4 credits; nothing found and failed calls are free.',
				routing: request('/api/v1/xiaohongshu/user/following'),
			},
			{
				name: 'Get User Posts',
				value: 'userPosts',
				action: 'Get xiaohongshu user posts',
				description:
					"An account's notes, pinned ones first, 20 or more a page, with title, cover, date and like count. Xiaohongshu leaves the other counts and the text out of this list: post has them. 4 credits; nothing found and failed calls are free.",
				routing: request('/api/v1/xiaohongshu/user/posts'),
			},
			{
				name: 'Search',
				value: 'search',
				action: 'Search xiaohongshu',
				description:
					'Xiaohongshu (RedNote) notes that match a keyword, up to 20 a page, with like, collect, comment and share counts, images and author. The text can be cut short: post has it in full. 4 credits; nothing found and failed calls are free.',
				routing: request('/api/v1/xiaohongshu/search'),
			},
			{
				name: 'Search Products',
				value: 'searchProducts',
				action: 'Search xiaohongshu products',
				description:
					'Products in the Xiaohongshu shop that match a keyword, up to 20 a page, with price, stock, units sold and shop. 4 credits; nothing found and failed calls are free.',
				routing: request('/api/v1/xiaohongshu/search/products'),
			},
			{
				name: 'Search Users',
				value: 'searchUsers',
				action: 'Search xiaohongshu users',
				description:
					'Accounts that match a keyword, up to 20 a page, with their verification. 4 credits; nothing found and failed calls are free.',
				routing: request('/api/v1/xiaohongshu/search/users'),
			},
		],
		default: 'search',
	},
];

export const xiaohongshuFields: INodeProperties[] = [
	{
		displayName: 'Topic ID',
		name: 'topic_id',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['xiaohongshu'],
				operation: ['hashtag', 'hashtagPosts'],
			},
		},
		placeholder: '56b1e6a414de41130754fc08',
		description: 'Topic ID from the topics of a post, or a topic link',
		routing: {
			request: {
				body: {
					topic_id: '={{ String($value).trim() || undefined }}',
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
				resource: ['xiaohongshu'],
				operation: ['post', 'postComments', 'postCommentsReplies'],
			},
		},
		placeholder: 'https://www.xiaohongshu.com/explore/6b0a6ee3000000002501d310',
		description:
			'Note link, share link (xhslink.com) or note ID. Send a link from our responses unchanged, with its xsec_token.',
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
				resource: ['xiaohongshu'],
				operation: ['postCommentsReplies'],
			},
		},
		placeholder: '6b0a6ef4000000002d01218d',
		description: 'ID of a comment from post/comments of the same note',
		routing: {
			request: {
				body: {
					comment_id: '={{ String($value).trim() || undefined }}',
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
				resource: ['xiaohongshu'],
				operation: ['postVideo'],
			},
		},
		placeholder: 'https://www.xiaohongshu.com/explore/6b09c7b1000000002a029cb7',
		description:
			'Note link, share link (xhslink.com) or note ID. Send a link from our responses unchanged, with its xsec_token.',
		routing: {
			request: {
				body: {
					url: '={{ String($value).trim() || undefined }}',
				},
			},
		},
	},
	{
		displayName: 'Product ID',
		name: 'product_id',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['xiaohongshu'],
				operation: ['product', 'productReviews'],
			},
		},
		placeholder: '67f24b49ee8f09000139bcd8',
		description: 'Product ID from search/products, or a product link',
		routing: {
			request: {
				body: {
					product_id: '={{ String($value).trim() || undefined }}',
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
				resource: ['xiaohongshu'],
				operation: ['profile', 'userFollowers', 'userPosts'],
			},
		},
		placeholder: '5c908b6d00000000100287d3',
		description: 'User ID or profile link',
		routing: {
			request: {
				body: {
					user_id: '={{ String($value).trim() || undefined }}',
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
				resource: ['xiaohongshu'],
				operation: ['search', 'searchUsers'],
			},
		},
		placeholder: 'starbucks',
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
				resource: ['xiaohongshu'],
				operation: ['searchProducts'],
			},
		},
		placeholder: 'sunscreen',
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
				resource: ['xiaohongshu'],
				operation: ['searchSuggestions'],
			},
		},
		placeholder: 'iphone',
		routing: {
			request: {
				body: {
					keyword: '={{ String($value).trim() || undefined }}',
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
				resource: ['xiaohongshu'],
				operation: ['userFollowing'],
			},
		},
		placeholder: '63fc9210000000001002a65d',
		description: 'User ID or profile link',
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
				resource: ['xiaohongshu'],
				operation: ['hashtagPosts'],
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
				default: 'newest',
				options: [
					{
						name: 'Newest',
						value: 'newest',
					},
					{
						name: 'Popular',
						value: 'popular',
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
				resource: ['xiaohongshu'],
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
						name: 'Most Liked',
						value: 'most_liked',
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
				resource: ['xiaohongshu'],
				operation: [
					'postCommentsReplies',
					'searchProducts',
					'trending',
					'userFollowers',
					'userFollowing',
					'userPosts',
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
				resource: ['xiaohongshu'],
				operation: ['productReviews'],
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
				resource: ['xiaohongshu'],
				operation: ['search'],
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
				displayName: 'Published',
				name: 'published',
				type: 'options',
				default: 'any_time',
				options: [
					{
						name: 'Any Time',
						value: 'any_time',
					},
					{
						name: 'Last 1 Year',
						value: 'last_1_year',
					},
					{
						name: 'Last 24 Hours',
						value: 'last_24_hours',
					},
					{
						name: 'Last 30 Days',
						value: 'last_30_days',
					},
					{
						name: 'Last 6 Months',
						value: 'last_6_months',
					},
					{
						name: 'Last 7 Days',
						value: 'last_7_days',
					},
				],
				description: 'When the note was published',
				routing: {
					request: {
						body: {
							published: '={{ $value }}',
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
						name: 'Most Collected',
						value: 'most_collected',
					},
					{
						name: 'Most Commented',
						value: 'most_commented',
					},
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
			{
				displayName: 'Type',
				name: 'type',
				type: 'options',
				default: 'all',
				options: [
					{
						name: 'All',
						value: 'all',
					},
					{
						name: 'Image',
						value: 'image',
					},
					{
						name: 'Video',
						value: 'video',
					},
				],
				description: 'Image notes, video notes or both',
				routing: {
					request: {
						body: {
							type: '={{ $value }}',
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
				resource: ['xiaohongshu'],
				operation: ['searchUsers'],
			},
		},
		placeholder: 'Add Option',
		options: [
			{
				displayName: 'Account Type',
				name: 'account_type',
				type: 'options',
				default: 'general',
				options: [
					{
						name: 'Business',
						value: 'business',
					},
					{
						name: 'General',
						value: 'general',
					},
					{
						name: 'Verified Individual',
						value: 'verified_individual',
					},
				],
				description:
					'Unverified accounts, verified people or verified businesses. All when left out.',
				routing: {
					request: {
						body: {
							account_type: '={{ $value }}',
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
				displayName: 'Follower Range',
				name: 'follower_range',
				type: 'options',
				default: 'under_100',
				options: [
					{
						name: '100 To 1k',
						value: '100_to_1k',
					},
					{
						name: '10k To 100k',
						value: '10k_to_100k',
					},
					{
						name: '1k To 10k',
						value: '1k_to_10k',
					},
					{
						name: 'Over 100k',
						value: 'over_100k',
					},
					{
						name: 'Under 100',
						value: 'under_100',
					},
				],
				routing: {
					request: {
						body: {
							follower_range: '={{ $value }}',
						},
					},
				},
			},
		],
	},
];
