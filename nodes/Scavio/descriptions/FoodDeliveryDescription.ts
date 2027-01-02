import type { INodeProperties } from 'n8n-workflow';

// Food delivery sites on one API shape, backend routes/doordash.ts and routes/ubereats.ts: the restaurants of a US
// city, and one restaurant's menu. Prices in USD. DoorDash 2 credits a call, Uber Eats 1.
// A restaurant is read by its link or its ID, from one field: no ID holds a slash. TalabatDescription.ts shares the helpers.

interface DeliverySite {
	resource: string;
	name: string;
	/** Operation descriptions, 100 characters at most. */
	stores: string;
	store: string;
	cuisine: string;
	restaurant: string;
	/** Pages of a city's main list; left out when there is one. */
	maxPage?: number;
}

const SITES: DeliverySite[] = [
	{
		resource: 'doordash',
		name: 'DoorDash',
		stores: 'Up to 50 restaurants DoorDash lists for a US city, all cuisines or one',
		store: 'One US restaurant on DoorDash with its whole current menu, by link or ID',
		cuisine:
			"A DoorDash cuisine, such as mexican, thai or bakery. The cuisines list in the answer names some. Leave empty for the city's main list.",
		restaurant: 'https://www.doordash.com/store/rainbow-donuts-phoenix-2160069/',
	},
	{
		resource: 'ubereats',
		name: 'Uber Eats',
		stores: 'Restaurants of a US city on Uber Eats, 20 a page, or about 20 of one cuisine',
		store: 'All menus of one US restaurant on Uber Eats, breakfast included, by link or ID',
		cuisine:
			'One of the cuisines the answer lists for this city, such as mexican, pizza or thai. Leave empty for all restaurants.',
		restaurant: 'https://www.ubereats.com/store/taco-bell-7153-e-thomas-rd/GE3Aei6BSX-3sz4ryggrrg',
		maxPage: 5,
	},
];

export const deliveryRequest = (resource: string) => (endpoint: string) => ({
	request: {
		method: 'POST' as const,
		url: `/api/v1/${resource}/${endpoint}`,
		timeout: 100000,
		body: {},
	},
});

/** One field for a link or an ID, sent as url or as the named ID. */
export const linkOrId = (idKey: string): INodeProperties['routing'] => ({
	request: {
		body: {
			url: '={{ String($value).includes("/") ? String($value).trim() : undefined }}',
			[idKey]: '={{ String($value).includes("/") ? undefined : String($value).trim() }}',
		},
	},
});

export const cuisineField = (
	displayOptions: INodeProperties['displayOptions'],
	placeholder: string,
	description: string,
): INodeProperties => ({
	displayName: 'Cuisine',
	name: 'cuisine',
	type: 'string',
	default: '',
	placeholder,
	displayOptions,
	description,
	routing: { request: { body: { cuisine: '={{ String($value).trim() || undefined }}' } } },
});

export const pageField = (
	displayOptions: INodeProperties['displayOptions'],
	maxValue: number,
	description: string,
): INodeProperties => ({
	displayName: 'Page',
	name: 'page',
	type: 'number',
	default: 1,
	typeOptions: { minValue: 1, maxValue },
	displayOptions,
	description,
	routing: { request: { body: { page: '={{ $value === 1 ? undefined : $value }}' } } },
});

function deliveryOperations({ resource, name, stores, store }: DeliverySite): INodeProperties[] {
	const request = deliveryRequest(resource);
	return [
		{
			displayName: 'Operation',
			name: 'operation',
			type: 'options',
			noDataExpression: true,
			displayOptions: { show: { resource: [resource] } },
			options: [
				{
					name: 'Find Restaurants',
					value: 'stores',
					action: `Find ${name} restaurants`,
					description: stores,
					routing: request('stores'),
				},
				{
					name: 'Get Restaurant Menu',
					value: 'store',
					action: `Get ${name} restaurant menu`,
					description: store,
					routing: request('store'),
				},
			],
			default: 'stores',
		},
	];
}

function deliveryFields(site: DeliverySite): INodeProperties[] {
	const { resource, name, cuisine, restaurant, maxPage } = site;
	const show = (operation: string) => ({ show: { resource: [resource], operation: [operation] } });
	return [
		{
			displayName: 'City',
			name: 'city',
			type: 'string',
			default: '',
			required: true,
			placeholder: 'Phoenix, AZ',
			displayOptions: show('stores'),
			description: `US city with its two-letter state, or the ${name} link of a US city`,
			routing: { request: { body: { city: '={{ String($value).trim() }}' } } },
		},
		cuisineField(show('stores'), 'mexican', cuisine),
		...(maxPage
			? [
					pageField(
						show('stores'),
						maxPage,
						`Page of the city's main list, 1 to ${maxPage}. A cuisine has one page: keep 1.`,
					),
				]
			: []),
		{
			displayName: 'Restaurant URL or ID',
			name: 'restaurant',
			type: 'string',
			default: '',
			required: true,
			placeholder: restaurant,
			displayOptions: show('store'),
			description: `Link of a US restaurant on ${name}, or the store_id from Find Restaurants`,
			routing: linkOrId('store_id'),
		},
	];
}

export const foodDeliveryOperations: INodeProperties[] = SITES.flatMap(deliveryOperations);
export const foodDeliveryFields: INodeProperties[] = SITES.flatMap(deliveryFields);
