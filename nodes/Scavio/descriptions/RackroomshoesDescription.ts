import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['rackroomshoes'], operation, ...extra },
});

// Rack Room Shoes (rackroomshoes.com, one US store shared with Off Broadway Shoe Warehouse): US only, USD. 8 operations,
// 1 credit each, except Get Store Stock by ZIP code: ceil((stores checked + 1) / 5). credits_used is the truth. Every
// operation carries a 180s timeout (a later page, another sort or page size, or a filter takes about 12-20 s; reviews
// can take about 110 s). Get Category needs exactly one of Code or URL; Get Product and Get Reviews need a Product Code
// or a Product URL (if both, the same product); Get Store Stock needs a Variant Code with exactly one of Store Number or
// ZIP Code (Max Stores only with a ZIP code); Get Stores needs a ZIP code, or a latitude and longitude (Radius only with
// the point); Page is capped by Page Size (34 pages of 30, 12 of 90: the site serves up to 1,000 items of a grid).
// Filters are sent as {facet name: value or [values]}: the name is free text (an answer's facets[].name, such as
// category, style, brand, sizeWomens or priceRange; the backend matches it without regard to case, spaces, "-" or "_"),
// one row per value, rows with the same name become an array, a value is the plain text facets[].options[].value shows
// (such as Bootie & Ankle Boots or $20 - $29.99) and may not contain ":" or "\" or start with "-"; at most 8 names and
// 10 values each. The backend checks these (refused inputs: 400, not charged). Country is not offered as a field: us is
// the only market and the default.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 180000, body: {} },
});

const PRODUCT_OPS = ['product', 'reviews'];

const TEXT = '={{ String($value).trim() || undefined }}';
// Filters: one {name, value} row per value of the fixed collection, sent as {name: value} or {name: [values]} when a
// name repeats. Each value is sent whole and as typed; rows with an empty name or value are dropped.
const FILTER_ROWS =
	'={{ (() => { const rows = (($value && $value.filter) || []).map((r) => ({ name: String(r.name ?? "").trim(), value: String(r.value ?? "").trim() })).filter((r) => r.name && r.value); if (!rows.length) return undefined; const out = rows.reduce((acc, r) => { acc[r.name] = (acc[r.name] || []).concat([r.value]); return acc; }, {}); Object.keys(out).forEach((k) => { if (out[k].length === 1) out[k] = out[k][0]; }); return out; })() }}';

