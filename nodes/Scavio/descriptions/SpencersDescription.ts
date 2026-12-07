import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['spencers'], operation, ...extra },
});

// Spencer's and Spirit Halloween (spencersonline.com and spirithalloween.com, one company; Brand picks the store, ids
// are per brand), US store, USD, prices national. 8 operations, 1 credit each. credits_used is the truth. Every
// operation carries a 180s timeout (stores, store stock and reviews take up to 45 s). Get Product, Get Store Stock and
// Get Reviews need a product ID or URL; Get Category needs exactly one of path, URL or category ID; Get Stores needs
// exactly one of ZIP code, state (City goes with State) or locator URL; Get Store Stock needs a ZIP code or an
// address. The backend checks these (refused inputs: 400, not charged).
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 180000, body: {} },
});

const ALL_OPS = [
	'search',
	'category',
	'categories',
	'product',
	'suggestions',
	'stores',
	'storeStock',
	'reviews',
];
const PRODUCT_OPS = ['product', 'storeStock', 'reviews'];

const SITE =
	"Spencer's and Spirit Halloween (spencersonline.com and spirithalloween.com, one company), chosen with Brand. US store, prices in USD and national (the same online and in every store); IDs are per brand.";
const ONE =
	'Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit.';
const PRICES =
	"Price and original price are as shown by Spencer's / Spirit Halloween (on sale when the price is below the original price); promotions are the site's own text and are never applied to a price.";
const GRID =
	'Returns page, page size, total, total pages, has more, count, items (product ID, SKU, name, URL, image, price, original price, on sale, online stock units, rating, review count, size, gender, product type, product brand, categories, promotions), facets (name, label, options with value and count) and sort options.';
const SEASON =
	'Spirit Halloween stores are seasonal: off-season its store locator lists only the Spirit Christmas pop-ups with their planned open and close dates.';

const TEXT = '={{ String($value).trim() || undefined }}';

