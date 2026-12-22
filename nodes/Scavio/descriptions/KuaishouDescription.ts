import type { INodeProperties } from 'n8n-workflow';
import { PREVIOUS_VERSION } from './SocialShared';

// Kuaishou on /api/v2/. No v2 exists for: Get Comment Replies, Get Profile, Get Tag Feed, Get Video Comments, Get Videos Batch, Resolve Share Link, Search Live Streams.
// Operation and parameter names never change: saved workflows depend on them. See SocialShared.ts for the
// parameters that only older workflows use.

// A live read can take up to 90 seconds. body: {} so operations with only optional inputs still post JSON.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 100000, body: {} },
});

export const kuaishouOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['kuaishou'],
			},
		},
		options: [
			{
				name: 'Get Comment Replies',
				value: 'commentReplies',
				action: 'Get kuaishou comment replies',
				description:
					'Get the replies under one root comment on a Kuaishou video, cursor-paginated. Costs 1 credit.',
				routing: {
					request: {
						method: 'POST',
						url: '/api/v1/kuaishou/video/sub-comments',
					},
				},
			},
			{
				name: 'Get Profile',
				value: 'profile',
				action: 'Get a kuaishou profile',
				description:
					"Get a Kuaishou user's profile by user ID. Costs 10 credits, the dearest single-object call on this platform.",
				routing: {
					request: {
						method: 'POST',
						url: '/api/v1/kuaishou/profile',
					},
				},
			},
			{
				name: 'Get Tag Feed',
				value: 'tagFeed',
				action: 'Get a kuaishou tag feed',
				description: 'Get the posts under a Kuaishou hashtag, cursor-paginated. Costs 1 credit.',
				routing: {
					request: {
						method: 'POST',
						url: '/api/v1/kuaishou/tag/feed',
					},
				},
			},
			{
				name: 'Get Trending',
				value: 'trending',
				action: 'Get kuaishou trending boards',
				description:
					'A whole Kuaishou leaderboard, about 50 rows: hot (topics with heat and label), live (streamers with stream title), shopping (selling streamers) or brand (brand accounts). 1 credit. Nothing found, refused inputs and failed calls are free.',
				routing: request(
					'={{ ["music"].includes(String($parameter.board ?? "")) ? "/api/v1/kuaishou/trending" : "/api/v2/kuaishou/trending" }}',
				),
			},
			{
				name: 'Get User Live Status',
				value: 'userLive',
				action: 'Get a kuaishou user live status',
				description:
					"Whether a Kuaishou account is live right now, with its live stream ID, whether it is a shopping stream, and the account's name, bio and avatar. 1 credit. Nothing found, refused inputs and failed calls are free.",
				routing: request('/api/v2/kuaishou/user/live'),
			},
			{
				name: 'Get User Posts',
				value: 'userPosts',
				action: 'Get kuaishou user posts',
				description:
					"An account's videos, newest first, 20 per page. Each video has its ID, link, description, time, duration, view and like counts, cover, play link and author; comment and share counts come from the video endpoint only. The author carries follower and video counts. 1 credit per page. Nothing found, refused inputs and failed calls are free.",
				routing: request('/api/v2/kuaishou/user/posts'),
			},
			{
				name: 'Get Video',
				value: 'video',
				action: 'Get a kuaishou video',
				description:
					'One Kuaishou video by ID or link: description, time, duration, view, like, comment and share counts, cover, play link and author. play_url is a signed file link that expires. 2 credits. Nothing found, refused inputs and failed calls are free.',
				routing: request('/api/v2/kuaishou/video'),
			},
			{
				name: 'Get Video Comments',
				value: 'videoComments',
				action: 'Get kuaishou video comments',
				description: 'Get the comments on a Kuaishou video, cursor-paginated. Costs 1 credit.',
				routing: {
					request: {
						method: 'POST',
						url: '/api/v1/kuaishou/video/comments',
					},
				},
			},
			{
				name: 'Get Videos Batch',
				value: 'videosBatch',
				action: 'Get kuaishou videos in batch',
				description:
					'Costs 40 credits, the dearest call on this platform: get up to 20 Kuaishou videos in one request, priced per call rather than per video. Use Get Video at 2 credits for a single video.',
				routing: {
					request: {
						method: 'POST',
						url: '/api/v1/kuaishou/videos/batch',
					},
				},
			},
			{
				name: 'Resolve Share Link',
				value: 'userResolve',
				action: 'Resolve a kuaishou share link',
				description:
					'Turn a Kuaishou share link into the user ID every other operation takes. Costs 1 credit.',
				routing: {
					request: {
						method: 'POST',
						url: '/api/v1/kuaishou/user/resolve',
					},
				},
			},
			{
				name: 'Search All',
				value: 'search',
				action: 'Search kuaishou',
				description:
					'Search Kuaishou by keyword: up to 20 videos per page. Each video has its ID, link, description, time, duration, view and like counts, cover, play link and author; comment and share counts come from the video endpoint only. 10 credits per page. Nothing found, refused inputs and failed calls are free.',
				routing: request('/api/v2/kuaishou/search'),
			},
			{
				name: 'Search Live Streams',
				value: 'searchLive',
				action: 'Search kuaishou live streams',
				description: 'Search Kuaishou live streams by keyword, cursor-paginated. Costs 10 credits.',
				routing: {
					request: {
						method: 'POST',
						url: '/api/v1/kuaishou/search/live',
					},
				},
			},
			{
				name: 'Search Users',
				value: 'searchUsers',
				action: 'Search kuaishou users',
				description:
					'Search Kuaishou accounts by keyword: numeric user ID, Kuaishou ID, name, bio, gender, verified flag and follower count. Up to 30 per page. 10 credits per page. Nothing found, refused inputs and failed calls are free.',
				routing: request('/api/v2/kuaishou/search/users'),
			},
			{
				name: 'Search Videos',
				value: 'searchVideos',
				action: 'Search kuaishou videos',
				description:
					'Search Kuaishou videos by keyword, up to 20 per page. Each video has its ID, link, description, time, duration, view and like counts, cover, play link and author; comment and share counts come from the video endpoint only. 10 credits per page. Nothing found, refused inputs and failed calls are free.',
				routing: request('/api/v2/kuaishou/search/videos'),
			},
		],
		default: 'search',
	},
];

