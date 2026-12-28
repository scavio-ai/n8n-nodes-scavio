import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['bestBuy'], operation, ...extra },
});

// Best Buy (bestbuy.com, US) is the default, 9 operations. US credits: Search Products,
// Get Product, Get Reviews and Get Prices 2; Get Category Products 2 for an abcat ID, 3 for
// a pcmcat page; Get Deal of the Day 3; Find Stores and Get Search Suggestions 1; Get
// Availability 2 flat. Country "Canada" reads Best Buy Canada (bestbuy.ca) on all nine, 1
// credit per call; Get Questions is Best Buy Canada only and sends no country (the API
// defaults it to "ca"). The Country field only sends a value for Canada, so a US workflow
// posts exactly the body it did before Best Buy Canada existed. Every route carries a 120s
// timeout (Get Availability typically takes 5-20 s).
const request = (url: string, timeout = 120000) => ({
	request: { method: 'POST' as const, url, timeout },
});

const splitList = '={{ String($value).split(",").map(s => s.trim()).filter(Boolean) }}';

// Listing options shared by Search Products and Get Category Products.
const listingOptions = (
	sorts: Array<{ name: string; value: string }>,
	sortDefault: string,
	sortDescription: string,
) => [
	{
		displayName: 'Brand',
		name: 'brand',
		type: 'string' as const,
		default: '',
		placeholder: 'Samsung',
		description: 'Only this brand, as spelled in the Brand filter (a brand_facet value)',
		routing: { request: { body: { filters: { brand: '={{ $value || undefined }}' } } } },
	},
	{
		displayName: 'Clearance Only',
		name: 'clearance',
		type: 'boolean' as const,
		default: false,
		description: 'Whether to return only clearance products',
		routing: { request: { body: { filters: { clearance: '={{ $value || undefined }}' } } } },
	},
	{
		displayName: 'Include Sponsored',
		name: 'include_sponsored',
		type: 'boolean' as const,
		default: false,
		description:
			'Whether to include the sponsored tiles Best Buy mixes into the grid (flagged sponsored: true with position null)',
		routing: { request: { body: { include_sponsored: '={{ $value }}' } } },
	},
	{
		displayName: 'Max Price',
		name: 'max_price',
		type: 'number' as const,
		default: 0,
		typeOptions: { minValue: 0 },
		description: 'Highest price in dollars. Set Min Price too: both bounds are required.',
		routing: { request: { body: { filters: { max_price: '={{ $value }}' } } } },
	},
	{
		displayName: 'Min Price',
		name: 'min_price',
		type: 'number' as const,
		default: 0,
		typeOptions: { minValue: 0 },
		description: 'Lowest price in dollars. Set Max Price too: both bounds are required.',
		routing: { request: { body: { filters: { min_price: '={{ $value }}' } } } },
	},
	{
		displayName: 'On Sale Only',
		name: 'on_sale',
		type: 'boolean' as const,
		default: false,
		description: 'Whether to return only products on sale',
		routing: { request: { body: { filters: { on_sale: '={{ $value || undefined }}' } } } },
	},
	{
		displayName: 'Open Box Only',
		name: 'open_box',
		type: 'boolean' as const,
		default: false,
		description: 'Whether to return only products with an open-box offer',
		routing: { request: { body: { filters: { open_box: '={{ $value || undefined }}' } } } },
	},
	{
		displayName: 'Page',
		name: 'page',
		type: 'number' as const,
		default: 1,
		typeOptions: { minValue: 1, maxValue: 100 },
		description: 'Results page, 1-based, up to 100. Defaults to 1. 18 products per page.',
		routing: { request: { body: { page: '={{ $value }}' } } },
	},
	{
		displayName: 'Sort',
		name: 'sort',
		type: 'options' as const,
		default: sortDefault,
		options: sorts,
		description: sortDescription,
		routing: { request: { body: { sort: '={{ $value }}' } } },
	},
];

const CATEGORY_SORTS = [
	{ name: 'Best Discount', value: 'best_discount' },
	{ name: 'Best Selling', value: 'best_selling' },
	{ name: 'Customer Rating', value: 'rating' },
	{ name: 'Newest', value: 'newest' },
	{ name: 'Price: High to Low', value: 'price_high' },
	{ name: 'Price: Low to High', value: 'price_low' },
];

