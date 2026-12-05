import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['tesco'], operation, ...extra },
});

// Tesco (the UK's largest supermarket; tesco.com, GBP, Country gb, default; tesco.ie, EUR, Country ie), 7 operations.
// Credits: 2 a call in gb, 1 in ie; credits_used is the truth. Every operation carries a 180s timeout.
// emptyBody: a base body {} so operations with only optional inputs still post JSON.
const request = (url: string, emptyBody = false) => ({
	request: { method: 'POST' as const, url, timeout: 180000, ...(emptyBody ? { body: {} } : {}) },
});

const trimmed = '={{ String($value).trim() || undefined }}';

const SITE = "Tesco online groceries (the UK's largest supermarket): tesco.com (UK, GBP) or tesco.ie (Ireland, EUR)";
const ITEM =
	'product_id, TPNB, GTIN, title, brand, URL, image, price, unit price, offers with their text and dates (Clubcard Prices flagged), availability, rating, review count, sponsored, source (Tesco or Marketplace) and category path';
const CLUBCARD = 'Clubcard Prices are listed as shown by Tesco, with their dates; they need a Clubcard or the Tesco app.';
const NATIONAL = "The online price is national per market (no store or postcode prices).";
const BILL = 'Failed calls and refused inputs are not charged; a not-found is charged.';

const pageOption = (name: string): INodeProperties => ({
	displayName: 'Page',
	name,
	type: 'number',
	default: 1,
	typeOptions: { minValue: 1, maxValue: 400 },
	description: 'Page, 1-based; total_pages says how deep the list goes',
	routing: { request: { body: { page: '={{ $value > 1 ? $value : undefined }}' } } },
});

const sortOption = (name: string): INodeProperties => ({
	displayName: 'Sort',
	name,
	type: 'options',
	default: 'relevance',
	options: [
		{ name: 'Price: High to Low', value: 'price_desc' },
		{ name: 'Price: Low to High', value: 'price_asc' },
		{ name: 'Relevance', value: 'relevance' },
	],
	description: "Result order (the shop's own three)",
	routing: { request: { body: { sort: '={{ $value === "relevance" ? undefined : $value }}' } } },
});

export const tescoOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['tesco'] } },
		options: [
			{
				name: 'Find Stores',
				value: 'stores',
				action: 'Find tesco stores',
				description: `Tesco stores near a postcode, Eircode or town, closest first, 10 per answer: store number, name, format (Express, Superstore, Extra, Metro...), trading status, address, the store's business phone line, coordinates, distance, opening and holiday hours, and services. ${BILL} Costs 2 credits in gb, 1 in ie.`,
				routing: request('/api/v1/tesco/stores'),
			},
			{
				name: 'Get Categories',
				value: 'categories',
				action: 'Get tesco categories',
				description: `The category tree of ${SITE}, one level at a time: the subcategories under a browse path with the shop's product count in each, and the shop's top menu. Paths feed Get Category Products and this operation. ${BILL} Costs 2 credits in gb, 1 in ie.`,
				routing: request('/api/v1/tesco/categories', true),
			},
			{
				name: 'Get Category Products',
				value: 'category',
				action: 'Get tesco category products',
				description: `One category's products on ${SITE} by browse path or link, 24 a page, with sort: total, has_more, items (${ITEM}), subcategories and the shop's filter counts. ${CLUBCARD} ${BILL} Costs 2 credits in gb, 1 in ie.`,
				routing: request('/api/v1/tesco/category'),
			},
			{
				name: 'Get Offer Products',
				value: 'offer',
				action: 'Get tesco offer products',
				description: `The products in one promotion on ${SITE} (such as Any 2 for £4 Clubcard Price), by promotion ID or link: the promotion with its dates and items (${ITEM}). ${BILL} Costs 2 credits in gb, 1 in ie.`,
				routing: request('/api/v1/tesco/offer'),
			},
			{
				name: 'Get Offers',
				value: 'offers',
				action: 'Get tesco offers',
				description: `Every product on offer on ${SITE}, 24 a page, with each offer's text and dates, optionally Clubcard Price rows only: items (${ITEM}). ${CLUBCARD} ${BILL} Costs 2 credits in gb, 1 in ie.`,
				routing: request('/api/v1/tesco/offers', true),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a tesco product',
				description: `One product on ${SITE} in full, by product ID or link: price, unit price, the Clubcard Price with its dates as shown by Tesco, promotions, availability, ingredients, allergens, nutrition, storage, origin, the manufacturer's address, the rating and the 10 most recent reviews (no reviewer names). ${NATIONAL} ${BILL} Costs 2 credits in gb, 1 in ie.`,
				routing: request('/api/v1/tesco/product'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search tesco products',
				description: `Search ${SITE}, 24 or 48 a page, with sort: total, has_more, match type, items (${ITEM}) and the shop's filter counts. ${CLUBCARD} ${NATIONAL} Search suggestions are not available. ${BILL} Costs 2 credits in gb, 1 in ie.`,
				routing: request('/api/v1/tesco/search'),
			},
		],
		default: 'search',
	},
];

