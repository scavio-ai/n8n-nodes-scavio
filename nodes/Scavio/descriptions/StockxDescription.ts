import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['stockx'], operation, ...extra },
});

// StockX (stockx.com, the resale marketplace for sneakers, apparel, collectibles, trading cards and electronics; US market only, US dollars), 6 operations. Credits: 2 per StockX page read; 2 on every operation; Get Market by Size 4 with a URL key or URL alone (2 with a style ID; a second page of sizes +2); credits_used is the truth. Every operation carries a 180s timeout.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 180000, body: {} },
});

const BILL = 'Failed calls and refused inputs are not charged; a not-found is charged.';

// A comma-separated text field sent as a list (one value: sent as a string).
const LIST =
	'={{ String($value).includes(",") ? String($value).split(",").map((v) => v.trim()).filter((v) => v) : String($value).trim() || undefined }}';

const SIZE_TYPES = [
	{ name: 'Apparel (Men)', value: 'apparel_men' },
	{ name: 'Apparel (Women)', value: 'apparel_women' },
	{ name: 'Apparel (Youth)', value: 'apparel_youth' },
	{ name: 'Men', value: 'men' },
	{ name: 'Women', value: 'women' },
	{ name: 'Youth', value: 'youth' },
];

const sizeType = (name: string, description: string): INodeProperties => ({
	displayName: 'Size Type',
	name,
	type: 'options',
	default: 'men',
	options: SIZE_TYPES,
	description,
	routing: { request: { body: { size_type: '={{ $value }}' } } },
});

const sizes = (name: string, description: string): INodeProperties => ({
	displayName: 'Sizes',
	name,
	type: 'string',
	default: '',
	placeholder: 'US M 10, US M 10.5',
	description,
	routing: { request: { body: { sizes: LIST } } },
});

