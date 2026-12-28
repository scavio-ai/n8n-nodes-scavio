import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[]) => ({
	show: { resource: ['stoneisland'], operation },
});

// Stone Island's online store (stoneisland.com). 6 operations, 1 credit each on every market. credits_used is the truth.
// Every operation usually answers in 1 to 6 s and carries a 120s timeout. Country (us, gb, de, jp, kr, au, ch, se, pl) is
// on search, category, categories and product; store availability takes us, gb, de, jp, kr; both are sent only when not
// us. Get Stores takes any two-letter country code, empty for all. Sorts: relevance, price_asc, price_desc. Get Category
// needs exactly one of Category ID or Category URL; Get Product and Get Store Availability need Product ID or Product
// URL; Get Store Availability also needs Size unless Product ID is a SKU, and latitude with longitude. Filters are a JSON
// object {facets[].id: value or [values]} over seven fixed facet IDs. The backend checks these (refused inputs: 400, not
// charged).
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 120000, body: {} },
});

const TEXT = '={{ String($value).trim() || undefined }}';
const COUNTRY = '={{ $value === "us" ? undefined : $value }}';
const JSON_OBJECT =
	'={{ (() => { const f = typeof $value === "string" ? JSON.parse($value || "{}") : $value; return f && Object.keys(f).length ? f : undefined; })() }}';

const listOptions = (prefix: string): INodeProperties['options'] => [
	{
		displayName: 'Filters (JSON)',
		name: `${prefix}Filters`,
		type: 'json',
		default: '{}',
		description:
			'The site\'s own filters (color, category, style, size, collection, material, fit), each ID to one option value or an array of them as an earlier answer\'s facets list them, e.g. {"style": "Coach Jackets", "size": ["L", "XL"]}. Values are in the storefront\'s language, and one it does not use gives an empty list.',
		routing: { request: { body: { filters: JSON_OBJECT } } },
	},
	{
		displayName: 'Page',
		name: `${prefix}Page`,
		type: 'number',
		default: 1,
		typeOptions: { minValue: 1, maxValue: 100 },
		description: 'Page, 1 to 100, of 25 items each',
		routing: { request: { body: { page: '={{ $value }}' } } },
	},
	{
		displayName: 'Sort',
		name: `${prefix}Sort`,
		type: 'options',
		default: 'relevance',
		options: [
			{ name: 'Price: High to Low', value: 'price_desc' },
			{ name: 'Price: Low to High', value: 'price_asc' },
			{ name: 'Relevance', value: 'relevance' },
		],
		description: "Relevance is the site's own order",
		routing: { request: { body: { sort: '={{ $value === "relevance" ? undefined : $value }}' } } },
	},
];

export const stoneislandOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['stoneisland'] } },
		options: [
			{
				name: 'Get Categories',
				value: 'categories',
				action: 'Get stone island categories',
				description: "The product categories in the shop menu, named in the storefront's language",
				routing: request('/api/v1/stoneisland/categories'),
			},
			{
				name: 'Get Category',
				value: 'category',
				action: 'Get a stone island category',
				description: 'One category by ID or link, 25 items a page',
				routing: request('/api/v1/stoneisland/category'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a stone island product',
				description: 'One product in one color by ID or link',
				routing: request('/api/v1/stoneisland/product'),
			},
			{
				name: 'Get Store Availability',
				value: 'storeAvailability',
				action: 'Get stone island store availability',
				description: 'The Stone Island stores of one country that hold one size of a product',
				routing: request('/api/v1/stoneisland/store-availability'),
			},
			{
				name: 'Get Stores',
				value: 'stores',
				action: 'Get stone island stores',
				description: "The stores in Stone Island's own store locator worldwide",
				routing: request('/api/v1/stoneisland/stores'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search stone island products',
				description: "The results of the site's search box for the words typed or an article number",
				routing: request('/api/v1/stoneisland/search'),
			},
		],
		default: 'search',
	},
];

