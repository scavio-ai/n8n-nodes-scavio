import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['partycity'], operation, ...extra },
});

// Party City (partycity.com): an online store, US only, USD, with pickup at franchise stores and Party City at Staples
// locations. 9 operations, 1 credit each. credits_used is the truth. Every operation carries a 180s timeout (collection
// products, stores and reviews take up to 40 s). Get Product and Get Reviews need a handle or a product URL; Get Store
// Pickup needs a variant ID, or a handle or product URL (SKU goes with those); Get Collection Products refuses Limit
// together with Sort; Get Stores needs exactly one of ZIP code, state (City goes with State) or locator URL. The
// backend checks these (refused inputs: 400, not charged).
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 180000, body: {} },
});

const PRODUCT_OPS = ['product', 'reviews', 'pickup'];

const SITE =
	'Party City (partycity.com): an online store, US only, prices in USD, with pickup at franchise stores and Party City at Staples locations.';
const ONE =
	'Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit.';
const PRICES =
	"Prices and the compare-at price (the store's own struck-through price, never a saving Scavio computed) are as shown by Party City; available is the online availability as shown (true or false, no unit counts).";
const ROW =
	'position, product ID, variant ID, handle, title, variant title, vendor, product type, SKU, price, currency, image and URL';

const TEXT = '={{ String($value).trim() || undefined }}';

const SEARCH_SORTS = [
	{ name: 'Price: High to Low', value: 'price_desc' },
	{ name: 'Price: Low to High', value: 'price_asc' },
	{ name: 'Relevance', value: 'relevance' },
];
const COLLECTION_SORTS = [
	{ name: 'Best Selling', value: 'best-selling' },
	{ name: 'Date: New to Old', value: 'created-descending' },
	{ name: 'Date: Old to New', value: 'created-ascending' },
	{ name: 'Featured', value: 'manual' },
	{ name: 'Price: High to Low', value: 'price-descending' },
	{ name: 'Price: Low to High', value: 'price-ascending' },
	{ name: 'Title: A to Z', value: 'title-ascending' },
	{ name: 'Title: Z to A', value: 'title-descending' },
];

const sorted = (opts: INodeProperties[]): INodeProperties[] =>
	[...opts].sort((a, b) => a.displayName.localeCompare(b.displayName));

const options = (name: string, operations: string[], opts: INodeProperties[]): INodeProperties => ({
	displayName: 'Additional Options',
	name,
	type: 'collection',
	placeholder: 'Add Option',
	default: {},
	displayOptions: show(operations),
	options: sorted(opts),
});

const pageOption = (name: string, max: number, description: string): INodeProperties => ({
	displayName: 'Page',
	name,
	type: 'number',
	default: 1,
	typeOptions: { minValue: 1, maxValue: max },
	description,
	routing: { request: { body: { page: '={{ $value }}' } } },
});