// Sort, page and the listing filters, one set per operation (names are unique per collection). `omit` drops the
// filter the operation already takes as its main input (category or brand).
const listingOptions = (prefix: string, omit?: 'category' | 'brand'): INodeProperties[] => {
	const all: INodeProperties[] = [
		{
			displayName: 'Available Now Only',
			name: `${prefix}AvailableNow`,
			type: 'boolean',
			default: false,
			description: "Whether to send available_now = true (StockX's Available Now filter)",
			routing: { request: { body: { available_now: '={{ $value }}' } } },
		},
		{
			displayName: 'Below Retail Only',
			name: `${prefix}BelowRetail`,
			type: 'boolean',
			default: false,
			description:
				'Whether to send below_retail = true. true: only items whose lowest ask StockX shows below retail.',
			routing: { request: { body: { below_retail: '={{ $value }}' } } },
		},
		{
			displayName: 'Brand',
			name: `${prefix}Brand`,
			type: 'string',
			default: '',
			placeholder: 'nike',
			description:
				'One or more StockX brand slugs (Get Filters brands[].slug, e.g. nike, adidas). Comma-separated.',
			routing: { request: { body: { brand: LIST } } },
		},
		{
			displayName: 'Category',
			name: `${prefix}Category`,
			type: 'string',
			default: '',
			placeholder: 'sneakers',
			description:
				'A StockX category slug (Get Filters categories[].slug, e.g. sneakers, t-shirts, trading-cards)',
			routing: { request: { body: { category: '={{ String($value).trim() || undefined }}' } } },
		},
		{
			displayName: 'Color',
			name: `${prefix}Shades`,
			type: 'string',
			default: '',
			placeholder: 'black',
			description:
				'One or more StockX color values (Get Filters colors[].value, e.g. black, white, multi). Comma-separated.',
			routing: { request: { body: { color: LIST } } },
		},
		{
			displayName: 'Condition',
			name: `${prefix}Condition`,
			type: 'multiOptions',
			default: [],
			options: [
				{ name: 'New', value: 'new' },
				{ name: 'New - Other', value: 'new_other' },
				{ name: 'Used', value: 'used' },
			],
			description: "One or more conditions (StockX's own labels are in Get Filters conditions)",
			routing: {
				request: { body: { condition: '={{ $value && $value.length ? $value : undefined }}' } },
			},
		},
		{
			displayName: 'Gender',
			name: `${prefix}Gender`,
			type: 'multiOptions',
			default: [],
			options: [
				{ name: 'Kids', value: 'kids' },
				{ name: 'Men', value: 'men' },
				{ name: 'Unisex', value: 'unisex' },
				{ name: 'Women', value: 'women' },
			],
			description: 'One or more of men, women, unisex, kids',
			routing: {
				request: { body: { gender: '={{ $value && $value.length ? $value : undefined }}' } },
			},
		},
		{
			displayName: 'Page',
			name: `${prefix}Page`,
			type: 'number',
			default: 1,
			typeOptions: { minValue: 1, maxValue: 25 },
			description: 'Page (1-25), 40 results per page; StockX lists up to 1,000 results per listing',
			routing: { request: { body: { page: '={{ $value }}' } } },
		},
		{
			displayName: 'Price Max (USD)',
			name: `${prefix}PriceMax`,
			type: 'number',
			default: 0,
			typeOptions: { minValue: 0, maxValue: 100000, numberPrecision: 0 },
			description: 'Lowest ask up to, in whole US dollars (0: no limit)',
			routing: { request: { body: { price_max: '={{ $value > 0 ? $value : undefined }}' } } },
		},
		{
			displayName: 'Price Min (USD)',
			name: `${prefix}PriceMin`,
			type: 'number',
			default: 0,
			typeOptions: { minValue: 0, maxValue: 100000, numberPrecision: 0 },
			description: 'Lowest ask from, in whole US dollars',
			routing: { request: { body: { price_min: '={{ $value }}' } } },
		},
		sizeType(
			`${prefix}SizeType`,
			"Men, women, youth (kids' C / Y sizes) or apparel. Needed with Sizes.",
		),
		sizes(
			`${prefix}Sizes`,
			'With Size Type: only these sizes, as StockX labels them (US M 10, US W 8, 10.5C, 4Y, M) or bare numbers for men / women. Results become one row per size with that size\'s numbers. Comma-separated.',
		),
		{
			displayName: 'Sort',
			name: `${prefix}Sort`,
			type: 'options',
			default: 'featured',
			options: [
				{ name: 'Featured', value: 'featured' },
				{ name: 'Lowest Ask', value: 'lowest_ask' },
				{ name: 'Most Active', value: 'most_active' },
				{ name: 'Release Date', value: 'release_date' },
			],
			description:
				'Featured (default), most_active, lowest_ask or release_date (newest release date first, as StockX orders it)',
			routing: { request: { body: { sort: '={{ $value }}' } } },
		},
		{
			displayName: 'Xpress Ship Only',
			name: `${prefix}XpressShip`,
			type: 'boolean',
			default: false,
			description: "Whether to send xpress_ship = true (StockX's Xpress Ship filter)",
			routing: { request: { body: { xpress_ship: '={{ $value }}' } } },
		},
	];
	return all.filter((p) => !omit || p.name !== `${prefix}${omit === 'brand' ? 'Brand' : 'Category'}`);
};

const LISTING =
	'Forty per page, with lowest ask, highest bid, last sale, ask counts per shipping speed and annual / 90-day figures as shown by StockX (product-level, across all sizes, so a highest bid can be above the lowest ask).';

export const stockxOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['stockx'] } },
		options: [
			{
				name: 'Get Brand Products',
				value: 'brand',
				action: 'Get stockx brand products',
				description: `StockX: One brand's listing by slug (e.g. nike, adidas, new-balance), US market. ${LISTING} ${BILL} Costs 2 credits.`,
				routing: request('/api/v1/stockx/brand'),
			},
			{
				name: 'Get Category Products',
				value: 'category',
				action: 'Get stockx category products',
				description: `StockX: One category's listing by slug (e.g. sneakers, apparel, trading-cards), US market. ${LISTING} ${BILL} Costs 2 credits.`,
				routing: request('/api/v1/stockx/category'),
			},
			{
				name: 'Get Filters',
				value: 'filters',
				action: 'Get stockx filters',
				description: `StockX: The category tree, top brands, genders, conditions, colors and size labels with StockX's counts, for the whole catalogue or one category. ${BILL} Costs 2 credits.`,
				routing: request('/api/v1/stockx/filters'),
			},
			{
				name: 'Get Market by Size',
				value: 'market',
				action: 'Get stockx market by size',
				description: `StockX: Per-size lowest ask, highest bid, last sale, ask counts per shipping speed, price with processing fee, annual and 90-day figures for one product and size type, US market, as shown by StockX. ${BILL} Costs 4 credits with a URL key or URL alone, 2 with a style ID; a second page of sizes +2.`,
				routing: request('/api/v1/stockx/market'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a stockx product',
				description: `StockX: One product's catalogue by URL key or link: details, traits, retail price and every size with its conversions and codes (market numbers come from Get Market by Size). ${BILL} Costs 2 credits.`,
				routing: request('/api/v1/stockx/product'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search stockx products',
				description: `StockX: Search by keywords or style ID, US market. ${LISTING} ${BILL} Costs 2 credits.`,
				routing: request('/api/v1/stockx/search'),
			},
		],
		default: 'search',
	},
];

