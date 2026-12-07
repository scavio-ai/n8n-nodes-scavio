import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['mediamarkt'], operation, ...extra },
});

// MediaMarkt (10 countries: de at nl be ch it es pl hu tr; MediaWorld in Italy; Saturn in Germany via site), 8 operations. Credits: 1 credit a call; country es 2; credits_used is the truth. Every operation carries a 180s timeout.
// emptyBody: a base body {} so operations with only optional inputs still post JSON.
const request = (url: string, emptyBody = false) => ({
	request: { method: 'POST' as const, url, timeout: 180000, ...(emptyBody ? { body: {} } : {}) },
});

const BILL = 'Failed calls and refused inputs are not charged; a not-found is charged.';

export const mediamarktOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['mediamarkt'] } },
		options: [
			{
				name: 'Find Stores',
				value: 'stores',
				action: 'Find mediamarkt stores',
				description: `MediaMarkt: The store directory of a storefront, by region. ${BILL} Costs 1 credit; Spain 2.`,
				routing: request('/api/v1/mediamarkt/stores', true),
			},
			{
				name: 'Get Brand Products',
				value: 'brand',
				action: 'Get mediamarkt brand products',
				description: `MediaMarkt: A brand's own page, or a search filtered by the brand. ${BILL} Costs 1 credit; Spain 2.`,
				routing: request('/api/v1/mediamarkt/brand'),
			},
			{
				name: 'Get Categories',
				value: 'categories',
				action: 'Get mediamarkt categories',
				description: `MediaMarkt: The storefront's category navigation. ${BILL} Costs 1 credit; Spain 2.`,
				routing: request('/api/v1/mediamarkt/categories', true),
			},
			{
				name: 'Get Category Products',
				value: 'category',
				action: 'Get mediamarkt category products',
				description:
					"MediaMarkt: One category's products by ID or link, with sort and page. , Costs 1 credit; Spain 2.",
				routing: request('/api/v1/mediamarkt/category', true),
			},
			{
				name: 'Get Deals',
				value: 'deals',
				action: 'Get mediamarkt deals',
				description: `MediaMarkt: A campaign page and its collections, or one campaign's products with filters. ${BILL} Costs 1 credit; Spain 2.`,
				routing: request('/api/v1/mediamarkt/deals', true),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a mediamarkt product',
				description: `MediaMarkt: One product: price, strike price as shown, availability, specs, rating. ${BILL} Costs 1 credit; Spain 2.`,
				routing: request('/api/v1/mediamarkt/product', true),
			},
			{
				name: 'Get Store',
				value: 'store',
				action: 'Get a mediamarkt store',
				description: `MediaMarkt: One store: address, phone, opening hours, services. ${BILL} Costs 1 credit; Spain 2.`,
				routing: request('/api/v1/mediamarkt/store', true),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search mediamarkt products',
				description: `MediaMarkt: Search products with sort, brand, seller, campaign, refurbished, price and site filters. ${BILL} Costs 1 credit; Spain 2.`,
				routing: request('/api/v1/mediamarkt/search'),
			},
		],
		default: 'search',
	},
];

