import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['fnac'], operation, ...extra },
});

// Fnac (fnac.com France, fnac.be in French and Dutch, fnac.pt, fnac.es, fnac.ch in CHF; chosen with site), 9 operations. Credits: 1 credit a call; get_fnac_reviews 2; credits_used is the truth. Every operation carries a 180s timeout.
// emptyBody: a base body {} so operations with only optional inputs still post JSON.
const request = (url: string, emptyBody = false) => ({
	request: { method: 'POST' as const, url, timeout: 180000, ...(emptyBody ? { body: {} } : {}) },
});

const BILL = 'Failed calls and refused inputs are not charged; a not-found is charged.';

export const fnacOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['fnac'] } },
		options: [
			{
				name: 'Find Stores',
				value: 'stores',
				action: 'Find fnac stores',
				description: `Fnac: The Fnac stores nearest a point or postcode: address, phone, hours. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/fnac/stores', true),
			},
			{
				name: 'Get Categories',
				value: 'categories',
				action: 'Get fnac categories',
				description: `Fnac: The site plan: sections, groups and deal pages. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/fnac/categories', true),
			},
			{
				name: 'Get Category Products',
				value: 'category',
				action: 'Get fnac category products',
				description:
					"Fnac: A category's products (family, listing or hub) by ID or link. , Costs 1 credit.",
				routing: request('/api/v1/fnac/category'),
			},
			{
				name: 'Get Deals',
				value: 'deals',
				action: 'Get fnac deals',
				description: `Fnac: A deal page: products with the crossed-out price as shown by Fnac. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/fnac/deals'),
			},
			{
				name: 'Get Offers',
				value: 'offers',
				action: 'Get fnac offers',
				description: `Fnac: A product's marketplace offers, 10 a page, by condition (used-offer seller names withheld). ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/fnac/offers', true),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a fnac product',
				description: `Fnac: One product by prid or link: price, availability, specs, rating. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/fnac/product', true),
			},
			{
				name: 'Get Reviews',
				value: 'reviews',
				action: 'Get fnac reviews',
				description: `Fnac: A product's customer reviews, 10 a page, with sort (no reviewer names). ${BILL} Costs 2 credits.`,
				routing: request('/api/v1/fnac/reviews', true),
			},
			{
				name: 'Get Store Stock',
				value: 'store-stock',
				action: 'Get fnac store stock',
				description: `Fnac: In-store availability of a product at the stores nearest a point or postcode. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/fnac/store-stock', true),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search fnac products',
				description: `Fnac: Search products with the storefront's sorts, facet filters and paging. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/fnac/search'),
			},
		],
		default: 'search',
	},
];

