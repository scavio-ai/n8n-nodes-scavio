import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['michaelkors'], operation, ...extra },
});

// Michael Kors' own shops (michaelkors.com and its country shops: handbags, wallets, watches, jewelry, shoes, clothing and
// the outlet section). Not the Michaels craft stores (resource michaels). 3 operations, 1 credit each; credits_used is
// the truth. Search Products and Get Product cover the United States (English / Spanish), Canada (English / French), the
// United Kingdom, Germany and France; Get Category the United States and Canada only, so it has its own Country field.
// Usually 2 to 10 s (the gb, de and fr shops up to 20 s); allow 60 s (the backend's own text), so the request timeout is
// 60 s. Country is sent only when it is not the United States, Language only when it is not English. Filter is a JSON
// object {facet id: value or [values]}, at most 6 facets and 10 values each. Sorts differ by shop. Get Category takes a
// Category ID or a Category URL (the us shop in English), Get Product a Product ID or a Product URL, never both. The
// backend checks these (refused inputs: 400, not charged). A category or product the shop does not have is a charged 404.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 60000, body: {} },
});

const SITE =
	"Michael Kors' own shop (michaelkors.com and its country shops). Scavio is not affiliated with Michael Kors.";
const CREDITS = 'Costs 1 credit. Failed calls and refused inputs are not charged; a not-found is charged.';
const MARKETS =
	'Shops: United States (default, USD, English or Spanish), Canada (CAD, English or French), United Kingdom (GBP), Germany (EUR, German) or France (EUR, French), each in its own language and currency.';
const PRICES =
	"Prices are as shown by Michael Kors in the shop's currency: the price it shows now (the lowest when it shows a range across colors or sizes, with the highest beside it) and the price it shows struck through, with the site's own price text, discount text and offer callouts as shown (an extra reduction a callout names is not applied to the price). Savings are never computed.";
const LINE =
	'The line is the one Michael Kors names on the item (Michael Kors Collection, MICHAEL Michael Kors, Michael Kors Outlet, Michael Kors); outlet items are sold on the same shop.';
const TIME = 'Usually 2 to 10 seconds (the UK, German and French shops up to 20 seconds); allow up to 60 seconds.';
const LIST =
	"sort, filters sent, price range sent, filter values the site did not apply, page, page size, the site's total, page count, count, has more, the items (ID, style ID, name, line, URL, image, price, highest price, price text, was price, was price text, discount text, offer callouts, the other colors of the style with ID and name), the site's filters (ID, name, options with value, name, group, count and selected), the sorts and notes";

const TEXT = '={{ String($value).trim() || undefined }}';
const JSON_FILTERS =
	'={{ (() => { const f = typeof $value === "string" ? JSON.parse($value || "{}") : $value; return f && Object.keys(f).length ? f : undefined; })() }}';

const SORT_BASE = [
	{ name: 'Featured', value: 'featured' },
	{ name: 'New Arrivals', value: 'new_arrivals' },
	{ name: 'Price: High to Low', value: 'price_desc' },
	{ name: 'Price: Low to High', value: 'price_asc' },
	{ name: 'Relevance', value: 'relevance' },
	{ name: 'Top Rated', value: 'top_rated' },
];
const SEARCH_SORTS = [{ name: 'Best Matches', value: 'best_matches' }, ...SORT_BASE];

const languages = (countryField: string, operations: string[]): INodeProperties[] => [
	{
		displayName: 'Language',
		name: `${countryField}LanguageUs`,
		type: 'options',
		default: 'en',
		options: [
			{ name: 'English', value: 'en' },
			{ name: 'Spanish', value: 'es' },
		],
		displayOptions: show(operations, { [countryField]: ['us'] }),
		description: 'The United States shop in English (default) or Spanish',
		routing: { request: { body: { language: '={{ $value === "en" ? undefined : $value }}' } } },
	},
	{
		displayName: 'Language',
		name: `${countryField}LanguageCa`,
		type: 'options',
		default: 'en',
		options: [
			{ name: 'English', value: 'en' },
			{ name: 'French', value: 'fr' },
		],
		displayOptions: show(operations, { [countryField]: ['ca'] }),
		description: 'The Canadian shop in English (default) or French',
		routing: { request: { body: { language: '={{ $value === "en" ? undefined : $value }}' } } },
	},
];

