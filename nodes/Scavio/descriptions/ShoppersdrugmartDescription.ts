import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['shoppersdrugmart'], operation, ...extra },
});

// Shoppers Drug Mart (shoppersdrugmart.ca), the Canadian retail and drugstore chain. 3 operations, 2 credits each;
// credits_used is the truth. One site, the English site, prices in Canadian dollars as shown with no store chosen; no
// country or language param. One backend time constant, TIME "Usually 2 to 6 s; allow 90 s.", so every request timeout
// is 90 s. Search Products needs Query (a letter or digit); Get Category Products needs Category (a category ID, a
// brand code or a listing link ending in /c/<code>); both take at most 8 facets in Filters and 20 filter values in all
// (Brands, Deals, In Stock Only and Filters together), pages 1 to 200. Get Product: Item Code or Product URL, exactly
// one. The backend checks these (refused inputs: 400, not charged). An unknown category or product is a charged 404.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 90000, body: {} },
});

const SITE =
	'Shoppers Drug Mart (shoppersdrugmart.ca), the Canadian retail and drugstore chain. Scavio is not affiliated with Shoppers Drug Mart.';
const CHARGE = 'Failed calls and refused inputs are not charged; a not-found is charged.';
const MARKET =
	"Canada only: Shoppers Drug Mart's English site, prices in Canadian dollars as shown on Shoppers Drug Mart, with no store chosen.";
const PRICES =
	'Prices are as shown on Shoppers Drug Mart: the price is the price shown, the price text the price as written (a range on items with several sizes), the was price the higher price shown beside it and the valued-at text the set value written on gift sets; savings are never computed.';
const OFFERS =
	'The deal is the offer label shown on the item (type and text, e.g. Gift With Purchase or Sale); the PC Optimum offer is the PC Optimum text the item shows (a bonus points figure or PC Optimum Offer), as written.';
const STOCK =
	"In stock online is false when the item shows as out of stock online; the stock badge and stock text are the page's own wording. Store stock is not part of any answer.";
const RATINGS =
	"Ratings and review counts are Shoppers Drug Mart's own figures; review text and reviewer details are never returned.";
const TIME = 'Usually 2 to 6 seconds; allow up to 90 seconds.';
const ROW =
	'position, item code, product code, URL, name, brand, image, price, price text, was price, valued-at text, tax note, deal (type, text), PC Optimum offer, badge, in stock online, stock badge, stock text, has variants, package sizing, unit, max order quantity, rating, review count and sponsored';
const LISTING_RETURNS =
	`the filters sent, sort, sort applied, page, page size, total, page count, has more, the listing link, count, sponsored count, the items (${ROW}), the facets (facet code, name, multi-select, values with value, name, count and selected), the applied filters and notes`;
const LISTING =
	"36 results a page, pages 1 to 200, with the result count as shown (Shoppers Drug Mart's search counts about 500 results at most, so a total near 500 means at least that many) and the page count. Items come in the order Shoppers Drug Mart shows them, sponsored items among them as on the page. The item code is the code to send to Get Product. The facets carry the facet codes and values to send back in Filters (brand values also as Brands, promotions as Deals), with Shoppers Drug Mart's own counts; a value the page does not show as applied gets a note. A page past the last answers an empty list with a note.";

const TEXT = '={{ String($value).trim() || undefined }}';
// Brand codes can hold commas (SDM_LA,ROCHE,POSAY), so a list is a JSON array, never split on commas.
const BRANDS =
	'={{ (() => { const v = String($value ?? "").trim(); if (!v) return undefined; if (!v.startsWith("[")) return v; const out = JSON.parse(v).map((x) => String(x).trim()).filter(Boolean); return out.length ? out : undefined; })() }}';
const JSON_FILTERS =
	'={{ (() => { const f = typeof $value === "string" ? JSON.parse($value || "{}") : $value; return f && Object.keys(f).length ? f : undefined; })() }}';

