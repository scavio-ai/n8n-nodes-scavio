import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['harleydavidson'], operation, ...extra },
});

// Harley-Davidson's online store (harley-davidson.com). 3 operations, 1 credit each on every market. credits_used is the
// truth. Every operation usually answers in 1 to 6 s and carries a 120s timeout. Country (us, ca, de) is on every
// operation and sent only when it is not us; Language shows for Canada only and is sent only when French. Sorts:
// relevance, price_asc, price_desc, top_rated. Get Category needs exactly one of Category Code or Category URL; Get
// Product needs Product ID or Product URL. Filters are a JSON object {facets[].id: value or [values]}, at most 6
// facets. The backend checks these (refused inputs: 400, not charged).
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 120000, body: {} },
});

const SITE =
	"Harley-Davidson's online store (harley-davidson.com: parts, accessories, riding gear and clothing).";
const CREDITS = 'Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit.';
const MARKETS =
	"United States (USD), Canada (CAD, English or French) or Germany (EUR, German), chosen with Country; each is that storefront's own products, prices and text.";
const PRICES =
	"Prices are as shown by Harley-Davidson in the storefront's currency, with the higher price it shows next to a sale price and the site's own texts as written; Scavio computes no saving.";
const PRICE = 'price, price text, list price and its text';
const ROW = `product ID, name, URL, ${PRICE}, rating, review count, badges, product type, category, category code and the other colors with their product IDs`;
const GRID =
	"the store, country, language, currency, URL, sort, the filters sent, page, page size, total (the site's own count), has more, count, the facets (the site's own filters, each option with its value, count and selected flag; send a facet's ID and option values back in Filters exactly as given), up to 60 category codes with counts and notes";
const LISTS =
	'A row shows one price and no stock, and larger sizes can cost more: use Get Product for each variant. Motorcycles are not in the lists; factory service parts are, without a URL, and Get Product reads them by product ID.';
const TIME = 'Usually 1 to 6 seconds; allow up to 120 seconds.';

const TEXT = '={{ String($value).trim() || undefined }}';
const JSON_OBJECT =
	'={{ (() => { const f = typeof $value === "string" ? JSON.parse($value || "{}") : $value; return f && Object.keys(f).length ? f : undefined; })() }}';

const listOptions = (prefix: string): INodeProperties['options'] => [
	{
		displayName: 'Filters (JSON)',
		name: `${prefix}Filters`,
		type: 'json',
		default: '{}',
		description:
			'The site\'s own filters from an earlier answer\'s facets on the same storefront, a facet ID to one option value or an array of them exactly as returned and at most 6, e.g. {"priceRange": "$50 - $100"}. One the storefront does not use gives a charged empty list.',
		routing: { request: { body: { filters: JSON_OBJECT } } },
	},
	{
		displayName: 'Page',
		name: `${prefix}Page`,
		type: 'number',
		default: 1,
		typeOptions: { minValue: 1, maxValue: 200 },
		description: 'Page, 1 to 200, of 48 items each',
		routing: { request: { body: { page: '={{ $value }}' } } },
	},
	{
		displayName: 'Sort',
		name: `${prefix}Sort`,
		type: 'options',
		default: 'relevance',
		options: [
			{ name: 'Price: High to Low', value: 'price_desc' },
			{ name: 'Price: Low to High', value: 'price_asc' },
			{ name: 'Relevance', value: 'relevance' },
			{ name: 'Top Rated', value: 'top_rated' },
		],
		description: 'Top Rated sorts by average rating alone, whatever the number of reviews',
		routing: { request: { body: { sort: '={{ $value === "relevance" ? undefined : $value }}' } } },
	},
];

