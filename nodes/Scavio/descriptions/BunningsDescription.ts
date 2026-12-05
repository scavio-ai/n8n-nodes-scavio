import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['bunnings'], operation, ...extra },
});

// Bunnings (Australia and New Zealand's largest home improvement and hardware chain; Country au, AUD, default, or nz,
// NZD), 11 operations, 1 credit each; Get Store Stock 1 per store answered; credits_used is the truth. Prices follow the
// store's pricing region. Find Stores, Get Reviews and Get Search Suggestions take about 15-50 s, so every operation
// carries a 180s timeout.
// emptyBody: a base body {} so operations with only optional inputs still post JSON.
const request = (url: string, emptyBody = false) => ({
	request: { method: 'POST' as const, url, timeout: 180000, ...(emptyBody ? { body: {} } : {}) },
});

const trimmed = '={{ String($value).trim() || undefined }}';

const SITE =
	"Bunnings (bunnings.com.au and bunnings.co.nz, Australia and New Zealand's largest home improvement and hardware chain)";
const STORE =
	"Prices follow the store's pricing region and stock the store: with a Store ID the answer is that store's, without it the store Bunnings picks for a new visitor (6400 Mentone in Australia, 9489 Lyall Bay in New Zealand).";
const NO_WAS = "Bunnings shows no was price: offers are Bunnings' own promotion labels, returned verbatim.";
const ROW =
	'item number, title, brand, brand slug, price, unit price, offers (promotion labels), campaign dates, rating, rating count, sponsored, bestseller, new arrival, availability, category, URL and image';
const BILL = 'Failed calls and refused inputs are not charged; a not-found is charged.';

const countryField = (operations: string[]): INodeProperties => ({
	displayName: 'Country',
	name: 'bunningsCountry',
	type: 'options',
	default: 'au',
	options: [
		{ name: 'Australia (AUD)', value: 'au' },
		{ name: 'New Zealand (NZD)', value: 'nz' },
	],
	displayOptions: show(operations),
	description: 'The Bunnings site: bunnings.com.au or bunnings.co.nz. A Bunnings link sets it.',
	routing: { request: { body: { country: '={{ $value === "au" ? undefined : $value }}' } } },
});

const storeIdOption = (name: string): INodeProperties => ({
	displayName: 'Store ID',
	name,
	type: 'string',
	default: '',
	placeholder: '2435',
	description:
		"A Bunnings store code from Find Stores (6400 Mentone, 2435 Joondalup, 9531 Queenstown). Prices are that store's pricing region; stock is that store's.",
	routing: { request: { body: { store_id: trimmed } } },
});

const pageOption = (name: string): INodeProperties => ({
	displayName: 'Page',
	name,
	type: 'number',
	default: 1,
	typeOptions: { minValue: 1, maxValue: 100 },
	description: 'Page, 1-100 (36 products a page)',
	routing: { request: { body: { page: '={{ $value > 1 ? $value : undefined }}' } } },
});

const sortOption = (name: string): INodeProperties => ({
	displayName: 'Sort',
	name,
	type: 'options',
	default: 'relevance',
	options: [
		{ name: 'Name: A to Z', value: 'name_asc' },
		{ name: 'Name: Z to A', value: 'name_desc' },
		{ name: 'Newest', value: 'newest' },
		{ name: 'Oldest', value: 'oldest' },
		{ name: 'Price: High to Low', value: 'price_desc' },
		{ name: 'Price: Low to High', value: 'price_asc' },
		{ name: 'Rating: High to Low', value: 'rating_desc' },
		{ name: 'Rating: Low to High', value: 'rating_asc' },
		{ name: 'Relevance', value: 'relevance' },
	],
	description: 'Result order',
	routing: { request: { body: { sort: '={{ $value === "relevance" ? undefined : $value }}' } } },
});

const brandOption = (name: string): INodeProperties => ({
	displayName: 'Brand Filter',
	name,
	type: 'string',
	default: '',
	placeholder: 'Ozito',
	description: 'Products of this brand (facets.brands[].value)',
	routing: { request: { body: { brand: trimmed } } },
});

const offerOption = (name: string): INodeProperties => ({
	displayName: 'Offer Filter',
	name,
	type: 'string',
	default: '',
	placeholder: 'Redemption Offer',
	description: 'Products carrying this Bunnings promotion label (facets.offers[].value)',
	routing: { request: { body: { offer: trimmed } } },
});

