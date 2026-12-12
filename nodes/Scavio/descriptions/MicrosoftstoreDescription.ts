import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['microsoftstore'], operation, ...extra },
});

// Microsoft Store (microsoft.com), hardware only: Surface, Xbox consoles, controllers and accessories. 13 storefronts by
// country (Canada in English or French), each in its own language and currency. 3 operations, 1 credit each.
// credits_used is the truth. Usually 2 to 10 s; allow 60 s (the backend's own text), so the request timeout is 60 s.
// Country is sent only when it is not the United States, Language only for Canada in French. Get Product takes a Product
// ID or a URL (a link's storefront must agree with Country). Filters are a JSON object {facets[].id: value}, one value per
// facet. The backend checks these (refused inputs: 400, not charged). A product the site does not have, or an app, game or
// subscription (not hardware), is a charged 404.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 60000, body: {} },
});

const SITE = 'Microsoft Store (microsoft.com), hardware only.';
const CREDITS = 'Costs 1 credit. Failed calls and refused inputs are not charged; a not-found is charged.';
const MARKETS =
	'Storefronts: United States (default, USD), Canada (CAD, English or French), United Kingdom (GBP), Ireland, Germany, France, Italy, Spain, Netherlands (EUR), Australia (AUD), New Zealand (NZD) or Japan (JPY), each in its own language and currency.';
const PRICES =
	"Prices are as shown by the Microsoft Store in the storefront's currency: the price it asks now and the original price it shows struck through next to it (empty when it shows only one), with the site's own price text and tax wording where it shows one (e.g. incl. VAT); a starting-from flag marks a price shown as From. The badge is the site's own savings text; savings are never computed.";
const TIME = 'Usually 2 to 10 seconds; allow up to 60 seconds.';

const TEXT = '={{ String($value).trim() || undefined }}';
const JSON_FILTERS =
	'={{ (() => { const f = typeof $value === "string" ? JSON.parse($value || "{}") : $value; return f && Object.keys(f).length ? f : undefined; })() }}';

const ALL_OPS = ['search', 'product', 'suggestions'];

const SORTS = [
	{ name: 'Newest', value: 'newest' },
	{ name: 'Price: High to Low', value: 'price_desc' },
	{ name: 'Price: Low to High', value: 'price_asc' },
	{ name: 'Relevance', value: 'relevance' },
];