export const stoneislandFields: INodeProperties[] = [
	// -- Market: search, category, categories, product --
	{
		displayName: 'Country',
		name: 'stoneislandCountry',
		type: 'options',
		default: 'us',
		options: [
			{ name: 'Australia (AUD)', value: 'au' },
			{ name: 'Germany (EUR)', value: 'de' },
			{ name: 'Japan (JPY)', value: 'jp' },
			{ name: 'Poland (PLN)', value: 'pl' },
			{ name: 'South Korea (KRW)', value: 'kr' },
			{ name: 'Sweden (SEK)', value: 'se' },
			{ name: 'Switzerland (CHF)', value: 'ch' },
			{ name: 'United Kingdom (GBP)', value: 'gb' },
			{ name: 'United States (USD)', value: 'us' },
		],
		displayOptions: show(['search', 'category', 'categories', 'product']),
		description: "The Stone Island storefront, which answers in its own currency and must match a link's storefront",
		routing: { request: { body: { country: COUNTRY } } },
	},

	// -- Search Products --
	{
		displayName: 'Query',
		name: 'stoneislandSearchQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'jacket',
		displayOptions: show(['search']),
		description:
			"Words typed into the site's search box, in the storefront's language, or an article number, up to 100 characters",
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'stoneislandSearchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['search']),
		options: listOptions('stoneislandSearch'),
	},

	// -- Get Category --
	{
		displayName: 'Category ID',
		name: 'stoneislandCategoryId',
		type: 'string',
		default: '',
		placeholder: 'main-coats-jackets',
		displayOptions: show(['category']),
		description:
			'A category ID as a category answer or the breadcrumbs of a product give it, the same in every language, given instead of a category URL',
		routing: { request: { body: { category: TEXT } } },
	},
	{
		displayName: 'Category URL',
		name: 'stoneislandCategoryUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.stoneisland.com/en-us/collection/...',
		displayOptions: show(['category']),
		description: 'Or a category link as Get Categories lists it, whose storefront picks the country',
		routing: { request: { body: { url: TEXT } } },
	},
	{
		displayName: 'Additional Options',
		name: 'stoneislandCategoryOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['category']),
		options: listOptions('stoneislandCategory'),
	},

	// -- Get Product --
	{
		displayName: 'Product ID',
		name: 'stoneislandProductId',
		type: 'string',
		default: '',
		placeholder: 'L2S154100027S0F27V0029',
		displayOptions: show(['product']),
		description:
			'A product ID (model and color) as a search row or the end of a product link gives it, given instead of a product URL. A model ID without the color lists the colors only.',
		routing: { request: { body: { product_id: TEXT } } },
	},
	{
		displayName: 'Product URL',
		name: 'stoneislandProductUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.stoneisland.com/en-us/collection/...-L2S154100027S0F27V0029.html',
		displayOptions: show(['product']),
		description: 'Or a product link on an offered storefront, which picks the country',
		routing: { request: { body: { url: TEXT } } },
	},

	// -- Get Store Availability --
	{
		displayName: 'Country',
		name: 'stoneislandStockCountry',
		type: 'options',
		default: 'us',
		options: [
			{ name: 'Germany', value: 'de' },
			{ name: 'Japan', value: 'jp' },
			{ name: 'South Korea', value: 'kr' },
			{ name: 'United Kingdom', value: 'gb' },
			{ name: 'United States', value: 'us' },
		],
		displayOptions: show(['storeAvailability']),
		description: "The country whose stores are checked, which must match a link's storefront",
		routing: { request: { body: { country: COUNTRY } } },
	},
	{
		displayName: 'Product ID or SKU',
		name: 'stoneislandStockProductId',
		type: 'string',
		default: '',
		placeholder: 'L2S154100027S0F27V0029',
		displayOptions: show(['storeAvailability']),
		description:
			'A product ID with its color, sent with Size, or the SKU of a size from Get Product, which already holds the size, given instead of a product URL',
		routing: { request: { body: { product_id: TEXT } } },
	},
	{
		displayName: 'Product URL',
		name: 'stoneislandStockProductUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.stoneisland.com/en-us/collection/...-L2S154100027S0F27V0029.html',
		displayOptions: show(['storeAvailability']),
		description: 'Or a product link on the storefront of one of these countries, sent with Size',
		routing: { request: { body: { url: TEXT } } },
	},
	{
		displayName: 'Size',
		name: 'stoneislandStockSize',
		type: 'string',
		default: '',
		placeholder: 'L',
		displayOptions: show(['storeAvailability']),
		description: 'A size as Get Product lists it, such as L, 3X, 32 or UN (one size), required unless a SKU is given',
		routing: { request: { body: { size: TEXT } } },
	},
	{
		displayName: 'Additional Options',
		name: 'stoneislandStockOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['storeAvailability']),
		options: [
			{
				displayName: 'Latitude',
				name: 'stoneislandStockLatitude',
				type: 'number',
				default: 0,
				typeOptions: { minValue: -90, maxValue: 90, numberPrecision: 6 },
				description:
					"Given with Longitude, adds each store's straight-line distance from this point; the whole country is listed whatever the distance",
				routing: { request: { body: { latitude: '={{ $value }}' } } },
			},
			{
				displayName: 'Longitude',
				name: 'stoneislandStockLongitude',
				type: 'number',
				default: 0,
				typeOptions: { minValue: -180, maxValue: 180, numberPrecision: 6 },
				description: 'Given with Latitude',
				routing: { request: { body: { longitude: '={{ $value }}' } } },
			},
		],
	},

	// -- Get Stores --
	{
		displayName: 'Country Code',
		name: 'stoneislandStoresCountry',
		type: 'string',
		default: '',
		placeholder: 'us',
		displayOptions: show(['stores']),
		description: 'A two-letter country code, such as us, it, jp or kr, or empty for all countries',
		routing: { request: { body: { country: TEXT } } },
	},
	{
		displayName: 'City',
		name: 'stoneislandStoresCity',
		type: 'string',
		default: '',
		placeholder: 'New York',
		displayOptions: show(['stores']),
		description: 'Part of the city or store name, in English, such as Munich',
		routing: { request: { body: { city: TEXT } } },
	},
];
