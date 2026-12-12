import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['lenovo'], operation, ...extra },
});

// Lenovo's own shops (lenovo.com and its country shops: laptops, desktops, workstations, tablets, displays, accessories)
// plus Lenovo's US outlet (Shop: Outlet). 34 countries / 40 country-languages, each in its own language and currency;
// Canada (English / French), Switzerland (German / French / English), Belgium (French / Dutch), Thailand (Thai / English)
// and Hong Kong (Chinese / English) have a Language field. China is a separate site, not offered. 3 operations, 1 credit
// each; credits_used is the truth. Search and suggestions usually 2 to 6 s, product 5 to 12 s; allow 60 s (the backend's
// own text), so the request timeout is 60 s. Country is sent only when it is not the United States, Language only when it
// is not the shop's first language, Shop only when it is the outlet (United States only). Filters are a JSON object
// {facet id: value or [values]} from an earlier answer of the same shop (ids differ by shop), at most 8 facets and 10
// values a facet. Get Product takes a Product ID or a Product URL, never both (a link's shop must agree with Country).
// Suggestions come from the main shop only. The backend checks these (refused inputs: 400, not charged). A product the
// shop does not have is a charged 404; some configurable models answer by link only (by ID a charged 404).
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 60000, body: {} },
});

const SITE = "Lenovo's own shop (lenovo.com and its country shops). Scavio is not affiliated with Lenovo.";
const CREDITS = 'Costs 1 credit. Failed calls and refused inputs are not charged; a not-found is charged.';
const MARKETS =
	'Shops: United States (default, USD), Canada (CAD, English or French), United Kingdom (GBP), Ireland, Germany, Austria, France, Italy, Spain, Portugal, Netherlands, Finland (EUR), Belgium (EUR, French or Dutch), Switzerland (CHF, German, French or English), Denmark (DKK), Sweden (SEK), Norway (NOK), Australia (AUD), New Zealand (NZD), India (INR), Singapore (SGD), Malaysia (MYR), Philippines (PHP), Thailand (THB, Thai or English), Hong Kong (HKD, Chinese or English), Taiwan (TWD), Japan (JPY), South Korea (KRW), Brazil (BRL), Mexico (MXN), Argentina (ARS), Chile (CLP), Colombia (COP) or Peru (PEN), each in its own language and currency. China is a separate site and is not offered.';
const PRICES =
	"Prices are as shown by Lenovo in the shop's currency: the price it shows now and the list price it shows next to it, Lenovo's own savings, savings percent and instant savings, and where it names an eCoupon, the coupon code, coupon savings and price without the coupon as it shows them (the price already includes it). Savings are never computed; member, education and other sign-in prices are never returned.";
const STOCK =
	"The status is the one Lenovo shows (an item marked Available whose stock code is not 1 shows as Temporarily Unavailable, as on the site), available is true when it shows Available, and the inventory status is the site's own stock code; the delivery text is Lenovo's own, as shown without a ZIP code. There are no unit counts.";
const TYPES =
	'The type is model (a ready-made model), build_your_own (a configurable model at its starting configuration), accessory, third_party, subscription, bundle, series, service or machine_type. The rating is the average and the number of reviews as Lenovo shows them.';
const TIME = 'Usually 2 to 6 seconds; allow up to 60 seconds.';
const PRODUCT_TIME = 'Usually 5 to 12 seconds; allow up to 60 seconds.';
const ITEM =
	'ID, type, type code, name, URL, image, price, list price, savings, savings percent, instant savings, coupon code, price without coupon, coupon savings, order limit text, status, marketing status, available, inventory status, delivery text, ready to ship, pre-order, outlet, condition, rating, key specs, flags, special offers, series ID, category path, models count';

const TEXT = '={{ String($value).trim() || undefined }}';
const JSON_FILTERS =
	'={{ (() => { const f = typeof $value === "string" ? JSON.parse($value || "{}") : $value; return f && Object.keys(f).length ? f : undefined; })() }}';

const ALL_OPS = ['search', 'product', 'suggestions'];

const SORTS = [
	{ name: 'Best-Selling', value: 'best_selling' },
	{ name: 'Newest', value: 'newest' },
	{ name: 'Price: High to Low', value: 'price_desc' },
	{ name: 'Price: Low to High', value: 'price_asc' },
	{ name: 'Recommended', value: 'recommended' },
];

