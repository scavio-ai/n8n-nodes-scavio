import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['lg'], operation, ...extra },
});

// LG (www.lg.com/us, LG's own US shop: TVs, monitors, laptops, home appliances, audio): the US shop only, USD, so no
// Country field. 3 operations, 1 credit each; credits_used is the truth. No keyword search: browse with Get Categories
// and Get Category. Usually 2 to 11 s; allow 60 s (the backend's own text), so the request timeout is 60 s. Get Product
// takes a Product Path (two parts, e.g. tvs/lg-oled48c6pua-oled-4k-tv; never a bare SKU) or a Product URL, Get Category a
// Category Path (one part, e.g. monitors) or a Category URL, never both; a URL must be on www.lg.com under /us/ and its
// query is not applied. A listing gives its first 48 items with no page, sort or filter. The backend checks these
// (refused inputs: 400, not charged). A page LG does not have is a charged 404.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 60000, body: {} },
});

const SITE =
	"LG's own US shop (lg.com/us: TVs, monitors, laptops, home appliances and audio); the US shop only, prices in USD. Scavio is not affiliated with LG Electronics.";
const CREDITS = 'Costs 1 credit. Failed calls and refused inputs are not charged; a not-found is charged.';
const PRICES =
	"Prices are as shown by LG in USD: the price it asks now (empty where LG shows no price and points to retailers), its MSRP figure and the discount it shows. LG's own labels and offer texts never change a price, and member-only prices are never returned as a price. Savings are never computed.";
const NO_SEARCH = 'Keyword search is not offered: browse with Get Categories and Get Category.';
const TIME = 'Usually 2 to 11 seconds; allow up to 60 seconds.';

const TEXT = '={{ String($value).trim() || undefined }}';

export const lgOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['lg'] } },
		options: [
			{
				name: 'Get Categories',
				value: 'categories',
				action: 'Get the lg product menu',
				description: `LG's main product menu: the store, country, currency, count, its sections (Appliances, TV & Audio, Monitors & Laptops, Smart Home), their groups (name, path, URL) and every listing under them (name, path, URL, the column title such as Shop by Washer Type) and notes. Send a listing's path to Get Category; offer pages and links with filters are left out. ${NO_SEARCH} ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/lg/categories'),
			},
			{
				name: 'Get Category',
				value: 'category',
				action: 'Get an lg category',
				description: `One LG product listing by its path or link, such as monitors, laptops, OLED TVs, refrigerators or washers: the store, country, currency, requested, ID, name, count, the listing's first 48 items in LG's own order (position, SKU, name, brand, URL, path, price as shown, availability, condition, image), sub-listings, breadcrumbs and notes. LG gives no total and its listings take no page, sort or filter here; narrow down with the sub-listings. The listing carries no MSRP or discount, and its availability can differ from the product page: Get Product has LG's own stock code. Send an item's path to Get Product. ${NO_SEARCH} A path that is not a product listing is a charged 404. ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/lg/category'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get an lg product',
				description: `One LG product by its path or link (not a bare SKU): the store, country, currency, requested, SKU, name, short name, brand, sold by (LG, or marketplace seller for another seller on LG's site; no seller name), UPC, URL, path, category, breadcrumbs, price, price text, MSRP, discount, whether a price is shown, whether LG sells it online or points to retailers only, LG's own stock code and message (shown without a ZIP code; LG says stock can vary by ZIP code), inventory type, backorder and in-transit flags, store pickup, model status, member pricing notes, rewards note, LG's labels and offer texts, rating and review count (no review texts), the variant, the model's other sizes or colors (SKU, label, name, URL, path, price, MSRP, discount, in-stock flag, selected), the add-on services by type (extended protection, installation, haul-away, TV setup and more) with their options and prices, the outlet price when shown, the products inside a package or set with their prices, key features, specs by group, images and notes. A page LG does not have is a charged 404. ${PRICES} ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/lg/product'),
			},
		],
		default: 'category',
	},
];

export const lgFields: INodeProperties[] = [
	// -- Get Product --
	{
		displayName: 'Product Path',
		name: 'lgProductPath',
		type: 'string',
		default: '',
		placeholder: 'tvs/lg-oled48c6pua-oled-4k-tv',
		displayOptions: show(['product']),
		description:
			'The part of a product link after /us/, two parts, as Get Category gives it (an item path) or an option path of an earlier answer, given instead of a URL',
		routing: { request: { body: { path: TEXT } } },
	},
	{
		displayName: 'Product URL',
		name: 'lgProductUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.lg.com/us/monitors/lg-39gx950b-b-gaming-monitor',
		displayOptions: show(['product']),
		description: "Or one product link of LG's US shop",
		routing: { request: { body: { url: TEXT } } },
	},

	// -- Get Category --
	{
		displayName: 'Category Path',
		name: 'lgCategoryPath',
		type: 'string',
		default: '',
		placeholder: 'monitors',
		displayOptions: show(['category']),
		description:
			'A listing path, one part, as Get Categories gives it (or a sub-listing path of an earlier answer), e.g. monitors, laptops, refrigerators, washers or oled-tvs, given instead of a URL',
		routing: { request: { body: { path: TEXT } } },
	},
	{
		displayName: 'Category URL',
		name: 'lgCategoryUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.lg.com/us/refrigerators',
		displayOptions: show(['category']),
		description: "Or one listing link of LG's US shop; its query (filters, sorts) is not applied",
		routing: { request: { body: { url: TEXT } } },
	},
];
