import type { INodeProperties } from 'n8n-workflow';
import { NOT_USED, PREVIOUS_VERSION } from './SocialShared';

// Douyin on /api/v2/. No v2 exists for: Get Hashtag, Get Hashtag Videos, Get Live Room, Get User Followers, Get User Following, Get User Likes, Get User Live, Get Video Statistics, Search Hashtags, Search Live, Search Users.
// Operation and parameter names never change: saved workflows depend on them. See SocialShared.ts for the
// parameters that only older workflows use.

// A live read can take up to 90 seconds. body: {} so operations with only optional inputs still post JSON.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 100000, body: {} },
});

export const douyinOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['douyin'],
			},
		},
		options: [
			{
				name: 'Get Comment Replies',
				value: 'getCommentReplies',
				action: 'Get douyin comment replies',
				description: 'Replies under a comment, up to 20 a page. 1 credit; nothing found is free.',
				routing: request('/api/v2/douyin/video/comment-replies'),
			},
			{
				name: 'Get Hashtag',
				value: 'getHashtag',
				action: 'Get a douyin hashtag',
				description: 'Get details for a Douyin hashtag by ID. Costs 1 credit.',
				routing: {
					request: {
						method: 'POST',
						url: '/api/v1/douyin/hashtag',
					},
				},
			},
			{
				name: 'Get Hashtag Videos',
				value: 'getHashtagVideos',
				action: 'Get douyin hashtag videos',
				description: 'Get videos under a Douyin hashtag. Costs 1 credit.',
				routing: {
					request: {
						method: 'POST',
						url: '/api/v1/douyin/hashtag/videos',
					},
				},
			},
			{
				name: 'Get Home Feed',
				value: 'getHomeFeed',
				action: 'Get douyin home feed',
				description: 'The recommended home feed. 1 credit; nothing found is free.',
				routing: request(
					'={{ !["","0"].includes(String($parameter.additionalOptions?.refresh_index ?? "")) ? "/api/v1/douyin/home-feed" : "/api/v2/douyin/home-feed" }}',
				),
			},
			{
				name: 'Get Live Room',
				value: 'getLiveRoom',
				action: 'Get a douyin live room',
				description:
					'Get live room detail (title, status, viewers, stream URLs, anchor) by web_rid or live.douyin.com URL. Costs 1 credit.',
				routing: {
					request: {
						method: 'POST',
						url: '/api/v1/douyin/live/room',
					},
				},
			},
			{
				name: 'Get Music',
				value: 'getMusic',
				action: 'Get douyin music detail',
				description: 'Details for a sound. 1 credit; nothing found is free.',
				routing: request('/api/v2/douyin/music'),
			},
			{
				name: 'Get Music Videos',
				value: 'getMusicVideos',
				action: 'Get douyin music videos',
				description: 'Videos using a sound. 1 credit; nothing found is free.',
				routing: request('/api/v2/douyin/music/videos'),
			},
			{
				name: 'Get Related Videos',
				value: 'getRelated',
				action: 'Get douyin related videos',
				description: 'Videos recommended alongside a given video. 1 credit; nothing found is free.',
				routing: request(
					'={{ !["","0"].includes(String($parameter.additionalOptions?.refresh_index ?? "")) ? "/api/v1/douyin/related" : "/api/v2/douyin/related" }}',
				),
			},
			{
				name: 'Get Trending',
				value: 'getTrending',
				action: 'Get douyin trending',
				description: 'The current hot search board. 1 credit; nothing found is free.',
				routing: request('/api/v2/douyin/trending'),
			},
			{
				name: 'Get User Followers',
				value: 'getUserFollowers',
				action: 'Get douyin user followers',
				description: "Get a Douyin user's followers. Costs 1 credit.",
				routing: {
					request: {
						method: 'POST',
						url: '/api/v1/douyin/user/followers',
					},
				},
			},
			{
				name: 'Get User Following',
				value: 'getUserFollowing',
				action: 'Get douyin user following',
				description: 'Get accounts a Douyin user follows. Costs 1 credit.',
				routing: {
					request: {
						method: 'POST',
						url: '/api/v1/douyin/user/following',
					},
				},
			},
			{
				name: 'Get User Likes',
				value: 'getUserLikes',
				action: 'Get douyin user likes',
				description: "Get a Douyin user's publicly liked videos. Costs 1 credit.",
				routing: {
					request: {
						method: 'POST',
						url: '/api/v1/douyin/user/likes',
					},
				},
			},
			{
				name: 'Get User Live',
				value: 'getUserLive',
				action: 'Get douyin user live status',
				description: "Get a Douyin user's current live stream. Costs 1 credit.",
				routing: {
					request: {
						method: 'POST',
						url: '/api/v1/douyin/user/live',
					},
				},
			},
			{
				name: 'Get User Posts',
				value: 'getUserPosts',
				action: 'Get douyin user posts',
				description: "A user's published videos, about 20 a page. 1 credit; nothing found is free.",
				routing: request('/api/v2/douyin/user/posts'),
			},
			{
				name: 'Get User Profile',
				value: 'getUserProfile',
				action: 'Get a douyin user profile',
				description: 'Profile details for a user. 1 credit; nothing found is free.',
				routing: request('/api/v2/douyin/user/profile'),
			},
			{
				name: 'Get Video',
				value: 'getVideo',
				action: 'Get a douyin video',
				description: 'Full detail for a single video by ID. 1 credit; nothing found is free.',
				routing: request('/api/v2/douyin/video'),
			},
			{
				name: 'Get Video by Share URL',
				value: 'getVideoByShareUrl',
				action: 'Get a douyin video by share url',
				description: 'Resolve a share link to its video detail. 1 credit; nothing found is free.',
				routing: request('/api/v2/douyin/video/by-share-url'),
			},
			{
				name: 'Get Video Comments',
				value: 'getVideoComments',
				action: 'Get douyin video comments',
				description:
					'Top-level comments on a video, up to 20 a page. 1 credit; nothing found is free.',
				routing: request('/api/v2/douyin/video/comments'),
			},
			{
				name: 'Get Video Statistics',
				value: 'getVideoStatistics',
				action: 'Get douyin video statistics',
				description:
					'Get play, like, share and download counts for one or more videos. Costs 1 credit.',
				routing: {
					request: {
						method: 'POST',
						url: '/api/v1/douyin/video/statistics',
					},
				},
			},
			{
				name: 'Resolve User ID',
				value: 'resolveUserId',
				action: 'Resolve a douyin user id',
				description:
					'Extract a user sec_user_id from a Douyin URL. 1 credit; nothing found is free.',
				routing: request('/api/v2/douyin/resolve/user-id'),
			},
			{
				name: 'Resolve Video ID',
				value: 'resolveVideoId',
				action: 'Resolve a douyin video id',
				description: 'Extract a video ID from a Douyin URL. 1 credit; nothing found is free.',
				routing: request('/api/v2/douyin/resolve/video-id'),
			},
			{
				name: 'Search',
				value: 'search',
				action: 'Search douyin',
				description: 'Keyword search over videos. 10 credits; nothing found is free.',
				routing: request(
					'={{ !["","0"].includes(String($parameter.additionalOptions?.offset ?? "")) || !["","1"].includes(String($parameter.additionalOptions?.page ?? "")) || ![""].includes(String($parameter.additionalOptions?.search_id ?? "")) ? "/api/v1/douyin/search" : "/api/v2/douyin/search" }}',
				),
			},
			{
				name: 'Search Hashtags',
				value: 'searchHashtags',
				action: 'Search douyin hashtags',
				description: 'Search Douyin hashtags by keyword. Costs 10 credits.',
				routing: {
					request: {
						method: 'POST',
						url: '/api/v1/douyin/search/hashtags',
					},
				},
			},
			{
				name: 'Search Live',
				value: 'searchLive',
				action: 'Search douyin live rooms by creator',
				description:
					'Find live rooms by creator nickname or Douyin ID, with live status, room ID and stream title. Costs 10 credits.',
				routing: {
					request: {
						method: 'POST',
						url: '/api/v1/douyin/search/live',
					},
				},
			},
			{
				name: 'Search Music',
				value: 'searchMusic',
				action: 'Search douyin music',
				description: 'Search sounds by keyword. 10 credits; nothing found is free.',
				routing: request(
					'={{ !["","0"].includes(String($parameter.additionalOptions?.offset ?? "")) || !["","1"].includes(String($parameter.additionalOptions?.page ?? "")) || ![""].includes(String($parameter.additionalOptions?.search_id ?? "")) ? "/api/v1/douyin/search/music" : "/api/v2/douyin/search/music" }}',
				),
			},
			{
				name: 'Search Users',
				value: 'searchUsers',
				action: 'Search douyin users',
				description: 'Search Douyin users by keyword. Costs 10 credits.',
				routing: {
					request: {
						method: 'POST',
						url: '/api/v1/douyin/search/users',
					},
				},
			},
			{
				name: 'Search Videos',
				value: 'searchVideos',
				action: 'Search douyin videos',
				description: 'Search videos by keyword. 10 credits; nothing found is free.',
				routing: request(
					'={{ !["","0"].includes(String($parameter.additionalOptions?.offset ?? "")) || !["","1"].includes(String($parameter.additionalOptions?.page ?? "")) || ![""].includes(String($parameter.additionalOptions?.search_id ?? "")) ? "/api/v1/douyin/search/videos" : "/api/v2/douyin/search/videos" }}',
				),
			},
		],
		default: 'search',
	},
];

