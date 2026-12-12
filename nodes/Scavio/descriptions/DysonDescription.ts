import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['dyson'], operation, ...extra },
});

// Dyson's own shops (dyson.com and its country shops: machines, accessories and spare parts). 17 countries, each in its
// own language and currency; Canada (English / French), Belgium (French / Dutch) and Switzerland (German / French /
// Italian) have a Language field. 2 operations, 1 credit each; credits_used is the truth. Usually 2 to 8 s; allow 60 s
// (the backend's own text), so the request timeout is 60 s. Country is sent only when it is not the United States,
// Language only when it is not the shop's first language. Search Products takes a Query, Filters or both (Filters alone
// list a whole category); Filters are a JSON object {facet id: value or [values]}, at most 10 values a facet. Get Product
// takes a Product ID or a Product URL, never both (a link's shop must agree with Country). The backend checks these
// (refused inputs: 400, not charged). A product the shop does not have is a charged 404.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 60000, body: {} },
});

const SITE = "Dyson's own shop (dyson.com and its country shops). Scavio is not affiliated with Dyson.";
const CREDITS = 'Costs 1 credit. Failed calls and refused inputs are not charged; a not-found is charged.';
const MARKETS =
	'Shops: United States (default, USD), United Kingdom (GBP), Canada (CAD, English or French), Ireland, Germany, France, Italy, Spain, Netherlands, Austria, Finland, Portugal (EUR), Belgium (EUR, French or Dutch), Switzerland (CHF, German, French or Italian), Denmark (DKK), Sweden (SEK) or Norway (NOK), each in its own language and currency.';
const PRICES =
	"Prices are as shown by Dyson in the shop's currency: the price it asks now and the price it shows struck through next to it (empty when it shows only one), with the site's own price text and savings text. Where Dyson hides its was / now pricing for an item, only the price it asks is returned. Savings are never computed.";
const STOCK =
	"In stock is true when Dyson shows the item in stock (the site's own status inStock or lowStock); the stock band is the site's own stock code, returned as shown; there are no unit counts. The new, discontinued and notify-me flags are the site's own.";
const RATING =
	'The rating is the average, the number of ratings and the count per star (1 to 5) as Dyson shows them; a product family can share one rating.';
const TIME = 'Usually 2 to 8 seconds; allow up to 60 seconds.';
const ITEM =
	"ID, type, name, URL, image, price, was price, price text, was price text, savings text, in stock, stock status, stock band, new, discontinued and notify-me flags, category, categories, highlights, rating, warranty, the site's offer text";

const TEXT = '={{ String($value).trim() || undefined }}';
const JSON_FILTERS =
	'={{ (() => { const f = typeof $value === "string" ? JSON.parse($value || "{}") : $value; return f && Object.keys(f).length ? f : undefined; })() }}';

const ALL_OPS = ['search', 'product'];

const SORTS = [
	{ name: 'Accessories First', value: 'accessories_first' },
	{ name: 'Biggest Discount', value: 'discount' },
	{ name: 'Content First', value: 'content_first' },
	{ name: 'Machines First', value: 'machines_first' },
	{ name: 'Name: A to Z', value: 'name_asc' },
	{ name: 'Name: Z to A', value: 'name_desc' },
	{ name: 'Relevance', value: 'relevance' },
	{ name: 'Spare Parts First', value: 'spare_parts_first' },
];

export const dysonOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['dyson'] } },
		options: [
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a dyson product',
				description: `One product by Dyson's code or link (a machine, an accessory or a spare part): the store, country, language, currency, requested, and the product (${ITEM}, short name, main claim, what is in the box as text and as items, the other versions Dyson links to it, and the accessories and spare parts it lists for it, each with ID and name only: send any of their IDs to Get Product for its own price and stock), and notes. ${MARKETS} ${PRICES} ${STOCK} ${RATING} A product the shop does not have is a charged 404. ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/dyson/product'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search dyson products',
				description: `What Dyson's shop finds for the words typed, or a whole category when only filters are sent (vacuums, hair care, air purifiers, fans, heaters, lighting, refurbished machines, accessories and spare parts), up to 48 rows a page: the store, country, language, currency, query, sort, filters sent, filters the site did not apply, page, page size, the site's total, page count, count, has more, the items (${ITEM}), the facets with counts (ID, name, options with value, name, count and selected), the eight sorts and notes. Send an item's ID to Get Product. ${MARKETS} ${PRICES} ${STOCK} ${RATING} ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/dyson/search'),
			},
		],
		default: 'search',
	},
];

