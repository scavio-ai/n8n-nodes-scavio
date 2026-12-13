import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['pishop'], operation, ...extra },
});

// PiShop's own online stores for Raspberry Pi boards, kits and accessories. 3 operations, 1 credit each; credits_used
// is the truth. Two stores (PS_COUNTRIES): us (www.pishop.us, USD, default, not sent) and ca (www.pishop.ca, CAD); a
// store link sent as category or url sets the store, and a Country that disagrees with it is a 400. No Language. One
// backend time constant, TIME "Usually 2 to 15 s; allow 60 s.", so every request timeout is 60 s. Search Products and
// Get Category: 20 items a page (PS_PAGE_SIZE, no page size option), Page 1 to 100 (PS_MAX_PAGE), sorts
// PS_SEARCH_SORTS (relevance = default, not sent) and PS_CATEGORY_SORTS (no sort = the category's own default order,
// not sent), Filters up to 3 ids (PS_MAX_FILTERS) comma-separated from facets[].values[].id: one category (search
// only), one brand, in_stock=1. Get Category takes a path or a category link; Get Product a Product URL or a slug (the
// URL wins). The backend checks these (refused inputs: 400, not charged). An unknown category or product is a charged
// 404.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 60000, body: {} },
});

const SITE = "PiShop's own online store. Scavio is not affiliated with PiShop or Raspberry Pi.";
const CREDITS =
	'Costs 1 credit. Failed calls and refused inputs are not charged; a not-found is charged.';
const MARKET =
	'Two PiShop stores, chosen with Country: the United States (www.pishop.us, USD, default) and Canada (www.pishop.ca, CAD), each with its own products, IDs, category paths, prices and stock.';
const PRICES =
	'Prices are as shown by PiShop, before tax: the price and the struck price it shows next to a sale price. Savings are never computed.';
const AVAILABILITY =
	"Each item's availability is in stock or out of stock as its listing shows it (Notify Me for an item out of stock), and an add-ons flag marks an item listed with Choose Options (it has Essential extras to pick).";
const TIME = 'Usually 2 to 15 seconds; allow up to 60 seconds.';
const ITEM =
	'product ID, name, slug, link, price, struck price, short description, availability and add-ons flag';
const LISTING =
	'the sort and filters applied, page, page count, items a page, total, count, whether a further page exists, the items (' +
	ITEM +
	'), the filter panel with its values and the sorts';

const TEXT = '={{ String($value).trim() || undefined }}';

const SORTS = [
	{ name: 'Best Selling', value: 'bestselling' },
	{ name: 'Featured', value: 'featured' },
	{ name: 'Name: A to Z', value: 'name_asc' },
	{ name: 'Name: Z to A', value: 'name_desc' },
	{ name: 'Newest', value: 'newest' },
	{ name: 'Price: High to Low', value: 'price_desc' },
	{ name: 'Price: Low to High', value: 'price_asc' },
	{ name: 'Review Rating', value: 'rating' },
];

const searchSort: INodeProperties = {
	displayName: 'Sort',
	name: 'pishopSearchSort',
	type: 'options',
	default: 'relevance',
	options: [...SORTS.slice(0, 7), { name: 'Relevance', value: 'relevance' }, ...SORTS.slice(7)],
	description: "PiShop's relevance order (default) or another sort of its own sort menu",
	routing: { request: { body: { sort: '={{ $value === "relevance" ? undefined : $value }}' } } },
};

const categorySort: INodeProperties = {
	displayName: 'Sort',
	name: 'pishopCategorySort',
	type: 'options',
	default: 'default',
	options: [
		...SORTS.slice(0, 1),
		{ name: 'Category Default', value: 'default' },
		...SORTS.slice(1),
	],
	description:
		"The category's own default order, which PiShop sets per category (default), or another sort of its own sort menu",
	routing: { request: { body: { sort: '={{ $value === "default" ? undefined : $value }}' } } },
};

const listingOptions = (
	prefix: string,
	sort: INodeProperties,
	filtersHelp: string,
	placeholder: string,
): INodeProperties['options'] => [
	{
		displayName: 'Filters',
		name: `${prefix}Filters`,
		type: 'string',
		default: '',
		placeholder,
		description: filtersHelp,
		routing: { request: { body: { filters: TEXT } } },
	},
	{
		displayName: 'Page',
		name: `${prefix}Page`,
		type: 'number',
		default: 1,
		typeOptions: { minValue: 1, maxValue: 100 },
		description: 'Page number, 1 to 100; 20 items a page',
		routing: { request: { body: { page: '={{ $value > 1 ? $value : undefined }}' } } },
	},
	sort,
];

