import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['onrunning'], operation, ...extra },
});

// On (www.on.com, the On running brand's own store). 4 operations, 1 credit each on every market. credits_used is the
// truth. Search Products and Get Category can take 16 to 66 s, so they carry a 180s timeout; Get Product and Get Stores
// answer in a few seconds and carry 60s. Country is offered on Get Product only (7 stores) and sent only when it is not
// the United States; the store's own language is the default, so Language is not offered. Search Products, Get
// Category and Get Stores are US only. Get Product needs exactly one of Product Path or Product URL; Get Category takes
// Path or URL, not both. Filters are a JSON object {facets[].id: value} with ONE value per filter, at most 6 filters,
// exactly as an answer returns them. The backend checks these (refused inputs: 400, not charged).
const request = (url: string, timeout: number) => ({
	request: { method: 'POST' as const, url, timeout, body: {} },
});
const SLOW_TIMEOUT = 180000;
const FAST_TIMEOUT = 60000;

const SITE = "On (on.com, the On running brand's own store).";
const CREDITS = 'Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit.';
const PRICES =
	"Prices are as shown by On in the store's currency (the price it sells at today, the site's own was price where it shows a discount and its own discount percentage); Scavio computes no saving. A members-only item keeps only the price the site shows for members; an early-access or app-only item returns no price.";
const ROW =
	"product ID, style ID, name, color, short description, gender, product type and subtype, label, tags, members-only flag, URL, product path, image, currency, price, was price, discount percentage, can-be-purchased flag, color count and its colors (product ID, color, purchasable flag, product path, URL, image)";
const SLOW =
	'Slow: measured 16 to 66 seconds, occasionally more, so allow up to 180 seconds; a failed attempt is retried once, then answers a 502 that is not charged.';

const TEXT = '={{ String($value).trim() || undefined }}';
const JSON_FILTERS =
	'={{ (() => { const f = typeof $value === "string" ? JSON.parse($value || "{}") : $value; return f && Object.keys(f).length ? f : undefined; })() }}';

const SORTS = [
	{ name: 'Featured', value: 'featured' },
	{ name: 'Newest', value: 'newest' },
	{ name: 'Price: High to Low', value: 'price_desc' },
	{ name: 'Price: Low to High', value: 'price_asc' },
];

