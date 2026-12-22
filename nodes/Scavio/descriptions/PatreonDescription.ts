import type { INodeProperties } from 'n8n-workflow';

// Patreon, 3 operations. Texts mirror the API's own request schemas.

// A live read can take up to 90 seconds. body: {} so operations with only optional inputs still post JSON.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 100000, body: {} },
});

export const patreonOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['patreon'],
			},
		},
		options: [
			{
				name: 'Get Creators',
				value: 'creators',
				action: 'Get patreon creators',
				description:
					'The creators with the most patrons in a category, or across Patreon with top-1000, 20 a page: rank, patron count, tagline and launch date. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/patreon/creators'),
			},
			{
				name: 'Get Profile',
				value: 'profile',
				action: 'Get patreon profile',
				description:
					"A creator's page: what they make, about text, post count, currency, images and launch date. Patron counts, tiers and social links are often not available and then come back empty. 1 credit; nothing found and failed calls are free.",
				routing: request('/api/v1/patreon/profile'),
			},
			{
				name: 'Get User Posts',
				value: 'userPosts',
				action: 'Get patreon user posts',
				description:
					"A creator's posts, newest first, 20 a page: title, type, like and comment counts, date and link. The body of paid posts is not included. 1 credit; nothing found and failed calls are free.",
				routing: request('/api/v1/patreon/user/posts'),
			},
		],
		default: 'creators',
	},
];

export const patreonFields: INodeProperties[] = [
	{
		displayName: 'Category',
		name: 'category',
		type: 'options',
		required: true,
		default: 'top-1000',
		displayOptions: {
			show: {
				resource: ['patreon'],
				operation: ['creators'],
			},
		},
		options: [
			{
				name: '3D Printing',
				value: '3d-printing',
			},
			{
				name: 'Adult 3d Printing',
				value: 'adult-3d-printing',
			},
			{
				name: 'Adult Animation',
				value: 'adult-animation',
			},
			{
				name: 'Adult Comics',
				value: 'adult-comics',
			},
			{
				name: 'Adult Cosplay',
				value: 'adult-cosplay',
			},
			{
				name: 'Adult Crafts Diy',
				value: 'adult-crafts-diy',
			},
			{
				name: 'Adult Dance Theater',
				value: 'adult-dance-theater',
			},
			{
				name: 'Adult Drawing Painting',
				value: 'adult-drawing-painting',
			},
			{
				name: 'Adult Games',
				value: 'adult-games',
			},
			{
				name: 'Adult Magazine',
				value: 'adult-magazine',
			},
			{
				name: 'Adult Music',
				value: 'adult-music',
			},
			{
				name: 'Adult Other',
				value: 'adult-other',
			},
			{
				name: 'Adult Photography',
				value: 'adult-photography',
			},
			{
				name: 'Adult Podcasts',
				value: 'adult-podcasts',
			},
			{
				name: 'Adult Video',
				value: 'adult-video',
			},
			{
				name: 'Adult Writing',
				value: 'adult-writing',
			},
			{
				name: 'Animals',
				value: 'animals',
			},
			{
				name: 'Animation',
				value: 'animation',
			},
			{
				name: 'Comics',
				value: 'comics',
			},
			{
				name: 'Cosplay',
				value: 'cosplay',
			},
			{
				name: 'Crafts Diy',
				value: 'crafts-diy',
			},
			{
				name: 'Dance Theater',
				value: 'dance-theater',
			},
			{
				name: 'Drawing Painting',
				value: 'drawing-painting',
			},
			{
				name: 'Finance',
				value: 'finance',
			},
			{
				name: 'Games',
				value: 'games',
			},
			{
				name: 'Magazine',
				value: 'magazine',
			},
			{
				name: 'Music',
				value: 'music',
			},
			{
				name: 'Other',
				value: 'other',
			},
			{
				name: 'Photography',
				value: 'photography',
			},
			{
				name: 'Podcasts',
				value: 'podcasts',
			},
			{
				name: 'Top 1000',
				value: 'top-1000',
			},
			{
				name: 'Video',
				value: 'video',
			},
			{
				name: 'Writing',
				value: 'writing',
			},
		],
		description: 'Creator category. top-1000 is the overall ranking.',
		routing: {
			request: {
				body: {
					category: '={{ $value }}',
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
				resource: ['patreon'],
				operation: ['profile', 'userPosts'],
			},
		},
		placeholder: 'kurzgesagt',
		description: "The creator's name in the page link, with or without @, or the page link itself",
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
				resource: ['patreon'],
				operation: ['creators', 'userPosts'],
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
