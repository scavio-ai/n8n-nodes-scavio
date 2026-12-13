import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['corsair'], operation, ...extra },
});

// Corsair's own online store (keyboards, mice, headsets, PC components and cases, power supplies, cooling, memory,
// streaming gear, incl. the Elgato and SCUF items it sells). 3 operations, 1 credit each; credits_used is the truth. 11
// store-languages in 10 countries (CORSAIR_MARKETS): us (USD, default, not sent), ca (CAD; Language en, default, not
// sent, or fr), gb (GBP), de / fr / es / it (EUR, own language), pl (PLN), se (SEK), jp (JPY). One backend time
// constant, TIME "Usually 3 to 12 s; allow 60 s.", so every request timeout is 60 s. Search Products: one page of up to
// 36 items (CORSAIR_SEARCH_SIZE), no paging, sort or filters. Get Category: up to 24 items (CORSAIR_CATEGORY_SIZE), page
// 1 only, sorts CORSAIR_SORTS (featured = default, not sent), Filters up to 6 ids (CORSAIR_MAX_FILTERS) comma-separated
// from facets[].values[].id (the backend takes a list or a comma-separated string). Get Product takes a Product URL or a
// SKU (the URL wins); with a link (category or product) the link's store is used and Country / Language must agree with
// it. The backend checks these (refused inputs: 400, not charged). An unknown category or a SKU the store does not list is
// a charged 404.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 60000, body: {} },
});

const SITE = "Corsair's own online store. Scavio is not affiliated with Corsair, Elgato or SCUF.";
const CREDITS = 'Costs 1 credit. Failed calls and refused inputs are not charged; a not-found is charged.';
const MARKETS =
	"Markets: United States (default, USD), Canada (CAD, English or French), United Kingdom (GBP), Germany, France, Spain and Italy (EUR, each in its own language), Poland (PLN), Sweden (SEK) and Japan (JPY), each in its own currency and language. Product names come in the store's language; tech spec labels are in English in every store.";
const PRICES =
	'Prices are as shown by Corsair: the current price, the original price Corsair shows next to it and the discount it shows. Savings are never computed. Every price is empty when Corsair shows no price for an item.';
const STOCK =
	"Inventory is the unit figure in Corsair's own product data, as given: it can be 0 or below for an item sold on backorder, and Corsair's European stores share one figure, as do its US and Canadian stores. Online store only: no store stock.";
const TIME = 'Usually 3 to 12 seconds; allow up to 60 seconds.';
const ITEM =
	"SKU, name, link, brand, kind (bundles with their bundle items and Corsair's own MSRP, bundle price and final bundle price per item), price, regular price, discount, highest price, stock state, inventory units, backorder ship dates, not-sellable flag, badge, label, free shipping flag, delivery estimate in days, variant count, categories, image (empty for some rows)";

const TEXT = '={{ String($value).trim() || undefined }}';