export const pishopOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['pishop'] } },
		options: [
			{
				name: 'Get Category',
				value: 'category',
				action: 'Get a pishop category',
				description: `One page of up to 20 items of a PiShop store category by its path (e.g. raspberry-pi/pi-boards, power, power/power-supplies) or link, in the category's own default order or the same sorts as Search Products, narrowed to items in stock or one brand. Returns the store, country, currency, site, category, name, link, ${LISTING}, the category path and notes. PiShop shows no total for a category: the total and page count are empty and the answer says whether a further page exists. An unknown category is a charged 404. Send an item's slug to Get Product for the units shown as available, add-ons and details. ${MARKET} ${PRICES} ${AVAILABILITY} ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/pishop/category'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a pishop product',
				description: `One PiShop product page by its link or slug. Returns the store, country, currency, site, product ID, SKU, MPN, UPC and GTIN where given, name, slug, link, brand, condition, details (e.g. model), the description's opening paragraph and spec lists, price, the struck price next to a sale price and a retail price where shown, the units shown as available to sell and on hand, PiShop's in-stock and purchasable flags, the stock wording, the backorder figures, the Essential extras add-ons with their own product IDs, SKUs and in-stock flags, the category path, the star rating, the review count, the reviews the page shows (rating, title, date, text; reviewer names are never returned) and notes. A product that shows no price has every price field empty. Images are not returned. An unknown product is a charged 404. ${MARKET} ${PRICES} ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/pishop/product'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search pishop products',
				description: `One page of up to 20 items of PiShop's own store search for the words typed (Raspberry Pi boards, Pico, Compute Modules, HATs, kits, displays, cases, power supplies and other maker parts; a name or part number such as SC1432), in its relevance order or by featured, newest, best selling, name, review rating or price, narrowed to items in stock, one brand or one category. Returns the store, country, currency, site, query, no match (true when PiShop matches nothing for the words, with no items; charged), ${LISTING} and notes. The total is PiShop's own count and can include products it does not list, so a page can hold fewer than 20 items. Send an item's slug to Get Product for the units shown as available, add-ons and details. ${MARKET} ${PRICES} ${AVAILABILITY} ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/pishop/search'),
			},
		],
		default: 'search',
	},
];

export const pishopFields: INodeProperties[] = [
	{
		displayName: 'Country',
		name: 'pishopCountry',
		type: 'options',
		default: 'us',
		options: [
			{ name: 'Canada (CAD)', value: 'ca' },
			{ name: 'United States (USD)', value: 'us' },
		],
		displayOptions: show(['search', 'category', 'product']),
		description:
			"The PiShop store: the United States (www.pishop.us, USD) or Canada (www.pishop.ca, CAD). With a category or product link, the link's store is used and must agree with it.",
		routing: { request: { body: { country: '={{ $value === "us" ? undefined : $value }}' } } },
	},

	// -- Search Products --
	{
		displayName: 'Query',
		name: 'pishopQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'raspberry pi 5',
		displayOptions: show(['search']),
		description:
			"Search words, as typed in PiShop's own store search (e.g. raspberry pi 5, pico 2 w, compute module 5, nvme hat, SC1432)",
		routing: { request: { body: { query: TEXT } } },
	},
	{
		displayName: 'Additional Options',
		name: 'pishopSearchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['search']),
		options: listingOptions(
			'pishopSearch',
			searchSort,
			'Up to 3 filter IDs, comma-separated, as the filter values of an earlier answer list them (their ID): one category (e.g. category=24), one brand (e.g. brand=38) and in_stock=1 (items PiShop lists as in stock)',
			'brand=38,in_stock=1',
		),
	},

	// -- Get Category --
	{
		displayName: 'Category',
		name: 'pishopCategory',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'raspberry-pi/pi-boards',
		displayOptions: show(['category']),
		description:
			'A category path as the category path of an earlier answer gives it (e.g. raspberry-pi/pi-boards, power, power/power-supplies) or a PiShop category link such as https://www.pishop.us/product-category/power/. Each store has its own category paths.',
		routing: { request: { body: { category: TEXT } } },
	},
	{
		displayName: 'Additional Options',
		name: 'pishopCategoryOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['category']),
		options: listingOptions(
			'pishopCategory',
			categorySort,
			'Up to 2 filter IDs, comma-separated, as the filter values of an earlier answer list them (their ID): one brand (e.g. brand=41) and in_stock=1 (items PiShop lists as in stock)',
			'brand=41,in_stock=1',
		),
	},

	// -- Get Product --
	{
		displayName: 'Product URL',
		name: 'pishopProductUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.pishop.us/product/raspberry-pi-5-8gb/',
		displayOptions: show(['product']),
		description:
			"A PiShop product link as an item's link from Search Products or Get Category gives it",
		routing: { request: { body: { url: TEXT } } },
	},
	{
		displayName: 'Product Slug',
		name: 'pishopProductSlug',
		type: 'string',
		default: '',
		placeholder: 'raspberry-pi-5-8gb',
		displayOptions: show(['product']),
		description:
			"Or a PiShop product page name as an item's slug gives it (the part of the link after /product/), given instead of a URL",
		routing: { request: { body: { slug: TEXT } } },
	},
];
