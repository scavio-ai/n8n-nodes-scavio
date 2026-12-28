import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['skatewarehouse'], operation, ...extra },
});

// Skate Warehouse (skatewarehouse.com, the US online skate shop): US only, USD, online only. 6 operations, 1 credit
// each. credits_used is the truth. Every operation carries a 180s timeout (answers usually take 1 to 10 s). Get Product
// and Get Reviews need a Product Code or a Product URL (if both, the same product); Get Category needs a Category or a
// Category URL (not both). Filters are {facet, value} objects exactly as an answer's facets give them, at most 8 (a
// Price value is a range such as [40 TO 49.99], a flag facet's value is true). The backend checks these (refused
// inputs: 400, not charged).
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 180000, body: {} },
});

const ITEM_OPS = ['product', 'reviews'];

const TEXT = '={{ String($value).trim() || undefined }}';
// Filters: one {facet, value} pair per row of the fixed collection, sent as an array of objects. Each value is sent
// whole (never split on commas: a value can contain one); rows with an empty facet or value are dropped.
const FILTER_ROWS =
	'={{ (() => { const rows = ($value && $value.filter) || []; const out = rows.map((r) => ({ facet: String(r.facet ?? "").trim(), value: String(r.value ?? "").trim() })).filter((r) => r.facet && r.value); return out.length ? out : undefined; })() }}';

const SORTS = [
	{ name: 'Name: A to Z', value: 'name_asc' },
	{ name: 'Name: Z to A', value: 'name_desc' },
	{ name: 'Price: High to Low', value: 'price_desc' },
	{ name: 'Price: Low to High', value: 'price_asc' },
	{ name: 'Relevance', value: 'relevance' },
];

const PAGE_SIZES = [
	{ name: '100', value: 100 },
	{ name: '20', value: 20 },
	{ name: '50', value: 50 },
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

const listOptions = (prefix: string): INodeProperties[] => [
	{
		displayName: 'Filters',
		name: `${prefix}Filters`,
		type: 'fixedCollection',
		typeOptions: { multipleValues: true },
		placeholder: 'Add Filter',
		default: {},
		description:
			"Up to 8 filters, each a facet and a value exactly as an earlier answer gives them in a facet's filter",
		options: [
			{
				displayName: 'Filter',
				name: 'filter',
				values: [
					{
						displayName: 'Facet',
						name: 'facet',
						type: 'string',
						default: '',
						placeholder: 'Brand',
						description: 'The facet name as the filter gives it, such as Brand, Size, Color, Price or Clearance',
					},
					{
						displayName: 'Value',
						name: 'value',
						type: 'string',
						default: '',
						placeholder: 'Adidas',
						description:
							'The value as the filter gives it, kept whole even when it contains a comma, such as Adidas, [40 TO 49.99] or true',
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
		typeOptions: { minValue: 1, maxValue: 200 },
		description: 'Page, 1 to 200',
		routing: { request: { body: { page: '={{ $value }}' } } },
	},
	{
		displayName: 'Page Size',
		name: `${prefix}PageSize`,
		type: 'options',
		default: 50,
		options: PAGE_SIZES,
		description: "Items per page: 20, 50 (default) or 100, the site's own page sizes",
		routing: { request: { body: { page_size: '={{ $value }}' } } },
	},
	{
		displayName: 'Sort',
		name: `${prefix}Sort`,
		type: 'options',
		default: 'relevance',
		options: SORTS,
		description: "The sorts the site's filtered results offer (default Relevance)",
		routing: { request: { body: { sort: '={{ $value }}' } } },
	},
];

export const skatewarehouseOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['skatewarehouse'] } },
		options: [
			{
				name: 'Get Brands',
				value: 'brands',
				action: 'Get skate warehouse brands',
				description: "Every brand on Skate Warehouse's brands page",
				routing: request('/api/v1/skatewarehouse/brands'),
			},
			{
				name: 'Get Categories',
				value: 'categories',
				action: 'Get skate warehouse categories',
				description: "Skate Warehouse's category menu",
				routing: request('/api/v1/skatewarehouse/categories'),
			},
			{
				name: 'Get Category',
				value: 'category',
				action: 'Get skate warehouse category items',
				description: 'One Skate Warehouse category',
				routing: request('/api/v1/skatewarehouse/category'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a skate warehouse product',
				description: 'One Skate Warehouse product by code or link',
				routing: request('/api/v1/skatewarehouse/product'),
			},
			{
				name: 'Get Reviews',
				value: 'reviews',
				action: 'Get skate warehouse reviews',
				description: 'All reviews of one Skate Warehouse product',
				routing: request('/api/v1/skatewarehouse/reviews'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search skate warehouse products',
				description: 'Skate Warehouse keyword search, sorted, filtered and paged, 20, 50 or 100 per page',
				routing: request('/api/v1/skatewarehouse/search'),
			},
		],
		default: 'search',
	},
];

export const skatewarehouseFields: INodeProperties[] = [
	// -- Search Products --
	{
		displayName: 'Query',
		name: 'skatewarehouseSearchQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'bones reds bearings',
		displayOptions: show(['search']),
		description: 'Keywords',
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
	options('skatewarehouseSearchOptions', ['search'], listOptions('skatewarehouseSearch')),

	// -- Get Category --
	{
		displayName: 'Category',
		name: 'skatewarehouseCategory',
		type: 'string',
		default: '',
		placeholder: 'SALESHOE',
		displayOptions: show(['category']),
		description:
			'A category or brand code from Get Categories or Get Brands (such as SALESHOE or BONESBR) or a category page such as decks.html, given instead of a category URL',
		routing: { request: { body: { category: TEXT } } },
	},
	{
		displayName: 'Category URL',
		name: 'skatewarehouseCategoryUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.skatewarehouse.com/Clearance_Skate_Shoes/catpage-SALESHOE.html',
		displayOptions: show(['category']),
		description: 'Or a category link on skatewarehouse.com',
		routing: { request: { body: { url: TEXT } } },
	},
	options('skatewarehouseCategoryOptions', ['category'], [
		...listOptions('skatewarehouseCategory'),
		{
			displayName: 'Product Type',
			name: 'skatewarehouseCategoryProductType',
			type: 'string',
			default: '',
			placeholder: 'Shoes',
			description:
				"The site's product type from an earlier category answer (such as Shoes, Wheels or Decks), which adds the filters the site offers within that type",
			routing: { request: { body: { product_type: TEXT } } },
		},
	]),

	// -- Get Product / Get Reviews --
	{
		displayName: 'Product Code',
		name: 'skatewarehouseCode',
		type: 'string',
		default: '',
		placeholder: 'INELSTR',
		displayOptions: show(ITEM_OPS),
		description: 'A product code from Search Products or Get Category, given instead of a product URL',
		routing: { request: { body: { code: TEXT } } },
	},
	{
		displayName: 'Product URL',
		name: 'skatewarehouseProductUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.skatewarehouse.com/Independent_Stage_11_Standard_Truck/descpage-INELSTR.html',
		displayOptions: show(ITEM_OPS),
		description: 'Or a product link on skatewarehouse.com',
		routing: { request: { body: { url: TEXT } } },
	},
	options('skatewarehouseProductOptions', ['product'], [
		{
			displayName: 'Color Code',
			name: 'skatewarehouseProductShadeCode',
			type: 'string',
			default: '',
			placeholder: 'SI',
			description: "A color code from a row's color code, as the site's product links carry it",
			routing: { request: { body: { color: TEXT } } },
		},
	]),
];