export const corsairOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['corsair'] } },
		options: [
			{
				name: 'Get Category',
				value: 'category',
				action: 'Get a corsair store category',
				description: `Up to 24 items of one Corsair store category (one page; Corsair answers page 1 only), in Corsair's featured order, newest, popular or by price, narrowed by up to 6 of Corsair's own filters. Returns the store, country, language, currency, category, title, sort, the filters applied, the filters Corsair did not apply to this category (the items are listed without them), Corsair's total for the category and filters, count, the items (${ITEM}), every filter of the category with its value counts, the sorts and notes. An unknown category is a charged 404. Send an item's link or SKU to Get Product. ${MARKETS} ${PRICES} ${STOCK} ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/corsair/category'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a corsair store product',
				description: `One Corsair product by its link or SKU. Returns the store, country, language, currency, SKU, name in the store's language, link, brand, kind, price, regular price, discount, highest price, stock state, the page's availability, inventory units, backorder ship dates, not-sellable flag, badge, label, free shipping flag, delivery estimate in days, categories, options (colour, layout, wattage), each variant's SKU, options, link, price, regular price, discount and stock state, bundle contents, tech specs, images and notes. Ratings and reviews are not offered. A SKU the store does not list is a charged 404. ${MARKETS} ${PRICES} ${STOCK} ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/corsair/product'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search corsair store products',
				description: `Up to 36 items of Corsair's own store search for the words typed (one page), in Corsair's relevance order: Corsair keyboards, mice, headsets, PC components, its Elgato and SCUF items, bundles and refurbished items. Returns the store, country, language, currency, query, Corsair's total for the words, count, no match (true when Corsair matches nothing for the words, with no items), the items (${ITEM}) and notes. Search offers no further pages, sorts or filters: use Get Category for sorted and filtered listings. Send an item's link or SKU to Get Product. ${MARKETS} ${PRICES} ${STOCK} ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/corsair/search'),
			},
		],
		default: 'search',
	},
];

export const corsairFields: INodeProperties[] = [
	{
		displayName: 'Country',
		name: 'corsairCountry',
		type: 'options',
		default: 'us',
		options: [
			{ name: 'Canada (CAD)', value: 'ca' },
			{ name: 'France (EUR, French)', value: 'fr' },
			{ name: 'Germany (EUR, German)', value: 'de' },
			{ name: 'Italy (EUR, Italian)', value: 'it' },
			{ name: 'Japan (JPY, Japanese)', value: 'jp' },
			{ name: 'Poland (PLN, Polish)', value: 'pl' },
			{ name: 'Spain (EUR, Spanish)', value: 'es' },
			{ name: 'Sweden (SEK, Swedish)', value: 'se' },
			{ name: 'United Kingdom (GBP)', value: 'gb' },
			{ name: 'United States (USD)', value: 'us' },
		],
		displayOptions: show(['search', 'category', 'product']),
		description:
			"The store's market, in its own currency and language. With a category or product link, the link's store is used and must agree with it.",
		routing: { request: { body: { country: '={{ $value === "us" ? undefined : $value }}' } } },
	},
	{
		displayName: 'Language',
		name: 'corsairLanguage',
		type: 'options',
		default: 'en',
		options: [
			{ name: 'English', value: 'en' },
			{ name: 'French', value: 'fr' },
		],
		displayOptions: show(['search', 'category', 'product'], { corsairCountry: ['ca'] }),
		description: 'The Canadian store in English (default) or French',
		routing: { request: { body: { language: '={{ $value === "en" ? undefined : $value }}' } } },
	},

	// -- Search Products --
	{
		displayName: 'Query',
		name: 'corsairQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'keyboard',
		displayOptions: show(['search']),
		description: "Search words, as typed in Corsair's own store search (e.g. keyboard, headset, power supply, K70)",
		routing: { request: { body: { query: TEXT } } },
	},

	// -- Get Category --
	{
		displayName: 'Category',
		name: 'corsairCategory',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'gaming-headsets',
		displayOptions: show(['category']),
		description:
			"A category slug as an item's categories give it (e.g. keyboards, gaming-headsets, gaming-mouse, psu, keyboards/tkl-keyboards) or a Corsair category link such as https://www.corsair.com/us/en/c/keyboards (the store is read from the link)",
		routing: { request: { body: { category: TEXT } } },
	},
	{
		displayName: 'Additional Options',
		name: 'corsairCategoryOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['category']),
		options: [
			{
				displayName: 'Filters',
				name: 'corsairCategoryFilters',
				type: 'string',
				default: '',
				placeholder: 'headphone-type=wireless,stock_status=true',
				description:
					"Up to 6 filter IDs, comma-separated, as the filter values of an earlier answer list them (their ID), e.g. headphone-type=wireless or stock_status=true. IDs from different filters narrow the results the way Corsair's own filter panel does.",
				routing: { request: { body: { filters: TEXT } } },
			},
			{
				displayName: 'Sort',
				name: 'corsairCategorySort',
				type: 'options',
				default: 'featured',
				options: [
					{ name: 'Featured', value: 'featured' },
					{ name: 'Newest', value: 'newest' },
					{ name: 'Popular', value: 'popular' },
					{ name: 'Price: High to Low', value: 'price_desc' },
					{ name: 'Price: Low to High', value: 'price_asc' },
				],
				description: "Corsair's featured order (default), newest, popular or a price sort, as Corsair's own Sort By menu offers them",
				routing: { request: { body: { sort: '={{ $value === "featured" ? undefined : $value }}' } } },
			},
		],
	},

	// -- Get Product --
	{
		displayName: 'Product URL',
		name: 'corsairProductUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.corsair.com/us/en/p/keyboards/ch-91d401m-na/k65-plus-wireless-75-rgb-mechanical-gaming-keyboard-cyberpunk-2077-arasaka-white-edition-ch-91d401m-na',
		displayOptions: show(['product']),
		description: "A Corsair product link as an item's link from Search Products or Get Category gives it. The store is read from the link.",
		routing: { request: { body: { url: TEXT } } },
	},
	{
		displayName: 'SKU',
		name: 'corsairProductSku',
		type: 'string',
		default: '',
		placeholder: 'CH-91D401M-NA',
		displayOptions: show(['product']),
		description: "Or a Corsair SKU as an item's SKU gives it, looked up in the store of Country and Language, given instead of a URL",
		routing: { request: { body: { sku: TEXT } } },
	},
];
