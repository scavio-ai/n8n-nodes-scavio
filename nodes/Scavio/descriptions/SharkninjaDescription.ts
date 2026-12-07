import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['sharkninja'], operation, ...extra },
});

// SharkNinja (sharkninja.com and its country stores, where Shark and Ninja are sold on one site). 6 operations, 1
// credit each on every market. credits_used is the truth. Get Reviews usually takes 20 to 60 s, up to about 180 s, so
// it carries a 180s timeout; pages usually answer in 2 to 15 s and Get Variant and Get Search Suggestions in 1 to 8 s,
// so those carry 60s. Country (us, ca, gb, de, fr, pl, mx) is offered on Search Products, Get Category, Get Product,
// Get Variant and Get Search Suggestions and sent only when it is not us; Language (en or fr) shows for Canada only
// and is sent only when it is fr. Get Reviews is US only. Sorts per store: best_match, price_asc and price_desc
// everywhere, top_sellers on ca, pl and mx, highest_rated on ca and pl, most_popular on mx. Get Category needs exactly
// one of Category Path or Category URL; Get Product and Get Reviews need Product ID or Product URL. Filters are a JSON
// object {facets[].id: value or [values]}, at most 6 facets with Brand counted as one, exactly as an answer returns
// them. The backend checks these (refused inputs: 400, not charged).
const request = (url: string, timeout: number) => ({
	request: { method: 'POST' as const, url, timeout, body: {} },
});
const SLOW_TIMEOUT = 180000;
const FAST_TIMEOUT = 60000;

const SITE = 'SharkNinja (sharkninja.com and its country stores, where Shark and Ninja are sold on one site).';
const CREDITS = 'Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit.';
const MARKETS =
	'United States (USD), Canada (CAD, English or French), United Kingdom (GBP), Germany (EUR, German), France (EUR, French), Poland (PLN, Polish) or Mexico (MXN, Spanish), chosen with Country (and Language for Canada); each store answers in its own currency and language.';
const PRICES =
	"Prices are as shown by SharkNinja in the store's currency (the price it sells at today and the struck price it shows next to it, with the site's own badges and promotion texts as written); Scavio computes no saving. Items sold to signed-in members only carry no price.";
const ROW =
	'product ID, name, brand, category, model, URL, price, highest price, struck price, badges, promotions, features, availability, members-only flag and its colors (value, name, variant ID, selectable flag)';
const GRID =
	"16 items a page: the store, country, language, currency, sort and the sort the site reports it used, page, page size, total (the site's own count), has more, count, the brand, filters and price range sent, the facets (the site's own filters such as brand, category, product type, price band, color, collection and features, each with options carrying value, label, selected flag and, for the price band, the lowest and highest price; SharkNinja shows no count per option; send a facet's ID and option values back in Filters exactly as given), the sorts and notes";
const PAGE_TIME = 'Usually 2 to 15 seconds.';
const CALL_TIME = 'Usually 1 to 8 seconds.';
const REVIEWS_SLOW =
	'Slow: usually 20 to 60 seconds, up to about 180 seconds with a retry, so allow up to 180 seconds; when the site does not answer, the call fails without a charge, and a later try usually works.';
const NO_UNITS = 'SharkNinja shows no unit counts and no UPCs.';

const TEXT = '={{ String($value).trim() || undefined }}';
const JSON_FILTERS =
	'={{ (() => { const f = typeof $value === "string" ? JSON.parse($value || "{}") : $value; return f && Object.keys(f).length ? f : undefined; })() }}';

const MARKET_OPS = ['search', 'category', 'product', 'variant', 'suggestions'];

const gridOptions = (prefix: string): INodeProperties['options'] => [
	{
		displayName: 'Brand',
		name: `${prefix}Brand`,
		type: 'options',
		default: 'any',
		options: [
			{ name: 'Any', value: 'any' },
			{ name: 'Ninja', value: 'ninja' },
			{ name: 'Shark', value: 'shark' },
		],
		description: "The site's own brand filter, which counts as one of the 6 filters",
		routing: { request: { body: { brand: '={{ $value === "any" ? undefined : $value }}' } } },
	},
	{
		displayName: 'Filters (JSON)',
		name: `${prefix}Filters`,
		type: 'json',
		default: '{}',
		description:
			'The site\'s own filters from an earlier answer\'s facets, a facet ID to one option value or an array of them exactly as returned and at most 6 with Brand included, e.g. {"classificationSubSubCategory": "Air Fryers"}',
		routing: { request: { body: { filters: JSON_FILTERS } } },
	},
	{
		displayName: 'Max Price',
		name: `${prefix}MaxPrice`,
		type: 'number',
		default: 0,
		typeOptions: { minValue: 0, maxValue: 1000000 },
		description: "Highest price in the store's currency, 0 for none",
		routing: { request: { body: { max_price: '={{ $value > 0 ? $value : undefined }}' } } },
	},
	{
		displayName: 'Min Price',
		name: `${prefix}MinPrice`,
		type: 'number',
		default: 0,
		typeOptions: { minValue: 0, maxValue: 1000000 },
		description: "Lowest price in the store's currency (the price band options carry their own lowest and highest price)",
		routing: { request: { body: { min_price: '={{ $value > 0 ? $value : undefined }}' } } },
	},
	{
		displayName: 'Page',
		name: `${prefix}Page`,
		type: 'number',
		default: 1,
		typeOptions: { minValue: 1, maxValue: 60 },
		description: 'Page, 1 to 60, of 16 items each',
		routing: { request: { body: { page: '={{ $value }}' } } },
	},
	{
		displayName: 'Sort',
		name: `${prefix}Sort`,
		type: 'options',
		default: 'default',
		options: [
			{ name: 'Best Matches', value: 'best_match' },
			{ name: 'Highest Rated (Canada and Poland Only)', value: 'highest_rated' },
			{ name: 'Most Popular (Mexico Only)', value: 'most_popular' },
			{ name: 'Price: High to Low', value: 'price_desc' },
			{ name: 'Price: Low to High', value: 'price_asc' },
			{ name: "Site's Default Order", value: 'default' },
			{ name: 'Top Sellers (Canada, Poland and Mexico Only)', value: 'top_sellers' },
		],
		description: "The site's own default order unless another sort the chosen store offers is picked",
		routing: { request: { body: { sort: '={{ $value === "default" ? undefined : $value }}' } } },
	},
];