export const dysonFields: INodeProperties[] = [
	{
		displayName: 'Country',
		name: 'dysonCountry',
		type: 'options',
		default: 'us',
		options: [
			{ name: 'Austria (EUR)', value: 'at' },
			{ name: 'Belgium (EUR)', value: 'be' },
			{ name: 'Canada (CAD)', value: 'ca' },
			{ name: 'Denmark (DKK)', value: 'dk' },
			{ name: 'Finland (EUR)', value: 'fi' },
			{ name: 'France (EUR)', value: 'fr' },
			{ name: 'Germany (EUR)', value: 'de' },
			{ name: 'Ireland (EUR)', value: 'ie' },
			{ name: 'Italy (EUR)', value: 'it' },
			{ name: 'Netherlands (EUR)', value: 'nl' },
			{ name: 'Norway (NOK)', value: 'no' },
			{ name: 'Portugal (EUR)', value: 'pt' },
			{ name: 'Spain (EUR)', value: 'es' },
			{ name: 'Sweden (SEK)', value: 'se' },
			{ name: 'Switzerland (CHF)', value: 'ch' },
			{ name: 'United Kingdom (GBP)', value: 'gb' },
			{ name: 'United States (USD)', value: 'us' },
		],
		displayOptions: show(ALL_OPS),
		description: "The Dyson shop, in its own language and currency. With a product URL, the link's shop is used and must agree with it.",
		routing: { request: { body: { country: '={{ $value === "us" ? undefined : $value }}' } } },
	},
	{
		displayName: 'Language',
		name: 'dysonLanguageCa',
		type: 'options',
		default: 'en',
		options: [
			{ name: 'English', value: 'en' },
			{ name: 'French', value: 'fr' },
		],
		displayOptions: show(ALL_OPS, { dysonCountry: ['ca'] }),
		description: 'The Canadian shop in English (default) or French',
		routing: { request: { body: { language: '={{ $value === "en" ? undefined : $value }}' } } },
	},
	{
		displayName: 'Language',
		name: 'dysonLanguageBe',
		type: 'options',
		default: 'fr',
		options: [
			{ name: 'Dutch', value: 'nl' },
			{ name: 'French', value: 'fr' },
		],
		displayOptions: show(ALL_OPS, { dysonCountry: ['be'] }),
		description: 'The Belgian shop in French (default) or Dutch',
		routing: { request: { body: { language: '={{ $value === "fr" ? undefined : $value }}' } } },
	},
	{
		displayName: 'Language',
		name: 'dysonLanguageCh',
		type: 'options',
		default: 'de',
		options: [
			{ name: 'French', value: 'fr' },
			{ name: 'German', value: 'de' },
			{ name: 'Italian', value: 'it' },
		],
		displayOptions: show(ALL_OPS, { dysonCountry: ['ch'] }),
		description: 'The Swiss shop in German (default), French or Italian',
		routing: { request: { body: { language: '={{ $value === "de" ? undefined : $value }}' } } },
	},

	// -- Search Products --
	{
		displayName: 'Query',
		name: 'dysonSearchQuery',
		type: 'string',
		default: '',
		placeholder: 'cordless vacuum',
		displayOptions: show(['search']),
		description:
			"Words typed into Dyson's search box or a product code, up to 100 characters. May be left empty when Filters are set, to list a whole category.",
		routing: { request: { body: { query: TEXT } } },
	},
	{
		displayName: 'Additional Options',
		name: 'dysonSearchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['search']),
		options: [
			{
				displayName: 'Filters (JSON)',
				name: 'dysonSearchFilters',
				type: 'json',
				default: '{}',
				description:
					'The site\'s own filters from an earlier answer\'s facets, one value or a list per facet (several values of one facet match any of them), e.g. {"type": "machines", "category": "Cordless vacuums"} or {"type": ["accessories", "spare_parts"]}. Facet IDs: type (machines, accessories, spare_parts, content), category, color, compatibility. At most 10 values a facet. Values the site did not apply come back as unmatched.',
				routing: { request: { body: { filters: JSON_FILTERS } } },
			},
			{
				displayName: 'Page',
				name: 'dysonSearchPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 100 },
				description: 'Page, 1 to 100',
				routing: { request: { body: { page: '={{ $value || undefined }}' } } },
			},
			{
				displayName: 'Page Size',
				name: 'dysonSearchPageSize',
				type: 'number',
				default: 20,
				typeOptions: { minValue: 1, maxValue: 48 },
				description: "Rows per page, 1 to 48 (20 by default, as on Dyson's own page)",
				routing: { request: { body: { page_size: '={{ $value || undefined }}' } } },
			},
			{
				displayName: 'Sort',
				name: 'dysonSearchSort',
				type: 'options',
				default: 'relevance',
				options: SORTS,
				description: "Relevance (the site's own order) by default, biggest discount, name, or machines, accessories, spare parts or content first",
				routing: { request: { body: { sort: '={{ $value === "relevance" ? undefined : $value }}' } } },
			},
		],
	},

	// -- Get Product --
	{
		displayName: 'Product ID',
		name: 'dysonProductId',
		type: 'string',
		default: '',
		placeholder: '626417-01',
		displayOptions: show(['product']),
		description:
			"Dyson's product code from Search Products or from a product's in-the-box, other-versions, accessories or spare-parts lists, given instead of a URL",
		routing: { request: { body: { id: TEXT } } },
	},
	{
		displayName: 'Product URL',
		name: 'dysonProductUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.dyson.com/vacuum-cleaners/cordless/v15/detect-yellow',
		displayOptions: show(['product']),
		description: 'Or a product link on a Dyson shop; its country and language are read from it',
		routing: { request: { body: { url: TEXT } } },
	},
];
