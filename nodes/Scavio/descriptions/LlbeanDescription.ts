import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['llbean'], operation, ...extra },
});

// L.L.Bean (llbean.com, llbean.ca, global.llbean.com), 11 operations, 1 credit each; credits_used is the truth.
// Store stock, stores, reviews, review summary, delivery estimate and categories serve the US storefront only.
// A request can take one retry of up to 90 s per attempt, so every operation carries a 240s timeout.
const request = (url: string, emptyBody = false) => ({
	request: { method: 'POST' as const, url, timeout: 240000, ...(emptyBody ? { body: {} } : {}) },
});

const byName = (a: INodeProperties, b: INodeProperties) =>
	a.displayName.localeCompare(b.displayName);
const sorted = (options: INodeProperties[]) => options.sort(byName);

const scoped = ['search', 'category', 'product', 'deals'];

const sortOption = (name: string): INodeProperties => ({
	displayName: 'Sort',
	name,
	type: 'options',
	default: 'relevance',
	options: [
		{ name: 'Best Selling', value: 'best_selling' },
		{ name: 'Newest', value: 'newest' },
		{ name: 'Price: High to Low', value: 'price_desc' },
		{ name: 'Price: Low to High', value: 'price_asc' },
		{ name: 'Relevance', value: 'relevance' },
		{ name: 'Top Rated', value: 'top_rated' },
	],
	description: "The site's sort menu",
	routing: { request: { body: { sort: '={{ $value === "relevance" ? undefined : $value }}' } } },
});

const pageOption = (name: string): INodeProperties => ({
	displayName: 'Page',
	name,
	type: 'number',
	default: 1,
	typeOptions: { minValue: 1, maxValue: 200 },
	description: 'Results page, 1-based, 48 per page (up to 200). total_pages reports the last one.',
	routing: { request: { body: { page: '={{ $value > 1 ? $value : undefined }}' } } },
});

const filtersOption = (name: string): INodeProperties => ({
	displayName: 'Filters (JSON)',
	name,
	type: 'json',
	default: '{}',
	description:
		'Facet filters, at most 8 keys, each to one value or a list (values of one key are OR-ed), e.g. {"color": "Blue", "sale": true}. Keys: color, size, brand, gender, and on the US storefront also sale, price, discount, width, department, category, material, shoe_size, features, new; or any facets[].key of an answer with values exactly as facets[].values[].value, e.g. {"price": "0 TO 30"} on us, {"color": "Black"} on ca and intl.',
	routing: {
		request: {
			body: {
				filters:
					'={{ (() => { const f = typeof $value === "string" ? JSON.parse($value || "{}") : $value; return f && Object.keys(f).length ? f : undefined; })() }}',
			},
		},
	},
});

const gridOptions = (prefix: string, extra: INodeProperties[] = []): INodeProperties[] =>
	sorted([filtersOption(`${prefix}Filters`), pageOption(`${prefix}Page`), sortOption(`${prefix}Sort`), ...extra]);

