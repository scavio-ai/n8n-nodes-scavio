import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['supplyhouse'], operation, ...extra },
});

// SupplyHouse.com (supplyhouse.com, the US online plumbing, HVAC and electrical supply store), 7 operations, 1 credit
// each; credits_used is the truth. United States, USD. Pages are slow (usually 20 to 120 s, up to about 240 s): every
// operation carries a 250s timeout except Get Categories (180s).
const request = (url: string, timeout: number) => ({
	request: { method: 'POST' as const, url, timeout },
});
const PAGE_MS = 250000;
const MENU_MS = 180000;

const pageOption = (prefix: string, operation: string, max: number, each: string): INodeProperties => ({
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
			typeOptions: { minValue: 1, maxValue: max },
			description: `Results page, 1 to ${max}, ${each}`,
			routing: { request: { body: { page: '={{ $value > 1 ? $value : undefined }}' } } },
		},
	],
});

const productField = (name: string, operation: string, placeholder: string): INodeProperties => ({
	displayName: 'SKU or URL',
	name,
	type: 'string',
	required: true,
	default: '',
	placeholder,
	displayOptions: show([operation]),
	routing: {
		request: {
			body: {
				product_id: '={{ /^https?:/i.test(String($value).trim()) ? undefined : String($value).trim() }}',
				url: '={{ /^https?:/i.test(String($value).trim()) ? String($value).trim() : undefined }}',
			},
		},
	},
	description: 'A SupplyHouse SKU (product_id of a search item, the part number on a product page) or a supplyhouse.com product link',
});

export const supplyhouseOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['supplyhouse'] } },
		options: [
			{
				name: 'Get Brand Products',
				value: 'brand',
				action: 'Get supply house brand products',
				description: "One brand's products on SupplyHouse.com",
				routing: request('/api/v1/supplyhouse/brand', PAGE_MS),
			},
			{
				name: 'Get Categories',
				value: 'categories',
				action: 'Get supply house categories',
				description: 'The top-level departments of SupplyHouse.com',
				routing: request('/api/v1/supplyhouse/categories', MENU_MS),
			},
			{
				name: 'Get Category',
				value: 'category',
				action: 'Get a supply house category',
				description: 'One category page of SupplyHouse.com by link or path',
				routing: request('/api/v1/supplyhouse/category', PAGE_MS),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a supply house product',
				description: 'One product of SupplyHouse.com by SKU or link',
				routing: request('/api/v1/supplyhouse/product', PAGE_MS),
			},
			{
				name: 'Get Questions',
				value: 'questions',
				action: 'Get supply house questions',
				description: 'Customer questions and answers of one product of SupplyHouse.com',
				routing: request('/api/v1/supplyhouse/questions', PAGE_MS),
			},
			{
				name: 'Get Reviews',
				value: 'reviews',
				action: 'Get supply house reviews',
				description: 'Customer reviews of one product of SupplyHouse.com',
				routing: request('/api/v1/supplyhouse/reviews', PAGE_MS),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search supply house products',
				description: 'Search SupplyHouse.com by keyword, part number or SKU',
				routing: request('/api/v1/supplyhouse/search', PAGE_MS),
			},
		],
		default: 'search',
	},
];

export const supplyhouseFields: INodeProperties[] = [
	// -- Search Products --
	{
		displayName: 'Keywords',
		name: 'supplyhouseQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'hot surface igniter',
		displayOptions: show(['search']),
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
		description: 'Keywords, a part number or a SupplyHouse SKU',
	},
	pageOption('supplyhouseSearch', 'search', 100, '48 products each'),

	// -- Get Category --
	{
		displayName: 'Category Path or URL',
		name: 'supplyhouseCategory',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'PEX-Fittings-525000',
		displayOptions: show(['category']),
		routing: { request: { body: { category: '={{ String($value).trim() }}' } } },
		description: 'A supplyhouse.com category path (path of Get Categories, subcategories[].path, groups[].path) or a category link',
	},
	pageOption('supplyhouseCategory', 'category', 100, '48 products each'),

	// -- Get Brand Products --
	{
		displayName: 'Brand',
		name: 'supplyhouseBrand',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'Taco',
		displayOptions: show(['brand']),
		routing: { request: { body: { brand: '={{ String($value).trim() }}' } } },
		description: 'A brand as its supplyhouse.com path names it (brand_path of a search item, e.g. Taco, PVI, Bluefin) or a brand link',
	},
	pageOption('supplyhouseBrand', 'brand', 100, '48 products each'),

	// -- Get Product, Get Reviews, Get Questions --
	productField('supplyhouseProduct', 'product', 'PXLE038'),
	productField('supplyhouseReviewsProduct', 'reviews', 'PXLE038'),
	pageOption('supplyhouseReviews', 'reviews', 200, '10 reviews each'),
	productField('supplyhouseQuestionsProduct', 'questions', '007-F5'),
	pageOption('supplyhouseQuestions', 'questions', 200, '10 questions each'),
];
