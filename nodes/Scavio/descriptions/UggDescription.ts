import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['ugg'], operation, ...extra },
});

// UGG's own US shop (ugg.com: boots, slippers, sandals, clothing). 3 operations, 2 credits each; credits_used is the
// truth. One market: the US, in USD; no Country field (the backend accepts only us). Usually 5 to 15 s; allow 60 s (the
// backend's TIME const), so the request timeout is 60 s. Search Products and Get Category: 36 items a page
// (UGG_PAGE_SIZE), Page 1 to 50 (UGG_MAX_PAGE), sorts recommended (default, not sent), price_asc, price_desc, top_rated.
// Get Category takes a Category ID or a Category URL, Get Product a Product ID or a Product URL, never both; Color is a
// color code. The backend checks these (refused inputs: 400, not charged). A listing or product the shop does not have
// is a charged 404.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 60000, body: {} },
});

const SITE = "UGG's own US shop (ugg.com). Scavio is not affiliated with UGG or Deckers.";
const CREDITS = 'Costs 2 credits. Failed calls and refused inputs are not charged; a not-found is charged.';
const MARKET = 'One shop: the United States, prices in US dollars.';
const PRICES =
	"Prices are as shown by UGG in US dollars: the price it shows now (the lowest when a tile shows a range, with the highest beside it) and the higher price it shows struck through during a sale, with the site's own discount label. Savings are never computed.";
const BADGE =
	"The badge is the site's own label as shown (e.g. best seller, new markdown); the member-exclusive flag marks an item flagged as a UGG Rewards member exclusive, and its price is the public price the shop shows.";
const TIME = 'Usually 5 to 15 seconds; allow up to 60 seconds.';
const LIST =
	"sort, page, page size, page count, the site's total, count, redirect, the items (ID, variant ID, name, group such as Women's, Men's or Kids', URL, the color the tile shows, price, highest price, struck-through price, discount label, currency, badge, member-exclusive flag, color count, colors with code and name, image), the sorts and notes";

const TEXT = '={{ String($value).trim() || undefined }}';

const listingOptions = (prefix: string): INodeProperties[] => [
	{
		displayName: 'Page',
		name: `${prefix}Page`,
		type: 'number',
		default: 1,
		typeOptions: { minValue: 1, maxValue: 50 },
		description: 'Page number, 1 to 50 (36 items a page)',
		routing: { request: { body: { page: '={{ $value || undefined }}' } } },
	},
	{
		displayName: 'Sort',
		name: `${prefix}Sort`,
		type: 'options',
		default: 'recommended',
		options: [
			{ name: 'Price: High to Low', value: 'price_desc' },
			{ name: 'Price: Low to High', value: 'price_asc' },
			{ name: 'Recommended', value: 'recommended' },
			{ name: 'Top Rated', value: 'top_rated' },
		],
		description: "Recommended (the site's own order) by default, or price or top rated",
		routing: { request: { body: { sort: '={{ $value === "recommended" ? undefined : $value }}' } } },
	},
];

export const uggOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['ugg'] } },
		options: [
			{
				name: 'Get Category',
				value: 'category',
				action: 'Get an ugg listing',
				description: `One listing of the UGG shop by its ID or link, such as women's slippers, men's sale or kids' boots: 36 tiles a page, one per color of a style (a style can show more than once), in the site's order or sorted by price or rating: the store, country, currency, ID, requested, name, URL, ${LIST}. Send an item's ID (and its color) to Get Product. A listing the shop does not have is a charged 404. ${MARKET} ${PRICES} ${BADGE} ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/ugg/category'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get an ugg product',
				description: `One UGG product by its ID or link, in one color: the store, country, currency, requested, requested color, ID, name, full name, gender, department, URL, price, struck-through price, discount label, availability, badge, member-exclusive flag, the color shown, the colors with their availability, size label, every size of that color with its status as UGG shows it (in stock, selling fast, backorder with the site's estimated shipping text, out of stock; no unit counts), the number of sizes available, width and widths, description, features, details, fit note, item number, images and notes. An old ID that UGG answers with its replacement product says so in the notes. Not offered: ratings, reviews, store stock, stores. A product the shop does not have is a charged 404. ${MARKET} ${PRICES} ${BADGE} ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/ugg/product'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search ugg products',
				description: `What the UGG shop's search finds for the words typed, 36 items a page in the site's order or sorted by price or rating: the store, country, currency, query, ${LIST}. Some keywords lead straight to one product: the redirect then names it and no items are returned (send its ID to Get Product); a keyword that leads to a listing returns that listing's items. Send an item's ID (and its color) to Get Product. ${MARKET} ${PRICES} ${BADGE} ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/ugg/search'),
			},
		],
		default: 'search',
	},
];

export const uggFields: INodeProperties[] = [
	// -- Search Products --
	{
		displayName: 'Query',
		name: 'uggSearchQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'classic mini',
		displayOptions: show(['search']),
		description: "Keywords, as typed in the shop's search box, up to 100 characters",
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'uggSearchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['search']),
		options: listingOptions('uggSearch'),
	},

	// -- Get Category --
	{
		displayName: 'Category ID',
		name: 'uggCategoryId',
		type: 'string',
		default: '',
		placeholder: 'women-slippers',
		displayOptions: show(['category']),
		description:
			'A category ID: the first part of a listing link (women-slippers for https://www.ugg.com/women-slippers/), given instead of a URL',
		routing: { request: { body: { id: TEXT } } },
	},
	{
		displayName: 'Category URL',
		name: 'uggCategoryUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.ugg.com/men-markdowns/',
		displayOptions: show(['category']),
		description: "Or one listing link on www.ugg.com (the US shop); its sort is kept when Sort is not set",
		routing: { request: { body: { url: TEXT } } },
	},
	{
		displayName: 'Additional Options',
		name: 'uggCategoryOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['category']),
		options: listingOptions('uggCategory'),
	},

	// -- Get Product --
	{
		displayName: 'Product ID',
		name: 'uggProductId',
		type: 'string',
		default: '',
		placeholder: '1101110',
		displayOptions: show(['product']),
		description:
			"UGG's product ID from Search Products or Get Category, or the number before .html in a product link, given instead of a URL",
		routing: { request: { body: { id: TEXT } } },
	},
	{
		displayName: 'Product URL',
		name: 'uggProductUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.ugg.com/women-slippers/elea-slip-on/1171390.html',
		displayOptions: show(['product']),
		description: 'Or one product link on www.ugg.com; its color selection is kept when Color Code is not set',
		routing: { request: { body: { url: TEXT } } },
	},
	{
		displayName: 'Additional Options',
		name: 'uggProductOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['product']),
		options: [
			{
				displayName: 'Color Code',
				name: 'uggProductCid',
				type: 'string',
				default: '',
				placeholder: 'BLK',
				description:
					"A color code from the colors of a product answer or an item's color in a listing; by default the color the page shows first",
				routing: { request: { body: { color: TEXT } } },
			},
		],
	},
];