export const partycityOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['partycity'] } },
		options: [
			{
				name: 'Get Collection Products',
				value: 'collectionProducts',
				action: 'Get party city collection products',
				description: `One collection's products by handle. Without Sort: the collection's default order, up to 250 per page, with every variant (price, compare-at price, SKU, availability). With Sort: the site's own collection page in that order, 36 rows per page when measured, one row per product with the variant the page shows (${ROW}); ask the next page until one comes back empty. ${PRICES} An unknown collection is a charged 404. ${SITE} ${ONE}`,
				routing: request('/api/v1/partycity/collection-products'),
			},
			{
				name: 'Get Collections',
				value: 'collections',
				action: 'Get party city collections',
				description: `Party City's published collections (categories, themes, occasions, characters) in the store's own order: handle, title, URL, description, product count, dates and image. The product count is the store's own figure and can be higher than what the collection lists. A handle goes to Get Collection Products. ${SITE} ${ONE}`,
				routing: request('/api/v1/partycity/collections'),
			},
			{
				name: 'Get Deals',
				value: 'deals',
				action: 'Get party city deals',
				description: `Party City's current promotions from its coupons and deals page: title, terms, the sentence stating when each is valid (verbatim, empty where the terms state none) and links to collections. Terms and dates are the site's own words; Scavio computes no savings. ${SITE} ${ONE}`,
				routing: request('/api/v1/partycity/deals'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a party city product',
				description: `One product by handle or link: title, vendor, product type, tags, description, availability, price range, compare-at price range, dates, options, images and every variant (variant ID, title, options, SKU (Party City's item number), barcode (the UPC where listed), availability, price, compare-at price, weight). A variant ID goes to Get Store Pickup. ${PRICES} Not included: franchise store prices and per-store stock. An unknown handle is a charged 404. ${SITE} ${ONE}`,
				routing: request('/api/v1/partycity/product'),
			},
			{
				name: 'Get Reviews',
				value: 'reviews',
				action: 'Get party city product reviews',
				description: `A product's rating summary (review count, average rating, star distribution) and its first 5 reviews, newest first: rating, title, text, date, verified buyer, incentivized, votes, the variant reviewed, photo count, language and Party City's reply. First page only. No reviewer names, locations or photos. Slow: answers take 10 to 40 seconds. An unknown handle is a charged 404. ${SITE} ${ONE}`,
				routing: request('/api/v1/partycity/reviews'),
			},
			{
				name: 'Get Search Suggestions',
				value: 'suggestions',
				action: 'Get party city search suggestions',
				description: `The search box's suggestions for what has been typed: up to 10 products (with price, compare-at price and availability), collections and queries, no paging. They match mostly on titles, so they are narrower than Search Products. ${PRICES} ${SITE} ${ONE}`,
				routing: request('/api/v1/partycity/suggestions'),
			},
			{
				name: 'Get Store Pickup',
				value: 'pickup',
				action: 'Get party city store pickup',
				description: `The franchise stores Party City lists for pickup of one variant, each with the site's own availability text (e.g. "Pickup available, usually ready within 2 hours"), whether pickup is available (read from that text), address and business phone. The site orders the list by the visitor's location, so the order carries no meaning. No unit counts or store prices. An unknown variant or product is a charged 404. ${SITE} ${ONE}`,
				routing: request('/api/v1/partycity/pickup'),
			},
			{
				name: 'Get Stores',
				value: 'stores',
				action: 'Get party city stores',
				description: `Locations from Party City's store locator (Party City at Staples shop-in-shops and franchise stores): by ZIP code (the locations of the 3 nearest locator cities in the ZIP code's state within the radius, nearest first; locations across a state line are not included), by state (its cities) or by state and city or a locator link (that city's locations), with store ID, name, store types, address, business phone, coordinates, weekly hours, services and open date. An unknown state or city is a charged 404. ${SITE} ${ONE}`,
				routing: request('/api/v1/partycity/stores'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search party city products',
				description: `Party City's own search with relevance or price sorts, its facet filters (occasion, themes, characters, color, material and more) and an in-stock filter, 24 per page, with the total the site states and the facets; one row per product (${ROW}). The search reaches about the first 1,000 results. ${PRICES} ${SITE} ${ONE}`,
				routing: request('/api/v1/partycity/search'),
			},
		],
		default: 'search',
	},
];

