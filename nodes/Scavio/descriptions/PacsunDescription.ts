import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['pacsun'], operation, ...extra },
});

// PacSun (pacsun.com, the US store): US only, USD. 9 operations, 1 credit each. credits_used is the truth. Every
// operation carries a 180s timeout (category, brand, product and store stock can take 20 s or more). Get Category needs
// exactly one of Path or URL, Get Store one of Store Slug or Store URL; Get Product needs a Product ID or a Product URL
// (if both, the same product); Get Store Stock needs a Variant ID alone, or a Product ID or Product URL with a Size;
// Get Stores needs a ZIP code, or a latitude and longitude. Filters are sent as {refinement id: value or [values]}:
// the id is free text (an answer's facets[].attribute, such as brand, size, color, gender or special-offers; not a
// fixed list), one row per value, rows with the same id become an array, a value is the plain text
// facets[].options[].value shows (such as Fear of God ESSENTIALS) and may not contain "|"; at most 6 ids and 10 values
// each. The backend checks these (refused inputs: 400, not charged). Country is not offered as a field: us is the only
// market and the default. Reviews are not offered by the backend.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 180000, body: {} },
});

const PRODUCT_OPS = ['product', 'storeStock'];

const TEXT = '={{ String($value).trim() || undefined }}';
// Filters: one {name, value} row per value of the fixed collection, sent as {name: value} or {name: [values]} when a
// name repeats. Each value is sent whole and as typed; rows with an empty name or value are dropped.
const FILTER_ROWS =
	'={{ (() => { const rows = (($value && $value.filter) || []).map((r) => ({ name: String(r.name ?? "").trim(), value: String(r.value ?? "").trim() })).filter((r) => r.name && r.value); if (!rows.length) return undefined; const out = rows.reduce((acc, r) => { acc[r.name] = (acc[r.name] || []).concat([r.value]); return acc; }, {}); Object.keys(out).forEach((k) => { if (out[k].length === 1) out[k] = out[k][0]; }); return out; })() }}';

const SORTS = [
	{ name: 'Best Sellers', value: 'best_sellers' },
	{ name: 'Featured', value: 'featured' },
	{ name: 'Newest', value: 'newest' },
	{ name: 'Price: High to Low', value: 'price_desc' },
	{ name: 'Price: Low to High', value: 'price_asc' },
];

const DEPARTMENTS = [
	{ name: 'Kids', value: 'kids' },
	{ name: 'Mens', value: 'mens' },
	{ name: 'Womens', value: 'womens' },
];

const sorted = (opts: INodeProperties[]): INodeProperties[] =>
	[...opts].sort((a, b) => a.displayName.localeCompare(b.displayName));

const options = (name: string, operations: string[], opts: INodeProperties[]): INodeProperties => ({
	displayName: 'Additional Options',
	name,
	type: 'collection',
	placeholder: 'Add Option',
	default: {},
	displayOptions: show(operations),
	options: sorted(opts),
});

const department = (name: string, description: string): INodeProperties => ({
	displayName: 'Department',
	name,
	type: 'options',
	default: 'mens',
	options: DEPARTMENTS,
	description,
	routing: { request: { body: { department: '={{ $value }}' } } },
});

const gridOptions = (prefix: string): INodeProperties[] => [
	{
		displayName: 'Filters',
		name: `${prefix}Filters`,
		type: 'fixedCollection',
		typeOptions: { multipleValues: true },
		placeholder: 'Add Filter',
		default: {},
		description:
			"Up to 6 filters with up to 10 values each, one value per row (rows with the same attribute are sent together and match any of their values), each exactly as an earlier answer's facets give it",
		options: [
			{
				displayName: 'Filter',
				name: 'filter',
				values: [
					{
						displayName: 'Attribute',
						name: 'name',
						type: 'string',
						default: '',
						placeholder: 'brand',
						description:
							"The refinement ID as an earlier answer's facets give it, such as brand, size, color, gender or special-offers",
					},
					{
						displayName: 'Value',
						name: 'value',
						type: 'string',
						default: '',
						placeholder: 'Fear of God ESSENTIALS',
						description:
							"One value as the plain text that facet's options show, such as Graphics & Tees (add a row for each value)",
					},
				],
			},
		],
		routing: { request: { body: { filters: FILTER_ROWS } } },
	},
	{
		displayName: 'Page',
		name: `${prefix}Page`,
		type: 'number',
		default: 1,
		typeOptions: { minValue: 1, maxValue: 100 },
		description: 'Page, 1 to 100',
		routing: { request: { body: { page: '={{ $value }}' } } },
	},
	{
		displayName: 'Page Size',
		name: `${prefix}PageSize`,
		type: 'number',
		default: 48,
		typeOptions: { minValue: 1, maxValue: 48 },
		description: 'Items per page, 1 to 48 (48 by default)',
		routing: { request: { body: { page_size: '={{ $value }}' } } },
	},
	{
		displayName: 'Sort',
		name: `${prefix}Sort`,
		type: 'options',
		default: 'featured',
		options: SORTS,
		description: "One of the site's five sorts; without it the site's default order is used",
		routing: { request: { body: { sort: '={{ $value }}' } } },
	},
];

