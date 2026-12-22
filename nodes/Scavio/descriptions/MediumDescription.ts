import type { INodeProperties } from 'n8n-workflow';

// Medium, 7 operations. Texts mirror the API's own request schemas.

// A live read can take up to 90 seconds. body: {} so operations with only optional inputs still post JSON.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 100000, body: {} },
});

export const mediumOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['medium'],
			},
		},
		options: [
			{
				name: 'Get Post',
				value: 'post',
				action: 'Get medium post',
				description:
					'One Medium story by link: full text and paragraphs, tags, clap, clapper and response counts, word count, author and publication. A member-only story comes with its public preview only. 2 credits; nothing found and failed calls are free.',
				routing: request('/api/v1/medium/post'),
			},
			{
				name: 'Get Profile',
				value: 'profile',
				action: 'Get medium profile',
				description:
					'A Medium author: name, bio, follower and following counts, avatar, and whether they are in the Partner Program. 2 credits; nothing found and failed calls are free.',
				routing: request('/api/v1/medium/profile'),
			},
			{
				name: 'Get Publication',
				value: 'publication',
				action: 'Get medium publication',
				description:
					'A Medium publication: name, tagline, description, subscriber count, its own domain and who created it. 4 credits; nothing found and failed calls are free.',
				routing: request('/api/v1/medium/publication'),
			},
			{
				name: 'Get Publication Posts',
				value: 'publicationPosts',
				action: 'Get medium publication posts',
				description:
					'Stories of a Medium publication, newest first, 10 a page, with text, tags, clap and response counts and reading time. Member-only stories can be cut to the public preview. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/medium/publication/posts'),
			},
			{
				name: 'Get Tag Posts',
				value: 'tagPosts',
				action: 'Get medium tag posts',
				description:
					'The latest stories under a Medium tag, 10 a page, with text, tags, clap and response counts and reading time. Stories come in every language. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/medium/tag/posts'),
			},
			{
				name: 'Get User Posts',
				value: 'userPosts',
				action: 'Get medium user posts',
				description:
					"An author's stories, newest first, 10 a page, with text, tags, clap and response counts and reading time. Member-only stories can be cut to the public preview. 1 credit; nothing found and failed calls are free.",
				routing: request('/api/v1/medium/user/posts'),
			},
			{
				name: 'Search Tags',
				value: 'searchTags',
				action: 'Search medium tags',
				description:
					'Medium tags that match a keyword, 10 a page, with follower and story counts. 2 credits; nothing found and failed calls are free.',
				routing: request('/api/v1/medium/search/tags'),
			},
		],
		default: 'post',
	},
];

export const mediumFields: INodeProperties[] = [
	{
		displayName: 'URL',
		name: 'url',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['medium'],
				operation: ['post'],
			},
		},
		placeholder: 'https://netflixtechblog.com/building-a-real-time-ads-entity-graph-68e747e53371',
		description: 'Story link, or its ID',
		routing: {
			request: {
				body: {
					url: '={{ String($value).trim() || undefined }}',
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
				resource: ['medium'],
				operation: ['profile', 'userPosts'],
			},
		},
		placeholder: 'netflixtechblog',
		description: 'Medium username, with or without @, or a profile link',
		routing: {
			request: {
				body: {
					username: '={{ String($value).trim() || undefined }}',
				},
			},
		},
	},
	{
		displayName: 'Publication',
		name: 'publication',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['medium'],
				operation: ['publication', 'publicationPosts'],
			},
		},
		placeholder: 'netflix-techblog',
		description: "The publication's name in its Medium link, or the link itself",
		routing: {
			request: {
				body: {
					publication: '={{ String($value).trim() || undefined }}',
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
				resource: ['medium'],
				operation: ['searchTags'],
			},
		},
		placeholder: 'machine learning',
		routing: {
			request: {
				body: {
					keyword: '={{ String($value).trim() || undefined }}',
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
				resource: ['medium'],
				operation: ['tagPosts'],
			},
		},
		placeholder: 'machine-learning',
		description: 'Tag as in its Medium link. Spaces become hyphens. Find tags with search/tags',
		routing: {
			request: {
				body: {
					tag: '={{ String($value).trim() || undefined }}',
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
				resource: ['medium'],
				operation: ['publicationPosts', 'searchTags', 'tagPosts', 'userPosts'],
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
];
