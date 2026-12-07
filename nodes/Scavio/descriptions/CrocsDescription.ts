import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['crocs'], operation, ...extra },
});

// Crocs (crocs.com and its country storefronts). 3 operations, 1 credit each on every market. credits_used is the
// truth. Calls usually answer in 2 to 8 s (Australia and Singapore up to about 12 s), so every operation carries a 60s
// timeout. Country is offered on Search Products and Get Product (12 storefronts) and sent only when it is not the
// United States; Language shows for Canada only and is sent only when French. Get Category is US only. Get Category
// needs exactly one of Path or URL; Get Product needs one of Product ID or Product URL; Color must match a color in
// Product ID. Filters are a JSON object {facets[].id: value or [values]} with ids lifestyle, size, color, jibbitable
// and jibbitz, values exactly as an answer returns them, at most 20 values each. The backend checks these (refused
// inputs: 400, not charged).
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 60000, body: {} },
});

const SITE = 'Crocs (crocs.com and its country storefronts).';
const CREDITS = 'Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit.';
const PRICES =
	"Prices are as shown by Crocs in the storefront's currency (the site's own sale, regular and list prices and its own discount percentage); Scavio computes no saving.";
const LOCAL =
	'Each storefront answers in its own currency and language: facet and badge text are in the local language, while many product and color names on the European storefronts stay in English, as the site shows them.';
const ROW =
	"product ID, name, brand, URL, image, currency, sale price low and high, regular price, regular price low and high, the site's own discount percentage, rating percent, rating count, badges, promo text, primary category, color count, its colors (color ID, name, URL, image) and sizes";
const GRID = `24 items per page with the store, country, language, currency, URL, sort, page, page size, total and total pages (the site's own figures), has more, count, the filters sent, the price range sent, the facets (ID, name, options with value, label and count; send a facet's ID and an option's value back in Filters exactly as given), the facet-counts-exact flag, the price range of the matching items (information only), the sorts and notes; one row per item (${ROW}). The site lists at most 42 pages of a listing while the total counts every match; it marks its facet counts as approximate, so a filtered total can differ from an option's count, and a sorted, filtered page can list fewer items than its own total. Every color and size with exact online units: Get Product`;
const FAST = 'Usually answers in 2 to 8 seconds (Australia and Singapore up to about 12).';

const MARKET_OPS = ['search', 'product'];

const TEXT = '={{ String($value).trim() || undefined }}';
const JSON_FILTERS =
	'={{ (() => { const f = typeof $value === "string" ? JSON.parse($value || "{}") : $value; return f && Object.keys(f).length ? f : undefined; })() }}';

const SORTS = [
	{ name: 'Best Sellers', value: 'best_sellers' },
	{ name: 'Newest', value: 'newest' },
	{ name: 'Price: High to Low', value: 'price_desc' },
	{ name: 'Price: Low to High', value: 'price_asc' },
	{ name: 'Recommended', value: 'recommended' },
	{ name: 'Top Rated', value: 'top_rated' },
];

const sorted = (opts: INodeProperties[]): INodeProperties[] =>
	[...opts].sort((a, b) => a.displayName.localeCompare(b.displayName));

const gridOptions = (prefix: string, operation: string): INodeProperties => ({
	displayName: 'Additional Options',
	name: `${prefix}Options`,
	type: 'collection',
	placeholder: 'Add Option',
	default: {},
	displayOptions: show([operation]),
	options: sorted([
		{
			displayName: 'Filters (JSON)',
			name: `${prefix}Filters`,
			type: 'json',
			default: '{}',
			description:
				'The site\'s own filters from an earlier answer\'s facets: a facet\'s ID (lifestyle, size, color, jibbitable or jibbitz) to one value or a list, exactly as returned, e.g. {"lifestyle": "Platforms and Wedges", "color": ["black", "white"]}',
			routing: { request: { body: { filters: JSON_FILTERS } } },
		},
		{
			displayName: 'Max Price',
			name: `${prefix}MaxPrice`,
			type: 'number',
			default: 0,
			typeOptions: { minValue: 0, numberPrecision: 2 },
			description: "Highest price in the storefront's currency, where 0 sets no bound",
			routing: { request: { body: { price_max: '={{ $value || undefined }}' } } },
		},
		{
			displayName: 'Min Price',
			name: `${prefix}MinPrice`,
			type: 'number',
			default: 0,
			typeOptions: { minValue: 0, numberPrecision: 2 },
			description: "Lowest price in the storefront's currency, where 0 sets no bound",
			routing: { request: { body: { price_min: '={{ $value || undefined }}' } } },
		},
		{
			displayName: 'Page',
			name: `${prefix}Page`,
			type: 'number',
			default: 1,
			typeOptions: { minValue: 1, maxValue: 42 },
			description: 'Page, 1 to 42, as the site stops at 42 pages of 24 items',
			routing: { request: { body: { page: '={{ $value }}' } } },
		},
		{
			displayName: 'Sort',
			name: `${prefix}Sort`,
			type: 'options',
			default: 'recommended',
			options: SORTS,
			description: "Recommended (the site's own order) by default, or one of the site's five other sorts",
			routing: { request: { body: { sort: '={{ $value }}' } } },
		},
	]),
});

