import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['meijer'], operation, ...extra },
});

// Meijer (meijer.com, the Midwest grocery and general-merchandise chain; US only, USD), 10 operations, 1 credit each;
// credits_used is the truth. Prices, stock and aisles are those of the store you pick. Search, category, deals,
// coupons and reviews can be slow, so every operation carries a 240s timeout.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 240000 },
});

const STORE_ID_DESCRIPTION = 'A Meijer store number from Find Stores (stores[].store_id), e.g. 295 (Franklin, IN)';
const STORE_PRICED_OPS = ['search', 'product', 'category', 'deals'];
const STORE_REQUIRED_OPS = ['store', 'weeklyAd', 'coupons'];

const lookup = (prefix: string, operation: string): INodeProperties[] => [
	{
		displayName: 'Look Up By',
		name: `${prefix}LookupBy`,
		type: 'options',
		default: 'meijer_id',
		options: [
			{ name: 'Meijer ID', value: 'meijer_id' },
			{ name: 'UPC or EAN', value: 'upc' },
		],
		displayOptions: show([operation]),
		description: 'Whether the value is a Meijer item ID or a 12-digit UPC-A / 13-digit EAN (converted; both are returned)',
	},
	{
		displayName: 'Meijer ID or UPC',
		name: `${prefix}Id`,
		type: 'string',
		required: true,
		default: '',
		placeholder: '4125010200',
		displayOptions: show([operation]),
		routing: {
			request: {
				body: {
					meijer_id: `={{ $parameter["${prefix}LookupBy"] === "upc" ? undefined : String($value).trim() }}`,
					upc: `={{ $parameter["${prefix}LookupBy"] === "upc" ? String($value).trim() : undefined }}`,
				},
			},
		},
		description:
			'A Meijer item ID (items[].meijer_id: the UPC without its check digit, leading zeros dropped), or a UPC / EAN as printed under the barcode, e.g. 041250102007',
	},
];

export const meijerOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['meijer'] } },
		options: [
			{
				name: 'Find Stores',
				value: 'stores',
				action: 'Find meijer stores',
				description: "The stores of Meijer within 50 miles of a US ZIP code, in the store finder's order",
				routing: request('/api/v1/meijer/stores'),
			},
			{
				name: 'Get Categories',
				value: 'categories',
				action: 'Get meijer categories',
				description: 'The departments and collections of Meijer',
				routing: request('/api/v1/meijer/categories'),
			},
			{
				name: 'Get Category Products',
				value: 'category',
				action: 'Get meijer category products',
				description: 'One department of Meijer by path',
				routing: request('/api/v1/meijer/category'),
			},
			{
				name: 'Get Coupons',
				value: 'coupons',
				action: 'Get meijer mperks coupons',
				description: 'The mPerks coupons of one store of Meijer without an account',
				routing: request('/api/v1/meijer/coupons'),
			},
			{
				name: 'Get Deals',
				value: 'deals',
				action: 'Get meijer deals',
				description: 'One deals collection of Meijer',
				routing: request('/api/v1/meijer/deals'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a meijer product',
				description: 'One item of Meijer by Meijer ID or UPC / EAN, priced at the store you pick',
				routing: request('/api/v1/meijer/product'),
			},
			{
				name: 'Get Reviews',
				value: 'reviews',
				action: 'Get meijer reviews',
				description: 'The first page of written reviews of one item of Meijer',
				routing: request('/api/v1/meijer/reviews'),
			},
			{
				name: 'Get Store',
				value: 'store',
				action: 'Get a meijer store',
				description: 'One store of Meijer by store number',
				routing: request('/api/v1/meijer/store'),
			},
			{
				name: 'Get Weekly Ad',
				value: 'weeklyAd',
				action: 'Get meijer weekly ad',
				description: 'The current weekly ad of one store of Meijer',
				routing: request('/api/v1/meijer/weekly-ad'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search meijer products',
				description: 'Search Meijer by keywords or a Meijer item ID, priced at the store you pick',
				routing: request('/api/v1/meijer/search'),
			},
		],
		default: 'search',
	},
];

