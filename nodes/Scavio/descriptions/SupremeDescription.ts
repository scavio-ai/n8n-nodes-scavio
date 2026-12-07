import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[]) => ({
	show: { resource: ['supreme'], operation },
});

// Supreme's online stores (us, eu, uk, jp) and Supreme's own shops. 3 operations, 1 credit each on every market.
// credits_used is the truth. There is no search endpoint: Get Catalog returns the store's current list and Keyword filters
// that one answer. Every operation usually answers in 1 to 6 s, sometimes about 25 s, and carries a 120s timeout. Market is
// sent only when not us, so a product link picks its own store. The backend checks handle / url (one of the two) and the
// market (refused inputs: 400, not charged). A closed store or a waiting page is an uncharged 503.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 120000, body: {} },
});

const SITE = "Supreme's online store (supreme.com).";
const CREDITS = 'Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit.';
const MARKETS =
	"Markets, chosen with Market: United States (USD), Europe (EUR, prices and availability as shown in Germany), United Kingdom (GBP) and Japan (JPY, product names and most text in English); each is that store's own items, prices and availability.";
const NO_SEARCH = 'The site has no search: start with Get Catalog, then Get Product.';
const SNAPSHOT = 'The answer is a snapshot of the page at that moment.';
const PRICES =
	"Prices are as shown by Supreme in the store's currency. The was price is the store's own earlier price, null when the store gives none.";
const STOCK = "Available and sold out are the store's own flags; there are no unit counts.";
const ITEM =
	'handle, name, color, style code, category, URL, price, was price, and on-sale, new and sold-out flags';
const LATER =
	'When Supreme has closed the online store or shows a waiting page, the answer is an uncharged 503: try again later.';
const TIME = 'Usually 1 to 6 seconds, sometimes about 25 seconds; allow up to 120 seconds.';

const TEXT = '={{ String($value).trim() || undefined }}';

export const supremeOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['supreme'] } },
		options: [
			{
				name: 'Get Catalog',
				value: 'catalog',
				action: 'Get the supreme catalog',
				description: `Start here to find items. What the online store lists at the moment, whole or one category: the store, market, language, currency, category, keyword, URL, catalog total (everything the store lists), total (the matches), count, items, the number of items per category and notes. Each item carries its ${ITEM}, image and sizes with their availability. Each color is its own item; colors of one design share the style code. The site has no search: Keyword only filters this one list. There are no pages. Some categories, such as sale, shorts or t-shirts, can be empty: that is a charged empty list. ${SNAPSHOT} ${MARKETS} ${PRICES} ${STOCK} ${LATER} ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/supreme/catalog'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a supreme product',
				description: `One item in one color by its handle or link: the store, market, language, currency, ${ITEM}, description, sizes, images and notes. Each size carries its availability, price, was price, SKU and barcode. ${NO_SEARCH} Handles differ per market, and other colors are separate items of Get Catalog with the same style code. Unit counts, shop stock, reviews and price history are not included. ${SNAPSHOT} ${MARKETS} ${PRICES} ${STOCK} An item that is gone is a charged 404. ${LATER} ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/supreme/product'),
			},
			{
				name: 'Get Stores',
				value: 'stores',
				action: 'Get supreme stores',
				description: `Supreme's own shops worldwide, as the site lists them: the city sent, total, count, stores (store ID, name, address, coordinates, phone and hours) and notes. Product stock in a shop is not available. ${TIME} ${CREDITS}`,
				routing: request('/api/v1/supreme/stores'),
			},
		],
		default: 'catalog',
	},
];

export const supremeFields: INodeProperties[] = [
	// -- Market: Get Catalog, Get Product --
	{
		displayName: 'Market',
		name: 'supremeMarket',
		type: 'options',
		default: 'us',
		options: [
			{ name: 'Europe (EUR)', value: 'eu' },
			{ name: 'Japan (JPY)', value: 'jp' },
			{ name: 'United Kingdom (GBP)', value: 'uk' },
			{ name: 'United States (USD)', value: 'us' },
		],
		displayOptions: show(['catalog', 'product']),
		description:
			"The Supreme online store, which has its own items and handles. Leave it on United States with a product URL: the link's store picks the market.",
		routing: { request: { body: { market: '={{ $value === "us" ? undefined : $value }}' } } },
	},

	// -- Get Catalog --
	{
		displayName: 'Category',
		name: 'supremeCatalogCategory',
		type: 'options',
		default: 'all',
		options: [
			{ name: 'Accessories', value: 'accessories' },
			{ name: 'All', value: 'all' },
			{ name: 'Bags', value: 'bags' },
			{ name: 'Hats', value: 'hats' },
			{ name: 'Jackets', value: 'jackets' },
			{ name: 'New', value: 'new' },
			{ name: 'Pants', value: 'pants' },
			{ name: 'Sale', value: 'sale' },
			{ name: 'Shirts', value: 'shirts' },
			{ name: 'Shoes', value: 'shoes' },
			{ name: 'Shorts', value: 'shorts' },
			{ name: 'Skate', value: 'skate' },
			{ name: 'Sweatshirts', value: 'sweatshirts' },
			{ name: 'T-Shirts', value: 't-shirts' },
			{ name: 'Tops / Sweaters', value: 'tops-sweaters' },
		],
		displayOptions: show(['catalog']),
		description: "One category of the store's menu, or the whole list",
		routing: { request: { body: { category: '={{ $value === "all" ? undefined : $value }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'supremeCatalogOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['catalog']),
		options: [
			{
				displayName: 'Keyword',
				name: 'supremeCatalogKeyword',
				type: 'string',
				default: '',
				placeholder: 'box logo',
				description:
					'Keeps the items of this one list that match every word. Each word must start a word of the name, color, style code or category. A filter, not a site search.',
				routing: { request: { body: { keyword: TEXT } } },
			},
			{
				displayName: 'Max Items',
				name: 'supremeCatalogLimit',
				type: 'number',
				default: 50,
				typeOptions: { minValue: 1, maxValue: 500 },
				description: 'The most items to return, 1 to 500. Without this option every match is returned.',
				routing: { request: { body: { limit: '={{ $value }}' } } },
			},
		],
	},

	// -- Get Product --
	{
		displayName: 'Handle',
		name: 'supremeProductHandle',
		type: 'string',
		default: '',
		placeholder: 'zwliej0szfmljotq',
		displayOptions: show(['product']),
		description:
			'A product handle as Get Catalog lists it for the same market, given instead of a product URL',
		routing: { request: { body: { handle: TEXT } } },
	},
	{
		displayName: 'Product URL',
		name: 'supremeProductUrl',
		type: 'string',
		default: '',
		placeholder: 'https://us.supreme.com/products/zwliej0szfmljotq',
		displayOptions: show(['product']),
		description: 'Or a product link as Get Catalog lists it, whose store picks the market',
		routing: { request: { body: { url: TEXT } } },
	},

	// -- Get Stores --
	{
		displayName: 'City',
		name: 'supremeStoresCity',
		type: 'string',
		default: '',
		placeholder: 'Seoul',
		displayOptions: show(['stores']),
		description: 'Part of the shop name or address, or empty for every shop',
		routing: { request: { body: { city: TEXT } } },
	},
];