const SORTS = [
	{ name: 'Best Sellers', value: 'best_sellers' },
	{ name: 'Featured', value: 'featured' },
	{ name: 'Newest', value: 'newest' },
	{ name: 'Price: High to Low', value: 'price_desc' },
	{ name: 'Price: Low to High', value: 'price_asc' },
	{ name: 'Top Rated', value: 'top_rated' },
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

const gridOptions = (prefix: string): INodeProperties[] => [
	{
		displayName: 'Filters (JSON)',
		name: `${prefix}Filters`,
		type: 'json',
		default: '{}',
		placeholder: '{ "size_display_name": "XL" }',
		description:
			"Facet filters as facet name to one value, up to 5: size_display_name, license_display_name, color_display_name, gender_display_name, product_classification and more. Names and values come from an earlier answer's facets.",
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
		name: `${prefix}InStock`,
		type: 'boolean',
		default: false,
		description: 'Whether to keep only items in stock online',
		routing: { request: { body: { in_stock: '={{ $value || undefined }}' } } },
	},
	{
		displayName: 'Page',
		name: `${prefix}Page`,
		type: 'number',
		default: 1,
		typeOptions: { minValue: 1, maxValue: 250 },
		description: 'Page, from 1. A page past the last answers count 0.',
		routing: { request: { body: { page: '={{ $value }}' } } },
	},
	{
		displayName: 'Page Size',
		name: `${prefix}PageSize`,
		type: 'options',
		default: 48,
		options: [
			{ name: '24', value: 24 },
			{ name: '48', value: 48 },
		],
		description: "Items per page: the site's own page sizes (default 48)",
		routing: { request: { body: { page_size: '={{ $value }}' } } },
	},
	{
		displayName: 'Sort',
		name: `${prefix}Sort`,
		type: 'options',
		default: 'featured',
		options: SORTS,
		description: "One of the site's six sorts. Without it: the site's default order.",
		routing: { request: { body: { sort: '={{ $value }}' } } },
	},
];

export const spencersOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['spencers'] } },
		options: [
			{
				name: 'Get Categories',
				value: 'categories',
				action: 'Get spencers categories',
				description: `The site menu: sections, groups and category links (name, category ID, path, URL, children), each path or category ID an input of Get Category. Licenses and fandoms are categories too. ${SITE} ${ONE}`,
				routing: request('/api/v1/spencers/categories'),
			},
			{
				name: 'Get Category',
				value: 'category',
				action: 'Get a spencers category',
				description: `The items of one category (a path, link or category number from Get Categories: departments, licenses and fandoms, sale and clearance), with the same filters and sorts as Search Products. ${GRID} ${PRICES} An unknown category is a charged 404. ${SITE} ${ONE}`,
				routing: request('/api/v1/spencers/category'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a spencers product',
				description: `One product with every color and size: price, highest price, original price, on sale, on clearance, online only, ship-to-me units, delivery options (ship to me, pickup in store, same-day delivery), rating, review count, breadcrumbs, details, images and every variant (variant ID, SKU, color, size, price, original price, ship-to-me units, availability, pickup and ship-to-store flags). ${PRICES} Store units are on Get Store Stock. A dead ID is a charged 404. ${SITE} ${ONE}`,
				routing: request('/api/v1/spencers/product'),
			},
			{
				name: 'Get Reviews',
				value: 'reviews',
				action: 'Get spencers product reviews',
				description: `One page (6, newest first, up to page 10) of a product's reviews with the review summary: total reviews, rating count, average rating, rating distribution, recommend share and sub-ratings; each review with rating, title, text, date, recommended, helpful votes, verified buyer, staff reviewer, sub-ratings and photo count. No reviewer names, nicknames, locations or photo captions. Slow: answers take 10 to 45 seconds. A dead ID is a charged 404. ${SITE} ${ONE}`,
				routing: request('/api/v1/spencers/reviews'),
			},
			{
				name: 'Get Search Suggestions',
				value: 'suggestions',
				action: 'Get spencers search suggestions',
				description: `The search box's suggestions for what has been typed: suggestion texts, did you mean, the page a search would open, total products, matching products (product ID, name, URL, image, price, original price, rating) and categories. A category path goes to Get Category. ${SITE} ${ONE}`,
				routing: request('/api/v1/spencers/suggestions'),
			},
			{
				name: 'Get Store Stock',
				value: 'storeStock',
				action: 'Get spencers store stock',
				description: `Store pickup for one product (one variant) near a US ZIP code or a city, as the product page's store picker shows it: up to 10 nearest stores with distance, status and whether the item can be picked up, the exact units per variant at one store (the nearest store with the item, or the Store ID you send), and the same-day delivery check (ZIP code only). Spirit Halloween store pickup is offered only while its Halloween stores are open (about August to October); outside that window the answer is empty. Answers take 8 to 20 seconds. ${SITE} ${ONE}`,
				routing: request('/api/v1/spencers/store-stock'),
			},
			{
				name: 'Get Stores',
				value: 'stores',
				action: 'Get spencers stores',
				description: `The brand's stores from its store locator: by ZIP code (the stores of the nearest cities in the ZIP code's state within the radius, nearest first; stores across a state line are not included), by state (its cities) or by state and city or a locator link (that city's stores), with store ID, name, address, business phone, coordinates, weekly hours and planned open and close dates. Spencer's lists US and Canadian stores. ${SEASON} ${SITE} ${ONE}`,
				routing: request('/api/v1/spencers/stores'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search spencers products',
				description: `Keyword search with the site's six sorts, its facet filters (size, license, color, gender, product type and more), an in-stock filter and 24 or 48 per page. A keyword the site answers with a category page returns that category's items (redirected to). ${GRID} ${PRICES} ${SITE} ${ONE}`,
				routing: request('/api/v1/spencers/search'),
			},
		],
		default: 'search',
	},
];

