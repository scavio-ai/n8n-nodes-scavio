import type { INodeProperties } from 'n8n-workflow';
import { BY_ID, NOT_USED, PREVIOUS_VERSION } from './SocialShared';

// TikTok on /api/v2/. No v2 exists for: Get Ad Detail, Get Hashtag Videos, Get Music Chart, Get Similar Creators, Get Trending Searches, Get Trending Videos, Get User Followers, Get User Region, Search Ads, Search Music.
// Operation and parameter names never change: saved workflows depend on them. See SocialShared.ts for the
// parameters that only older workflows use.

// A live read can take up to 90 seconds. body: {} so operations with only optional inputs still post JSON.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 100000, body: {} },
});

export const tiktokOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['tiktok'],
			},
		},
		options: [
			{
				name: 'Get Ad Detail',
				value: 'getAdDetail',
				action: 'Get tiktok ad detail',
				description: 'Get full detail for a single TikTok ad by its numeric ID',
				routing: {
					request: {
						method: 'POST',
						url: '/api/v1/tiktok/ads/detail',
					},
				},
			},
			{
				name: 'Get Comment Replies',
				value: 'getCommentReplies',
				action: 'Get tiktok comment replies',
				description:
					'Replies to one comment, up to 20 per page. 1 credit per page. Nothing found, refused inputs and failed calls are free.',
				routing: request('/api/v2/tiktok/video/comments/replies'),
			},
			{
				name: 'Get Hashtag',
				value: 'getHashtag',
				action: 'Get a tiktok hashtag',
				description:
					'A TikTok hashtag by name or ID: description, video count, view count and cover. 1 credit. Nothing found, refused inputs and failed calls are free.',
				routing: request('/api/v2/tiktok/hashtag'),
			},
			{
				name: 'Get Hashtag Videos',
				value: 'getHashtagVideos',
				action: 'Get tiktok hashtag videos',
				description: 'List videos under a TikTok hashtag',
				routing: {
					request: {
						method: 'POST',
						url: '/api/v1/tiktok/hashtag/videos',
					},
				},
			},
			{
				name: 'Get Music',
				value: 'getMusic',
				action: 'Get a tiktok sound',
				description:
					'A TikTok sound by ID: title, artist, album, duration, how many videos use it, original, commercial and copyright flags, play link and cover. 1 credit. Nothing found, refused inputs and failed calls are free.',
				routing: request('/api/v2/tiktok/music'),
			},
			{
				name: 'Get Music Chart',
				value: 'getMusicChart',
				action: 'Get the tiktok sound chart',
				description:
					"TikTok's Top 50 or Viral 50 sound chart with each sound's details and trend. One global chart, no region filter. Costs 1 credit.",
				routing: {
					request: {
						method: 'POST',
						url: '/api/v1/tiktok/music/chart',
					},
				},
			},
			{
				name: 'Get Music Videos',
				value: 'getMusicVideos',
				action: 'Get tiktok sound videos',
				description:
					'Videos that use a TikTok sound, up to 20 per page. Each video carries the same fields everywhere: ID, link, description, time, duration, counts, hashtags, sound and author. A short page is not the last one: has_more says when it is. 1 credit per page. Nothing found, refused inputs and failed calls are free.',
				routing: request('/api/v2/tiktok/music/videos'),
			},
			{
				name: 'Get Playlist Videos',
				value: 'getPlaylistVideos',
				action: 'Get tiktok playlist videos',
				description:
					'The videos in a TikTok playlist, in its order, up to 30 per page. Each video carries the same fields everywhere: ID, link, description, time, duration, counts, hashtags, sound and author. Deleted or private videos are left out. 1 credit per page. Nothing found, refused inputs and failed calls are free.',
				routing: request('/api/v2/tiktok/playlist/videos'),
			},
			{
				name: 'Get Profile',
				value: 'getProfile',
				action: 'Get a tiktok profile',
				description:
					'A TikTok account by username: display name, bio, link in bio, follower, following, like, video and friend counts, verified and private flags, avatar and creation date. 1 credit. Nothing found, refused inputs and failed calls are free.',
				routing: request(
					'={{ (!$parameter.username && !!$parameter.sec_user_id) ? "/api/v1/tiktok/profile" : "/api/v2/tiktok/profile" }}',
				),
			},
			{
				name: 'Get Search Suggestions',
				value: 'getSearchSuggestions',
				action: 'Get tiktok search suggestions',
				description:
					'The related searches TikTok shows for a keyword, in its order. Long-tail keywords may return none. 1 credit. Nothing found, refused inputs and failed calls are free.',
				routing: request('/api/v2/tiktok/search/suggestions'),
			},
			{
				name: 'Get Similar Creators',
				value: 'getUserSimilar',
				action: 'Get similar tiktok creators',
				description:
					'Creators similar to a TikTok user, about 30 per page, with follower, following, video and like counts, bio and verification. Costs 1 credit.',
				routing: {
					request: {
						method: 'POST',
						url: '/api/v1/tiktok/user/similar',
					},
				},
			},
			{
				name: 'Get Top Ads',
				value: 'getTopAds',
				action: 'Get tiktok top ads',
				description:
					'The top ads on TikTok in one country over 7, 30 or 180 days, about 20 per page: title, brand, industry, objective, budget level, click-through rank, likes, cover and video links. 1 credit per page. Nothing found, refused inputs and failed calls are free.',
				routing: request(
					'={{ ![""].includes(String($parameter.additionalOptions?.industry ?? "")) || !["","1"].includes(String($parameter.additionalOptions?.page ?? "")) ? "/api/v1/tiktok/ads/top" : "/api/v2/tiktok/ads/top" }}',
				),
			},
			{
				name: 'Get Trending Searches',
				value: 'getTrendingSearches',
				action: 'Get tiktok trending searches',
				description:
					'The search terms trending on TikTok now, about 90 per call, US-weighted, no region filter. Costs 1 credit.',
				routing: {
					request: {
						method: 'POST',
						url: '/api/v1/tiktok/trending/searches',
					},
				},
			},
			{
				name: 'Get Trending Videos',
				value: 'getTrendingVideos',
				action: 'Get tiktok trending videos',
				description:
					'A sample of videos trending on TikTok now, with author, stats, sound and hashtags. About 6 videos per call whatever Count says; run again for a fresh sample. No region filter. Costs 1 credit.',
				routing: {
					request: {
						method: 'POST',
						url: '/api/v1/tiktok/trending/videos',
					},
				},
			},
			{
				name: 'Get User Followers',
				value: 'getUserFollowers',
				action: 'Get tiktok user followers',
				description: "Get a TikTok user's followers",
				routing: {
					request: {
						method: 'POST',
						url: '/api/v1/tiktok/user/followers',
					},
				},
			},
			{
				name: 'Get User Followings',
				value: 'getUserFollowings',
				action: 'Get tiktok user followings',
				description:
					'The accounts a TikTok user follows, up to 20 per page, with bio, country and counts. 1 credit per page. Nothing found, refused inputs and failed calls are free.',
				routing: request(
					'={{ !["","0"].includes(String($parameter.additionalOptions?.min_time ?? "")) ? "/api/v1/tiktok/user/followings" : "/api/v2/tiktok/user/followings" }}',
				),
			},
			{
				name: 'Get User Live Status',
				value: 'getUserLive',
				action: 'Get tiktok user live status',
				description:
					'Whether a TikTok account is live right now. When it is: room title, start time, current, peak and total viewers, likes, comments, shares, products and stream link. 1 credit. Nothing found, refused inputs and failed calls are free.',
				routing: request('/api/v2/tiktok/user/live'),
			},
			{
				name: 'Get User Playlists',
				value: 'getUserPlaylists',
				action: 'Get tiktok user playlists',
				description:
					"An account's playlists, up to 30 per page, with ID, title, video count and cover. Accounts without playlists return an empty list. 1 credit per page. Nothing found, refused inputs and failed calls are free.",
				routing: request('/api/v2/tiktok/user/playlists'),
			},
			{
				name: 'Get User Posts',
				value: 'getUserPosts',
				action: 'Get tiktok user posts',
				description:
					"An account's videos by username, about 30 per page, newest first or most popular. Each video carries the same fields everywhere: ID, link, description, time, duration, counts, hashtags, sound and author. Paging works on the newest-first order only. 1 credit per page. Nothing found, refused inputs and failed calls are free.",
				routing: request(
					'={{ (!$parameter.username && !!$parameter.sec_user_id) ? "/api/v1/tiktok/user/posts" : "/api/v2/tiktok/user/posts" }}',
				),
			},
			{
				name: 'Get User Region',
				value: 'getUserRegion',
				action: 'Get tiktok user region',
				description:
					'The region a TikTok account is registered in (ISO country code, not nationality), plus its user ID and sec_user_id. An unknown username is a 404 and is not billed. Costs 1 credit.',
				routing: {
					request: {
						method: 'POST',
						url: '/api/v1/tiktok/user/region',
					},
				},
			},
			{
				name: 'Get Video',
				value: 'getVideo',
				action: 'Get a tiktok video',
				description:
					'One TikTok video by ID. Each video carries the same fields everywhere: ID, link, description, time, duration, counts, hashtags, sound and author. 1 credit. Nothing found, refused inputs and failed calls are free.',
				routing: request('/api/v2/tiktok/video'),
			},
			{
				name: 'Get Video Comments',
				value: 'getVideoComments',
				action: 'Get tiktok video comments',
				description:
					'Comments on a TikTok video, up to 20 per page, with text, time, likes, reply count and author. 1 credit per page. Nothing found, refused inputs and failed calls are free.',
				routing: request('/api/v2/tiktok/video/comments'),
			},
			{
				name: 'Get Video Transcript',
				value: 'getVideoTranscript',
				action: 'Get tiktok video transcript',
				description:
					'The spoken words of a TikTok video as timed segments and full text, in the language it was spoken. has_transcript is false for videos with no captions (music, dance or muted clips). 1 credit. Nothing found, refused inputs and failed calls are free.',
				routing: request(
					'={{ ![""].includes(String($parameter.additionalOptions?.language ?? "")) ? "/api/v1/tiktok/video/transcript" : "/api/v2/tiktok/video/transcript" }}',
				),
			},
			{
				name: 'Search Ads',
				value: 'searchAds',
				action: 'Search tiktok ads',
				description: 'Search ads running on TikTok by keyword or industry',
				routing: {
					request: {
						method: 'POST',
						url: '/api/v1/tiktok/ads/search',
					},
				},
			},
			{
				name: 'Search Music',
				value: 'searchMusic',
				action: 'Search tiktok sounds',
				description:
					'Search TikTok sounds by keyword: ID, title, artist, duration, usage count and play URL. Costs 1 credit.',
				routing: {
					request: {
						method: 'POST',
						url: '/api/v1/tiktok/search/music',
					},
				},
			},
			{
				name: 'Search Users',
				value: 'searchUsers',
				action: 'Search tiktok users',
				description:
					'Search TikTok accounts by keyword, 10 to 20 per page, with sec_user_id and counts. 1 credit per page. Nothing found, refused inputs and failed calls are free.',
				routing: request('/api/v2/tiktok/search/users'),
			},
			{
				name: 'Search Videos',
				value: 'searchVideos',
				action: 'Search tiktok videos',
				description:
					'Search TikTok videos by keyword, about 10 to 20 per page. Each video carries the same fields everywhere: ID, link, description, time, duration, counts, hashtags, sound and author. 1 credit per page. Nothing found, refused inputs and failed calls are free.',
				routing: request(
					'={{ !["","0"].includes(String($parameter.additionalOptions?.sort_type ?? "")) || !["","0"].includes(String($parameter.additionalOptions?.publish_time ?? "")) ? "/api/v1/tiktok/search/videos" : "/api/v2/tiktok/search/videos" }}',
				),
			},
		],
		default: 'getProfile',
	},
];

