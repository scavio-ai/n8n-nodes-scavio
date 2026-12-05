import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['darty'], operation, ...extra },
});

// Darty (darty.com, the French electronics and appliance retailer; France only, EUR), 11 operations. Credits: 1 credit a call; get_darty_offers 2; credits_used is the truth. Every operation carries a 180s timeout.
// emptyBody: a base body {} so operations with only optional inputs still post JSON.
const request = (url: string, emptyBody = false) => ({
	request: { method: 'POST' as const, url, timeout: 180000, ...(emptyBody ? { body: {} } : {}) },
});

const BILL = 'Failed calls and refused inputs are not charged; a not-found is charged.';

export const dartyOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['darty'] } },
		options: [
			{
				name: 'Find Stores',
				value: 'stores',
				action: 'Find darty stores',
				description: `Darty: The store directory by region, department or city. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/darty/stores', true),
			},
			{
				name: 'Get Categories',
				value: 'categories',
				action: 'Get darty categories',
				description: `Darty: The site plan, or one category's subcategories. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/darty/categories', true),
			},
			{
				name: 'Get Category Products',
				value: 'category',
				action: 'Get darty category products',
				description: `Darty: One category's products by category link, with sort and paging. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/darty/category'),
			},
			{
				name: 'Get Deals',
				value: 'deals',
				action: 'Get darty deals',
				description: `Darty: A category's Bons Plans page. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/darty/deals'),
			},
			{
				name: 'Get Offers',
				value: 'offers',
				action: 'Get darty offers',
				description: `Darty: Every offer on a product: new, refurbished and used, by seller. ${BILL} Costs 2 credits.`,
				routing: request('/api/v1/darty/offers'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a darty product',
				description: `Darty: One product by codic or link: price, strike price, promo badge, specs, rating. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/darty/product', true),
			},
			{
				name: 'Get Reviews',
				value: 'reviews',
				action: 'Get darty reviews',
				description: `Darty: A product's reviews, after purchase or long term, 20 a page (no reviewer names). ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/darty/reviews'),
			},
			{
				name: 'Get Search Suggestions',
				value: 'suggestions',
				action: 'Get darty search suggestions',
				description: `Darty: The search box suggestions: terms and products. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/darty/suggestions'),
			},
			{
				name: 'Get Store',
				value: 'store',
				action: 'Get a darty store',
				description: `Darty: One store by store code: address, phone, hours, special hours. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/darty/store'),
			},
			{
				name: 'Get Store Stock',
				value: 'store-stock',
				action: 'Get darty store stock',
				description: `Darty: Click and collect for a product at the stores near a French postcode. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/darty/store-stock'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search darty products',
				description: `Darty: Search products: price, strike price as shown by Darty, seller, rating. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/darty/search'),
			},
		],
		default: 'search',
	},
];

