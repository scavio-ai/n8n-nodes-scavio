import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['titleist'], operation, ...extra },
});

// Titleist (titleist.com and the brand's own stores in Canada, the UK, Germany, Japan and Korea). 6 operations, 1
// credit each on every market. credits_used is the truth. No operation is slow: Search Products and Get Category
// usually answer in 1 to 10 s, Get Product in 1 to 12 s, Get Variant, Get Search Suggestions and Get Fitters in 1 to
// 6 s, so every operation carries a 60s timeout. Country (us, ca, gb, de, jp, kr) is offered on Search Products, Get
// Category, Get Product, Get Variant and Get Search Suggestions and sent only when it is not us; Get Fitters has its
// own Country (us, ca, gb). Sorts per store: featured, best_sellers, newest, price_desc and price_asc on category
// pages of every store except jp (no newest); on search, sorts are offered in ca, gb and de only. Get Category needs
// exactly one of Category Path or Category URL; Get Product needs Product ID or Product URL; Get Variant needs a
// Variant ID alone, or a Master ID with Options (JSON, attribute -> value). Filters are a JSON object
// {facets[].id: value or [values]}, at most 6 facets; Min Price and Max Price go together. The backend checks these
// (refused inputs: 400, not charged).
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 60000, body: {} },
});

const TEXT = '={{ String($value).trim() || undefined }}';
const JSON_OBJECT =
	'={{ (() => { const f = typeof $value === "string" ? JSON.parse($value || "{}") : $value; return f && Object.keys(f).length ? f : undefined; })() }}';

const MARKET_OPS = ['search', 'category', 'product', 'variant', 'suggestions'];

const gridOptions = (prefix: string, pageSize: number, sorts: Array<{ name: string; value: string }>, sortHelp: string): INodeProperties['options'] => [
	{
		displayName: 'Filters (JSON)',
		name: `${prefix}Filters`,
		type: 'json',
		default: '{}',
		description:
			'The site\'s own filters from an earlier answer\'s facets, a facet ID to one option value or an array of them exactly as returned and at most 6, e.g. {"golfBallFeel": "Very Soft"}',
		routing: { request: { body: { filters: JSON_OBJECT } } },
	},
	{
		displayName: 'Max Price',
		name: `${prefix}MaxPrice`,
		type: 'number',
		default: 0,
		typeOptions: { minValue: 0, maxValue: 100000000 },
		description: "Highest price of a price band in the store's currency, added together with Min Price",
		routing: { request: { body: { max_price: '={{ $value }}' } } },
	},
	{
		displayName: 'Min Price',
		name: `${prefix}MinPrice`,
		type: 'number',
		default: 0,
		typeOptions: { minValue: 0, maxValue: 100000000 },
		description: "Lowest price of a price band in the store's currency, added together with Max Price (the price band options carry both)",
		routing: { request: { body: { min_price: '={{ $value }}' } } },
	},
	{
		displayName: 'Page',
		name: `${prefix}Page`,
		type: 'number',
		default: 1,
		typeOptions: { minValue: 1, maxValue: 50 },
		description: `Page, 1 to 50, of ${pageSize} items each`,
		routing: { request: { body: { page: '={{ $value }}' } } },
	},
	{
		displayName: 'Sort',
		name: `${prefix}Sort`,
		type: 'options',
		default: 'default',
		options: sorts,
		description: sortHelp,
		routing: { request: { body: { sort: '={{ $value === "default" ? undefined : $value }}' } } },
	},
];

const SEARCH_SORTS = [
	{ name: 'Best Sellers (Canada, UK and Germany Only)', value: 'best_sellers' },
	{ name: 'Featured (Canada, UK and Germany Only)', value: 'featured' },
	{ name: 'Newest (Canada, UK and Germany Only)', value: 'newest' },
	{ name: 'Price: High to Low (Canada, UK and Germany Only)', value: 'price_desc' },
	{ name: 'Price: Low to High (Canada, UK and Germany Only)', value: 'price_asc' },
	{ name: "Site's Default Order", value: 'default' },
];
const CATEGORY_SORTS = [
	{ name: 'Best Sellers', value: 'best_sellers' },
	{ name: 'Featured', value: 'featured' },
	{ name: 'Newest (Not on the Japanese Store)', value: 'newest' },
	{ name: 'Price: High to Low', value: 'price_desc' },
	{ name: 'Price: Low to High', value: 'price_asc' },
	{ name: "Site's Default Order", value: 'default' },
];