export const llbeanOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['llbean'] } },
		options: [
			{
				name: 'Get Categories',
				value: 'categories',
				action: 'Get l l bean categories',
				description: "L.L.Bean's department menu on the US storefront",
				routing: request('/api/v1/llbean/categories', true),
			},
			{
				name: 'Get Category Products',
				value: 'category',
				action: 'Get l l bean category products',
				description: 'One L.L.Bean category by ID on the US, Canadian or international storefront',
				routing: request('/api/v1/llbean/category'),
			},
			{
				name: 'Get Deals',
				value: 'deals',
				action: 'Get l l bean deals',
				description: 'The Sale category of L.L.Bean on the US, Canadian or international storefront',
				routing: request('/api/v1/llbean/deals', true),
			},
			{
				name: 'Get Delivery Estimate',
				value: 'deliveryEstimate',
				action: 'Get an l l bean delivery estimate',
				description: 'The standard delivery date of one L.L.Bean item to a US ZIP code, US storefront',
				routing: request('/api/v1/llbean/delivery-estimate'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get an l l bean product',
				description: 'One L.L.Bean product by ID',
				routing: request('/api/v1/llbean/product'),
			},
			{
				name: 'Get Review Summary',
				value: 'reviewSummary',
				action: 'Get an l l bean review summary',
				description: "L.L.Bean's own summary of the reviews of one L.L.Bean product, US storefront",
				routing: request('/api/v1/llbean/review-summary'),
			},
			{
				name: 'Get Reviews',
				value: 'reviews',
				action: 'Get l l bean reviews',
				description: 'Written reviews of one L.L.Bean product, US storefront, in 4 sorts',
				routing: request('/api/v1/llbean/reviews'),
			},
			{
				name: 'Get Search Suggestions',
				value: 'suggestions',
				action: 'Get l l bean search suggestions',
				description: 'The search-box suggestions of L.L.Bean for a partial query',
				routing: request('/api/v1/llbean/suggestions'),
			},
			{
				name: 'Get Store Stock',
				value: 'storeStock',
				action: 'Get l l bean store stock',
				description: 'Exact store units of one L.L.Bean item, US stores, for up to 20 stores or every store',
				routing: request('/api/v1/llbean/store-stock'),
			},
			{
				name: 'Get Stores',
				value: 'stores',
				action: 'Get l l bean stores',
				description: 'L.L.Bean stores in the US',
				routing: request('/api/v1/llbean/stores'),
			},
			{
				name: 'Search',
				value: 'search',
				action: 'Search l l bean',
				description: 'Search L.L.Bean by keyword',
				routing: request('/api/v1/llbean/search'),
			},
		],
		default: 'search',
	},
];

