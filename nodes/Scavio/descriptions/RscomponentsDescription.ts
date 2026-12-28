import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['rscomponents'], operation, ...extra },
});

// RS Components (rs-online.com, RS Group's electronic and industrial component distributor), 4 operations;
// credits_used is the truth. Markets uk (GBP), de (EUR, German text) and au (AUD); stock differs per market. RS
// Americas (us.rs-online.com) is not covered. 2 credits per call; every operation carries a 240s timeout (pages take
// 15 to 120 s).
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 240000 },
});

const market = (name: string, operation: string): INodeProperties => ({
	displayName: 'Market',
	name,
	type: 'options',
	default: 'uk',
	options: [
		{ name: 'United Kingdom (uk.rs-online.com, GBP)', value: 'uk' },
		{ name: 'Germany (de.rs-online.com, EUR)', value: 'de' },
		{ name: 'Australia (au.rs-online.com, AUD)', value: 'au' },
	],
	displayOptions: show([operation]),
	description: 'The RS market; a link picks its own market. RS Americas (us.rs-online.com) is not covered.',
	routing: { request: { body: { country: '={{ $value === "uk" ? undefined : $value }}' } } },
});

const pageOption = (prefix: string, operation: string): INodeProperties => ({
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
			typeOptions: { minValue: 1, maxValue: 500 },
			description: 'Results page, 1 to 500, 20 products each',
			routing: { request: { body: { page: '={{ $value > 1 ? $value : undefined }}' } } },
		},
	],
});

export const rscomponentsOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['rscomponents'] } },
		options: [
			{
				name: 'Get Brand Products',
				value: 'brand',
				action: 'Get rs components brand products',
				description: "One brand's products on RS Components",
				routing: request('/api/v1/rscomponents/brand'),
			},
			{
				name: 'Get Category',
				value: 'category',
				action: 'Get an rs components category',
				description: 'One category of RS Components',
				routing: request('/api/v1/rscomponents/category'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get an rs components product',
				description: 'One product of RS Components',
				routing: request('/api/v1/rscomponents/product'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search rs components products',
				description: 'Search RS Components',
				routing: request('/api/v1/rscomponents/search'),
			},
		],
		default: 'search',
	},
];

export const rscomponentsFields: INodeProperties[] = [
	// -- Search Products --
	{
		displayName: 'Keywords or Part Number',
		name: 'rscomponentsQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'BC547',
		displayOptions: show(['search']),
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
		description: 'Keywords, a manufacturer part number (MPN) or an RS stock number',
	},
	pageOption('rscomponentsSearch', 'search'),
	market('rscomponentsSearchCountry', 'search'),

	// -- Get Product --
	{
		displayName: 'Stock Number or URL',
		name: 'rscomponentsProduct',
		type: 'string',
		required: true,
		default: '',
		placeholder: '221-5535',
		displayOptions: show(['product']),
		routing: {
			request: {
				body: {
					stock_number: '={{ /^https?:/i.test(String($value).trim()) ? undefined : String($value).trim() }}',
					url: '={{ /^https?:/i.test(String($value).trim()) ? String($value).trim() : undefined }}',
				},
			},
		},
		description: 'An RS stock number (items[].stock_number, with or without the dash) or an RS product link',
	},
	market('rscomponentsProductCountry', 'product'),

	// -- Get Category --
	{
		displayName: 'Category Path or URL',
		name: 'rscomponentsCategory',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'semiconductors/power-management-ics/voltage-regulators',
		displayOptions: show(['category']),
		routing: { request: { body: { path: '={{ String($value).trim() }}' } } },
		description: 'A category path as the market writes it (child_categories[].path) or its /web/c/ link',
	},
	pageOption('rscomponentsCategory', 'category'),
	market('rscomponentsCategoryCountry', 'category'),

	// -- Get Brand Products --
	{
		displayName: 'Brand Slug or URL',
		name: 'rscomponentsBrand',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'texas-instruments',
		displayOptions: show(['brand']),
		routing: { request: { body: { brand: '={{ String($value).trim() }}' } } },
		description: 'A brand slug (brand_slug of a product) or its /web/b/ link',
	},
	pageOption('rscomponentsBrand', 'brand'),
	market('rscomponentsBrandCountry', 'brand'),
];