export const douyinFields: INodeProperties[] = [
	{
		displayName: 'Video ID (Aweme_id)',
		name: 'aweme_id',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['douyin'],
				operation: ['getCommentReplies', 'getRelated', 'getVideo', 'getVideoComments'],
			},
		},
		placeholder: '7436613508646702348',
		description: 'Video ID',
		routing: {
			request: {
				body: {
					aweme_id: '={{ $value }}',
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
				resource: ['douyin'],
				operation: ['getCommentReplies'],
			},
		},
		placeholder: '7436619707668759306',
		description: 'ID of the comment to get replies for. Obtain from Get Video Comments.',
		routing: {
			request: {
				body: {
					comment_id: '={{ $value }}',
				},
			},
		},
	},
	{
		displayName: 'Hashtag ID',
		name: 'ch_id',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['douyin'],
				operation: ['getHashtag', 'getHashtagVideos'],
			},
		},
		placeholder: '1568943621383170',
		description: 'Douyin hashtag ID',
		routing: {
			request: {
				body: {
					ch_id: '={{ $value }}',
				},
			},
		},
	},
	{
		displayName: 'Web Room ID',
		name: 'web_rid',
		type: 'string',
		default: '',
		displayOptions: {
			show: {
				resource: ['douyin'],
				operation: ['getLiveRoom'],
			},
		},
		placeholder: '123456789',
		description: 'Live room web_rid. Provide this or Live Room URL.',
		routing: {
			request: {
				body: {
					web_rid: '={{ $value }}',
				},
			},
		},
	},
	{
		displayName: 'Live Room URL',
		name: 'live_room_url',
		type: 'string',
		default: '',
		displayOptions: {
			show: {
				resource: ['douyin'],
				operation: ['getLiveRoom'],
			},
		},
		placeholder: 'https://live.douyin.com/123456789',
		description: 'Full Douyin live room URL. Alternative to Web Room ID.',
		routing: {
			request: {
				body: {
					live_room_url: '={{ $value }}',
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
				resource: ['douyin'],
				operation: ['getMusic'],
			},
		},
		placeholder: '7436614219480435506',
		routing: {
			request: {
				body: {
					music_id: '={{ $value }}',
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
				resource: ['douyin'],
				operation: ['getMusicVideos'],
			},
		},
		placeholder: '7436614219480435506',
		description: 'Douyin music/sound ID',
		routing: {
			request: {
				body: {
					music_id: '={{ $value }}',
				},
			},
		},
	},
	{
		displayName: 'Sec User ID',
		name: 'sec_user_id',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['douyin'],
				operation: ['getUserFollowers', 'getUserFollowing', 'getUserLikes'],
			},
		},
		placeholder: 'MS4wLjABAAAAPCnTQLqza4Xqu-uO7KZHcKuILkO7RRz2oapyOC04AQ0',
		description: 'Douyin user sec_user_id. Obtain from Get User Profile or Resolve User ID.',
		routing: {
			request: {
				body: {
					sec_user_id: '={{ $value }}',
				},
			},
		},
	},
	{
		displayName: 'Sec User ID',
		name: 'sec_uid',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['douyin'],
				operation: ['getUserLive'],
			},
		},
		placeholder: 'MS4wLjABAAAAPCnTQLqza4Xqu-uO7KZHcKuILkO7RRz2oapyOC04AQ0',
		description: 'Douyin user sec_uid. Obtain from Get User Profile.',
		routing: {
			request: {
				body: {
					sec_uid: '={{ $value }}',
				},
			},
		},
	},
	{
		displayName: 'Sec User ID',
		name: 'sec_user_id',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['douyin'],
				operation: ['getUserPosts', 'getUserProfile'],
			},
		},
		placeholder: 'MS4wLjABAAAAPCnTQLqza4Xqu-uO7KZHcKuILkO7RRz2oapyOC04AQ0',
		description: 'User sec_user_id',
		routing: {
			request: {
				body: {
					sec_user_id: '={{ $value }}',
				},
			},
		},
	},
	{
		displayName: 'Share URL',
		name: 'share_url',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['douyin'],
				operation: ['getVideoByShareUrl'],
			},
		},
		placeholder: 'https://v.douyin.com/v1zNJi__Teg/',
		description: 'A douyin.com or v.douyin.com share link',
		routing: {
			request: {
				body: {
					share_url: '={{ $value }}',
				},
			},
		},
	},
	{
		displayName: 'Video IDs (Aweme_ids)',
		name: 'aweme_ids',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['douyin'],
				operation: ['getVideoStatistics'],
			},
		},
		placeholder: '7436613508646702348,7436613508646702349',
		description: 'One or more Douyin video IDs, comma-separated',
		routing: {
			request: {
				body: {
					aweme_ids: '={{ $value }}',
				},
			},
		},
	},
	{
		displayName: 'Douyin URL',
		name: 'url',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['douyin'],
				operation: ['resolveUserId'],
			},
		},
		placeholder: 'https://www.douyin.com/video/7436613508646702348',
		description: 'A Douyin profile link, full or v.douyin.com short link',
		routing: {
			request: {
				body: {
					url: '={{ $value }}',
				},
			},
		},
	},
	{
		displayName: 'Douyin URL',
		name: 'url',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['douyin'],
				operation: ['resolveVideoId'],
			},
		},
		placeholder: 'https://www.douyin.com/video/7436613508646702348',
		description: 'A Douyin video link, full or v.douyin.com short link',
		routing: {
			request: {
				body: {
					url: '={{ $value }}',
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
				resource: ['douyin'],
				operation: ['search', 'searchMusic', 'searchVideos'],
			},
		},
		placeholder: 'travel vlog',
		description: 'Search keyword',
		routing: {
			request: {
				body: {
					keyword: '={{ $value }}',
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
				resource: ['douyin'],
				operation: ['searchHashtags', 'searchUsers'],
			},
		},
		placeholder: 'travel vlog',
		description: 'Search keyword, 200 characters max',
		routing: {
			request: {
				body: {
					keyword: '={{ $value }}',
				},
			},
		},
	},
	{
		displayName: 'Creator',
		name: 'keyword',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['douyin'],
				operation: ['searchLive'],
			},
		},
		placeholder: 'e.g. creator nickname or Douyin ID',
		description: 'Creator nickname or Douyin ID, 200 characters max',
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
				resource: ['douyin'],
				operation: ['getCommentReplies', 'getVideoComments'],
			},
		},
		placeholder: 'Add Option',
		options: [
			{
				displayName: 'Count (No Longer Used)',
				name: 'count',
				type: 'number',
				default: 20,
				description: NOT_USED,
			},
			{
				displayName: 'Cursor',
				name: 'cursor',
				type: 'string',
				default: '',
				description:
					'The cursor from the previous response, sent with the same parameters (search: within 1 hour, other lists: within 24 hours)',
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
				resource: ['douyin'],
				operation: ['getHashtagVideos'],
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
				description: 'Number of videos to return (1-50)',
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
				type: 'number',
				default: 0,
				description: 'Pagination cursor from a previous response',
				routing: {
					request: {
						body: {
							cursor: '={{ $value }}',
						},
					},
				},
			},
			{
				displayName: 'Sort By',
				name: 'sort_type',
				type: 'options',
				default: '0',
				options: [
					{
						name: 'Comprehensive',
						value: '0',
					},
					{
						name: 'Most Liked',
						value: '1',
					},
					{
						name: 'Latest',
						value: '2',
					},
				],
				routing: {
					request: {
						body: {
							sort_type: '={{ $value }}',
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
				resource: ['douyin'],
				operation: ['getHomeFeed'],
			},
		},
		placeholder: 'Add Option',
		options: [
			{
				displayName: 'Count (No Longer Used)',
				name: 'count',
				type: 'number',
				default: 10,
				description: NOT_USED,
			},
			{
				displayName: 'Max Cursor',
				name: 'max_cursor',
				type: 'string',
				default: '',
				description:
					'The max_cursor from the previous response, sent with the same parameters (search: within 1 hour, other lists: within 24 hours)',
				routing: {
					request: {
						body: {
							max_cursor: '={{ ["", "0"].includes(String($value).trim()) ? undefined : $value }}',
						},
					},
				},
			},
			{
				displayName: 'Refresh Index (Previous Version)',
				name: 'refresh_index',
				type: 'number',
				default: 0,
				description: PREVIOUS_VERSION,
				routing: {
					request: {
						body: {
							refresh_index: '={{ ["","0"].includes(String($value)) ? undefined : $value }}',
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
				resource: ['douyin'],
				operation: ['getMusicVideos'],
			},
		},
		placeholder: 'Add Option',
		options: [
			{
				displayName: 'Count (No Longer Used)',
				name: 'count',
				type: 'number',
				default: 20,
				description: NOT_USED,
			},
			{
				displayName: 'Cursor',
				name: 'cursor',
				type: 'string',
				default: '',
				description:
					'The max_cursor from the previous response, sent with the same parameters (search: within 1 hour, other lists: within 24 hours)',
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
				resource: ['douyin'],
				operation: ['getRelated'],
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
				description: 'Most videos to return',
				routing: {
					request: {
						body: {
							count: '={{ $value }}',
						},
					},
				},
			},
			{
				displayName: 'Refresh Index (Previous Version)',
				name: 'refresh_index',
				type: 'number',
				default: 0,
				description: PREVIOUS_VERSION,
				routing: {
					request: {
						body: {
							refresh_index: '={{ ["","0"].includes(String($value)) ? undefined : $value }}',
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
				resource: ['douyin'],
				operation: ['getUserFollowers', 'getUserFollowing'],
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
				description: 'Number of items to return (1-50)',
				routing: {
					request: {
						body: {
							count: '={{ $value }}',
						},
					},
				},
			},
			{
				displayName: 'Max Time',
				name: 'max_time',
				type: 'string',
				default: '',
				description: 'Pagination timestamp from a previous response',
				routing: {
					request: {
						body: {
							max_time: '={{ $value }}',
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
				resource: ['douyin'],
				operation: ['getUserLikes'],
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
				description: 'Number of items to return (1-50)',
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
				name: 'max_cursor',
				type: 'string',
				default: '',
				description: 'Pagination cursor (max_cursor) from a previous response',
				routing: {
					request: {
						body: {
							max_cursor: '={{ $value }}',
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
				resource: ['douyin'],
				operation: ['getUserPosts'],
			},
		},
		placeholder: 'Add Option',
		options: [
			{
				displayName: 'Count (No Longer Used)',
				name: 'count',
				type: 'number',
				default: 20,
				description: NOT_USED,
			},
			{
				displayName: 'Cursor',
				name: 'max_cursor',
				type: 'string',
				default: '',
				description:
					'The max_cursor from the previous response, sent with the same parameters (search: within 1 hour, other lists: within 24 hours)',
				routing: {
					request: {
						body: {
							max_cursor: '={{ ["", "0"].includes(String($value).trim()) ? undefined : $value }}',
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
				resource: ['douyin'],
				operation: ['search', 'searchMusic', 'searchVideos'],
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
					'The cursor from the previous response, sent with the same parameters (search: within 1 hour, other lists: within 24 hours)',
				routing: {
					request: {
						body: {
							cursor: '={{ ["", "0"].includes(String($value).trim()) ? undefined : $value }}',
						},
					},
				},
			},
			{
				displayName: 'Offset (Previous Version)',
				name: 'offset',
				type: 'number',
				default: 0,
				description: PREVIOUS_VERSION,
				routing: {
					request: {
						body: {
							offset: '={{ ["","0"].includes(String($value)) ? undefined : $value }}',
						},
					},
				},
			},
			{
				displayName: 'Page (Previous Version)',
				name: 'page',
				type: 'number',
				default: 1,
				typeOptions: {
					minValue: 1,
					maxValue: 200,
				},
				description: PREVIOUS_VERSION,
				routing: {
					request: {
						body: {
							page: '={{ ["","1"].includes(String($value)) ? undefined : $value }}',
						},
					},
				},
			},
			{
				displayName: 'Search ID (Previous Version)',
				name: 'search_id',
				type: 'string',
				default: '',
				description: PREVIOUS_VERSION,
				routing: {
					request: {
						body: {
							search_id: '={{ [""].includes(String($value)) ? undefined : $value }}',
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
				resource: ['douyin'],
				operation: ['searchHashtags', 'searchUsers'],
			},
		},
		placeholder: 'Add Option',
		options: [
			{
				displayName: 'Cursor',
				name: 'cursor',
				type: 'number',
				default: 0,
				description: 'Pagination cursor from a previous response',
				routing: {
					request: {
						body: {
							cursor: '={{ $value }}',
						},
					},
				},
			},
			{
				displayName: 'Offset',
				name: 'offset',
				type: 'number',
				default: 0,
				description: 'Pagination offset from a previous response',
				routing: {
					request: {
						body: {
							offset: '={{ $value }}',
						},
					},
				},
			},
			{
				displayName: 'Page',
				name: 'page',
				type: 'number',
				default: 1,
				typeOptions: {
					minValue: 1,
					maxValue: 200,
				},
				description: 'Page number, starting from 1',
				routing: {
					request: {
						body: {
							page: '={{ $value }}',
						},
					},
				},
			},
			{
				displayName: 'Search ID',
				name: 'search_id',
				type: 'string',
				default: '',
				description: 'Search ID from a previous response, for stable pagination',
				routing: {
					request: {
						body: {
							search_id: '={{ $value }}',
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
				resource: ['douyin'],
				operation: ['searchLive'],
			},
		},
		placeholder: 'Add Option',
		options: [
			{
				displayName: 'Cursor',
				name: 'cursor',
				type: 'number',
				default: 0,
				description: 'Pagination cursor from a previous response',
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