export const stockxFields: INodeProperties[] = [
	// -- Search Products --
	{
		displayName: 'Query',
		name: 'stockxSearchQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'jordan 4',
		displayOptions: show(['search']),
		description: 'Keywords or a style ID, as typed in the StockX search box',
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'stockxSearchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['search']),
		options: listingOptions('stockxSearch'),
	},

	// -- Get Product --
	{
		displayName: 'URL Key',
		name: 'stockxProductUrlKey',
		type: 'string',
		default: '',
		placeholder: 'nike-dunk-low-retro-white-black-2021',
		displayOptions: show(['product']),
		description: 'A StockX product URL key (Search Products items[].url_key). Give a URL key or a URL.',
		routing: { request: { body: { url_key: '={{ String($value).trim() || undefined }}' } } },
	},
	{
		displayName: 'URL',
		name: 'stockxProductUrl',
		type: 'string',
		default: '',
		displayOptions: show(['product']),
		description: 'A stockx.com product link, instead of the URL key',
		routing: { request: { body: { url: '={{ String($value).trim() || undefined }}' } } },
	},

	// -- Get Market by Size --
	{
		displayName: 'URL Key',
		name: 'stockxMarketUrlKey',
		type: 'string',
		default: '',
		placeholder: 'air-jordan-4-retro-og-bred-2026',
		displayOptions: show(['market']),
		description:
			'A StockX product URL key (Search Products items[].url_key). Alone: 4 credits (the product page is read first). With a style ID: 2 credits.',
		routing: { request: { body: { url_key: '={{ String($value).trim() || undefined }}' } } },
	},
	{
		displayName: 'URL',
		name: 'stockxMarketUrl',
		type: 'string',
		default: '',
		displayOptions: show(['market']),
		description: 'A stockx.com product link, instead of the URL key',
		routing: { request: { body: { url: '={{ String($value).trim() || undefined }}' } } },
	},
	{
		displayName: 'Style ID',
		name: 'stockxMarketStyleId',
		type: 'string',
		default: '',
		placeholder: 'IX8180-001',
		displayOptions: show(['market']),
		description:
			"The product's style ID (Get Product style_id). Needs Size Type. Alone: the product StockX ranks first for the style ID, 2 credits.",
		routing: { request: { body: { style_id: '={{ String($value).trim() || undefined }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'stockxMarketOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['market']),
		options: [
			sizes(
				'stockxMarketSizes',
				'Only these sizes (StockX labels such as US M 10, or bare numbers for men / women). Default: every size of the product for the size type. Comma-separated.',
			),
			sizeType(
				'stockxMarketSizeType',
				'Required with a style ID; with a URL key alone it comes from the product',
			),
		],
	},

	// -- Get Category Products --
	{
		displayName: 'Category',
		name: 'stockxCategorySlug',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'sneakers',
		displayOptions: show(['category']),
		description:
			'A StockX category slug (Get Filters categories[].slug, e.g. sneakers, apparel, t-shirts) or a stockx.com/category link',
		routing: { request: { body: { category: '={{ String($value).trim() }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'stockxCategoryOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['category']),
		options: listingOptions('stockxCategory', 'category'),
	},

	// -- Get Brand Products --
	{
		displayName: 'Brand',
		name: 'stockxBrandSlug',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'nike',
		displayOptions: show(['brand']),
		description:
			'A StockX brand slug (Get Filters brands[].slug, e.g. nike, new-balance) or a stockx.com/brands link',
		routing: { request: { body: { brand: '={{ String($value).trim() }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'stockxBrandOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['brand']),
		options: listingOptions('stockxBrand', 'brand'),
	},

	// -- Get Filters --
	{
		displayName: 'Additional Options',
		name: 'stockxFiltersOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['filters']),
		options: [
			{
				displayName: 'Category',
				name: 'stockxFiltersCategory',
				type: 'string',
				default: '',
				placeholder: 'sneakers',
				description: 'A category slug: its filters and counts. Without it: the whole catalogue.',
				routing: { request: { body: { category: '={{ String($value).trim() || undefined }}' } } },
			},
		],
	},
];
