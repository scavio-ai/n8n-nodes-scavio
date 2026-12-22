import type { INodeProperties } from 'n8n-workflow';
import { NOT_USED, PREVIOUS_VERSION } from './SocialShared';

// Instagram on /api/v2/. No v2 exists for: Get Similar Accounts, Get User Tagged, Search Locations, Search Music, Search Reels, Search Users.
// Operation and parameter names never change: saved workflows depend on them. See SocialShared.ts for the
// parameters that only older workflows use.

// A live read can take up to 90 seconds. body: {} so operations with only optional inputs still post JSON.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 100000, body: {} },
});

export const instagramOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['instagram'],
			},
		},
		options: [
			{
				name: 'Get Comment Replies',
				value: 'commentReplies',
				action: 'Get instagram comment replies',
				description:
					"Replies to one comment, by the post's media_id, URL or shortcode and the comment_id. Page with next_cursor. 2 credits per page. Nothing found and failed calls are free.",
				routing: request('/api/v2/instagram/post/comments/replies'),
			},
			{
				name: 'Get Highlight Stories',
				value: 'highlightStories',
				action: 'Get instagram highlight stories',
				description:
					'Every story saved in one highlight, with media URLs, links and duration. 2 credits. Nothing found and failed calls are free.',
				routing: request('/api/v2/instagram/highlight/stories'),
			},
			{
				name: 'Get Music Posts',
				value: 'musicPosts',
				action: 'Get instagram music posts',
				description:
					"Reels that use one audio track, plus the track's title, artist and total reel count. Page with next_cursor. 1 credit per page. Nothing found and failed calls are free.",
				routing: request('/api/v2/instagram/music/posts'),
			},
			{
				name: 'Get Post',
				value: 'post',
				action: 'Get an instagram post',
				description:
					'One Instagram post or reel by URL, shortcode or media_id: caption, counts, media URLs, hashtags, author and top comments. 2 credits. Nothing found and failed calls are free.',
				routing: request('/api/v2/instagram/post'),
			},
			{
				name: 'Get Post Comments',
				value: 'postComments',
				action: 'Get instagram post comments',
				description:
					'Comments on a post or reel: text, likes, reply count, time and author. Page with next_cursor. 2 credits per page. Nothing found and failed calls are free.',
				routing: request(
					'={{ ![""].includes(String($parameter.additionalOptions?.sort_order ?? "")) ? "/api/v1/instagram/post/comments" : "/api/v2/instagram/post/comments" }}',
				),
			},
			{
				name: 'Get Post Likers',
				value: 'postLikers',
				action: 'Get instagram post likers',
				description:
					'Accounts that liked a post (Instagram shows about 100) and its total like count. Page with next_cursor. 2 credits per page. Nothing found and failed calls are free.',
				routing: request('/api/v2/instagram/post/likers'),
			},
			{
				name: 'Get Profile',
				value: 'profile',
				action: 'Get an instagram profile',
				description:
					'One Instagram account by username or user_id: name, bio, links, follower, following and post counts, verified, private and business flags, and recent posts (by username). 1 credit. Nothing found and failed calls are free.',
				routing: request('/api/v2/instagram/profile'),
			},
			{
				name: 'Get Similar Accounts',
				value: 'userSimilar',
				action: 'Get instagram similar accounts',
				description:
					'List accounts similar to an Instagram user. Available for most creator accounts; some brand accounts return none. Costs 2 credits.',
				routing: {
					request: {
						method: 'POST',
						url: '/api/v1/instagram/user/similar',
					},
				},
			},
			{
				name: 'Get User Followers',
				value: 'userFollowers',
				action: 'Get instagram user followers',
				description:
					'Accounts that follow an account, about 50 per page. Instagram shows only part of a large follower list. Page with next_cursor. 2 credits per page. Nothing found and failed calls are free.',
				routing: request('/api/v2/instagram/user/followers'),
			},
			{
				name: 'Get User Followings',
				value: 'userFollowings',
				action: 'Get instagram user followings',
				description:
					'Accounts an account follows, about 50 per page. Page with next_cursor. 2 credits per page. Nothing found and failed calls are free.',
				routing: request('/api/v2/instagram/user/followings'),
			},
			{
				name: 'Get User Highlights',
				value: 'userHighlights',
				action: 'Get instagram user highlights',
				description:
					"An account's story highlights: ID, title, cover and link. 2 credits. Nothing found and failed calls are free.",
				routing: request('/api/v2/instagram/user/highlights'),
			},
			{
				name: 'Get User Posts',
				value: 'userPosts',
				action: 'Get instagram user posts',
				description:
					"An account's posts, newest first, about 30 per page: caption, counts, media URLs, carousel items, music and location. Page with next_cursor. 2 credits per page. Nothing found and failed calls are free.",
				routing: request('/api/v2/instagram/user/posts'),
			},
			{
				name: 'Get User Reels',
				value: 'userReels',
				action: 'Get instagram user reels',
				description:
					"An account's Reels, 12 per page: caption, plays, likes, comments, duration, video URL and music. Page with next_cursor. 1 credit per page. Nothing found and failed calls are free.",
				routing: request('/api/v2/instagram/user/reels'),
			},
			{
				name: 'Get User Stories',
				value: 'userStories',
				action: 'Get instagram user stories',
				description:
					"An account's stories that are live now (posted in the last 24 hours), with media URLs. 2 credits. Nothing found and failed calls are free.",
				routing: request('/api/v2/instagram/user/stories'),
			},
			{
				name: 'Get User Tagged',
				value: 'userTagged',
				action: 'Get instagram user tagged posts',
				description:
					'List posts an Instagram user is tagged in. Costs 1 credit (2 the first time a username is looked up).',
				routing: {
					request: {
						method: 'POST',
						url: '/api/v1/instagram/user/tagged',
					},
				},
			},
			{
				name: 'Search Hashtags',
				value: 'searchHashtags',
				action: 'Search instagram hashtags',
				description:
					'Hashtags Instagram suggests for a keyword, up to about 15, with post counts. 2 credits. Nothing found and failed calls are free.',
				routing: request(
					'={{ ![""].includes(String($parameter.additionalOptions?.cursor ?? "")) ? "/api/v1/instagram/search/hashtags" : "/api/v2/instagram/search/hashtags" }}',
				),
			},
			{
				name: 'Search Locations',
				value: 'searchLocations',
				action: 'Search instagram locations',
				description:
					'Search Instagram places by name: location ID, name, address and coordinates. Costs 2 credits.',
				routing: {
					request: {
						method: 'POST',
						url: '/api/v1/instagram/search/locations',
					},
				},
			},
			{
				name: 'Search Music',
				value: 'searchMusic',
				action: 'Search instagram music',
				description:
					'Search Instagram audio tracks by song or artist; returns the music ID Get Music Posts takes. Costs 2 credits.',
				routing: {
					request: {
						method: 'POST',
						url: '/api/v1/instagram/search/music',
					},
				},
			},
			{
				name: 'Search Reels',
				value: 'searchReels',
				action: 'Search instagram reels',
				description:
					'Search Instagram Reels by keyword, with pagination. Costs 2 credits per page.',
				routing: {
					request: {
						method: 'POST',
						url: '/api/v1/instagram/search/reels',
					},
				},
			},
			{
				name: 'Search Users',
				value: 'searchUsers',
				action: 'Search instagram users',
				description:
					'Search Instagram users by keyword. Costs 2 credits; a request with a cursor costs 8.',
				routing: {
					request: {
						method: 'POST',
						url: '/api/v1/instagram/search/users',
					},
				},
			},
		],
		default: 'profile',
	},
];

