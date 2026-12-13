import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['sparkfun'], operation, ...extra },
});

// SparkFun Electronics' own online store (development boards, sensors, GNSS / RTK, kits, parts). 3 operations, 1 credit
// each; credits_used is the truth. One US store, USD: no Country field (the backend takes only us, its default) and no
// Language. One backend time constant, TIME "Usually 2 to 10 s; allow 60 s.", so every request timeout is 60 s. Search
// Products and Get Category: Items Per Page 12, 24 (default, not sent), 36 or 48 (SF_PAGE_SIZES), Page 1 to 200
// (SF_MAX_PAGE), sorts SF_SEARCH_SORTS (relevance = default, not sent) and SF_CATEGORY_SORTS (position = default, not
// sent), Filters up to 8 ids (SF_MAX_FILTERS) comma-separated from facets[].values[].id (the backend splits a
// comma-separated string only before a key=, so sf_key=1,2 stays one filter with two values). Get Category takes a
// path or a category link; Get Product a Product URL or a slug (the URL wins). The backend checks these (refused
// inputs: 400, not charged). An unknown category or product is a charged 404.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 60000, body: {} },
});

const SITE = "SparkFun's own online store (SparkFun Electronics). Scavio is not affiliated with SparkFun Electronics.";
const CREDITS = 'Costs 1 credit. Failed calls and refused inputs are not charged; a not-found is charged.';
const MARKET = 'One US store, prices in USD.';
const PRICES =
	'Prices are as shown by SparkFun: the price, the struck regular price next to a special price and the lowest quantity price it shows (As low as). Savings are never computed.';
const STOCK =
	"The stock label is SparkFun's own, exactly as shown (In stock, Backorder, Low Stock, Out of stock, Discontinued); SparkFun shows no stock count.";
const TIME = 'Usually 2 to 10 seconds; allow up to 60 seconds.';
const ITEM =
	'product ID, SKU, name, slug, link, image, price, regular price, as-low-as quantity price, stock label and availability';
const LISTING =
	"the sort and filters applied, page, page count, items a page, SparkFun's total, count, the items (" +
	ITEM +
	'), every filter with its value counts and the sorts';

const TEXT = '={{ String($value).trim() || undefined }}';

const SORTS = [
	{ name: 'Name: A to Z', value: 'name_asc' },
	{ name: 'Name: Z to A', value: 'name_desc' },
	{ name: 'Newest', value: 'newest' },
	{ name: 'Oldest', value: 'oldest' },
	{ name: 'Price: High to Low', value: 'price_desc' },
	{ name: 'Price: Low to High', value: 'price_asc' },
];

const searchSort: INodeProperties = {
	displayName: 'Sort',
	name: 'sparkfunSearchSort',
	type: 'options',
	default: 'relevance',
	options: [...SORTS, { name: 'Relevance', value: 'relevance' }],
	description: "SparkFun's relevance order (default) or another sort of its own sort menu (newest and oldest by release date)",
	routing: { request: { body: { sort: '={{ $value === "relevance" ? undefined : $value }}' } } },
};

const categorySort: INodeProperties = {
	displayName: 'Sort',
	name: 'sparkfunCategorySort',
	type: 'options',
	default: 'position',
	options: [...SORTS.slice(0, 4), { name: 'Position', value: 'position' }, ...SORTS.slice(4)],
	description: "SparkFun's own category order (default) or another sort of its own sort menu (newest and oldest by release date)",
	routing: { request: { body: { sort: '={{ $value === "position" ? undefined : $value }}' } } },
};

const listingOptions = (prefix: string, sort: INodeProperties): INodeProperties['options'] => [
	{
		displayName: 'Filters',
		name: `${prefix}Filters`,
		type: 'string',
		default: '',
		placeholder: 'sf_global_qwiic_connector=8262,sf_original_product=1',
		description:
			"Up to 8 filter IDs, comma-separated, as the filter values of an earlier answer list them (their ID), e.g. sf_global_qwiic_connector=8262 (has a Qwiic connector), sf_original_product=1 (SparkFun original) or sf_our_brands=5815 (a brand). Several values of one filter match any of them; values of different filters narrow the results the way SparkFun's own filter panel does.",
		routing: { request: { body: { filters: TEXT } } },
	},
	{
		displayName: 'Items Per Page',
		name: `${prefix}PerPage`,
		type: 'options',
		default: 24,
		options: [
			{ name: '12', value: 12 },
			{ name: '24', value: 24 },
			{ name: '36', value: 36 },
			{ name: '48', value: 48 },
		],
		description: "Items a page: 12, 24 (default), 36 or 48, the sizes of SparkFun's own items-per-page menu",
		routing: { request: { body: { per_page: '={{ $value === 24 ? undefined : $value }}' } } },
	},
	{
		displayName: 'Page',
		name: `${prefix}Page`,
		type: 'number',
		default: 1,
		typeOptions: { minValue: 1, maxValue: 200 },
		description: 'Page number, 1 to 200. A page past the last answers with no items and a note.',
		routing: { request: { body: { page: '={{ $value > 1 ? $value : undefined }}' } } },
	},
	sort,
];