export const mediamarktFields: INodeProperties[] = [
	{
		displayName: 'Country',
		name: 'mediamarktCountry',
		type: 'options',
		default: 'de',
		options: [
			{ name: 'Austria', value: 'at' },
			{ name: 'Belgium', value: 'be' },
			{ name: 'Germany', value: 'de' },
			{ name: 'Hungary', value: 'hu' },
			{ name: 'Italy (MediaWorld)', value: 'it' },
			{ name: 'Netherlands', value: 'nl' },
			{ name: 'Poland', value: 'pl' },
			{ name: 'Spain (2 Credits)', value: 'es' },
			{ name: 'Switzerland', value: 'ch' },
			{ name: 'Turkey', value: 'tr' },
		],
		displayOptions: show([
			'search',
			'category',
			'categories',
			'product',
			'deals',
			'brand',
			'stores',
			'store',
		]),
		description: 'De (default; Germany), at, nl, be, ch, it (MediaWorld), es, pl, hu or tr',
		routing: { request: { body: { country: '={{ $value === "de" ? undefined : $value }}' } } },
	},
	{
		displayName: 'Site',
		name: 'mediamarktSite',
		type: 'options',
		default: 'mediamarkt',
		options: [
			{ name: 'MediaMarkt', value: 'mediamarkt' },
			{ name: 'Saturn (Germany Only)', value: 'saturn' },
		],
		displayOptions: show([
			'search',
			'category',
			'categories',
			'product',
			'deals',
			'brand',
			'stores',
			'store',
		]),
		description:
			'Mediamarkt (default) or saturn (Saturn, Germany only: same product IDs, its own prices and reviews)',
		routing: { request: { body: { site: '={{ $value === "mediamarkt" ? undefined : $value }}' } } },
	},

	// -- Search Products --
	{
		displayName: 'Query',
		name: 'mediamarktSearchQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'iphone 16',
		displayOptions: show(['search']),
		description: 'Keywords',
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'mediamarktSearchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['search']),
		options: [
			{
				displayName: 'Brand',
				name: 'mediamarktSearchBrand',
				type: 'string',
				default: '',
				placeholder: 'APPLE',
				description:
					'Brand filter (facets[].values[].label of the brand facet, e.g. APPLE). A brand with a space cannot be applied.',
				routing: { request: { body: { brand: '={{ String($value).trim() || undefined }}' } } },
			},
			{
				displayName: 'Campaign',
				name: 'mediamarktSearchCampaign',
				type: 'string',
				default: '',
				placeholder: 'Coupon',
				description:
					'A campaign filter value (facets[].values[] of field wsvCampaign, e.g. Coupon)',
				routing: { request: { body: { campaign: '={{ String($value).trim() || undefined }}' } } },
			},
			{
				displayName: 'Filters',
				name: 'mediamarktSearchFilters',
				type: 'json',
				default: '[]',
				description:
					'Site filters as returned in facets[].values[].filter (field:value), at most 10. Example: ["marketplace:MediaMarkt"].',
				routing: {
					request: {
						body: { filters: '={{ typeof $value === "string" ? JSON.parse($value) : $value }}' },
					},
				},
			},
			{
				displayName: 'Language',
				name: 'mediamarktSearchLanguage',
				type: 'options',
				default: 'de',
				options: [
					{ name: 'DE', value: 'de' },
					{ name: 'FR', value: 'fr' },
					{ name: 'IT', value: 'it' },
					{ name: 'NL', value: 'nl' },
				],
				description:
					'Belgium: nl (default) or fr. Switzerland: de (default), fr or it. Leave out elsewhere.',
				routing: { request: { body: { language: '={{ $value }}' } } },
			},
			{
				displayName: 'Maximum Price',
				name: 'mediamarktSearchPriceMax',
				type: 'number',
				default: 800,
				typeOptions: { numberPrecision: 2 },
				description: 'Highest price in the market currency',
				routing: { request: { body: { price_max: '={{ $value }}' } } },
			},
			{
				displayName: 'Minimum Price',
				name: 'mediamarktSearchPriceMin',
				type: 'number',
				default: 500,
				typeOptions: { numberPrecision: 2 },
				description: 'Lowest price in the market currency',
				routing: { request: { body: { price_min: '={{ $value }}' } } },
			},
			{
				displayName: 'Page',
				name: 'mediamarktSearchPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 30 },
				description: 'Page (1-30), 12 per page',
				routing: { request: { body: { page: '={{ $value }}' } } },
			},
			{
				displayName: 'Refurbished',
				name: 'mediamarktSearchRefurbished',
				type: 'boolean',
				default: false,
				description:
					'Whether to send refurbished = true. true: refurbished products only; false: new only (where the storefront shows the filter).',
				routing: { request: { body: { refurbished: '={{ $value }}' } } },
			},
			{
				displayName: 'Seller',
				name: 'mediamarktSearchSeller',
				type: 'options',
				default: 'mediamarkt',
				options: [
					{ name: 'Marketplace', value: 'marketplace' },
					{ name: 'MediaMarkt', value: 'mediamarkt' },
				],
				description:
					"Mediamarkt: sold by the store itself; marketplace: partner sellers (refused where the storefront's value has a space: nl, be, ch, it, hu, tr)",
				routing: { request: { body: { seller: '={{ $value }}' } } },
			},
			{
				displayName: 'Sort',
				name: 'mediamarktSearchSort',
				type: 'options',
				default: 'relevance',
				options: [
					{ name: 'Newest', value: 'newest' },
					{ name: 'Price: High to Low', value: 'price_desc' },
					{ name: 'Price: Low to High', value: 'price_asc' },
					{ name: 'Rating', value: 'rating' },
					{ name: 'Relevance', value: 'relevance' },
					{ name: 'Top Sellers', value: 'top_sellers' },
				],
				description: 'Relevance (default), price_asc, price_desc, rating, top_sellers or newest',
				routing: { request: { body: { sort: '={{ $value }}' } } },
			},
		],
	},

	// -- Get Category Products --
	{
		displayName: 'Category ID',
		name: 'mediamarktCategoryCategoryId',
		type: 'string',
		default: '',
		placeholder: '3',
		displayOptions: show(['category']),
		description:
			"A category ID (categories[].category_id, a facet's category_id, or a product's categories[].category_id)",
		routing: { request: { body: { category_id: '={{ String($value).trim() || undefined }}' } } },
	},
	{
		displayName: 'Link',
		name: 'mediamarktCategoryUrl',
		type: 'string',
		default: '',
		displayOptions: show(['category']),
		description:
			'A category link of the storefront instead of category_id (one page read; the link decides the market)',
		routing: { request: { body: { url: '={{ String($value).trim() || undefined }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'mediamarktCategoryOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['category']),
		options: [
			{
				displayName: 'Language',
				name: 'mediamarktCategoryLanguage',
				type: 'options',
				default: 'de',
				options: [
					{ name: 'DE', value: 'de' },
					{ name: 'FR', value: 'fr' },
					{ name: 'IT', value: 'it' },
					{ name: 'NL', value: 'nl' },
				],
				description:
					'Belgium: nl (default) or fr. Switzerland: de (default), fr or it. Leave out elsewhere.',
				routing: { request: { body: { language: '={{ $value }}' } } },
			},
			{
				displayName: 'Page',
				name: 'mediamarktCategoryPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 30 },
				description: 'Page (1-30), 12 per page',
				routing: { request: { body: { page: '={{ $value }}' } } },
			},
			{
				displayName: 'Sort',
				name: 'mediamarktCategorySort',
				type: 'options',
				default: 'relevance',
				options: [
					{ name: 'Newest', value: 'newest' },
					{ name: 'Price: High to Low', value: 'price_desc' },
					{ name: 'Price: Low to High', value: 'price_asc' },
					{ name: 'Rating', value: 'rating' },
					{ name: 'Relevance', value: 'relevance' },
					{ name: 'Top Sellers', value: 'top_sellers' },
				],
				description: 'Relevance (default), price_asc, price_desc, rating, top_sellers or newest',
				routing: { request: { body: { sort: '={{ $value }}' } } },
			},
		],
	},

	// -- Get Categories --
	{
		displayName: 'Additional Options',
		name: 'mediamarktCategoriesOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['categories']),
		options: [
			{
				displayName: 'Language',
				name: 'mediamarktCategoriesLanguage',
				type: 'options',
				default: 'de',
				options: [
					{ name: 'DE', value: 'de' },
					{ name: 'FR', value: 'fr' },
					{ name: 'IT', value: 'it' },
					{ name: 'NL', value: 'nl' },
				],
				description:
					'Belgium: nl (default) or fr. Switzerland: de (default), fr or it. Leave out elsewhere.',
				routing: { request: { body: { language: '={{ $value }}' } } },
			},
		],
	},

	// -- Get Product --
	{
		displayName: 'Product ID',
		name: 'mediamarktProductProductId',
		type: 'string',
		default: '',
		placeholder: '2919001',
		displayOptions: show(['product']),
		description: 'A product ID (items[].ID)',
		routing: { request: { body: { product_id: '={{ String($value).trim() || undefined }}' } } },
	},
	{
		displayName: 'Link',
		name: 'mediamarktProductUrl',
		type: 'string',
		default: '',
		displayOptions: show(['product']),
		description:
			'A product link of the storefront instead of product_id (the link decides the market)',
		routing: { request: { body: { url: '={{ String($value).trim() || undefined }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'mediamarktProductOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['product']),
		options: [
			{
				displayName: 'Language',
				name: 'mediamarktProductLanguage',
				type: 'options',
				default: 'de',
				options: [
					{ name: 'DE', value: 'de' },
					{ name: 'FR', value: 'fr' },
					{ name: 'IT', value: 'it' },
					{ name: 'NL', value: 'nl' },
				],
				description:
					'Belgium: nl (default) or fr. Switzerland: de (default), fr or it. Leave out elsewhere.',
				routing: { request: { body: { language: '={{ $value }}' } } },
			},
		],
	},

	// -- Get Deals --
	{
		displayName: 'Additional Options',
		name: 'mediamarktDealsOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['deals']),
		options: [
			{
				displayName: 'Brand',
				name: 'mediamarktDealsBrand',
				type: 'string',
				default: '',
				placeholder: 'APPLE',
				description:
					'Brand filter (facets[].values[].label of the brand facet, e.g. APPLE). A brand with a space cannot be applied.',
				routing: { request: { body: { brand: '={{ String($value).trim() || undefined }}' } } },
			},
			{
				displayName: 'Campaign',
				name: 'mediamarktDealsCampaign',
				type: 'string',
				default: '',
				placeholder: 'Coupon',
				description:
					"A campaign filter value (field wsvCampaign of a listing's facets), with query: that search's campaign products",
				routing: { request: { body: { campaign: '={{ String($value).trim() || undefined }}' } } },
			},
			{
				displayName: 'Campaign Page',
				name: 'mediamarktDealsCampaignPage',
				type: 'string',
				default: '',
				placeholder: 'angebote-aktionen',
				description:
					"A campaign page slug (campaign_pages[].campaign_page, collections[].campaign_page) or its link. Default: the storefront's main offers page.",
				routing: {
					request: { body: { campaign_page: '={{ String($value).trim() || undefined }}' } },
				},
			},
			{
				displayName: 'Filters',
				name: 'mediamarktDealsFilters',
				type: 'json',
				default: '[]',
				description:
					'Site filters as returned in facets[].values[].filter (field:value), at most 10. Example: ["marketplace:MediaMarkt"].',
				routing: {
					request: {
						body: { filters: '={{ typeof $value === "string" ? JSON.parse($value) : $value }}' },
					},
				},
			},
			{
				displayName: 'Language',
				name: 'mediamarktDealsLanguage',
				type: 'options',
				default: 'de',
				options: [
					{ name: 'DE', value: 'de' },
					{ name: 'FR', value: 'fr' },
					{ name: 'IT', value: 'it' },
					{ name: 'NL', value: 'nl' },
				],
				description:
					'Belgium: nl (default) or fr. Switzerland: de (default), fr or it. Leave out elsewhere.',
				routing: { request: { body: { language: '={{ $value }}' } } },
			},
			{
				displayName: 'Maximum Price',
				name: 'mediamarktDealsPriceMax',
				type: 'number',
				default: 800,
				typeOptions: { numberPrecision: 2 },
				description: 'Highest price in the market currency',
				routing: { request: { body: { price_max: '={{ $value }}' } } },
			},
			{
				displayName: 'Minimum Price',
				name: 'mediamarktDealsPriceMin',
				type: 'number',
				default: 500,
				typeOptions: { numberPrecision: 2 },
				description: 'Lowest price in the market currency',
				routing: { request: { body: { price_min: '={{ $value }}' } } },
			},
			{
				displayName: 'Page',
				name: 'mediamarktDealsPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 30 },
				description: 'Page (1-30), 12 per page',
				routing: { request: { body: { page: '={{ $value }}' } } },
			},
			{
				displayName: 'Query',
				name: 'mediamarktDealsQuery',
				type: 'string',
				default: '',
				description: 'With campaign: the search to filter',
				routing: { request: { body: { query: '={{ String($value).trim() || undefined }}' } } },
			},
			{
				displayName: 'Refurbished',
				name: 'mediamarktDealsRefurbished',
				type: 'boolean',
				default: false,
				description:
					'Whether to send refurbished = true. true: refurbished products only; false: new only (where the storefront shows the filter).',
				routing: { request: { body: { refurbished: '={{ $value }}' } } },
			},
			{
				displayName: 'Seller',
				name: 'mediamarktDealsSeller',
				type: 'options',
				default: 'mediamarkt',
				options: [
					{ name: 'Marketplace', value: 'marketplace' },
					{ name: 'MediaMarkt', value: 'mediamarkt' },
				],
				description:
					"Mediamarkt: sold by the store itself; marketplace: partner sellers (refused where the storefront's value has a space: nl, be, ch, it, hu, tr)",
				routing: { request: { body: { seller: '={{ $value }}' } } },
			},
			{
				displayName: 'Sort',
				name: 'mediamarktDealsSort',
				type: 'options',
				default: 'relevance',
				options: [
					{ name: 'Newest', value: 'newest' },
					{ name: 'Price: High to Low', value: 'price_desc' },
					{ name: 'Price: Low to High', value: 'price_asc' },
					{ name: 'Rating', value: 'rating' },
					{ name: 'Relevance', value: 'relevance' },
					{ name: 'Top Sellers', value: 'top_sellers' },
				],
				description: 'Relevance (default), price_asc, price_desc, rating, top_sellers or newest',
				routing: { request: { body: { sort: '={{ $value }}' } } },
			},
		],
	},

	// -- Get Brand Products --
	{
		displayName: 'Brand',
		name: 'mediamarktBrandBrand',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'BOSCH',
		displayOptions: show(['brand']),
		description: 'The brand (as the brand facet writes it, e.g. BOSCH)',
		routing: { request: { body: { brand: '={{ String($value).trim() }}' } } },
	},
	{
		displayName: 'Brand Page',
		name: 'mediamarktBrandBrandPage',
		type: 'string',
		default: '',
		placeholder: 'samsung/smartphones',
		displayOptions: show(['brand']),
		description:
			"Without query: a brand page path (sub_pages[].brand_page). Default: the brand's main page.",
		routing: { request: { body: { brand_page: '={{ String($value).trim() || undefined }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'mediamarktBrandOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['brand']),
		options: [
			{
				displayName: 'Campaign',
				name: 'mediamarktBrandCampaign',
				type: 'string',
				default: '',
				placeholder: 'Coupon',
				description:
					'A campaign filter value (facets[].values[] of field wsvCampaign, e.g. Coupon)',
				routing: { request: { body: { campaign: '={{ String($value).trim() || undefined }}' } } },
			},
			{
				displayName: 'Filters',
				name: 'mediamarktBrandFilters',
				type: 'json',
				default: '[]',
				description:
					'Site filters as returned in facets[].values[].filter (field:value), at most 10. Example: ["marketplace:MediaMarkt"].',
				routing: {
					request: {
						body: { filters: '={{ typeof $value === "string" ? JSON.parse($value) : $value }}' },
					},
				},
			},
			{
				displayName: 'Language',
				name: 'mediamarktBrandLanguage',
				type: 'options',
				default: 'de',
				options: [
					{ name: 'DE', value: 'de' },
					{ name: 'FR', value: 'fr' },
					{ name: 'IT', value: 'it' },
					{ name: 'NL', value: 'nl' },
				],
				description:
					'Belgium: nl (default) or fr. Switzerland: de (default), fr or it. Leave out elsewhere.',
				routing: { request: { body: { language: '={{ $value }}' } } },
			},
			{
				displayName: 'Maximum Price',
				name: 'mediamarktBrandPriceMax',
				type: 'number',
				default: 800,
				typeOptions: { numberPrecision: 2 },
				description: 'Highest price in the market currency',
				routing: { request: { body: { price_max: '={{ $value }}' } } },
			},
			{
				displayName: 'Minimum Price',
				name: 'mediamarktBrandPriceMin',
				type: 'number',
				default: 500,
				typeOptions: { numberPrecision: 2 },
				description: 'Lowest price in the market currency',
				routing: { request: { body: { price_min: '={{ $value }}' } } },
			},
			{
				displayName: 'Page',
				name: 'mediamarktBrandPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 30 },
				description: 'Page (1-30), 12 per page',
				routing: { request: { body: { page: '={{ $value }}' } } },
			},
			{
				displayName: 'Query',
				name: 'mediamarktBrandQuery',
				type: 'string',
				default: '',
				placeholder: 'waschmaschine',
				description:
					'Filter this search by the brand (a category facet value in filters narrows it to a category)',
				routing: { request: { body: { query: '={{ String($value).trim() || undefined }}' } } },
			},
			{
				displayName: 'Refurbished',
				name: 'mediamarktBrandRefurbished',
				type: 'boolean',
				default: false,
				description:
					'Whether to send refurbished = true. true: refurbished products only; false: new only (where the storefront shows the filter).',
				routing: { request: { body: { refurbished: '={{ $value }}' } } },
			},
			{
				displayName: 'Seller',
				name: 'mediamarktBrandSeller',
				type: 'options',
				default: 'mediamarkt',
				options: [
					{ name: 'Marketplace', value: 'marketplace' },
					{ name: 'MediaMarkt', value: 'mediamarkt' },
				],
				description:
					"Mediamarkt: sold by the store itself; marketplace: partner sellers (refused where the storefront's value has a space: nl, be, ch, it, hu, tr)",
				routing: { request: { body: { seller: '={{ $value }}' } } },
			},
			{
				displayName: 'Sort',
				name: 'mediamarktBrandSort',
				type: 'options',
				default: 'relevance',
				options: [
					{ name: 'Newest', value: 'newest' },
					{ name: 'Price: High to Low', value: 'price_desc' },
					{ name: 'Price: Low to High', value: 'price_asc' },
					{ name: 'Rating', value: 'rating' },
					{ name: 'Relevance', value: 'relevance' },
					{ name: 'Top Sellers', value: 'top_sellers' },
				],
				description: 'Relevance (default), price_asc, price_desc, rating, top_sellers or newest',
				routing: { request: { body: { sort: '={{ $value }}' } } },
			},
		],
	},

	// -- Find Stores --
	{
		displayName: 'Additional Options',
		name: 'mediamarktStoresOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['stores']),
		options: [
			{
				displayName: 'Language',
				name: 'mediamarktStoresLanguage',
				type: 'options',
				default: 'de',
				options: [
					{ name: 'DE', value: 'de' },
					{ name: 'FR', value: 'fr' },
					{ name: 'IT', value: 'it' },
					{ name: 'NL', value: 'nl' },
				],
				description:
					'Belgium: nl (default) or fr. Switzerland: de (default), fr or it. Leave out elsewhere.',
				routing: { request: { body: { language: '={{ $value }}' } } },
			},
		],
	},

	// -- Get Store --
	{
		displayName: 'Store',
		name: 'mediamarktStoreStore',
		type: 'string',
		default: '',
		placeholder: 'jena-city',
		displayOptions: show(['store']),
		description: "A store's link name (stores[].store)",
		routing: { request: { body: { store: '={{ String($value).trim() || undefined }}' } } },
	},
	{
		displayName: 'Link',
		name: 'mediamarktStoreUrl',
		type: 'string',
		default: '',
		displayOptions: show(['store']),
		description: 'A store link of the storefront instead of store',
		routing: { request: { body: { url: '={{ String($value).trim() || undefined }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'mediamarktStoreOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['store']),
		options: [
			{
				displayName: 'Language',
				name: 'mediamarktStoreLanguage',
				type: 'options',
				default: 'de',
				options: [
					{ name: 'DE', value: 'de' },
					{ name: 'FR', value: 'fr' },
					{ name: 'IT', value: 'it' },
					{ name: 'NL', value: 'nl' },
				],
				description:
					'Belgium: nl (default) or fr. Switzerland: de (default), fr or it. Leave out elsewhere.',
				routing: { request: { body: { language: '={{ $value }}' } } },
			},
		],
	},
];