/** Brands, Deals, Filters, In Stock Only, Page and Sort: the same on Search Products and Get Category Products. */
const listingOptions = (prefix: string): INodeProperties[] => [
	{
		displayName: 'Brands',
		name: `${prefix}Brands`,
		type: 'string',
		default: '',
		placeholder: 'SDM_CERAVE',
		description:
			'One brand code as the brandName facet lists it, e.g. SDM_CERAVE, or several (any of them) as a JSON array, e.g. ["SDM_CERAVE", "SDM_DOVE"], up to 20. Codes can hold commas, so several always go in a JSON array.',
		routing: { request: { body: { brand: BRANDS } } },
	},
	{
		displayName: 'Deals',
		name: `${prefix}Deals`,
		type: 'multiOptions',
		default: [],
		options: [
			{ name: 'Clearance', value: 'clearance' },
			{ name: 'Gift with Purchase', value: 'gift_with_purchase' },
			{ name: 'PC Optimum Offer', value: 'pc_optimum_offer' },
			{ name: 'Purchase with Purchase', value: 'purchase_with_purchase' },
			{ name: 'Sale', value: 'sale' },
		],
		description: "Shoppers Drug Mart's Promotions filter: only items with any of these offers",
		routing: { request: { body: { deals: '={{ $value.length ? $value : undefined }}' } } },
	},
	{
		displayName: 'Filters (JSON)',
		name: `${prefix}Filters`,
		type: 'json',
		default: '{}',
		description:
			'Shoppers Drug Mart\'s facet filters from an earlier answer\'s facets: a facet code to one value or a list (any of them), up to 8 facets, exactly as returned, e.g. {"price": "under25"}, {"preferences": "SULFATE_FREE"} or {"shopByCollection": "Thoughtful Choices"} (values with spaces as plain text). Several facets narrow together.',
		routing: { request: { body: { filters: JSON_FILTERS } } },
	},
	{
		displayName: 'In Stock Only',
		name: `${prefix}InStock`,
		type: 'boolean',
		default: false,
		description: "Whether to apply Shoppers Drug Mart's Show In Stock filter (items in stock online)",
		routing: { request: { body: { in_stock: '={{ $value || undefined }}' } } },
	},
	{
		displayName: 'Page',
		name: `${prefix}Page`,
		type: 'number',
		default: 1,
		typeOptions: { minValue: 1, maxValue: 200 },
		description: 'Page, 1 to 200, 36 results a page',
		routing: { request: { body: { page: '={{ $value > 1 ? $value : undefined }}' } } },
	},
	{
		displayName: 'Sort',
		name: `${prefix}Sort`,
		type: 'options',
		default: 'relevance',
		options: [
			{ name: 'Newest', value: 'newest' },
			{ name: 'Price: High to Low', value: 'price_high_to_low' },
			{ name: 'Price: Low to High', value: 'price_low_to_high' },
			{ name: "Relevance (Shoppers Drug Mart's Own Order)", value: 'relevance' },
			{ name: 'Top Rated', value: 'top_rated' },
		],
		description: 'The order of the items, as Shoppers Drug Mart sorts them',
		routing: {
			request: { body: { sort: '={{ $value === "relevance" ? undefined : $value }}' } },
		},
	},
];