export const pacsunOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['pacsun'] } },
		options: [
			{
				name: 'Get Brand',
				value: 'brand',
				action: 'Get pacsun brand products',
				description: 'The items of one brand page by slug',
				routing: request('/api/v1/pacsun/brand'),
			},
			{
				name: 'Get Category',
				value: 'category',
				action: 'Get pacsun category products',
				description: 'The items of one listing page by path or link',
				routing: request('/api/v1/pacsun/category'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a pacsun product',
				description: 'One product by product ID, variant ID or link',
				routing: request('/api/v1/pacsun/product'),
			},
			{
				name: 'Get Sale',
				value: 'sale',
				action: 'Get pacsun sale products',
				description: "The items of the site's sale page",
				routing: request('/api/v1/pacsun/sale'),
			},
			{
				name: 'Get Search Suggestions',
				value: 'suggestions',
				action: 'Get pacsun search suggestions',
				description: "The search box's own suggestions for what has been typed",
				routing: request('/api/v1/pacsun/suggestions'),
			},
			{
				name: 'Get Store',
				value: 'store',
				action: 'Get a pacsun store',
				description: 'One store by slug or link',
				routing: request('/api/v1/pacsun/store'),
			},
			{
				name: 'Get Store Stock',
				value: 'storeStock',
				action: 'Get pacsun store stock',
				description: 'Pickup status of one size at stores near a US ZIP code',
				routing: request('/api/v1/pacsun/store-stock'),
			},
			{
				name: 'Get Stores',
				value: 'stores',
				action: 'Get pacsun stores',
				description: "The stores the site's own store finder lists near a US ZIP code or a point",
				routing: request('/api/v1/pacsun/stores'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search pacsun products',
				description: 'Search PacSun by keyword',
				routing: request('/api/v1/pacsun/search'),
			},
		],
		default: 'search',
	},
];