export const sharkninjaOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['sharkninja'] } },
		options: [
			{
				name: 'Get Category',
				value: 'category',
				action: 'Get a sharkninja category',
				description: `One category page by path (such as /kitchen/small-kitchen-appliances or /vacuums-air-care/vacuum-cleaners, as breadcrumbs link it; a /fr prefix is the Canadian store in French) or link, ${GRID}, with the path and URL; one row per item (${ROW}). A grid shows no stock: use Get Variant. ${MARKETS} ${PRICES} A path the store does not have is a charged 404. ${PAGE_TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/sharkninja/category', FAST_TIMEOUT),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a sharkninja product',
				description: `One product by model number or link as its page gives it: the store, country, language, currency, requested, product ID, master ID, name, model, brand, URL, price, highest price, struck price, badges, price range (lowest and highest across its variants), variants (SKU, name, color, price, currency, URL, image), variant count, breadcrumbs (name, URL), what is in the box, rating (average and count), the 8 reviews the page lists (review ID, rating, title, text, created and published dates, incentivized flag, photo count; on the European and Mexican stores these can be in English, as the site shows them), review count, images and notes. No stock here, since the page's own product data can lag: use Get Variant with a variant SKU for availability. Reviewer names are never returned. ${NO_UNITS} ${MARKETS} ${PRICES} A product the store does not offer is a charged 404. ${PAGE_TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/sharkninja/product', FAST_TIMEOUT),
			},
			{
				name: 'Get Reviews',
				value: 'reviews',
				action: 'Get sharkninja product reviews',
				description: `The reviews of a product by model number or link as its page loads them, with the site's own totals: the store, country, language, currency, requested, review product ID, total ratings, listed reviews, average rating, rating distribution, recommended and not-recommended counts, secondary rating averages, question and answer counts, count, the first 8 reviews in the site's order (review ID, rating, highest rating, title, text, submitted at, recommended, the item it was written for, language, helpful and unhelpful votes, the site's verified-buyer, incentivized and syndicated flags, secondary ratings, photo count, SharkNinja's own reply), the site's photo review total, the photo reviews it loads (up to 50) and notes. Later pages of reviews are not available. Reviewer names, nicknames, IDs and locations are never returned. US only. ${REVIEWS_SLOW} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/sharkninja/reviews', SLOW_TIMEOUT),
			},
			{
				name: 'Get Search Suggestions',
				value: 'suggestions',
				action: 'Get sharkninja search suggestions',
				description: `What the search box suggests for the words typed so far: the store, country, language, currency, query, count, product, category and term counts, its top products (product ID, name, URL, price, struck price and the price texts it shows), categories (name, URL), popular searches and notes. Send a product ID to Get Product or a category URL to Get Category. ${MARKETS} ${CALL_TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/sharkninja/suggestions', FAST_TIMEOUT),
			},
			{
				name: 'Get Variant',
				value: 'variant',
				action: 'Get a sharkninja variant',
				description: `One variant (a color) of a product by its model number, as its page shows it when that color is picked: the store, country, language, currency, requested, variant ID, product type, master ID, name, brand, URL, price, highest price, struck price, members-only flag, the site's own available flag and messages (such as Out of Stock), the back-in-stock date exactly as shown, limited-stock, ready-to-order, online, discontinued, coming-soon and subscription flags, the lowest and highest order quantity, promotions, colors (value, name, selected and selectable flags, variant ID, hex), options, what is in the box, warranty, details (label, value), images and notes. ${NO_UNITS} Store stock is not available. ${MARKETS} ${PRICES} A variant the store does not offer is a charged 404. ${CALL_TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/sharkninja/variant', FAST_TIMEOUT),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search sharkninja products',
				description: `The results of the site's search box for the words typed, ${GRID}, with the query and, when the site answers with one of its category pages, the landing URL; one row per item (${ROW}). Page 2 and later carry items, total and sorts; the facets come with page 1. The site's own no-results answer is a charged empty list. A grid shows no stock: use Get Variant. ${MARKETS} ${PRICES} ${PAGE_TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/sharkninja/search', FAST_TIMEOUT),
			},
		],
		default: 'search',
	},
];