export const lenovoOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['lenovo'] } },
		options: [
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a lenovo product',
				description: `One Lenovo product by its code or link: the store, country, language, currency, shop, requested, and the product (${ITEM}, series name, serial number, breadcrumbs, the spec tables of its product page with what they describe, and the price, availability and condition the product page itself declares), and notes. Outlet items come with their serial number and condition. A series code (LEN...) answers the model Lenovo shows for that series. Some configurable models are not listed by Lenovo's search: by link they answer from their product page alone, by ID they are a charged not-found that asks for the link. ${MARKETS} ${PRICES} ${STOCK} ${TYPES} A product the shop does not have is a charged 404. ${PRODUCT_TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/lenovo/product'),
			},
			{
				name: 'Get Suggestions',
				value: 'suggestions',
				action: 'Get lenovo suggestions',
				description: `What Lenovo's search box suggests for the words typed so far: the store, country, language, currency, shop, query, count, the search words it completes, the products it suggests (ID, name, URL, image, the price text it shows, starting at when it is a starting price, rating) and notes. Main shop only (not the outlet). Send a product ID to Get Product. ${MARKETS} ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/lenovo/suggestions'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search lenovo products',
				description: `What Lenovo's shop finds for the words typed (laptops, desktops, workstations, tablets, displays, accessories and software), up to 60 rows a page: the store, country, language, currency, shop, query, sort, filters sent, filters the site did not apply, page, page size, the site's total, page count, count, has more, the items (${ITEM}), the facets with counts (ID, name, type, options with value, name and count: memory, screen size, processor, storage, price, brand, graphics, product type, availability and more), the five sorts and notes. Shop Outlet lists Lenovo's US outlet, one row per unit with its condition. Send an item's ID to Get Product. ${MARKETS} ${PRICES} ${STOCK} ${TYPES} ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/lenovo/search'),
			},
		],
		default: 'search',
	},
];

export const lenovoFields: INodeProperties[] = [
	{
		displayName: 'Country',
		name: 'lenovoCountry',
		type: 'options',
		default: 'us',
		options: [
			{ name: 'Argentina (ARS)', value: 'ar' },
			{ name: 'Australia (AUD)', value: 'au' },
			{ name: 'Austria (EUR)', value: 'at' },
			{ name: 'Belgium (EUR)', value: 'be' },
			{ name: 'Brazil (BRL)', value: 'br' },
			{ name: 'Canada (CAD)', value: 'ca' },
			{ name: 'Chile (CLP)', value: 'cl' },
			{ name: 'Colombia (COP)', value: 'co' },
			{ name: 'Denmark (DKK)', value: 'dk' },
			{ name: 'Finland (EUR)', value: 'fi' },
			{ name: 'France (EUR)', value: 'fr' },
			{ name: 'Germany (EUR)', value: 'de' },
			{ name: 'Hong Kong (HKD)', value: 'hk' },
			{ name: 'India (INR)', value: 'in' },
			{ name: 'Ireland (EUR)', value: 'ie' },
			{ name: 'Italy (EUR)', value: 'it' },
			{ name: 'Japan (JPY)', value: 'jp' },
			{ name: 'Malaysia (MYR)', value: 'my' },
			{ name: 'Mexico (MXN)', value: 'mx' },
			{ name: 'Netherlands (EUR)', value: 'nl' },
			{ name: 'New Zealand (NZD)', value: 'nz' },
			{ name: 'Norway (NOK)', value: 'no' },
			{ name: 'Peru (PEN)', value: 'pe' },
			{ name: 'Philippines (PHP)', value: 'ph' },
			{ name: 'Portugal (EUR)', value: 'pt' },
			{ name: 'Singapore (SGD)', value: 'sg' },
			{ name: 'South Korea (KRW)', value: 'kr' },
			{ name: 'Spain (EUR)', value: 'es' },
			{ name: 'Sweden (SEK)', value: 'se' },
			{ name: 'Switzerland (CHF)', value: 'ch' },
			{ name: 'Taiwan (TWD)', value: 'tw' },
			{ name: 'Thailand (THB)', value: 'th' },
			{ name: 'United Kingdom (GBP)', value: 'gb' },
			{ name: 'United States (USD)', value: 'us' },
		],
		displayOptions: show(ALL_OPS),
		description: "The Lenovo shop, in its own language and currency. With a product URL, the link's shop is used and must agree with it.",
		routing: { request: { body: { country: '={{ $value === "us" ? undefined : $value }}' } } },
	},
	{
		displayName: 'Language',
		name: 'lenovoLanguageCa',
		type: 'options',
		default: 'en',
		options: [
			{ name: 'English', value: 'en' },
			{ name: 'French', value: 'fr' },
		],
		displayOptions: show(ALL_OPS, { lenovoCountry: ['ca'] }),
		description: 'The Canadian shop in English (default) or French',
		routing: { request: { body: { language: '={{ $value === "en" ? undefined : $value }}' } } },
	},
	{
		displayName: 'Language',
		name: 'lenovoLanguageCh',
		type: 'options',
		default: 'de',
		options: [
			{ name: 'English', value: 'en' },
			{ name: 'French', value: 'fr' },
			{ name: 'German', value: 'de' },
		],
		displayOptions: show(ALL_OPS, { lenovoCountry: ['ch'] }),
		description: 'The Swiss shop in German (default), French or English',
		routing: { request: { body: { language: '={{ $value === "de" ? undefined : $value }}' } } },
	},
	{
		displayName: 'Language',
		name: 'lenovoLanguageBe',
		type: 'options',
		default: 'fr',
		options: [
			{ name: 'Dutch', value: 'nl' },
			{ name: 'French', value: 'fr' },
		],
		displayOptions: show(ALL_OPS, { lenovoCountry: ['be'] }),
		description: 'The Belgian shop in French (default) or Dutch',
		routing: { request: { body: { language: '={{ $value === "fr" ? undefined : $value }}' } } },
	},
	{
		displayName: 'Language',
		name: 'lenovoLanguageTh',
		type: 'options',
		default: 'th',
		options: [
			{ name: 'English', value: 'en' },
			{ name: 'Thai', value: 'th' },
		],
		displayOptions: show(ALL_OPS, { lenovoCountry: ['th'] }),
		description: 'The Thai shop in Thai (default) or English',
		routing: { request: { body: { language: '={{ $value === "th" ? undefined : $value }}' } } },
	},
	{
		displayName: 'Language',
		name: 'lenovoLanguageHk',
		type: 'options',
		default: 'zh',
		options: [
			{ name: 'Chinese', value: 'zh' },
			{ name: 'English', value: 'en' },
		],
		displayOptions: show(ALL_OPS, { lenovoCountry: ['hk'] }),
		description: 'The Hong Kong shop in Chinese (default) or English',
		routing: { request: { body: { language: '={{ $value === "zh" ? undefined : $value }}' } } },
	},
	{
		displayName: 'Shop',
		name: 'lenovoShop',
		type: 'options',
		default: 'main',
		options: [
			{ name: 'Main Shop', value: 'main' },
			{ name: 'Outlet (US)', value: 'outlet' },
		],
		displayOptions: show(['search', 'product'], { lenovoCountry: ['us'] }),
		description: "Lenovo's main shop (default) or its US outlet, where each row is one unit with its condition",
		routing: { request: { body: { shop: '={{ $value === "main" ? undefined : $value }}' } } },
	},

	// -- Search Products --
	{
		displayName: 'Query',
		name: 'lenovoSearchQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'thinkpad',
		displayOptions: show(['search']),
		description: "Words typed into Lenovo's search box or a product code, up to 100 characters. Lenovo's search also matches related words.",
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'lenovoSearchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['search']),
		options: [
			{
				displayName: 'Filters (JSON)',
				name: 'lenovoSearchFilters',
				type: 'json',
				default: '{}',
				description:
					'The site\'s own filters from an earlier answer\'s facets of the same shop (facet IDs differ by shop), one value or a list per facet (several values of one facet match any of them), e.g. {"lengs_US_Memory_facet_704": ["16 GB", "32 GB"]}. At most 8 facets and 10 values a facet. Values the site did not apply come back as unmatched.',
				routing: { request: { body: { filters: JSON_FILTERS } } },
			},
			{
				displayName: 'Page',
				name: 'lenovoSearchPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 100 },
				description: 'Page, 1 to 100',
				routing: { request: { body: { page: '={{ $value || undefined }}' } } },
			},
			{
				displayName: 'Page Size',
				name: 'lenovoSearchPageSize',
				type: 'number',
				default: 20,
				typeOptions: { minValue: 1, maxValue: 60 },
				description: "Rows per page, 1 to 60 (20 by default, as on Lenovo's own page)",
				routing: { request: { body: { page_size: '={{ $value || undefined }}' } } },
			},
			{
				displayName: 'Sort',
				name: 'lenovoSearchSort',
				type: 'options',
				default: 'recommended',
				options: SORTS,
				description: "Recommended (the site's own order) by default, price low to high or high to low, best-selling or newest",
				routing: { request: { body: { sort: '={{ $value === "recommended" ? undefined : $value }}' } } },
			},
		],
	},

	// -- Get Product --
	{
		displayName: 'Product ID',
		name: 'lenovoProductId',
		type: 'string',
		default: '',
		placeholder: '83KT001TUS',
		displayOptions: show(['product']),
		description:
			"Lenovo's product code from Search Products or Get Suggestions (a model, a configurable model, an accessory, an outlet item or a series code), given instead of a URL",
		routing: { request: { body: { id: TEXT } } },
	},
	{
		displayName: 'Product URL',
		name: 'lenovoProductUrl',
		type: 'string',
		default: '',
		placeholder:
			'https://www.lenovo.com/us/en/p/laptops/ideapad/ideapad-2-in-1-series/lenovo-ideapad-5-2-in-1-gen-10-14-inch-amd/83kt001tus',
		displayOptions: show(['product']),
		description: "Or a product link on a Lenovo shop; its shop is read from it. Some configurable models answer by link only.",
		routing: { request: { body: { url: TEXT } } },
	},

	// -- Get Suggestions --
	{
		displayName: 'Query',
		name: 'lenovoSuggestionsQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'thinkpad x1',
		displayOptions: show(['suggestions']),
		description: 'The words typed so far, 2 to 60 characters',
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
];
