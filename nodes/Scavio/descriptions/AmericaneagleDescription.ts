import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['americaneagle'], operation, ...extra },
});

// American Eagle and Aerie (ae.com, one store for both brands: jeans, clothing, intimates, activewear). 3 operations,
// 1 credit each; credits_used is the truth. Three markets by Country + Language: us (English, USD), ca (English or French,
// CAD), mx (Spanish or English, MXN); Mexico has its own catalog (a US product ID can be a charged not-found there). No
// keyword search and no suggestions: list by category, narrow with filters and sorts. Usually 2 to 12 s; allow 60 s (the
// backend's own text), so the request timeout is 60 s. Country is sent only when it is not us, Language only when it is
// not the country's default, Sort only when it is not featured, Brand only when it is aerie. Filter is a JSON object
// {facet id: value or [values]}, at most 10 facets and 20 values each. Get Category takes a Category ID or a Category
// URL, never both; Get Product a Product ID or a Product URL. The backend checks these (refused inputs: 400, not charged).
// A product or listing the store does not have is a charged 404.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 60000, body: {} },
});

const SITE =
	'American Eagle and Aerie (ae.com: jeans, clothing, intimates and activewear). Scavio is not affiliated with American Eagle Outfitters.';
const CREDITS = 'Costs 1 credit. Failed calls and refused inputs are not charged; a not-found is charged.';
const MARKETS =
	'Markets: United States (default, USD, English), Canada (CAD, English or French) or Mexico (MXN, Spanish or English), each in its own currency. Mexico has its own catalog: a US product ID can be a not-found there.';
const PRICES =
	"Prices are as shown by American Eagle in the market's currency: the price it asks now and the higher list price it shows next to a sale price. The site's offer texts are returned as shown and never change a price. Savings are never computed.";
const NO_SEARCH =
	"Keyword search and search suggestions are not offered: list by category and narrow with the site's filters and sorts.";
const TIME = 'Usually 2 to 12 seconds; allow up to 60 seconds.';

const TEXT = '={{ String($value).trim() || undefined }}';
const JSON_FILTERS =
	'={{ (() => { const f = typeof $value === "string" ? JSON.parse($value || "{}") : $value; return f && Object.keys(f).length ? f : undefined; })() }}';

const ALL = ['product', 'category', 'categories'];

