import type { INodeProperties } from 'n8n-workflow';

// Dribbble, 3 operations. Texts mirror the API's own request schemas.

// A live read can take up to 90 seconds. body: {} so operations with only optional inputs still post JSON.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 100000, body: {} },
});

export const dribbbleOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['dribbble'],
			},
		},
		options: [
			{
				name: 'Get Profile',
				value: 'profile',
				action: 'Get dribbble profile',
				description:
					'A designer or studio: name, bio, avatar, location, follower count and rating, where the profile shows them. Takes up to a minute. 3 credits; nothing found and failed calls are free.',
				routing: request('/api/v1/dribbble/profile'),
			},
			{
				name: 'Search',
				value: 'search',
				action: 'Search dribbble',
				description:
					'Shots (design works) that match a keyword, 24 a page, with image, tags, views, likes and the designer. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/dribbble/search'),
			},
			{
				name: 'Search Users',
				value: 'searchUsers',
				action: 'Search dribbble users',
				description:
					'Designers and studios for hire, up to 30 a page, by specialty, location, rating and budget, with rating, review count, starting price and response time. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/dribbble/search/users'),
			},
		],
		default: 'search',
	},
];

export const dribbbleFields: INodeProperties[] = [
	{
		displayName: 'Username',
		name: 'username',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['dribbble'],
				operation: ['profile'],
			},
		},
		placeholder: 'halolab',
		description: 'Dribbble username, with or without @, or a profile link',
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
				resource: ['dribbble'],
				operation: ['search'],
			},
		},
		placeholder: 'dashboard',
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
				resource: ['dribbble'],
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
				displayName: 'Sort',
				name: 'sort',
				type: 'options',
				default: 'popular',
				options: [
					{
						name: 'Most Viewed',
						value: 'most_viewed',
					},
					{
						name: 'Newest',
						value: 'newest',
					},
					{
						name: 'Popular',
						value: 'popular',
					},
				],
				description: 'Order of the shots',
				routing: {
					request: {
						body: {
							sort: '={{ $value }}',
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
				resource: ['dribbble'],
				operation: ['searchUsers'],
			},
		},
		placeholder: 'Add Option',
		options: [
			{
				displayName: 'Category',
				name: 'category',
				type: 'options',
				default: 'animation',
				options: [
					{
						name: 'Animation',
						value: 'animation',
					},
					{
						name: 'Branding',
						value: 'branding',
					},
					{
						name: 'Illustration',
						value: 'illustration',
					},
					{
						name: 'Mobile',
						value: 'mobile',
					},
					{
						name: 'Print',
						value: 'print',
					},
					{
						name: 'Product Design',
						value: 'product-design',
					},
					{
						name: 'Typography',
						value: 'typography',
					},
					{
						name: 'Web Design',
						value: 'web-design',
					},
				],
				description: 'Specialty of the designer',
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
			{
				displayName: 'Location',
				name: 'location',
				type: 'string',
				default: '',
				placeholder: 'London',
				description: 'City, region or country of the designer',
				routing: {
					request: {
						body: {
							location: '={{ String($value).trim() || undefined }}',
						},
					},
				},
			},
			{
				displayName: 'Min Budget',
				name: 'min_budget',
				type: 'number',
				default: 0,
				description: 'Lowest project budget in US dollars',
				routing: {
					request: {
						body: {
							min_budget: '={{ $value }}',
						},
					},
				},
			},
			{
				displayName: 'Min Rating',
				name: 'min_rating',
				type: 'number',
				default: 1,
				description: 'Lowest rating, 1 to 4 stars',
				routing: {
					request: {
						body: {
							min_rating: '={{ $value }}',
						},
					},
				},
			},
			{
				displayName: 'Pro Only',
				name: 'pro_only',
				type: 'boolean',
				default: false,
				description: 'Whether to apply this: Only accounts with Dribbble Pro',
				routing: {
					request: {
						body: {
							pro_only: '={{ $value }}',
						},
					},
				},
			},
		],
	},
];
