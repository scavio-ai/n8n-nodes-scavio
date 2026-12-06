import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['albertsons'], operation, ...extra },
});

// The Albertsons Companies grocery banners (Safeway, Vons, Pavilions, Albertsons, Jewel-Osco, ACME Markets, Shaw's,
// Star Market, Tom Thumb, Randalls, Carrs, Haggen): US only, USD, one banner per request (banner, default safeway). 6
// operations, 1 credit each. credits_used is the truth. Every operation carries a 180s timeout (answers usually take
// 3 to 25 s; weekly ad and suggestions 15 to 60 s). Get Product needs a Product ID or a Product URL (if both, the same
// product); Get Department needs a Department or a Department URL (not both) and a Store ID unless the link carries
// loc=; a banner that contradicts a link's site is refused; Get Weekly Ad takes no store. The backend checks these
// (refused inputs: 400, not charged).
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 180000, body: {} },
});

const ALL_OPS = ['categories', 'department', 'product', 'stores', 'suggestions', 'weekly_ad'];

const SITE =
	"Albertsons Companies grocery banners (Safeway, Vons, Pavilions, Albertsons, Jewel-Osco, ACME Markets, Shaw's, Star Market, Tom Thumb, Randalls, Carrs, Haggen), one banner per call, US only, prices in USD.";
const ONE = 'Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit.';
const PRICES =
	"Prices are the store's prices as the banner's site shows them to a visitor who is not signed in: the price shown, the regular price, unit prices and the promotion exactly as shown (its label such as Club Card Price, Member Price or Sale Price, the amount its text shows, the text verbatim and its end date). Scavio computes no discount or saving. Where the store does not sell a product it comes back as not available with every price empty.";
const ROW =
	'product ID, UPC, name, store ID, availability, in-stock flag, price, regular price, unit price and regular unit price, unit, sold-by-weight flag and estimated weight, size, promotion (label, price, per, text, end date), new low price, badges, labels, aisle (location, department, aisle, shelf and their IDs), units shown for delivery, pickup and in store, channels (pickup, delivery, in store, shipping), SNAP eligibility, maximum purchase quantity, alcohol flag, rating (average, count) and image';
const NO_SEARCH = 'Keyword search and the deals listings are not offered for these banners.';
const FAST = 'Answers usually take 3 to 25 seconds.';
const SLOW = 'Answers usually take 15 to 60 seconds.';

const TEXT = '={{ String($value).trim() || undefined }}';

export const albertsonsOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['albertsons'] } },
		options: [
			{
				name: 'Get Categories',
				value: 'categories',
				action: 'Get albertsons categories',
				description: `The departments menu of one banner. Per department: its name, department (the value Get Department takes) and its aisles; with a store ID each department also carries its department ID. ${FAST} ${SITE} ${ONE}`,
				routing: request('/api/v1/albertsons/categories'),
			},
			{
				name: 'Get Department',
				value: 'department',
				action: 'Get an albertsons department',
				description: `One department for one store (a store ID from Get Stores): the department page's own product carousels at that store's prices and stock (title, the carousel's own total, up to 14 products each; no paging) and the department's aisles with their IDs. One row per product: ${ROW}. ${PRICES} An unknown department is a charged 404. ${NO_SEARCH} ${FAST} ${SITE} ${ONE}`,
				routing: request('/api/v1/albertsons/department'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get an albertsons product',
				description: `One product by product ID or link, for the banner's default store: the product page does not take a store, so prices, stock and aisle are those of the store it returns (use Get Department for another store's prices). Returns ${ROW}, plus the URL, images, claims and allergens, ingredients, directions, warnings, manufacturer, nutrition facts, the rating with its histogram, the review total and the first page of reviews (rating, title, text, date, verified-buyer flag, helpful votes, the sister banner it was written on; never reviewer names or places). ${PRICES} A product the banner's default store does not list is a charged 404. ${FAST} ${SITE} ${ONE}`,
				routing: request('/api/v1/albertsons/product'),
			},
			{
				name: 'Get Search Suggestions',
				value: 'suggestions',
				action: 'Get albertsons search suggestions',
				description: `The suggestions the search box of one banner shows for what a shopper has typed, in its order. Department and brand are the box's own hints where it shows them. ${NO_SEARCH} ${SLOW} ${SITE} ${ONE}`,
				routing: request('/api/v1/albertsons/suggestions'),
			},
			{
				name: 'Get Stores',
				value: 'stores',
				action: 'Get albertsons stores',
				description: `The grocery stores of one banner near a US ZIP code, as the banner's store locator lists them (nearest first; pharmacies, store departments and fuel partners are left out): store ID, name, location name, address, business phone, distance in miles, latitude, longitude, time zone, division, closed flag, weekly and holiday hours, services, pharmacy and URL. A ZIP code without stores is an empty list (charged), not an error. ${FAST} ${SITE} ${ONE}`,
				routing: request('/api/v1/albertsons/stores'),
			},
			{
				name: 'Get Weekly Ad',
				value: 'weekly_ad',
				action: 'Get an albertsons weekly ad',
				description: `The current weekly ad of one banner for its default store and that store's division (the weekly ad page does not take a store): the store, the publication the page opens with its valid dates and items (name, brand, description, pre-price, price and post-price text as the ad prints them, the ad's own deal line, disclaimer, valid dates, categories, in-store-only flag, page, image) and the other ads it lists (names and dates). Items are as the ad shows them; promotion labels are the site's own text, and Scavio computes no discount or saving. ${SLOW} ${SITE} ${ONE}`,
				routing: request('/api/v1/albertsons/weekly-ad'),
			},
		],
		default: 'product',
	},
];

