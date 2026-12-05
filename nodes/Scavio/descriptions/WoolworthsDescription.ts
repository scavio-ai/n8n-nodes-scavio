import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['woolworths'], operation, ...extra },
});

// Woolworths Australia (woolworths.com.au, Australia's largest supermarket chain; Australia only, AUD; not Woolworths
// New Zealand or South Africa), 10 operations. Credits: 1; Get Category Products and Get Specials 2; Get Store Stock 2
// with a latitude / longitude, 3 with a postcode; credits_used is the truth. Every operation carries a 180s timeout.
// emptyBody: a base body {} so operations with only optional inputs still post JSON.
const request = (url: string, emptyBody = false) => ({
	request: { method: 'POST' as const, url, timeout: 180000, ...(emptyBody ? { body: {} } : {}) },
});

const trimmed = '={{ String($value).trim() || undefined }}';

const SITE =
	"Woolworths Australia (woolworths.com.au, Australia's largest supermarket chain; Australia only, prices in AUD)";
const PRICE =
	'The national online price (per-store prices and Everyday Rewards member prices are not returned); was price, savings and promotion tags are as shown by Woolworths.';
const ITEM =
	'stockcode, barcode, name, brand, size, URL, image, price, was price, savings amount, unit price, on special, half price, promotion tags (verbatim), multi buy, in stock, delivery and pickup flags, Health Star Rating and departments';
const BILL = 'Failed calls and refused inputs are not charged; a not-found is charged.';

const pageOption = (name: string): INodeProperties => ({
	displayName: 'Page',
	name,
	type: 'number',
	default: 1,
	typeOptions: { minValue: 1, maxValue: 300 },
	description: 'Page, 1-300 (36 items a page)',
	routing: { request: { body: { page: '={{ $value > 1 ? $value : undefined }}' } } },
});

const sortOption = (name: string): INodeProperties => ({
	displayName: 'Sort',
	name,
	type: 'options',
	default: 'relevance',
	options: [
		{ name: 'Name', value: 'name' },
		{ name: 'Price: High to Low', value: 'price_desc' },
		{ name: 'Price: Low to High', value: 'price_asc' },
		{ name: 'Relevance', value: 'relevance' },
		{ name: 'Unit Price: Low to High', value: 'unit_price_asc' },
	],
	description: 'Result order',
	routing: { request: { body: { sort: '={{ $value === "relevance" ? undefined : $value }}' } } },
});

const stockcodeField = (operations: string[]): INodeProperties => ({
	displayName: 'Stockcode',
	name: 'woolworthsStockcode',
	type: 'string',
	required: true,
	default: '',
	placeholder: '88436',
	displayOptions: show(operations),
	routing: { request: { body: { stockcode: '={{ String($value).trim() }}' } } },
	description: 'A Woolworths stockcode (items[].stockcode)',
});