export const crocsOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['crocs'] } },
		options: [
			{
				name: 'Get Category',
				value: 'category',
				action: 'Get crocs category products',
				description: `The items of one category by path (such as women/footwear, footwear/clogs, sale or jibbitz-deal) or link on crocs.com, the US storefront (USD), with the page's title, category ID and breadcrumbs, sorted, filtered and price-bounded like Search Products, ${GRID}. ${PRICES} A path that is not one of the site's categories is a charged 404. US only. ${FAST} ${CREDITS}`,
				routing: request('/api/v1/crocs/category'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a crocs product',
				description: `One product by ID (a product, a color of it or one size) or link as its page gives it, every color and size: price, list price, top of the price span, on-sale flag, rating and rating count, badges, gender, silhouette, material group, primary category, Jibbitz flags, simple-product and one-size flags, back-in-stock alert flag, minimum order quantity, orderable flag, color, size and variant counts, every color (color ID, name, hex, orderable, size count, image), every size as the storefront labels it, images, and every color and size as a variant with its variant ID, UPC, price, list price, Crocs' own exact online units, orderable flag, back-in-stock alert flag and coming-soon date. Units are Crocs' own figures, never derived or totalled by Scavio; on the UK, German, French, Dutch, Finnish and crocs.eu storefronts the site gives the same figure for a variant on each of them. A Jibbitz charm (a simple product) carries no unit count, only the orderable flag. Review text is not available. ${PRICES} ${LOCAL} An unknown ID, color or size is a charged 404. ${FAST} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/crocs/product'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search crocs products',
				description: `Keyword search with the site's own order or one of its five sorts (price low to high and high to low, newest, best sellers, top rated), its own filters (style, size, color, holds Jibbitz charms, Jibbitz theme) with counts and a price range, ${GRID}. When the site answers a keyword with one of its category pages, that page's items are returned in its own order. ${PRICES} ${LOCAL} ${FAST} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/crocs/search'),
			},
		],
		default: 'search',
	},
];

export const crocsFields: INodeProperties[] = [
	{
		displayName: 'Country',
		name: 'crocsCountry',
		type: 'options',
		default: 'us',
		options: [
			{ name: 'Australia (AUD)', value: 'au' },
			{ name: 'Canada (CAD)', value: 'ca' },
			{ name: 'Europe, Crocs.eu (EUR, English)', value: 'eu' },
			{ name: 'Finland (EUR)', value: 'fi' },
			{ name: 'France (EUR)', value: 'fr' },
			{ name: 'Germany (EUR)', value: 'de' },
			{ name: 'Japan (JPY)', value: 'jp' },
			{ name: 'Netherlands (EUR)', value: 'nl' },
			{ name: 'Singapore (SGD)', value: 'sg' },
			{ name: 'South Korea (KRW)', value: 'kr' },
			{ name: 'United Kingdom (GBP)', value: 'gb' },
			{ name: 'United States (USD)', value: 'us' },
		],
		displayOptions: show(MARKET_OPS),
		description: "The Crocs storefront, which answers in its own currency and language",
		routing: { request: { body: { country: '={{ $value === "us" ? undefined : $value }}' } } },
	},
	{
		displayName: 'Language',
		name: 'crocsLanguage',
		type: 'options',
		default: 'en',
		options: [
			{ name: 'English', value: 'en' },
			{ name: 'French', value: 'fr' },
		],
		displayOptions: show(MARKET_OPS, { crocsCountry: ['ca'] }),
		description: 'English or French on the Canadian storefront',
		routing: { request: { body: { language: '={{ $value === "en" ? undefined : $value }}' } } },
	},

	// -- Search Products --
	{
		displayName: 'Query',
		name: 'crocsSearchQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'clog',
		displayOptions: show(['search']),
		description: 'Keywords to search for',
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
	gridOptions('crocsSearch', 'search'),

	// -- Get Category --
	{
		displayName: 'Path',
		name: 'crocsCategoryPath',
		type: 'string',
		default: '',
		placeholder: 'women/footwear',
		displayOptions: show(['category']),
		description: "A category's path as the site links it, such as women/footwear, footwear/clogs or sale, given instead of a URL",
		routing: { request: { body: { path: TEXT } } },
	},
	{
		displayName: 'URL',
		name: 'crocsCategoryUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.crocs.com/c/sale',
		displayOptions: show(['category']),
		description: 'Or a category link on crocs.com, whose sort, page, filters and price range are kept unless you set your own',
		routing: { request: { body: { url: TEXT } } },
	},
	gridOptions('crocsCategory', 'category'),

	// -- Get Product --
	{
		displayName: 'Product ID',
		name: 'crocsProductId',
		type: 'string',
		default: '',
		placeholder: '10001',
		displayOptions: show(['product']),
		description: "A product ID (a search row's product ID), a color of it such as 10001-001 or one size such as 10001-001-M4W6, given instead of a product URL",
		routing: { request: { body: { id: TEXT } } },
	},
	{
		displayName: 'Product URL',
		name: 'crocsProductUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.crocs.com/p/classic-clog/10001.html',
		displayOptions: show(['product']),
		description: 'Or a product link on a Crocs storefront, whose color is kept',
		routing: { request: { body: { url: TEXT } } },
	},
	{
		displayName: 'Additional Options',
		name: 'crocsProductOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['product']),
		options: [
			{
				displayName: 'Color ID',
				name: 'crocsProductCid',
				type: 'string',
				default: '',
				placeholder: '001',
				description: "One color's ID from the product's colors, so the variants list that color's sizes only",
				routing: { request: { body: { color: TEXT } } },
			},
		],
	},
];
