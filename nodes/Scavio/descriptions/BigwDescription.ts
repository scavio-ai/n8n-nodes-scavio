import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['bigw'], operation, ...extra },
});

// Big W (bigw.com.au, the Australian discount department store; Australia only, AUD), 10 operations. Credits: 1 credit a call; get_bigw_product 2; get_bigw_store_stock 2-3; credits_used is the truth. Every operation carries a 180s timeout.
// emptyBody: a base body {} so operations with only optional inputs still post JSON.
const request = (url: string, emptyBody = false) => ({
	request: { method: 'POST' as const, url, timeout: 180000, ...(emptyBody ? { body: {} } : {}) },
});

const BILL = 'Failed calls and refused inputs are not charged; a not-found is charged.';

export const bigwOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['bigw'] } },
		options: [
			{
				name: 'Find Stores',
				value: 'stores',
				action: 'Find big w stores',
				description: `Big W: The stores nearest a postcode, suburb or point. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/bigw/stores', true),
			},
			{
				name: 'Get Brand Products',
				value: 'brand',
				action: 'Get big w brand products',
				description: `Big W: One brand's products, 48 a page. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/bigw/brand'),
			},
			{
				name: 'Get Categories',
				value: 'categories',
				action: 'Get big w categories',
				description: `Big W: The category tree. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/bigw/categories', true),
			},
			{
				name: 'Get Category Products',
				value: 'category',
				action: 'Get big w category products',
				description: `Big W: One category's products, 48 a page, with sort and filters. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/bigw/category'),
			},
			{
				name: 'Get Deals',
				value: 'deals',
				action: 'Get big w deals',
				description: `Big W: Products under one deal label: clearance, price drop, big deal, lowest in 7 / 14 days, new, special. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/bigw/deals'),
			},
			{
				name: 'Get Prices',
				value: 'prices',
				action: 'Get big w prices',
				description: `Big W: Prices of up to 150 products in one call, national or for one state. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/bigw/prices'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a big w product',
				description: `Big W: One product by code or link: price, was price and date, unit price, specs, delivery and pickup. ${BILL} Costs 2 credits.`,
				routing: request('/api/v1/bigw/product', true),
			},
			{
				name: 'Get Search Suggestions',
				value: 'suggestions',
				action: 'Get big w search suggestions',
				description: `Big W: The search suggestions for the start of a search. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/bigw/suggestions'),
			},
			{
				name: 'Get Store Stock',
				value: 'store-stock',
				action: 'Get big w store stock',
				description: `Big W: In, low or out of stock at up to 10 stores, with pickup and delivery options (no unit counts). ${BILL} Costs 2 credits; 3 with a delivery postcode and no suburb.`,
				routing: request('/api/v1/bigw/store-stock'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search big w products',
				description: `Big W: Search products: price, was price and was date as shown by Big W, with stock, category, brand, deal and seller filters. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/bigw/search'),
			},
		],
		default: 'search',
	},
];

