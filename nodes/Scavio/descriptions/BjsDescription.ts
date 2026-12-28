import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['bjs'], operation, ...extra },
});

// BJ's Wholesale Club (bjs.com, the US warehouse club), 7 operations, 1 credit each; credits_used is the truth.
// US only, USD. Search, Get Category Products, Get Reviews and Get Coupons take 15 to 100 s, so every operation
// carries a 240s timeout.
const request = (url: string, emptyBody = false) => ({
	request: { method: 'POST' as const, url, timeout: 240000, ...(emptyBody ? { body: {} } : {}) },
});

const byName = (a: INodeProperties, b: INodeProperties) =>
	a.displayName.localeCompare(b.displayName);
const sorted = (options: INodeProperties[]) => options.sort(byName);

const STATES = [
	'AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'DC', 'FL', 'GA', 'HI', 'ID', 'IL', 'IN', 'IA', 'KS', 'KY', 'LA', 'ME', 'MD', 'MA', 'MI', 'MN', 'MS', 'MO',
	'MT', 'NE', 'NV', 'NH', 'NJ', 'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC', 'SD', 'TN', 'TX', 'UT', 'VT', 'VA', 'WA', 'WV', 'WI', 'WY',
];

/** A product ID or bjs.com link: 19 digits go to product_id, an https link to url. */
const productField = (name: string, operation: string): INodeProperties => ({
	displayName: 'Product ID or URL',
	name,
	type: 'string',
	required: true,
	default: '',
	placeholder: '3000000000005430255',
	displayOptions: show([operation]),
	routing: {
		request: {
			body: {
				product_id: '={{ /^https?:/i.test(String($value).trim()) ? undefined : String($value).trim() }}',
				url: '={{ /^https?:/i.test(String($value).trim()) ? String($value).trim() : undefined }}',
			},
		},
	},
	description:
		"A BJ's product ID (the 19-digit number at the end of a bjs.com/product/ link; product_id from Search) or the product's bjs.com link",
});

export const bjsOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['bjs'] } },
		options: [
			{
				name: 'Get Categories',
				value: 'categories',
				action: 'Get bjs categories',
				description: "The BJ's Wholesale Club category tree",
				routing: request('/api/v1/bjs/categories', true),
			},
			{
				name: 'Get Category Products',
				value: 'category',
				action: 'Get bjs category products',
				description: "The products of one BJ's Wholesale Club category",
				routing: request('/api/v1/bjs/category'),
			},
			{
				name: 'Get Clubs',
				value: 'clubs',
				action: 'Get bjs clubs',
				description: "BJ's Wholesale Club locations",
				routing: request('/api/v1/bjs/clubs', true),
			},
			{
				name: 'Get Coupons',
				value: 'coupons',
				action: 'Get bjs coupons',
				description: "BJ's Wholesale Club coupons",
				routing: request('/api/v1/bjs/coupons', true),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a bjs product',
				description: "One BJ's Wholesale Club product by product ID or link",
				routing: request('/api/v1/bjs/product'),
			},
			{
				name: 'Get Reviews',
				value: 'reviews',
				action: 'Get bjs product reviews',
				description: "Customer reviews of one BJ's Wholesale Club product, 10 a page in BJ's order",
				routing: request('/api/v1/bjs/reviews'),
			},
			{
				name: 'Search',
				value: 'search',
				action: 'Search bjs',
				description: "BJ's Wholesale Club keyword search",
				routing: request('/api/v1/bjs/search'),
			},
		],
		default: 'search',
	},
];

export const bjsFields: INodeProperties[] = [
	// -- Get Product, Get Reviews --
	productField('bjsProductId', 'product'),
	productField('bjsReviewsProductId', 'reviews'),

	// -- Search --
	{
		displayName: 'Query',
		name: 'bjsQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'coffee',
		displayOptions: show(['search']),
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
		description: 'Search keywords (2 to 100 characters)',
	},

	// -- Get Category Products --
	{
		displayName: 'Category',
		name: 'bjsCategory',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'tvs-and-electronics>tvs',
		displayOptions: show(['category']),
		routing: { request: { body: { category: '={{ String($value).trim() }}' } } },
		description: "A BJ's category ID from Get Categories, or its bjs.com/category/ path or link",
	},

	// -- Additional Options --
	{
		displayName: 'Additional Options',
		name: 'bjsCategoriesOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['categories']),
		options: [
			{
				displayName: 'Category',
				name: 'bjsCategoriesCategory',
				type: 'string',
				default: '',
				placeholder: 'grocery',
				description: 'One category ID: the answer is its subtree',
				routing: {
					request: {
						body: { category: '={{ String($value).trim() === "" ? undefined : String($value).trim() }}' },
					},
				},
			},
		],
	},
	{
		displayName: 'Additional Options',
		name: 'bjsReviewsOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['reviews']),
		options: [
			{
				displayName: 'Page',
				name: 'bjsReviewsPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 500 },
				description: 'Reviews page, 1 to 500 (10 a page)',
				routing: { request: { body: { page: '={{ $value === 1 ? undefined : $value }}' } } },
			},
		],
	},
	{
		displayName: 'Additional Options',
		name: 'bjsClubsOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['clubs']),
		options: sorted([
			{
				displayName: 'State',
				name: 'bjsClubsState',
				type: 'options',
				default: 'NY',
				options: STATES.map((s) => ({ name: s, value: s })).sort((a, b) => a.name.localeCompare(b.name)),
				description: "Only this US state's clubs",
				routing: { request: { body: { state: '={{ $value }}' } } },
			},
		]),
	},
];