export const sparkfunOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['sparkfun'] } },
		options: [
			{
				name: 'Get Category',
				value: 'category',
				action: 'Get a sparkfun category',
				description: `One page of a SparkFun store category by its path (e.g. gnss, development-boards/microcontrollers/arduino, sensors/environmental-sensors/temperature) or link, in SparkFun's own category order or by name, price or release date, with the same page sizes and filters as Search Products. Returns the store, country, currency, category, name, link, ${LISTING}, the category path, its subcategories with counts and notes. An unknown category is a charged 404. Send an item's slug to Get Product for its quantity price breaks, features, specs and documents. ${MARKET} ${PRICES} ${STOCK} ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/sparkfun/category'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a sparkfun product',
				description: `One SparkFun product page by its link or slug. Returns the store, country, currency, product ID, SKU, name, slug, link, a short overview, price, the struck regular price next to a special price, the quantity price breaks of its Stock/Discounts box (e.g. 10+, 25+, 100+ unit prices as shown), the order step, the stock label and availability, the retired flag and the notices the page shows, the category path, the Features & Specs list, documentation links (schematics, datasheets, hookup guides, libraries), images, videos and notes. A retired product shows no price and every price field is empty. Review texts are not returned. An unknown product is a charged 404. ${MARKET} ${PRICES} ${STOCK} ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/sparkfun/product'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search sparkfun products',
				description: `One page of SparkFun's own store search for the words typed (development boards, sensors, GNSS / RTK, kits, parts; a name, part or SKU such as DEV-11021), in its relevance order or by name, price or release date, narrowed by its own filters (form factor, Qwiic connector, brand, SparkFun original and more). Returns the store, country, currency, query, no match (true when SparkFun matches nothing for the words, with no items; charged), ${LISTING} and notes. Send an item's slug to Get Product for its quantity price breaks, features, specs and documents. ${MARKET} ${PRICES} ${STOCK} ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/sparkfun/search'),
			},
		],
		default: 'search',
	},
];

export const sparkfunFields: INodeProperties[] = [
	// -- Search Products --
	{
		displayName: 'Query',
		name: 'sparkfunQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'temperature sensor',
		displayOptions: show(['search']),
		description: "Search words, as typed in SparkFun's own store search (e.g. arduino, temperature sensor, zed-f9p, qwiic oled, DEV-11021)",
		routing: { request: { body: { query: TEXT } } },
	},
	{
		displayName: 'Additional Options',
		name: 'sparkfunSearchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['search']),
		options: listingOptions('sparkfunSearch', searchSort),
	},

	// -- Get Category --
	{
		displayName: 'Category',
		name: 'sparkfunCategory',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'sensors/environmental-sensors/temperature',
		displayOptions: show(['category']),
		description:
			'A category path as the subcategories or category path of an earlier answer give it (e.g. gnss, development-boards/microcontrollers/arduino, sensors/environmental-sensors/temperature) or a SparkFun category link such as https://www.sparkfun.com/gnss.html',
		routing: { request: { body: { category: TEXT } } },
	},
	{
		displayName: 'Additional Options',
		name: 'sparkfunCategoryOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['category']),
		options: listingOptions('sparkfunCategory', categorySort),
	},

	// -- Get Product --
	{
		displayName: 'Product URL',
		name: 'sparkfunProductUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.sparkfun.com/sparkfun-rtk-facet.html',
		displayOptions: show(['product']),
		description: "A SparkFun product link as an item's link from Search Products or Get Category gives it",
		routing: { request: { body: { url: TEXT } } },
	},
	{
		displayName: 'Product Slug',
		name: 'sparkfunProductSlug',
		type: 'string',
		default: '',
		placeholder: 'arduino-uno-r3',
		displayOptions: show(['product']),
		description: "Or a SparkFun product page name as an item's slug gives it (the link without https://www.sparkfun.com/ and .html), given instead of a URL",
		routing: { request: { body: { slug: TEXT } } },
	},
];