export const onrunningOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['onrunning'] } },
		options: [
			{
				name: 'Get Category',
				value: 'category',
				action: 'Get on category products',
				description: `The items of one listing by path (such as shoes, apparel, trail-running or shoes/cloudmonster; empty for the whole shop) or link on the US store (USD), in the site's four sorts (featured, price low to high and high to low, newest), with the site's own filter boxes (gender, product type, sizes, product model, activity, cushioning, conditions, color, technology, terrain and more), one value per filter, up to 18 pages: the store, country, language, currency, path, URL, sort, page, page size (the site's own, 55 or 24 items by listing), total and total pages (the site's own count of matching styles), has more, count, the filters sent, the facets (ID, name, options with value and label; the page shows no counts; send a facet's ID and one option's value back in Filters exactly as given), the sorts and notes; one row per style (${ROW}). The site adds further pages below the first, so a deeper page takes longer. Every size with exact online units: Get Product. ${PRICES} A path or filter value the site does not offer is a charged 404. US only. ${SLOW} ${CREDITS}`,
				routing: request('/api/v1/onrunning/category', SLOW_TIMEOUT),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get an on product',
				description: `One product color by path or link as its page gives it, with every size: the store, country, language, currency, product ID, style ID, name, color, gender, label, tags, URL, product path, price, was price, discount percentage, status, backorderable and available-in-store flags, the site's own members-only, early-access, app-only, retail-only, coming-soon, last-season and subscription flags, product type and subtype, age group, activities, materials, country of origin, fit, facts, scales, technologies, breadcrumbs, images, every color (product ID, color, gender, price, availability, product path, URL, image) and every size as a variant with its variant SKU, EAN, price, discount percentage and On's own exact online units. Units are On's own figures, never derived or totalled by Scavio. Each store answers in its own currency and language, while color names stay in English in every market. Reviews and store stock are not available. ${PRICES} A product or color the site does not offer is a charged 404. Usually 3 to 9 seconds. ${SITE} ${CREDITS}`,
				routing: request('/api/v1/onrunning/product', FAST_TIMEOUT),
			},
			{
				name: 'Get Stores',
				value: 'stores',
				action: 'Get on stores',
				description: `On's own stores worldwide as its stores page lists them (On-owned stores only, not other retailers that sell On), optionally narrowed by region, city or words: the URL, total, count, regions, the filters sent and one row per store (region, city, name, store page URL, address and opening hours as the page writes them, map link). No phone numbers are listed on the page; product stock per store is not available. Usually 2 to 6 seconds. ${SITE} ${CREDITS}`,
				routing: request('/api/v1/onrunning/stores', FAST_TIMEOUT),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search on products',
				description: `What the search box in the site's navigation shows for the words typed, on the US store (USD): its top 6 products, the site's total count of matching styles and up to 8 suggested searches, with the store, country, language, currency, query, total, count, suggestions and notes; one row per product (${ROW}). On has no search results page, so there is no paging, sort or filter: use Get Category for full listings. ${PRICES} US only. ${SLOW} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/onrunning/search', SLOW_TIMEOUT),
			},
		],
		default: 'search',
	},
];

export const onrunningFields: INodeProperties[] = [
	// -- Search Products --
	{
		displayName: 'Query',
		name: 'onrunningSearchQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'cloudsurfer',
		displayOptions: show(['search']),
		description: "Words typed into the site's search box, up to 112 characters",
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},

	// -- Get Category --
	{
		displayName: 'Path',
		name: 'onrunningCategoryPath',
		type: 'string',
		default: '',
		placeholder: 'shoes',
		displayOptions: show(['category']),
		description: "A listing's path as the site links it, such as shoes, trail-running or shoes/cloudmonster, empty for the whole shop",
		routing: { request: { body: { path: TEXT } } },
	},
	{
		displayName: 'URL',
		name: 'onrunningCategoryUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.on.com/en-us/shop/trail-running',
		displayOptions: show(['category']),
		description: 'Or a listing link on the US store, whose sort and page are kept unless you set your own',
		routing: { request: { body: { url: TEXT } } },
	},
	{
		displayName: 'Additional Options',
		name: 'onrunningCategoryOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['category']),
		options: [
			{
				displayName: 'Filters (JSON)',
				name: 'onrunningCategoryFilters',
				type: 'json',
				default: '{}',
				description:
					'The site\'s own filters from an earlier answer\'s facets, one value per facet ID exactly as returned, e.g. {"terrain": "all_terrain", "colorCodes": "black"}',
				routing: { request: { body: { filters: JSON_FILTERS } } },
			},
			{
				displayName: 'Page',
				name: 'onrunningCategoryPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 18 },
				description: 'Page, 1 to 18, where a deeper page takes longer',
				routing: { request: { body: { page: '={{ $value }}' } } },
			},
			{
				displayName: 'Sort',
				name: 'onrunningCategorySort',
				type: 'options',
				default: 'featured',
				options: SORTS,
				description: "Featured (the site's own order) by default, or one of the site's three other sorts",
				routing: { request: { body: { sort: '={{ $value }}' } } },
			},
		],
	},

	// -- Get Product --
	{
		displayName: 'Product Path',
		name: 'onrunningProductPath',
		type: 'string',
		default: '',
		placeholder: '/products/cloudmonster-3-hyper-ls-u-3ug1001/unisex/white-cherrywood-shoes-3UG10016459',
		displayOptions: show(['product']),
		description: "A product's path as the site links it (a row's product path), given instead of a product URL",
		routing: { request: { body: { path: TEXT } } },
	},
	{
		displayName: 'Product URL',
		name: 'onrunningProductUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.on.com/en-us/products/cloud-6-m-3mf1007/mens/black-black-shoes-3MF10071043',
		displayOptions: show(['product']),
		description: "Or a product link on an offered On store, whose locale picks the market",
		routing: { request: { body: { url: TEXT } } },
	},
	{
		displayName: 'Country',
		name: 'onrunningCountry',
		type: 'options',
		default: 'us',
		options: [
			{ name: 'Australia (AUD)', value: 'au' },
			{ name: 'Canada (CAD, French)', value: 'ca' },
			{ name: 'Germany (EUR, German)', value: 'de' },
			{ name: 'Japan (JPY, Japanese)', value: 'jp' },
			{ name: 'South Korea (KRW, Korean)', value: 'kr' },
			{ name: 'United Kingdom (GBP)', value: 'gb' },
			{ name: 'United States (USD)', value: 'us' },
		],
		displayOptions: show(['product']),
		description: "The On store, which answers in its own currency and language and must match a product URL's store",
		routing: { request: { body: { country: '={{ $value === "us" ? undefined : $value }}' } } },
	},

	// -- Get Stores --
	{
		displayName: 'Additional Options',
		name: 'onrunningStoresOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['stores']),
		options: [
			{
				displayName: 'City',
				name: 'onrunningStoresCity',
				type: 'string',
				default: '',
				placeholder: 'New York',
				description: "A city, matched in the page's city groups and addresses",
				routing: { request: { body: { city: TEXT } } },
			},
			{
				displayName: 'Query',
				name: 'onrunningStoresQuery',
				type: 'string',
				default: '',
				description: 'Words matched in store names, cities and addresses',
				routing: { request: { body: { query: TEXT } } },
			},
			{
				displayName: 'Region',
				name: 'onrunningStoresRegion',
				type: 'string',
				default: '',
				placeholder: 'North America',
				description: 'One of the regions of an earlier answer: Asia, Europe, North America, Oceania or South America',
				routing: { request: { body: { region: TEXT } } },
			},
		],
	},
];