export const americaneagleOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['americaneagle'] } },
		options: [
			{
				name: 'Get Categories',
				value: 'categories',
				action: 'Get the american eagle store menu',
				description: `The main menu of American Eagle or Aerie (chosen with Brand): the store, country, language, currency, brand, count, the menu's sections and, under each, the links of its columns (name, URL, ID, whether it is a listing, the column's title). Send a listing's ID to Get Category; links without a product grid come with their URL only. ${MARKETS} ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/americaneagle/categories'),
			},
			{
				name: 'Get Category',
				value: 'category',
				action: 'Get an american eagle category',
				description: `One listing of American Eagle or Aerie by its ID or link, such as women's jeans, Aerie bras, new arrivals or clearance: the store, country, language, currency, ID, name, brand, sort, filters sent, filter values the site did not apply, the site's total for the whole listing, count, the first 30 items in the site's order (ID, name, brand, URL, price, list price, clearance, sold-out and coming-soon flags, the site's labels and offer texts, image, the style's other colors), the site's filters with counts (ID, name, options with value, name, group, count and selected), its five sorts, sub-listings, breadcrumbs and notes. There are no further pages: narrow with Filter or Sort to reach other items. Send an item's ID to Get Product. ${NO_SEARCH} A listing the store does not have is a charged 404. ${MARKETS} ${PRICES} ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/americaneagle/category'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get an american eagle product',
				description: `One American Eagle or Aerie product by its ID or link, one color of a style: the store, country, language, currency, requested, ID, style ID, color ID, name, brand, gender, color, URL, the price asked now and the list price during a sale, the lowest and highest price over its sizes, clearance, sold-out, coming-soon and online-only flags, the site's labels and offer texts, description, details, materials, fit notes, category, breadcrumbs, the style's other colors, images, size count, sizes not sold out, every size (SKU, size, size code, price, list price, online-only flag and the site's own online stock level as shown: available, few left for Only a Few Left Online, or sold out; no unit counts) and notes. Not offered: store pickup or store stock, reviews. A product the store does not have is a charged 404. ${MARKETS} ${PRICES} ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/americaneagle/product'),
			},
		],
		default: 'category',
	},
];

export const americaneagleFields: INodeProperties[] = [
	{
		displayName: 'Country',
		name: 'americaneagleCountry',
		type: 'options',
		default: 'us',
		options: [
			{ name: 'Canada (CAD)', value: 'ca' },
			{ name: 'Mexico (MXN)', value: 'mx' },
			{ name: 'United States (USD)', value: 'us' },
		],
		displayOptions: show(ALL),
		description:
			"The store's market, in its own currency. Mexico has its own catalog. With a URL, the link's market is used and must agree with it.",
		routing: { request: { body: { country: '={{ $value === "us" ? undefined : $value }}' } } },
	},
	{
		displayName: 'Language',
		name: 'americaneagleLanguageCa',
		type: 'options',
		default: 'en',
		options: [
			{ name: 'English', value: 'en' },
			{ name: 'French', value: 'fr' },
		],
		displayOptions: show(ALL, { americaneagleCountry: ['ca'] }),
		description: 'The Canadian store in English (default) or French',
		routing: { request: { body: { language: '={{ $value === "en" ? undefined : $value }}' } } },
	},
	{
		displayName: 'Language',
		name: 'americaneagleLanguageMx',
		type: 'options',
		default: 'es',
		options: [
			{ name: 'English', value: 'en' },
			{ name: 'Spanish', value: 'es' },
		],
		displayOptions: show(ALL, { americaneagleCountry: ['mx'] }),
		description: 'The Mexican store in Spanish (default) or English',
		routing: { request: { body: { language: '={{ $value === "es" ? undefined : $value }}' } } },
	},

	// -- Get Product --
	{
		displayName: 'Product ID',
		name: 'americaneagleProductId',
		type: 'string',
		default: '',
		placeholder: '0117_6981_483',
		displayOptions: show(['product']),
		description:
			'The product ID, one color of a style: an item ID from Get Category or a color ID from an earlier answer, the last part of a product link, given instead of a URL',
		routing: { request: { body: { id: TEXT } } },
	},
	{
		displayName: 'Product URL',
		name: 'americaneagleProductUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.ae.com/us/en/p/men/jeans/slim-fit-jeans/ae-slim-jean/0117_6981_483',
		displayOptions: show(['product']),
		description: 'Or one product link on ae.com; its market is read from it',
		routing: { request: { body: { url: TEXT } } },
	},

	// -- Get Category --
	{
		displayName: 'Category ID',
		name: 'americaneagleCategoryId',
		type: 'string',
		default: '',
		placeholder: 'cat870009',
		displayOptions: show(['category']),
		description: 'A listing ID as Get Categories gives it (or a sub-listing ID of an earlier answer), given instead of a URL',
		routing: { request: { body: { id: TEXT } } },
	},
	{
		displayName: 'Category URL',
		name: 'americaneagleCategoryUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.ae.com/us/en/c/aerie/clothing/cat870009',
		displayOptions: show(['category']),
		description: "Or one listing link on ae.com; its market, filter and sort are read from it",
		routing: { request: { body: { url: TEXT } } },
	},
	{
		displayName: 'Additional Options',
		name: 'americaneagleCategoryOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['category']),
		options: [
			{
				displayName: 'Filter (JSON)',
				name: 'americaneagleCategoryFilters',
				type: 'json',
				default: '{}',
				description:
					'The site\'s own filters, one value or a list per facet, with the facet IDs and option values of an earlier answer, e.g. {"Color": "black"} or {"Size": ["Bottoms#S#3240", "Bottoms#M#3380"]}. Several values of one facet match any of them. At most 10 facets and 20 values each; a value cannot contain | or ,. Values the site did not apply come back as unmatched.',
				routing: { request: { body: { filters: JSON_FILTERS } } },
			},
			{
				displayName: 'Sort',
				name: 'americaneagleCategorySort',
				type: 'options',
				default: 'featured',
				options: [
					{ name: 'Featured', value: 'featured' },
					{ name: 'Newest', value: 'newest' },
					{ name: 'Online Only', value: 'online_exclusives' },
					{ name: 'Price: High to Low', value: 'price_desc' },
					{ name: 'Price: Low to High', value: 'price_asc' },
				],
				description: "Featured (the site's own order) by default, newest, online only or price",
				routing: { request: { body: { sort: '={{ $value === "featured" ? undefined : $value }}' } } },
			},
		],
	},

	// -- Get Categories --
	{
		displayName: 'Brand',
		name: 'americaneagleBrand',
		type: 'options',
		default: 'ae',
		options: [
			{ name: 'Aerie', value: 'aerie' },
			{ name: 'American Eagle', value: 'ae' },
		],
		displayOptions: show(['categories']),
		description: 'Whose menu to read: American Eagle (default) or Aerie',
		routing: { request: { body: { brand: '={{ $value === "ae" ? undefined : $value }}' } } },
	},
];
