import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[]) => ({
	show: { resource: ['louisvuitton'], operation },
});

// Louis Vuitton's online store (louisvuitton.com). 4 operations, 2 credits each on every market. credits_used is the
// truth. There is no search endpoint: the path is Get Categories -> Get Category -> Get Product. Every operation usually
// answers in 3 to 15 s and carries a 120s timeout. Country (us, fr, jp) is on categories only and sent only when not us:
// category and product take a full link, whose storefront picks the country. Get Stores is US only. The backend checks
// the links (refused inputs: 400, not charged).
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 120000, body: {} },
});

const SITE = "Louis Vuitton's online store (louisvuitton.com).";
const CREDITS = 'Failed calls and refused inputs are not charged; a not-found is charged. Costs 2 credits.';
const MARKETS =
	"United States (USD, English), France (EUR, French) and Japan (JPY, Japanese); each is that storefront's own products, prices and text.";
const LINK_MARKETS = `The link's storefront picks the market: ${MARKETS}`;
const NO_SEARCH =
	'Keyword search is not available: start with Get Categories, then Get Category, then Get Product.';
const PRICES =
	"Prices are as shown by Louis Vuitton in the storefront's currency. An item whose price the site does not show carries the price-on-request flag and no price.";
const PRICE = 'price, price text, starting-price and price-on-request flags';
const LINK =
	'Send the link as listed: the site answers only current links, and an outdated one can give an uncharged 502.';
const TIME = 'Usually 3 to 15 seconds; allow up to 120 seconds.';

const TEXT = '={{ String($value).trim() || undefined }}';

export const louisvuittonOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['louisvuitton'] } },
		options: [
			{
				name: 'Get Categories',
				value: 'categories',
				action: 'Get louis vuitton categories',
				description: `Start here to find products. The product categories in the site's menu, named in the storefront's language: the store, country, language, currency, count, categories (name, parents and the URL to send to Get Category) and notes. ${NO_SEARCH} Markets, chosen with Country: ${MARKETS} ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/louisvuitton/categories'),
			},
			{
				name: 'Get Category',
				value: 'category',
				action: 'Get a louis vuitton category',
				description: `One category by its link, up to 24 items a page: the store, country, language, currency, category name, URL, page, page size, total (the site's own count), total pages, has more, count, items, sections and notes. Each item carries its SKU, product ID, name, URL, ${PRICE}, the buy-online flag (the site's own flag that it can be bought online at the moment, no unit counts), tag, material and variants. ${NO_SEARCH} Sorts and filters are not available either. Some categories, such as watches, are shown by the site in sections: those answer the first items of each section, up to 4 sections a page, with no total. ${LINK_MARKETS} ${PRICES} ${LINK} A category the storefront does not have is a charged 404. ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/louisvuitton/category'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a louis vuitton product',
				description: `One product by its link: the store, country, language, currency, SKU, product ID, name, URL, ${PRICE}, sold-online, sold-by-client-services, back-order and personalizable flags, tag, color, material, size, dimensions, details, categories, variants, SKUs and notes. Variants are the other colors and sizes with their prices, and the same design in other materials or models with a link and no price. Sold online is not stock: it can stay true while the item is out of stock. Unit counts, store stock, reviews, images and price history are not included. ${NO_SEARCH} ${LINK_MARKETS} ${PRICES} ${LINK} A product that is gone is a charged 404. ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/louisvuitton/product'),
			},
			{
				name: 'Get Stores',
				value: 'stores',
				action: 'Get louis vuitton stores',
				description: `The US stores in Louis Vuitton's own store locator, by state or city: the state and city sent, total, count, stores (store ID, name, URL, address, coordinates, phone, hours, closing days, pickup and flagship flags and departments), the number of stores per state and notes. US only. Pickup marks a store that hands out online orders. Product stock in a store is not available, and a closed store can stay listed with "(CLOSED)" in its name. ${TIME} ${CREDITS}`,
				routing: request('/api/v1/louisvuitton/stores'),
			},
		],
		default: 'categories',
	},
];

export const louisvuittonFields: INodeProperties[] = [
	// -- Get Categories --
	{
		displayName: 'Country',
		name: 'louisvuittonCountry',
		type: 'options',
		default: 'us',
		options: [
			{ name: 'France (EUR)', value: 'fr' },
			{ name: 'Japan (JPY)', value: 'jp' },
			{ name: 'United States (USD)', value: 'us' },
		],
		displayOptions: show(['categories']),
		description:
			'The Louis Vuitton storefront, whose links then keep Get Category and Get Product on the same storefront',
		routing: { request: { body: { country: '={{ $value === "us" ? undefined : $value }}' } } },
	},

	// -- Get Category --
	{
		displayName: 'Category URL',
		name: 'louisvuittonCategoryUrl',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'https://us.louisvuitton.com/eng-us/women/handbags/all-handbags/_/N-tfr7qdp',
		displayOptions: show(['category']),
		description:
			'A category link as Get Categories or the categories of a product list it. Filtered and search links are refused.',
		routing: { request: { body: { url: '={{ String($value).trim() }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'louisvuittonCategoryOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['category']),
		options: [
			{
				displayName: 'Page',
				name: 'louisvuittonCategoryPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 100 },
				description: 'Page, 1 to 100, of up to 24 items each',
				routing: { request: { body: { page: '={{ $value }}' } } },
			},
		],
	},

	// -- Get Product --
	{
		displayName: 'Product URL',
		name: 'louisvuittonProductUrl',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'https://us.louisvuitton.com/eng-us/products/high-rise-monogram-nvprod4690067v/M46784',
		displayOptions: show(['product']),
		description:
			'A product link ending in the SKU, as a category item or a product variant gives it. A SKU alone does not work.',
		routing: { request: { body: { url: '={{ String($value).trim() }}' } } },
	},

	// -- Get Stores --
	{
		displayName: 'State',
		name: 'louisvuittonStoresState',
		type: 'string',
		default: '',
		placeholder: 'NY',
		displayOptions: show(['stores']),
		description: 'A two-letter US state code, such as NY, or empty for every state',
		routing: { request: { body: { state: TEXT } } },
	},
	{
		displayName: 'City',
		name: 'louisvuittonStoresCity',
		type: 'string',
		default: '',
		placeholder: 'New York',
		displayOptions: show(['stores']),
		description: 'Part of the city or store name',
		routing: { request: { body: { city: TEXT } } },
	},
];
