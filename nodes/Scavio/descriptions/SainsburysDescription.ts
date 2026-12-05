import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['sainsburys'], operation, ...extra },
});

// Sainsbury's (sainsburys.co.uk online groceries, one of the UK's largest supermarket chains; GBP), 9 operations, 1
// credit each; credits_used is the truth. Every operation carries a 180s timeout.
// emptyBody: a base body {} so operations with only optional inputs (or none) still post JSON.
const request = (url: string, emptyBody = false) => ({
	request: { method: 'POST' as const, url, timeout: 180000, ...(emptyBody ? { body: {} } : {}) },
});

const SITE = "Sainsbury's online groceries (sainsburys.co.uk, one of the UK's largest supermarket chains; prices in GBP)";
const ITEM =
	'product_uid, slug, name, URL, image, EANs, price, unit price, the Nectar Price with its dates, was price, promotions with their dates, availability, labels and rating';
const NECTAR = "Nectar Prices need a Nectar card; they are listed as shown by Sainsbury's, with their dates.";
const NATIONAL = "The online price is national (no store or postcode prices).";
const BILL = 'Failed calls and refused inputs are not charged; a not-found is charged.';

const pageOption = (name: string): INodeProperties => ({
	displayName: 'Page',
	name,
	type: 'number',
	default: 1,
	typeOptions: { minValue: 1, maxValue: 200 },
	description: 'Page, 1-based; total_pages says how deep the list goes',
	routing: { request: { body: { page: '={{ $value > 1 ? $value : undefined }}' } } },
});

const pageSizeOption = (name: string): INodeProperties => ({
	displayName: 'Products per Page',
	name,
	type: 'options',
	default: 30,
	options: [
		{ name: '30', value: 30 },
		{ name: '60', value: 60 },
		{ name: '90', value: 90 },
	],
	description: 'How many products each page holds',
	routing: { request: { body: { page_size: '={{ $value === 30 ? undefined : $value }}' } } },
});

const sortOption = (name: string): INodeProperties => ({
	displayName: 'Sort',
	name,
	type: 'options',
	default: 'relevance',
	options: [
		{ name: 'Price: High to Low', value: 'price_desc' },
		{ name: 'Price: Low to High', value: 'price_asc' },
		{ name: 'Rating', value: 'rating' },
		{ name: 'Relevance', value: 'relevance' },
	],
	description: "Result order (the site's own four)",
	routing: { request: { body: { sort: '={{ $value === "relevance" ? undefined : $value }}' } } },
});

const productRef = (operations: string[]): INodeProperties[] => [
	{
		displayName: 'Look Up By',
		name: 'sainsburysLookupBy',
		type: 'options',
		default: 'slug',
		options: [
			{ name: 'Product ID', value: 'product_uid' },
			{ name: 'Product Link', value: 'url' },
			{ name: 'Slug', value: 'slug' },
		],
		displayOptions: show(operations),
		description: "Whether to send the product link's last part (slug), a Sainsbury's product ID or a product link",
	},
	{
		displayName: 'Slug',
		name: 'sainsburysSlug',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'sainsburys-british-semi-skimmed-milk-2-27l-4-pint',
		displayOptions: show(operations, { sainsburysLookupBy: ['slug'] }),
		routing: { request: { body: { slug: '={{ String($value).trim() }}' } } },
		description: "The product link's last part (items[].slug)",
	},
	{
		displayName: 'Product ID',
		name: 'sainsburysProductUid',
		type: 'string',
		required: true,
		default: '',
		placeholder: '357937',
		displayOptions: show(operations, { sainsburysLookupBy: ['product_uid'] }),
		routing: { request: { body: { product_uid: '={{ String($value).trim() }}' } } },
		description: "A Sainsbury's product ID (items[].product_uid)",
	},
	{
		displayName: 'Product Link',
		name: 'sainsburysProductUrl',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'https://www.sainsburys.co.uk/gol-ui/product/...',
		displayOptions: show(operations, { sainsburysLookupBy: ['url'] }),
		routing: { request: { body: { url: '={{ String($value).trim() }}' } } },
		description: "A sainsburys.co.uk product link (/gol-ui/product/)",
	},
];

