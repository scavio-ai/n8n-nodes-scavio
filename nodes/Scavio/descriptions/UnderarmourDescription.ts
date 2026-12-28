import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['underarmour'], operation, ...extra },
});

// Under Armour (www.underarmour.com, the brand's own store). 5 operations, 1 credit each on every market. credits_used
// is the truth. Search Products can take 12 to 75 s, up to about 135 s, so it carries a 180s timeout; Get Product, Get
// Reviews, Get Stores and Get Store answer in 2 to 13 s and carry 60s. Country is offered on Search Products and Get
// Product (us, de) and sent only when it is not the United States; Get Reviews, Get Stores and Get Store are US only.
// Get Product and Get Reviews need exactly one of Product Path or Product URL; Get Store needs exactly one of Store ID
// or Store URL. Filters are a JSON object {facets[].id: value} with ONE value per filter, at most 3 filters, exactly as
// an answer returns them, US store only; the German store takes its own order only. The backend checks these
// (refused inputs: 400, not charged).
const request = (url: string, timeout: number) => ({
	request: { method: 'POST' as const, url, timeout, body: {} },
});
const SLOW_TIMEOUT = 180000;
const FAST_TIMEOUT = 60000;

const TEXT = '={{ String($value).trim() || undefined }}';
const JSON_FILTERS =
	'={{ (() => { const f = typeof $value === "string" ? JSON.parse($value || "{}") : $value; return f && Object.keys(f).length ? f : undefined; })() }}';

export const underarmourOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['underarmour'] } },
		options: [
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get an under armour product',
				description: 'One style by path or link, with every color and every SKU',
				routing: request('/api/v1/underarmour/product', FAST_TIMEOUT),
			},
			{
				name: 'Get Reviews',
				value: 'reviews',
				action: 'Get under armour product reviews',
				description: "The first 10 reviews of a product by path or link, in the site's own order",
				routing: request('/api/v1/underarmour/reviews', FAST_TIMEOUT),
			},
			{
				name: 'Get Store',
				value: 'store',
				action: 'Get an under armour store',
				description: 'One Under Armour store by store ID or link',
				routing: request('/api/v1/underarmour/store', FAST_TIMEOUT),
			},
			{
				name: 'Get Stores',
				value: 'stores',
				action: 'Get under armour stores',
				description: "Under Armour's own store directory",
				routing: request('/api/v1/underarmour/stores', FAST_TIMEOUT),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search under armour products',
				description: "The results of the site's search box for the words typed, 24 items a page",
				routing: request('/api/v1/underarmour/search', SLOW_TIMEOUT),
			},
		],
		default: 'search',
	},
];

export const underarmourFields: INodeProperties[] = [
	// -- Search Products and Get Product --
	{
		displayName: 'Country',
		name: 'underarmourCountry',
		type: 'options',
		default: 'us',
		options: [
			{ name: 'Germany (EUR, German)', value: 'de' },
			{ name: 'United States (USD)', value: 'us' },
		],
		displayOptions: show(['search', 'product']),
		description: "The Under Armour store, which answers in its own currency and language and must match a product URL's store",
		routing: { request: { body: { country: '={{ $value === "us" ? undefined : $value }}' } } },
	},

	// -- Search Products --
	{
		displayName: 'Query',
		name: 'underarmourSearchQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'hoodie',
		displayOptions: show(['search']),
		description: "Words typed into the site's search box, up to 100 characters",
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'underarmourSearchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['search']),
		options: [
			{
				displayName: 'Filters (JSON)',
				name: 'underarmourSearchFilters',
				type: 'json',
				default: '{}',
				description:
					'The site\'s own refinements from an earlier answer\'s facets on the US store, one value per facet ID exactly as returned and at most 3, e.g. {"gender": "Womens", "icons": "Keeps You Warm"}',
				routing: { request: { body: { filters: JSON_FILTERS } } },
			},
			{
				displayName: 'Page',
				name: 'underarmourSearchPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 100 },
				description: 'Page, 1 to 100, of 24 items each',
				routing: { request: { body: { page: '={{ $value }}' } } },
			},
			{
				displayName: 'Sort',
				name: 'underarmourSearchSort',
				type: 'options',
				default: 'now_trending',
				options: [
					{ name: 'Now Trending', value: 'now_trending' },
					{ name: 'Price: Low to High', value: 'price_low_high' },
				],
				description: "Now Trending (the site's own order) by default, or price low to high on the US store",
				routing: { request: { body: { sort: '={{ $value }}' } } },
			},
		],
	},

	// -- Get Product --
	{
		displayName: 'Product Path',
		name: 'underarmourProductPath',
		type: 'string',
		default: '',
		placeholder: '/p/ua_rival_fleece_mens_hoodie/1379861.html',
		displayOptions: show(['product']),
		description: "A product's path as the site links it (a row's product path), given instead of a product URL",
		routing: { request: { body: { path: TEXT } } },
	},
	{
		displayName: 'Product URL',
		name: 'underarmourProductUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.underarmour.de/de-de/p/ua-icon-fleece/6013544.html',
		displayOptions: show(['product']),
		description: 'Or a product link on an offered Under Armour store, whose store picks the market',
		routing: { request: { body: { url: TEXT } } },
	},
	{
		displayName: 'Additional Options',
		name: 'underarmourProductOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['product']),
		options: [
			{
				displayName: 'Color Code',
				name: 'underarmourProductCid',
				type: 'string',
				default: '',
				placeholder: '001',
				description: "One color code from the product's colors, which narrows the variants to that color",
				routing: { request: { body: { color: TEXT } } },
			},
		],
	},

	// -- Get Reviews --
	{
		displayName: 'Product Path',
		name: 'underarmourReviewsPath',
		type: 'string',
		default: '',
		placeholder: '/p/ua_rival_fleece_mens_hoodie/1379861.html',
		displayOptions: show(['reviews']),
		description: "A product's path as the site links it (a row's product path), given instead of a product URL",
		routing: { request: { body: { path: TEXT } } },
	},
	{
		displayName: 'Product URL',
		name: 'underarmourReviewsUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.underarmour.com/en-us/p/ua_rival_fleece_mens_hoodie/1379861.html',
		displayOptions: show(['reviews']),
		description: 'Or a product link on the US store',
		routing: { request: { body: { url: TEXT } } },
	},

	// -- Get Stores --
	{
		displayName: 'Additional Options',
		name: 'underarmourStoresOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['stores']),
		options: [
			{
				displayName: 'Region',
				name: 'underarmourStoresRegion',
				type: 'string',
				default: '',
				placeholder: 'US/TX',
				description: "One region of an earlier directory answer, such as US/TX, CA/ON or AE/*, for that region's stores",
				routing: { request: { body: { region: TEXT } } },
			},
		],
	},

	// -- Get Store --
	{
		displayName: 'Store ID',
		name: 'underarmourStoreId',
		type: 'string',
		default: '',
		placeholder: 'UABH-10300LPPS2',
		displayOptions: show(['store']),
		description: 'A store ID as a Get Stores row gives it, given instead of a store URL',
		routing: { request: { body: { store_id: TEXT } } },
	},
	{
		displayName: 'Store URL',
		name: 'underarmourStoreUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.underarmour.com/en-us/stores/detail/UABH-10300LPPS2/',
		displayOptions: show(['store']),
		description: 'Or a store page link on the US store',
		routing: { request: { body: { url: TEXT } } },
	},
];
