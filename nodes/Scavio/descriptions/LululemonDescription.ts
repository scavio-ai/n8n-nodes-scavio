import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['lululemon'], operation, ...extra },
});

// lululemon (shop.lululemon.com: its yoga and running clothing, leggings, shoes and bags). 4 operations, 1 credit each;
// credits_used is the truth. Three markets by Country + Language: us (English, USD), ca (English or French, CAD), au
// (English, AUD); other lululemon country sites are not served. Search: 20 a page, the total and spelling correction on
// page 1 only, no search filters. Category: 40 a page, facets whose options are listing IDs of their own. Usually 2 to
// 12 s; allow 60 s (the backend's own text), so the request timeout is 60 s. Country is sent only when it is not us,
// Language only when it is fr, Sort only when it is not featured. Page is 1 to 50. Get Category takes a Category ID or a
// Category URL, never both; Get Product a Product ID or a Product URL (older /_/prod links are refused). The backend
// checks these (refused inputs: 400, not charged). A product or listing the store does not have is a charged 404.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 60000, body: {} },
});

const SITE =
	'lululemon (shop.lululemon.com: its yoga and running clothing, leggings, shoes and bags). Scavio is not affiliated with lululemon.';
const CREDITS = 'Costs 1 credit. Failed calls and refused inputs are not charged; a not-found is charged.';
const MARKETS =
	'Markets: United States (default, USD, English), Canada (CAD, English or French) or Australia (AUD, English), each in its own currency. Other lululemon country sites are not served.';
const PRICES =
	"Prices are as shown by lululemon in the market's currency: the price it asks now and the higher list price it shows next to a sale price, such as a We Made Too Much markdown. Savings are never computed.";
const ITEMS =
	"items (ID, name, URL, category, the lowest and highest price asked now and list price over its colors, on-sale flag, the site's own labels, sizes, inseams, activities, color count and each color with its style ID, color ID, name, price, list price, whether the site shows it available and image)";
const TIME = 'Usually 2 to 12 seconds; allow up to 60 seconds.';

const TEXT = '={{ String($value).trim() || undefined }}';

const ALL = ['search', 'category', 'product', 'categories'];

const sortOption = (name: string): INodeProperties => ({
	displayName: 'Sort',
	name,
	type: 'options',
	default: 'featured',
	options: [
		{ name: 'Featured', value: 'featured' },
		{ name: 'New Arrivals', value: 'new_arrivals' },
		{ name: 'Price: High to Low', value: 'price_desc' },
		{ name: 'Price: Low to High', value: 'price_asc' },
		{ name: 'Top Rated', value: 'top_rated' },
	],
	description: "Featured (the site's own order; relevance for a search) by default, new arrivals, top rated or price",
	routing: { request: { body: { sort: '={{ $value === "featured" ? undefined : $value }}' } } },
});

const pageOption = (name: string, perPage: number): INodeProperties => ({
	displayName: 'Page',
	name,
	type: 'number',
	default: 1,
	typeOptions: { minValue: 1, maxValue: 50 },
	description: `Page number, 1 to 50 (${perPage} items a page)`,
	routing: { request: { body: { page: '={{ $value || undefined }}' } } },
});

export const lululemonOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['lululemon'] } },
		options: [
			{
				name: 'Get Categories',
				value: 'categories',
				action: 'Get the lululemon store menu',
				description: `The main menu of lululemon: the store, country, language, currency, count, its sections (new and featured, women, men, accessories, activity, We Made Too Much, gifts) and, under each, its featured links and its columns with their links (name, ID, URL, whether it is a listing, the column's title). Send a listing's ID to Get Category; links without a product grid come with their URL only. ${MARKETS} ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/lululemon/categories'),
			},
			{
				name: 'Get Category',
				value: 'category',
				action: 'Get a lululemon category',
				description: `One listing of lululemon by its ID or link, such as women's leggings, men's clothes, bags or We Made Too Much: the store, country, language, currency, ID, name, sort, page, the site's total for the whole listing, count, whether there is a next page, 40 ${ITEMS} a page in the site's order or one of its sorts, the site's refinements with counts (size, color, inseam, fit, collection, activity, fabric and more; each option's ID is a listing of its own, this listing narrowed by that option, to send back as Category ID), the refinements applied, breadcrumbs, sorts and notes. Send an item's ID to Get Product. A listing the store does not have is a charged 404. ${MARKETS} ${PRICES} ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/lululemon/category'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a lululemon product',
				description: `One lululemon product by its ID or link: the store, country, language, currency, requested, ID, name, URL, category, category ID, breadcrumbs, gender, length, the lowest and highest price asked now and list price, on-sale and sold-out flags, the site's own labels, the rating summary with its distribution and fit rating, colors (code, name, swatch, style ID, images, materials, care), styles (designed for, fabric, features, fit), the same product in other lengths, sizes, size count, available SKUs, every size x color (SKU, style ID, color, size, inseam, price, list price, on-sale flag, a flag for a members' early-access price that is never returned itself, final-sale flag, the site's own online availability and its low-stock message such as Only a few left; no unit counts), the first reviews the page shows (rating, title, text, date, verified buyer, size bought, usual size, fit, lululemon's own reply; never reviewer names; no further review pages) and notes. A product the store does not have is a charged 404. ${MARKETS} ${PRICES} ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/lululemon/product'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search lululemon products',
				description: `Products of lululemon for the words typed, as its own search shows them: the store, country, language, currency, query, the words the site searched for when it corrected the spelling, sort, page, the site's total, count, whether there is a next page, 20 ${ITEMS} a page in the site's order or one of its sorts, sorts and notes. The total and the spelling correction come on page 1 only. No search filters: open a listing with Get Category to narrow by size, color, activity and more. Send an item's ID to Get Product. ${MARKETS} ${PRICES} ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/lululemon/search'),
			},
		],
		default: 'search',
	},
];