export const albertsonsFields: INodeProperties[] = [
	// -- Banner: every operation --
	{
		displayName: 'Banner',
		name: 'albertsonsBanner',
		type: 'options',
		default: 'safeway',
		options: [
			{ name: 'ACME Markets', value: 'acmemarkets' },
			{ name: 'Albertsons', value: 'albertsons' },
			{ name: 'Carrs', value: 'carrsqc' },
			{ name: 'Haggen', value: 'haggen' },
			{ name: 'Jewel-Osco', value: 'jewelosco' },
			{ name: 'Pavilions', value: 'pavilions' },
			{ name: 'Randalls', value: 'randalls' },
			{ name: 'Safeway', value: 'safeway' },
			{ name: "Shaw's", value: 'shaws' },
			{ name: 'Star Market', value: 'starmarket' },
			{ name: 'Tom Thumb', value: 'tomthumb' },
			{ name: 'Vons', value: 'vons' },
		],
		displayOptions: show(ALL_OPS),
		description:
			"The banner's own site (default Safeway, which sends none). With a product or department link, keep Safeway or pick the link's banner: the link sets the banner itself.",
		routing: { request: { body: { banner: '={{ $value === "safeway" ? undefined : $value }}' } } },
	},

	// -- Get Product --
	{
		displayName: 'Product ID',
		name: 'albertsonsProductId',
		type: 'string',
		default: '',
		placeholder: '960536091',
		displayOptions: show(['product']),
		description:
			'A product ID (digits) from a Get Department row. The same ID works on every banner. Give a product ID or a product URL.',
		routing: { request: { body: { product_id: TEXT } } },
	},
	{
		displayName: 'Product URL',
		name: 'albertsonsProductUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.safeway.com/shop/pd/oatly-full-fat-oatmilk-64-oz/960536091',
		displayOptions: show(['product']),
		description: "Or a product link on a banner's site",
		routing: { request: { body: { url: TEXT } } },
	},

	// -- Get Department --
	{
		displayName: 'Department',
		name: 'albertsonsDepartment',
		type: 'string',
		default: '',
		placeholder: 'breakfast-cereal',
		displayOptions: show(['department']),
		description:
			'A department as Get Categories gives it (its department value). Give a department or a department URL.',
		routing: { request: { body: { department: TEXT } } },
	},
	{
		displayName: 'Department URL',
		name: 'albertsonsDepartmentUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.safeway.com/shop/mf/aisles/breakfast-cereal?loc=1635',
		displayOptions: show(['department']),
		description: "Or a department link on a banner's site, where loc= names the store",
		routing: { request: { body: { url: TEXT } } },
	},
	{
		displayName: 'Store ID',
		name: 'albertsonsStoreId',
		type: 'string',
		default: '',
		placeholder: '3132',
		displayOptions: show(['department']),
		description:
			'The store whose prices and stock to show, a store ID (digits) from Get Stores. Required unless the department URL carries loc=.',
		routing: { request: { body: { store_id: TEXT } } },
	},

	// -- Get Categories --
	{
		displayName: 'Additional Options',
		name: 'albertsonsCategoriesOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['categories']),
		options: [
			{
				displayName: 'Store ID',
				name: 'albertsonsCategoriesStoreId',
				type: 'string',
				default: '',
				placeholder: '2053',
				description: 'A store ID (digits) from Get Stores, so that each department carries its department ID',
				routing: { request: { body: { store_id: TEXT } } },
			},
		],
	},

	// -- Get Stores --
	{
		displayName: 'ZIP Code',
		name: 'albertsonsZip',
		type: 'string',
		required: true,
		default: '',
		placeholder: '94611',
		displayOptions: show(['stores']),
		description: 'A 5-digit US ZIP code',
		routing: { request: { body: { zip: '={{ String($value).trim() }}' } } },
	},

	// -- Get Search Suggestions --
	{
		displayName: 'Query',
		name: 'albertsonsQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'chees',
		displayOptions: show(['suggestions']),
		description: 'What a shopper has typed so far, 2 to 50 letters, digits, spaces or common punctuation',
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
];