export const dartyFields: INodeProperties[] = [
	// -- Search Products --
	{
		displayName: 'Query',
		name: 'dartySearchQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'lave linge',
		displayOptions: show(['search']),
		description: "Search text, as typed in the site's search box",
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'dartySearchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['search']),
		options: [
			{
				displayName: 'Filters',
				name: 'dartySearchFilters',
				type: 'json',
				default: '{}',
				description:
					'Filters from a previous answer\'s facets[].values[].filter (e.g. {"cat": "29052"}, {"m": "SAMSU"}, {"avis": "400"}). Keys: cat, univ, m, c, cfid, avis, state, flag, prix_barre.',
				routing: {
					request: {
						body: { filters: '={{ typeof $value === "string" ? JSON.parse($value) : $value }}' },
					},
				},
			},
			{
				displayName: 'Page',
				name: 'dartySearchPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 100 },
				description:
					'Page (default 1), 30 products a page; total_pages says how deep the list goes',
				routing: { request: { body: { page: '={{ $value }}' } } },
			},
			{
				displayName: 'Sort',
				name: 'dartySearchSort',
				type: 'options',
				default: 'relevance',
				options: [
					{ name: 'Newest', value: 'newest' },
					{ name: 'Price: High to Low', value: 'price_desc' },
					{ name: 'Price: Low to High', value: 'price_asc' },
					{ name: 'Rating', value: 'rating' },
					{ name: 'Relevance', value: 'relevance' },
				],
				description:
					"Relevance (default, the site's own order), price_asc, price_desc, rating or newest",
				routing: { request: { body: { sort: '={{ $value }}' } } },
			},
		],
	},

	// -- Get Category Products --
	{
		displayName: 'Link',
		name: 'dartyCategoryUrl',
		type: 'string',
		required: true,
		default: '',
		placeholder:
			'https://www.darty.com/nav/achat/gros_electromenager/lave-linge/lave_linge_hublot/index.html',
		displayOptions: show(['category']),
		description:
			'A Darty category link (…/index.html), one of its facet or brand pages (filtre__…, marque__…), or a link from facets / sort_options (https://www.darty.com/nav/extra/list?cat=…)',
		routing: { request: { body: { url: '={{ String($value).trim() }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'dartyCategoryOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['category']),
		options: [
			{
				displayName: 'Page',
				name: 'dartyCategoryPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 100 },
				description:
					'Page (default 1), 30 products a page; total_pages says how deep the list goes',
				routing: { request: { body: { page: '={{ $value }}' } } },
			},
			{
				displayName: 'Sort',
				name: 'dartyCategorySort',
				type: 'options',
				default: 'relevance',
				options: [
					{ name: 'Newest', value: 'newest' },
					{ name: 'Price: High to Low', value: 'price_desc' },
					{ name: 'Price: Low to High', value: 'price_asc' },
					{ name: 'Rating', value: 'rating' },
					{ name: 'Relevance', value: 'relevance' },
				],
				description:
					"Relevance (default, the site's own order), price_asc, price_desc, rating or newest",
				routing: { request: { body: { sort: '={{ $value }}' } } },
			},
		],
	},

	// -- Get Categories --
	{
		displayName: 'Additional Options',
		name: 'dartyCategoriesOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['categories']),
		options: [
			{
				displayName: 'Link',
				name: 'dartyCategoriesUrl',
				type: 'string',
				default: '',
				description:
					"A Darty category link to list its subcategories; leave out for Darty's site plan (groups of category links)",
				routing: { request: { body: { url: '={{ String($value).trim() || undefined }}' } } },
			},
		],
	},

	// -- Get Deals --
	{
		displayName: 'Link',
		name: 'dartyDealsUrl',
		type: 'string',
		required: true,
		default: '',
		placeholder:
			'https://www.darty.com/nav/achat/gros_electromenager/lave-linge/lave_linge_hublot/index.html',
		displayOptions: show(['deals']),
		description:
			"A Darty category link (…/index.html): deals reads that category's Bons Plans page",
		routing: { request: { body: { url: '={{ String($value).trim() }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'dartyDealsOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['deals']),
		options: [
			{
				displayName: 'Page',
				name: 'dartyDealsPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 100 },
				description:
					'Page (default 1), 30 products a page; total_pages says how deep the list goes',
				routing: { request: { body: { page: '={{ $value }}' } } },
			},
			{
				displayName: 'Sort',
				name: 'dartyDealsSort',
				type: 'options',
				default: 'relevance',
				options: [
					{ name: 'Newest', value: 'newest' },
					{ name: 'Price: High to Low', value: 'price_desc' },
					{ name: 'Price: Low to High', value: 'price_asc' },
					{ name: 'Rating', value: 'rating' },
					{ name: 'Relevance', value: 'relevance' },
				],
				description:
					"Relevance (default, the site's own order), price_asc, price_desc, rating or newest",
				routing: { request: { body: { sort: '={{ $value }}' } } },
			},
		],
	},

	// -- Get Product --
	{
		displayName: 'Product Code (Codic)',
		name: 'dartyProductCodic',
		type: 'string',
		default: '',
		placeholder: '7460252',
		displayOptions: show(['product']),
		description:
			"A Darty product code (items[].codic): digits for Darty's own range (e.g. 7460252), MC + digits for a marketplace listing",
		routing: { request: { body: { codic: '={{ String($value).trim() || undefined }}' } } },
	},
	{
		displayName: 'Link',
		name: 'dartyProductUrl',
		type: 'string',
		default: '',
		displayOptions: show(['product']),
		description:
			'Or a darty.com product link (https://www.darty.com/nav/achat/…/&lt;product&gt;.html)',
		routing: { request: { body: { url: '={{ String($value).trim() || undefined }}' } } },
	},

	// -- Get Offers --
	{
		displayName: 'Product Code (Codic)',
		name: 'dartyOffersCodic',
		type: 'string',
		required: true,
		default: '',
		placeholder: '7460252',
		displayOptions: show(['offers']),
		description:
			"A Darty product code (items[].codic): digits for Darty's own range (e.g. 7460252), MC + digits for a marketplace listing",
		routing: { request: { body: { codic: '={{ String($value).trim() }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'dartyOffersOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['offers']),
		options: [
			{
				displayName: 'Sort',
				name: 'dartyOffersSort',
				type: 'options',
				default: 'relevance',
				options: [
					{ name: 'Delivery', value: 'delivery' },
					{ name: 'Price: High to Low', value: 'price_desc' },
					{ name: 'Price: Low to High', value: 'price_asc' },
					{ name: 'Relevance', value: 'relevance' },
					{ name: 'Seller Rating', value: 'seller_rating' },
				],
				description:
					"Relevance (default, the site's own ranking), price_asc, price_desc, seller_rating or delivery",
				routing: { request: { body: { sort: '={{ $value }}' } } },
			},
		],
	},

	// -- Get Reviews --
	{
		displayName: 'Product Code (Codic)',
		name: 'dartyReviewsCodic',
		type: 'string',
		required: true,
		default: '',
		placeholder: '7460252',
		displayOptions: show(['reviews']),
		description:
			"A Darty product code (items[].codic): digits for Darty's own range (e.g. 7460252), MC + digits for a marketplace listing",
		routing: { request: { body: { codic: '={{ String($value).trim() }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'dartyReviewsOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['reviews']),
		options: [
			{
				displayName: 'Page',
				name: 'dartyReviewsPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 200 },
				description: 'Page (default 1), 20 reviews a page',
				routing: { request: { body: { page: '={{ $value }}' } } },
			},
			{
				displayName: 'Sort',
				name: 'dartyReviewsSort',
				type: 'options',
				default: 'newest',
				options: [
					{ name: 'Newest', value: 'newest' },
					{ name: 'Oldest', value: 'oldest' },
					{ name: 'Rating: High to Low', value: 'rating_desc' },
					{ name: 'Rating: Low to High', value: 'rating_asc' },
				],
				description: 'Newest (default), oldest, rating_desc or rating_asc',
				routing: { request: { body: { sort: '={{ $value }}' } } },
			},
			{
				displayName: 'Type',
				name: 'dartyReviewsType',
				type: 'options',
				default: 'after_purchase',
				options: [
					{ name: 'After Purchase', value: 'after_purchase' },
					{ name: 'Long Term', value: 'long_term' },
				],
				description:
					'After_purchase (default): Avis après achat. long_term: Avis longue durée (reviews posted after months of use).',
				routing: { request: { body: { type: '={{ $value }}' } } },
			},
		],
	},

	// -- Get Store Stock --
	{
		displayName: 'Product Code (Codic)',
		name: 'dartyStoreStockCodic',
		type: 'string',
		required: true,
		default: '',
		placeholder: '7460252',
		displayOptions: show(['store-stock']),
		description:
			"A Darty product code (items[].codic): digits for Darty's own range (e.g. 7460252), MC + digits for a marketplace listing",
		routing: { request: { body: { codic: '={{ String($value).trim() }}' } } },
	},
	{
		displayName: 'Postcode',
		name: 'dartyStoreStockZipCode',
		type: 'string',
		required: true,
		default: '',
		placeholder: '75001',
		displayOptions: show(['store-stock']),
		description: 'A French postcode (5 digits)',
		routing: { request: { body: { zip_code: '={{ String($value).trim() }}' } } },
	},

	// -- Get Store --
	{
		displayName: 'Store Code',
		name: 'dartyStoreStoreCode',
		type: 'string',
		required: true,
		default: '',
		placeholder: '907037',
		displayOptions: show(['store']),
		description: 'A Darty store code (store-stock stores[].store_code)',
		routing: { request: { body: { store_code: '={{ String($value).trim() }}' } } },
	},

	// -- Find Stores --
	{
		displayName: 'Additional Options',
		name: 'dartyStoresOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['stores']),
		options: [
			{
				displayName: 'City',
				name: 'dartyStoresCity',
				type: 'string',
				default: '',
				description: 'A city slug (cities[].city or top_cities[].city, e.g. lyon)',
				routing: { request: { body: { city: '={{ String($value).trim() || undefined }}' } } },
			},
			{
				displayName: 'Link',
				name: 'dartyStoresUrl',
				type: 'string',
				default: '',
				description: 'Or a magasin.darty.com directory link',
				routing: { request: { body: { url: '={{ String($value).trim() || undefined }}' } } },
			},
			{
				displayName: 'Page',
				name: 'dartyStoresPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 20 },
				description: 'Page of a region or department (50 stores a page)',
				routing: { request: { body: { page: '={{ $value }}' } } },
			},
			{
				displayName: 'Region',
				name: 'dartyStoresRegion',
				type: 'string',
				default: '',
				placeholder: 'auvergne-rhone-alpes',
				description:
					'A region slug (regions[].region), optionally with a department: auvergne-rhone-alpes/rhone',
				routing: { request: { body: { region: '={{ String($value).trim() || undefined }}' } } },
			},
		],
	},

	// -- Get Search Suggestions --
	{
		displayName: 'Query',
		name: 'dartySuggestionsQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'dyson',
		displayOptions: show(['suggestions']),
		description: 'The start of a search, as typed',
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
];