export const bigwFields: INodeProperties[] = [
	// -- Search Products --
	{
		displayName: 'Query',
		name: 'bigwSearchQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'air fryer',
		displayOptions: show(['search']),
		description: 'Keywords, as typed in the Big W search box',
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'bigwSearchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['search']),
		options: [
			{
				displayName: 'Brand',
				name: 'bigwSearchBrand',
				type: 'string',
				default: '',
				description:
					'Restrict to this brand, as Big W lists it (items[].brand, e.g. Breville; any case)',
				routing: { request: { body: { brand: '={{ String($value).trim() || undefined }}' } } },
			},
			{
				displayName: 'Category ID',
				name: 'bigwSearchCategoryId',
				type: 'string',
				default: '',
				description: 'Restrict to this category (categories[].category_id, e.g. 6412118)',
				routing: {
					request: { body: { category_id: '={{ String($value).trim() || undefined }}' } },
				},
			},
			{
				displayName: 'Deal',
				name: 'bigwSearchDeal',
				type: 'options',
				default: 'clearance',
				options: [
					{ name: 'Big Deal', value: 'big_deal' },
					{ name: 'Clearance', value: 'clearance' },
					{ name: 'Lowest in 14 Days', value: 'lowest_14_days' },
					{ name: 'Lowest in 7 Days', value: 'lowest_7_days' },
					{ name: 'New', value: 'new' },
					{ name: 'Price Drop', value: 'price_drop' },
					{ name: 'Special', value: 'special' },
				],
				description:
					"A deal filter: clearance, price_drop, big_deal, lowest_7_days, lowest_14_days, new or special (Big W's own deal labels)",
				routing: { request: { body: { deal: '={{ $value }}' } } },
			},
			{
				displayName: 'In Stock Only',
				name: 'bigwSearchInStock',
				type: 'boolean',
				default: false,
				description:
					'Whether to send in_stock = true. true: restrict to items Big W shows as in stock.',
				routing: { request: { body: { in_stock: '={{ $value }}' } } },
			},
			{
				displayName: 'Page',
				name: 'bigwSearchPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 42 },
				description: 'Page (1-42), 48 items per page; Big W lists up to 2,000 results per listing',
				routing: { request: { body: { page: '={{ $value }}' } } },
			},
			{
				displayName: 'Sold By',
				name: 'bigwSearchSoldBy',
				type: 'options',
				default: 'big_w',
				options: [
					{ name: 'Big W', value: 'big_w' },
					{ name: 'Marketplace', value: 'marketplace' },
				],
				description: 'Big_w (sold by Big W) or marketplace (sold by a marketplace seller)',
				routing: { request: { body: { sold_by: '={{ $value }}' } } },
			},
			{
				displayName: 'Sort',
				name: 'bigwSearchSort',
				type: 'options',
				default: 'relevance',
				options: [
					{ name: 'Name: A to Z', value: 'name_asc' },
					{ name: 'Name: Z to A', value: 'name_desc' },
					{ name: 'Newest', value: 'newest' },
					{ name: 'Price: High to Low', value: 'price_desc' },
					{ name: 'Price: Low to High', value: 'price_asc' },
					{ name: 'Relevance', value: 'relevance' },
				],
				description: 'Relevance (default), name_asc, name_desc, price_asc, price_desc or newest',
				routing: { request: { body: { sort: '={{ $value }}' } } },
			},
		],
	},

	// -- Get Search Suggestions --
	{
		displayName: 'Query',
		name: 'bigwSuggestionsQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'kettle',
		displayOptions: show(['suggestions']),
		description: 'The start of a search, as typed',
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},

	// -- Get Product --
	{
		displayName: 'Product Code',
		name: 'bigwProductCode',
		type: 'string',
		default: '',
		placeholder: '6000502',
		displayOptions: show(['product']),
		description:
			'A Big W product code (items[].code, e.g. 6000502, or a colour group such as 1822801-blossom)',
		routing: { request: { body: { code: '={{ String($value).trim() || undefined }}' } } },
	},
	{
		displayName: 'Link',
		name: 'bigwProductUrl',
		type: 'string',
		default: '',
		displayOptions: show(['product']),
		description:
			'A bigw.com.au product link (https://www.bigw.com.au/product/&lt;name&gt;/p/&lt;code&gt;), instead of code',
		routing: { request: { body: { url: '={{ String($value).trim() || undefined }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'bigwProductOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['product']),
		options: [
			{
				displayName: 'State',
				name: 'bigwProductState',
				type: 'options',
				default: 'NAT',
				options: [
					{ name: 'Act', value: 'ACT' },
					{ name: 'National', value: 'NAT' },
					{ name: 'Nsw', value: 'NSW' },
					{ name: 'Nt', value: 'NT' },
					{ name: 'Qld', value: 'QLD' },
					{ name: 'Sa', value: 'SA' },
					{ name: 'Tas', value: 'TAS' },
					{ name: 'Vic', value: 'VIC' },
					{ name: 'Wa', value: 'WA' },
				],
				description:
					'NAT (national, default) or a state / territory: NSW, VIC, QLD, WA, SA, TAS, ACT, NT',
				routing: { request: { body: { state: '={{ $value }}' } } },
			},
		],
	},

	// -- Get Prices --
	{
		displayName: 'Product Codes',
		name: 'bigwPricesCodes',
		type: 'string',
		required: true,
		default: '',
		placeholder: '6000502, 6017521, 447607',
		displayOptions: show(['prices']),
		description: '1 to 150 Big W product codes (items[].code). Comma-separated.',
		routing: {
			request: {
				body: { codes: '={{ String($value).split(",").map((v) => v.trim()).filter((v) => v) }}' },
			},
		},
	},
	{
		displayName: 'Additional Options',
		name: 'bigwPricesOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['prices']),
		options: [
			{
				displayName: 'State',
				name: 'bigwPricesState',
				type: 'options',
				default: 'NAT',
				options: [
					{ name: 'Act', value: 'ACT' },
					{ name: 'National', value: 'NAT' },
					{ name: 'Nsw', value: 'NSW' },
					{ name: 'Nt', value: 'NT' },
					{ name: 'Qld', value: 'QLD' },
					{ name: 'Sa', value: 'SA' },
					{ name: 'Tas', value: 'TAS' },
					{ name: 'Vic', value: 'VIC' },
					{ name: 'Wa', value: 'WA' },
				],
				description:
					'NAT (national, default) or a state / territory: NSW, VIC, QLD, WA, SA, TAS, ACT, NT',
				routing: { request: { body: { state: '={{ $value }}' } } },
			},
		],
	},

	// -- Get Category Products --
	{
		displayName: 'Category ID',
		name: 'bigwCategoryCategoryId',
		type: 'string',
		required: true,
		default: '',
		placeholder: '6412118',
		displayOptions: show(['category']),
		description:
			'A Big W category ID (categories[].category_id, e.g. 6412118 PS5) or a bigw.com.au category link (.../c/6412118)',
		routing: { request: { body: { category_id: '={{ String($value).trim() }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'bigwCategoryOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['category']),
		options: [
			{
				displayName: 'Brand',
				name: 'bigwCategoryBrand',
				type: 'string',
				default: '',
				description:
					'Restrict to this brand, as Big W lists it (items[].brand, e.g. Breville; any case)',
				routing: { request: { body: { brand: '={{ String($value).trim() || undefined }}' } } },
			},
			{
				displayName: 'Deal',
				name: 'bigwCategoryDeal',
				type: 'options',
				default: 'clearance',
				options: [
					{ name: 'Big Deal', value: 'big_deal' },
					{ name: 'Clearance', value: 'clearance' },
					{ name: 'Lowest in 14 Days', value: 'lowest_14_days' },
					{ name: 'Lowest in 7 Days', value: 'lowest_7_days' },
					{ name: 'New', value: 'new' },
					{ name: 'Price Drop', value: 'price_drop' },
					{ name: 'Special', value: 'special' },
				],
				description:
					"A deal filter: clearance, price_drop, big_deal, lowest_7_days, lowest_14_days, new or special (Big W's own deal labels)",
				routing: { request: { body: { deal: '={{ $value }}' } } },
			},
			{
				displayName: 'In Stock Only',
				name: 'bigwCategoryInStock',
				type: 'boolean',
				default: false,
				description:
					'Whether to send in_stock = true. true: restrict to items Big W shows as in stock.',
				routing: { request: { body: { in_stock: '={{ $value }}' } } },
			},
			{
				displayName: 'Page',
				name: 'bigwCategoryPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 42 },
				description: 'Page (1-42), 48 items per page; Big W lists up to 2,000 results per listing',
				routing: { request: { body: { page: '={{ $value }}' } } },
			},
			{
				displayName: 'Sold By',
				name: 'bigwCategorySoldBy',
				type: 'options',
				default: 'big_w',
				options: [
					{ name: 'Big W', value: 'big_w' },
					{ name: 'Marketplace', value: 'marketplace' },
				],
				description: 'Big_w (sold by Big W) or marketplace (sold by a marketplace seller)',
				routing: { request: { body: { sold_by: '={{ $value }}' } } },
			},
			{
				displayName: 'Sort',
				name: 'bigwCategorySort',
				type: 'options',
				default: 'relevance',
				options: [
					{ name: 'Name: A to Z', value: 'name_asc' },
					{ name: 'Name: Z to A', value: 'name_desc' },
					{ name: 'Newest', value: 'newest' },
					{ name: 'Price: High to Low', value: 'price_desc' },
					{ name: 'Price: Low to High', value: 'price_asc' },
					{ name: 'Relevance', value: 'relevance' },
				],
				description: 'Relevance (default), name_asc, name_desc, price_asc, price_desc or newest',
				routing: { request: { body: { sort: '={{ $value }}' } } },
			},
		],
	},

	// -- Get Categories --
	{
		displayName: 'Additional Options',
		name: 'bigwCategoriesOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['categories']),
		options: [
			{
				displayName: 'Category ID',
				name: 'bigwCategoriesCategoryId',
				type: 'string',
				default: '',
				placeholder: '6412',
				description:
					'A category ID: that category and its subcategories. Without it: the whole tree.',
				routing: {
					request: { body: { category_id: '={{ String($value).trim() || undefined }}' } },
				},
			},
		],
	},

	// -- Get Brand Products --
	{
		displayName: 'Brand',
		name: 'bigwBrandBrand',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'Breville',
		displayOptions: show(['brand']),
		description:
			'A brand name as Big W lists it (items[].brand or the brand facet, e.g. Breville, LEGO; any case)',
		routing: { request: { body: { brand: '={{ String($value).trim() }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'bigwBrandOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['brand']),
		options: [
			{
				displayName: 'Category ID',
				name: 'bigwBrandCategoryId',
				type: 'string',
				default: '',
				description: 'Restrict to this category (categories[].category_id, e.g. 6412118)',
				routing: {
					request: { body: { category_id: '={{ String($value).trim() || undefined }}' } },
				},
			},
			{
				displayName: 'Deal',
				name: 'bigwBrandDeal',
				type: 'options',
				default: 'clearance',
				options: [
					{ name: 'Big Deal', value: 'big_deal' },
					{ name: 'Clearance', value: 'clearance' },
					{ name: 'Lowest in 14 Days', value: 'lowest_14_days' },
					{ name: 'Lowest in 7 Days', value: 'lowest_7_days' },
					{ name: 'New', value: 'new' },
					{ name: 'Price Drop', value: 'price_drop' },
					{ name: 'Special', value: 'special' },
				],
				description:
					"A deal filter: clearance, price_drop, big_deal, lowest_7_days, lowest_14_days, new or special (Big W's own deal labels)",
				routing: { request: { body: { deal: '={{ $value }}' } } },
			},
			{
				displayName: 'In Stock Only',
				name: 'bigwBrandInStock',
				type: 'boolean',
				default: false,
				description:
					'Whether to send in_stock = true. true: restrict to items Big W shows as in stock.',
				routing: { request: { body: { in_stock: '={{ $value }}' } } },
			},
			{
				displayName: 'Page',
				name: 'bigwBrandPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 42 },
				description: 'Page (1-42), 48 items per page; Big W lists up to 2,000 results per listing',
				routing: { request: { body: { page: '={{ $value }}' } } },
			},
			{
				displayName: 'Sold By',
				name: 'bigwBrandSoldBy',
				type: 'options',
				default: 'big_w',
				options: [
					{ name: 'Big W', value: 'big_w' },
					{ name: 'Marketplace', value: 'marketplace' },
				],
				description: 'Big_w (sold by Big W) or marketplace (sold by a marketplace seller)',
				routing: { request: { body: { sold_by: '={{ $value }}' } } },
			},
			{
				displayName: 'Sort',
				name: 'bigwBrandSort',
				type: 'options',
				default: 'relevance',
				options: [
					{ name: 'Name: A to Z', value: 'name_asc' },
					{ name: 'Name: Z to A', value: 'name_desc' },
					{ name: 'Newest', value: 'newest' },
					{ name: 'Price: High to Low', value: 'price_desc' },
					{ name: 'Price: Low to High', value: 'price_asc' },
					{ name: 'Relevance', value: 'relevance' },
				],
				description: 'Relevance (default), name_asc, name_desc, price_asc, price_desc or newest',
				routing: { request: { body: { sort: '={{ $value }}' } } },
			},
		],
	},

	// -- Get Deals --
	{
		displayName: 'Type',
		name: 'bigwDealsType',
		type: 'options',
		required: true,
		default: 'clearance',
		options: [
			{ name: 'Big Deal', value: 'big_deal' },
			{ name: 'Clearance', value: 'clearance' },
			{ name: 'Lowest in 14 Days', value: 'lowest_14_days' },
			{ name: 'Lowest in 7 Days', value: 'lowest_7_days' },
			{ name: 'New', value: 'new' },
			{ name: 'Price Drop', value: 'price_drop' },
			{ name: 'Special', value: 'special' },
		],
		displayOptions: show(['deals']),
		description:
			"Clearance (Clearance), price_drop (Price Drop), big_deal (Big Deal), lowest_7_days (Lowest price in 7 days), lowest_14_days (Lowest price in 14 days), new (New) or special (Special): Big W's own deal labels",
		routing: { request: { body: { type: '={{ $value }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'bigwDealsOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['deals']),
		options: [
			{
				displayName: 'Brand',
				name: 'bigwDealsBrand',
				type: 'string',
				default: '',
				description:
					'Restrict to this brand, as Big W lists it (items[].brand, e.g. Breville; any case)',
				routing: { request: { body: { brand: '={{ String($value).trim() || undefined }}' } } },
			},
			{
				displayName: 'Category ID',
				name: 'bigwDealsCategoryId',
				type: 'string',
				default: '',
				description: 'Restrict to this category (categories[].category_id, e.g. 6412118)',
				routing: {
					request: { body: { category_id: '={{ String($value).trim() || undefined }}' } },
				},
			},
			{
				displayName: 'In Stock Only',
				name: 'bigwDealsInStock',
				type: 'boolean',
				default: false,
				description:
					'Whether to send in_stock = true. true: restrict to items Big W shows as in stock.',
				routing: { request: { body: { in_stock: '={{ $value }}' } } },
			},
			{
				displayName: 'Page',
				name: 'bigwDealsPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 42 },
				description: 'Page (1-42), 48 items per page; Big W lists up to 2,000 results per listing',
				routing: { request: { body: { page: '={{ $value }}' } } },
			},
			{
				displayName: 'Sold By',
				name: 'bigwDealsSoldBy',
				type: 'options',
				default: 'big_w',
				options: [
					{ name: 'Big W', value: 'big_w' },
					{ name: 'Marketplace', value: 'marketplace' },
				],
				description: 'Big_w (sold by Big W) or marketplace (sold by a marketplace seller)',
				routing: { request: { body: { sold_by: '={{ $value }}' } } },
			},
			{
				displayName: 'Sort',
				name: 'bigwDealsSort',
				type: 'options',
				default: 'relevance',
				options: [
					{ name: 'Name: A to Z', value: 'name_asc' },
					{ name: 'Name: Z to A', value: 'name_desc' },
					{ name: 'Newest', value: 'newest' },
					{ name: 'Price: High to Low', value: 'price_desc' },
					{ name: 'Price: Low to High', value: 'price_asc' },
					{ name: 'Relevance', value: 'relevance' },
				],
				description: 'Relevance (default), name_asc, name_desc, price_asc, price_desc or newest',
				routing: { request: { body: { sort: '={{ $value }}' } } },
			},
		],
	},

	// -- Find Stores --
	{
		displayName: 'Postcode',
		name: 'bigwStoresPostcode',
		type: 'string',
		default: '',
		placeholder: '2000',
		displayOptions: show(['stores']),
		description: 'A 4-digit Australian postcode',
		routing: { request: { body: { postcode: '={{ String($value).trim() || undefined }}' } } },
	},
	{
		displayName: 'Suburb',
		name: 'bigwStoresSuburb',
		type: 'string',
		default: '',
		placeholder: 'Parramatta',
		displayOptions: show(['stores']),
		description: 'An Australian suburb name, instead of postcode',
		routing: { request: { body: { suburb: '={{ String($value).trim() || undefined }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'bigwStoresOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['stores']),
		options: [
			{
				displayName: 'Latitude',
				name: 'bigwStoresLatitude',
				type: 'number',
				default: -44,
				typeOptions: { minValue: -44, maxValue: -9, numberPrecision: 6 },
				description: 'Latitude, with longitude, instead of postcode',
				routing: { request: { body: { latitude: '={{ $value }}' } } },
			},
			{
				displayName: 'Longitude',
				name: 'bigwStoresLongitude',
				type: 'number',
				default: 112,
				typeOptions: { minValue: 112, maxValue: 154, numberPrecision: 6 },
				description: 'Longitude, with latitude',
				routing: { request: { body: { longitude: '={{ $value }}' } } },
			},
			{
				displayName: 'Max Stores',
				name: 'bigwStoresMax',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 50 },
				description: 'How many stores (1-50, default 10)',
				routing: { request: { body: { max: '={{ $value }}' } } },
			},
		],
	},

	// -- Get Store Stock --
	{
		displayName: 'Product Code',
		name: 'bigwStoreStockCode',
		type: 'string',
		required: true,
		default: '',
		placeholder: '6017521',
		displayOptions: show(['store-stock']),
		description: 'A Big W product code (items[].code)',
		routing: { request: { body: { code: '={{ String($value).trim() }}' } } },
	},
	{
		displayName: 'Store ID',
		name: 'bigwStoreStockStoreId',
		type: 'string',
		required: true,
		default: '',
		placeholder: '0130, 0121',
		displayOptions: show(['store-stock']),
		description:
			'1 to 10 Big W store IDs (stores[].store_id, e.g. 0130). One value, or several comma-separated.',
		routing: {
			request: {
				body: {
					store_id:
						'={{ String($value).includes(",") ? String($value).split(",").map((v) => v.trim()).filter((v) => v) : String($value).trim() || undefined }}',
				},
			},
		},
	},
	{
		displayName: 'Additional Options',
		name: 'bigwStoreStockOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['store-stock']),
		options: [
			{
				displayName: 'Delivery Postcode',
				name: 'bigwStoreStockDeliveryPostcode',
				type: 'string',
				default: '',
				placeholder: '2171',
				description:
					'A 4-digit Australian postcode: adds the delivery options and estimates for it',
				routing: {
					request: { body: { delivery_postcode: '={{ String($value).trim() || undefined }}' } },
				},
			},
			{
				displayName: 'Delivery Suburb',
				name: 'bigwStoreStockDeliverySuburb',
				type: 'string',
				default: '',
				placeholder: 'Horningsea Park',
				description:
					'The suburb of delivery_postcode. Without it, the suburb Big W lists at the top for the postcode is used (3 credits instead of 2).',
				routing: {
					request: { body: { delivery_suburb: '={{ String($value).trim() || undefined }}' } },
				},
			},
		],
	},
];