export const pacsunFields: INodeProperties[] = [
	// -- Search Products --
	{
		displayName: 'Query',
		name: 'pacsunSearchQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'graphic tee',
		displayOptions: show(['search']),
		description: 'Keywords to search for',
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
	options('pacsunSearchOptions', ['search'], gridOptions('pacsunSearch')),

	// -- Get Category --
	{
		displayName: 'Path',
		name: 'pacsunCategoryPath',
		type: 'string',
		default: '',
		placeholder: '/mens/graphic-tees/',
		displayOptions: show(['category']),
		description:
			"A listing path as the site's menu links it, such as /mens/graphic-tees/, /womens/jeans/baggy/ or /kids/hoodies/, given instead of a URL",
		routing: { request: { body: { path: TEXT } } },
	},
	{
		displayName: 'URL',
		name: 'pacsunCategoryUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.pacsun.com/mens/graphic-tees/',
		displayOptions: show(['category']),
		description: 'Or a listing link on pacsun.com, whose own filters and sort are kept unless you set your own',
		routing: { request: { body: { url: TEXT } } },
	},
	options('pacsunCategoryOptions', ['category'], gridOptions('pacsunCategory')),

	// -- Get Brand --
	{
		displayName: 'Brand',
		name: 'pacsunBrand',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'adidas',
		displayOptions: show(['brand']),
		description: "The brand page's slug as the site links it, such as adidas, levis, north-face or john-galt",
		routing: { request: { body: { brand: '={{ String($value).trim() }}' } } },
	},
	options('pacsunBrandOptions', ['brand'], [
		...gridOptions('pacsunBrand'),
		department('pacsunBrandDepartment', "The brand's mens, womens or kids page instead of its main page"),
	]),

	// -- Get Sale --
	options('pacsunSaleOptions', ['sale'], [
		...gridOptions('pacsunSale'),
		department('pacsunSaleDepartment', 'The mens, womens or kids sale page instead of the whole sale page'),
	]),

	// -- Get Product, Get Store Stock --
	{
		displayName: 'Product ID',
		name: 'pacsunPid',
		type: 'string',
		default: '',
		placeholder: '0193519271044',
		displayOptions: show(PRODUCT_OPS),
		description:
			"A product ID from a search or listing row, or a variant ID from Get Product's sizes, given instead of a product URL",
		routing: { request: { body: { pid: TEXT } } },
	},
	{
		displayName: 'Product URL',
		name: 'pacsunProductUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.pacsun.com/pacsun/parallel-applique-striped-fleece-hoodie-0193519271044.html',
		displayOptions: show(PRODUCT_OPS),
		description: 'Or a product link on pacsun.com',
		routing: { request: { body: { url: TEXT } } },
	},
	{
		displayName: 'Size',
		name: 'pacsunStockSize',
		type: 'string',
		default: '',
		placeholder: 'MED',
		displayOptions: show(['storeStock']),
		description:
			"With a product ID or URL, the size as the product's size picker shows it (a size from Get Product, such as MED or KIDS 8) or its size code",
		routing: { request: { body: { size: TEXT } } },
	},
	{
		displayName: 'Variant ID',
		name: 'pacsunStockSku',
		type: 'string',
		default: '',
		placeholder: '10043635',
		displayOptions: show(['storeStock']),
		description:
			"Or a variant ID from Get Product's sizes (one size of one product), sent alone without a product ID, product URL or size",
		routing: { request: { body: { sku: TEXT } } },
	},
	{
		displayName: 'ZIP Code',
		name: 'pacsunStockZip',
		type: 'string',
		required: true,
		default: '',
		placeholder: '60601',
		displayOptions: show(['storeStock']),
		description: 'A 5-digit US ZIP code, whose nearby stores are checked',
		routing: { request: { body: { zip: '={{ String($value).trim() }}' } } },
	},

	// -- Get Stores --
	{
		displayName: 'ZIP Code',
		name: 'pacsunStoresZip',
		type: 'string',
		default: '',
		placeholder: '92627',
		displayOptions: show(['stores']),
		description: 'A 5-digit US ZIP code, searched from its center point, given instead of a latitude and longitude',
		routing: { request: { body: { zip: TEXT } } },
	},
	options('pacsunStoresOptions', ['stores'], [
		{
			displayName: 'Latitude',
			name: 'pacsunStoresLatitude',
			type: 'number',
			default: 0,
			typeOptions: { minValue: -90, maxValue: 90, numberPrecision: 6 },
			description: 'Instead of a ZIP code, the latitude of a point (sent with a longitude)',
			routing: { request: { body: { latitude: '={{ $value }}' } } },
		},
		{
			displayName: 'Longitude',
			name: 'pacsunStoresLongitude',
			type: 'number',
			default: 0,
			typeOptions: { minValue: -180, maxValue: 180, numberPrecision: 6 },
			description: 'Instead of a ZIP code, the longitude of a point (sent with a latitude)',
			routing: { request: { body: { longitude: '={{ $value }}' } } },
		},
		{
			displayName: 'Radius',
			name: 'pacsunStoresRadius',
			type: 'options',
			default: 30,
			options: [
				{ name: '100 Miles', value: 100 },
				{ name: '15 Miles', value: 15 },
				{ name: '30 Miles', value: 30 },
				{ name: '300 Miles', value: 300 },
				{ name: '50 Miles', value: 50 },
			],
			description: "The store finder's own radius choices, 30 miles by default",
			routing: { request: { body: { radius: '={{ $value }}' } } },
		},
	]),

	// -- Get Store --
	{
		displayName: 'Store Slug',
		name: 'pacsunStoreSlug',
		type: 'string',
		default: '',
		placeholder: 'fashion-island-newport-beach-ca-1237',
		displayOptions: show(['store']),
		description: "A store's slug from Get Stores, ending in its store number, given instead of a store URL",
		routing: { request: { body: { slug: TEXT } } },
	},
	{
		displayName: 'Store URL',
		name: 'pacsunStoreUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.pacsun.com/store/fashion-island-newport-beach-ca-1237',
		displayOptions: show(['store']),
		description: 'Or a store link on pacsun.com',
		routing: { request: { body: { url: TEXT } } },
	},

	// -- Get Search Suggestions --
	{
		displayName: 'Query',
		name: 'pacsunSuggestionsQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'jean',
		displayOptions: show(['suggestions']),
		description: 'What has been typed so far',
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
];