export const instagramFields: INodeProperties[] = [
	{
		displayName: 'Shortcode',
		name: 'shortcode',
		type: 'string',
		default: '',
		displayOptions: {
			show: {
				resource: ['instagram'],
				operation: ['commentReplies'],
			},
		},
		placeholder: 'Dg9JAcch-b6',
		description: 'Post shortcode, instead of URL',
		routing: {
			request: {
				body: {
					shortcode: '={{ String($value).trim() || undefined }}',
				},
			},
		},
	},
	{
		displayName: 'URL',
		name: 'url',
		type: 'string',
		default: '',
		displayOptions: {
			show: {
				resource: ['instagram'],
				operation: ['commentReplies'],
			},
		},
		placeholder: 'https://www.instagram.com/p/Dg9JAcch-b6/',
		description: 'Post or reel link',
		routing: {
			request: {
				body: {
					url: '={{ String($value).trim() || undefined }}',
				},
			},
		},
	},
	{
		displayName: 'Media ID',
		name: 'media_id',
		type: 'string',
		default: '',
		displayOptions: {
			show: {
				resource: ['instagram'],
				operation: ['commentReplies', 'post'],
			},
		},
		placeholder: '3123456789012345678',
		description: "Numeric media ID (the post's ID), instead of URL",
		routing: {
			request: {
				body: {
					media_id: '={{ String($value).trim() || undefined }}',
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
				resource: ['instagram'],
				operation: ['commentReplies'],
			},
		},
		placeholder: '17900000000000000',
		description: 'ID of a comment from /post/comments',
		routing: {
			request: {
				body: {
					comment_id: '={{ $value }}',
				},
			},
		},
	},
	{
		displayName: 'Highlight ID',
		name: 'highlight_id',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['instagram'],
				operation: ['highlightStories'],
			},
		},
		placeholder: 'highlight:18149897764550869',
		description: 'Highlight ID from /user/highlights (with or without the highlight: prefix)',
		routing: {
			request: {
				body: {
					highlight_id: '={{ $value }}',
				},
			},
		},
	},
	{
		displayName: 'Music ID',
		name: 'music_id',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['instagram'],
				operation: ['musicPosts'],
			},
		},
		placeholder: '1747512212697470',
		description: 'Audio ID, as in the audio link instagram.com/reels/audio/&lt;ID&gt;/',
		routing: {
			request: {
				body: {
					music_id: '={{ $value }}',
				},
			},
		},
	},
	{
		displayName: 'URL',
		name: 'url',
		type: 'string',
		default: '',
		displayOptions: {
			show: {
				resource: ['instagram'],
				operation: ['post', 'postComments', 'postLikers'],
			},
		},
		placeholder: 'https://www.instagram.com/p/ABC123/',
		description: 'Post or reel link',
		routing: {
			request: {
				body: {
					url: '={{ String($value).trim() || undefined }}',
				},
			},
		},
	},
	{
		displayName: 'Shortcode',
		name: 'shortcode',
		type: 'string',
		default: '',
		displayOptions: {
			show: {
				resource: ['instagram'],
				operation: ['post', 'postComments', 'postLikers'],
			},
		},
		placeholder: 'ABC123',
		description: 'Post shortcode, instead of URL',
		routing: {
			request: {
				body: {
					shortcode: '={{ String($value).trim() || undefined }}',
				},
			},
		},
	},
	{
		displayName: 'Username',
		name: 'username',
		type: 'string',
		default: '',
		displayOptions: {
			show: {
				resource: ['instagram'],
				operation: [
					'profile',
					'userFollowers',
					'userFollowings',
					'userHighlights',
					'userPosts',
					'userReels',
					'userStories',
				],
			},
		},
		placeholder: 'instagram',
		description: 'Instagram username, with or without @, or a profile link',
		routing: {
			request: {
				body: {
					username: '={{ String($value).trim() || undefined }}',
				},
			},
		},
	},
	{
		displayName: 'User ID',
		name: 'user_id',
		type: 'string',
		default: '',
		displayOptions: {
			show: {
				resource: ['instagram'],
				operation: [
					'profile',
					'userFollowers',
					'userFollowings',
					'userHighlights',
					'userPosts',
					'userReels',
					'userStories',
				],
			},
		},
		placeholder: '25025320',
		description: 'Numeric Instagram user ID, instead of username',
		routing: {
			request: {
				body: {
					user_id: '={{ String($value).trim() || undefined }}',
				},
			},
		},
	},
	{
		displayName: 'Username',
		name: 'username',
		type: 'string',
		default: '',
		displayOptions: {
			show: {
				resource: ['instagram'],
				operation: ['userSimilar', 'userTagged'],
			},
		},
		placeholder: 'instagram',
		description: 'Instagram username (without @). Either username or User ID is required.',
		routing: {
			request: {
				body: {
					username: '={{ $value }}',
				},
			},
		},
	},
	{
		displayName: 'User ID',
		name: 'user_id',
		type: 'string',
		default: '',
		displayOptions: {
			show: {
				resource: ['instagram'],
				operation: ['userSimilar', 'userTagged'],
			},
		},
		placeholder: '25025320',
		description: 'The Instagram user ID. Either username or User ID is required.',
		routing: {
			request: {
				body: {
					user_id: '={{ $value }}',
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
				resource: ['instagram'],
				operation: [
					'searchHashtags',
					'searchLocations',
					'searchMusic',
					'searchReels',
					'searchUsers',
				],
			},
		},
		placeholder: 'travel',
		description:
			'Search keyword. For Search Music, a song or artist; for Search Locations, a place name.',
		routing: {
			request: {
				body: {
					keyword: '={{ $value }}',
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
				resource: ['instagram'],
				operation: ['commentReplies', 'musicPosts', 'postLikers'],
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
				resource: ['instagram'],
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
				displayName: 'Sort Order (Previous Version)',
				name: 'sort_order',
				type: 'options',
				default: 'popular',
				options: [
					{
						name: 'Popular',
						value: 'popular',
					},
					{
						name: 'Newest',
						value: 'newest',
					},
				],
				routing: {
					request: {
						body: {
							sort_order: '={{ [""].includes(String($value)) ? undefined : $value }}',
						},
					},
				},
				description: PREVIOUS_VERSION,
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
				resource: ['instagram'],
				operation: ['userFollowers', 'userFollowings', 'userPosts', 'userReels'],
			},
		},
		placeholder: 'Add Option',
		options: [
			{
				displayName: 'Count (No Longer Used)',
				name: 'count',
				type: 'number',
				default: 12,
				description: NOT_USED,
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
		],
	},
	{
		displayName: 'Additional Options',
		name: 'additionalOptions',
		type: 'collection',
		default: {},
		displayOptions: {
			show: {
				resource: ['instagram'],
				operation: ['userTagged'],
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
				displayName: 'Count',
				name: 'count',
				type: 'number',
				default: 12,
				typeOptions: {
					minValue: 1,
					maxValue: 50,
				},
				description: 'Number of items to return (1-50)',
				routing: {
					request: {
						body: {
							count: '={{ $value }}',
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
				resource: ['instagram'],
				operation: ['searchHashtags'],
			},
		},
		placeholder: 'Add Option',
		options: [
			{
				displayName: 'Cursor (Previous Version)',
				name: 'cursor',
				type: 'string',
				default: '',
				description: PREVIOUS_VERSION,
				routing: {
					request: {
						body: {
							cursor: '={{ [""].includes(String($value)) ? undefined : $value }}',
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
				resource: ['instagram'],
				operation: ['searchReels'],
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
					'Pagination cursor from a previous response: pagination_token for Search Reels, paging_info.max_id for Get Music Posts',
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
	{
		displayName: 'Additional Options',
		name: 'additionalOptions',
		type: 'collection',
		default: {},
		displayOptions: {
			show: {
				resource: ['instagram'],
				operation: ['searchUsers'],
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
					'Rank token from a previous response. A request with a cursor costs 8 credits instead of 2.',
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