const SEARCH_SORTS = [
	{ name: 'Best Discount', value: 'best_discount' },
	{ name: 'Best Match', value: 'best_match' },
	{ name: 'Best Selling', value: 'best_selling' },
	{ name: 'Customer Rating', value: 'rating' },
	{ name: 'Newest', value: 'newest' },
	{ name: 'Price: High to Low', value: 'price_high' },
	{ name: 'Price: Low to High', value: 'price_low' },
];

const CA = (ops: string[]) => show(ops, { country: ['ca'] });
const US = (ops: string[]) => show(ops, { country: ['us'] });

const languageOption: INodeProperties = {
	displayName: 'Language',
	name: 'language',
	type: 'options',
	default: 'en',
	options: [
		{ name: 'English', value: 'en' },
		{ name: 'French', value: 'fr' },
	],
	description: 'Best Buy Canada language. SKUs and CAD prices are the same; names, specs and links are in that language.',
	routing: { request: { body: { language: '={{ $value }}' } } },
};

const provinceOption: INodeProperties = {
	displayName: 'Province',
	name: 'province',
	type: 'options',
	default: 'ON',
	options: [
		{ name: 'Alberta', value: 'AB' },
		{ name: 'British Columbia', value: 'BC' },
		{ name: 'Manitoba', value: 'MB' },
		{ name: 'New Brunswick', value: 'NB' },
		{ name: 'Newfoundland and Labrador', value: 'NL' },
		{ name: 'Northwest Territories', value: 'NT' },
		{ name: 'Nova Scotia', value: 'NS' },
		{ name: 'Nunavut', value: 'NU' },
		{ name: 'Ontario', value: 'ON' },
		{ name: 'Prince Edward Island', value: 'PE' },
		{ name: 'Quebec', value: 'QC' },
		{ name: 'Saskatchewan', value: 'SK' },
		{ name: 'Yukon', value: 'YT' },
	],
	description:
		'Province or territory for the environmental handling fee (ehf). Prices are national and do not change by province.',
	routing: { request: { body: { province: '={{ $value }}' } } },
};

const CA_SORTS = [
	{ name: 'Best Match', value: 'best_match' },
	{ name: 'Customer Rating', value: 'rating' },
	{ name: 'Price: High to Low', value: 'price_high' },
	{ name: 'Price: Low to High', value: 'price_low' },
];

/** Best Buy Canada listing options shared by Search Products, Get Category Products and Get Deals (Canada). */
function caListingOptions(): INodeProperties[] {
	const us = listingOptions(CA_SORTS, 'best_match', 'Best match (default), price, or customer rating').filter(
		(o) => o.name !== 'page',
	);
	return [
		...us,
		{
			displayName: 'Facet Filters (JSON)',
			name: 'facets',
			type: 'json' as const,
			default: '',
			placeholder: '[{ "facet": "brandName", "value": "SAMSUNG" }]',
			description: "Up to 10 of the site's filters as an earlier response's facets give them: a list of { facet, value }",
			routing: {
				request: {
					body: {
						filters: {
							facets: '={{ $value ? (typeof $value === "string" ? JSON.parse($value) : $value) : undefined }}',
						},
					},
				},
			},
		},
		{
			displayName: 'In Stock Online Only',
			name: 'in_stock_online',
			type: 'boolean' as const,
			default: false,
			description: 'Whether to return only products in stock online',
			routing: { request: { body: { filters: { in_stock_online: '={{ $value || undefined }}' } } } },
		},
		languageOption,
		{
			displayName: 'Minimum Rating',
			name: 'rating',
			type: 'options' as const,
			default: 4,
			options: [
				{ name: '3 Stars & Up', value: 3 },
				{ name: '4 Stars & Up', value: 4 },
				{ name: '5 Stars', value: 5 },
			],
			description: 'Only products rated this many stars and up',
			routing: { request: { body: { filters: { rating: '={{ $value }}' } } } },
		},
		{
			displayName: 'Page',
			name: 'page',
			type: 'number' as const,
			default: 1,
			typeOptions: { minValue: 1, maxValue: 2000 },
			description: 'Results page, 1-based. Best Buy Canada serves the first 2,000 results of a query.',
			routing: { request: { body: { page: '={{ $value }}' } } },
		},
		{
			displayName: 'Page Size',
			name: 'page_size',
			type: 'number' as const,
			default: 24,
			typeOptions: { minValue: 1, maxValue: 100 },
			description: 'Products per page, 1-100',
			routing: { request: { body: { page_size: '={{ $value }}' } } },
		},
		provinceOption,
		{
			displayName: 'Seller',
			name: 'seller',
			type: 'string' as const,
			default: '',
			description: 'Only this marketplace seller, as its Sellers facet value',
			routing: { request: { body: { filters: { seller: '={{ $value || undefined }}' } } } },
		},
		{
			displayName: 'Sold By',
			name: 'sold_by',
			type: 'options' as const,
			default: 'best_buy',
			options: [
				{ name: 'Best Buy', value: 'best_buy' },
				{ name: 'Marketplace Sellers', value: 'marketplace' },
			],
			description: 'Only products sold by Best Buy, or only by marketplace sellers',
			routing: { request: { body: { filters: { sold_by: '={{ $value }}' } } } },
		},
	].sort((a, b) => a.displayName.localeCompare(b.displayName));
}

