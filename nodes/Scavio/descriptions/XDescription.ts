import type { INodeProperties } from 'n8n-workflow';
import { PREVIOUS_VERSION } from './SocialShared';

// X on /api/v2/. No v2 exists for: Get Tweet Comments, Get Tweet Retweeters, Get User Followers, Get User Followings, Get User Replies, Search Communities.
// Operation and parameter names never change: saved workflows depend on them. See SocialShared.ts for the
// parameters that only older workflows use.

// A live read can take up to 90 seconds. body: {} so operations with only optional inputs still post JSON.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 100000, body: {} },
});

export const xOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['x'],
			},
		},
		options: [
			{
				name: 'Get Community',
				value: 'community',
				action: 'Get an X community',
				description:
					'Details for an X Community: name, description, creation date, member count, topic and rules. 1 credit; nothing found is free.',
				routing: request('/api/v2/x/community'),
			},
			{
				name: 'Get Community Tweets',
				value: 'communityTweets',
				action: 'Get X community tweets',
				description:
					'Posts in an X Community, newest first, with pagination. 1 credit; nothing found is free.',
				routing: request(
					'={{ ["Relevance"].includes(String($parameter.additionalOptions?.ranking ?? "")) ? "/api/v1/x/community/tweets" : "/api/v2/x/community/tweets" }}',
				),
			},
			{
				name: 'Get Trending',
				value: 'trending',
				action: 'Get X trending topics',
				description:
					'Trending topics for a country, in rank order. 1 credit; nothing found is free.',
				routing: request('/api/v2/x/trending'),
			},
			{
				name: 'Get Tweet',
				value: 'tweet',
				action: 'Get a tweet',
				description: 'Full details for a single tweet. 1 credit; nothing found is free.',
				routing: request('/api/v2/x/tweet'),
			},
			{
				name: 'Get Tweet Comments',
				value: 'tweetComments',
				action: 'Get tweet comments',
				description: 'Get replies to a tweet, ranked or chronological',
				routing: {
					request: {
						method: 'POST',
						url: '/api/v1/x/tweet/comments',
					},
				},
			},
			{
				name: 'Get Tweet Retweeters',
				value: 'tweetRetweeters',
				action: 'Get tweet retweeters',
				description: 'Get the users who retweeted a tweet',
				routing: {
					request: {
						method: 'POST',
						url: '/api/v1/x/tweet/retweeters',
					},
				},
			},
			{
				name: 'Get User',
				value: 'user',
				action: 'Get an X user',
				description: 'Profile details for a user. 1 credit; nothing found is free.',
				routing: request('/api/v2/x/user'),
			},
			{
				name: 'Get User Followers',
				value: 'userFollowers',
				action: 'Get X user followers',
				description: "Get a user's followers",
				routing: {
					request: {
						method: 'POST',
						url: '/api/v1/x/user/followers',
					},
				},
			},
			{
				name: 'Get User Followings',
				value: 'userFollowings',
				action: 'Get X user followings',
				description: 'Get the accounts a user follows',
				routing: {
					request: {
						method: 'POST',
						url: '/api/v1/x/user/followings',
					},
				},
			},
			{
				name: 'Get User Media',
				value: 'userMedia',
				action: 'Get X user media',
				description: "A user's media tweets. 1 credit; nothing found is free.",
				routing: request('/api/v2/x/user/media'),
			},
			{
				name: 'Get User Replies',
				value: 'userReplies',
				action: 'Get X user replies',
				description: "Get a user's tweets and replies",
				routing: {
					request: {
						method: 'POST',
						url: '/api/v1/x/user/replies',
					},
				},
			},
			{
				name: 'Get User Tweets',
				value: 'userTweets',
				action: 'Get X user tweets',
				description:
					"A user's tweets, with the pinned tweet on its own. 1 credit; nothing found is free.",
				routing: request('/api/v2/x/user/tweets'),
			},
			{
				name: 'Search',
				value: 'search',
				action: 'Search X',
				description: 'Search tweets and people. 1 credit; nothing found is free.',
				routing: request('/api/v2/x/search'),
			},
			{
				name: 'Search Communities',
				value: 'searchCommunities',
				action: 'Search X communities',
				description:
					'Find X Communities by keyword, with member counts, topic and NSFW flag. Costs 1 credit.',
				routing: {
					request: {
						method: 'POST',
						url: '/api/v1/x/search/communities',
					},
				},
			},
		],
		default: 'search',
	},
];

