import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['dhgate'], operation, ...extra },
});

// DHgate (dhgate.com), the cross-border wholesale and retail marketplace. 3 operations, 1 credit each; credits_used is
// the truth. One site, DHgate's English site, prices in US dollars as shown for the Ship To country (us by default; 192
// ship-to codes, uk for the United Kingdom, gb accepted); no language param. One backend time constant, TIME "Usually
// 2 to 20 s; allow 90 s.", so every request timeout is 90 s. Search Products needs Query, Category ID or both; prices
// take at most 2 decimals and Min Price is not above Max Price; a page above 75 is refused (400). Get Product: Item Code
// or Item URL, exactly one. Get Store: Store ID or Store URL, exactly one. The backend checks these (refused inputs:
// 400, not charged). An item or store DHgate does not have is a charged 404.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 90000, body: {} },
});

const TEXT = '={{ String($value).trim() || undefined }}';

const SHIP_TO_DESCRIPTION =
	"Ship-to country: a two-letter code from DHgate's ship-to list of 192 countries and regions, e.g. us, ca, uk (the United Kingdom; gb is accepted), de, au. Empty: us. Prices and shipping are as DHgate shows them for that destination; the currency stays US dollars.";

const shipTo = (name: string, operation: string): INodeProperties => ({
	displayName: 'Ship To',
	name,
	type: 'string',
	default: '',
	placeholder: 'us',
	displayOptions: show([operation]),
	description: SHIP_TO_DESCRIPTION,
	routing: { request: { body: { ship_to: TEXT } } },
});

export const dhgateOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['dhgate'] } },
		options: [
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a dhgate product',
				description: 'One item by item code or link, priced and shipped for the Ship To country',
				routing: request('/api/v1/dhgate/product'),
			},
			{
				name: 'Get Store',
				value: 'store',
				action: 'Get a dhgate store',
				description: 'One store by store ID or link',
				routing: request('/api/v1/dhgate/store'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search dhgate products',
				description: 'Items for the words typed and a category, shipped to the Ship To country',
				routing: request('/api/v1/dhgate/search'),
			},
		],
		default: 'search',
	},
];

