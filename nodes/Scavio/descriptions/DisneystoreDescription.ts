import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['disneystore'], operation, ...extra },
});

// Disney Store (disneystore.com, the US store): US only, USD. 7 operations, 1 credit each. credits_used is the
// truth. Every operation carries a 180s timeout (a page of 48 about 30 s, reviews 15 to 60 s). Get Product, Get
// Availability and Get Reviews need a Product ID or a Product URL (if both, the same product); Get Listing needs exactly
// one of Path or URL. Filters are sent as {name: value or [values]}: one row per value, rows with the same filter name
// become an array, a value is sent whole (never split on commas: "Cars, Trains & RC Toys" is one value); at most 6
// filter names and 10 values each. Variant Options (Get Availability) go only with a master ID (ending in M). The
// backend checks these (refused inputs: 400, not charged). Country is not offered as a field: us is the only market
// and the default.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 180000, body: {} },
});

const ITEM_OPS = ['product', 'availability', 'reviews'];

const TEXT = '={{ String($value).trim() || undefined }}';
// Filters: one {name, value} row per value of the fixed collection, sent as {name: value} or {name: [values]} when a
// name repeats. Each value is sent whole (never split on commas); rows with an empty value are dropped.
const FILTER_ROWS =
	'={{ (() => { const rows = (($value && $value.filter) || []).map((r) => ({ name: String(r.name ?? "").trim(), value: String(r.value ?? "").trim() })).filter((r) => r.name && r.value); if (!rows.length) return undefined; const out = rows.reduce((acc, r) => { acc[r.name] = (acc[r.name] || []).concat([r.value]); return acc; }, {}); Object.keys(out).forEach((k) => { if (out[k].length === 1) out[k] = out[k][0]; }); return out; })() }}';
// Variant Options: one {attribute, value} row per attribute, sent as {attribute: value}.
const OPTION_ROWS =
	'={{ (() => { const rows = (($value && $value.option) || []).map((r) => ({ attribute: String(r.attribute ?? "").trim(), value: String(r.value ?? "").trim() })).filter((r) => r.attribute && r.value); if (!rows.length) return undefined; return rows.reduce((acc, r) => { acc[r.attribute] = r.value; return acc; }, {}); })() }}';

const FILTER_NAMES = [
	{ name: 'Age', value: 'age' },
	{ name: 'Brand', value: 'brand' },
	{ name: 'Character', value: 'character' },
	{ name: 'Department', value: 'department' },
	{ name: 'Franchise', value: 'franchise' },
	{ name: 'Gender', value: 'gender' },
	{ name: 'Movie or Show', value: 'movie_show' },
	{ name: 'Product Type', value: 'product_type' },
	{ name: 'Size', value: 'size' },
	{ name: 'Toys by Age', value: 'toys_by_age' },
];

const SORTS = [
	{ name: 'Most Popular', value: 'most_popular' },
	{ name: 'Newest', value: 'newest' },
	{ name: 'Price: High to Low', value: 'price_desc' },
	{ name: 'Price: Low to High', value: 'price_asc' },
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
			"Up to 6 filters with up to 10 values each, one value per row (rows with the same filter are sent together), each value exactly as an earlier answer's facet options give it",
		options: [
			{
				displayName: 'Filter',
				name: 'filter',
				values: [
					{
						displayName: 'Filter',
						name: 'name',
						type: 'options',
						default: 'character',
						options: FILTER_NAMES,
						description: 'The filter, as a facet name in an earlier answer',
					},
					{
						displayName: 'Value',
						name: 'value',
						type: 'string',
						default: '',
						placeholder: 'Stitch',
						description:
							'One value as the facet options give it, kept whole even when it contains a comma, such as Stitch or Cars, Trains & RC Toys',
					},
				],
			},
		],
		routing: { request: { body: { filters: FILTER_ROWS } } },
	},
	{
		displayName: 'Max Price',
		name: `${prefix}MaxPrice`,
		type: 'number',
		default: 100,
		typeOptions: { minValue: 0, maxValue: 100000 },
		description: 'Maximum price in USD',
		routing: { request: { body: { max_price: '={{ $value }}' } } },
	},
	{
		displayName: 'Min Price',
		name: `${prefix}MinPrice`,
		type: 'number',
		default: 0,
		typeOptions: { minValue: 0, maxValue: 100000 },
		description: 'Minimum price in USD',
		routing: { request: { body: { min_price: '={{ $value }}' } } },
	},
	{
		displayName: 'On Sale',
		name: `${prefix}OnSale`,
		type: 'boolean',
		default: false,
		description: 'Whether to keep only the items the site marks as on sale',
		routing: { request: { body: { on_sale: '={{ $value || undefined }}' } } },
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
		type: 'number',
		default: 24,
		typeOptions: { minValue: 1, maxValue: 48 },
		description: "Items per page, 1 to 48 (default 24, the site's own page)",
		routing: { request: { body: { page_size: '={{ $value }}' } } },
	},
	{
		displayName: 'Sort',
		name: `${prefix}Sort`,
		type: 'options',
		default: 'most_popular',
		options: SORTS,
		description: "One of the site's four sorts, left out for the site's default order",
		routing: { request: { body: { sort: '={{ $value }}' } } },
	},
];