const canada = (name: string, ops: string[], options: INodeProperties[]): INodeProperties => ({
	displayName: 'Canada Options',
	name,
	type: 'collection',
	placeholder: 'Add Option',
	default: {},
	displayOptions: CA(ops),
	options,
});

export const bestBuyOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['bestBuy'] } },
		options: [
			{
				name: 'Find Stores',
				value: 'stores',
				action: 'Find best buy stores',
				description:
					'Best Buy stores near a US ZIP code, nearest first',
				routing: request('/api/v1/bestbuy/stores'),
			},
			{
				name: 'Get Availability',
				value: 'availability',
				action: 'Get best buy store pickup availability',
				description:
					'Store pickup availability of one bestbuy.com SKU at up to 8 stores',
				routing: request('/api/v1/bestbuy/availability'),
			},
			{
				name: 'Get Category Products',
				value: 'category',
				action: 'Get best buy category products',
				description:
					'Browse a bestbuy.com category or deals page by category ID or URL',
				routing: request('/api/v1/bestbuy/category'),
			},
			{
				name: 'Get Deal of the Day',
				value: 'deals',
				action: 'Get the best buy deal of the day',
				description:
					"Today's Best Buy Deal of the Day and the more-deals row under it, with live prices",
				routing: {
					request: { method: 'POST', url: '/api/v1/bestbuy/deals', timeout: 120000, body: {} },
				},
			},
			{
				name: 'Get Prices',
				value: 'prices',
				action: 'Get best buy prices for up to 15 skus',
				description:
					'Current bestbuy.com prices for up to 15 SKUs',
				routing: request('/api/v1/bestbuy/prices'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a best buy product',
				description:
					'One bestbuy.com product by SKU or URL',
				routing: request('/api/v1/bestbuy/product'),
			},
			{
				name: 'Get Reviews',
				value: 'reviews',
				action: 'Get best buy product reviews',
				description:
					'Customer reviews of one bestbuy.com product by SKU or URL',
				routing: request('/api/v1/bestbuy/reviews'),
			},
			{
				name: 'Get Questions',
				value: 'questions',
				action: 'Get best buy canada product questions',
				description:
					'Customer questions and answers on one Best Buy product (Canada only)',
				routing: request('/api/v1/bestbuy/questions'),
			},
			{
				name: 'Get Search Suggestions',
				value: 'suggestions',
				action: 'Get best buy search suggestions',
				description:
					'The bestbuy.com search-box autocomplete for a partial query',
				routing: request('/api/v1/bestbuy/suggestions'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search best buy products',
				description:
					'Search bestbuy.com by keyword',
				routing: request('/api/v1/bestbuy/search'),
			},
		],
		default: 'search',
	},
];