export const tescoFields: INodeProperties[] = [
	{
		displayName: 'Country',
		name: 'tescoCountry',
		type: 'options',
		default: 'gb',
		options: [
			{ name: 'Ireland (tesco.ie, EUR, 1 Credit)', value: 'ie' },
			{ name: 'United Kingdom (tesco.com, GBP, 2 Credits)', value: 'gb' },
		],
		displayOptions: show(['search', 'product', 'category', 'categories', 'offers', 'offer', 'stores']),
		description: 'The Tesco shop. A tesco.ie product link answers for Ireland.',
		routing: { request: { body: { country: '={{ $value === "gb" ? undefined : $value }}' } } },
	},

	// -- Search Products --
	{
		displayName: 'Query',
		name: 'tescoQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'semi skimmed milk',
		displayOptions: show(['search']),
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
		description: "Search text, as typed in the shop's search box",
	},
	{
		displayName: 'Additional Options',
		name: 'tescoSearchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['search']),
		options: [
			pageOption('tescoSearchPage'),
			{
				displayName: 'Products per Page',
				name: 'tescoSearchCount',
				type: 'options',
				default: 24,
				options: [
					{ name: '24', value: 24 },
					{ name: '48', value: 48 },
				],
				description: 'How many products each page holds',
				routing: { request: { body: { count: '={{ $value === 24 ? undefined : $value }}' } } },
			},
			sortOption('tescoSearchSort'),
		],
	},

	// -- Get Product --
	{
		displayName: 'Look Up By',
		name: 'tescoLookupBy',
		type: 'options',
		default: 'product_id',
		options: [
			{ name: 'Product ID', value: 'product_id' },
			{ name: 'Product Link', value: 'url' },
		],
		displayOptions: show(['product']),
		description: 'Whether to send a Tesco product ID or a product link',
	},
	{
		displayName: 'Product ID',
		name: 'tescoProductId',
		type: 'string',
		required: true,
		default: '',
		placeholder: '254656543',
		displayOptions: show(['product'], { tescoLookupBy: ['product_id'] }),
		routing: { request: { body: { product_id: '={{ String($value).trim() }}' } } },
		description: 'A Tesco product ID (items[].product_id, the number in the product link)',
	},
	{
		displayName: 'Product Link',
		name: 'tescoProductUrl',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'https://www.tesco.com/shop/en-GB/products/254656543',
		displayOptions: show(['product'], { tescoLookupBy: ['url'] }),
		routing: { request: { body: { url: '={{ String($value).trim() }}' } } },
		description: 'A tesco.com or tesco.ie product link (/products/)',
	},

	// -- Get Category Products --
	{
		displayName: 'Category',
		name: 'tescoCategory',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'groceries-and-essentials/fresh-food/milk-butter-and-eggs',
		displayOptions: show(['category']),
		routing: { request: { body: { category: '={{ String($value).trim() }}' } } },
		description: 'A browse path from Get Categories, or a tesco.com / tesco.ie browse link',
	},
	{
		displayName: 'Additional Options',
		name: 'tescoCategoryOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['category']),
		options: [pageOption('tescoCategoryPage'), sortOption('tescoCategorySort')],
	},

	// -- Get Categories --
	{
		displayName: 'Additional Options',
		name: 'tescoCategoriesOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['categories']),
		options: [
			{
				displayName: 'Category',
				name: 'tescoCategoriesCategory',
				type: 'string',
				default: '',
				placeholder: 'groceries-and-essentials/fresh-food',
				description: 'A browse path to list the level under it (default: groceries-and-essentials in gb, fresh-food in ie)',
				routing: { request: { body: { category: trimmed } } },
			},
		],
	},

	// -- Get Offers --
	{
		displayName: 'Additional Options',
		name: 'tescoOffersOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['offers']),
		options: [
			{
				displayName: 'Clubcard Prices Only',
				name: 'tescoClubcardOnly',
				type: 'boolean',
				default: false,
				description: 'Whether to keep only the rows that carry a Clubcard Price offer',
				routing: { request: { body: { clubcard_only: '={{ $value || undefined }}' } } },
			},
			pageOption('tescoOffersPage'),
		],
	},

	// -- Get Offer Products --
	{
		displayName: 'Look Up By',
		name: 'tescoOfferLookupBy',
		type: 'options',
		default: 'promotion_id',
		options: [
			{ name: 'Promotion ID', value: 'promotion_id' },
			{ name: 'Promotion Link', value: 'url' },
		],
		displayOptions: show(['offer']),
		description: 'Whether to send a Tesco promotion ID or a promotion link',
	},
	{
		displayName: 'Promotion ID',
		name: 'tescoPromotionId',
		type: 'string',
		required: true,
		default: '',
		placeholder: '103531952',
		displayOptions: show(['offer'], { tescoOfferLookupBy: ['promotion_id'] }),
		routing: { request: { body: { promotion_id: '={{ String($value).trim() }}' } } },
		description: 'A Tesco promotion ID (items[].promotions[].promotion_id, digits)',
	},
	{
		displayName: 'Promotion Link',
		name: 'tescoPromotionUrl',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'https://www.tesco.com/shop/en-GB/promotions/103531952',
		displayOptions: show(['offer'], { tescoOfferLookupBy: ['url'] }),
		routing: { request: { body: { url: '={{ String($value).trim() }}' } } },
		description: 'A tesco.com or tesco.ie promotion link (/promotions/)',
	},
	{
		displayName: 'Additional Options',
		name: 'tescoOfferOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['offer']),
		options: [pageOption('tescoOfferPage')],
	},

	// -- Find Stores --
	{
		displayName: 'Location',
		name: 'tescoStoresQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'M1 1AE',
		displayOptions: show(['stores']),
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
		description: 'A postcode, Eircode or town (M1 1AE, Leeds; in Ireland D02, Cork)',
	},
	{
		displayName: 'Additional Options',
		name: 'tescoStoresOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['stores']),
		options: [
			{
				displayName: 'Offset',
				name: 'tescoStoresOffset',
				type: 'number',
				default: 0,
				typeOptions: { minValue: 0, maxValue: 490 },
				description: 'Stores to skip (10 per answer): 0, 10, 20',
				routing: { request: { body: { offset: '={{ $value > 0 ? $value : undefined }}' } } },
			},
			{
				displayName: 'Radius (Miles)',
				name: 'tescoStoresRadius',
				type: 'number',
				default: 10,
				typeOptions: { minValue: 1, maxValue: 50 },
				description: 'Search radius in miles, 1-50',
				routing: { request: { body: { radius: '={{ $value === 10 ? undefined : $value }}' } } },
			},
		],
	},
];