export const disneystoreOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['disneystore'] } },
		options: [
			{
				name: 'Get Availability',
				value: 'availability',
				action: 'Get disney store availability',
				description: 'Price and stock flags of one product or variant as the product page itself loads them',
				routing: request('/api/v1/disneystore/availability'),
			},
			{
				name: 'Get Categories',
				value: 'categories',
				action: 'Get disney store categories',
				description: 'The site menu',
				routing: request('/api/v1/disneystore/categories'),
			},
			{
				name: 'Get Listing',
				value: 'listing',
				action: 'Get a disney store listing',
				description: 'The items of one listing page by path or link',
				routing: request('/api/v1/disneystore/listing'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a disney store product',
				description: 'One product by ID or link',
				routing: request('/api/v1/disneystore/product'),
			},
			{
				name: 'Get Reviews',
				value: 'reviews',
				action: 'Get disney store reviews',
				description: 'The newest reviews of one product with its review statistics',
				routing: request('/api/v1/disneystore/reviews'),
			},
			{
				name: 'Get Search Suggestions',
				value: 'suggestions',
				action: 'Get disney store search suggestions',
				description: "The search box's suggestions for what has been typed",
				routing: request('/api/v1/disneystore/suggestions'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search disney store products',
				description: "Keyword search with the site's four sorts",
				routing: request('/api/v1/disneystore/search'),
			},
		],
		default: 'search',
	},
];

export const disneystoreFields: INodeProperties[] = [
	// -- Search Products --
	{
		displayName: 'Query',
		name: 'disneystoreSearchQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'lightsaber',
		displayOptions: show(['search']),
		description: 'Keywords',
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},

	// -- Get Listing --
	{
		displayName: 'Path',
		name: 'disneystoreListingPath',
		type: 'string',
		default: '',
		placeholder: '/toys-plush/plush/',
		displayOptions: show(['listing']),
		description:
			'A listing path from Get Categories or Get Search Suggestions (such as /characters/disney/stitch/ or /sale/), given instead of a URL',
		routing: { request: { body: { path: TEXT } } },
	},
	{
		displayName: 'URL',
		name: 'disneystoreListingUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.disneystore.com/sale/',
		displayOptions: show(['listing']),
		description:
			'Or a listing link on disneystore.com, whose own filters, price band and sort are kept unless you set your own',
		routing: { request: { body: { url: TEXT } } },
	},
	options('disneystoreSearchOptions', ['search'], gridOptions('disneystoreSearch')),
	options('disneystoreListingOptions', ['listing'], gridOptions('disneystoreListing')),

	// -- Get Product / Get Availability / Get Reviews --
	{
		displayName: 'Product ID',
		name: 'disneystorePid',
		type: 'string',
		default: '',
		placeholder: '415131166349',
		displayOptions: show(ITEM_OPS),
		description:
			'A case-sensitive product ID (a search row, a variant ID from Get Product, or the number ending a product link; a master ID ends in M), given instead of a product URL',
		routing: { request: { body: { pid: TEXT } } },
	},
	{
		displayName: 'Product URL',
		name: 'disneystoreProductUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.disneystore.com/stitch-gingerbread-plush-lilo-and-stitch-12-415131166349.html',
		displayOptions: show(ITEM_OPS),
		description: 'Or a product link on disneystore.com',
		routing: { request: { body: { url: TEXT } } },
	},

	// -- Get Availability --
	options('disneystoreAvailabilityOptions', ['availability'], [
		{
			displayName: 'Variant Options',
			name: 'disneystoreAvailabilityVariant',
			type: 'fixedCollection',
			typeOptions: { multipleValues: true },
			placeholder: 'Add Option',
			default: {},
			description:
				"For a master ID (ending in M) only: up to 4 attributes to price, each as Get Product's options give it, such as size M",
			options: [
				{
					displayName: 'Option',
					name: 'option',
					values: [
						{
							displayName: 'Attribute',
							name: 'attribute',
							type: 'string',
							default: '',
							placeholder: 'size',
							description: "The attribute as Get Product's options give it, such as size or color",
						},
						{
							displayName: 'Value',
							name: 'value',
							type: 'string',
							default: '',
							placeholder: 'M',
							description: 'The value to price, as that attribute lists it',
						},
					],
				},
			],
			routing: { request: { body: { options: OPTION_ROWS } } },
		},
	]),

	// -- Get Search Suggestions --
	{
		displayName: 'Query',
		name: 'disneystoreSuggestionsQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'stitch',
		displayOptions: show(['suggestions']),
		description: 'What has been typed so far',
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
];
