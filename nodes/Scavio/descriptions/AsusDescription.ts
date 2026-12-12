import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['asus'], operation, ...extra },
});

// ASUS's own online store (laptops, displays and desktops, handhelds, motherboards and components, networking,
// accessories). 2 operations, 1 credit each; credits_used is the truth. Five markets (ASUS_COUNTRIES): us (USD, default,
// not sent), ca (CAD, English), gb (GBP), au (AUD), de (EUR, German store); with a URL the link's market is used and
// Country must agree with it. Two backend time constants: TIME "Usually 3 to 12 s; allow 60 s." for Get Product (request
// timeout 60 s) and TIME_LISTING "Usually 12 to 40 s; allow 180 s." for Get Category (request timeout 180 s). Get
// Category: 12 items a page (ASUS_PAGE_SIZE), Page 1 to 5 (ASUS_MAX_PAGE); sorts per market (ASUS_MARKET_SORTS): the
// store's default (newest in us, ca, au; in_stock in gb, de; not sent), price_asc and price_desc everywhere but gb;
// Subcategory empty or all = the whole category. Get Product takes a Product URL (items[].buy_url) or a Slug, never both.
// The backend checks these (refused inputs: 400, not charged). A listing or product page the store does not have is a
// charged 404. No keyword search.
const request = (url: string, timeout: number) => ({
	request: { method: 'POST' as const, url, timeout, body: {} },
});

const SITE = "ASUS's own online store. Scavio is not affiliated with ASUS or ROG.";
const CREDITS = 'Costs 1 credit. Failed calls and refused inputs are not charged; a not-found is charged.';
const MARKETS =
	'Markets: United States (default, USD), Canada (CAD), United Kingdom (GBP), Australia (AUD) and Germany (EUR, German store), each in its own currency.';
const PRICES =
	"Prices are as shown by ASUS: the price asked now and, when ASUS shows one, the higher regular price with the site's own discount wording. Savings are never computed.";
const NO_SEARCH = 'Keyword search is not offered: browse with Get Category.';
const TIME = 'Usually 3 to 12 seconds; allow up to 60 seconds.';
const TIME_LISTING = 'Usually 12 to 40 seconds; allow up to 180 seconds.';

const TEXT = '={{ String($value).trim() || undefined }}';

export const asusOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['asus'] } },
		options: [
			{
				name: 'Get Category',
				value: 'category',
				action: 'Get an asus store category',
				description: `One page of an ASUS store category or subcategory (laptops, displays and desktops, handhelds, motherboards and components, networking, accessories): the store, country, currency, category, category name, subcategory, subcategory name, sort, sorts, page, page size, page count, the store's total, count, 12 items a page (ID, part number, name, model link, store link (null for an item without a single store page), price, regular price, the site's discount text, starting-at flag, availability as the store's own button state (in stock, out of stock, pre-order, choose options), button text, New and Deal flags, size, colors, spec bullets, image), the category's subcategories with counts, the store's categories and notes. Pages 1 to 5, in the store's default order or by price. Some items appear twice, once per configuration (the part number differs). Send an item's store link to Get Product. A category or subcategory the store does not list is a charged 404. ${NO_SEARCH} ${MARKETS} ${PRICES} ${TIME_LISTING} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/asus/category', 180000),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get an asus store product',
				description: `One product page of the ASUS store by its link (an item's store link from Get Category) or slug: the store, country, currency, URL, the configuration SKU the link names (requested SKU), ID, SKU, name, brand, price, regular price, starting-at flag, availability (the store's own stock state), whether the product is configurable, its options (such as processor, memory, storage and color), every configuration (ID, SKU, options, price, regular price, whether the store offers it now), images, the configuration the link names and notes. A page the store does not have is a charged 404. ${MARKETS} ${PRICES} ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/asus/product', 60000),
			},
		],
		default: 'category',
	},
];

export const asusFields: INodeProperties[] = [
	{
		displayName: 'Country',
		name: 'asusCountry',
		type: 'options',
		default: 'us',
		options: [
			{ name: 'Australia (AUD)', value: 'au' },
			{ name: 'Canada (CAD)', value: 'ca' },
			{ name: 'Germany (EUR, German)', value: 'de' },
			{ name: 'United Kingdom (GBP)', value: 'gb' },
			{ name: 'United States (USD)', value: 'us' },
		],
		displayOptions: show(['category', 'product']),
		description:
			"The store's market, in its own currency. With a Product URL, the link's market is used and must agree with it.",
		routing: { request: { body: { country: '={{ $value === "us" ? undefined : $value }}' } } },
	},

	// -- Get Category --
	{
		displayName: 'Category',
		name: 'asusCategory',
		type: 'string',
		required: true,
		default: 'laptops',
		placeholder: 'laptops',
		displayOptions: show(['category']),
		description:
			'A store category slug as the category list of Get Category gives it: laptops, displays-desktops, mobile-handhelds, motherboards-components, networking-iot-servers or accessories in the US store',
		routing: { request: { body: { category: TEXT } } },
	},
	{
		displayName: 'Subcategory',
		name: 'asusSubcategory',
		type: 'string',
		default: '',
		placeholder: 'for-gaming',
		displayOptions: show(['category']),
		description: 'A subcategory slug as Get Category lists it (e.g. for-gaming under laptops); leave empty for the whole category',
		routing: { request: { body: { subcategory: TEXT } } },
	},
	{
		displayName: 'Additional Options',
		name: 'asusCategoryOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['category']),
		options: [
			{
				displayName: 'Page',
				name: 'asusCategoryPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 5 },
				description: 'Page number, 1 to 5 (12 items a page)',
				routing: { request: { body: { page: '={{ $value || undefined }}' } } },
			},
			{
				displayName: 'Sort',
				name: 'asusCategorySort',
				type: 'options',
				default: 'default',
				options: [
					{ name: 'Price: High to Low', value: 'price_desc' },
					{ name: 'Price: Low to High', value: 'price_asc' },
					{ name: 'Store Default', value: 'default' },
				],
				description:
					"The store's own default order (newest in the United States, Canada and Australia; In Stock in the United Kingdom and Germany) or a price sort. The United Kingdom offers only its default. The store orders by its own price key, which can differ from the price shown.",
				routing: { request: { body: { sort: '={{ $value === "default" ? undefined : $value }}' } } },
			},
		],
	},

	// -- Get Product --
	{
		displayName: 'Product URL',
		name: 'asusProductUrl',
		type: 'string',
		default: '',
		placeholder: 'https://eshop.asus.com/us/90nr0k11-m000y0-asus-tuf-gaming-f16-2026.html',
		displayOptions: show(['product']),
		description: "A product page of the ASUS store: an item's store link from Get Category. The market is read from the link.",
		routing: { request: { body: { url: TEXT } } },
	},
	{
		displayName: 'Slug',
		name: 'asusProductSlug',
		type: 'string',
		default: '',
		placeholder: '90nr0k11-m000y0-asus-tuf-gaming-f16-2026',
		displayOptions: show(['product']),
		description: 'Or the page name of a store product link without .html, with Country, given instead of a URL',
		routing: { request: { body: { slug: TEXT } } },
	},
];
