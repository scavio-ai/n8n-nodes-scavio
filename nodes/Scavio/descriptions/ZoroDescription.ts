import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['zoro'], operation, ...extra },
});

// Zoro (zoro.com, the US online industrial and business supply store, part of Grainger), 6 operations, 1 credit each;
// credits_used is the truth. United States, USD. Search, category, brand and product take 5 to 60 s and carry a 180s
// timeout; availability and reviews take 60 to 120 s (up to about 230 s) and carry 240s.
const request = (url: string, timeout: number) => ({
	request: { method: 'POST' as const, url, timeout },
});
const PAGE_MS = 180000;
const SLOW_MS = 240000;

const pageOptions = (prefix: string, operation: string): INodeProperties => ({
	displayName: 'Additional Options',
	name: `${prefix}Options`,
	type: 'collection',
	placeholder: 'Add Option',
	default: {},
	displayOptions: show([operation]),
	options: [
		{
			displayName: 'Page',
			name: `${prefix}Page`,
			type: 'number',
			default: 1,
			typeOptions: { minValue: 1, maxValue: 100 },
			description: 'Results page, 1 to 100, 36 products each',
			routing: { request: { body: { page: '={{ $value > 1 ? $value : undefined }}' } } },
		},
	],
});

const productField = (name: string, operation: string): INodeProperties => ({
	displayName: 'Zoro Number or URL',
	name,
	type: 'string',
	required: true,
	default: '',
	placeholder: 'G2426514',
	displayOptions: show([operation]),
	routing: {
		request: {
			body: {
				zoro_no: '={{ /^https?:/i.test(String($value).trim()) ? undefined : String($value).trim() }}',
				url: '={{ /^https?:/i.test(String($value).trim()) ? String($value).trim() : undefined }}',
			},
		},
	},
	description: 'The Zoro number (zoro_no of a listing item; G followed by digits) or a zoro.com product link',
});

export const zoroOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['zoro'] } },
		options: [
			{
				name: 'Get Availability',
				value: 'availability',
				action: 'Get zoro availability',
				description: 'The availability of one product of Zoro',
				routing: request('/api/v1/zoro/availability', SLOW_MS),
			},
			{
				name: 'Get Brand Products',
				value: 'brand',
				action: 'Get zoro brand products',
				description: "One brand's products on Zoro by brand name or brand link",
				routing: request('/api/v1/zoro/brand', PAGE_MS),
			},
			{
				name: 'Get Category Products',
				value: 'category',
				action: 'Get zoro category products',
				description: 'One category of Zoro by category link or path',
				routing: request('/api/v1/zoro/category', PAGE_MS),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a zoro product',
				description: 'One product of Zoro by Zoro number or link',
				routing: request('/api/v1/zoro/product', PAGE_MS),
			},
			{
				name: 'Get Reviews',
				value: 'reviews',
				action: 'Get zoro reviews',
				description: 'Customer reviews of one product of Zoro',
				routing: request('/api/v1/zoro/reviews', SLOW_MS),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search zoro products',
				description: 'Search Zoro by keyword, part number or Zoro number',
				routing: request('/api/v1/zoro/search', PAGE_MS),
			},
		],
		default: 'search',
	},
];

export const zoroFields: INodeProperties[] = [
	// -- Search Products --
	{
		displayName: 'Query',
		name: 'zoroQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: '3m n95 respirator',
		displayOptions: show(['search']),
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
		description: 'Keywords, a part number or a Zoro number (1 to 200 characters)',
	},
	pageOptions('zoroSearch', 'search'),

	// -- Get Category Products --
	{
		displayName: 'Category',
		name: 'zoroCategory',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'safety-glasses/c/6214',
		displayOptions: show(['category']),
		routing: { request: { body: { category: '={{ String($value).trim() }}' } } },
		description: "A zoro.com category link or path (slug/c/code, e.g. a search's redirected_to URL)",
	},
	pageOptions('zoroCategory', 'category'),

	// -- Get Brand Products --
	{
		displayName: 'Brand',
		name: 'zoroBrand',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'Mcr Safety',
		displayOptions: show(['brand']),
		routing: { request: { body: { brand: '={{ String($value).trim() }}' } } },
		description: "A brand as Zoro names it (a listing item's brand), e.g. 3M, Mcr Safety or Zoro Select, or a zoro.com brand link",
	},
	pageOptions('zoroBrand', 'brand'),

	// -- Get Product / Get Availability / Get Reviews --
	productField('zoroProduct', 'product'),
	productField('zoroAvailabilityProduct', 'availability'),
	productField('zoroReviewsProduct', 'reviews'),
];
