import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['bathandbodyworks'], operation, ...extra },
});

// Bath & Body Works (bathandbodyworks.com, US, USD; Market Canada reads bathandbodyworks.ca in
// English, CAD), 10 operations, 1 credit each. Get Product, Get Promotions, Get Store
// Availability and Get Reviews Summary take a product ID or link. Market is sent only when it
// is Canada, so a bathandbodyworks.ca link works with the default (a link's site sets the
// market). Get Promotions, Get Store Availability and Get Store usually take 10-40 s, so every
// route carries a 120s timeout.
const request = (url: string, timeout = 120000) => ({
	request: { method: 'POST' as const, url, timeout },
});

// Comma-separated values sent as a list (one value or several, any of them matches).
const splitList = '={{ String($value).split(",").map(s => s.trim()).filter(Boolean) }}';

const ALL_OPS = [
	'categories',
	'category',
	'offers',
	'product',
	'promotions',
	'reviewsSummary',
	'search',
	'store',
	'storeAvailability',
	'stores',
];
const PRODUCT_OPS = ['product', 'promotions', 'reviewsSummary', 'storeAvailability'];

const listingOptions: INodeProperties[] = [
	{
		displayName: 'Fragrance Families',
		name: 'fragrance_family',
		type: 'string',
		default: '',
		placeholder: 'Fruity & Bright, Fresh & Clean',
		description:
			'Only these fragrance families (Warm & Woodsy, Treats & Sweets, Fruity & Bright, Fresh & Clean, Botanicals & Blooms), separated by commas',
		routing: { send: { type: 'body', property: 'fragrance_family', value: splitList } },
	},
	{
		displayName: 'Fragrance Names',
		name: 'fragrance_name',
		type: 'string',
		default: '',
		placeholder: 'Champagne Toast',
		description:
			'Only these fragrances, as the site names them (facets fragrance_name), separated by commas',
		routing: { send: { type: 'body', property: 'fragrance_name', value: splitList } },
	},
	{
		displayName: 'Product Types',
		name: 'product_type',
		type: 'string',
		default: '',
		placeholder: '3-Wick Candle, Body Lotion',
		description:
			'Only these product types, as the site names them (facets product_type), separated by commas',
		routing: { send: { type: 'body', property: 'product_type', value: splitList } },
	},
	{
		displayName: 'Sort',
		name: 'sort',
		type: 'options',
		default: 'relevance',
		options: [
			{ name: 'New Arrivals', value: 'new_arrivals' },
			{ name: 'Price: High to Low', value: 'price_high' },
			{ name: 'Price: Low to High', value: 'price_low' },
			{ name: 'Relevance', value: 'relevance' },
			{ name: 'Top Rated', value: 'top_rated' },
		],
		description: "The site's own sorts. Defaults to Relevance.",
		routing: { request: { body: { sort: '={{ $value }}' } } },
	},
];

export const bathandbodyworksOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['bathandbodyworks'] } },
		options: [
			{
				name: 'Get Categories',
				value: 'categories',
				action: 'Get bath and body works categories',
				description: 'The Bath & Body Works category tree',
				routing: request('/api/v1/bathandbodyworks/categories'),
			},
			{
				name: 'Get Category Products',
				value: 'category',
				action: 'Get bath and body works category products',
				description: 'The products of one category page by path or its link',
				routing: request('/api/v1/bathandbodyworks/category'),
			},
			{
				name: 'Get Offers',
				value: 'offers',
				action: 'Get bath and body works offers',
				description: 'The current offers',
				routing: request('/api/v1/bathandbodyworks/offers'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a bath and body works product',
				description: 'One product in full by ID or link',
				routing: request('/api/v1/bathandbodyworks/product'),
			},
			{
				name: 'Get Promotions',
				value: 'promotions',
				action: 'Get bath and body works product promotions',
				description: 'The promotions attached to one product',
				routing: request('/api/v1/bathandbodyworks/promotions'),
			},
			{
				name: 'Get Reviews Summary',
				value: 'reviewsSummary',
				action: 'Get a bath and body works reviews summary',
				description: "One product's rating, review count and up to 4 newest reviews",
				routing: request('/api/v1/bathandbodyworks/reviews-summary'),
			},
			{
				name: 'Get Store',
				value: 'store',
				action: 'Get a bath and body works store',
				description: "One store's public page by store ID",
				routing: request('/api/v1/bathandbodyworks/store'),
			},
			{
				name: 'Get Store Availability',
				value: 'storeAvailability',
				action: 'Get bath and body works store pickup availability',
				description: 'Whether one store takes a pickup order for one product',
				routing: request('/api/v1/bathandbodyworks/store-availability'),
			},
			{
				name: 'Get Stores',
				value: 'stores',
				action: 'Get bath and body works stores',
				description: "Every store ID in the market's store directory",
				routing: request('/api/v1/bathandbodyworks/stores'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search bath and body works products',
				description: 'Keyword search on Bath & Body Works',
				routing: request('/api/v1/bathandbodyworks/search'),
			},
		],
		default: 'search',
	},
];