export const microsoftstoreOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['microsoftstore'] } },
		options: [
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a microsoftstore product',
				description: `One hardware product by ID or link (a Surface, an Xbox console, a controller, an accessory): the store, country, language, currency, requested, ID, name, page kind, category, URL, brand, image, badge, the choices (ID, name, values) and every version the site sells (SKU ID, name, its choice per option, price, original price, price text, original price text, starting-from flag, badge, in-stock flag, the site's availability text, pre-order flag, release date, pre-order text, the site's stock code, image), the version count, in-stock flag, price range and notes. For controllers and accessories in-stock means the site offers the version for sale now. Apps, games and subscriptions are not hardware and come back as a charged 404. No reviews exist on these pages. ${MARKETS} ${PRICES} A product the site does not have is a charged 404. ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/microsoftstore/product'),
			},
			{
				name: 'Get Suggestions',
				value: 'suggestions',
				action: 'Get microsoftstore suggestions',
				description: `What the store's search box suggests for the words typed so far: the store, country, language, currency, query, count, up to 5 products (ID, name, URL, product type, image) and up to 5 search terms, and notes. Product type Devices is hardware (send its ID to Get Product); other types are apps, games or subscriptions. ${MARKETS} ${TIME} ${CREDITS}`,
				routing: request('/api/v1/microsoftstore/suggestions'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search microsoftstore products',
				description: `What the store finds in its Hardware and Accessories department for the words typed (Surface, Xbox consoles, controllers, accessories, Certified Refurbished devices and replacement parts), about 90 items a page: the store, country, language, currency, query, sort, filters sent, filters the site did not apply, page, the site's total, count, has more, the items (ID, SKU ID, name, URL, image, price, original price, price text, original price text, starting-from flag, in-stock and pre-order flags, savings badge), the facets with counts (ID, name, options with value, name, count and sub-categories), the four sorts, related searches and notes. The site's pages can repeat a few items of the page before: keep the first of each ID. Send an item's ID to Get Product. ${MARKETS} ${PRICES} ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/microsoftstore/search'),
			},
		],
		default: 'search',
	},
];

export const microsoftstoreFields: INodeProperties[] = [
	{
		displayName: 'Country',
		name: 'msstoreCountry',
		type: 'options',
		default: 'us',
		options: [
			{ name: 'Australia (AUD)', value: 'au' },
			{ name: 'Canada (CAD)', value: 'ca' },
			{ name: 'France (EUR)', value: 'fr' },
			{ name: 'Germany (EUR)', value: 'de' },
			{ name: 'Ireland (EUR)', value: 'ie' },
			{ name: 'Italy (EUR)', value: 'it' },
			{ name: 'Japan (JPY)', value: 'jp' },
			{ name: 'Netherlands (EUR)', value: 'nl' },
			{ name: 'New Zealand (NZD)', value: 'nz' },
			{ name: 'Spain (EUR)', value: 'es' },
			{ name: 'United Kingdom (GBP)', value: 'gb' },
			{ name: 'United States (USD)', value: 'us' },
		],
		displayOptions: show(ALL_OPS),
		description: "The storefront, in its own language and currency. With a product URL, the link's storefront is used and must agree with it.",
		routing: { request: { body: { country: '={{ $value === "us" ? undefined : $value }}' } } },
	},
	{
		displayName: 'Language',
		name: 'msstoreLanguage',
		type: 'options',
		default: 'en',
		options: [
			{ name: 'English', value: 'en' },
			{ name: 'French', value: 'fr' },
		],
		displayOptions: show(ALL_OPS, { msstoreCountry: ['ca'] }),
		description: 'The Canadian storefront in English (default) or French',
		routing: { request: { body: { language: '={{ $value === "en" ? undefined : $value }}' } } },
	},

	// -- Search Products --
	{
		displayName: 'Query',
		name: 'msstoreSearchQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'xbox controller',
		displayOptions: show(['search']),
		description: "Words typed into the store's search box, up to 100 characters",
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'msstoreSearchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['search']),
		options: [
			{
				displayName: 'Filters (JSON)',
				name: 'msstoreSearchFilters',
				type: 'json',
				default: '{}',
				description:
					'The site\'s own filters from an earlier answer\'s facets, one value per facet: a facet\'s ID to one option value, e.g. {"category": "Microsoft Surface"} or {"price": "100To"}. Facet IDs: category, price, manufacturer, harddrivesizeingb, processor, features, producttype, color.',
				routing: { request: { body: { filters: JSON_FILTERS } } },
			},
			{
				displayName: 'Page',
				name: 'msstoreSearchPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 30 },
				description: 'Page, 1 to 30, of about 90 items each',
				routing: { request: { body: { page: '={{ $value || undefined }}' } } },
			},
			{
				displayName: 'Sort',
				name: 'msstoreSearchSort',
				type: 'options',
				default: 'relevance',
				options: SORTS,
				description: "Relevance (the site's own order) by default, newest, or by price",
				routing: { request: { body: { sort: '={{ $value === "relevance" ? undefined : $value }}' } } },
			},
		],
	},

	// -- Get Product --
	{
		displayName: 'Product ID',
		name: 'msstoreProductId',
		type: 'string',
		default: '',
		placeholder: '8xn59crbsqgz',
		displayOptions: show(['product']),
		description:
			"The store's 12-character product ID from Search Products or Get Suggestions, the last part of a product link, given instead of a URL",
		routing: { request: { body: { id: TEXT } } },
	},
	{
		displayName: 'Product URL',
		name: 'msstoreProductUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.microsoft.com/en-us/d/xbox-wireless-controller/8xn59crbsqgz',
		displayOptions: show(['product']),
		description: 'Or a product link; its storefront is read from it',
		routing: { request: { body: { url: TEXT } } },
	},

	// -- Get Suggestions --
	{
		displayName: 'Query',
		name: 'msstoreSuggestionsQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'surface key',
		displayOptions: show(['suggestions']),
		description: 'The words typed so far, up to 100 characters',
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
];