export const lululemonFields: INodeProperties[] = [
	{
		displayName: 'Country',
		name: 'lululemonCountry',
		type: 'options',
		default: 'us',
		options: [
			{ name: 'Australia (AUD)', value: 'au' },
			{ name: 'Canada (CAD)', value: 'ca' },
			{ name: 'United States (USD)', value: 'us' },
		],
		displayOptions: show(ALL),
		description:
			"The store's market, in its own currency. With a URL, the link's market is used and must agree with it.",
		routing: { request: { body: { country: '={{ $value === "us" ? undefined : $value }}' } } },
	},
	{
		displayName: 'Language',
		name: 'lululemonLanguageCa',
		type: 'options',
		default: 'en',
		options: [
			{ name: 'English', value: 'en' },
			{ name: 'French', value: 'fr' },
		],
		displayOptions: show(ALL, { lululemonCountry: ['ca'] }),
		description: 'The Canadian store in English (default) or French',
		routing: { request: { body: { language: '={{ $value === "en" ? undefined : $value }}' } } },
	},

	// -- Search Products --
	{
		displayName: 'Query',
		name: 'lululemonSearchQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'belt bag',
		displayOptions: show(['search']),
		description: "Words to look for, as a shopper types them in the site's search box, up to 100 characters",
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'lululemonSearchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['search']),
		options: [pageOption('lululemonSearchPage', 20), sortOption('lululemonSearchSort')],
	},

	// -- Get Category --
	{
		displayName: 'Category ID',
		name: 'lululemonCategoryId',
		type: 'string',
		default: '',
		placeholder: 'women-leggings/n1udsq',
		displayOptions: show(['category']),
		description:
			'A listing ID as Get Categories, a refinement option or a breadcrumb of an earlier answer gives it: the name and the ID of a listing link, given instead of a URL',
		routing: { request: { body: { id: TEXT } } },
	},
	{
		displayName: 'Category URL',
		name: 'lululemonCategoryUrl',
		type: 'string',
		default: '',
		placeholder: 'https://shop.lululemon.com/c/women-leggings/n1udsq',
		displayOptions: show(['category']),
		description: 'Or one listing link; its market, sort and page are read from it',
		routing: { request: { body: { url: TEXT } } },
	},
	{
		displayName: 'Additional Options',
		name: 'lululemonCategoryOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['category']),
		options: [pageOption('lululemonCategoryPage', 40), sortOption('lululemonCategorySort')],
	},

	// -- Get Product --
	{
		displayName: 'Product ID',
		name: 'lululemonProductId',
		type: 'string',
		default: '',
		placeholder: 'i4goprzy85',
		displayOptions: show(['product']),
		description:
			'An item ID from Search Products or Get Category (or an other-length ID of an earlier answer), the last part of a product link, given instead of a URL',
		routing: { request: { body: { id: TEXT } } },
	},
	{
		displayName: 'Product URL',
		name: 'lululemonProductUrl',
		type: 'string',
		default: '',
		placeholder: 'https://shop.lululemon.com/p/align-pant-2/i4goprzy85',
		displayOptions: show(['product']),
		description:
			'Or one product link; its market is read from it. Older links ending in /_/prod and a number are not read: open the product on the site and send its link.',
		routing: { request: { body: { url: TEXT } } },
	},
];