export const bathandbodyworksFields: INodeProperties[] = [
	{
		displayName: 'Market',
		name: 'country',
		type: 'options',
		default: 'us',
		options: [
			{ name: 'Canada (bathandbodyworks.ca, English, CAD)', value: 'ca' },
			{ name: 'United States (bathandbodyworks.com, USD)', value: 'us' },
		],
		displayOptions: show(ALL_OPS),
		routing: { request: { body: { country: '={{ $value === "us" ? undefined : $value }}' } } },
		description:
			"Which Bath & Body Works site to read. A product link's site sets the market on its own. Spanish and French pages are not offered (the site serves the same English data there).",
	},

	// -- Search Products --
	{
		displayName: 'Query',
		name: 'query',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'candle',
		displayOptions: show(['search']),
		routing: { request: { body: { query: '={{ $value }}' } } },
		description: 'A keyword: a product, a fragrance or a collection',
	},
	{
		displayName: 'Additional Options',
		name: 'searchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['search']),
		options: listingOptions,
	},

	// -- Get Category Products --
	{
		displayName: 'Category Path',
		name: 'path',
		type: 'string',
		required: true,
		default: '',
		placeholder: '/c/all-candles/3-wick-candles',
		displayOptions: show(['category']),
		routing: { request: { body: { path: '={{ $value }}' } } },
		description:
			'A category path from Get Categories (categories[].path), e.g. /c/all-candles/3-wick-candles, /g/top-offers or /t/black-friday, or its link',
	},
	{
		displayName: 'Additional Options',
		name: 'categoryOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['category']),
		options: listingOptions,
	},

	// -- Product operations --
	{
		displayName: 'Product ID',
		name: 'product_id',
		type: 'string',
		default: '',
		placeholder: '028029548',
		displayOptions: show(PRODUCT_OPS),
		routing: { request: { body: { product_id: '={{ $value || undefined }}' } } },
		description: 'A Bath & Body Works product ID (9 digits, as search results list it). Every size is its own ID. Use this or Product URL.',
	},
	{
		displayName: 'Product URL',
		name: 'url',
		type: 'string',
		default: '',
		placeholder: 'https://www.bathandbodyworks.com/p/champagne-toast-3-wick-candle-028029548',
		displayOptions: show(PRODUCT_OPS),
		routing: { request: { body: { url: '={{ $value || undefined }}' } } },
		description:
			"A bathandbodyworks.com or bathandbodyworks.ca product link (the link's site sets the market). Used when Product ID is not given.",
	},

	// -- Get Store Availability / Get Store --
	{
		displayName: 'Store ID',
		name: 'store_id',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'BBW00010',
		displayOptions: show(['storeAvailability', 'store']),
		routing: { request: { body: { store_id: '={{ $value }}' } } },
		description: 'A Bath & Body Works store ID (BBW + 5 digits), as Get Stores lists it',
	},
];
