import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['costway'], operation, ...extra },
});

// Costway, the online home, furniture, appliance and outdoor store. 2 operations, 1 credit each; credits_used is the
// truth. Two sites (COSTWAY_COUNTRIES): us (costway.com, USD, the default, not sent) and ca (costway.ca, CAD), each
// with its own prices and listings. One backend time constant, TIME "Usually 2 to 9 s; allow 45 s.", so every request
// timeout is 45 s. Search Products: 48 items a page on costway.com, 36 on costway.ca, Page 1 to 200 (COSTWAY_MAX_PAGE),
// sorts COSTWAY_SORTS (relevance = the site's own order, not sent); no filters, no result count. Get Product: url or
// path (<name>.html), exactly one. The backend checks the rest (page-name and link forms, a link's site agreeing with
// Country; refused inputs: 400, not charged). A page past the last or an unknown item is a charged 404.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 45000, body: {} },
});

const SITE =
	'Costway, the online home, furniture, appliance and outdoor store. Scavio is not affiliated with Costway.';
const CREDITS =
	'Costs 1 credit. Failed calls and refused inputs are not charged; a not-found is charged.';
const MARKETS =
	'Sites: the United States (costway.com, USD, default) and Canada (costway.ca, CAD), each with its own prices and listings (never a conversion). A link sets the site by itself.';
const PRICES =
	'Prices are as shown on Costway in the site\'s currency: the compare figure the site prints next to the price (labelled "Comp. Value" on costway.com; unlabelled on costway.ca) and the saving line exactly as printed, where the site prints them. Savings are never computed.';
const TIME = 'Usually 2 to 9 seconds; allow up to 45 seconds.';
const ITEM =
	'name, link, price, the compare figure with its label and the saving line as printed, tags (e.g. Clearance, New Arrivals, Bestseller), the offer line, the limited time offer flag, the stock line as shown, the "sold recently" line, free shipping and 2-Day Delivery flags, the colour swatch count, the size line and the review count';

const TEXT = '={{ String($value).trim() || undefined }}';

export const costwayOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['costway'] } },
		options: [
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a costway product',
				description: `One Costway item by link or page name. Returns the store, country, currency, site, name, link, SKU, item number, brand, price, the compare figure with its label and the saving line as shown, the sale label (e.g. Clearance), the limited time offer flag, the coupon line with its code, availability (InStock, OutOfStock), rating and review count (null and 0 on an item not yet reviewed), shipping terms (free shipping, destination country, handling and transit days), return terms (return window, free returns, return by mail), the option selectors (e.g. Color) with the selected value and the values offered, the Specifications table, the category path, the main image and notes. Each option value is its own item on the site. Review texts and the long description are not returned. An unknown item is a charged not-found. ${MARKETS} ${PRICES} ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/costway/product'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search costway products',
				description: `One page of Costway search results for keywords (sofa, office chair, mini fridge, patio set), sorted by the site's own order (default), price, rating or best sellers. Returns the store, country, currency, site, query, link, page, items per page, sort, page count, count, whether there is a next page, the items (${ITEM}) and notes. Up to 48 items a page on costway.com and 36 on costway.ca, at most 200 pages; the page count is the last page number the site's pagination shows (the site prints no result count). The site's filters are not offered. Send an item's link to Get Product for the rating, options, specifications, shipping and return terms. A search that matches nothing is an empty answer (charged); a page past the last is a charged not-found. ${MARKETS} ${PRICES} ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/costway/search'),
			},
		],
		default: 'search',
	},
];

export const costwayFields: INodeProperties[] = [
	{
		displayName: 'Country',
		name: 'costwayCountry',
		type: 'options',
		default: 'us',
		options: [
			{ name: 'Canada (CAD)', value: 'ca' },
			{ name: 'United States (USD)', value: 'us' },
		],
		displayOptions: show(['search', 'product']),
		description:
			"The site: the United States (costway.com, USD, default) or Canada (costway.ca, CAD), each with its own prices and listings. With a link, the link's site is used and must agree with it.",
		routing: { request: { body: { country: '={{ $value === "us" ? undefined : $value }}' } } },
	},

	// -- Search Products --
	{
		displayName: 'Keywords',
		name: 'costwaySearchQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'office chair',
		displayOptions: show(['search']),
		description:
			"Keywords as typed in the site's search box: a kind of item, a room, a material or a product name, e.g. office chair",
		routing: { request: { body: { query: TEXT } } },
	},
	{
		displayName: 'Additional Options',
		name: 'costwaySearchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['search']),
		options: [
			{
				displayName: 'Page',
				name: 'page',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 200 },
				description: 'Page number, 1 to 200; 48 items a page on costway.com, 36 on costway.ca',
				routing: { request: { body: { page: '={{ $value > 1 ? $value : undefined }}' } } },
			},
			{
				displayName: 'Sort',
				name: 'sort',
				type: 'options',
				default: 'relevance',
				options: [
					{ name: 'Best Sellers', value: 'best_sellers' },
					{ name: 'Price: High to Low', value: 'price_desc' },
					{ name: 'Price: Low to High', value: 'price_asc' },
					{ name: 'Rating', value: 'rating' },
					{ name: 'Relevance', value: 'relevance' },
				],
				description: "The site's own order (Relevance, the default), best sellers, price or rating",
				routing: {
					request: { body: { sort: '={{ $value === "relevance" ? undefined : $value }}' } },
				},
			},
		],
	},

	// -- Get Product --
	{
		displayName: 'Look Up By',
		name: 'costwayProductMode',
		type: 'options',
		default: 'url',
		options: [
			{ name: 'Product Link', value: 'url' },
			{ name: 'Page Name', value: 'path' },
		],
		displayOptions: show(['product']),
		description: 'A product link, or its page name',
	},
	{
		displayName: 'Product URL',
		name: 'costwayProductUrl',
		type: 'string',
		required: true,
		default: '',
		placeholder:
			'https://www.costway.com/criss-cross-home-office-chair-with-airbag-lumbar-support.html',
		displayOptions: show(['product'], { costwayProductMode: ['url'] }),
		description:
			"A Costway product link (costway.com or costway.ca) as an item's link from a search gives it",
		routing: { request: { body: { url: TEXT } } },
	},
	{
		displayName: 'Page Name',
		name: 'costwayProductPath',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'criss-cross-home-office-chair-with-airbag-lumbar-support.html',
		displayOptions: show(['product'], { costwayProductMode: ['path'] }),
		description: "The product link's page name, the part ending in .html; Country picks the site",
		routing: { request: { body: { path: TEXT } } },
	},
];
