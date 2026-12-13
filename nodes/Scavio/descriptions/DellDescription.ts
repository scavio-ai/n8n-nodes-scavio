import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['dell'], operation, ...extra },
});

// Dell's own online store (laptops, desktops, monitors, accessories and the other brands Dell sells). 3 operations, 1
// credit each; credits_used is the truth. Seven markets (DELL_COUNTRIES): us (USD, default, not sent), ca (CAD), gb (GBP),
// de (EUR, German store), fr (EUR, French store), au (AUD), jp (JPY, Japanese store). One backend time constant, TIME
// "Usually 4 to 15 s; allow 60 s.", so every request timeout is 60 s. Search Products: 12 items a page (DELL_PAGE_SIZE),
// Page 1 to 50 (DELL_MAX_PAGE), sorts relevance (default, not sent) / price_asc / price_desc (DELL_SORTS), Filters up to 10
// refinement ids (DELL_MAX_FILTERS) comma-separated from facets[].values[].id (the backend takes a list or a
// comma-separated string). Get Product takes a product link only; its market is read from the link (no Country field).
// Get Deals: US store only (other countries are a 400), categories DELL_DEAL_CATEGORIES (all = default, not sent). The
// backend checks these (refused inputs: 400, not charged). A configuration Dell no longer offers, or an item it does not
// list, is a charged 404.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 60000, body: {} },
});

const SITE = "Dell's own online store. Scavio is not affiliated with Dell, XPS or Alienware.";
const CREDITS = 'Costs 1 credit. Failed calls and refused inputs are not charged; a not-found is charged.';
const MARKETS =
	'Markets: United States (default, USD), Canada (CAD), United Kingdom (GBP), Germany (EUR, German store), France (EUR, French store), Australia (AUD) and Japan (JPY, Japanese store), each in its own currency and language.';
const PRICES =
	"Prices are as shown by Dell: the price asked now and, when Dell shows one, the struck-through compare price with Dell's own label for it (Estimated Value in the US store) and the saving Dell shows. Savings are never computed. The price is empty when Dell shows no price for an item (some business systems); tax wording is as Dell shows it.";
const TIME = 'Usually 4 to 15 seconds; allow up to 60 seconds.';
const ITEM =
	"ID, name, link, model code, image, price, compare price, Dell's label for it, savings, savings percent, price excluding tax, tax note, availability (available or out of stock as Dell marks it), deal flag, rating, review count, key specs, promo text as shown";

const TEXT = '={{ String($value).trim() || undefined }}';