export const llbeanFields: INodeProperties[] = [
	// -- Market and Country (Search, Get Category Products, Get Product, Get Deals) --
	{
		displayName: 'Market',
		name: 'llbeanMarket',
		type: 'options',
		default: 'us',
		options: [
			{ name: 'Canada (llbean.ca, CAD)', value: 'ca' },
			{ name: 'International (global.llbean.com, Local Currency)', value: 'intl' },
			{ name: 'United States (llbean.com, USD)', value: 'us' },
		],
		displayOptions: show(scoped),
		routing: { request: { body: { market: '={{ $value === "us" ? undefined : $value }}' } } },
		description: 'Which L.L.Bean storefront to read. International needs a Country.',
	},
	{
		displayName: 'Country',
		name: 'llbeanCountry',
		type: 'options',
		default: 'gb',
		options: [
			{ name: 'Australia (AUD)', value: 'au' },
			{ name: 'Brazil (BRL)', value: 'br' },
			{ name: 'China (CNY)', value: 'cn' },
			{ name: 'France (EUR)', value: 'fr' },
			{ name: 'Germany (EUR)', value: 'de' },
			{ name: 'India (INR)', value: 'in' },
			{ name: 'Mexico (MXN)', value: 'mx' },
			{ name: 'Netherlands (EUR)', value: 'nl' },
			{ name: 'Singapore (SGD)', value: 'sg' },
			{ name: 'Sweden (SEK)', value: 'se' },
			{ name: 'Switzerland (CHF)', value: 'ch' },
			{ name: 'United Kingdom (GBP)', value: 'gb' },
		],
		displayOptions: show(scoped, { llbeanMarket: ['intl'] }),
		routing: { request: { body: { country: '={{ $value }}' } } },
		description: "The international storefront's country; prices come in its currency",
	},

	// -- Search --
	{
		displayName: 'Query',
		name: 'llbeanQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'fleece jacket',
		displayOptions: show(['search']),
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
		description: 'Search keywords (1 to 200 characters)',
	},
	{
		displayName: 'Additional Options',
		name: 'llbeanSearchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['search']),
		options: gridOptions('llbeanSearch'),
	},

	// -- Get Category Products --
	{
		displayName: 'Category ID',
		name: 'llbeanCategoryId',
		type: 'string',
		required: true,
		default: '',
		placeholder: '474',
		displayOptions: show(['category']),
		routing: { request: { body: { category_id: '={{ String($value).trim() }}' } } },
		description:
			'A category ID: category_id from Get Categories (US) or the number after /llb/shop/ in a storefront category link (474 is US Footwear; 32 is Sale, see Get Deals)',
	},
	{
		displayName: 'Additional Options',
		name: 'llbeanCategoryOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['category']),
		options: gridOptions('llbeanCategory'),
	},

	// -- Get Deals --
	{
		displayName: 'Additional Options',
		name: 'llbeanDealsOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['deals']),
		options: gridOptions('llbeanDeals', [
			{
				displayName: 'Min Discount',
				name: 'llbeanDealsMinDiscount',
				type: 'options',
				default: 20,
				options: [
					{ name: '20% & Up', value: 20 },
					{ name: '30% & Up', value: 30 },
					{ name: '40% & Up', value: 40 },
					{ name: '50% & Up', value: 50 },
					{ name: '60% & Up', value: 60 },
					{ name: '70% & Up', value: 70 },
				],
				description: "US storefront only: the Sale page's % Off filter",
				routing: { request: { body: { min_discount: '={{ $value }}' } } },
			},
		]),
	},

	// -- Get Categories --
	{
		displayName: 'Category ID',
		name: 'llbeanCategoriesId',
		type: 'string',
		default: '',
		placeholder: '474',
		displayOptions: show(['categories']),
		routing: { request: { body: { category_id: '={{ String($value).trim() || undefined }}' } } },
		description: 'Optional: return this one department or category with its children; empty for the whole menu',
	},

	// -- Get Product --
	{
		displayName: 'Product ID',
		name: 'llbeanProductId',
		type: 'string',
		required: true,
		default: '',
		placeholder: '37037',
		displayOptions: show(['product']),
		routing: { request: { body: { product_id: '={{ String($value).trim() }}' } } },
		description: 'The product ID (product_id from a list; the number after /llb/shop/ in a product link)',
	},

	// -- Get Store Stock --
	{
		displayName: 'Item ID',
		name: 'llbeanStockItemId',
		type: 'string',
		required: true,
		default: '',
		placeholder: '112644',
		displayOptions: show(['storeStock']),
		routing: { request: { body: { item_id: '={{ String($value).trim() }}' } } },
		description: 'An item ID: items[].item_id from Get Product (one fit or size range), not the product ID',
	},
	{
		displayName: 'Stores',
		name: 'llbeanStockScope',
		type: 'options',
		default: 'ids',
		options: [
			{ name: 'Store IDs', value: 'ids' },
			{ name: 'All Stores', value: 'all' },
		],
		displayOptions: show(['storeStock']),
		routing: { request: { body: { all_stores: '={{ $value === "all" ? true : undefined }}' } } },
		description: 'Check up to 20 stores by ID, or every L.L.Bean store',
	},
	{
		displayName: 'Store IDs',
		name: 'llbeanStockStoreIds',
		type: 'string',
		required: true,
		default: '',
		placeholder: '0040, 1350, 2140',
		displayOptions: show(['storeStock'], { llbeanStockScope: ['ids'] }),
		routing: {
			request: {
				body: {
					store_ids:
						'={{ String($value).split(",").map((s) => s.trim()).filter((s) => s.length > 0) }}',
				},
			},
		},
		description: 'Up to 20 store IDs (store_id from Get Stores), comma-separated',
	},
	{
		displayName: 'Product ID',
		name: 'llbeanStockProductId',
		type: 'string',
		default: '',
		placeholder: '37037',
		displayOptions: show(['storeStock']),
		routing: { request: { body: { product_id: '={{ String($value).trim() || undefined }}' } } },
		description: "Optional, the item's product ID: labels each SKU with its color, size and price",
	},

	// -- Get Stores --
	{
		displayName: 'Find By',
		name: 'llbeanStoresBy',
		type: 'options',
		default: 'zip',
		options: [
			{ name: 'All Stores', value: 'all' },
			{ name: 'City and State', value: 'city' },
			{ name: 'Coordinates', value: 'point' },
			{ name: 'Store IDs', value: 'ids' },
			{ name: 'ZIP Code', value: 'zip' },
		],
		displayOptions: show(['stores']),
		routing: { request: { body: { all_stores: '={{ $value === "all" ? true : undefined }}' } } },
		description: 'How to find stores',
	},
	{
		displayName: 'ZIP Code',
		name: 'llbeanStoresZip',
		type: 'string',
		required: true,
		default: '',
		placeholder: '04032',
		displayOptions: show(['stores'], { llbeanStoresBy: ['zip'] }),
		routing: { request: { body: { zip: '={{ String($value).trim() }}' } } },
		description: 'A US ZIP code: stores ordered by distance',
	},
	{
		displayName: 'Latitude',
		name: 'llbeanStoresLatitude',
		type: 'number',
		required: true,
		default: 0,
		typeOptions: { minValue: -90, maxValue: 90, numberPrecision: 6 },
		displayOptions: show(['stores'], { llbeanStoresBy: ['point'] }),
		routing: { request: { body: { latitude: '={{ $value }}' } } },
		description: 'Latitude of the point, e.g. 43.8558',
	},
	{
		displayName: 'Longitude',
		name: 'llbeanStoresLongitude',
		type: 'number',
		required: true,
		default: 0,
		typeOptions: { minValue: -180, maxValue: 180, numberPrecision: 6 },
		displayOptions: show(['stores'], { llbeanStoresBy: ['point'] }),
		routing: { request: { body: { longitude: '={{ $value }}' } } },
		description: 'Longitude of the point, e.g. -70.1028',
	},
	{
		displayName: 'Radius (Miles)',
		name: 'llbeanStoresRadius',
		type: 'number',
		default: 100,
		typeOptions: { minValue: 1, maxValue: 500 },
		displayOptions: show(['stores'], { llbeanStoresBy: ['point'] }),
		routing: { request: { body: { radius: '={{ $value }}' } } },
		description: 'Miles around the point, 1 to 500',
	},
	{
		displayName: 'City',
		name: 'llbeanStoresCity',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'Denver',
		displayOptions: show(['stores'], { llbeanStoresBy: ['city'] }),
		routing: { request: { body: { city: '={{ String($value).trim() }}' } } },
		description: 'A US city',
	},
	{
		displayName: 'State',
		name: 'llbeanStoresState',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'CO',
		displayOptions: show(['stores'], { llbeanStoresBy: ['city'] }),
		routing: { request: { body: { state: '={{ String($value).trim().toUpperCase() }}' } } },
		description: 'The 2-letter state code',
	},
	{
		displayName: 'Store IDs',
		name: 'llbeanStoresIds',
		type: 'string',
		required: true,
		default: '',
		placeholder: '0040, 0080',
		displayOptions: show(['stores'], { llbeanStoresBy: ['ids'] }),
		routing: {
			request: {
				body: {
					store_ids:
						'={{ String($value).split(",").map((s) => s.trim()).filter((s) => s.length > 0) }}',
				},
			},
		},
		description: 'Up to 20 store IDs, comma-separated',
	},
	{
		displayName: 'Limit',
		name: 'llbeanStoresLimit',
		type: 'number',
		default: 10,
		typeOptions: { minValue: 1, maxValue: 75 },
		displayOptions: show(['stores']),
		routing: { request: { body: { limit: '={{ $value === 10 ? undefined : $value }}' } } },
		description: 'Max number of results to return',
	},

	// -- Get Reviews --
	{
		displayName: 'Product ID',
		name: 'llbeanReviewsProductId',
		type: 'string',
		required: true,
		default: '',
		placeholder: '120785',
		displayOptions: show(['reviews']),
		routing: { request: { body: { product_id: '={{ String($value).trim() }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'llbeanReviewsOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['reviews']),
		options: sorted([
			{
				displayName: 'Sort',
				name: 'llbeanReviewsSort',
				type: 'options',
				default: 'newest',
				options: [
					{ name: 'Most Helpful', value: 'helpful' },
					{ name: 'Newest', value: 'newest' },
					{ name: 'Rating: High to Low', value: 'rating_desc' },
					{ name: 'Rating: Low to High', value: 'rating_asc' },
				],
				routing: { request: { body: { sort: '={{ $value === "newest" ? undefined : $value }}' } } },
			},
			{
				displayName: 'Page',
				name: 'llbeanReviewsPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 500 },
				description: 'Page, 1-based',
				routing: { request: { body: { page: '={{ $value > 1 ? $value : undefined }}' } } },
			},
			{
				displayName: 'Limit',
				name: 'llbeanReviewsLimit',
				type: 'number',
				default: 20,
				typeOptions: { minValue: 1, maxValue: 100 },
				description: 'Max number of results to return',
				routing: { request: { body: { limit: '={{ $value === 20 ? undefined : $value }}' } } },
			},
			{
				displayName: 'Filters (JSON)',
				name: 'llbeanReviewsFilters',
				type: 'json',
				default: '{}',
				description: 'Optional review filters: rating (1 to 5), height and weight (a band from stats.context, e.g. "5ft10in", "170180Lbs"), text (words in the review), e.g. {"rating": 5, "text": "warm"}.',
				routing: {
					request: {
						body: {
							filters:
								'={{ (() => { const f = typeof $value === "string" ? JSON.parse($value || "{}") : $value; return f && Object.keys(f).length ? f : undefined; })() }}',
						},
					},
				},
			},
		]),
	},

	// -- Get Review Summary --
	{
		displayName: 'Product ID',
		name: 'llbeanSummaryProductId',
		type: 'string',
		required: true,
		default: '',
		placeholder: '37037',
		displayOptions: show(['reviewSummary']),
		routing: { request: { body: { product_id: '={{ String($value).trim() }}' } } },
	},

	// -- Get Delivery Estimate --
	{
		displayName: 'Item ID',
		name: 'llbeanDeliveryItemId',
		type: 'string',
		required: true,
		default: '',
		placeholder: '112644',
		displayOptions: show(['deliveryEstimate']),
		routing: { request: { body: { item_id: '={{ String($value).trim() }}' } } },
		description: 'An item ID (items[].item_id from Get Product)',
	},
	{
		displayName: 'ZIP Code',
		name: 'llbeanDeliveryZip',
		type: 'string',
		required: true,
		default: '',
		placeholder: '10001',
		displayOptions: show(['deliveryEstimate']),
		routing: { request: { body: { zip: '={{ String($value).trim() }}' } } },
		description: 'A US ZIP code',
	},

	// -- Get Search Suggestions --
	{
		displayName: 'Query',
		name: 'llbeanSuggestionsQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'fle',
		displayOptions: show(['suggestions']),
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
		description: 'What the shopper has typed so far (1 to 100 characters)',
	},
	{
		displayName: 'Market',
		name: 'llbeanSuggestionsMarket',
		type: 'options',
		default: 'us',
		options: [
			{ name: 'Canada (llbean.ca)', value: 'ca' },
			{ name: 'United States (llbean.com)', value: 'us' },
		],
		displayOptions: show(['suggestions']),
		routing: { request: { body: { market: '={{ $value === "us" ? undefined : $value }}' } } },
		description: 'Which storefront to ask',
	},
];
