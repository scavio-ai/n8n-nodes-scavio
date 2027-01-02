import type { INodeProperties } from 'n8n-workflow';

// DoorDash, US restaurants: the restaurants of a city, and one restaurant's menu. Backend routes/doordash.ts.
// 2 credits each, prices in USD. A restaurant is read by its link or its ID, from one field: no ID holds a slash.

const NAME = 'DoorDash';
const show = (operation: string) => ({ show: { resource: ['doordash'], operation: [operation] } });
const request = (endpoint: string) => ({
	request: {
		method: 'POST' as const,
		url: `/api/v1/doordash/${endpoint}`,
		timeout: 100000,
		body: {},
	},
});

export const doordashOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['doordash'] } },
		options: [
			{
				name: 'Find Restaurants',
				value: 'stores',
				action: `Find ${NAME} restaurants`,
				description: 'Up to 50 restaurants DoorDash lists for a US city, all cuisines or one',
				routing: request('stores'),
			},
			{
				name: 'Get Restaurant Menu',
				value: 'store',
				action: `Get a ${NAME} restaurant menu`,
				description: 'One US restaurant on DoorDash with its whole current menu, by link or ID',
				routing: request('store'),
			},
		],
		default: 'stores',
	},
];

export const doordashFields: INodeProperties[] = [
	{
		displayName: 'City',
		name: 'city',
		type: 'string',
		default: '',
		required: true,
		placeholder: 'Phoenix, AZ',
		displayOptions: show('stores'),
		description: 'US city with its two-letter state, or a DoorDash city link',
		routing: { request: { body: { city: '={{ String($value).trim() }}' } } },
	},
	{
		displayName: 'Cuisine',
		name: 'cuisine',
		type: 'string',
		default: '',
		placeholder: 'mexican',
		displayOptions: show('stores'),
		description:
			"A DoorDash cuisine, such as mexican, thai or bakery. The cuisines list in the answer names some. Leave empty for the city's main list.",
		routing: { request: { body: { cuisine: '={{ String($value).trim() || undefined }}' } } },
	},
	{
		displayName: 'Restaurant URL or ID',
		name: 'restaurant',
		type: 'string',
		default: '',
		required: true,
		placeholder: 'https://www.doordash.com/store/rainbow-donuts-phoenix-2160069/',
		displayOptions: show('store'),
		description: 'Link of a DoorDash restaurant, or the store_id from Find Restaurants',
		routing: {
			request: {
				body: {
					url: '={{ String($value).includes("/") ? String($value).trim() : undefined }}',
					store_id: '={{ String($value).includes("/") ? undefined : String($value).trim() }}',
				},
			},
		},
	},
];