export const tiktokFields: INodeProperties[] = [
	{
		displayName: 'Ad ID',
		name: 'ad_id',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['tiktok'],
				operation: ['getAdDetail'],
			},
		},
		placeholder: '7585397287044694017',
		description: "The ad's numeric ID, as carried by every search result",
		routing: {
			request: {
				body: {
					ad_id: '={{ $value }}',
				},
			},
		},
	},
	{
		displayName: 'Video ID',
		name: 'video_id',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['tiktok'],
				operation: ['getCommentReplies', 'getVideo', 'getVideoComments'],
			},
		},
		placeholder: '7123456789012345678',
		description: 'TikTok video ID',
		routing: {
			request: {
				body: {
					video_id: '={{ $value }}',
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
				resource: ['tiktok'],
				operation: ['getCommentReplies'],
			},
		},
		placeholder: '7123456789012345678',
		description: 'TikTok comment ID. Obtain from Get Video Comments.',
		routing: {
			request: {
				body: {
					comment_id: '={{ $value }}',
				},
			},
		},
	},
	{
		displayName: 'Hashtag Name',
		name: 'hashtag_name',
		type: 'string',
		default: '',
		displayOptions: {
			show: {
				resource: ['tiktok'],
				operation: ['getHashtag'],
			},
		},
		placeholder: 'fyp',
		description: 'Hashtag name (without #). Either hashtag name or ID is required.',
		routing: {
			request: {
				body: {
					hashtag_name: '={{ String($value).trim() || undefined }}',
				},
			},
		},
	},
	{
		displayName: 'Hashtag ID',
		name: 'hashtag_id',
		type: 'string',
		default: '',
		displayOptions: {
			show: {
				resource: ['tiktok'],
				operation: ['getHashtag'],
			},
		},
		placeholder: '12345',
		description: 'TikTok hashtag ID. Either hashtag name or ID is required.',
		routing: {
			request: {
				body: {
					hashtag_id: '={{ String($value).trim() || undefined }}',
				},
			},
		},
	},
	{
		displayName: 'Hashtag ID',
		name: 'hashtag_id',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['tiktok'],
				operation: ['getHashtagVideos'],
			},
		},
		placeholder: '12345',
		description: 'TikTok hashtag ID. Obtain from the Get Hashtag operation.',
		routing: {
			request: {
				body: {
					hashtag_id: '={{ $value }}',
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
				resource: ['tiktok'],
				operation: ['getMusic', 'getMusicVideos'],
			},
		},
		placeholder: '7364498342501435408',
		description: "The sound's numeric ID",
		routing: {
			request: {
				body: {
					music_id: '={{ $value }}',
				},
			},
		},
	},
	{
		displayName: 'Chart',
		name: 'chart',
		type: 'options',
		default: 'top',
		displayOptions: {
			show: {
				resource: ['tiktok'],
				operation: ['getMusicChart'],
			},
		},
		options: [
			{
				name: 'Top 50',
				value: 'top',
			},
			{
				name: 'Viral 50',
				value: 'viral',
			},
		],
		description: 'Which sound chart to return',
		routing: {
			request: {
				body: {
					chart: '={{ $value }}',
				},
			},
		},
	},
	{
		displayName: 'Playlist ID',
		name: 'playlist_id',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['tiktok'],
				operation: ['getPlaylistVideos'],
			},
		},
		placeholder: '7596415294902389534',
		description: 'Playlist_id from user/playlists',
		routing: {
			request: {
				body: {
					playlist_id: '={{ $value }}',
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
				resource: ['tiktok'],
				operation: ['getProfile', 'getUserFollowings', 'getUserPlaylists', 'getUserPosts'],
			},
		},
		placeholder: 'nike',
		description: 'TikTok username, with or without the @',
		routing: {
			request: {
				body: {
					username: '={{ String($value).trim() || undefined }}',
				},
			},
		},
	},
	{
		displayName: 'Sec User ID (Previous Version)',
		name: 'sec_user_id',
		type: 'string',
		default: '',
		displayOptions: {
			show: {
				resource: ['tiktok'],
				operation: ['getProfile', 'getUserPosts'],
			},
		},
		description: BY_ID,
		routing: {
			request: {
				body: {
					sec_user_id:
						'={{ $parameter.username ? undefined : String($value).trim() || undefined }}',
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
				resource: ['tiktok'],
				operation: ['getSearchSuggestions', 'searchMusic', 'searchUsers', 'searchVideos'],
			},
		},
		placeholder: 'cooking recipes',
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
		displayName: 'Sec User ID',
		name: 'sec_user_id',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['tiktok'],
				operation: ['getUserSimilar', 'getUserFollowers'],
			},
		},
		placeholder: 'MS4wLjABAAAA...',
		description: 'The sec_user_id of the TikTok user. Obtain from the Get Profile operation.',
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
		name: 'sec_user_id',
		type: 'string',
		default: '',
		displayOptions: {
			show: {
				resource: ['tiktok'],
				operation: ['getUserFollowings', 'getUserPlaylists'],
			},
		},
		placeholder: 'MS4wLjABAAAA...',
		description: "The account's sec_user_id, instead of username",
		routing: {
			request: {
				body: {
					sec_user_id: '={{ String($value).trim() || undefined }}',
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
				resource: ['tiktok'],
				operation: ['getUserLive', 'getUserRegion'],
			},
		},
		placeholder: 'mrbeast',
		description: 'TikTok username, with or without the @',
		routing: {
			request: {
				body: {
					username: '={{ $value }}',
				},
			},
		},
	},
	{
		displayName: 'Video ID',
		name: 'video_id',
		type: 'string',
		default: '',
		displayOptions: {
			show: {
				resource: ['tiktok'],
				operation: ['getVideoTranscript'],
			},
		},
		placeholder: '7123456789012345678',
		description: 'TikTok video ID',
		routing: {
			request: {
				body: {
					video_id: '={{ String($value).trim() || undefined }}',
				},
			},
		},
	},
	{
		displayName: 'Video URL',
		name: 'url',
		type: 'string',
		default: '',
		displayOptions: {
			show: {
				resource: ['tiktok'],
				operation: ['getVideoTranscript'],
			},
		},
		placeholder: 'https://www.tiktok.com/@user/video/7123456789012345678',
		description: 'A TikTok video link, instead of video_id',
		routing: {
			request: {
				body: {
					url: '={{ String($value).trim() || undefined }}',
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
				resource: ['tiktok'],
				operation: ['getCommentReplies', 'getVideoComments', 'searchUsers'],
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
	{
		displayName: 'Additional Options',
		name: 'additionalOptions',
		type: 'collection',
		default: {},
		displayOptions: {
			show: {
				resource: ['tiktok'],
				operation: ['getHashtagVideos'],
			},
		},
		placeholder: 'Add Option',
		options: [
			{
				displayName: 'Cursor',
				name: 'cursor',
				type: 'string',
				default: '0',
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
				default: 20,
				typeOptions: {
					minValue: 1,
					maxValue: 30,
				},
				description: 'Number of videos to return (1-30)',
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
				resource: ['tiktok'],
				operation: ['getMusicChart'],
			},
		},
		placeholder: 'Add Option',
		options: [
			{
				displayName: 'Cursor',
				name: 'cursor',
				type: 'string',
				default: '',
				description: 'Pagination cursor (data.cursor) from the previous page',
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
				default: 50,
				typeOptions: {
					minValue: 1,
					maxValue: 50,
				},
				description: 'Sounds per page (1-50)',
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
				resource: ['tiktok'],
				operation: ['getMusicVideos'],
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
	{
		displayName: 'Additional Options',
		name: 'additionalOptions',
		type: 'collection',
		default: {},
		displayOptions: {
			show: {
				resource: ['tiktok'],
				operation: ['getPlaylistVideos', 'getUserPlaylists'],
			},
		},
		placeholder: 'Add Option',
		options: [
			{
				displayName: 'Count (No Longer Used)',
				name: 'count',
				type: 'number',
				default: 30,
				description: NOT_USED,
			},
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
	{
		displayName: 'Additional Options',
		name: 'additionalOptions',
		type: 'collection',
		default: {},
		displayOptions: {
			show: {
				resource: ['tiktok'],
				operation: ['getUserSimilar'],
			},
		},
		placeholder: 'Add Option',
		options: [
			{
				displayName: 'Page Token',
				name: 'page_token',
				type: 'string',
				typeOptions: {
					password: true,
				},
				default: '',
				description: 'The next_page_token from the previous response',
				routing: {
					request: {
						body: {
							page_token: '={{ $value }}',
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
				resource: ['tiktok'],
				operation: ['getTopAds'],
			},
		},
		placeholder: 'Add Option',
		options: [
			{
				displayName: 'Country',
				name: 'country',
				type: 'string',
				default: 'US',
				description:
					'Two-letter country, defaults to US. One of AE, AR, AU, BR, CA, CO, DE, ES, FR, GB, ID, IT, JP, KR, MX, MY, NL, PH, PK, RO, SA, SE, SG, TH, TR, US, VN, ZA.',
				routing: {
					request: {
						body: {
							country: '={{ String($value).trim() || undefined }}',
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
					'The next_cursor from the previous response, sent with the same parameters within 24 hours. Leave out for the first page.',
				routing: {
					request: {
						body: {
							cursor: '={{ ["", "0"].includes(String($value).trim()) ? undefined : $value }}',
						},
					},
				},
			},
			{
				displayName: 'Industry (Previous Version)',
				name: 'industry',
				type: 'string',
				default: '',
				placeholder: 'label_22108000000',
				description: PREVIOUS_VERSION,
				routing: {
					request: {
						body: {
							industry: '={{ [""].includes(String($value)) ? undefined : $value }}',
						},
					},
				},
			},
			{
				displayName: 'Limit (No Longer Used)',
				name: 'limit',
				type: 'number',
				typeOptions: {
					minValue: 1,
				},
				default: 50,
				description: 'Max number of results to return',
			},
			{
				displayName: 'Page (Previous Version)',
				name: 'page',
				type: 'number',
				default: 1,
				typeOptions: {
					minValue: 1,
					maxValue: 100,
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
				displayName: 'Period',
				name: 'period',
				type: 'string',
				default: '',
				placeholder: '30',
				description: 'Days to rank over: 7, 30 (default) or 180',
				routing: {
					request: {
						body: {
							period: '={{ String($value).trim() || undefined }}',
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
				resource: ['tiktok'],
				operation: ['getTrendingVideos'],
			},
		},
		placeholder: 'Add Option',
		options: [
			{
				displayName: 'Count',
				name: 'count',
				type: 'number',
				default: 15,
				typeOptions: {
					minValue: 1,
					maxValue: 15,
				},
				description: 'Requested videos (1-15). About 6 come back per call whatever is set.',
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
				resource: ['tiktok'],
				operation: ['getUserFollowers'],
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
					maxValue: 20,
				},
				description: 'Number of results to return (1-20)',
				routing: {
					request: {
						body: {
							count: '={{ $value }}',
						},
					},
				},
			},
			{
				displayName: 'Page Token',
				name: 'page_token',
				type: 'string',
				typeOptions: {
					password: true,
				},
				default: '',
				description: 'Pagination token returned from a previous response',
				routing: {
					request: {
						body: {
							page_token: '={{ $value }}',
						},
					},
				},
			},
			{
				displayName: 'Min Time',
				name: 'min_time',
				type: 'number',
				default: 0,
				description: 'Minimum timestamp filter (Unix epoch seconds)',
				routing: {
					request: {
						body: {
							min_time: '={{ $value }}',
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
				resource: ['tiktok'],
				operation: ['getUserFollowings'],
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
				displayName: 'Min Time (Previous Version)',
				name: 'min_time',
				type: 'number',
				default: 0,
				description: PREVIOUS_VERSION,
				routing: {
					request: {
						body: {
							min_time: '={{ ["","0"].includes(String($value)) ? undefined : $value }}',
						},
					},
				},
			},
			{
				displayName: 'Page Token',
				name: 'page_token',
				type: 'string',
				typeOptions: {
					password: true,
				},
				default: '',
				description:
					'The next_cursor from the previous response, sent with the same parameters within 24 hours',
				routing: {
					request: {
						body: {
							page_token: '={{ ["", "0"].includes(String($value).trim()) ? undefined : $value }}',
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
				resource: ['tiktok'],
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
			{
				displayName: 'Sort By',
				name: 'sort_type',
				type: 'options',
				default: '0',
				options: [
					{
						name: 'Latest',
						value: '0',
					},
					{
						name: 'Popular',
						value: '1',
					},
				],
				routing: {
					request: {
						body: {
							sort_type: '={{ $value }}',
						},
					},
				},
				description: '0 = latest (default), 1 = popular',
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
				resource: ['tiktok'],
				operation: ['getVideoTranscript'],
			},
		},
		placeholder: 'Add Option',
		options: [
			{
				displayName: 'Language (Previous Version)',
				name: 'language',
				type: 'string',
				default: '',
				placeholder: 'en',
				description: PREVIOUS_VERSION,
				routing: {
					request: {
						body: {
							language: '={{ [""].includes(String($value)) ? undefined : $value }}',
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
				resource: ['tiktok'],
				operation: ['searchAds'],
			},
		},
		placeholder: 'Add Option',
		options: [
			{
				displayName: 'Ad Format (No Longer Used)',
				name: 'ad_format',
				type: 'string',
				default: '',
				description: 'Has no effect on the results',
				routing: {
					request: {
						body: {
							ad_format: '={{ $value }}',
						},
					},
				},
			},
			{
				displayName: 'Country (No Longer Used)',
				name: 'country',
				type: 'string',
				default: 'US',
				description: 'Has no effect on the results. For ads by country use Get Top Ads.',
				routing: {
					request: {
						body: {
							country: '={{ $value }}',
						},
					},
				},
			},
			{
				displayName: 'Industry',
				name: 'industry',
				type: 'string',
				default: '',
				placeholder: 'label_22108000000',
				description: 'Restrict results to a single industry',
				routing: {
					request: {
						body: {
							industry: '={{ $value }}',
						},
					},
				},
			},
			{
				displayName: 'Keyword',
				name: 'keyword',
				type: 'string',
				default: '',
				placeholder: 'nike',
				description:
					'Keyword to match ad copy and creative by. Either keyword or industry is required.',
				routing: {
					request: {
						body: {
							keyword: '={{ $value }}',
						},
					},
				},
			},
			{
				displayName: 'Limit',
				name: 'limit',
				type: 'number',
				typeOptions: {
					minValue: 1,
				},
				default: 50,
				description: 'Max number of results to return',
				routing: {
					request: {
						body: {
							limit: '={{ $value }}',
						},
					},
				},
			},
			{
				displayName: 'Objective',
				name: 'objective',
				type: 'string',
				default: '',
				description:
					'Campaign objective code: 1 traffic, 3 conversions, 4 video views, 5 reach, 8 lead generation, 15 product sales',
				routing: {
					request: {
						body: {
							objective: '={{ $value }}',
						},
					},
				},
			},
			{
				displayName: 'Order By (No Longer Used)',
				name: 'order_by',
				type: 'string',
				default: '',
				placeholder: 'for_you',
				description: 'Has no effect on the results',
				routing: {
					request: {
						body: {
							order_by: '={{ $value }}',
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
					maxValue: 100,
				},
				description: 'Page number',
				routing: {
					request: {
						body: {
							page: '={{ $value }}',
						},
					},
				},
			},
			{
				displayName: 'Period',
				name: 'period',
				type: 'options',
				default: 180,
				description: 'Lookback window in days',
				options: [
					{
						name: '7 Days',
						value: 7,
					},
					{
						name: '30 Days',
						value: 30,
					},
					{
						name: '180 Days',
						value: 180,
					},
				],
				routing: {
					request: {
						body: {
							period: '={{ $value }}',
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
				resource: ['tiktok'],
				operation: ['searchMusic'],
			},
		},
		placeholder: 'Add Option',
		options: [
			{
				displayName: 'Cursor',
				name: 'cursor',
				type: 'string',
				default: '',
				description: 'Pagination offset (data.cursor) from the previous page',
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
				default: 20,
				typeOptions: {
					minValue: 1,
					maxValue: 20,
				},
				description: 'Sounds per page (1-20)',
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
				resource: ['tiktok'],
				operation: ['searchVideos'],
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
					'The next_cursor from the previous response, sent with the same parameters within 24 hours. Leave out for the first page.',
				routing: {
					request: {
						body: {
							cursor: '={{ ["", "0"].includes(String($value).trim()) ? undefined : $value }}',
						},
					},
				},
			},
			{
				displayName: 'Publish Time (Previous Version)',
				name: 'publish_time',
				type: 'options',
				default: '0',
				options: [
					{
						name: 'All Time',
						value: '0',
					},
					{
						name: 'Last Day',
						value: '1',
					},
					{
						name: 'Last Week',
						value: '7',
					},
					{
						name: 'Last Month',
						value: '30',
					},
					{
						name: 'Last 3 Months',
						value: '90',
					},
					{
						name: 'Last 6 Months',
						value: '180',
					},
				],
				routing: {
					request: {
						body: {
							publish_time: '={{ ["","0"].includes(String($value)) ? undefined : $value }}',
						},
					},
				},
				description: PREVIOUS_VERSION,
			},
			{
				displayName: 'Sort By (Previous Version)',
				name: 'sort_type',
				type: 'options',
				default: '0',
				options: [
					{
						name: 'Relevance',
						value: '0',
					},
					{
						name: 'Most Liked',
						value: '1',
					},
				],
				routing: {
					request: {
						body: {
							sort_type: '={{ ["","0"].includes(String($value)) ? undefined : $value }}',
						},
					},
				},
				description: PREVIOUS_VERSION,
			},
		],
	},
];
