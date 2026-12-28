import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['msc'], operation, ...extra },
});

// MSC Industrial Supply (mscdirect.com, the US metalworking and MRO distributor), 5 operations, 5 credits each;
// credits_used is the truth. United States, USD. Calls usually take 4 to 30 s (up to about 120 s); search, category
// and product carry a 300s timeout, clearance and locations 180s.
const request = (url: string, timeout: number, emptyBody = false) => ({
	request: { method: 'POST' as const, url, timeout, ...(emptyBody ? { body: {} } : {}) },
});
const SLOW_MS = 300000;
const PAGE_MS = 180000;

const byName = (a: INodeProperties, b: INodeProperties) =>
	a.displayName.localeCompare(b.displayName);
const sorted = (options: INodeProperties[]) => options.sort(byName);

const listingOptions = (prefix: string, operation: string): INodeProperties => ({
	displayName: 'Additional Options',
	name: `${prefix}Options`,
	type: 'collection',
	placeholder: 'Add Option',
	default: {},
	displayOptions: show([operation]),
	options: sorted([
		{
			displayName: 'Page',
			name: `${prefix}Page`,
			type: 'number',
			default: 1,
			typeOptions: { minValue: 1, maxValue: 400 },
			description: 'Results page, 1 to 400, 24 products each',
			routing: { request: { body: { page: '={{ $value > 1 ? $value : undefined }}' } } },
		},
		{
			displayName: 'Sort',
			name: `${prefix}Sort`,
			type: 'options',
			default: 'bestmatch',
			options: [
				{ name: 'Best Match', value: 'bestmatch' },
				{ name: 'MSC# (High to Low)', value: 'itemnumber_desc' },
				{ name: 'MSC# (Low to High)', value: 'itemnumber' },
				{ name: 'Price: High to Low', value: 'price_desc' },
				{ name: 'Price: Low to High', value: 'price' },
				{ name: 'Rating', value: 'rating' },
			],
			routing: { request: { body: { sort: '={{ $value === "bestmatch" ? undefined : $value }}' } } },
		},
	]),
});

export const mscOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['msc'] } },
		options: [
			{
				name: 'Get Category Products',
				value: 'category',
				action: 'Get MSC category products',
				description: 'One category of MSC Industrial Supply',
				routing: request('/api/v1/msc/category', SLOW_MS),
			},
			{
				name: 'Get Clearance',
				value: 'clearance',
				action: 'Get MSC clearance',
				description: 'The Clearance Specials list or the Web Specials list of MSC Industrial Supply',
				routing: request('/api/v1/msc/clearance', PAGE_MS, true),
			},
			{
				name: 'Get Locations',
				value: 'locations',
				action: 'Get MSC locations',
				description: 'The locations of MSC Industrial Supply',
				routing: request('/api/v1/msc/locations', PAGE_MS, true),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get an MSC product',
				description: 'One product of MSC Industrial Supply',
				routing: request('/api/v1/msc/product', SLOW_MS),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search MSC products',
				description: 'Search MSC Industrial Supply',
				routing: request('/api/v1/msc/search', SLOW_MS),
			},
		],
		default: 'search',
	},
];

export const mscFields: INodeProperties[] = [
	// -- Search Products --
	{
		displayName: 'Query',
		name: 'mscQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'drill bit',
		displayOptions: show(['search']),
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
		description: 'Keywords, a manufacturer part number or an MSC# (1 to 200 characters); an MSC# returns that product',
	},
	listingOptions('mscSearch', 'search'),

	// -- Get Category Products --
	{
		displayName: 'Category Navid or URL',
		name: 'mscCategory',
		type: 'string',
		required: true,
		default: '',
		placeholder: '2106186',
		displayOptions: show(['category']),
		routing: {
			request: {
				body: {
					navid: '={{ /^https?:/i.test(String($value).trim()) ? undefined : String($value).trim() }}',
					url: '={{ /^https?:/i.test(String($value).trim()) ? String($value).trim() : undefined }}',
				},
			},
		},
		description: "An MSC category ID (navid of a search's categories or a product's breadcrumbs) or an mscdirect.com category link carrying navid=",
	},
	listingOptions('mscCategory', 'category'),

	// -- Get Product --
	{
		displayName: 'MSC# or URL',
		name: 'mscProduct',
		type: 'string',
		required: true,
		default: '',
		placeholder: '00647354',
		displayOptions: show(['product']),
		routing: {
			request: {
				body: {
					msc_number: '={{ /^https?:/i.test(String($value).trim()) ? undefined : String($value).trim() }}',
					url: '={{ /^https?:/i.test(String($value).trim()) ? String($value).trim() : undefined }}',
				},
			},
		},
		description: 'The MSC# (8 digits with its leading zeros, msc_number of a listing item) or an mscdirect.com product link',
	},

	// -- Get Clearance --
	{
		displayName: 'List',
		name: 'mscList',
		type: 'options',
		default: 'clearance',
		options: [
			{ name: 'Clearance Specials', value: 'clearance' },
			{ name: 'Web Specials', value: 'web_specials' },
		],
		displayOptions: show(['clearance']),
		routing: { request: { body: { list: '={{ $value === "clearance" ? undefined : $value }}' } } },
		description: "Which of MSC's curated lists to return",
	},

	// -- Get Locations --
	{
		displayName: 'Additional Options',
		name: 'mscLocationsOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['locations']),
		options: [
			{
				displayName: 'Country',
				name: 'mscLocationsCountry',
				type: 'string',
				default: '',
				placeholder: 'United States',
				description: 'One country, as MSC lists it: United States, Canada, Mexico, United Kingdom, Ireland or Asia',
				routing: { request: { body: { location_country: '={{ String($value).trim() || undefined }}' } } },
			},
			{
				displayName: 'State',
				name: 'mscLocationsState',
				type: 'string',
				default: '',
				placeholder: 'PA',
				description: 'One US state (2-letter code)',
				routing: { request: { body: { state: '={{ String($value).trim().toUpperCase() || undefined }}' } } },
			},
			{
				displayName: 'Type',
				name: 'mscLocationsType',
				type: 'string',
				default: '',
				placeholder: 'Customer Fulfillment Center',
				description:
					'One location type, as MSC names it: Customer Fulfillment Center, Regional Inventory Center, Warehouse, Customer Care Center, Customer Support Center, Shared Services Center, Procurement Office, Manufacturing Facility or Affiliated Company',
				routing: { request: { body: { type: '={{ String($value).trim() || undefined }}' } } },
			},
		],
	},
];