export const xFields: INodeProperties[] = [
	{
		displayName: 'Community ID',
		name: 'community_id',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['x'],
				operation: ['community', 'communityTweets'],
			},
		},
		placeholder: '1508567430188126209',
		description: 'The numeric X Community ID (community_id from Search Communities)',
		routing: {
			request: {
				body: {
					community_id: '={{ $value }}',
				},
			},
		},
	},
	{
		displayName: 'Country',
		name: 'country',
		type: 'string',
		default: 'UnitedStates',
		displayOptions: {
			show: {
				resource: ['x'],
				operation: ['trending'],
			},
		},
		placeholder: 'UnitedStates',
		description: 'Country name (default UnitedStates), Worldwide, or a two-letter code',
		routing: {
			request: {
				body: {
					country: '={{ String($value).trim() || undefined }}',
				},
			},
		},
	},
	{
		displayName: 'Tweet ID',
		name: 'tweet_id',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['x'],
				operation: ['tweet'],
			},
		},
		placeholder: '1808168603721650364',
		description: 'A numeric tweet ID or a tweet link',
		routing: {
			request: {
				body: {
					tweet_id: '={{ $value }}',
				},
			},
		},
	},
	{
		displayName: 'Tweet ID',
		name: 'tweet_id',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['x'],
				operation: ['tweetComments', 'tweetRetweeters'],
			},
		},
		placeholder: '1808168603721650364',
		description: 'The numeric ID of the tweet',
		routing: {
			request: {
				body: {
					tweet_id: '={{ $value }}',
				},
			},
		},
	},
	{
		displayName: 'Screen Name',
		name: 'screen_name',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['x'],
				operation: ['user', 'userMedia', 'userTweets'],
			},
		},
		placeholder: 'elonmusk',
		description: 'An X handle (without @)',
		routing: {
			request: {
				body: {
					screen_name: '={{ $value }}',
				},
			},
		},
	},
	{
		displayName: 'Screen Name',
		name: 'screen_name',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['x'],
				operation: ['userFollowers', 'userFollowings', 'userReplies'],
			},
		},
		placeholder: 'elonmusk',
		description: 'An X handle without the leading @',
		routing: {
			request: {
				body: {
					screen_name: '={{ $value }}',
				},
			},
		},
	},
	{
		displayName: 'Search',
		name: 'search',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['x'],
				operation: ['search'],
			},
		},
		placeholder: 'artificial intelligence',
		description: 'X search query',
		routing: {
			request: {
				body: {
					search: '={{ $value }}',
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
				resource: ['x'],
				operation: ['searchCommunities'],
			},
		},
		placeholder: 'crypto',
		description: 'Community search keyword',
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
				resource: ['x'],
				operation: ['communityTweets'],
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
				displayName: 'Ranking',
				name: 'ranking',
				type: 'options',
				default: 'Recency',
				options: [
					{
						name: 'Recency',
						value: 'Recency',
					},
					{
						name: 'Relevance (Previous Version)',
						value: 'Relevance',
						description: PREVIOUS_VERSION,
					},
				],
				description: 'Recency (newest first) is the only order',
				routing: {
					request: {
						body: {
							ranking: '={{ $value }}',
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
				resource: ['x'],
				operation: ['tweetComments'],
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
				displayName: 'Rank',
				name: 'rank',
				type: 'options',
				default: 'top',
				options: [
					{
						name: 'Latest (Chronological)',
						value: 'latest',
					},
					{
						name: 'Top (Ranked)',
						value: 'top',
					},
				],
				routing: {
					request: {
						body: {
							rank: '={{ $value }}',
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
				resource: ['x'],
				operation: [
					'tweetRetweeters',
					'userFollowers',
					'userFollowings',
					'userReplies',
					'searchCommunities',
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
				description: 'Pagination cursor returned from a previous response',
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
				resource: ['x'],
				operation: ['userMedia', 'userTweets'],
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
				resource: ['x'],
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
				displayName: 'Search Type',
				name: 'search_type',
				type: 'options',
				default: 'Top',
				options: [
					{
						name: 'Latest',
						value: 'Latest',
					},
					{
						name: 'People',
						value: 'People',
					},
					{
						name: 'Photos',
						value: 'Photos',
					},
					{
						name: 'Top',
						value: 'Top',
					},
					{
						name: 'Videos',
						value: 'Videos',
					},
				],
				description:
					'Result category (default Top). Latest returns recent posts sorted newest first within each page. People returns one row per account, with the account in `author`.',
				routing: {
					request: {
						body: {
							search_type: '={{ $value }}',
						},
					},
				},
			},
		],
	},
];
