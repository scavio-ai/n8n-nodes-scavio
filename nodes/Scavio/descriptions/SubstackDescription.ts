import type { INodeProperties } from 'n8n-workflow';

// Substack, 7 operations. Texts mirror the API's own request schemas.

// A live read can take up to 90 seconds. body: {} so operations with only optional inputs still post JSON.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 100000, body: {} },
});

export const substackOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['substack'],
			},
		},
		options: [
			{
				name: 'Get Post',
				value: 'post',
				action: 'Get substack post',
				description:
					'One Substack post by link: title, subtitle, preview text, audience, tags, like, comment and restack counts, word count, author and publication. The full body is not included. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/substack/post'),
			},
			{
				name: 'Get Post Comments',
				value: 'postComments',
				action: 'Get substack post comments',
				description:
					'Comments and replies on a post, 20 a page. A reply carries the ID of the comment it answers. Empty when a publication keeps its comments to subscribers. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/substack/post/comments'),
			},
			{
				name: 'Get Publication',
				value: 'publication',
				action: 'Get substack publication',
				description:
					'One Substack publication by link: name, description, language, own domain, author, images and whether it sells paid subscriptions. The subscriber count is often not shown. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/substack/publication'),
			},
			{
				name: 'Get Publication Posts',
				value: 'publicationPosts',
				action: 'Get substack publication posts',
				description:
					'Posts of a publication, newest first, 10 a page, with preview text, audience, like, comment and restack counts and word count. Limit them to a date range with since and until. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/substack/publication/posts'),
			},
			{
				name: 'Get User Notes',
				value: 'userNotes',
				action: 'Get substack user notes',
				description:
					"A writer's Notes feed, newest first, 25 a page: their short notes and the posts they restacked. 1 credit; nothing found and failed calls are free.",
				routing: request('/api/v1/substack/user/notes'),
			},
			{
				name: 'Search',
				value: 'search',
				action: 'Search substack',
				description:
					'Substack publications and writers that match a keyword, 10 a page, with description, author and subscriber count where Substack shows it. Large subscriber counts are rounded by Substack. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/substack/search'),
			},
			{
				name: 'Search Posts',
				value: 'searchPosts',
				action: 'Search substack posts',
				description:
					"Posts across all of Substack that match a keyword, up to 12 a page, with an excerpt, like, comment and restack counts, word count and the publication's subscriber count. 2 credits; nothing found and failed calls are free.",
				routing: request('/api/v1/substack/search/posts'),
			},
		],
		default: 'search',
	},
];

export const substackFields: INodeProperties[] = [
	{
		displayName: 'URL',
		name: 'url',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['substack'],
				operation: ['post', 'postComments'],
			},
		},
		placeholder: 'https://www.generativevalue.com/p/an-overview-of-the-semiconductor',
		description: 'Post link, as returned in URL by publication/posts',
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
				resource: ['substack'],
				operation: ['publication', 'publicationPosts'],
			},
		},
		placeholder: 'https://lenny.substack.com',
		description:
			"The publication's link, on substack.com or its own domain, or the name before .substack.com",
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
				resource: ['substack'],
				operation: ['search'],
			},
		},
		placeholder: 'technology',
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
				resource: ['substack'],
				operation: ['searchPosts'],
			},
		},
		placeholder: 'semiconductor',
		routing: {
			request: {
				body: {
					keyword: '={{ String($value).trim() || undefined }}',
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
				resource: ['substack'],
				operation: ['userNotes'],
			},
		},
		placeholder: 'lenny',
		description: 'Substack username, with or without @, or a profile link',
		routing: {
			request: {
				body: {
					username: '={{ String($value).trim() || undefined }}',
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
				resource: ['substack'],
				operation: ['postComments', 'search', 'searchPosts', 'userNotes'],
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
				resource: ['substack'],
				operation: ['publicationPosts'],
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
				displayName: 'Since',
				name: 'since',
				type: 'string',
				default: '',
				placeholder: '2026-10-01',
				description: 'Only posts published on or after this date (YYYY-MM-DD)',
				routing: {
					request: {
						body: {
							since: '={{ String($value).trim() || undefined }}',
						},
					},
				},
			},
			{
				displayName: 'Until',
				name: 'until',
				type: 'string',
				default: '',
				placeholder: '2026-12-01',
				description: 'Only posts published on or before this date (YYYY-MM-DD)',
				routing: {
					request: {
						body: {
							until: '={{ String($value).trim() || undefined }}',
						},
					},
				},
			},
		],
	},
];
