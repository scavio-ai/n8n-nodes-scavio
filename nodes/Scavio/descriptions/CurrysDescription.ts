import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['currys'], operation, ...extra },
});

// Currys (currys.co.uk, GBP, country gb; currys.ie, EUR, country ie), 7 operations. Credits: 1 credit a call; search_currys 2; credits_used is the truth. Every operation carries a 180s timeout.
// emptyBody: a base body {} so operations with only optional inputs still post JSON.
const request = (url: string, emptyBody = false) => ({
	request: { method: 'POST' as const, url, timeout: 180000, ...(emptyBody ? { body: {} } : {}) },
});

const BILL = 'Failed calls and refused inputs are not charged; a not-found is charged.';

export const currysOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['currys'] } },
		options: [
			{
				name: 'Find Stores',
				value: 'stores',
				action: 'Find currys stores',
				description: `Currys: Stores near a latitude / longitude: address, hours, services. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/currys/stores'),
			},
			{
				name: 'Get Categories',
				value: 'categories',
				action: 'Get currys categories',
				description: `Currys: The category menu. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/currys/categories', true),
			},
			{
				name: 'Get Category Products',
				value: 'category',
				action: 'Get currys category products',
				description: `Currys: A category path, brand page or deals page, with the same filters as search. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/currys/category'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a currys product',
				description:
					'Currys: One product by 8-digit ID or link: price, was price with its date window, specs, delivery rates. , Costs 1 credit.',
				routing: request('/api/v1/currys/product', true),
			},
			{
				name: 'Get Reviews',
				value: 'reviews',
				action: 'Get currys reviews',
				description: `Currys: A product's customer reviews with sort and paging (no reviewer names). ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/currys/reviews', true),
			},
			{
				name: 'Get Search Suggestions',
				value: 'suggestions',
				action: 'Get currys search suggestions',
				description: `Currys: The search box suggestions: categories and products. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/currys/suggestions'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search currys products',
				description: `Currys: Search products: price, was price and save text as shown by Currys, rating, filters. ${BILL} Costs 2 credits.`,
				routing: request('/api/v1/currys/search'),
			},
		],
		default: 'search',
	},
];

export const currysFields: INodeProperties[] = [
	{
		displayName: 'Country',
		name: 'currysCountry',
		type: 'options',
		default: 'gb',
		options: [
			{ name: 'Ireland (currys.ie, EUR)', value: 'ie' },
			{ name: 'United Kingdom (currys.co.uk, GBP)', value: 'gb' },
		],
		displayOptions: show([
			'search',
			'category',
			'product',
			'reviews',
			'stores',
			'suggestions',
			'categories',
		]),
		description: 'Gb (default; currys.co.uk, GBP) or ie (currys.ie, EUR)',
		routing: { request: { body: { country: '={{ $value === "gb" ? undefined : $value }}' } } },
	},

	// -- Search Products --
	{
		displayName: 'Query',
		name: 'currysSearchQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'samsung galaxy buds',
		displayOptions: show(['search']),
		description: 'Keywords, as typed in the Currys search box',
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'currysSearchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['search']),
		options: [
			{
				displayName: 'Brand',
				name: 'currysSearchBrand',
				type: 'string',
				default: '',
				placeholder: 'SAMSUNG',
				description:
					'A brand as the brand facet writes it (facets[] key by-brand, values[].value, e.g. SAMSUNG)',
				routing: { request: { body: { brand: '={{ String($value).trim() || undefined }}' } } },
			},
			{
				displayName: 'Filters',
				name: 'currysSearchFilters',
				type: 'json',
				default: '[]',
				description:
					'Other facet values: {param, value} from facets[].param and facets[].values[].value (e.g. {param: "searchFilter14", value: "8 kg"}), one value per facet, at most 6',
				routing: {
					request: {
						body: { filters: '={{ typeof $value === "string" ? JSON.parse($value) : $value }}' },
					},
				},
			},
			{
				displayName: 'Maximum Price',
				name: 'currysSearchPriceMax',
				type: 'number',
				default: 400,
				typeOptions: { numberPrecision: 2 },
				description: "Highest price in the market's currency (GBP / EUR)",
				routing: { request: { body: { price_max: '={{ $value }}' } } },
			},
			{
				displayName: 'Minimum Price',
				name: 'currysSearchPriceMin',
				type: 'number',
				default: 100,
				typeOptions: { numberPrecision: 2 },
				description: "Lowest price in the market's currency (GBP / EUR)",
				routing: { request: { body: { price_min: '={{ $value }}' } } },
			},
			{
				displayName: 'Minimum Rating',
				name: 'currysSearchMinRating',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 5 },
				description: 'Customer rating of at least this many stars (1-5)',
				routing: { request: { body: { min_rating: '={{ $value }}' } } },
			},
			{
				displayName: 'Page',
				name: 'currysSearchPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 200 },
				description: 'Page (1-200)',
				routing: { request: { body: { page: '={{ $value }}' } } },
			},
			{
				displayName: 'Page Size',
				name: 'currysSearchPageSize',
				type: 'options',
				default: 20,
				options: [
					{ name: '20', value: 20 },
					{ name: '30', value: 30 },
					{ name: '50', value: 50 },
				],
				description: 'Products per page: 20 (default), 30 or 50',
				routing: { request: { body: { page_size: '={{ $value }}' } } },
			},
			{
				displayName: 'Sort',
				name: 'currysSearchSort',
				type: 'options',
				default: 'best_match',
				options: [
					{ name: 'Best Match', value: 'best_match' },
					{ name: 'Newest', value: 'newest' },
					{ name: 'Price: High to Low', value: 'price_desc' },
					{ name: 'Price: Low to High', value: 'price_asc' },
					{ name: 'Rating', value: 'rating' },
				],
				description:
					"Best_match, price_asc, price_desc, rating (customer rating) or newest. Without it: the site's own order.",
				routing: { request: { body: { sort: '={{ $value }}' } } },
			},
			{
				displayName: 'Type',
				name: 'currysSearchType',
				type: 'string',
				default: '',
				placeholder: 'Smart TVs',
				description:
					'A product type as the type facet writes it (facets[] key type, values[].value)',
				routing: { request: { body: { type: '={{ String($value).trim() || undefined }}' } } },
			},
		],
	},

	// -- Get Category Products --
	{
		displayName: 'Category',
		name: 'currysCategoryCategory',
		type: 'string',
		required: true,
		default: '',
		placeholder: '/computing/laptops/laptops',
		displayOptions: show(['category']),
		description:
			'A listing path (categories groups[].categories[].path, search facets browse-by-category values[].value) or a currys.co.uk / currys.ie listing link. Brand pages (/tv-and-audio/televisions/tvs/sony) and deal pages (/epic-deals/tvs-epic-deals) work too.',
		routing: { request: { body: { category: '={{ String($value).trim() }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'currysCategoryOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['category']),
		options: [
			{
				displayName: 'Brand',
				name: 'currysCategoryBrand',
				type: 'string',
				default: '',
				placeholder: 'SAMSUNG',
				description:
					'A brand as the brand facet writes it (facets[] key by-brand, values[].value, e.g. SAMSUNG)',
				routing: { request: { body: { brand: '={{ String($value).trim() || undefined }}' } } },
			},
			{
				displayName: 'Filters',
				name: 'currysCategoryFilters',
				type: 'json',
				default: '[]',
				description:
					'Other facet values: {param, value} from facets[].param and facets[].values[].value (e.g. {param: "searchFilter14", value: "8 kg"}), one value per facet, at most 6',
				routing: {
					request: {
						body: { filters: '={{ typeof $value === "string" ? JSON.parse($value) : $value }}' },
					},
				},
			},
			{
				displayName: 'Maximum Price',
				name: 'currysCategoryPriceMax',
				type: 'number',
				default: 400,
				typeOptions: { numberPrecision: 2 },
				description: "Highest price in the market's currency (GBP / EUR)",
				routing: { request: { body: { price_max: '={{ $value }}' } } },
			},
			{
				displayName: 'Minimum Price',
				name: 'currysCategoryPriceMin',
				type: 'number',
				default: 100,
				typeOptions: { numberPrecision: 2 },
				description: "Lowest price in the market's currency (GBP / EUR)",
				routing: { request: { body: { price_min: '={{ $value }}' } } },
			},
			{
				displayName: 'Minimum Rating',
				name: 'currysCategoryMinRating',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 5 },
				description: 'Customer rating of at least this many stars (1-5)',
				routing: { request: { body: { min_rating: '={{ $value }}' } } },
			},
			{
				displayName: 'Page',
				name: 'currysCategoryPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 200 },
				description: 'Page (1-200)',
				routing: { request: { body: { page: '={{ $value }}' } } },
			},
			{
				displayName: 'Page Size',
				name: 'currysCategoryPageSize',
				type: 'options',
				default: 20,
				options: [
					{ name: '20', value: 20 },
					{ name: '30', value: 30 },
					{ name: '50', value: 50 },
				],
				description: 'Products per page: 20 (default), 30 or 50',
				routing: { request: { body: { page_size: '={{ $value }}' } } },
			},
			{
				displayName: 'Sort',
				name: 'currysCategorySort',
				type: 'options',
				default: 'best_match',
				options: [
					{ name: 'Best Match', value: 'best_match' },
					{ name: 'Newest', value: 'newest' },
					{ name: 'Price: High to Low', value: 'price_desc' },
					{ name: 'Price: Low to High', value: 'price_asc' },
					{ name: 'Rating', value: 'rating' },
				],
				description:
					"Best_match, price_asc, price_desc, rating (customer rating) or newest. Without it: the site's own order.",
				routing: { request: { body: { sort: '={{ $value }}' } } },
			},
			{
				displayName: 'Type',
				name: 'currysCategoryType',
				type: 'string',
				default: '',
				placeholder: 'Smart TVs',
				description:
					'A product type as the type facet writes it (facets[] key type, values[].value)',
				routing: { request: { body: { type: '={{ String($value).trim() || undefined }}' } } },
			},
		],
	},

	// -- Get Product --
	{
		displayName: 'Product ID',
		name: 'currysProductId',
		type: 'string',
		default: '',
		placeholder: '10274386',
		displayOptions: show(['product']),
		description: 'An 8-digit Currys product ID (items[].ID). ID or URL is required.',
		routing: { request: { body: { id: '={{ String($value).trim() || undefined }}' } } },
	},
	{
		displayName: 'Link',
		name: 'currysProductUrl',
		type: 'string',
		default: '',
		displayOptions: show(['product']),
		description:
			'A currys.co.uk or currys.ie product link, instead of ID (the link decides the market)',
		routing: { request: { body: { url: '={{ String($value).trim() || undefined }}' } } },
	},

	// -- Get Reviews --
	{
		displayName: 'Product ID',
		name: 'currysReviewsId',
		type: 'string',
		default: '',
		placeholder: '10274386',
		displayOptions: show(['reviews']),
		description: 'An 8-digit Currys product ID. ID or URL is required.',
		routing: { request: { body: { id: '={{ String($value).trim() || undefined }}' } } },
	},
	{
		displayName: 'Link',
		name: 'currysReviewsUrl',
		type: 'string',
		default: '',
		displayOptions: show(['reviews']),
		description: 'A currys.co.uk or currys.ie product link, instead of ID',
		routing: { request: { body: { url: '={{ String($value).trim() || undefined }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'currysReviewsOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['reviews']),
		options: [
			{
				displayName: 'Page',
				name: 'currysReviewsPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 500 },
				description: 'Page (1-500)',
				routing: { request: { body: { page: '={{ $value }}' } } },
			},
			{
				displayName: 'Page Size',
				name: 'currysReviewsPageSize',
				type: 'options',
				default: 20,
				options: [
					{ name: '20', value: 20 },
					{ name: '50', value: 50 },
				],
				description: 'Reviews per page: 20 (default) or 50',
				routing: { request: { body: { page_size: '={{ $value }}' } } },
			},
			{
				displayName: 'Sort',
				name: 'currysReviewsSort',
				type: 'options',
				default: 'newest',
				options: [
					{ name: 'Highest Rating', value: 'highest_rating' },
					{ name: 'Lowest Rating', value: 'lowest_rating' },
					{ name: 'Newest', value: 'newest' },
				],
				description: 'Newest (default), highest_rating or lowest_rating',
				routing: { request: { body: { sort: '={{ $value }}' } } },
			},
		],
	},

	// -- Find Stores --
	{
		displayName: 'Latitude',
		name: 'currysStoresLat',
		type: 'number',
		required: true,
		default: 53.4794,
		typeOptions: { numberPrecision: 6 },
		displayOptions: show(['stores']),
		description: 'Latitude in decimal degrees',
		routing: { request: { body: { lat: '={{ $value }}' } } },
	},
	{
		displayName: 'Longitude',
		name: 'currysStoresLng',
		type: 'number',
		required: true,
		default: -2.2453,
		typeOptions: { numberPrecision: 6 },
		displayOptions: show(['stores']),
		description: 'Longitude in decimal degrees',
		routing: { request: { body: { lng: '={{ $value }}' } } },
	},

	// -- Get Search Suggestions --
	{
		displayName: 'Query',
		name: 'currysSuggestionsQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'iphone',
		displayOptions: show(['suggestions']),
		description: 'What a visitor has typed in the search box',
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},

	// -- Get Categories --
];