export const partycityFields: INodeProperties[] = [
	// -- Search Products --
	{
		displayName: 'Query',
		name: 'partycitySearchQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'birthday balloons',
		displayOptions: show(['search']),
		description: "Keywords, as typed in Party City's search box",
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
	options('partycitySearchOptions', ['search'], [
		{
			displayName: 'Filters (JSON)',
			name: 'partycitySearchFilters',
			type: 'json',
			default: '{}',
			placeholder: '{ "occasion": "Birthday Party" }',
			description:
				"Facet filters as facet key to one value or a list of up to 5 values, up to 6 keys: occasion, themes, characters, birthday_themes, milestone_birthday, holidays, guest_count, balloons_by_type, product_category, product_type, gender, size, sport, accessories, color, material. Keys and values come from an earlier answer's facets; color takes the option's value (a number, e.g. \"1\" for Black).",
			routing: {
				request: {
					body: {
						filters:
							'={{ typeof $value === "string" ? ($value.trim() && $value.trim() !== "{}" ? JSON.parse($value) : undefined) : ($value && Object.keys($value).length ? $value : undefined) }}',
					},
				},
			},
		},
		{
			displayName: 'In Stock Only',
			name: 'partycitySearchInStock',
			type: 'boolean',
			default: false,
			description: 'Whether to keep only products the site shows as in stock online',
			routing: { request: { body: { in_stock: '={{ $value || undefined }}' } } },
		},
		pageOption('partycitySearchPage', 42, 'Page, 1 to 42, 24 per page'),
		{
			displayName: 'Sort',
			name: 'partycitySearchSort',
			type: 'options',
			default: 'relevance',
			options: SEARCH_SORTS,
			description: 'Relevance (the default order) or price',
			routing: { request: { body: { sort: '={{ $value }}' } } },
		},
	]),

	// -- Get Search Suggestions --
	{
		displayName: 'Query',
		name: 'partycitySuggestionsQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'plate',
		displayOptions: show(['suggestions']),
		description: 'What has been typed so far',
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
	options('partycitySuggestionsOptions', ['suggestions'], [
		{
			displayName: 'Limit',
			name: 'partycitySuggestionsLimit',
			type: 'number',
			default: 10,
			typeOptions: { minValue: 1, maxValue: 10 },
			description: 'Max number of results to return',
			routing: { request: { body: { limit: '={{ $value }}' } } },
		},
	]),

	// -- Get Product / Get Reviews / Get Store Pickup --
	{
		displayName: 'Variant ID',
		name: 'partycityPickupVariantId',
		type: 'string',
		default: '',
		placeholder: '52439124738327',
		displayOptions: show(['pickup']),
		description:
			'A variant ID from Get Product (variant ID) or Search Products. Give a variant ID, or a handle or product URL.',
		routing: { request: { body: { variant_id: TEXT } } },
	},
	{
		displayName: 'Handle',
		name: 'partycityProductHandle',
		type: 'string',
		default: '',
		placeholder: 'modern-birthday-latex-balloons-15ct',
		displayOptions: show(PRODUCT_OPS),
		description:
			'A product handle, as in its link (/products/HANDLE), from Search Products. Give a handle or a product URL.',
		routing: { request: { body: { handle: TEXT } } },
	},
	{
		displayName: 'Product URL',
		name: 'partycityProductUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.partycity.com/products/modern-birthday-latex-balloons-15ct',
		displayOptions: show(PRODUCT_OPS),
		description: 'Or a Party City product link',
		routing: { request: { body: { url: TEXT } } },
	},
	options('partycityPickupOptions', ['pickup'], [
		{
			displayName: 'SKU',
			name: 'partycityPickupSku',
			type: 'string',
			default: '',
			placeholder: 'AM1100055-19-NS',
			description:
				"With a handle or product URL: the variant's SKU from Get Product. Default: the first variant.",
			routing: { request: { body: { sku: TEXT } } },
		},
	]),

	// -- Get Collections --
	options('partycityCollectionsOptions', ['collections'], [
		{
			displayName: 'Limit',
			name: 'partycityCollectionsLimit',
			type: 'number',
			default: 250,
			typeOptions: { minValue: 1, maxValue: 250 },
			description: 'Max number of results to return',
			routing: { request: { body: { limit: '={{ $value }}' } } },
		},
		pageOption('partycityCollectionsPage', 100, 'Page, from 1'),
	]),

	// -- Get Collection Products --
	{
		displayName: 'Collection Handle',
		name: 'partycityCollectionHandle',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'balloons',
		displayOptions: show(['collectionProducts']),
		description: "The collection's handle (handle from Get Collections, or /collections/HANDLE in its link)",
		routing: { request: { body: { handle: '={{ String($value).trim() }}' } } },
	},
	options('partycityCollectionProductsOptions', ['collectionProducts'], [
		{
			displayName: 'Limit',
			name: 'partycityCollectionProductsLimit',
			type: 'number',
			default: 50,
			typeOptions: { minValue: 1, maxValue: 250 },
			description:
				"Products per page without Sort (1-250, default 50). With Sort the site's own page size applies; sending both is refused.",
			routing: { request: { body: { limit: '={{ $value }}' } } },
		},
		pageOption('partycityCollectionProductsPage', 100, 'Page, from 1'),
		{
			displayName: 'Sort',
			name: 'partycityCollectionProductsSort',
			type: 'options',
			default: 'best-selling',
			options: COLLECTION_SORTS,
			description:
				"The site's collection page in this order (36 per page when measured). Without it: the collection's default order with Limit per page.",
			routing: { request: { body: { sort: '={{ $value }}' } } },
		},
	]),

	// -- Get Stores --
	{
		displayName: 'ZIP Code',
		name: 'partycityStoresZip',
		type: 'string',
		default: '',
		placeholder: '75201',
		displayOptions: show(['stores']),
		description:
			'A 5-digit US ZIP code. Give exactly one of ZIP Code, State (with City for one city) or Locator URL.',
		routing: { request: { body: { zip: TEXT } } },
	},
	{
		displayName: 'State',
		name: 'partycityStoresState',
		type: 'string',
		default: '',
		placeholder: 'TX',
		displayOptions: show(['stores']),
		description: "Or a 2-letter US state: its cities, or with City that city's locations",
		routing: { request: { body: { state: TEXT } } },
	},
	{
		displayName: 'City',
		name: 'partycityStoresCity',
		type: 'string',
		default: '',
		placeholder: 'Dallas',
		displayOptions: show(['stores']),
		description: "With State: one city's locations",
		routing: { request: { body: { city: TEXT } } },
	},
	{
		displayName: 'Locator URL',
		name: 'partycityStoresUrl',
		type: 'string',
		default: '',
		placeholder: 'https://stores.partycity.com/us/tx/dallas/',
		displayOptions: show(['stores']),
		description: 'Or a store locator state, city or store page link',
		routing: { request: { body: { url: TEXT } } },
	},
	options('partycityStoresOptions', ['stores'], [
		{
			displayName: 'Radius (Miles)',
			name: 'partycityStoresRadius',
			type: 'options',
			default: 50,
			options: [
				{ name: '10', value: 10 },
				{ name: '25', value: 25 },
				{ name: '50', value: 50 },
				{ name: '100', value: 100 },
			],
			description: 'With a ZIP code: miles (default 50)',
			routing: { request: { body: { radius: '={{ $value }}' } } },
		},
	]),
];
