import type { INodeProperties } from 'n8n-workflow';

// DeviantArt, 5 operations. Texts mirror the API's own request schemas.

// A live read can take up to 90 seconds. body: {} so operations with only optional inputs still post JSON.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 100000, body: {} },
});

export const deviantartOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['deviantart'],
			},
		},
		options: [
			{
				name: 'Get Popular',
				value: 'popular',
				action: 'Get deviantart popular',
				description:
					'Popular works on DeviantArt, up to 30 a page. With a category, the list also holds works from earlier years. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/deviantart/popular'),
			},
			{
				name: 'Get Post',
				value: 'post',
				action: 'Get deviantart post',
				description:
					'One work: image links, size, tags, content rating, and view, favorite, comment and download counts. 2 credits; nothing found and failed calls are free.',
				routing: request('/api/v1/deviantart/post'),
			},
			{
				name: 'Get Profile',
				value: 'profile',
				action: 'Get deviantart profile',
				description:
					'An artist or group: tagline, avatar, watcher, watching and work counts, page views, favorites and when the account was created. 2 credits; nothing found and failed calls are free.',
				routing: request('/api/v1/deviantart/profile'),
			},
			{
				name: 'Get User Posts',
				value: 'userPosts',
				action: 'Get deviantart user posts',
				description:
					"The works in an artist's gallery, 30 a page. 1 credit; nothing found and failed calls are free.",
				routing: request('/api/v1/deviantart/user/posts'),
			},
			{
				name: 'Search',
				value: 'search',
				action: 'Search deviantart',
				description:
					'Works that match a keyword, 30 a page, with title, description, image links and the artist. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/deviantart/search'),
			},
		],
		default: 'search',
	},
];

export const deviantartFields: INodeProperties[] = [
	{
		displayName: 'URL',
		name: 'url',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['deviantart'],
				operation: ['post'],
			},
		},
		placeholder:
			'https://www.deviantart.com/yuumei/art/Star-Projector-Kickstarter-now-live%21-1322836704',
		description: 'Link of a DeviantArt artwork (deviantart.com/&lt;artist&gt;/art/...)',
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
				resource: ['deviantart'],
				operation: ['profile', 'userPosts'],
			},
		},
		placeholder: 'yuumei',
		description: 'DeviantArt username, with or without @, or a profile link',
		routing: {
			request: {
				body: {
					username: '={{ String($value).trim() || undefined }}',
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
				resource: ['deviantart'],
				operation: ['search'],
			},
		},
		placeholder: 'landscape',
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
				resource: ['deviantart'],
				operation: ['popular', 'search'],
			},
		},
		placeholder: 'Add Option',
		options: [
			{
				displayName: 'Category',
				name: 'category',
				type: 'options',
				default: 'digital_art',
				options: [
					{
						name: 'Designs',
						value: 'designs',
					},
					{
						name: 'Digital Art',
						value: 'digital_art',
					},
					{
						name: 'Fan Art',
						value: 'fan_art',
					},
					{
						name: 'Film Animation',
						value: 'film_animation',
					},
					{
						name: 'Literature',
						value: 'literature',
					},
					{
						name: 'Photography',
						value: 'photography',
					},
					{
						name: 'Traditional Art',
						value: 'traditional_art',
					},
				],
				description: 'Only works of this category. Default all.',
				routing: {
					request: {
						body: {
							category: '={{ $value }}',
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
		],
	},
	{
		displayName: 'Additional Options',
		name: 'additionalOptions',
		type: 'collection',
		default: {},
		displayOptions: {
			show: {
				resource: ['deviantart'],
				operation: ['userPosts'],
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
