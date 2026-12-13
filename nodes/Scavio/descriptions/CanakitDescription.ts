import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['canakit'], operation, ...extra },
});

// CanaKit, CanaKit's own online store (Raspberry Pi kits and boards, Arduino, electronic kits and parts),
// www.canakit.com. 2 operations, 1 credit each; credits_used is the truth. No keyword search. One backend time
// constant, TIME "Usually 1 to 5 s; allow 30 s.", so every request timeout is 30 s. Get Category answers the whole
// category at once (the store shows no pages, sorts or filters), USD only: no Country there (the backend accepts us
// only and refuses ca on category). Get Product takes a Product URL or a Slug (both is a 400) and a Country: us
// (default, not sent, USD) or ca (CAD, the store's own Canadian prices). The backend checks these (refused inputs:
// 400, not charged). An unknown category or product is a charged 404.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 30000, body: {} },
});

const SITE =
	"CanaKit's own online store for Raspberry Pi kits and boards, Arduino, electronic kits and parts. Scavio is not affiliated with CanaKit or Raspberry Pi.";
const CREDITS =
	'Costs 1 credit. Failed calls and refused inputs are not charged; a not-found is charged.';
const PRICES =
	'Prices are as shown on canakit.com, before tax and shipping. Savings are never computed.';
const TIME = 'Usually 1 to 5 seconds; allow up to 30 seconds.';
const TILE =
	'slug, name, link, the price as shown (flagged when the store shows it as a "From" price; empty where the tile shows none, most often a kit with several options) and the store\'s badge (e.g. BEST SELLER, NEW)';

const TEXT = '={{ String($value).trim() || undefined }}';

export const canakitOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['canakit'] } },
		options: [
			{
				name: 'Get Category',
				value: 'category',
				action: 'Get a canakit category',
				description: `A whole CanaKit category in one answer by its path (e.g. raspberry-pi-5, raspberry-pi/pi-pico, raspberry-pi/pi-4-kits, raspberry-pi/pi-500, arduino/boards, arduino/arduino-kits, accessories/cables, accessories/breadboards or electronic-kits/color-organs) or link, in the store's own order: the store shows no pages, sorting or filters for a category. Returns the store, country, currency, site, category, name, link, count, the products (${TILE}), the subcategories, the category path and notes. A parent category (raspberry-pi, arduino, electronic-kits, accessories, or categories for the whole catalog) lists its subcategories instead of products: send a subcategory's category as Category. Prices in USD only. Stock is not shown on a category: send a product's slug or link to Get Product for each option's price, orderable flag and the store's stock label. There is no keyword search: start from a category. An unknown category is a charged 404. ${PRICES} ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/canakit/category'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a canakit product',
				description: `One CanaKit product by its link or slug, in USD or, with Country Canada, in CAD (the store's own Canadian prices, not a conversion). Returns the store, country, currency, site, slug, name, link, brand, SKU, the price as shown (on a page with several options, that of the option listed at the top), the store's stock label (e.g. In Stock) where shown, whether an order option is shown, the option selector linking sibling pages (e.g. Select Memory Size, the current one selected), every option the page lists (e.g. memory size or kit contents) with its name, SKU, own page where the store links one, price, orderable flag and the store's label where it shows one instead (e.g. Sold Out), bullet features, the category path, the store's related items (${TILE}) and notes. Stock units, was or sale prices, ratings, review texts, descriptions and images are not returned. An unknown product is a charged 404. ${PRICES} ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/canakit/product'),
			},
		],
		default: 'category',
	},
];

export const canakitFields: INodeProperties[] = [
	// -- Get Category --
	{
		displayName: 'Category',
		name: 'canakitCategory',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'raspberry-pi-5',
		displayOptions: show(['category']),
		description:
			"A category path as the store's links name it, e.g. raspberry-pi-5, raspberry-pi/pi-pico, raspberry-pi/pi-4-kits, raspberry-pi/pi-500, arduino/boards, arduino/arduino-kits, accessories/cables, accessories/breadboards or electronic-kits/color-organs (raspberry-pi, arduino, electronic-kits, accessories or categories list subcategories; the subcategories of an earlier answer give the paths below a category); or a CanaKit category link without a query, such as https://www.canakit.com/raspberry-pi-5",
		routing: { request: { body: { category: TEXT } } },
	},

	// -- Get Product --
	{
		displayName: 'Product URL',
		name: 'canakitProductUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.canakit.com/raspberry-pi-5-8gb.html',
		displayOptions: show(['product']),
		description: "A CanaKit product link as a product's link from Get Category gives it",
		routing: { request: { body: { url: TEXT } } },
	},
	{
		displayName: 'Slug',
		name: 'canakitProductSlug',
		type: 'string',
		default: '',
		placeholder: 'canakit-raspberry-pi-5-starter-kit-turbine-black',
		displayOptions: show(['product']),
		description:
			"Or the product page name as a product's slug from Get Category gives it (the link without https://www.canakit.com/ and .html, e.g. raspberry-pi-5-8gb), given instead of a URL",
		routing: { request: { body: { slug: TEXT } } },
	},
	{
		displayName: 'Country',
		name: 'canakitCountry',
		type: 'options',
		default: 'us',
		options: [
			{ name: 'Canada (CAD)', value: 'ca' },
			{ name: 'United States (USD)', value: 'us' },
		],
		displayOptions: show(['product']),
		description:
			'The prices: the United States in USD (default) or Canada in CAD, as canakit.com shows them for Canada',
		routing: { request: { body: { country: '={{ $value === "us" ? undefined : $value }}' } } },
	},
];