const productRef = (operations: string[]): INodeProperties[] => [
	{
		displayName: 'Look Up By',
		name: 'bunningsLookupBy',
		type: 'options',
		default: 'item_number',
		options: [
			{ name: 'Item Number', value: 'item_number' },
			{ name: 'Product Link', value: 'url' },
		],
		displayOptions: show(operations),
		description: 'Whether to send a Bunnings item number or a Bunnings product link',
	},
	{
		displayName: 'Item Number',
		name: 'bunningsItemNumber',
		type: 'string',
		required: true,
		default: '',
		placeholder: '0299323',
		displayOptions: show(operations, { bunningsLookupBy: ['item_number'] }),
		routing: { request: { body: { item_number: '={{ String($value).trim() }}' } } },
		description: 'A Bunnings item number (I/N, items[].item_number); leading zeros count',
	},
	{
		displayName: 'Product Link',
		name: 'bunningsProductUrl',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'https://www.bunnings.com.au/...',
		displayOptions: show(operations, { bunningsLookupBy: ['url'] }),
		routing: { request: { body: { url: '={{ String($value).trim() }}' } } },
		description: 'A bunnings.com.au or bunnings.co.nz product link (sets the country)',
	},
];

export const bunningsOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['bunnings'] } },
		options: [
			{
				name: 'Find Stores',
				value: 'stores',
				action: 'Find bunnings stores',
				description: `Every store on the Bunnings store locator for one country, filtered by state, suburb, or nearest a postcode (one a store lists) or a latitude and longitude: store ID, name, format, pricing region, address, phone, coordinates, distance, hours and services. Takes about 15-50 seconds. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/bunnings/stores', true),
			},
			{
				name: 'Get Brand Products',
				value: 'brand',
				action: 'Get bunnings brand products',
				description: `One brand's products on ${SITE} by brand slug or brand link, with paging and sorts: total, has_more and items (${ROW}). ${STORE} ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/bunnings/brand'),
			},
			{
				name: 'Get Categories',
				value: 'categories',
				action: 'Get bunnings categories',
				description: `The department menu of ${SITE} with its categories; paths feed Get Category Products. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/bunnings/categories', true),
			},
			{
				name: 'Get Category Products',
				value: 'category',
				action: 'Get bunnings category products',
				description: `One category of ${SITE} by path, with paging, sorts and the brand and offer filters: total, has_more, items (${ROW}) and its sub-categories. A department (a top-level path such as /tools) has no product list on Bunnings: the answer lists its children. ${STORE} ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/bunnings/category'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a bunnings product',
				description: `One product of ${SITE} by item number or link: price at the store, exact in-store units, aisle and bay, click and collect and delivery availability, specs, manuals, warranty, rating and variants. ${STORE} ${NO_WAS} ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/bunnings/product'),
			},
			{
				name: 'Get Reviews',
				value: 'reviews',
				action: 'Get bunnings reviews',
				description: `Customer reviews of one product on ${SITE}, newest first (page 1 up to 36, later pages up to 30): rating, title, text, date, verified purchaser, recommended, pros, cons and helpful votes, with the rating distribution. No reviewer names or locations. Takes about 15-50 seconds. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/bunnings/reviews'),
			},
			{
				name: 'Get Search Suggestions',
				value: 'suggestions',
				action: 'Get bunnings search suggestions',
				description: `The search terms the Bunnings search box suggests for text typed, on ${SITE}. Takes about 15-50 seconds. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/bunnings/suggestions'),
			},
			{
				name: 'Get Specials',
				value: 'specials',
				action: 'Get bunnings specials',
				description: `Products Bunnings labels with one promotion (Redemption Offer, Bulk Pack, New Arrival...) inside a category or a search, on ${SITE}: items (${ROW}). ${NO_WAS} ${STORE} ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/bunnings/specials'),
			},
			{
				name: 'Get Store',
				value: 'store',
				action: 'Get a bunnings store',
				description: `One Bunnings store by store code or link: name, format, pricing region, address, phone, coordinates, time zone, opening hours, services and click and collect, delivery and drive and collect flags. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/bunnings/store'),
			},
			{
				name: 'Get Store Stock',
				value: 'stock',
				action: 'Get bunnings store stock',
				description: `One product at up to 10 Bunnings stores of one market, from ${SITE}: per store, in the order sent, the price for its pricing region, exact in-store units, stock status, aisle and bay, and click and collect and delivery availability. ${BILL} Costs 1 credit per store answered.`,
				routing: request('/api/v1/bunnings/stock'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search bunnings products',
				description: `Search the products of ${SITE} by keywords, with paging, nine sorts and the brand and offer filters: total, has_more and items (${ROW}). ${STORE} ${NO_WAS} ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/bunnings/search'),
			},
		],
		default: 'search',
	},
];