const SORTS = [
	{ name: 'Brand: A to Z', value: 'brand_asc' },
	{ name: 'Brand: Z to A', value: 'brand_desc' },
	{ name: 'New Arrivals', value: 'new_arrivals' },
	{ name: 'Price: High to Low', value: 'price_desc' },
	{ name: 'Price: Low to High', value: 'price_asc' },
	{ name: 'Relevance', value: 'relevance' },
	{ name: 'Top Rated', value: 'top_rated' },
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

const gridOptions = (prefix: string): INodeProperties[] => [
	{
		displayName: 'Filters',
		name: `${prefix}Filters`,
		type: 'fixedCollection',
		typeOptions: { multipleValues: true },
		placeholder: 'Add Filter',
		default: {},
		description:
			"Up to 8 filters with up to 10 values each, one value per row (rows with the same facet name are sent together), each exactly as an earlier answer's facets give it",
		options: [
			{
				displayName: 'Filter',
				name: 'filter',
				values: [
					{
						displayName: 'Facet Name',
						name: 'name',
						type: 'string',
						default: '',
						placeholder: 'style',
						description:
							"The facet name as an earlier answer's facets give it, such as category, style, brand, sizeWomens, width or priceRange",
					},
					{
						displayName: 'Value',
						name: 'value',
						type: 'string',
						default: '',
						placeholder: 'Bootie & Ankle Boots',
						description:
							"One value as the plain text that facet's options show, such as $20 - $29.99, which may not contain a colon or a backslash or start with a hyphen",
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
		typeOptions: { minValue: 1, maxValue: 34 },
		description: 'Page, 1 to 34 with 30 per page or 1 to 12 with 90 per page (the site serves up to 1,000 items of a grid)',
		routing: { request: { body: { page: '={{ $value }}' } } },
	},
	{
		displayName: 'Page Size',
		name: `${prefix}PageSize`,
		type: 'options',
		default: 30,
		options: [
			{ name: '30', value: 30 },
			{ name: '90', value: 90 },
		],
		description: "Items per page, one of the site's two page sizes (30 by default)",
		routing: { request: { body: { page_size: '={{ $value }}' } } },
	},
	{
		displayName: 'Sort',
		name: `${prefix}Sort`,
		type: 'options',
		default: 'relevance',
		options: SORTS,
		description: "One of the site's seven sorts (relevance by default)",
		routing: { request: { body: { sort: '={{ $value }}' } } },
	},
];

export const rackroomshoesOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['rackroomshoes'] } },
		options: [
			{
				name: 'Get Brand',
				value: 'brand',
				action: 'Get rack room shoes brand products',
				description: 'The items of one brand page by its code or name',
				routing: request('/api/v1/rackroomshoes/brand'),
			},
			{
				name: 'Get Category',
				value: 'category',
				action: 'Get rack room shoes category products',
				description: 'The items of one category page by code or link',
				routing: request('/api/v1/rackroomshoes/category'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a rack room shoes product',
				description: 'One product by 6-digit code or link',
				routing: request('/api/v1/rackroomshoes/product'),
			},
			{
				name: 'Get Reviews',
				value: 'reviews',
				action: 'Get rack room shoes reviews',
				description: "A product's review rollup and its first 10 reviews, the newest",
				routing: request('/api/v1/rackroomshoes/reviews'),
			},
			{
				name: 'Get Sale',
				value: 'sale',
				action: 'Get rack room shoes sale products',
				description: "The items of the site's On Sale page",
				routing: request('/api/v1/rackroomshoes/sale'),
			},
			{
				name: 'Get Store Stock',
				value: 'storeStock',
				action: 'Get rack room shoes store stock',
				description: "The site's own stock figure of one size at one store",
				routing: request('/api/v1/rackroomshoes/store-stock'),
			},
			{
				name: 'Get Stores',
				value: 'stores',
				action: 'Get rack room shoes stores',
				description: 'Rack Room Shoes and Off Broadway stores near a ZIP code or point',
				routing: request('/api/v1/rackroomshoes/stores'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search rack room shoes products',
				description: 'Search Rack Room Shoes by keyword',
				routing: request('/api/v1/rackroomshoes/search'),
			},
		],
		default: 'search',
	},
];

export const rackroomshoesFields: INodeProperties[] = [
	// -- Search Products --
	{
		displayName: 'Query',
		name: 'rackroomshoesSearchQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'boots',
		displayOptions: show(['search']),
		description: 'Keywords to search for',
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
	options('rackroomshoesSearchOptions', ['search'], gridOptions('rackroomshoesSearch')),

	// -- Get Category --
	{
		displayName: 'Code',
		name: 'rackroomshoesCategoryCode',
		type: 'string',
		default: '',
		placeholder: 'womens',
		displayOptions: show(['category']),
		description:
			"A category page's code as the site links it (/cs/<code>), such as womens, mens, kids or womens-boots, given instead of a URL",
		routing: { request: { body: { code: TEXT } } },
	},
	{
		displayName: 'URL',
		name: 'rackroomshoesCategoryUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.rackroomshoes.com/cs/womens',
		displayOptions: show(['category']),
		description:
			'Or a category link on rackroomshoes.com, whose own filters, page, page size and sort are kept unless you set your own',
		routing: { request: { body: { url: TEXT } } },
	},
	options('rackroomshoesCategoryOptions', ['category'], gridOptions('rackroomshoesCategory')),

	// -- Get Sale --
	options('rackroomshoesSaleOptions', ['sale'], gridOptions('rackroomshoesSale')),

	// -- Get Brand --
	{
		displayName: 'Brand',
		name: 'rackroomshoesBrand',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'crocs',
		displayOptions: show(['brand']),
		description:
			"The brand page's code as the site links it, such as nike, crocs, dr.martens or heydude (a brand name is turned into that code)",
		routing: { request: { body: { brand: '={{ String($value).trim() }}' } } },
	},
	options('rackroomshoesBrandOptions', ['brand'], gridOptions('rackroomshoesBrand')),

	// -- Get Product, Get Reviews --
	{
		displayName: 'Product Code',
		name: 'rackroomshoesCode',
		type: 'string',
		default: '',
		placeholder: '402698',
		displayOptions: show(PRODUCT_OPS),
		description: "A product's 6-digit code from a search or listing row, given instead of a product URL",
		routing: { request: { body: { code: TEXT } } },
	},
	{
		displayName: 'Product URL',
		name: 'rackroomshoesProductUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.rackroomshoes.com/p/nike-womens-court-vision-low-sneaker/402698',
		displayOptions: show(PRODUCT_OPS),
		description: 'Or a product link on rackroomshoes.com',
		routing: { request: { body: { url: TEXT } } },
	},

	// -- Get Stores --
	{
		displayName: 'ZIP Code',
		name: 'rackroomshoesStoresZip',
		type: 'string',
		default: '',
		placeholder: '27601',
		displayOptions: show(['stores']),
		description: 'A 5-digit US ZIP code, given instead of a latitude and longitude',
		routing: { request: { body: { zip: TEXT } } },
	},
	options('rackroomshoesStoresOptions', ['stores'], [
		{
			displayName: 'Latitude',
			name: 'rackroomshoesStoresLatitude',
			type: 'number',
			default: 0,
			typeOptions: { minValue: 17, maxValue: 72, numberPrecision: 6 },
			placeholder: '35.84',
			description: 'Instead of a ZIP code, the latitude of a point in the US (sent with a longitude)',
			routing: { request: { body: { latitude: '={{ $value }}' } } },
		},
		{
			displayName: 'Longitude',
			name: 'rackroomshoesStoresLongitude',
			type: 'number',
			default: 0,
			typeOptions: { minValue: -180, maxValue: -60, numberPrecision: 6 },
			placeholder: '-78.68',
			description: 'Instead of a ZIP code, the longitude of a point in the US (sent with a latitude)',
			routing: { request: { body: { longitude: '={{ $value }}' } } },
		},
		{
			displayName: 'Page',
			name: 'rackroomshoesStoresPage',
			type: 'number',
			default: 1,
			typeOptions: { minValue: 1, maxValue: 50 },
			description: 'Page, 1 to 50',
			routing: { request: { body: { page: '={{ $value }}' } } },
		},
		{
			displayName: 'Page Size',
			name: 'rackroomshoesStoresPageSize',
			type: 'number',
			default: 10,
			typeOptions: { minValue: 1, maxValue: 20 },
			description: 'Stores per page, 1 to 20 (10 by default)',
			routing: { request: { body: { page_size: '={{ $value }}' } } },
		},
		{
			displayName: 'Radius (Miles)',
			name: 'rackroomshoesStoresRadius',
			type: 'number',
			default: 25,
			typeOptions: { minValue: 1, maxValue: 100 },
			description:
				"With a latitude and longitude, the distance from the point, 1 to 100 miles (25 by default; a ZIP code search uses the store finder's own distance)",
			routing: { request: { body: { radius_miles: '={{ $value }}' } } },
		},
	]),

	// -- Get Store Stock --
	{
		displayName: 'Variant Code',
		name: 'rackroomshoesStockVariant',
		type: 'string',
		required: true,
		default: '',
		placeholder: '070724026983',
		displayOptions: show(['storeStock']),
		description: "A size's 12-digit variant code from Get Product's sizes",
		routing: { request: { body: { variant: '={{ String($value).trim() }}' } } },
	},
	{
		displayName: 'Store Number',
		name: 'rackroomshoesStockStore',
		type: 'string',
		default: '',
		placeholder: '442',
		displayOptions: show(['storeStock']),
		description: 'One store number from Get Stores (costs 1 credit), given instead of a ZIP code',
		routing: { request: { body: { store: TEXT } } },
	},
	{
		displayName: 'ZIP Code',
		name: 'rackroomshoesStockZip',
		type: 'string',
		default: '',
		placeholder: '27601',
		displayOptions: show(['storeStock']),
		description: 'Or a 5-digit US ZIP code, whose nearest stores are checked',
		routing: { request: { body: { zip: TEXT } } },
	},
	options('rackroomshoesStockOptions', ['storeStock'], [
		{
			displayName: 'Max Stores',
			name: 'rackroomshoesStockMaxStores',
			type: 'number',
			default: 4,
			typeOptions: { minValue: 1, maxValue: 20 },
			description:
				'With a ZIP code, how many of the nearest stores to check, 1 to 20 (4 by default), costing ceil((stores checked + 1) / 5) credits',
			routing: { request: { body: { max_stores: '={{ $value }}' } } },
		},
	]),
];