export const shoppersdrugmartOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['shoppersdrugmart'] } },
		options: [
			{
				name: 'Get Category Products',
				value: 'category',
				action: 'Get shoppers drug mart category products',
				description: `The products of one category, brand or curated list page (e.g. Skin Care, CeraVe), with the same filters, sorts and paging as Search Products, plus the page's name, breadcrumbs, parent and sub-categories: ${LISTING} Returns the site, country, language, currency, the category asked for, name (the page's heading), category ID, breadcrumbs (name, category, link), parent (name, category, link), sub-categories (name, category, link), ${LISTING_RETURNS}. The sub-categories are the page's own (send one's category or link back as the Category); breadcrumbs and parent are its place in the menu. A category Shoppers Drug Mart does not have is a charged not-found. Not offered: stores and store stock, the flyer, review text. ${MARKET} ${PRICES} ${OFFERS} ${STOCK} ${RATINGS} ${TIME} ${SITE} ${CHARGE} Costs 2 credits.`,
				routing: request('/api/v1/shoppersdrugmart/category'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a shoppers drug mart product',
				description: `One product by item code or link. Returns the site, country, language, currency, the requested code, item code, product code (the code in the item's own link), UPC (set when the item code is a valid barcode), URL, name, brand, brand link, price, price text, regular price, was price (the higher price shown beside a lower one), sale price and its end date (set while a sale price is shown; UTC, as the page gives it), on sale, tax note, in stock online, online stock level, purchasable, max order quantity (the most one order can hold), badges as shown (e.g. Prepared in Canada, Luxury), PC Optimum (base points, bonus points, bonus text, offer text, offers with title, description, type, start and end date, as shown), rating, review count, size (the number the page gives, without a unit), description, features, ingredients, images and notes. Online availability and stock level are the page's own with no store chosen. Product names, descriptions, features and ingredients are as Shoppers Drug Mart gives them. Not offered: stores and store stock, the product's category path and variant list, review text. A product Shoppers Drug Mart does not have is a charged not-found. ${MARKET} Prices are as shown on Shoppers Drug Mart; savings are never computed. ${RATINGS} ${TIME} ${SITE} ${CHARGE} Costs 2 credits.`,
				routing: request('/api/v1/shoppersdrugmart/product'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search shoppers drug mart products',
				description: `Products for the words typed, with the page's filters (brands, promotions such as Sale, Clearance, Gift with Purchase and PC Optimum Offer, price bands, curated sets, Shop Canadian, concern, skin and hair type, preferences, ratings, in stock) and its sorts (relevance, price low to high, price high to low, newest, top rated): ${LISTING} Returns the site, country, language, currency, the query, headline (the result line the page shows), redirect, ${LISTING_RETURNS}. A few words are answered with one of Shoppers Drug Mart's own pages instead of a product list: the redirect is then that page's link, with a note. Shoppers Drug Mart's search ranks every item by how well it matches; the last results can match the words loosely. Not offered: stores and store stock, the flyer, search suggestions, review text. ${MARKET} ${PRICES} ${OFFERS} ${STOCK} ${RATINGS} ${TIME} ${SITE} ${CHARGE} Costs 2 credits.`,
				routing: request('/api/v1/shoppersdrugmart/search'),
			},
		],
		default: 'search',
	},
];

export const shoppersdrugmartFields: INodeProperties[] = [
	// -- Search Products --
	{
		displayName: 'Query',
		name: 'shoppersdrugmartSearchQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'shampoo',
		displayOptions: show(['search']),
		description: "Words typed into Shoppers Drug Mart's search box, up to 100 characters, e.g. shampoo or sunscreen",
		routing: { request: { body: { query: TEXT } } },
	},
	{
		displayName: 'Additional Options',
		name: 'shoppersdrugmartSearchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['search']),
		options: listingOptions('shoppersdrugmartSearch'),
	},

	// -- Get Category Products --
	{
		displayName: 'Category',
		name: 'shoppersdrugmartCategory',
		type: 'string',
		required: true,
		default: '',
		placeholder: '57129',
		displayOptions: show(['category']),
		description:
			"A category ID, e.g. 57129 (Skin Care); a brand code, e.g. CERAVE; or a category, brand or curated list link on shoppersdrugmart.ca ending in /c/<code>. A category answer's sub-category and a product's brand link work too.",
		routing: { request: { body: { category: TEXT } } },
	},
	{
		displayName: 'Additional Options',
		name: 'shoppersdrugmartCategoryOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['category']),
		options: listingOptions('shoppersdrugmartCategory'),
	},

	// -- Get Product --
	{
		displayName: 'Look Up By',
		name: 'shoppersdrugmartProductMode',
		type: 'options',
		default: 'code',
		options: [
			{ name: 'Item Code', value: 'code' },
			{ name: 'Product Link', value: 'url' },
		],
		displayOptions: show(['product']),
		description: 'An item code, or a product link on shoppersdrugmart.ca',
	},
	{
		displayName: 'Item Code',
		name: 'shoppersdrugmartProductCode',
		type: 'string',
		required: true,
		default: '',
		placeholder: '3606000638020',
		displayOptions: show(['product'], { shoppersdrugmartProductMode: ['code'] }),
		description:
			'The item code as a search or category row gives it (the UPC or EAN on most items, 6 to 14 digits)',
		routing: { request: { body: { code: TEXT } } },
	},
	{
		displayName: 'Product URL',
		name: 'shoppersdrugmartProductUrl',
		type: 'string',
		required: true,
		default: '',
		displayOptions: show(['product'], { shoppersdrugmartProductMode: ['url'] }),
		description:
			'A product link on shoppersdrugmart.ca, as the URL of a search or category row gives it: a /<name>/p/<code>?variantCode=<item code> address',
		routing: { request: { body: { url: TEXT } } },
	},
];