export const bunningsFields: INodeProperties[] = [
	countryField([
		'search',
		'product',
		'stock',
		'category',
		'categories',
		'brand',
		'specials',
		'store',
		'stores',
		'reviews',
		'suggestions',
	]),

	// -- Search Products --
	{
		displayName: 'Query',
		name: 'bunningsQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'cordless drill',
		displayOptions: show(['search']),
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
		description: 'Keywords',
	},
	{
		displayName: 'Additional Options',
		name: 'bunningsSearchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['search']),
		options: [
			brandOption('bunningsSearchBrand'),
			offerOption('bunningsSearchOffer'),
			pageOption('bunningsSearchPage'),
			sortOption('bunningsSearchSort'),
			storeIdOption('bunningsSearchStoreId'),
		],
	},

	// -- Product reference: Get Product, Get Store Stock, Get Reviews --
	...productRef(['product', 'stock', 'reviews']),
	{
		displayName: 'Additional Options',
		name: 'bunningsProductOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['product']),
		options: [storeIdOption('bunningsProductStoreId')],
	},

	// -- Get Store Stock --
	{
		displayName: 'Store IDs',
		name: 'bunningsStoreIds',
		type: 'string',
		required: true,
		default: '',
		placeholder: '6400, 2435, 2325',
		displayOptions: show(['stock']),
		routing: {
			request: { body: { store_ids: '={{ String($value).split(",").map(s => s.trim()).filter(Boolean) }}' } },
		},
		description: '1-10 Bunnings store codes of one market, comma-separated',
	},

	// -- Get Category Products --
	{
		displayName: 'Category',
		name: 'bunningsCategory',
		type: 'string',
		required: true,
		default: '',
		placeholder: '/tools/power-tools/drills',
		displayOptions: show(['category']),
		routing: { request: { body: { category: '={{ String($value).trim() }}' } } },
		description: 'A category path from Get Categories, or a Bunnings category link',
	},
	{
		displayName: 'Additional Options',
		name: 'bunningsCategoryOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['category']),
		options: [
			brandOption('bunningsCategoryBrand'),
			offerOption('bunningsCategoryOffer'),
			pageOption('bunningsCategoryPage'),
			sortOption('bunningsCategorySort'),
			storeIdOption('bunningsCategoryStoreId'),
		],
	},

	// -- Get Brand Products --
	{
		displayName: 'Brand',
		name: 'bunningsBrand',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'ozito-pxc',
		displayOptions: show(['brand']),
		routing: { request: { body: { brand: '={{ String($value).trim() }}' } } },
		description: 'A brand slug (items[].brand_slug) or a Bunnings brand link',
	},
	{
		displayName: 'Additional Options',
		name: 'bunningsBrandOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['brand']),
		options: [
			pageOption('bunningsBrandPage'),
			sortOption('bunningsBrandSort'),
			storeIdOption('bunningsBrandStoreId'),
		],
	},

	// -- Get Specials --
	{
		displayName: 'Offer',
		name: 'bunningsSpecialsOffer',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'Redemption Offer',
		displayOptions: show(['specials']),
		routing: { request: { body: { offer: '={{ String($value).trim() }}' } } },
		description: 'A Bunnings promotion label as the site writes it (facets.offers[].value: Redemption Offer, Bulk Pack, New Arrival)',
	},
	{
		displayName: 'Within',
		name: 'bunningsSpecialsWithin',
		type: 'options',
		default: 'category',
		options: [
			{ name: 'Category', value: 'category' },
			{ name: 'Search', value: 'query' },
		],
		displayOptions: show(['specials']),
		description: 'Whether to look for the offer inside a category or a search',
	},
	{
		displayName: 'Category',
		name: 'bunningsSpecialsCategory',
		type: 'string',
		required: true,
		default: '',
		placeholder: '/tools/power-tools',
		displayOptions: show(['specials'], { bunningsSpecialsWithin: ['category'] }),
		routing: { request: { body: { category: '={{ String($value).trim() }}' } } },
		description: 'A category path (not a department path)',
	},
	{
		displayName: 'Query',
		name: 'bunningsSpecialsQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'drill',
		displayOptions: show(['specials'], { bunningsSpecialsWithin: ['query'] }),
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
		description: 'Keywords',
	},
	{
		displayName: 'Additional Options',
		name: 'bunningsSpecialsOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['specials']),
		options: [
			brandOption('bunningsSpecialsBrand'),
			pageOption('bunningsSpecialsPage'),
			sortOption('bunningsSpecialsSort'),
			storeIdOption('bunningsSpecialsStoreId'),
		],
	},

	// -- Get Store --
	{
		displayName: 'Look Up By',
		name: 'bunningsStoreLookupBy',
		type: 'options',
		default: 'store_id',
		options: [
			{ name: 'Store ID', value: 'store_id' },
			{ name: 'Store Link', value: 'url' },
		],
		displayOptions: show(['store']),
		description: 'Whether to send a Bunnings store code or a Bunnings store link',
	},
	{
		displayName: 'Store ID',
		name: 'bunningsStoreId',
		type: 'string',
		required: true,
		default: '',
		placeholder: '2435',
		displayOptions: show(['store'], { bunningsStoreLookupBy: ['store_id'] }),
		routing: { request: { body: { store_id: '={{ String($value).trim() }}' } } },
		description: 'A Bunnings store code (Find Stores stores[].store_id)',
	},
	{
		displayName: 'Store Link',
		name: 'bunningsStoreUrl',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'https://www.bunnings.com.au/stores/wa/joondalup',
		displayOptions: show(['store'], { bunningsStoreLookupBy: ['url'] }),
		routing: { request: { body: { url: '={{ String($value).trim() }}' } } },
		description: 'A bunnings.com.au or bunnings.co.nz store page link',
	},

	// -- Find Stores --
	{
		displayName: 'Additional Options',
		name: 'bunningsStoresOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['stores']),
		options: [
			{
				displayName: 'Latitude',
				name: 'bunningsStoresLatitude',
				type: 'number',
				default: 0,
				typeOptions: { numberPrecision: 6 },
				description: 'With Longitude: the stores nearest this point, with their distance',
				routing: { request: { body: { latitude: '={{ $value === 0 ? undefined : $value }}' } } },
			},
			{
				displayName: 'Limit',
				name: 'bunningsStoresLimit',
				type: 'number',
				default: 50,
				typeOptions: { minValue: 1, maxValue: 400 },
				description: 'Max number of results to return',
				routing: { request: { body: { limit: '={{ $value }}' } } },
			},
			{
				displayName: 'Longitude',
				name: 'bunningsStoresLongitude',
				type: 'number',
				default: 0,
				typeOptions: { numberPrecision: 6 },
				description: 'With Latitude',
				routing: { request: { body: { longitude: '={{ $value === 0 ? undefined : $value }}' } } },
			},
			{
				displayName: 'Postcode',
				name: 'bunningsStoresPostcode',
				type: 'string',
				default: '',
				placeholder: '3194',
				description:
					"A 4-digit postcode a store lists: the stores nearest that store. For any other place use a latitude and longitude.",
				routing: { request: { body: { postcode: trimmed } } },
			},
			{
				displayName: 'State or Region',
				name: 'bunningsStoresState',
				type: 'string',
				default: '',
				placeholder: 'wa',
				description: "Australia: act, nsw, nt, qld, sa, tas, vic or wa. New Zealand: the store's region as Find Stores lists it.",
				routing: { request: { body: { state: trimmed } } },
			},
			{
				displayName: 'Suburb',
				name: 'bunningsStoresSuburb',
				type: 'string',
				default: '',
				description: 'Stores whose suburb or name contains this (accents and case ignored)',
				routing: { request: { body: { suburb: trimmed } } },
			},
		],
	},

	// -- Get Reviews --
	{
		displayName: 'Additional Options',
		name: 'bunningsReviewsOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['reviews']),
		options: [
			{
				displayName: 'Page',
				name: 'bunningsReviewsPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 8 },
				description: 'Page, 1-8 (newest first)',
				routing: { request: { body: { page: '={{ $value > 1 ? $value : undefined }}' } } },
			},
		],
	},

	// -- Get Search Suggestions --
	{
		displayName: 'Query',
		name: 'bunningsSuggestionsQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'pressure wa',
		displayOptions: show(['suggestions']),
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
		description: "The text typed so far, 2-60 characters (letters, digits, spaces and & ' . , + - /).",
	},
];