export const fnacFields: INodeProperties[] = [
	{
		displayName: 'Site',
		name: 'fnacSite',
		type: 'options',
		default: 'fr',
		options: [
			{ name: 'Belgium, Dutch (nl.fnac.be)', value: 'be-nl' },
			{ name: 'Belgium, French (fr.fnac.be)', value: 'be-fr' },
			{ name: 'France (fnac.com)', value: 'fr' },
			{ name: 'Portugal (fnac.pt)', value: 'pt' },
			{ name: 'Spain (fnac.es)', value: 'es' },
			{ name: 'Switzerland (fr.fnac.ch, CHF)', value: 'ch' },
		],
		displayOptions: show([
			'search',
			'category',
			'categories',
			'deals',
			'product',
			'offers',
			'reviews',
			'store-stock',
			'stores',
		]),
		description:
			'Storefront: fr (fnac.com, default), be-fr (fr.fnac.be), be-nl (nl.fnac.be), pt (fnac.pt), es (fnac.es) or ch (fr.fnac.ch, prices in CHF, no marketplace). All others EUR. A link input decides the storefront itself.',
		routing: { request: { body: { site: '={{ $value === "fr" ? undefined : $value }}' } } },
	},

	// -- Search Products --
	{
		displayName: 'Query',
		name: 'fnacSearchQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'iphone 15',
		displayOptions: show(['search']),
		description: "Search text (the storefront's language works best)",
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'fnacSearchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['search']),
		options: [
			{
				displayName: 'Filters',
				name: 'fnacSearchFilters',
				type: 'json',
				default: '[]',
				description:
					'Facet values to apply, as facets[].values[].filter lists them (e.g. "21!16181" or "Apple!attributes.brand__Marque"), at most 10. Example: ["21!16181"].',
				routing: {
					request: {
						body: { filters: '={{ typeof $value === "string" ? JSON.parse($value) : $value }}' },
					},
				},
			},
			{
				displayName: 'Page',
				name: 'fnacSearchPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 100 },
				description: 'Page (1-100), 20 products a page; total_pages says how deep the list goes',
				routing: { request: { body: { page: '={{ $value }}' } } },
			},
			{
				displayName: 'Sort',
				name: 'fnacSearchSort',
				type: 'options',
				default: 'relevance',
				options: [
					{ name: 'Best Sellers', value: 'best_sellers' },
					{ name: 'Price: High to Low', value: 'price_desc' },
					{ name: 'Price: Low to High', value: 'price_asc' },
					{ name: 'Rating', value: 'rating' },
					{ name: 'Relevance', value: 'relevance' },
				],
				description:
					"Relevance (default), price_asc, price_desc, best_sellers or rating: the storefront's own sort options",
				routing: { request: { body: { sort: '={{ $value }}' } } },
			},
		],
	},

	// -- Get Category Products --
	{
		displayName: 'Category',
		name: 'fnacCategoryCategory',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'f7795',
		displayOptions: show(['category']),
		description:
			'A category ID as the site writes it in its links (f7795 product family, nsh130385 listing, shi59030 hub; from categories) or a link to that page',
		routing: { request: { body: { category: '={{ String($value).trim() }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'fnacCategoryOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['category']),
		options: [
			{
				displayName: 'Filters',
				name: 'fnacCategoryFilters',
				type: 'json',
				default: '[]',
				description:
					'Facet values to apply, as facets[].values[].filter lists them (e.g. "21!16181" or "Apple!attributes.brand__Marque"), at most 10. Example: ["21!16181"].',
				routing: {
					request: {
						body: { filters: '={{ typeof $value === "string" ? JSON.parse($value) : $value }}' },
					},
				},
			},
			{
				displayName: 'Page',
				name: 'fnacCategoryPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 100 },
				description: 'Page (1-100), 20 products a page; total_pages says how deep the list goes',
				routing: { request: { body: { page: '={{ $value }}' } } },
			},
			{
				displayName: 'Sort',
				name: 'fnacCategorySort',
				type: 'options',
				default: 'relevance',
				options: [
					{ name: 'Best Sellers', value: 'best_sellers' },
					{ name: 'Price: High to Low', value: 'price_desc' },
					{ name: 'Price: Low to High', value: 'price_asc' },
					{ name: 'Rating', value: 'rating' },
					{ name: 'Relevance', value: 'relevance' },
				],
				description:
					"Relevance (default), price_asc, price_desc, best_sellers or rating: the storefront's own sort options",
				routing: { request: { body: { sort: '={{ $value }}' } } },
			},
		],
	},

	// -- Get Categories --

	// -- Get Deals --
	{
		displayName: 'Deal',
		name: 'fnacDealsDeal',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'nsh469037',
		displayOptions: show(['deals']),
		description:
			'A deal page ID (nsh... listing or shi... hub; categories deal_pages lists them, e.g. Ventes Flash, Bons plans) or a link to that page.',
		routing: { request: { body: { deal: '={{ String($value).trim() }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'fnacDealsOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['deals']),
		options: [
			{
				displayName: 'Filters',
				name: 'fnacDealsFilters',
				type: 'json',
				default: '[]',
				description:
					'Facet values to apply, as facets[].values[].filter lists them (e.g. "21!16181" or "Apple!attributes.brand__Marque"), at most 10. Example: ["21!16181"].',
				routing: {
					request: {
						body: { filters: '={{ typeof $value === "string" ? JSON.parse($value) : $value }}' },
					},
				},
			},
			{
				displayName: 'Page',
				name: 'fnacDealsPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 100 },
				description: 'Page (1-100), 20 products a page; total_pages says how deep the list goes',
				routing: { request: { body: { page: '={{ $value }}' } } },
			},
			{
				displayName: 'Sort',
				name: 'fnacDealsSort',
				type: 'options',
				default: 'relevance',
				options: [
					{ name: 'Best Sellers', value: 'best_sellers' },
					{ name: 'Price: High to Low', value: 'price_desc' },
					{ name: 'Price: Low to High', value: 'price_asc' },
					{ name: 'Rating', value: 'rating' },
					{ name: 'Relevance', value: 'relevance' },
				],
				description:
					"Relevance (default), price_asc, price_desc, best_sellers or rating: the storefront's own sort options",
				routing: { request: { body: { sort: '={{ $value }}' } } },
			},
		],
	},

	// -- Get Product --
	{
		displayName: 'Product ID (PRID)',
		name: 'fnacProductPrid',
		type: 'string',
		default: '',
		placeholder: '18573408',
		displayOptions: show(['product']),
		description: 'Fnac product number (items[].prid, the digits after /a in a product link)',
		routing: { request: { body: { prid: '={{ String($value).trim() || undefined }}' } } },
	},
	{
		displayName: 'Link',
		name: 'fnacProductUrl',
		type: 'string',
		default: '',
		displayOptions: show(['product']),
		description:
			'Or a product link on any of the storefronts (a link whose path holds /a&lt;prid&gt;); the link decides the storefront',
		routing: { request: { body: { url: '={{ String($value).trim() || undefined }}' } } },
	},

	// -- Get Offers --
	{
		displayName: 'Product ID (PRID)',
		name: 'fnacOffersPrid',
		type: 'string',
		default: '',
		placeholder: '18573408',
		displayOptions: show(['offers']),
		description: 'Fnac product number (items[].prid, the digits after /a in a product link)',
		routing: { request: { body: { prid: '={{ String($value).trim() || undefined }}' } } },
	},
	{
		displayName: 'Link',
		name: 'fnacOffersUrl',
		type: 'string',
		default: '',
		displayOptions: show(['offers']),
		description:
			'Or a product link on any of the storefronts (a link whose path holds /a&lt;prid&gt;); the link decides the storefront',
		routing: { request: { body: { url: '={{ String($value).trim() || undefined }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'fnacOffersOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['offers']),
		options: [
			{
				displayName: 'Condition',
				name: 'fnacOffersCondition',
				type: 'options',
				default: 'all',
				options: [
					{ name: 'All', value: 'all' },
					{ name: 'New', value: 'new' },
					{ name: 'Used', value: 'used' },
				],
				description:
					"All (default), new or used (the site's Occasion filter, which includes refurbished offers)",
				routing: { request: { body: { condition: '={{ $value }}' } } },
			},
			{
				displayName: 'Page',
				name: 'fnacOffersPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 50 },
				description: 'Page (1-50), 10 offers a page',
				routing: { request: { body: { page: '={{ $value }}' } } },
			},
			{
				displayName: 'Sort',
				name: 'fnacOffersSort',
				type: 'options',
				default: 'relevance',
				options: [
					{ name: 'Best Sellers', value: 'best_sellers' },
					{ name: 'Delivery Time', value: 'delivery_time' },
					{ name: 'Price: High to Low', value: 'price_desc' },
					{ name: 'Price: Low to High', value: 'price_asc' },
					{ name: 'Relevance', value: 'relevance' },
					{ name: 'Seller Rating', value: 'seller_rating' },
				],
				description:
					'Relevance (default), best_sellers, price_asc, price_desc, seller_rating or delivery_time',
				routing: { request: { body: { sort: '={{ $value }}' } } },
			},
		],
	},

	// -- Get Reviews --
	{
		displayName: 'Product ID (PRID)',
		name: 'fnacReviewsPrid',
		type: 'string',
		default: '',
		placeholder: '18573408',
		displayOptions: show(['reviews']),
		description: 'Fnac product number (items[].prid, the digits after /a in a product link)',
		routing: { request: { body: { prid: '={{ String($value).trim() || undefined }}' } } },
	},
	{
		displayName: 'Link',
		name: 'fnacReviewsUrl',
		type: 'string',
		default: '',
		displayOptions: show(['reviews']),
		description:
			'Or a product link on any of the storefronts (a link whose path holds /a&lt;prid&gt;); the link decides the storefront',
		routing: { request: { body: { url: '={{ String($value).trim() || undefined }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'fnacReviewsOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['reviews']),
		options: [
			{
				displayName: 'Page',
				name: 'fnacReviewsPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 500 },
				description: 'Page (1-500), 10 reviews a page',
				routing: { request: { body: { page: '={{ $value }}' } } },
			},
			{
				displayName: 'Sort',
				name: 'fnacReviewsSort',
				type: 'options',
				default: 'newest',
				options: [
					{ name: 'Most Helpful', value: 'most_helpful' },
					{ name: 'Newest', value: 'newest' },
					{ name: 'Rating: High to Low', value: 'rating_desc' },
					{ name: 'Rating: Low to High', value: 'rating_asc' },
				],
				description: 'Newest (default), most_helpful, rating_desc or rating_asc',
				routing: { request: { body: { sort: '={{ $value }}' } } },
			},
		],
	},

	// -- Get Store Stock --
	{
		displayName: 'Product ID (PRID)',
		name: 'fnacStoreStockPrid',
		type: 'string',
		default: '',
		placeholder: '18573408',
		displayOptions: show(['store-stock']),
		description: 'Fnac product number (items[].prid, the digits after /a in a product link)',
		routing: { request: { body: { prid: '={{ String($value).trim() || undefined }}' } } },
	},
	{
		displayName: 'Link',
		name: 'fnacStoreStockUrl',
		type: 'string',
		default: '',
		displayOptions: show(['store-stock']),
		description:
			'Or a product link on any of the storefronts (a link whose path holds /a&lt;prid&gt;); the link decides the storefront',
		routing: { request: { body: { url: '={{ String($value).trim() || undefined }}' } } },
	},
	{
		displayName: 'Postcode',
		name: 'fnacStoreStockPostcode',
		type: 'string',
		default: '',
		placeholder: '75001',
		displayOptions: show(['store-stock']),
		description:
			"Or a postcode of the storefront's country (75001, 1000, 28013, 1200-195, 1201), located through the site's own store finder",
		routing: { request: { body: { postcode: '={{ String($value).trim() || undefined }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'fnacStoreStockOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['store-stock']),
		options: [
			{
				displayName: 'Latitude',
				name: 'fnacStoreStockLatitude',
				type: 'number',
				default: -90,
				typeOptions: { minValue: -90, maxValue: 90, numberPrecision: 6 },
				description: 'Latitude of the point to search around (with longitude)',
				routing: { request: { body: { latitude: '={{ $value }}' } } },
			},
			{
				displayName: 'Longitude',
				name: 'fnacStoreStockLongitude',
				type: 'number',
				default: -180,
				typeOptions: { minValue: -180, maxValue: 180, numberPrecision: 6 },
				description: 'Longitude (with latitude)',
				routing: { request: { body: { longitude: '={{ $value }}' } } },
			},
		],
	},

	// -- Find Stores --
	{
		displayName: 'Postcode',
		name: 'fnacStoresPostcode',
		type: 'string',
		default: '',
		placeholder: '75001',
		displayOptions: show(['stores']),
		description:
			"Or a postcode of the storefront's country (75001, 1000, 28013, 1200-195, 1201), located through the site's own store finder",
		routing: { request: { body: { postcode: '={{ String($value).trim() || undefined }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'fnacStoresOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['stores']),
		options: [
			{
				displayName: 'Latitude',
				name: 'fnacStoresLatitude',
				type: 'number',
				default: -90,
				typeOptions: { minValue: -90, maxValue: 90, numberPrecision: 6 },
				description: 'Latitude of the point to search around (with longitude)',
				routing: { request: { body: { latitude: '={{ $value }}' } } },
			},
			{
				displayName: 'Longitude',
				name: 'fnacStoresLongitude',
				type: 'number',
				default: -180,
				typeOptions: { minValue: -180, maxValue: 180, numberPrecision: 6 },
				description: 'Longitude (with latitude)',
				routing: { request: { body: { longitude: '={{ $value }}' } } },
			},
		],
	},
];