export const bestBuyFields: INodeProperties[] = [
	// -- Country (all operations but Get Questions) --
	{
		displayName: 'Country',
		name: 'country',
		type: 'options',
		default: 'us',
		options: [
			{ name: 'Canada', value: 'ca' },
			{ name: 'United States', value: 'us' },
		],
		displayOptions: show([
			'search',
			'product',
			'reviews',
			'category',
			'deals',
			'stores',
			'availability',
			'suggestions',
			'prices',
		]),
		description:
			"Best Buy (bestbuy.com) or Best Buy Canada (bestbuy.ca, prices in CAD, 1 credit per call)",
		routing: { request: { body: { country: '={{ $value === "ca" ? "ca" : undefined }}' } } },
	},

	// -- Search Products --
	{
		displayName: 'Query',
		name: 'query',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'tv',
		displayOptions: show(['search']),
		routing: { request: { body: { query: '={{ $value }}' } } },
		description: 'Search keywords',
	},
	{
		displayName: 'Additional Options',
		name: 'searchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: US(['search']),
		options: listingOptions(
			SEARCH_SORTS,
			'best_match',
			'Best match (default), best selling, best discount, price, customer rating or newest',
		),
	},
	canada('canadaOptions', ['search'], caListingOptions()),

	// -- Get Category Products --
	{
		displayName: 'Category ID',
		name: 'category_id',
		type: 'string',
		default: '',
		placeholder: 'abcat0101001',
		displayOptions: show(['category']),
		routing: { request: { body: { category_id: '={{ $value || undefined }}' } } },
		description:
			'Best Buy category ID: abcat... (catalogue categories, e.g. abcat0101001 All Flat-Screen TVs) or pcmcat... (merchandised pages, e.g. pcmcat1674241939957 All Electronics on Sale). A search result lists category IDs under category_facet. For Best Buy Canada a numeric ID (e.g. 21344 Televisions), a slug ID or departments. Use this or Category URL.',
	},
	{
		displayName: 'Category URL',
		name: 'url',
		type: 'string',
		default: '',
		placeholder: 'https://www.bestbuy.com/site/tvs/all-flat-screen-tvs/abcat0101001.c',
		displayOptions: show(['category']),
		routing: { request: { body: { url: '={{ $value || undefined }}' } } },
		description:
			'A bestbuy.com category page URL (filters in the URL are kept; its sort is not, use Sort), or a bestbuy.ca category link for Canada. Used when Category ID is not given.',
	},
	{
		displayName: 'Additional Options',
		name: 'categoryOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: US(['category']),
		options: listingOptions(
			CATEGORY_SORTS,
			'best_selling',
			'Best selling (the default on most pages), best discount, price, customer rating or newest',
		),
	},
	canada('canadaOptions', ['category'], caListingOptions()),

	// -- Get Deal of the Day (Canada: deal collections) --
	{
		displayName: 'Collection',
		name: 'collection',
		type: 'options',
		default: 'top_deals',
		options: [
			{ name: 'Black Friday', value: 'black_friday' },
			{ name: 'Clearance', value: 'clearance' },
			{ name: 'Open Box', value: 'open_box' },
			{ name: 'Refurbished', value: 'refurbished' },
			{ name: 'Top Deals', value: 'top_deals' },
		],
		displayOptions: CA(['deals']),
		routing: { request: { body: { collection: '={{ $value }}' } } },
		description: 'The Best Buy Canada deal collection to list',
	},
	canada('canadaOptions', ['deals'], caListingOptions()),

	// -- Get Product / Get Reviews / Get Availability --
	{
		displayName: 'SKU',
		name: 'sku',
		type: 'string',
		default: '',
		placeholder: '6607832',
		displayOptions: show(['product', 'reviews', 'availability', 'questions']),
		routing: { request: { body: { sku: '={{ $value || undefined }}' } } },
		description:
			"Best Buy SKU, the sku of a search result; for Best Buy Canada its own 8-digit SKU (e.g. 19791103). Use this or Product URL.",
	},
	{
		displayName: 'Product URL',
		name: 'url',
		type: 'string',
		default: '',
		placeholder:
			'https://www.bestbuy.com/site/insignia-55-class-f50-series-led-4k-uhd-smart-fire-tv/6607832.p?skuId=6607832',
		displayOptions: show(['product', 'reviews', 'availability', 'questions']),
		routing: { request: { body: { url: '={{ $value || undefined }}' } } },
		description:
			'A bestbuy.com (or, for Canada, bestbuy.ca) product URL that names a SKU. Used when SKU is not given.',
	},
	canada('canadaOptions', ['product'], [languageOption, provinceOption]),

	// -- Get Reviews --
	{
		displayName: 'Additional Options',
		name: 'reviewsOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: US(['reviews']),
		options: [
			{
				displayName: 'Page',
				name: 'page',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 500 },
				description: 'Reviews page, 1-based, 20 reviews per page, up to 500. Defaults to 1.',
				routing: { request: { body: { page: '={{ $value }}' } } },
			},
			{
				displayName: 'Sort',
				name: 'sort',
				type: 'options',
				default: 'most_relevant',
				options: [
					{ name: 'Highest Rated', value: 'highest_rated' },
					{ name: 'Lowest Rated', value: 'lowest_rated' },
					{ name: 'Most Helpful', value: 'most_helpful' },
					{ name: 'Most Relevant', value: 'most_relevant' },
					{ name: 'Newest', value: 'newest' },
					{ name: 'Oldest', value: 'oldest' },
				],
				description:
					'Most relevant (default), most helpful, newest, oldest, highest or lowest rated',
				routing: { request: { body: { sort: '={{ $value }}' } } },
			},
			{
				displayName: 'Star Rating',
				name: 'rating',
				type: 'options',
				default: 5,
				options: [
					{ name: '1 Star', value: 1 },
					{ name: '2 Stars', value: 2 },
					{ name: '3 Stars', value: 3 },
					{ name: '4 Stars', value: 4 },
					{ name: '5 Stars', value: 5 },
				],
				description: 'Only reviews with this many stars',
				routing: { request: { body: { rating: '={{ $value }}' } } },
			},
		],
	},

	canada('canadaOptions', ['reviews'], [
		{
			...languageOption,
			description: 'Review language: French returns French-language reviews only',
		},
		{
			displayName: 'Page',
			name: 'page',
			type: 'number',
			default: 1,
			typeOptions: { minValue: 1 },
			description: 'Reviews page, 1-based',
			routing: { request: { body: { page: '={{ $value }}' } } },
		},
		{
			displayName: 'Page Size',
			name: 'page_size',
			type: 'number',
			default: 20,
			typeOptions: { minValue: 1, maxValue: 100 },
			description: 'Reviews per page, 1-100',
			routing: { request: { body: { page_size: '={{ $value }}' } } },
		},
		{
			displayName: 'Sort',
			name: 'sort',
			type: 'options',
			default: 'most_relevant',
			options: [
					{ name: 'Highest Rated', value: 'highest_rated' },
					{ name: 'Lowest Rated', value: 'lowest_rated' },
					{ name: 'Most Helpful', value: 'most_helpful' },
					{ name: 'Most Relevant', value: 'most_relevant' },
					{ name: 'Newest', value: 'newest' },
					{ name: 'Oldest', value: 'oldest' },
				],
			description: 'Most relevant (default), most helpful, newest, oldest, highest or lowest rated',
			routing: { request: { body: { sort: '={{ $value }}' } } },
		},
		{
			displayName: 'Star Rating',
			name: 'rating',
			type: 'options',
			default: 5,
			options: [
				{ name: '1 Star', value: 1 },
				{ name: '2 Stars', value: 2 },
				{ name: '3 Stars', value: 3 },
				{ name: '4 Stars', value: 4 },
				{ name: '5 Stars', value: 5 },
			],
			description: 'Only reviews with this many stars',
			routing: { request: { body: { rating: '={{ $value }}' } } },
		},
		{
			displayName: 'Verified Purchases Only',
			name: 'verified_only',
			type: 'boolean',
			default: false,
			description: 'Whether to return only verified purchases',
			routing: { request: { body: { verified_only: '={{ $value || undefined }}' } } },
		},
		{
			displayName: 'With Photos Only',
			name: 'with_photos',
			type: 'boolean',
			default: false,
			description: 'Whether to return only reviews with photos',
			routing: { request: { body: { with_photos: '={{ $value || undefined }}' } } },
		},
	]),

	// -- Get Questions (Best Buy Canada only) --
	{
		displayName: 'Additional Options',
		name: 'questionsOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['questions']),
		options: [
			languageOption,
			{
				displayName: 'Page',
				name: 'page',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1 },
				description: 'Questions page, 1-based',
				routing: { request: { body: { page: '={{ $value }}' } } },
			},
			{
				displayName: 'Page Size',
				name: 'page_size',
				type: 'number',
				default: 10,
				typeOptions: { minValue: 1, maxValue: 50 },
				description: 'Questions per page, 1-50',
				routing: { request: { body: { page_size: '={{ $value }}' } } },
			},
			{
				displayName: 'Sort',
				name: 'sort',
				type: 'options',
				default: 'most_answered',
				options: [
					{ name: 'Most Answered', value: 'most_answered' },
					{ name: 'Newest', value: 'newest' },
				],
				description: 'Most answered (default) or newest',
				routing: { request: { body: { sort: '={{ $value }}' } } },
			},
		],
	},

	// -- Get Availability --
	{
		displayName: 'Check Stores By',
		name: 'locateBy',
		type: 'options',
		default: 'zip',
		options: [
			{ name: 'Store IDs', value: 'storeIds' },
			{ name: 'ZIP Code (Nearest Stores)', value: 'zip' },
		],
		displayOptions: US(['availability']),
		description: 'Check the stores nearest a ZIP code, or the store IDs you choose',
	},
	{
		displayName: 'Check Stores By',
		name: 'locateByCa',
		type: 'options',
		default: 'postalCode',
		options: [
			{ name: 'Postal Code (Nearest Stores)', value: 'postalCode' },
			{ name: 'Store IDs', value: 'storeIds' },
		],
		displayOptions: CA(['availability']),
		description: 'Check the Best Buy Canada stores nearest a postal code, or the store IDs you choose',
	},
	{
		displayName: 'Postal Code',
		name: 'postal_code',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'H3B 4W8',
		displayOptions: show(['availability'], { country: ['ca'], locateByCa: ['postalCode'] }),
		routing: { request: { body: { postal_code: '={{ $value }}' } } },
		description: 'Check the Best Buy Canada stores nearest this postal code',
	},
	{
		displayName: 'Store IDs',
		name: 'store_ids',
		type: 'string',
		required: true,
		default: '',
		placeholder: '651, 705',
		displayOptions: show(['availability'], { country: ['ca'], locateByCa: ['storeIds'] }),
		routing: { send: { type: 'body', property: 'store_ids', value: splitList } },
		description: 'Up to 50 Best Buy Canada store numbers from Find Stores (store_id), separated by commas',
	},
	canada('canadaOptions', ['availability'], [
		languageOption,
		{
			displayName: 'Max Stores',
			name: 'max_stores',
			type: 'number',
			default: 10,
			typeOptions: { minValue: 1, maxValue: 50 },
			description: 'With a postal code: how many of the nearest stores to check, 1-50',
			routing: { request: { body: { max_stores: '={{ $value }}' } } },
		},
		{
			displayName: 'SKUs',
			name: 'skus',
			type: 'string',
			default: '',
			placeholder: '19791103, 19296507',
			description: 'Up to 20 Best Buy Canada SKUs in one call, separated by commas, instead of SKU',
			routing: {
				send: {
					type: 'body',
					property: 'skus',
					value: '={{ $value ? String($value).split(",").map(s => s.trim()).filter(Boolean) : undefined }}',
				},
			},
		},
	]),
	{
		displayName: 'ZIP Code',
		name: 'zip',
		type: 'string',
		required: true,
		default: '',
		placeholder: '94103',
		displayOptions: show(['availability'], { country: ['us'], locateBy: ['zip'] }),
		routing: { request: { body: { zip: '={{ $value }}' } } },
		description: 'Check the stores nearest this US ZIP code',
	},
	{
		displayName: 'Store IDs',
		name: 'store_ids',
		type: 'string',
		required: true,
		default: '',
		placeholder: '187, 873',
		displayOptions: show(['availability'], { country: ['us'], locateBy: ['storeIds'] }),
		routing: { send: { type: 'body', property: 'store_ids', value: splitList } },
		description: 'Up to 8 Best Buy store numbers from Find Stores (store_id), separated by commas',
	},
	{
		displayName: 'Additional Options',
		name: 'availabilityOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['availability'], { country: ['us'], locateBy: ['zip'] }),
		options: [
			{
				displayName: 'Max Stores',
				name: 'max_stores',
				type: 'number',
				default: 5,
				typeOptions: { minValue: 1, maxValue: 8 },
				description: 'How many of the nearest stores to check, 1-8. Defaults to 5.',
				routing: { request: { body: { max_stores: '={{ $value }}' } } },
			},
		],
	},

	// -- Find Stores --
	{
		displayName: 'ZIP Code',
		name: 'zip',
		type: 'string',
		required: true,
		default: '',
		placeholder: '94103',
		displayOptions: US(['stores']),
		routing: { request: { body: { zip: '={{ $value }}' } } },
		description: 'US ZIP code to search around',
	},
	{
		displayName: 'Find Stores By',
		name: 'storesBy',
		type: 'options',
		default: 'postalCode',
		options: [
			{ name: 'City', value: 'city' },
			{ name: 'Latitude and Longitude', value: 'coordinates' },
			{ name: 'Postal Code', value: 'postalCode' },
		],
		displayOptions: CA(['stores']),
		description: 'Find Best Buy Canada stores near a postal code, in a city, or near a point',
	},
	{
		displayName: 'Postal Code',
		name: 'postal_code',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'M5V 3L9',
		displayOptions: show(['stores'], { country: ['ca'], storesBy: ['postalCode'] }),
		routing: { request: { body: { postal_code: '={{ $value }}' } } },
		description: 'A Canadian postal code to search around',
	},
	{
		displayName: 'City',
		name: 'city',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'Winnipeg',
		displayOptions: show(['stores'], { country: ['ca'], storesBy: ['city'] }),
		routing: { request: { body: { city: '={{ $value }}' } } },
		description: 'A Canadian city',
	},
	{
		displayName: 'Latitude',
		name: 'latitude',
		type: 'number',
		required: true,
		default: 0,
		typeOptions: { numberPrecision: 6 },
		displayOptions: show(['stores'], { country: ['ca'], storesBy: ['coordinates'] }),
		routing: { request: { body: { latitude: '={{ $value }}' } } },
		description: 'Latitude of the point to search around',
	},
	{
		displayName: 'Longitude',
		name: 'longitude',
		type: 'number',
		required: true,
		default: 0,
		typeOptions: { numberPrecision: 6 },
		displayOptions: show(['stores'], { country: ['ca'], storesBy: ['coordinates'] }),
		routing: { request: { body: { longitude: '={{ $value }}' } } },
		description: 'Longitude of the point to search around',
	},
	canada('canadaOptions', ['stores'], [
		languageOption,
		{
			displayName: 'Max Stores',
			name: 'maxStores',
			type: 'number',
			default: 20,
			typeOptions: { minValue: 1, maxValue: 100 },
			description: 'Stores to return, nearest first, 1-100',
			routing: { request: { body: { limit: '={{ $value }}' } } },
		},
		{
			displayName: 'Radius (Km)',
			name: 'radius_km',
			type: 'number',
			default: 25,
			typeOptions: { minValue: 1, maxValue: 100 },
			description: 'Search radius around a postal code, 1-100 km',
			routing: { request: { body: { radius_km: '={{ $value }}' } } },
		},
	]),

	// -- Get Search Suggestions --
	{
		displayName: 'Query',
		name: 'query',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'ps5 con',
		displayOptions: show(['suggestions']),
		routing: { request: { body: { query: '={{ $value }}' } } },
		description: 'What the shopper has typed so far',
	},
	canada('canadaOptions', ['suggestions'], [languageOption]),

	// -- Get Prices --
	{
		displayName: 'SKUs',
		name: 'skus',
		type: 'string',
		required: true,
		default: '',
		placeholder: '6607832, 6673112, 6679316',
		displayOptions: show(['prices']),
		routing: { send: { type: 'body', property: 'skus', value: splitList } },
		description: '1-15 Best Buy SKUs separated by commas (1-20 for Best Buy Canada)',
	},
	canada('canadaOptions', ['prices'], [languageOption, provinceOption]),
];