export const woolworthsOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['woolworths'] } },
		options: [
			{
				name: 'Find Stores',
				value: 'stores',
				action: 'Find woolworths australia stores',
				description: `The Woolworths Australia supermarkets nearest an Australian postcode or suburb (up to 20), nearest first, optionally Click & Collect stores only: store number, name, address, coordinates, distance, the store's own phone number, open now and the next 7 days' trading hours. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/woolworths/stores'),
			},
			{
				name: 'Get Categories',
				value: 'categories',
				action: 'Get woolworths australia categories',
				description: `The category tree of ${SITE} as the site's navigation lists it, specials groups included. With a category ID: that category and its subcategories. Category IDs feed Get Category Products. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/woolworths/categories', true),
			},
			{
				name: 'Get Category Products',
				value: 'category',
				action: 'Get woolworths australia category products',
				description: `One category's products on ${SITE} by category ID, 36 a page, with sort: total, has_more and items (${ITEM}). ${PRICE} ${BILL} Costs 2 credits.`,
				routing: request('/api/v1/woolworths/category'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a woolworths australia product',
				description: `One product on ${SITE} by stockcode or product link: price, was price and promotion tags as shown by Woolworths, unit price, description, ingredients, allergens, nutrition, the Australian country-of-origin label, Health Star Rating, storage, images and variants. ${PRICE} ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/woolworths/product'),
			},
			{
				name: 'Get Reviews',
				value: 'reviews',
				action: 'Get woolworths australia reviews',
				description: `The reviews of one product on ${SITE}, newest first, 10 a page, with the rating summary: rating, text, date and whether a brand collected the review. Reviewer names are not returned; most products have no reviews. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/woolworths/reviews'),
			},
			{
				name: 'Get Search Suggestions',
				value: 'suggestions',
				action: 'Get woolworths australia search suggestions',
				description: `The search suggestions ${SITE} shows for the start of a search, with the spelling Woolworths switched to if any. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/woolworths/suggestions'),
			},
			{
				name: 'Get Specials',
				value: 'specials',
				action: 'Get woolworths australia specials',
				description: `One specials group on ${SITE}, 36 a page: Half Price, Lower Shelf Price, Buy More Save More, Everyday Low Price or Seasonal Price; items (${ITEM}). ${PRICE} ${BILL} Costs 2 credits.`,
				routing: request('/api/v1/woolworths/specials', true),
			},
			{
				name: 'Get Store',
				value: 'store',
				action: 'Get a woolworths australia store',
				description: `One Woolworths Australia supermarket by store number: name, address, coordinates, the store's own phone number, open now, the next 7 days' trading hours and facilities. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/woolworths/store'),
			},
			{
				name: 'Get Store Stock',
				value: 'storeStock',
				action: 'Get woolworths australia store stock',
				description: `Whether one product on ${SITE} shows as available (yes or no) at the up to 5 stores nearest a postcode or a point, as the product page's check-other-stores list shows it. Woolworths shows no unit counts and no store prices here. ${BILL} Costs 2 credits with a latitude and longitude, 3 with a postcode.`,
				routing: request('/api/v1/woolworths/store-stock'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search woolworths australia products',
				description: `Search ${SITE} by keywords, with sort and Woolworths' category counts: total, has_more and items (${ITEM}). ${PRICE} ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/woolworths/search'),
			},
		],
		default: 'search',
	},
];

export const woolworthsFields: INodeProperties[] = [
	// -- Search Products --
	{
		displayName: 'Query',
		name: 'woolworthsQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'milk',
		displayOptions: show(['search']),
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
		description: 'Keywords, as typed in the Woolworths search box',
	},
	{
		displayName: 'Additional Options',
		name: 'woolworthsSearchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['search']),
		options: [pageOption('woolworthsSearchPage'), sortOption('woolworthsSearchSort')],
	},

	// -- Get Product --
	{
		displayName: 'Look Up By',
		name: 'woolworthsLookupBy',
		type: 'options',
		default: 'stockcode',
		options: [
			{ name: 'Product Link', value: 'url' },
			{ name: 'Stockcode', value: 'stockcode' },
		],
		displayOptions: show(['product']),
		description: 'Whether to send a Woolworths stockcode or a woolworths.com.au product link',
	},
	{
		displayName: 'Stockcode',
		name: 'woolworthsProductStockcode',
		type: 'string',
		required: true,
		default: '',
		placeholder: '88436',
		displayOptions: show(['product'], { woolworthsLookupBy: ['stockcode'] }),
		routing: { request: { body: { stockcode: '={{ String($value).trim() }}' } } },
		description: 'A Woolworths stockcode (items[].stockcode)',
	},
	{
		displayName: 'Product Link',
		name: 'woolworthsProductUrl',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'https://www.woolworths.com.au/shop/productdetails/88436/...',
		displayOptions: show(['product'], { woolworthsLookupBy: ['url'] }),
		routing: { request: { body: { url: '={{ String($value).trim() }}' } } },
		description: 'A woolworths.com.au product link (/shop/productdetails/)',
	},

	// -- Get Categories --
	{
		displayName: 'Additional Options',
		name: 'woolworthsCategoriesOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['categories']),
		options: [
			{
				displayName: 'Category ID',
				name: 'woolworthsCategoriesCategoryId',
				type: 'string',
				default: '',
				placeholder: '1_6E4F4E4',
				description: 'Only this category and its subcategories; empty for the whole tree',
				routing: { request: { body: { category_id: trimmed } } },
			},
		],
	},

	// -- Get Category Products --
	{
		displayName: 'Category ID',
		name: 'woolworthsCategoryId',
		type: 'string',
		required: true,
		default: '',
		placeholder: '1_6E4F4E4',
		displayOptions: show(['category']),
		routing: { request: { body: { category_id: '={{ String($value).trim() }}' } } },
		description: 'A category ID from Get Categories (1_6E4F4E4 is Dairy, Eggs & Fridge; 1_223D9D6 is Milk)',
	},
	{
		displayName: 'Additional Options',
		name: 'woolworthsCategoryOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['category']),
		options: [pageOption('woolworthsCategoryPage'), sortOption('woolworthsCategorySort')],
	},

	// -- Get Specials --
	{
		displayName: 'Additional Options',
		name: 'woolworthsSpecialsOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['specials']),
		options: [
			pageOption('woolworthsSpecialsPage'),
			sortOption('woolworthsSpecialsSort'),
			{
				displayName: 'Type',
				name: 'woolworthsSpecialsType',
				type: 'options',
				default: 'half_price',
				options: [
					{ name: 'Buy More Save More', value: 'buy_more_save_more' },
					{ name: 'Everyday Low Price', value: 'everyday_low' },
					{ name: 'Half Price', value: 'half_price' },
					{ name: 'Lower Shelf Price', value: 'lower_shelf' },
					{ name: 'Seasonal Price', value: 'seasonal' },
				],
				description: 'The specials group',
				routing: { request: { body: { type: '={{ $value === "half_price" ? undefined : $value }}' } } },
			},
		],
	},

	// -- Get Search Suggestions --
	{
		displayName: 'Query',
		name: 'woolworthsSuggestionsQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'tim t',
		displayOptions: show(['suggestions']),
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
		description: 'The start of a search, as typed',
	},

	// -- Find Stores --
	{
		displayName: 'Search By',
		name: 'woolworthsStoresBy',
		type: 'options',
		default: 'postcode',
		options: [
			{ name: 'Postcode', value: 'postcode' },
			{ name: 'Suburb', value: 'suburb' },
		],
		displayOptions: show(['stores']),
		description: 'Whether to search near an Australian postcode or a suburb name',
	},
	{
		displayName: 'Postcode',
		name: 'woolworthsStoresPostcode',
		type: 'string',
		required: true,
		default: '',
		placeholder: '2000',
		displayOptions: show(['stores'], { woolworthsStoresBy: ['postcode'] }),
		routing: { request: { body: { postcode: '={{ String($value).trim() }}' } } },
		description: 'A 4-digit Australian postcode',
	},
	{
		displayName: 'Suburb',
		name: 'woolworthsStoresSuburb',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'Fremantle',
		displayOptions: show(['stores'], { woolworthsStoresBy: ['suburb'] }),
		routing: { request: { body: { suburb: '={{ String($value).trim() }}' } } },
		description: 'An Australian suburb name (looked up to its postcode)',
	},
	{
		displayName: 'Additional Options',
		name: 'woolworthsStoresOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['stores']),
		options: [
			{
				displayName: 'Click & Collect Only',
				name: 'woolworthsClickAndCollect',
				type: 'boolean',
				default: false,
				description: 'Whether to list only stores that offer Click & Collect',
				routing: { request: { body: { facility: '={{ $value ? "click_and_collect" : undefined }}' } } },
			},
			{
				displayName: 'Max Stores',
				name: 'woolworthsStoresMax',
				type: 'number',
				default: 10,
				typeOptions: { minValue: 1, maxValue: 20 },
				description: 'How many stores, 1-20',
				routing: { request: { body: { max: '={{ $value === 10 ? undefined : $value }}' } } },
			},
		],
	},

	// -- Get Store --
	{
		displayName: 'Store Number',
		name: 'woolworthsStoreNo',
		type: 'string',
		required: true,
		default: '',
		placeholder: '8964',
		displayOptions: show(['store']),
		routing: { request: { body: { store_no: '={{ String($value).trim() }}' } } },
		description: 'A Woolworths supermarket store number (Find Stores stores[].store_no)',
	},

	// -- Stockcode: Get Store Stock, Get Reviews --
	stockcodeField(['storeStock', 'reviews']),

	// -- Get Store Stock --
	{
		displayName: 'Near',
		name: 'woolworthsStockBy',
		type: 'options',
		default: 'postcode',
		options: [
			{ name: 'Latitude and Longitude (2 Credits)', value: 'point' },
			{ name: 'Postcode (3 Credits)', value: 'postcode' },
		],
		displayOptions: show(['storeStock']),
		description: 'Whether to look for stores near a postcode or a latitude and longitude',
	},
	{
		displayName: 'Postcode',
		name: 'woolworthsStockPostcode',
		type: 'string',
		required: true,
		default: '',
		placeholder: '6160',
		displayOptions: show(['storeStock'], { woolworthsStockBy: ['postcode'] }),
		routing: { request: { body: { postcode: '={{ String($value).trim() }}' } } },
		description: 'A 4-digit Australian postcode: the stores near it',
	},
	{
		displayName: 'Latitude',
		name: 'woolworthsStockLatitude',
		type: 'number',
		required: true,
		default: -32.0525,
		typeOptions: { minValue: -44, maxValue: -9, numberPrecision: 6 },
		displayOptions: show(['storeStock'], { woolworthsStockBy: ['point'] }),
		routing: { request: { body: { latitude: '={{ $value }}' } } },
		description: 'Latitude of the point (Australia)',
	},
	{
		displayName: 'Longitude',
		name: 'woolworthsStockLongitude',
		type: 'number',
		required: true,
		default: 115.7609,
		typeOptions: { minValue: 112, maxValue: 154, numberPrecision: 6 },
		displayOptions: show(['storeStock'], { woolworthsStockBy: ['point'] }),
		routing: { request: { body: { longitude: '={{ $value }}' } } },
		description: 'Longitude of the point (Australia)',
	},
	{
		displayName: 'Additional Options',
		name: 'woolworthsStockOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['storeStock']),
		options: [
			{
				displayName: 'In Stock Only',
				name: 'woolworthsInStockOnly',
				type: 'boolean',
				default: false,
				description: 'Whether to list only stores where the item shows as available',
				routing: { request: { body: { in_stock_only: '={{ $value || undefined }}' } } },
			},
			{
				displayName: 'Max Stores',
				name: 'woolworthsStockMax',
				type: 'number',
				default: 5,
				typeOptions: { minValue: 1, maxValue: 5 },
				description: 'How many nearby stores, 1-5',
				routing: { request: { body: { max: '={{ $value === 5 ? undefined : $value }}' } } },
			},
		],
	},

	// -- Get Reviews --
	{
		displayName: 'Additional Options',
		name: 'woolworthsReviewsOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['reviews']),
		options: [
			{
				displayName: 'Page',
				name: 'woolworthsReviewsPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 200 },
				description: 'Page, 1-200 (10 reviews a page, newest first)',
				routing: { request: { body: { page: '={{ $value > 1 ? $value : undefined }}' } } },
			},
		],
	},
];
