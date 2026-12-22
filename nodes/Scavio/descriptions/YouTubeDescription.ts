import type { INodeProperties } from 'n8n-workflow';
import { PREVIOUS_VERSION } from './SocialShared';

// YouTube on /api/v2/. No v2 exists for: Get Channel Shorts, Get Streams.
// Operation and parameter names never change: saved workflows depend on them. See SocialShared.ts for the
// parameters that only older workflows use.

// A live read can take up to 90 seconds. body: {} so operations with only optional inputs still post JSON.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 100000, body: {} },
});

export const youtubeOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['youtube'],
			},
		},
		options: [
			{
				name: 'Get Channel',
				value: 'channel',
				action: 'Get a you tube channel',
				description:
					'Channel profile and about info. 1 credit; a channel that does not exist is free.',
				routing: request('/api/v2/youtube/channel'),
			},
			{
				name: 'Get Channel Community',
				value: 'channelCommunity',
				action: 'Get you tube channel community posts',
				description: "A channel's community posts. 1 credit; nothing found is free.",
				routing: request('/api/v2/youtube/channel/community'),
			},
			{
				name: 'Get Channel Shorts',
				value: 'channelShorts',
				action: 'Get you tube channel shorts',
				description: 'List shorts published by a YouTube channel',
				routing: {
					request: {
						method: 'POST',
						url: '/api/v1/youtube/channel/shorts',
					},
				},
			},
			{
				name: 'Get Channel Videos',
				value: 'channelVideos',
				action: 'Get you tube channel videos',
				description:
					"A channel's uploaded videos, newest first, 100 a page. 1 credit; nothing found is free.",
				routing: request('/api/v2/youtube/channel/videos'),
			},
			{
				name: 'Get Comment Replies',
				value: 'commentReplies',
				action: 'Get you tube comment replies',
				description:
					'Replies to a specific comment, by its reply_cursor. 1 credit; nothing found is free.',
				routing: request('/api/v2/youtube/comments/replies'),
			},
			{
				name: 'Get Comments',
				value: 'comments',
				action: 'Get you tube video comments',
				description:
					'Top-level comments for a video. Each comment with replies carries a reply_cursor. 1 credit; nothing found is free.',
				routing: request('/api/v2/youtube/comments'),
			},
			{
				name: 'Get Community Post',
				value: 'communityPost',
				action: 'Get a you tube community post',
				description:
					'A single community post: text, author, likes, comment count, attached images, and a cursor for its comments. 1 credit; a post that does not exist is free.',
				routing: request('/api/v2/youtube/community/post'),
			},
			{
				name: 'Get Community Post Comments',
				value: 'communityPostComments',
				action: 'Get you tube community post comments',
				description:
					'Comments on a community post, with likes, reply counts and pagination. 1 credit; nothing found is free.',
				routing: request('/api/v2/youtube/community/post/comments'),
			},
			{
				name: 'Get Metadata',
				value: 'metadata',
				action: 'Get you tube video metadata',
				description:
					'Full details for a single video. 1 credit; a video that does not exist is free.',
				routing: request('/api/v2/youtube/video'),
			},
			{
				name: 'Get Related',
				value: 'related',
				action: 'Get related you tube videos',
				description: 'Videos related to a given video. 1 credit; nothing found is free.',
				routing: request(
					'={{ ![""].includes(String($parameter.additionalOptions?.cursor ?? "")) ? "/api/v1/youtube/related" : "/api/v2/youtube/related" }}',
				),
			},
			{
				name: 'Get Streams',
				value: 'streams',
				action: 'Get you tube video streams',
				description: 'Get playable and downloadable stream URLs for a YouTube video',
				routing: {
					request: {
						method: 'POST',
						url: '/api/v1/youtube/streams',
					},
				},
			},
			{
				name: 'Get Suggestions',
				value: 'suggestions',
				action: 'Get you tube search suggestions',
				description: 'Autocomplete suggestions for a query. 1 credit; nothing found is free.',
				routing: request('/api/v2/youtube/suggestions'),
			},
			{
				name: 'Get Transcript',
				value: 'transcript',
				action: 'Get a you tube video transcript',
				description:
					'Transcript/captions for a video (plain text or timed srt). 5 credits; no transcript is free.',
				routing: request('/api/v2/youtube/transcript'),
			},
			{
				name: 'Get Video',
				value: 'video',
				action: 'Get a you tube video',
				description:
					'Full details for a single video. 1 credit; a video that does not exist is free.',
				routing: request('/api/v2/youtube/video'),
			},
			{
				name: 'Resolve Channel',
				value: 'channelResolve',
				action: 'Resolve a you tube channel',
				description:
					'Resolve a channel @handle or URL to its ID. 1 credit; a channel that does not exist is free.',
				routing: request('/api/v2/youtube/channel/resolve'),
			},
			{
				name: 'Search',
				value: 'search',
				action: 'Search you tube',
				description:
					'Search YouTube videos, or channels with type channel. 2 credits; nothing found is free.',
				routing: request(
					'={{ ![""].includes(String($parameter.additionalOptions?.duration ?? "")) || ![""].includes(String($parameter.additionalOptions?.features ?? "")) || ["movie","playlist"].includes(String($parameter.additionalOptions?.type ?? "")) ? "/api/v1/youtube/search" : "/api/v2/youtube/search" }}',
				),
			},
			{
				name: 'Search Channels',
				value: 'channelSearch',
				action: 'Search you tube channels',
				description: 'Search for channels by name. 1 credit; nothing found is free.',
				routing: request('/api/v2/youtube/channel/search'),
			},
			{
				name: 'Search Shorts',
				value: 'shorts',
				action: 'Search you tube shorts',
				description: 'Search YouTube Shorts. 2 credits; nothing found is free.',
				routing: request('/api/v2/youtube/shorts'),
			},
		],
		default: 'search',
	},
];