export const harleydavidsonOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['harleydavidson'] } },
		options: [
			{
				name: 'Get Category',
				value: 'category',
				action: 'Get a harley davidson category',
				description: `One category by code (such as mens-motorcycle-gloves or passenger-seats) or link, 48 items a page: ${GRID}, with the category and the items (${ROW}). ${LISTS} ${MARKETS} ${PRICES} A category without products on the storefront is a charged 404. ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/harleydavidson/category'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a harley davidson product',
				description: `One product by ID or link as its page gives it: the store, country, language, currency, requested, product ID, name, URL, ${PRICE}, rating, review count, badges, product type, promotion, out-of-stock, sold-in-store-only and inactive flags, not-available message, VIN-required flag, shipping and dealer pickup estimates as written, materials, specs, breadcrumbs (name, code, URL), variants and notes. Each variant carries its SKU, product ID, size, waist, inseam, fit, color, finish, its own ${PRICE} (larger sizes can cost more), online units (the site's own available quantity), low-stock figure, order limit, add-to-cart, backorder and preorder flags, next ship text, delivery methods and badges. Online units are null for a variant offered for dealer pickup only, and add to cart can be false while units are shown. Dealers, dealer stock, review text, which motorcycles a part fits and images are not included. ${MARKETS} ${PRICES} A product the storefront does not have is a charged 404. ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/harleydavidson/product'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search harley davidson products',
				description: `The results of the site's search box for the words typed or a part number, 48 items a page: ${GRID}, with the query, corrected query, did-you-mean words and the items (${ROW}). The corrected query is set when the site searched for another spelling. ${LISTS} ${MARKETS} ${PRICES} ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/harleydavidson/search'),
			},
		],
		default: 'search',
	},
];

const ALL = ['search', 'category', 'product'];

export const harleydavidsonFields: INodeProperties[] = [
	// -- Market: every operation --
	{
		displayName: 'Country',
		name: 'harleydavidsonCountry',
		type: 'options',
		default: 'us',
		options: [
			{ name: 'Canada (CAD)', value: 'ca' },
			{ name: 'Germany (EUR)', value: 'de' },
			{ name: 'United States (USD)', value: 'us' },
		],
		displayOptions: show(ALL),
		description: "The Harley-Davidson storefront, which answers in its own currency and must match a link's storefront",
		routing: { request: { body: { country: '={{ $value === "us" ? undefined : $value }}' } } },
	},
	{
		displayName: 'Language',
		name: 'harleydavidsonLanguage',
		type: 'options',
		default: 'en',
		options: [
			{ name: 'English', value: 'en' },
			{ name: 'French', value: 'fr' },
		],
		displayOptions: show(ALL, { harleydavidsonCountry: ['ca'] }),
		description: "English or French on the Canadian storefront, which must match a link's language",
		routing: { request: { body: { language: '={{ $value === "en" ? undefined : $value }}' } } },
	},

	// -- Search Products --
	{
		displayName: 'Query',
		name: 'harleydavidsonSearchQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'leather jacket',
		displayOptions: show(['search']),
		description: "Words typed into the site's search box, or a part number, up to 100 characters",
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'harleydavidsonSearchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['search']),
		options: listOptions('harleydavidsonSearch'),
	},

	// -- Get Category --
	{
		displayName: 'Category Code',
		name: 'harleydavidsonCategoryCode',
		type: 'string',
		default: '',
		placeholder: 'mens-motorcycle-gloves',
		displayOptions: show(['category']),
		description:
			'A category code as a search or the breadcrumbs of a product list it, the same in every language, given instead of a category URL',
		routing: { request: { body: { category: TEXT } } },
	},
	{
		displayName: 'Category URL',
		name: 'harleydavidsonCategoryUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.harley-davidson.com/us/en/shop/c/...',
		displayOptions: show(['category']),
		description: 'Or a category link on a US, Canadian or German storefront, which picks the market',
		routing: { request: { body: { url: TEXT } } },
	},
	{
		displayName: 'Additional Options',
		name: 'harleydavidsonCategoryOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['category']),
		options: listOptions('harleydavidsonCategory'),
	},

	// -- Get Product --
	{
		displayName: 'Product ID',
		name: 'harleydavidsonProductId',
		type: 'string',
		default: '',
		placeholder: '97682-25VM',
		displayOptions: show(['product']),
		description:
			'A product ID as a search row or the end of a product link gives it, or the SKU of a variant, given instead of a product URL',
		routing: { request: { body: { product_id: TEXT } } },
	},
	{
		displayName: 'Product URL',
		name: 'harleydavidsonProductUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.harley-davidson.com/us/en/shop/.../p/97682-25VM',
		displayOptions: show(['product']),
		description: 'Or a product link on a US, Canadian or German storefront, which picks the market',
		routing: { request: { body: { url: TEXT } } },
	},
];