export const meijerFields: INodeProperties[] = [
	// -- Store ID: required for the store, weekly ad and coupons --
	{
		displayName: 'Store ID',
		name: 'meijerStoreIdRequired',
		type: 'string',
		required: true,
		default: '',
		placeholder: '295',
		displayOptions: show(STORE_REQUIRED_OPS),
		routing: { request: { body: { store_id: '={{ String($value).trim() }}' } } },
		description: STORE_ID_DESCRIPTION,
	},

	// -- Search Products --
	{
		displayName: 'Keywords',
		name: 'meijerQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'large eggs',
		displayOptions: show(['search']),
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
		description: 'Keywords or a Meijer item ID',
	},

	// -- Get Product / Get Reviews --
	...lookup('meijerProduct', 'product'),
	...lookup('meijerReviews', 'reviews'),

	// -- Get Category Products --
	{
		displayName: 'Department Path',
		name: 'meijerCategory',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'fresh/produce/fruit',
		displayOptions: show(['category']),
		routing: { request: { body: { category: '={{ String($value).trim() }}' } } },
		description: 'A department path as Meijer writes it (categories[].path of Get Categories, e.g. grocery/pantry) or a meijer.com department link',
	},

	// -- Get Categories --
	{
		displayName: 'Department Path',
		name: 'meijerCategoriesParent',
		type: 'string',
		default: '',
		placeholder: 'grocery/pantry',
		displayOptions: show(['categories']),
		routing: { request: { body: { category: '={{ String($value).trim() || undefined }}' } } },
		description: "A department path for its subcategories; leave empty for Meijer's departments and collections",
	},

	// -- Get Deals --
	{
		displayName: 'Collection Path',
		name: 'meijerCollection',
		type: 'string',
		default: '',
		placeholder: 'grocery/grocery-sale',
		displayOptions: show(['deals']),
		routing: { request: { body: { collection: '={{ String($value).trim() || undefined }}' } } },
		description: 'A collection path as Meijer writes it (Get Categories lists them, e.g. black-friday) or a meijer.com collection link; leave empty for grocery/grocery-sale',
	},

	// -- Find Stores --
	{
		displayName: 'ZIP Code',
		name: 'meijerZip',
		type: 'string',
		required: true,
		default: '',
		placeholder: '47274',
		displayOptions: show(['stores']),
		routing: { request: { body: { zip: '={{ String($value).trim() }}' } } },
		description: 'A US ZIP code: the Meijer stores within 50 miles',
	},

	// -- Store ID: optional for the priced listings and product --
	{
		displayName: 'Store ID',
		name: 'meijerStoreId',
		type: 'string',
		default: '',
		placeholder: '295',
		displayOptions: show(STORE_PRICED_OPS),
		routing: { request: { body: { store_id: '={{ String($value).trim() || undefined }}' } } },
		description: `${STORE_ID_DESCRIPTION}. Leave empty and Meijer picks a store by location (store_used names it).`,
	},

	// -- Search Products: page --
	{
		displayName: 'Page',
		name: 'meijerPage',
		type: 'options',
		default: 1,
		options: [
			{ name: 'Page 1 (52 Items)', value: 1 },
			{ name: 'Page 2 (the Next 48, Slower)', value: 2 },
		],
		displayOptions: show(['search']),
		routing: { request: { body: { page: '={{ $value === 1 ? undefined : $value }}' } } },
		description: 'Meijer lists 52 items on page 1 and the next 48 on page 2; there is no page 3',
	},

	// -- Get Coupons --
	{
		displayName: 'Additional Options',
		name: 'meijerCouponOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['coupons']),
		options: [
			{
				displayName: 'Department',
				name: 'meijerCouponDepartment',
				type: 'string',
				default: '',
				placeholder: 'Baby',
				description: 'Only coupons in this department: departments[].department_id or a department or subcategory name',
				routing: { request: { body: { department: '={{ String($value).trim() || undefined }}' } } },
			},
			{
				displayName: 'Full List',
				name: 'meijerCouponFullList',
				type: 'boolean',
				default: false,
				description: 'Whether to return every coupon of the store (slower, up to about 2 minutes) instead of the first 48 with the total and department counts',
				routing: { request: { body: { full_list: '={{ $value ? true : undefined }}' } } },
			},
		],
	},
];