export const sainsburysOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['sainsburys'] } },
		options: [
			{
				name: 'Find Stores',
				value: 'stores',
				action: 'Find sainsburys stores',
				description: `Sainsbury's supermarkets and Local stores within 15 miles of a latitude and longitude (there is no postcode input), nearest first, 25 a page: store code, name, type, address, the store's business phone line, coordinates, distance, open now, opening and holiday hours, facilities and the shops inside it. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/sainsburys/stores'),
			},
			{
				name: 'Get Categories',
				value: 'categories',
				action: 'Get sainsburys categories',
				description: `The whole grocery category tree of ${SITE}; category IDs feed Get Category Products. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/sainsburys/categories', true),
			},
			{
				name: 'Get Category Products',
				value: 'category',
				action: 'Get sainsburys category products',
				description: `One category's products on ${SITE} by category ID or link, with sort and paging: total, has_more, items (${ITEM}) and the site's filter counts. ${NECTAR} ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/sainsburys/category'),
			},
			{
				name: 'Get Offers',
				value: 'offers',
				action: 'Get sainsburys offers',
				description: `Offers on ${SITE}: one offer's product list by promotion ID (multibuys such as Buy any 2 for £9.00 with Nectar), or the products on offer for a query or a category, optionally Nectar rows only: items (${ITEM}). ${NECTAR} ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/sainsburys/offers'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a sainsburys product',
				description: `One product on ${SITE} in full, by slug, product ID or link: price, unit price, the Nectar Price with the non-Nectar price and its dates as shown by Sainsbury's, was price, promotions, ingredients, allergy advice, dietary information, nutrition, origin, storage, packaging and the manufacturer's business address. ${NATIONAL} ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/sainsburys/product'),
			},
			{
				name: 'Get Reviews',
				value: 'reviews',
				action: 'Get sainsburys reviews',
				description: `A product's reviews on ${SITE}, 10 a page, newest first: title, text, rating, quality and value ratings, date, recommends and incentivised flags, with the rating summary. Reviewer names are not returned. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/sainsburys/reviews'),
			},
			{
				name: 'Get Store',
				value: 'store',
				action: 'Get a sainsburys store',
				description: `One Sainsbury's store in full by store code or link: address, the store's business phone line, coordinates, open now, opening and holiday hours, facilities and the shops inside it (an Argos, a cafe, a pharmacy) with their own hours. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/sainsburys/store'),
			},
			{
				name: 'Get Trending Searches',
				value: 'trending',
				action: 'Get sainsburys trending searches',
				description: `The searches ${SITE} lists as trending now; each term is a query for Search Products. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/sainsburys/trending', true),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search sainsburys products',
				description: `Search ${SITE} (30, 60 or 90 a page) with sort, a brand and an offers-only filter: total, has_more, items (${ITEM}) and the site's filter counts. ${NECTAR} ${NATIONAL} Search suggestions are not available. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/sainsburys/search'),
			},
		],
		default: 'search',
	},
];

export const sainsburysFields: INodeProperties[] = [
	// -- Search Products --
	{
		displayName: 'Query',
		name: 'sainsburysQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'semi skimmed milk',
		displayOptions: show(['search']),
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
		description: "Search text, as typed in the site's search box",
	},
	{
		displayName: 'Additional Options',
		name: 'sainsburysSearchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['search']),
		options: [
			{
				displayName: 'Brand',
				name: 'sainsburysSearchBrand',
				type: 'string',
				default: '',
				placeholder: 'Warburtons',
				description: 'Keep one brand, as the Brand facet lists it (facets.groups key nav_Brand)',
				routing: { request: { body: { brand: '={{ String($value).trim() || undefined }}' } } },
			},
			{
				displayName: 'Offers Only',
				name: 'sainsburysSearchOffersOnly',
				type: 'boolean',
				default: false,
				description: "Whether to keep only products on offer (the site's Offers & Nectar Prices filter)",
				routing: { request: { body: { offers_only: '={{ $value || undefined }}' } } },
			},
			pageOption('sainsburysSearchPage'),
			pageSizeOption('sainsburysSearchPageSize'),
			sortOption('sainsburysSearchSort'),
		],
	},

	// -- Product reference: Get Product, Get Reviews --
	...productRef(['product', 'reviews']),
	{
		displayName: 'Additional Options',
		name: 'sainsburysReviewsOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['reviews']),
		options: [
			{
				displayName: 'Page',
				name: 'sainsburysReviewsPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 1000 },
				description: 'Review page (10 a page, newest first)',
				routing: { request: { body: { page: '={{ $value > 1 ? $value : undefined }}' } } },
			},
		],
	},

	// -- Get Category Products --
	{
		displayName: 'Category',
		name: 'sainsburysCategory',
		type: 'string',
		required: true,
		default: '',
		placeholder: '1019342',
		displayOptions: show(['category']),
		routing: { request: { body: { category: '={{ String($value).trim() }}' } } },
		description: 'A category ID from Get Categories (1019342 is Fresh milk) or a category link ending in /c:ID',
	},
	{
		displayName: 'Additional Options',
		name: 'sainsburysCategoryOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['category']),
		options: [
			pageOption('sainsburysCategoryPage'),
			pageSizeOption('sainsburysCategoryPageSize'),
			sortOption('sainsburysCategorySort'),
		],
	},

	// -- Get Offers --
	{
		displayName: 'Offers For',
		name: 'sainsburysOffersBy',
		type: 'options',
		default: 'promotion_id',
		options: [
			{ name: 'A Category', value: 'category' },
			{ name: 'A Search', value: 'query' },
			{ name: 'One Promotion', value: 'promotion_id' },
		],
		displayOptions: show(['offers']),
		description: "Whether to list one offer's products, or the products on offer in a search or a category",
	},
	{
		displayName: 'Promotion ID',
		name: 'sainsburysPromotionId',
		type: 'string',
		required: true,
		default: '',
		placeholder: '10779119',
		displayOptions: show(['offers'], { sainsburysOffersBy: ['promotion_id'] }),
		routing: { request: { body: { promotion_id: '={{ String($value).trim() }}' } } },
		description:
			'A promotion ID (items[].promotions[].promotion_id) or its /gol-ui/promo-lister/ link; multibuy offers have a product list, a single-item Nectar Price does not',
	},
	{
		displayName: 'Query',
		name: 'sainsburysOffersQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'coffee',
		displayOptions: show(['offers'], { sainsburysOffersBy: ['query'] }),
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
		description: 'The products on offer for this search',
	},
	{
		displayName: 'Category',
		name: 'sainsburysOffersCategory',
		type: 'string',
		required: true,
		default: '',
		placeholder: '1019342',
		displayOptions: show(['offers'], { sainsburysOffersBy: ['category'] }),
		routing: { request: { body: { category: '={{ String($value).trim() }}' } } },
		description: 'The products on offer in this category (category ID or link)',
	},
	{
		displayName: 'Additional Options',
		name: 'sainsburysOffersOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['offers']),
		options: [
			{
				displayName: 'Nectar Only',
				name: 'sainsburysNectarOnly',
				type: 'boolean',
				default: false,
				description: 'Whether to keep only the rows with a Nectar Price or a Nectar offer',
				routing: { request: { body: { nectar_only: '={{ $value || undefined }}' } } },
			},
			pageOption('sainsburysOffersPage'),
			pageSizeOption('sainsburysOffersPageSize'),
			sortOption('sainsburysOffersSort'),
		],
	},

	// -- Find Stores --
	{
		displayName: 'Latitude',
		name: 'sainsburysLat',
		type: 'number',
		required: true,
		default: 51.5014,
		typeOptions: { minValue: 49, maxValue: 61, numberPrecision: 6 },
		displayOptions: show(['stores']),
		routing: { request: { body: { lat: '={{ $value }}' } } },
		description: 'Latitude of the point to search from (in the UK)',
	},
	{
		displayName: 'Longitude',
		name: 'sainsburysLng',
		type: 'number',
		required: true,
		default: -0.1419,
		typeOptions: { minValue: -9, maxValue: 2.5, numberPrecision: 6 },
		displayOptions: show(['stores']),
		routing: { request: { body: { lng: '={{ $value }}' } } },
		description: 'Longitude of the point to search from (in the UK)',
	},
	{
		displayName: 'Additional Options',
		name: 'sainsburysStoresOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['stores']),
		options: [
			{
				displayName: 'Page',
				name: 'sainsburysStoresPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 60 },
				description: 'Page of 25 stores',
				routing: { request: { body: { page: '={{ $value > 1 ? $value : undefined }}' } } },
			},
		],
	},

	// -- Get Store --
	{
		displayName: 'Look Up By',
		name: 'sainsburysStoreLookupBy',
		type: 'options',
		default: 'code',
		options: [
			{ name: 'Store Code', value: 'code' },
			{ name: 'Store Link', value: 'url' },
		],
		displayOptions: show(['store']),
		description: "Whether to send a Sainsbury's store code or a store link",
	},
	{
		displayName: 'Store Code',
		name: 'sainsburysStoreCode',
		type: 'string',
		required: true,
		default: '',
		placeholder: '0009',
		displayOptions: show(['store'], { sainsburysStoreLookupBy: ['code'] }),
		routing: { request: { body: { code: '={{ String($value).trim() }}' } } },
		description: 'A store code (Find Stores stores[].code), 4 digits with its leading zeros',
	},
	{
		displayName: 'Store Link',
		name: 'sainsburysStoreUrl',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'https://stores.sainsburys.co.uk/0009/...',
		displayOptions: show(['store'], { sainsburysStoreLookupBy: ['url'] }),
		routing: { request: { body: { url: '={{ String($value).trim() }}' } } },
		description: "A stores.sainsburys.co.uk store link (stores[].store_url)",
	},
];