export const dhgateFields: INodeProperties[] = [
	// -- Search Products --
	{
		displayName: 'Query',
		name: 'dhgateSearchQuery',
		type: 'string',
		default: '',
		placeholder: 'led strip lights',
		displayOptions: show(['search']),
		description:
			"Words typed into DHgate's search box, up to 100 characters. Send a query, a Category ID (below) or both.",
		routing: { request: { body: { query: TEXT } } },
	},
	shipTo('dhgateSearchShipTo', 'search'),
	{
		displayName: 'Additional Options',
		name: 'dhgateSearchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['search']),
		options: [
			{
				displayName: "Buyers' Picks Only",
				name: 'dhgateSearchBuyersPicks',
				type: 'boolean',
				default: false,
				description: "Whether to return only items in DHgate's Buyers' Picks filter",
				routing: { request: { body: { buyers_picks: '={{ $value || undefined }}' } } },
			},
			{
				displayName: 'Category ID',
				name: 'dhgateSearchCategoryId',
				type: 'string',
				default: '',
				placeholder: '117',
				description:
					'A DHgate category ID as the category facets list it, with its leading zeros (3, 6, 9 or 12 digits), e.g. 117 (Lights & Lighting), 130001 (Hair Wigs) or 105005019 (Cell Phone Earphones). Empty: all categories.',
				routing: { request: { body: { category_id: TEXT } } },
			},
			{
				displayName: 'Customizable Only',
				name: 'dhgateSearchCustomizable',
				type: 'boolean',
				default: false,
				description: "Whether to return only items in DHgate's Customizable filter",
				routing: { request: { body: { customizable: '={{ $value || undefined }}' } } },
			},
			{
				displayName: 'Free Samples Only',
				name: 'dhgateSearchFreeSamples',
				type: 'boolean',
				default: false,
				description: "Whether to return only items in DHgate's Free Samples filter",
				routing: { request: { body: { free_samples: '={{ $value || undefined }}' } } },
			},
			{
				displayName: 'Free Shipping Only',
				name: 'dhgateSearchFreeShipping',
				type: 'boolean',
				default: false,
				description: 'Whether to return only Free Shipping items',
				routing: { request: { body: { free_shipping: '={{ $value || undefined }}' } } },
			},
			{
				displayName: 'Max Minimum Order',
				name: 'dhgateSearchMaxMinOrder',
				type: 'number',
				default: 0,
				typeOptions: { minValue: 0, maxValue: 1000000 },
				description:
					"Items whose minimum order is at most this many units (DHgate's Min. Order filter), or 0 for no limit.",
				routing: { request: { body: { max_min_order: '={{ $value || undefined }}' } } },
			},
			{
				displayName: 'Max Price',
				name: 'dhgateSearchMaxPrice',
				type: 'number',
				default: 0,
				typeOptions: { minValue: 0, maxValue: 1000000, numberPrecision: 2 },
				description: 'Highest price in US dollars, up to 2 decimals, or 0 for no limit',
				routing: { request: { body: { max_price: '={{ $value || undefined }}' } } },
			},
			{
				displayName: 'Min Price',
				name: 'dhgateSearchMinPrice',
				type: 'number',
				default: 0,
				typeOptions: { minValue: 0, maxValue: 1000000, numberPrecision: 2 },
				description:
					"Lowest price in US dollars, up to 2 decimals (DHgate's price filter), or 0 for no limit",
				routing: { request: { body: { min_price: '={{ $value || undefined }}' } } },
			},
			{
				displayName: 'Page',
				name: 'dhgateSearchPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 75 },
				description:
					'Page, 1 to 75, of 40 results each plus the ads the page mixes in. DHgate pages through at most 3,000 results per search.',
				routing: { request: { body: { page: '={{ $value }}' } } },
			},
			{
				displayName: 'Rated 4 Stars and Up Only',
				name: 'dhgateSearchRating4Up',
				type: 'boolean',
				default: false,
				description: "Whether to return only items rated 4 stars and up (DHgate's 4 & Up filter)",
				routing: { request: { body: { rating_4_up: '={{ $value || undefined }}' } } },
			},
			{
				displayName: 'Ship From',
				name: 'dhgateSearchShipFrom',
				type: 'string',
				default: '',
				placeholder: 'us',
				description:
					"DHgate's Ship From filter, the warehouse country: a code the Ship From facet lists for the search and Ship To, e.g. us or cn for US orders, de for German orders. Empty: every warehouse.",
				routing: { request: { body: { ship_from: TEXT } } },
			},
			{
				displayName: 'Sort',
				name: 'dhgateSearchSort',
				type: 'options',
				default: 'best_match',
				options: [
					{ name: "Best Match (DHgate's Own Order)", value: 'best_match' },
					{ name: 'Bestselling', value: 'bestselling' },
					{ name: 'Customer Review (Top Rated)', value: 'top_rated' },
					{ name: 'Price: High to Low', value: 'price_desc' },
					{ name: 'Price: Low to High', value: 'price_asc' },
					{ name: 'Recently Listed (Newest)', value: 'newest' },
				],
				description: 'The order of the items, as DHgate sorts them',
				routing: {
					request: { body: { sort: '={{ $value === "best_match" ? undefined : $value }}' } },
				},
			},
		],
	},

	// -- Get Product --
	{
		displayName: 'Look Up By',
		name: 'dhgateProductMode',
		type: 'options',
		default: 'item_code',
		options: [
			{ name: 'Item Code', value: 'item_code' },
			{ name: 'Item Link', value: 'url' },
		],
		displayOptions: show(['product']),
		description: 'An item code, or a product link on dhgate.com',
	},
	{
		displayName: 'Item Code',
		name: 'dhgateProductItemCode',
		type: 'string',
		required: true,
		default: '',
		placeholder: '1044406541',
		displayOptions: show(['product'], { dhgateProductMode: ['item_code'] }),
		description:
			'An item code as a search row gives it: the number in a DHgate product link (6 to 12 digits)',
		routing: { request: { body: { item_code: TEXT } } },
	},
	{
		displayName: 'Item URL',
		name: 'dhgateProductUrl',
		type: 'string',
		required: true,
		default: '',
		displayOptions: show(['product'], { dhgateProductMode: ['url'] }),
		description:
			'A product link on dhgate.com, as the URL of a search row gives it: a /product/ address ending in the item code and .html',
		routing: { request: { body: { url: TEXT } } },
	},
	shipTo('dhgateProductShipTo', 'product'),

	// -- Get Store --
	{
		displayName: 'Look Up By',
		name: 'dhgateStoreMode',
		type: 'options',
		default: 'store_id',
		options: [
			{ name: 'Store ID', value: 'store_id' },
			{ name: 'Store Link', value: 'url' },
		],
		displayOptions: show(['store']),
		description: 'A store ID, or a store link on dhgate.com',
	},
	{
		displayName: 'Store ID',
		name: 'dhgateStoreId',
		type: 'string',
		required: true,
		default: '',
		placeholder: '21866484',
		displayOptions: show(['store'], { dhgateStoreMode: ['store_id'] }),
		description: 'A store ID as a search row or Get Product gives it (4 to 12 digits)',
		routing: { request: { body: { store_id: TEXT } } },
	},
	{
		displayName: 'Store URL',
		name: 'dhgateStoreUrl',
		type: 'string',
		required: true,
		default: '',
		displayOptions: show(['store'], { dhgateStoreMode: ['url'] }),
		description:
			'A store link on dhgate.com: a /store/ address with the store ID, as a search row gives it',
		routing: { request: { body: { url: TEXT } } },
	},
	{
		displayName: 'Page',
		name: 'dhgateStorePage',
		type: 'number',
		default: 1,
		typeOptions: { minValue: 1, maxValue: 500 },
		displayOptions: show(['store']),
		description: "Page of the store's Top Selling list, 1 to 500, of 24 items each",
		routing: { request: { body: { page: '={{ $value > 1 ? $value : undefined }}' } } },
	},
];
