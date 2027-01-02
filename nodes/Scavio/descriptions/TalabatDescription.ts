import type { INodeProperties } from 'n8n-workflow';
import { cuisineField, deliveryRequest, linkOrId, pageField } from './FoodDeliveryDescription';

// Talabat, United Arab Emirates, backend routes/talabat.ts: the areas it delivers to, the restaurants of an area, and
// one branch's menu. 1 credit a call, prices in AED, English or Arabic.

const NAME = 'Talabat';
const request = deliveryRequest('talabat');
const show = (...operation: string[]) => ({ show: { resource: ['talabat'], operation } });

export const talabatOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['talabat'] } },
		options: [
			{
				name: 'Find Restaurants',
				value: 'stores',
				action: `Find ${NAME} restaurants`,
				description: 'Restaurants and shops that deliver to one UAE area on Talabat, 15 a page',
				routing: request('stores'),
			},
			{
				name: 'Get Areas',
				value: 'areas',
				action: `Get ${NAME} areas`,
				description: 'The UAE areas Talabat delivers to, all or those of one city',
				routing: request('areas'),
			},
			{
				name: 'Get Restaurant Menu',
				value: 'store',
				action: `Get ${NAME} restaurant menu`,
				description: 'The whole menu of one Talabat branch in the UAE, by link or ID',
				routing: request('store'),
			},
		],
		default: 'stores',
	},
];

export const talabatFields: INodeProperties[] = [
	{
		displayName: 'Area URL or ID',
		name: 'area',
		type: 'string',
		default: '',
		required: true,
		placeholder: '1207',
		displayOptions: show('stores'),
		description:
			'The area_id from Get Areas, such as 1207 for Al Quoz 1 in Dubai, or a Talabat UAE area link',
		routing: linkOrId('area_id'),
	},
	cuisineField(
		show('stores'),
		'pizza',
		'One of the cuisines in the answer, such as pizza, indian or burgers. With Language Arabic, the Arabic value. Leave empty for all.',
	),
	pageField(show('stores'), 1000, 'Page, from 1 to max_page in the answer'),
	{
		displayName: 'City',
		name: 'talabatCity',
		type: 'options',
		options: [
			{ name: 'Abu Dhabi', value: 'abu-dhabi' },
			{ name: 'Ajman', value: 'ajman' },
			{ name: 'Al Ain', value: 'al-ain' },
			{ name: 'All Cities', value: '' },
			{ name: 'Dubai', value: 'dubai' },
			{ name: 'Fujairah', value: 'fujairah' },
			{ name: 'Ras Al Khaima', value: 'ras-al-khaima' },
			{ name: 'Sharjah', value: 'sharjah' },
			{ name: 'Umm Al Quwain', value: 'umm-al-quwain' },
		],
		default: '',
		displayOptions: show('areas'),
		description: 'City of the areas. All cities together have about 700.',
		routing: { request: { body: { city: '={{ $value || undefined }}' } } },
	},
	{
		displayName: 'Restaurant URL or ID',
		name: 'restaurant',
		type: 'string',
		default: '',
		required: true,
		placeholder: '643028',
		displayOptions: show('store'),
		description:
			"The store_id from Find Restaurants, or a Talabat UAE menu link with the store's number",
		routing: linkOrId('store_id'),
	},
	{
		displayName: 'Language',
		name: 'language',
		type: 'options',
		options: [
			{ name: 'Arabic', value: 'ar' },
			{ name: 'English', value: 'en' },
		],
		default: 'en',
		displayOptions: show('areas', 'stores', 'store'),
		description: 'Language of names, cuisines and menus. Arabic where Talabat has it.',
		routing: { request: { body: { language: '={{ $value === "en" ? undefined : $value }}' } } },
	},
];