export const spencersFields: INodeProperties[] = [
	// -- Every operation --
	{
		displayName: 'Brand',
		name: 'spencersBrand',
		type: 'options',
		default: 'spencers',
		options: [
			{ name: "Spencer's", value: 'spencers' },
			{ name: 'Spirit Halloween', value: 'spirithalloween' },
		],
		displayOptions: show(ALL_OPS),
		description:
			'Spencersonline.com or spirithalloween.com. IDs are per brand; a product, category or store locator link sets the brand itself.',
		routing: { request: { body: { brand: '={{ $value === "spencers" ? undefined : $value }}' } } },
	},

	// -- Search Products / Get Search Suggestions --
	{
		displayName: 'Query',
		name: 'spencersSearchQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'lava lamp',
		displayOptions: show(['search']),
		description: 'Keywords',
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
	{
		displayName: 'Query',
		name: 'spencersSuggestionsQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'lava',
		displayOptions: show(['suggestions']),
		description: 'What has been typed so far',
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},

	// -- Get Category --
	{
		displayName: 'Path',
		name: 'spencersCategoryPath',
		type: 'string',
		default: '',
		placeholder: '/category/room-decor/lava-lamps/pc/5531/310.uts',
		displayOptions: show(['category']),
		description:
			'A category path from Get Categories. Give exactly one of Path, URL or Category ID.',
		routing: { request: { body: { path: TEXT } } },
	},
	{
		displayName: 'URL',
		name: 'spencersCategoryUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.spencersonline.com/category/clearance/3257.uts',
		displayOptions: show(['category']),
		description: "Or a Spencer's or Spirit Halloween category link (sets the brand)",
		routing: { request: { body: { url: TEXT } } },
	},
	{
		displayName: 'Category ID',
		name: 'spencersCategoryId',
		type: 'string',
		default: '',
		placeholder: '310',
		displayOptions: show(['category']),
		description: 'Or a category number from Get Categories',
		routing: { request: { body: { category_id: TEXT } } },
	},
	options('spencersSearchOptions', ['search'], gridOptions('spencersSearch')),
	options('spencersCategoryOptions', ['category'], gridOptions('spencersCategory')),

	// -- Get Product / Get Store Stock / Get Reviews --
	{
		displayName: 'Product ID',
		name: 'spencersProductId',
		type: 'string',
		default: '',
		placeholder: '175091',
		displayOptions: show(PRODUCT_OPS),
		description:
			'A product ID: the product ID of a search item, or the number in a product link. Give a product ID or a URL.',
		routing: { request: { body: { product_id: TEXT } } },
	},
	{
		displayName: 'Product URL',
		name: 'spencersProductUrl',
		type: 'string',
		default: '',
		displayOptions: show(PRODUCT_OPS),
		description: "Or a Spencer's or Spirit Halloween product link (sets the brand)",
		routing: { request: { body: { url: TEXT } } },
	},

	// -- Get Store Stock --
	{
		displayName: 'ZIP Code',
		name: 'spencersStoreStockZip',
		type: 'string',
		default: '',
		placeholder: '33101',
		displayOptions: show(['storeStock']),
		description: 'A 5-digit US ZIP code. Give a ZIP code or an address.',
		routing: { request: { body: { zip: TEXT } } },
	},
	{
		displayName: 'Address',
		name: 'spencersStoreStockAddress',
		type: 'string',
		default: '',
		placeholder: 'Dallas, TX',
		displayOptions: show(['storeStock']),
		description: 'Or a city and a 2-letter state',
		routing: { request: { body: { address: TEXT } } },
	},
	options(
		'spencersStoreStockOptions',
		['storeStock'],
		[
			{
				displayName: 'Store ID',
				name: 'spencersStoreStockStoreId',
				type: 'string',
				default: '',
				placeholder: '00622',
				description:
					'The store for the per-variant units: a 5-digit store ID from this operation. Default: the nearest store with the item.',
				routing: { request: { body: { store_id: TEXT } } },
			},
			{
				displayName: 'Variant ID',
				name: 'spencersStoreStockVariantId',
				type: 'string',
				default: '',
				placeholder: '412403',
				description:
					'The variant (color and size) to check: a variant ID from Get Product. Default: the first variant.',
				routing: { request: { body: { variant_id: TEXT } } },
			},
		],
	),

	// -- Get Stores --
	{
		displayName: 'ZIP Code',
		name: 'spencersStoresZip',
		type: 'string',
		default: '',
		placeholder: '60504',
		displayOptions: show(['stores']),
		description:
			'A 5-digit US ZIP code. Give exactly one of ZIP Code, State (with City for one city) or Locator URL.',
		routing: { request: { body: { zip: TEXT } } },
	},
	{
		displayName: 'State',
		name: 'spencersStoresState',
		type: 'string',
		default: '',
		placeholder: 'IL',
		displayOptions: show(['stores']),
		description:
			"Or a 2-letter state (Spencer's also Canadian provinces): its cities, or with City that city's stores",
		routing: { request: { body: { state: TEXT } } },
	},
	{
		displayName: 'City',
		name: 'spencersStoresCity',
		type: 'string',
		default: '',
		placeholder: 'Aurora',
		displayOptions: show(['stores']),
		description: "With State: one city's stores",
		routing: { request: { body: { city: TEXT } } },
	},
	{
		displayName: 'Locator URL',
		name: 'spencersStoresUrl',
		type: 'string',
		default: '',
		placeholder: 'https://stores.spencersonline.com/il/aurora/',
		displayOptions: show(['stores']),
		description: 'Or a store locator state or city page link (sets the brand)',
		routing: { request: { body: { url: TEXT } } },
	},
	options(
		'spencersStoresOptions',
		['stores'],
		[
			{
				displayName: 'Radius (Miles)',
				name: 'spencersStoresRadius',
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
		],
	),

	// -- Get Reviews --
	options(
		'spencersReviewsOptions',
		['reviews'],
		[
			{
				displayName: 'Page',
				name: 'spencersReviewsPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 10 },
				description: 'Review page (6 per page), 1 to 10',
				routing: { request: { body: { page: '={{ $value }}' } } },
			},
		],
	),
];
