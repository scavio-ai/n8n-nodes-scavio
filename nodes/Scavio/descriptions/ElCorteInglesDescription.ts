import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['elcorteingles'], operation, ...extra },
});

// El Corte Ingles (elcorteingles.es, Spain, country es; elcorteingles.pt, Portugal, country pt; EUR), 10 operations. Credits: 1 credit a call; credits_used is the truth. Every operation carries a 180s timeout.
// emptyBody: a base body {} so operations with only optional inputs still post JSON.
const request = (url: string, emptyBody = false) => ({
	request: { method: 'POST' as const, url, timeout: 180000, ...(emptyBody ? { body: {} } : {}) },
});

const BILL = 'Failed calls and refused inputs are not charged; a not-found is charged.';

export const elcorteinglesOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['elcorteingles'] } },
		options: [
			{
				name: 'Find Stores',
				value: 'stores',
				action: 'Find el corte ingles stores',
				description: `El Corte Ingles: The pickup centres by province: address, phone. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/elcorteingles/stores', true),
			},
			{
				name: 'Get Brand Products',
				value: 'brand',
				action: 'Get el corte ingles brand products',
				description: `El Corte Ingles: A brand's products, optionally within a category. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/elcorteingles/brand'),
			},
			{
				name: 'Get Categories',
				value: 'categories',
				action: 'Get el corte ingles categories',
				description: `El Corte Ingles: The menu tree, to a chosen depth. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/elcorteingles/categories', true),
			},
			{
				name: 'Get Category Products',
				value: 'category',
				action: 'Get el corte ingles category products',
				description: `El Corte Ingles: A category's products with facet filters, sort and paging. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/elcorteingles/category'),
			},
			{
				name: 'Get Deals',
				value: 'deals',
				action: 'Get el corte ingles deals',
				description: `El Corte Ingles: A category's discounts page: products shown with a struck-through PVPR. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/elcorteingles/deals'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a el corte ingles product',
				description:
					'El Corte Ingles: One product by ID, link or EAN: price, PVPR as shown, variants and their availability. , Costs 1 credit.',
				routing: request('/api/v1/elcorteingles/product', true),
			},
			{
				name: 'Get Reviews',
				value: 'reviews',
				action: 'Get el corte ingles reviews',
				description: `El Corte Ingles: A product's customer reviews on elcorteingles.es (no reviewer names). ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/elcorteingles/reviews', true),
			},
			{
				name: 'Get Search Suggestions',
				value: 'suggestions',
				action: 'Get el corte ingles search suggestions',
				description: `El Corte Ingles: The search box suggestions: keywords, brands, categories, products. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/elcorteingles/suggestions'),
			},
			{
				name: 'Get Store Stock',
				value: 'store-stock',
				action: 'Get el corte ingles store stock',
				description: `El Corte Ingles: In stock and pickup flags per store for a province or store list (no unit counts). ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/elcorteingles/store-stock', true),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search el corte ingles products',
				description: `El Corte Ingles: Search products with sort and paging (no filters: use category or brand). ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/elcorteingles/search'),
			},
		],
		default: 'search',
	},
];

export const elcorteinglesFields: INodeProperties[] = [
	{
		displayName: 'Country',
		name: 'elcorteinglesCountry',
		type: 'options',
		default: 'es',
		options: [
			{ name: 'Portugal (elcorteingles.pt)', value: 'pt' },
			{ name: 'Spain (elcorteingles.es)', value: 'es' },
		],
		displayOptions: show([
			'search',
			'product',
			'store-stock',
			'stores',
			'categories',
			'category',
			'brand',
			'deals',
			'suggestions',
		]),
		description:
			'Es (default: elcorteingles.es, Spain, Spanish) or pt (elcorteingles.pt, Portugal, Portuguese). Both EUR.',
		routing: { request: { body: { country: '={{ $value === "es" ? undefined : $value }}' } } },
	},

	// -- Search Products --
	{
		displayName: 'Query',
		name: 'elcorteinglesSearchQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'funda movil',
		displayOptions: show(['search']),
		description: 'Keywords',
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'elcorteinglesSearchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['search']),
		options: [
			{
				displayName: 'Page',
				name: 'elcorteinglesSearchPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 300 },
				description: 'Page (1-300), 12 products per page',
				routing: { request: { body: { page: '={{ $value }}' } } },
			},
			{
				displayName: 'Sort',
				name: 'elcorteinglesSearchSort',
				type: 'options',
				default: 'recommended',
				options: [
					{ name: 'Availability', value: 'availability' },
					{ name: 'Best Sellers', value: 'best_sellers' },
					{ name: 'Discount: High to Low', value: 'discount_desc' },
					{ name: 'Name: A to Z', value: 'name_asc' },
					{ name: 'Name: Z to A', value: 'name_desc' },
					{ name: 'Newest', value: 'newest' },
					{ name: 'Price: High to Low', value: 'price_desc' },
					{ name: 'Price: Low to High', value: 'price_asc' },
					{ name: 'Rating: High to Low', value: 'rating_desc' },
					{ name: 'Recommended', value: 'recommended' },
				],
				description:
					"The site's sort options: recommended, best_sellers, price_asc, price_desc, newest, availability, name_asc, name_desc, discount_desc, rating_desc. Without it: the site's own order.",
				routing: { request: { body: { sort: '={{ $value }}' } } },
			},
		],
	},

	// -- Get Product --
	{
		displayName: 'Product ID',
		name: 'elcorteinglesProductId',
		type: 'string',
		default: '',
		placeholder: 'A200840930',
		displayOptions: show(['product']),
		description:
			'A product ID (items[].ID): A followed by digits, or MP_&lt;seller&gt;_&lt;EAN&gt; for a marketplace item',
		routing: { request: { body: { id: '={{ String($value).trim() || undefined }}' } } },
	},
	{
		displayName: 'Link',
		name: 'elcorteinglesProductUrl',
		type: 'string',
		default: '',
		displayOptions: show(['product']),
		description:
			'A product link from elcorteingles.es or elcorteingles.pt, instead of ID (the link decides the country and, when it carries an EAN, the variant)',
		routing: { request: { body: { url: '={{ String($value).trim() || undefined }}' } } },
	},
	{
		displayName: 'EAN',
		name: 'elcorteinglesProductEan',
		type: 'string',
		default: '',
		placeholder: '8806096707142',
		displayOptions: show(['product']),
		description: "A variant's EAN (variants[].ean) to pick one size or colour",
		routing: { request: { body: { ean: '={{ String($value).trim() || undefined }}' } } },
	},

	// -- Get Store Stock --
	{
		displayName: 'Product ID',
		name: 'elcorteinglesStoreStockId',
		type: 'string',
		default: '',
		placeholder: 'A200840930',
		displayOptions: show(['store-stock']),
		description:
			'A product ID (items[].ID): A followed by digits, or MP_&lt;seller&gt;_&lt;EAN&gt; for a marketplace item',
		routing: { request: { body: { id: '={{ String($value).trim() || undefined }}' } } },
	},
	{
		displayName: 'Link',
		name: 'elcorteinglesStoreStockUrl',
		type: 'string',
		default: '',
		displayOptions: show(['store-stock']),
		description:
			'A product link from elcorteingles.es or elcorteingles.pt, instead of ID (the link decides the country and, when it carries an EAN, the variant)',
		routing: { request: { body: { url: '={{ String($value).trim() || undefined }}' } } },
	},
	{
		displayName: 'EAN',
		name: 'elcorteinglesStoreStockEan',
		type: 'string',
		default: '',
		placeholder: '8806096707142',
		displayOptions: show(['store-stock']),
		description: "A variant's EAN (variants[].ean) to pick one size or colour",
		routing: { request: { body: { ean: '={{ String($value).trim() || undefined }}' } } },
	},
	{
		displayName: 'Province',
		name: 'elcorteinglesStoreStockProvince',
		type: 'string',
		default: '',
		placeholder: '08',
		displayOptions: show(['store-stock']),
		description:
			'Spain: a 2-digit province code (stores[].address.province_code, e.g. 08 Barcelona, 28 Madrid). province or store_ids is required in Spain; Portugal needs neither.',
		routing: { request: { body: { province: '={{ String($value).trim() || undefined }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'elcorteinglesStoreStockOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['store-stock']),
		options: [
			{
				displayName: 'Store IDs',
				name: 'elcorteinglesStoreStockStoreIds',
				type: 'string',
				default: '',
				placeholder: '0974, 0994',
				description:
					'Store IDs (stores[].ID), at most 20, in at most 2 provinces per request; with province: those stores of the province. Comma-separated.',
				routing: {
					request: {
						body: {
							store_ids: '={{ String($value).split(",").map((v) => v.trim()).filter((v) => v) }}',
						},
					},
				},
			},
		],
	},

	// -- Find Stores --
	{
		displayName: 'Additional Options',
		name: 'elcorteinglesStoresOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['stores']),
		options: [
			{
				displayName: 'Province',
				name: 'elcorteinglesStoresProvince',
				type: 'string',
				default: '',
				placeholder: '28',
				description: 'Only the stores of this province (2-digit code, provinces[].code)',
				routing: { request: { body: { province: '={{ String($value).trim() || undefined }}' } } },
			},
		],
	},

	// -- Get Categories --
	{
		displayName: 'Additional Options',
		name: 'elcorteinglesCategoriesOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['categories']),
		options: [
			{
				displayName: 'Depth',
				name: 'elcorteinglesCategoriesDepth',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 6 },
				description: 'How many levels to return (1-6, default 2)',
				routing: { request: { body: { depth: '={{ $value }}' } } },
			},
			{
				displayName: 'Path',
				name: 'elcorteinglesCategoriesPath',
				type: 'string',
				default: '',
				placeholder: '/electronica/',
				description:
					'One branch of the tree (categories[].path). Without it: the whole tree from the top.',
				routing: { request: { body: { path: '={{ String($value).trim() || undefined }}' } } },
			},
		],
	},

	// -- Get Category Products --
	{
		displayName: 'Path',
		name: 'elcorteinglesCategoryPath',
		type: 'string',
		required: true,
		default: '',
		placeholder: '/electronica/tv/',
		displayOptions: show(['category']),
		description:
			'A category path (categories[].path); a path that already carries facet segments (brand::LG/) is taken as is',
		routing: { request: { body: { path: '={{ String($value).trim() }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'elcorteinglesCategoryOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['category']),
		options: [
			{
				displayName: 'Filters',
				name: 'elcorteinglesCategoryFilters',
				type: 'json',
				default: '{}',
				description:
					'The site\'s facets as facet -&gt; values (brand, price, discount, delivery_time, basic_colour, energy_classification, rating, attr.&lt;name&gt;), e.g. { "brand": ["LG"], "discount": ["11-&gt;21"] }; at most 6 facets. Example: {"brand": ["LG"]}.',
				routing: {
					request: {
						body: { filters: '={{ typeof $value === "string" ? JSON.parse($value) : $value }}' },
					},
				},
			},
			{
				displayName: 'Page',
				name: 'elcorteinglesCategoryPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 300 },
				description: 'Page (1-300), 12 products per page',
				routing: { request: { body: { page: '={{ $value }}' } } },
			},
			{
				displayName: 'Sort',
				name: 'elcorteinglesCategorySort',
				type: 'options',
				default: 'recommended',
				options: [
					{ name: 'Availability', value: 'availability' },
					{ name: 'Best Sellers', value: 'best_sellers' },
					{ name: 'Discount: High to Low', value: 'discount_desc' },
					{ name: 'Name: A to Z', value: 'name_asc' },
					{ name: 'Name: Z to A', value: 'name_desc' },
					{ name: 'Newest', value: 'newest' },
					{ name: 'Price: High to Low', value: 'price_desc' },
					{ name: 'Price: Low to High', value: 'price_asc' },
					{ name: 'Rating: High to Low', value: 'rating_desc' },
					{ name: 'Recommended', value: 'recommended' },
				],
				description:
					"The site's sort options: recommended, best_sellers, price_asc, price_desc, newest, availability, name_asc, name_desc, discount_desc, rating_desc. Without it: the site's own order.",
				routing: { request: { body: { sort: '={{ $value }}' } } },
			},
		],
	},

	// -- Get Brand Products --
	{
		displayName: 'Brand',
		name: 'elcorteinglesBrandBrand',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'lg',
		displayOptions: show(['brand']),
		description:
			'A brand slug (items[].brand.slug, e.g. lg, nike, el-corte-ingles) or a /marcas/&lt;brand&gt;/ link',
		routing: { request: { body: { brand: '={{ String($value).trim() }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'elcorteinglesBrandOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['brand']),
		options: [
			{
				displayName: 'Category',
				name: 'elcorteinglesBrandCategory',
				type: 'string',
				default: '',
				placeholder: 'electronica',
				description: 'A category path within the brand (e.g. electronica or /electronica/tv/)',
				routing: { request: { body: { category: '={{ String($value).trim() || undefined }}' } } },
			},
			{
				displayName: 'Filters',
				name: 'elcorteinglesBrandFilters',
				type: 'json',
				default: '{}',
				description:
					'The site\'s facets as facet -&gt; values (brand, price, discount, delivery_time, basic_colour, energy_classification, rating, attr.&lt;name&gt;), e.g. { "brand": ["LG"], "discount": ["11-&gt;21"] }; at most 6 facets. Example: {"brand": ["LG"]}.',
				routing: {
					request: {
						body: { filters: '={{ typeof $value === "string" ? JSON.parse($value) : $value }}' },
					},
				},
			},
			{
				displayName: 'Page',
				name: 'elcorteinglesBrandPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 300 },
				description: 'Page (1-300), 12 products per page',
				routing: { request: { body: { page: '={{ $value }}' } } },
			},
			{
				displayName: 'Sort',
				name: 'elcorteinglesBrandSort',
				type: 'options',
				default: 'recommended',
				options: [
					{ name: 'Availability', value: 'availability' },
					{ name: 'Best Sellers', value: 'best_sellers' },
					{ name: 'Discount: High to Low', value: 'discount_desc' },
					{ name: 'Name: A to Z', value: 'name_asc' },
					{ name: 'Name: Z to A', value: 'name_desc' },
					{ name: 'Newest', value: 'newest' },
					{ name: 'Price: High to Low', value: 'price_desc' },
					{ name: 'Price: Low to High', value: 'price_asc' },
					{ name: 'Rating: High to Low', value: 'rating_desc' },
					{ name: 'Recommended', value: 'recommended' },
				],
				description:
					"The site's sort options: recommended, best_sellers, price_asc, price_desc, newest, availability, name_asc, name_desc, discount_desc, rating_desc. Without it: the site's own order.",
				routing: { request: { body: { sort: '={{ $value }}' } } },
			},
		],
	},

	// -- Get Deals --
	{
		displayName: 'Category',
		name: 'elcorteinglesDealsCategory',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'electronica',
		displayOptions: show(['deals']),
		description: 'A category path (e.g. electronica, hogar, /electronica/tv/)',
		routing: { request: { body: { category: '={{ String($value).trim() }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'elcorteinglesDealsOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['deals']),
		options: [
			{
				displayName: 'Page',
				name: 'elcorteinglesDealsPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 300 },
				description: 'Page (1-300), 12 products per page',
				routing: { request: { body: { page: '={{ $value }}' } } },
			},
			{
				displayName: 'Sort',
				name: 'elcorteinglesDealsSort',
				type: 'options',
				default: 'recommended',
				options: [
					{ name: 'Availability', value: 'availability' },
					{ name: 'Best Sellers', value: 'best_sellers' },
					{ name: 'Discount: High to Low', value: 'discount_desc' },
					{ name: 'Name: A to Z', value: 'name_asc' },
					{ name: 'Name: Z to A', value: 'name_desc' },
					{ name: 'Newest', value: 'newest' },
					{ name: 'Price: High to Low', value: 'price_desc' },
					{ name: 'Price: Low to High', value: 'price_asc' },
					{ name: 'Rating: High to Low', value: 'rating_desc' },
					{ name: 'Recommended', value: 'recommended' },
				],
				description:
					"The site's sort options: recommended, best_sellers, price_asc, price_desc, newest, availability, name_asc, name_desc, discount_desc, rating_desc. Without it: the site's own order.",
				routing: { request: { body: { sort: '={{ $value }}' } } },
			},
		],
	},

	// -- Get Search Suggestions --
	{
		displayName: 'Term',
		name: 'elcorteinglesSuggestionsTerm',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'zapatillas',
		displayOptions: show(['suggestions']),
		description: 'What a visitor has typed in the search box',
		routing: { request: { body: { term: '={{ String($value).trim() }}' } } },
	},

	// -- Get Reviews --
	{
		displayName: 'Product ID',
		name: 'elcorteinglesReviewsId',
		type: 'string',
		default: '',
		placeholder: 'A200840930',
		displayOptions: show(['reviews']),
		description: 'An El Corte Inglés product ID (items[].ID, A followed by digits)',
		routing: { request: { body: { id: '={{ String($value).trim() || undefined }}' } } },
	},
	{
		displayName: 'Link',
		name: 'elcorteinglesReviewsUrl',
		type: 'string',
		default: '',
		displayOptions: show(['reviews']),
		description: 'An elcorteingles.es product link, instead of ID',
		routing: { request: { body: { url: '={{ String($value).trim() || undefined }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'elcorteinglesReviewsOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['reviews']),
		options: [
			{
				displayName: 'Page',
				name: 'elcorteinglesReviewsPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 500 },
				description: 'Page: 1 has the 8 newest reviews, every later page 30',
				routing: { request: { body: { page: '={{ $value }}' } } },
			},
		],
	},
];