export const sharkninjaFields: INodeProperties[] = [
	// -- Market: Search Products, Get Category, Get Product, Get Variant, Get Search Suggestions --
	{
		displayName: 'Country',
		name: 'sharkninjaCountry',
		type: 'options',
		default: 'us',
		options: [
			{ name: 'Canada (CAD)', value: 'ca' },
			{ name: 'France (EUR)', value: 'fr' },
			{ name: 'Germany (EUR)', value: 'de' },
			{ name: 'Mexico (MXN)', value: 'mx' },
			{ name: 'Poland (PLN)', value: 'pl' },
			{ name: 'United Kingdom (GBP)', value: 'gb' },
			{ name: 'United States (USD)', value: 'us' },
		],
		displayOptions: show(MARKET_OPS),
		description: "The SharkNinja store, which answers in its own currency and language and must match a link's store",
		routing: { request: { body: { country: '={{ $value === "us" ? undefined : $value }}' } } },
	},
	{
		displayName: 'Language',
		name: 'sharkninjaLanguage',
		type: 'options',
		default: 'en',
		options: [
			{ name: 'English', value: 'en' },
			{ name: 'French', value: 'fr' },
		],
		displayOptions: show(MARKET_OPS, { sharkninjaCountry: ['ca'] }),
		description: 'The language of the Canadian store, the only store with two',
		routing: { request: { body: { language: '={{ $value === "en" ? undefined : $value }}' } } },
	},

	// -- Search Products --
	{
		displayName: 'Query',
		name: 'sharkninjaSearchQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'air fryer',
		displayOptions: show(['search']),
		description: "Words typed into the site's search box, up to 100 characters",
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'sharkninjaSearchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['search']),
		options: gridOptions('sharkninjaSearch'),
	},

	// -- Get Category --
	{
		displayName: 'Category Path',
		name: 'sharkninjaCategoryPath',
		type: 'string',
		default: '',
		placeholder: '/kitchen/small-kitchen-appliances',
		displayOptions: show(['category']),
		description: 'A category path as breadcrumbs and the site menu link it, given instead of a category URL',
		routing: { request: { body: { path: TEXT } } },
	},
	{
		displayName: 'Category URL',
		name: 'sharkninjaCategoryUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.sharkninja.com/vacuums-air-care/vacuum-cleaners',
		displayOptions: show(['category']),
		description: 'Or a category link on a SharkNinja store, whose store and language pick the market',
		routing: { request: { body: { url: TEXT } } },
	},
	{
		displayName: 'Additional Options',
		name: 'sharkninjaCategoryOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['category']),
		options: gridOptions('sharkninjaCategory'),
	},

	// -- Get Product --
	{
		displayName: 'Product ID',
		name: 'sharkninjaProductId',
		type: 'string',
		default: '',
		placeholder: 'AF181',
		displayOptions: show(['product']),
		description: 'A model number as a search row or a product link gives it, given instead of a product URL',
		routing: { request: { body: { pid: TEXT } } },
	},
	{
		displayName: 'Product URL',
		name: 'sharkninjaProductUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.sharkninja.com/ninja-air-fryer-pro-xl-6-in-1/AF181.html',
		displayOptions: show(['product']),
		description: 'Or a product link on a SharkNinja store, whose store and language pick the market',
		routing: { request: { body: { url: TEXT } } },
	},

	// -- Get Variant --
	{
		displayName: 'Variant ID',
		name: 'sharkninjaVariantId',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'AF181SD',
		displayOptions: show(['variant']),
		description: 'A variant model number, the SKU of a Get Product variant or the variant ID of a search row color',
		routing: { request: { body: { variant_id: '={{ String($value).trim() }}' } } },
	},

	// -- Get Search Suggestions --
	{
		displayName: 'Query',
		name: 'sharkninjaSuggestionsQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'blend',
		displayOptions: show(['suggestions']),
		description: 'Words typed into the search box so far, up to 100 characters',
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},

	// -- Get Reviews --
	{
		displayName: 'Product ID',
		name: 'sharkninjaReviewsId',
		type: 'string',
		default: '',
		placeholder: 'BC151WH',
		displayOptions: show(['reviews']),
		description: 'A model number as a search row or Get Product gives it, given instead of a product URL',
		routing: { request: { body: { pid: TEXT } } },
	},
	{
		displayName: 'Product URL',
		name: 'sharkninjaReviewsUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.sharkninja.com/ninja-blast-portable-blender-white/BC151WH.html',
		displayOptions: show(['reviews']),
		description: 'Or a product link on the US store',
		routing: { request: { body: { url: TEXT } } },
	},
];