export const dellOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['dell'] } },
		options: [
			{
				name: 'Get Deals',
				value: 'deals',
				action: 'Get dell store deals',
				description: `The items of one of Dell's own deals pages in the US store, in Dell's order, up to 36: the deals home or laptop, desktop, gaming PC, monitor, PC accessory or business deals. Returns the store, country, currency, category, page title, Dell's total for the page (it can be higher than the items listed), count, the items (${ITEM}) and notes. Send an item's link to Get Product. US store only (USD); use Search Products in other countries. ${PRICES} ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/dell/deals'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a dell store product',
				description: `One Dell product page by its link (an item's link from Search Products or Get Deals; the market is read from the link). A computer page is one configuration: the configurations the page shows with their price, compare price, savings, deal flag, promo text and spec lines, and the number of configurations Dell offers for the model (it can be more than the page shows). An accessory, monitor or other-brand item comes with its GTIN and manufacturer part number. Both with the store, country, currency, ID, kind (system or accessory), name, brand, model, model code, link, category path, price, compare price, Dell's label for it, savings, price excluding tax, availability, Dell's own stock state and hot-deal flag, rating, rating count, review count, the newest reviews the page carries (up to 10: title, text, rating, date and Dell's verified-buyer mark; no reviewer names), tech specs, images and notes. A configuration Dell no longer offers, or an item it does not list, is a charged 404. ${MARKETS} ${PRICES} ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/dell/product'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search dell store products',
				description: `One page of Dell's own store search for the words typed: Dell computers, monitors, accessories and the other brands Dell sells, 12 items a page, pages 1 to 50, in Dell's relevance order or by price, narrowed by Dell's own filters. Returns the store, country, currency, query, sort, filters, page, page size, page count, Dell's total, count, no match (true when Dell matches nothing for the words, with no items), the items (${ITEM}; a computer appears once per configuration), every filter of the page with its value counts, the sorts and notes. The total is Dell's figure and can differ from one page to the next. Send an item's link to Get Product. ${MARKETS} ${PRICES} ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/dell/search'),
			},
		],
		default: 'search',
	},
];

export const dellFields: INodeProperties[] = [
	{
		displayName: 'Country',
		name: 'dellCountry',
		type: 'options',
		default: 'us',
		options: [
			{ name: 'Australia (AUD)', value: 'au' },
			{ name: 'Canada (CAD)', value: 'ca' },
			{ name: 'France (EUR, French)', value: 'fr' },
			{ name: 'Germany (EUR, German)', value: 'de' },
			{ name: 'Japan (JPY, Japanese)', value: 'jp' },
			{ name: 'United Kingdom (GBP)', value: 'gb' },
			{ name: 'United States (USD)', value: 'us' },
		],
		displayOptions: show(['search']),
		description: "The store's market, in its own currency and language",
		routing: { request: { body: { country: '={{ $value === "us" ? undefined : $value }}' } } },
	},

	// -- Search Products --
	{
		displayName: 'Query',
		name: 'dellQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'laptop',
		displayOptions: show(['search']),
		description: "Search words, as typed in Dell's own store search (e.g. laptop, monitor, docking station)",
		routing: { request: { body: { query: TEXT } } },
	},
	{
		displayName: 'Additional Options',
		name: 'dellSearchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['search']),
		options: [
			{
				displayName: 'Filters',
				name: 'dellSearchFilters',
				type: 'string',
				default: '',
				placeholder: 'xps-product-line,16-gb-memory',
				description:
					"Up to 10 refinement IDs, comma-separated, as the filter values of an earlier answer list them (their ID), e.g. xps-product-line, 16-gb-memory, 1001-3000-price. Price bands are filters. IDs from different filters narrow the results the way Dell's own filter panel does.",
				routing: { request: { body: { filters: TEXT } } },
			},
			{
				displayName: 'Page',
				name: 'dellSearchPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 50 },
				description: 'Page number, 1 to 50 (12 items a page)',
				routing: { request: { body: { page: '={{ $value || undefined }}' } } },
			},
			{
				displayName: 'Sort',
				name: 'dellSearchSort',
				type: 'options',
				default: 'relevance',
				options: [
					{ name: 'Price: High to Low', value: 'price_desc' },
					{ name: 'Price: Low to High', value: 'price_asc' },
					{ name: 'Relevance', value: 'relevance' },
				],
				description: "Dell's relevance order (default) or a price sort, as Dell's own Sort By menu offers them",
				routing: { request: { body: { sort: '={{ $value === "relevance" ? undefined : $value }}' } } },
			},
		],
	},

	// -- Get Product --
	{
		displayName: 'Product URL',
		name: 'dellProductUrl',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'https://www.dell.com/en-us/shop/laptop-computers/spd/dell16laptopdc16250/dc16250_fixed_16',
		displayOptions: show(['product']),
		description:
			"A Dell product page link as an item's link from Search Products or Get Deals gives it: a computer configuration (.../spd/...) or an accessory, monitor or other-brand item (.../apd/...). The market is read from the link.",
		routing: { request: { body: { url: TEXT } } },
	},

	// -- Get Deals --
	{
		displayName: 'Deals Page',
		name: 'dellDealsCategory',
		type: 'options',
		default: 'all',
		options: [
			{ name: 'All Deals', value: 'all' },
			{ name: 'Business Deals', value: 'business-deals' },
			{ name: 'Desktop Deals', value: 'desktop-deals' },
			{ name: 'Gaming PC Deals', value: 'gaming-pc-deals' },
			{ name: 'Laptop Deals', value: 'laptop-deals' },
			{ name: 'Monitor Deals', value: 'monitor-deals' },
			{ name: 'PC Accessories Deals', value: 'pc-accessories-deals' },
		],
		displayOptions: show(['deals']),
		description: "One of Dell's own deals pages in the US store (the deals home by default)",
		routing: { request: { body: { category: '={{ $value === "all" ? undefined : $value }}' } } },
	},
];