export const youtubeFields: INodeProperties[] = [
	{
		displayName: 'Channel ID',
		name: 'channel_id',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['youtube'],
				operation: ['channel', 'channelCommunity', 'channelVideos'],
			},
		},
		placeholder: 'UC_x5XG1OV2P6uZZ5FSM9Ttw',
		description: 'Channel ID, @handle, or URL',
		routing: {
			request: {
				body: {
					channel_id: '={{ $value }}',
				},
			},
		},
	},
	{
		displayName: 'Channel ID',
		name: 'channel_id',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['youtube'],
				operation: ['channelShorts'],
			},
		},
		placeholder: 'UC_x5XG1OV2P6uZZ5FSM9Ttw',
		description: 'YouTube channel ID. For Get Channel you may also pass an @handle or channel URL.',
		routing: {
			request: {
				body: {
					channel_id: '={{ $value }}',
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
				resource: ['youtube'],
				operation: ['commentReplies'],
			},
		},
		placeholder: 'dQw4w9WgXcQ',
		description:
			'Video ID or watch URL the comment is on; for a community post comment, the post ID',
		routing: {
			request: {
				body: {
					video_id: '={{ $value }}',
				},
			},
		},
	},
	{
		displayName: 'Reply Cursor',
		name: 'reply_cursor',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['youtube'],
				operation: ['commentReplies'],
			},
		},
		description: 'Reply_cursor from a comment in the comments or community post comments endpoint',
		routing: {
			request: {
				body: {
					reply_cursor: '={{ $value }}',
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
				resource: ['youtube'],
				operation: ['comments', 'metadata', 'related', 'transcript', 'video'],
			},
		},
		placeholder: 'dQw4w9WgXcQ',
		description: 'Video ID or watch URL',
		routing: {
			request: {
				body: {
					video_id: '={{ $value }}',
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
				resource: ['youtube'],
				operation: ['communityPost', 'communityPostComments'],
			},
		},
		placeholder: 'Ugkx_PqHZYEoCCP7e8WIOrh-1HCvtKoFMzVp',
		description: 'Community post ID or post URL',
		routing: {
			request: {
				body: {
					post_id: '={{ $value }}',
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
				resource: ['youtube'],
				operation: ['streams'],
			},
		},
		placeholder: 'dQw4w9WgXcQ',
		description: 'YouTube video ID or full watch URL',
		routing: {
			request: {
				body: {
					video_id: '={{ $value }}',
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
				resource: ['youtube'],
				operation: ['suggestions', 'search', 'channelSearch', 'shorts'],
			},
		},
		placeholder: 'n8n tutorial',
		description: 'YouTube search query',
		routing: {
			request: {
				body: {
					search: '={{ $value }}',
				},
			},
		},
	},
	{
		displayName: 'Channel',
		name: 'channel',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['youtube'],
				operation: ['channelResolve'],
			},
		},
		placeholder: '@GoogleDevelopers',
		description: 'A channel @handle or URL to resolve to an ID',
		routing: {
			request: {
				body: {
					channel: '={{ $value }}',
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
				resource: ['youtube'],
				operation: [
					'channelCommunity',
					'channelVideos',
					'commentReplies',
					'comments',
					'channelSearch',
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
				resource: ['youtube'],
				operation: ['channelShorts'],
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
				resource: ['youtube'],
				operation: ['communityPostComments'],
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
					'The next_cursor from a previous page, or comments_cursor from the post endpoint',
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
				resource: ['youtube'],
				operation: ['related'],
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
				resource: ['youtube'],
				operation: ['suggestions'],
			},
		},
		placeholder: 'Add Option',
		options: [
			{
				displayName: 'Language',
				name: 'language',
				type: 'string',
				default: 'en',
				description: 'Language code for suggestions (default en)',
				routing: {
					request: {
						body: {
							language: '={{ String($value).trim() || undefined }}',
						},
					},
				},
			},
			{
				displayName: 'Region',
				name: 'region',
				type: 'string',
				default: 'US',
				description: 'Region code for suggestions (default US)',
				routing: {
					request: {
						body: {
							region: '={{ String($value).trim() || undefined }}',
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
				resource: ['youtube'],
				operation: ['transcript'],
			},
		},
		placeholder: 'Add Option',
		options: [
			{
				displayName: 'Format',
				name: 'format',
				type: 'options',
				default: 'text',
				options: [
					{
						name: 'Text',
						value: 'text',
					},
					{
						name: 'SRT (Timed Subtitles)',
						value: 'srt',
					},
				],
				routing: {
					request: {
						body: {
							format: '={{ $value }}',
						},
					},
				},
				description: 'Text (plain) or srt (timed)',
			},
			{
				displayName: 'Language',
				name: 'language',
				type: 'string',
				default: 'en',
				description: 'Caption language, default en',
				routing: {
					request: {
						body: {
							language: '={{ String($value).trim() || undefined }}',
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
				resource: ['youtube'],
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
				displayName: 'Duration (Previous Version)',
				name: 'duration',
				type: 'options',
				default: '',
				options: [
					{
						name: 'Any',
						value: '',
					},
					{
						name: 'Long (> 20 Min)',
						value: 'long',
					},
					{
						name: 'Medium (4-20 Min)',
						value: 'medium',
					},
					{
						name: 'Short (< 4 Min)',
						value: 'short',
					},
				],
				routing: {
					request: {
						body: {
							duration: '={{ [""].includes(String($value)) ? undefined : $value }}',
						},
					},
				},
				description: PREVIOUS_VERSION,
			},
			{
				displayName: 'Features (Previous Version)',
				name: 'features',
				type: 'multiOptions',
				default: [],
				options: [
					{
						name: '360',
						value: '360',
					},
					{
						name: '3D',
						value: '3d',
					},
					{
						name: '4K',
						value: '4k',
					},
					{
						name: 'Creative Commons',
						value: 'creative_commons',
					},
					{
						name: 'HD',
						value: 'hd',
					},
					{
						name: 'HDR',
						value: 'hdr',
					},
					{
						name: 'Live',
						value: 'live',
					},
					{
						name: 'Subtitles',
						value: 'subtitles',
					},
					{
						name: 'VR180',
						value: 'vr180',
					},
				],
				description: PREVIOUS_VERSION,
				routing: {
					request: {
						body: {
							features: '={{ [""].includes(String($value)) ? undefined : $value }}',
						},
					},
				},
			},
			{
				displayName: 'Sort By',
				name: 'sort_by',
				type: 'options',
				default: 'relevance',
				options: [
					{
						name: 'Date',
						value: 'date',
					},
					{
						name: 'Rating',
						value: 'rating',
					},
					{
						name: 'Relevance',
						value: 'relevance',
					},
					{
						name: 'View Count',
						value: 'view_count',
					},
				],
				routing: {
					request: {
						body: {
							sort_by: '={{ $value }}',
						},
					},
				},
			},
			{
				displayName: 'Type',
				name: 'type',
				type: 'options',
				default: 'video',
				options: [
					{
						name: 'Channel',
						value: 'channel',
					},
					{
						name: 'Movie (Previous Version)',
						value: 'movie',
						description: PREVIOUS_VERSION,
					},
					{
						name: 'Playlist (Previous Version)',
						value: 'playlist',
						description: PREVIOUS_VERSION,
					},
					{
						name: 'Video',
						value: 'video',
					},
				],
				routing: {
					request: {
						body: {
							type: '={{ $value }}',
						},
					},
				},
				description: 'Video (default) or channel',
			},
			{
				displayName: 'Upload Date',
				name: 'upload_date',
				type: 'options',
				default: '',
				options: [
					{
						name: 'Any Time',
						value: '',
					},
					{
						name: 'Last Hour',
						value: 'last_hour',
					},
					{
						name: 'This Month',
						value: 'this_month',
					},
					{
						name: 'This Week',
						value: 'this_week',
					},
					{
						name: 'This Year',
						value: 'this_year',
					},
					{
						name: 'Today',
						value: 'today',
					},
				],
				routing: {
					request: {
						body: {
							upload_date: '={{ $value || undefined }}',
						},
					},
				},
				description:
					"Upload-time filter. Results then come in YouTube's own order, so sort_by other than relevance is refused.",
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
				resource: ['youtube'],
				operation: ['shorts'],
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
				displayName: 'Sort By',
				name: 'sort_by',
				type: 'options',
				default: 'relevance',
				options: [
					{
						name: 'Date',
						value: 'date',
					},
					{
						name: 'Rating',
						value: 'rating',
					},
					{
						name: 'Relevance',
						value: 'relevance',
					},
					{
						name: 'View Count',
						value: 'view_count',
					},
				],
				routing: {
					request: {
						body: {
							sort_by: '={{ $value }}',
						},
					},
				},
			},
		],
	},
];