export const kuaishouFields: INodeProperties[] = [
	{
		displayName: 'Photo ID',
		name: 'photo_id',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['kuaishou'],
				operation: ['commentReplies', 'videoComments'],
			},
		},
		placeholder: '3xf29nztu8ykrvm',
		description: 'Kuaishou photo ID of the video the comments belong to',
		routing: {
			request: {
				body: {
					photo_id: '={{ $value }}',
				},
			},
		},
	},
	{
		displayName: 'Root Comment ID',
		name: 'root_comment_id',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['kuaishou'],
				operation: ['commentReplies'],
			},
		},
		description:
			'ID of the top-level comment whose replies you want, taken from Get Video Comments',
		routing: {
			request: {
				body: {
					root_comment_id: '={{ $value }}',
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
				resource: ['kuaishou'],
				operation: ['profile'],
			},
		},
		placeholder: '3xnhqrvsfvpwqfm',
		description: 'Kuaishou user ID, as returned by Resolve Share Link or Search Users',
		routing: {
			request: {
				body: {
					user_id: '={{ $value }}',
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
				resource: ['kuaishou'],
				operation: ['tagFeed'],
			},
		},
		placeholder: 'travel',
		description: 'Kuaishou hashtag to read, without the leading hash',
		routing: {
			request: {
				body: {
					tag: '={{ $value }}',
				},
			},
		},
	},
	{
		displayName: 'Board',
		name: 'board',
		type: 'options',
		default: 'hot',
		displayOptions: {
			show: {
				resource: ['kuaishou'],
				operation: ['trending'],
			},
		},
		options: [
			{
				name: 'Brand',
				value: 'brand',
			},
			{
				name: 'Hot',
				value: 'hot',
			},
			{
				name: 'Live',
				value: 'live',
			},
			{
				name: 'Music (Previous Version)',
				value: 'music',
				description: PREVIOUS_VERSION,
			},
			{
				name: 'Shopping',
				value: 'shopping',
			},
		],
		description: 'Which leaderboard to read (default hot)',
		routing: {
			request: {
				body: {
					board: '={{ $value }}',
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
				resource: ['kuaishou'],
				operation: ['userLive'],
			},
		},
		placeholder: '3xnhqrvsfvpwqfm',
		description: 'The numeric user ID, as search/users and trending return it',
		routing: {
			request: {
				body: {
					user_id: '={{ $value }}',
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
				resource: ['kuaishou'],
				operation: ['userPosts'],
			},
		},
		placeholder: '3xnhqrvsfvpwqfm',
		description: "The account's user ID: the 3x... ID or the numeric ID.",
		routing: {
			request: {
				body: {
					user_id: '={{ $value }}',
				},
			},
		},
	},
	{
		displayName: 'Lookup By',
		name: 'videoLookup',
		type: 'options',
		default: 'photo_id',
		displayOptions: {
			show: {
				resource: ['kuaishou'],
				operation: ['video'],
			},
		},
		noDataExpression: true,
		options: [
			{
				name: 'Photo ID',
				value: 'photo_id',
			},
			{
				name: 'Video URL',
				value: 'url',
			},
		],
		description: 'Whether to identify the video by its photo ID or by its full URL',
	},
	{
		displayName: 'Photo ID',
		name: 'photo_id',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['kuaishou'],
				operation: ['video'],
				videoLookup: ['photo_id'],
			},
		},
		placeholder: '3xf29nztu8ykrvm',
		description: 'The video ID: 3x... or numeric.',
		routing: {
			request: {
				body: {
					photo_id: '={{ $value }}',
				},
			},
		},
	},
	{
		displayName: 'Video URL',
		name: 'url',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['kuaishou'],
				operation: ['video'],
				videoLookup: ['url'],
			},
		},
		placeholder: 'https://www.kuaishou.com/short-video/3xf29nztu8ykrvm',
		description: 'A kuaishou.com video link, instead of photo_id',
		routing: {
			request: {
				body: {
					url: '={{ $value }}',
				},
			},
		},
	},
	{
		displayName: 'Photo IDs',
		name: 'photo_ids',
		type: 'string',
		required: true,
		default: [],
		displayOptions: {
			show: {
				resource: ['kuaishou'],
				operation: ['videosBatch'],
			},
		},
		typeOptions: {
			multipleValues: true,
			multipleValueButtonText: 'Add Photo ID',
		},
		placeholder: '3xf29nztu8ykrvm',
		description:
			'Kuaishou photo IDs to fetch, 20 at most. The call costs 40 credits whether you send one ID or twenty, and more than twenty is rejected.',
		routing: {
			request: {
				body: {
					photo_ids: '={{ $value }}',
				},
			},
		},
	},
	{
		displayName: 'Share Link',
		name: 'share_link',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['kuaishou'],
				operation: ['userResolve'],
			},
		},
		placeholder: 'https://v.kuaishou.com/AbCdEf',
		description:
			'A kuaishou.com or v.kuaishou.com share link. Kwai international links are not supported and answer with an empty envelope.',
		routing: {
			request: {
				body: {
					share_link: '={{ $value }}',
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
				resource: ['kuaishou'],
				operation: ['search', 'searchLive', 'searchUsers', 'searchVideos'],
			},
		},
		placeholder: 'travel vlog',
		description: 'Search keyword, 200 characters at most',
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
				resource: ['kuaishou'],
				operation: ['commentReplies'],
			},
		},
		placeholder: 'Add Option',
		options: [
			{
				displayName: 'Count',
				name: 'count',
				type: 'number',
				default: 20,
				typeOptions: {
					minValue: 1,
					maxValue: 50,
				},
				description:
					'How many replies to return per call, 1 to 50. Leave this off to take whatever the source site returns.',
				routing: {
					request: {
						body: {
							count: '={{ $value }}',
						},
					},
				},
			},
			{
				displayName: 'Cursor',
				name: 'cursor',
				type: 'string',
				default: '',
				description: 'Pagination cursor, the next_cursor value from the previous response',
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
				resource: ['kuaishou'],
				operation: ['tagFeed', 'videoComments', 'searchLive'],
			},
		},
		placeholder: 'Add Option',
		options: [
			{
				displayName: 'Cursor',
				name: 'cursor',
				type: 'string',
				default: '',
				description: 'Pagination cursor, the next_cursor value from the previous response',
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
				resource: ['kuaishou'],
				operation: ['userPosts', 'search', 'searchUsers', 'searchVideos'],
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
					'The next_cursor from the previous response, sent with the same parameters within 24 hours. Leave out for the first page.',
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