const listingOptions = (prefix: string, sorts: typeof SORT_BASE, sortHelp: string): INodeProperties[] => [
	{
		displayName: 'Filter (JSON)',
		name: `${prefix}Filters`,
		type: 'json',
		default: '{}',
		description:
			'The site\'s own filters, one value or a list per facet, with the facet IDs and values of an earlier answer, e.g. {"color_family_label": "Black"} or {"refinement_bag_group": ["jet_set", "hamilton"]}. Several values of one facet match any of them. At most 6 facets and 10 values each; values the site did not apply come back as unmatched.',
		routing: { request: { body: { filters: JSON_FILTERS } } },
	},
	{
		displayName: 'Page',
		name: `${prefix}Page`,
		type: 'number',
		default: 1,
		typeOptions: { minValue: 1, maxValue: 100 },
		description: 'Page, 1 to 100',
		routing: { request: { body: { page: '={{ $value || undefined }}' } } },
	},
	{
		displayName: 'Page Size',
		name: `${prefix}PageSize`,
		type: 'number',
		default: 12,
		typeOptions: { minValue: 1, maxValue: 48 },
		description: "Items per page, 1 to 48 (12 by default, as on the site's own page)",
		routing: { request: { body: { page_size: '={{ $value || undefined }}' } } },
	},
	{
		displayName: 'Price Max',
		name: `${prefix}PriceMax`,
		type: 'number',
		default: 0,
		typeOptions: { minValue: 0, maxValue: 1000000 },
		description: "Highest price, in the shop's currency",
		routing: { request: { body: { price_max: '={{ $value || undefined }}' } } },
	},
	{
		displayName: 'Price Min',
		name: `${prefix}PriceMin`,
		type: 'number',
		default: 0,
		typeOptions: { minValue: 0, maxValue: 1000000 },
		description: "Lowest price, in the shop's currency",
		routing: { request: { body: { price_min: '={{ $value || undefined }}' } } },
	},
	{
		displayName: 'Sort',
		name: `${prefix}Sort`,
		type: 'options',
		default: 'relevance',
		options: sorts,
		description: sortHelp,
		routing: { request: { body: { sort: '={{ $value === "relevance" ? undefined : $value }}' } } },
	},
];

