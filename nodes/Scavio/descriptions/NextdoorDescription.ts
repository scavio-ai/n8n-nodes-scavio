import type { INodeProperties } from 'n8n-workflow';

// Nextdoor, 2 operations. Texts mirror the API's own request schemas.

// A live read can take up to 90 seconds. body: {} so operations with only optional inputs still post JSON.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 100000, body: {} },
});

export const nextdoorOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['nextdoor'],
			},
		},
		options: [
			{
				name: 'Get City Neighborhoods',
				value: 'cityNeighborhoods',
				action: 'Get nextdoor city neighborhoods',
				description:
					'The neighborhoods of a city on Nextdoor with their page links, in alphabetical order, 25 a page. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/nextdoor/city/neighborhoods'),
			},
			{
				name: 'Get Profile',
				value: 'profile',
				action: 'Get nextdoor profile',
				description:
					'A public Nextdoor page of a city, a neighborhood or a public agency such as a police department. City pages carry the most: residents, average age and income, homeowner share, scores, counts of neighborhoods, groups and classifieds, and FAQs. Neighborhood and agency pages carry name, description and image; the other fields are null. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/nextdoor/profile'),
			},
		],
		default: 'cityNeighborhoods',
	},
];

export const nextdoorFields: INodeProperties[] = [
	{
		displayName: 'URL',
		name: 'url',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['nextdoor'],
				operation: ['cityNeighborhoods'],
			},
		},
		placeholder: 'https://nextdoor.com/city/austin--tx/',
		description: 'Link of a city page',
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
				resource: ['nextdoor'],
				operation: ['profile'],
			},
		},
		placeholder: 'https://nextdoor.com/city/austin--tx/',
		description: 'Link of a city, neighborhood or agency-detail page',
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
				resource: ['nextdoor'],
				operation: ['cityNeighborhoods'],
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