export const titleistOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['titleist'] } },
		options: [
			{
				name: 'Get Category',
				value: 'category',
				action: 'Get a titleist category',
				description: 'One category page by path or link, 24 items a page',
				routing: request('/api/v1/titleist/category'),
			},
			{
				name: 'Get Fitters',
				value: 'fitters',
				action: 'Get titleist fitters',
				description: 'Club fitting centers',
				routing: request('/api/v1/titleist/fitters'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a titleist product',
				description: 'One product by ID or link',
				routing: request('/api/v1/titleist/product'),
			},
			{
				name: 'Get Search Suggestions',
				value: 'suggestions',
				action: 'Get titleist search suggestions',
				description: 'What the search box suggests for the words typed so far',
				routing: request('/api/v1/titleist/suggestions'),
			},
			{
				name: 'Get Variant',
				value: 'variant',
				action: 'Get a titleist variant',
				description: 'One variant of a product by variant or master ID',
				routing: request('/api/v1/titleist/variant'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search titleist products',
				description: "The product results of the site's search box for the words typed, 12 items a page",
				routing: request('/api/v1/titleist/search'),
			},
		],
		default: 'search',
	},
];

export const titleistFields: INodeProperties[] = [
	// -- Market: Search Products, Get Category, Get Product, Get Variant, Get Search Suggestions --
	{
		displayName: 'Country',
		name: 'titleistCountry',
		type: 'options',
		default: 'us',
		options: [
			{ name: 'Canada (CAD)', value: 'ca' },
			{ name: 'Germany (EUR)', value: 'de' },
			{ name: 'Japan (JPY)', value: 'jp' },
			{ name: 'Korea (KRW)', value: 'kr' },
			{ name: 'United Kingdom (GBP)', value: 'gb' },
			{ name: 'United States (USD)', value: 'us' },
		],
		displayOptions: show(MARKET_OPS),
		description: "The Titleist store, which answers in its own currency and language and must match a link's store",
		routing: { request: { body: { country: '={{ $value === "us" ? undefined : $value }}' } } },
	},

	// -- Search Products --
	{
		displayName: 'Query',
		name: 'titleistSearchQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'pro v1',
		displayOptions: show(['search']),
		description: "Words typed into the site's search box, up to 100 characters",
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'titleistSearchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['search']),
		options: gridOptions(
			'titleistSearch',
			12,
			SEARCH_SORTS,
			"The site's own order unless a sort is picked, which only the Canadian, UK and German search pages offer",
		),
	},

	// -- Get Category --
	{
		displayName: 'Category Path',
		name: 'titleistCategoryPath',
		type: 'string',
		default: '',
		placeholder: '/golf-balls/',
		displayOptions: show(['category']),
		description: 'A category path as breadcrumbs and the site menu link it, given instead of a category URL',
		routing: { request: { body: { path: TEXT } } },
	},
	{
		displayName: 'Category URL',
		name: 'titleistCategoryUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.titleist.com/golf-balls/',
		displayOptions: show(['category']),
		description: 'Or a category link on a Titleist store, whose store picks the market',
		routing: { request: { body: { url: TEXT } } },
	},
	{
		displayName: 'Additional Options',
		name: 'titleistCategoryOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['category']),
		options: gridOptions(
			'titleistCategory',
			24,
			CATEGORY_SORTS,
			"The site's own order unless another sort the chosen store offers is picked",
		),
	},

	// -- Get Product --
	{
		displayName: 'Product ID',
		name: 'titleistProductId',
		type: 'string',
		default: '',
		placeholder: '005PV1T',
		displayOptions: show(['product']),
		description: "A product ID as a search row or a product link gives it, a club's ID sent whole with its build, given instead of a product URL",
		routing: { request: { body: { pid: TEXT } } },
	},
	{
		displayName: 'Product URL',
		name: 'titleistProductUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.titleist.com/product/pro-v1/005PV1T.html',
		displayOptions: show(['product']),
		description: 'Or a product link on a Titleist store, whose store picks the market',
		routing: { request: { body: { url: TEXT } } },
	},

	// -- Get Variant --
	{
		displayName: 'Variant ID',
		name: 'titleistVariantId',
		type: 'string',
		default: '',
		placeholder: 'T2029S-H12',
		displayOptions: show(['variant']),
		description: 'A variant ID from Get Product, Get Variant or a search row swatch, given alone instead of a Master ID with Options',
		routing: { request: { body: { variant_id: TEXT } } },
	},
	{
		displayName: 'Master ID',
		name: 'titleistVariantMasterId',
		type: 'string',
		default: '',
		placeholder: '005PV1T',
		displayOptions: show(['variant']),
		description: 'Or the master ID of Get Product, sent with Options',
		routing: { request: { body: { master_id: TEXT } } },
	},
	{
		displayName: 'Options (JSON)',
		name: 'titleistVariantOptions',
		type: 'json',
		default: '{}',
		displayOptions: show(['variant']),
		description:
			'With a Master ID, each option attribute of Get Product to one of its values exactly as listed and at most 6, e.g. {"color": "WHT", "playNumber": "12"}',
		routing: { request: { body: { options: JSON_OBJECT } } },
	},

	// -- Get Search Suggestions --
	{
		displayName: 'Query',
		name: 'titleistSuggestionsQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'pro v',
		displayOptions: show(['suggestions']),
		description: 'Words typed into the search box so far, up to 100 characters',
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},

	// -- Get Fitters --
	{
		displayName: 'Location',
		name: 'titleistFittersLocation',
		type: 'string',
		required: true,
		default: '',
		placeholder: '60601',
		displayOptions: show(['fitters']),
		description: "A ZIP or postal code, or a city and state, as the locator's box takes them",
		routing: { request: { body: { location: '={{ String($value).trim() }}' } } },
	},
	{
		displayName: 'Country',
		name: 'titleistFittersCountry',
		type: 'options',
		default: 'us',
		options: [
			{ name: 'Canada', value: 'ca' },
			{ name: 'United Kingdom', value: 'gb' },
			{ name: 'United States', value: 'us' },
		],
		displayOptions: show(['fitters']),
		description: 'The store whose fitter locator is asked, the only three with one',
		routing: { request: { body: { country: '={{ $value === "us" ? undefined : $value }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'titleistFittersOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['fitters']),
		options: [
			{
				displayName: 'Location Types',
				name: 'titleistFittersTypes',
				type: 'multiOptions',
				default: [],
				options: [
					{ name: 'Fitting Center', value: 'fitting_center' },
					{ name: 'Fitting Event', value: 'fitting_event' },
					{ name: 'Fitting Partner', value: 'fitting_partner' },
					{ name: 'Premier Fitting Partner', value: 'premier_fitting_partner' },
					{ name: 'Retail Partner', value: 'retail_partner' },
				],
				description: "The locator's checkboxes, every fitting type without retail partners when none is picked",
				routing: { request: { body: { types: '={{ $value && $value.length ? $value : undefined }}' } } },
			},
			{
				displayName: 'Radius',
				name: 'titleistFittersRadius',
				type: 'number',
				default: 50,
				typeOptions: { minValue: 5, maxValue: 100 },
				description: "One of 5, 10, 25, 50, 75 or 100, the locator's own choices, in miles in the US and the UK and in km in Canada",
				routing: { request: { body: { radius: '={{ $value }}' } } },
			},
			{
				displayName: 'Sort',
				name: 'titleistFittersSort',
				type: 'options',
				default: 'type',
				options: [
					{ name: 'Distance', value: 'distance' },
					{ name: 'Location Type', value: 'type' },
				],
				description: "The locator's own order by location type, or by distance",
				routing: { request: { body: { sort: '={{ $value === "type" ? undefined : $value }}' } } },
			},
		],
	},
];