export const michaelkorsOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['michaelkors'] } },
		options: [
			{
				name: 'Get Category',
				value: 'category',
				action: 'Get a michael kors category',
				description: `One category of a Michael Kors shop by its ID or link (e.g. women's crossbody bags, outlet totes, sale, men's watches), with the same filters, price range and sorts as Search Products: the store, country, language, currency, requested, category ID, title, ${LIST}. Shops: United States (default, USD, English or Spanish) and Canada (CAD, English or French) only; for the other shops use Search Products. A link is read on the United States shop in English; for the other shops and languages send the category ID (the same IDs serve every United States and Canada shop language). A category the shop does not have is a charged 404. ${PRICES} ${LINE} ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/michaelkors/category'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a michael kors product',
				description: `One Michael Kors product by its ID or link: the store, country, language, currency, requested, color or size values the site did not apply, and the product (ID, style ID, type, name, line, UPC once a variant is picked, URL, currency, price, highest price, price text, was price, was price text, the site's discount figure, available and ready-to-order flags, availability messages, in-stock date, preorder, coming soon and final sale flags, the site's store pickup flag (no store stock is returned), the selected color and size, every color and size with the site's selectable and in-stock flags, offer callouts, details such as materials and measurements, images, and the review average with its count) and notes. Pick a variant with Color ID and Size ID. ${MARKETS} Not offered: store stock, stores, review texts. A product the shop does not have is a charged 404. ${PRICES} ${LINE} ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/michaelkors/product'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search michael kors products',
				description: `What the Michael Kors search finds for the words typed (handbags, wallets, watches, jewelry, shoes, clothing and outlet items), up to 48 items a page: the store, country, language, currency, query, ${LIST}. Narrow by the site's filters (color, category, size, gender, bag group and more) and a price range; the shop's own sorts. Send an item's ID to Get Product. ${MARKETS} ${PRICES} ${LINE} ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/michaelkors/search'),
			},
		],
		default: 'search',
	},
];

export const michaelkorsFields: INodeProperties[] = [
	{
		displayName: 'Country',
		name: 'michaelkorsCountry',
		type: 'options',
		default: 'us',
		options: [
			{ name: 'Canada (CAD)', value: 'ca' },
			{ name: 'France (EUR)', value: 'fr' },
			{ name: 'Germany (EUR)', value: 'de' },
			{ name: 'United Kingdom (GBP)', value: 'gb' },
			{ name: 'United States (USD)', value: 'us' },
		],
		displayOptions: show(['search', 'product']),
		description: "The Michael Kors shop, in its own language and currency. With a product URL, the link's shop is used and must agree with it.",
		routing: { request: { body: { country: '={{ $value === "us" ? undefined : $value }}' } } },
	},
	...languages('michaelkorsCountry', ['search', 'product']),
	{
		displayName: 'Country',
		name: 'michaelkorsCategoryCountry',
		type: 'options',
		default: 'us',
		options: [
			{ name: 'Canada (CAD)', value: 'ca' },
			{ name: 'United States (USD)', value: 'us' },
		],
		displayOptions: show(['category']),
		description: 'The Michael Kors shop whose categories are served: the United States or Canada',
		routing: { request: { body: { country: '={{ $value === "us" ? undefined : $value }}' } } },
	},
	...languages('michaelkorsCategoryCountry', ['category']),

	// -- Search Products --
	{
		displayName: 'Query',
		name: 'michaelkorsSearchQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'crossbody',
		displayOptions: show(['search']),
		description: 'Words typed into the Michael Kors search box, up to 100 characters',
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'michaelkorsSearchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['search']),
		options: listingOptions(
			'michaelkorsSearch',
			SEARCH_SORTS,
			"Relevance (the site's own order) by default, or one the shop offers: United States and Canada featured, new arrivals, price, top rated; Germany and France best matches, featured, new arrivals, price; United Kingdom best matches, featured, price",
		),
	},

	// -- Get Category --
	{
		displayName: 'Category ID',
		name: 'michaelkorsCategoryId',
		type: 'string',
		default: '',
		placeholder: 'womens-crossbody-bags',
		displayOptions: show(['category']),
		description:
			'A category ID as Michael Kors names it (the category ID of an earlier answer, e.g. mens-watches), given instead of a URL. Use the ID for the Spanish United States shop and the Canadian shops.',
		routing: { request: { body: { id: TEXT } } },
	},
	{
		displayName: 'Category URL',
		name: 'michaelkorsCategoryUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.michaelkors.com/women/handbags/crossbody-bags/',
		displayOptions: show(['category']),
		description: 'Or one category link on www.michaelkors.com (the United States shop in English)',
		routing: { request: { body: { url: TEXT } } },
	},
	{
		displayName: 'Additional Options',
		name: 'michaelkorsCategoryOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['category']),
		options: listingOptions(
			'michaelkorsCategory',
			SORT_BASE,
			"Relevance (the site's own order) by default, or featured, new arrivals, price or top rated",
		),
	},

	// -- Get Product --
	{
		displayName: 'Product ID',
		name: 'michaelkorsProductId',
		type: 'string',
		default: '',
		placeholder: '35S5SV6T7B_1596',
		displayOptions: show(['product']),
		description:
			"Michael Kors' product ID from Search Products or Get Category (style and color), a style ID or a variant ID, given instead of a URL",
		routing: { request: { body: { id: TEXT } } },
	},
	{
		displayName: 'Product URL',
		name: 'michaelkorsProductUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.michaelkors.com/voyager-large-color-block-signature-logo-tote-bag/35S5SV6T7B.html',
		displayOptions: show(['product']),
		description: 'Or one product link on a Michael Kors shop; its country, language and selected color are read from it',
		routing: { request: { body: { url: TEXT } } },
	},
	{
		displayName: 'Additional Options',
		name: 'michaelkorsProductOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['product']),
		options: [
			{
				displayName: 'Color ID',
				name: 'michaelkorsProductCid',
				type: 'string',
				default: '',
				placeholder: '2615',
				description: 'A color ID from the colors of an earlier answer, to pick that variant',
				routing: { request: { body: { color: TEXT } } },
			},
			{
				displayName: 'Size ID',
				name: 'michaelkorsProductSize',
				type: 'string',
				default: '',
				placeholder: '7_dot_5',
				description: 'A size ID from the sizes of an earlier answer (a shoe size such as 7.5 is accepted too), to pick that variant',
				routing: { request: { body: { size: TEXT } } },
			},
		],
	},
];
