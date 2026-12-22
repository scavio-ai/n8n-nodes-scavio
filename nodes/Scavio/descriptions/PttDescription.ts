import type { INodeProperties } from 'n8n-workflow';

// PTT, 6 operations. Texts mirror the API's own request schemas.

// A live read can take up to 90 seconds. body: {} so operations with only optional inputs still post JSON.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 100000, body: {} },
});

export const pttOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['ptt'],
			},
		},
		options: [
			{
				name: 'Get Board Posts',
				value: 'boardPosts',
				action: 'Get ptt board posts',
				description:
					"Posts on one board of PTT, Taiwan's largest bulletin board, newest first, about 20 a page. The first page also carries the pinned posts. score is pushes minus boos as the board shows it, so it stops at 100. 9 credits; nothing found and failed calls are free.",
				routing: request('/api/v1/ptt/board/posts'),
			},
			{
				name: 'Get Boards Directory',
				value: 'boardsDirectory',
				action: 'Get ptt boards directory',
				description:
					"One level of PTT's board directory. Without folder_id it is the top level. Send the ID of a folder as folder_id to open it; a row of type board is a board whose name the other endpoints take. 2 credits; nothing found and failed calls are free.",
				routing: request('/api/v1/ptt/boards/directory'),
			},
			{
				name: 'Get Boards Trending',
				value: 'boardsTrending',
				action: 'Get ptt boards trending',
				description:
					"PTT's busiest boards right now, up to 128 in one answer, by the number of people online. A board's name is what the other endpoints take as board. 2 credits; nothing found and failed calls are free.",
				routing: request('/api/v1/ptt/boards/trending'),
			},
			{
				name: 'Get Post',
				value: 'post',
				action: 'Get ptt post',
				description:
					'One PTT post with its full text, links, images and every comment in one answer, plus its push, boo and neutral (arrow) counts. posted_at_local of a comment is month, day and time in Taiwan: PTT shows no year. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/ptt/post'),
			},
			{
				name: 'Get Post Comments',
				value: 'postComments',
				action: 'Get ptt post comments',
				description:
					"Comments on a PTT post in floor order, 50 a page, optionally only pushes, boos or arrows, or only one user's. total_count is the number that match. The post endpoint returns all comments at once. 1 credit; nothing found and failed calls are free.",
				routing: request('/api/v1/ptt/post/comments'),
			},
			{
				name: 'Search',
				value: 'search',
				action: 'Search ptt',
				description:
					'Posts on one PTT board whose title matches a keyword, newest first, 20 a page. PTT has no search across boards. score is pushes minus boos as the board shows it, so it stops at 100. 9 credits; nothing found and failed calls are free.',
				routing: request('/api/v1/ptt/search'),
			},
		],
		default: 'search',
	},
];

export const pttFields: INodeProperties[] = [
	{
		displayName: 'Board',
		name: 'board',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['ptt'],
				operation: ['boardPosts', 'search'],
			},
		},
		placeholder: 'Stock',
		description: 'English board name (any case) or a board link',
		routing: {
			request: {
				body: {
					board: '={{ String($value).trim() || undefined }}',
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
				resource: ['ptt'],
				operation: ['post', 'postComments'],
			},
		},
		placeholder: 'https://www.ptt.cc/bbs/Stock/M.1797928322.A.714.html',
		description: 'Post link, as in the URL of a listed post',
		routing: {
			request: {
				body: {
					url: '={{ String($value).trim() || undefined }}',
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
				resource: ['ptt'],
				operation: ['search'],
			},
		},
		placeholder: 'NVIDIA',
		description:
			"Words in the title. PTT's own operators work too: author:&lt;username&gt;, recommend:50 (at least 50 pushes), thread:&lt;title&gt;.",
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
				resource: ['ptt'],
				operation: ['boardPosts', 'search'],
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
				resource: ['ptt'],
				operation: ['boardsDirectory'],
			},
		},
		placeholder: 'Add Option',
		options: [
			{
				displayName: 'Folder ID',
				name: 'folder_id',
				type: 'string',
				default: '',
				placeholder: '2870',
				description: 'ID of a row of type folder',
				routing: {
					request: {
						body: {
							folder_id: '={{ String($value).trim() || undefined }}',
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
				resource: ['ptt'],
				operation: ['boardsTrending'],
			},
		},
		placeholder: 'Add Option',
		options: [
			{
				displayName: 'Keyword',
				name: 'keyword',
				type: 'string',
				default: '',
				placeholder: 'baseball',
				description: 'Only hot boards whose name or title contains this',
				routing: {
					request: {
						body: {
							keyword: '={{ String($value).trim() || undefined }}',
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
				resource: ['ptt'],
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
				displayName: 'Sentiment',
				name: 'sentiment',
				type: 'options',
				default: 'all',
				options: [
					{
						name: 'All',
						value: 'all',
					},
					{
						name: 'Arrow',
						value: 'arrow',
					},
					{
						name: 'Boo',
						value: 'boo',
					},
					{
						name: 'Push',
						value: 'push',
					},
				],
				description: 'Push = upvote, boo = downvote, arrow = neutral. Default all.',
				routing: {
					request: {
						body: {
							sentiment: '={{ $value }}',
						},
					},
				},
			},
			{
				displayName: 'Username',
				name: 'username',
				type: 'string',
				default: '',
				description: "Only this user's comments",
				routing: {
					request: {
						body: {
							username: '={{ String($value).trim() || undefined }}',
						},
					},
				},
			},
		],
	},
];
