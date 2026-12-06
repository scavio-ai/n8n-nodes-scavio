import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['hottopic'], operation, ...extra },
});

// Hot Topic and BoxLunch (hottopic.com and boxlunch.com, one company; Brand picks the store, ids are per brand), US
// store, USD. 8 operations, 1 credit each. credits_used is the truth. Every operation carries a 180s timeout (reviews
// take 30 to 50 s). Get Product, Get Store Stock and Get Reviews need a product ID or URL; Get Category needs exactly
// one of path, URL or category ID; Get Stores and Get Store Stock need a ZIP or latitude + longitude. The backend
// checks these (refused inputs: 400, not charged).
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
const POINT_OPS = ['stores', 'storeStock'];

const SITE =
	'Hot Topic and BoxLunch (hottopic.com and boxlunch.com, one company), chosen with Brand. US store, prices in USD; IDs are per brand.';
const ONE =
	'Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit.';
const PRICES =
	'Price is as shown by Hot Topic / BoxLunch, was price the struck list price shown next to it, price is from marks a "From" price (the lowest size); promotions are the site\'s own text and are never applied to a price.';
const GRID =
	"Returns page, page size, total, has more, count, items (product ID, name, URL, image, price, was price, price is from, rating, promotions), facets (name, label, options with value and label) and price ranges. The site's price sort may not follow the promotional price.";

const TEXT = '={{ String($value).trim() || undefined }}';

const SORTS = [
	{ name: 'Best Sellers', value: 'best_sellers' },
	{ name: 'Featured', value: 'featured' },
	{ name: 'New Arrivals', value: 'new_arrivals' },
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
		displayName: 'Clearance',
		name: `${prefix}Clearance`,
		type: 'boolean',
		default: false,
		description: 'Whether to keep only clearance items',
		routing: { request: { body: { clearance: '={{ $value || undefined }}' } } },
	},
	{
		displayName: 'Filters (JSON)',
		name: `${prefix}Filters`,
		type: 'json',
		default: '{}',
		placeholder: '{ "license": "Pokemon" }',
		description:
			"Filters as name to value (or a list of up to 5 values), at most 6: license, band, size, gender, product_type, color, rating, plus brand (Hot Topic) or silhouette (BoxLunch). Values come from an earlier answer's facets[].options[].value.",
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
		displayName: 'Max Price',
		name: `${prefix}MaxPrice`,
		type: 'number',
		default: 100,
		typeOptions: { minValue: 0, maxValue: 10000 },
		description: 'Maximum price in USD',
		routing: { request: { body: { max_price: '={{ $value }}' } } },
	},
	{
		displayName: 'Min Price',
		name: `${prefix}MinPrice`,
		type: 'number',
		default: 0,
		typeOptions: { minValue: 0, maxValue: 10000 },
		description: 'Minimum price in USD',
		routing: { request: { body: { min_price: '={{ $value }}' } } },
	},
	{
		displayName: 'Page',
		name: `${prefix}Page`,
		type: 'number',
		default: 1,
		typeOptions: { minValue: 1, maxValue: 500 },
		description: 'Page, from 1',
		routing: { request: { body: { page: '={{ $value }}' } } },
	},
	{
		displayName: 'Page Size',
		name: `${prefix}PageSize`,
		type: 'number',
		default: 20,
		typeOptions: { minValue: 1, maxValue: 120 },
		description: 'Items per page (1-120, default 20)',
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
	{
		displayName: 'Store ID',
		name: `${prefix}StoreId`,
		type: 'string',
		default: '',
		placeholder: '0809',
		description:
			'Only items available for pickup at this store: a 4-digit store ID from Get Stores, same brand',
		routing: { request: { body: { store_id: TEXT } } },
	},
];

const pointOptions = (prefix: string, defaultRadius: number): INodeProperties[] => [
	{
		displayName: 'Latitude',
		name: `${prefix}Latitude`,
		type: 'number',
		default: 0,
		typeOptions: { minValue: -90, maxValue: 90, numberPrecision: 6 },
		description:
			'Instead of a ZIP code: latitude, with Longitude (e.g. for Canadian Hot Topic stores)',
		routing: { request: { body: { latitude: '={{ $value }}' } } },
	},
	{
		displayName: 'Longitude',
		name: `${prefix}Longitude`,
		type: 'number',
		default: 0,
		typeOptions: { minValue: -180, maxValue: 180, numberPrecision: 6 },
		description: 'Longitude, with Latitude',
		routing: { request: { body: { longitude: '={{ $value }}' } } },
	},
	{
		displayName: 'Radius (Miles)',
		name: `${prefix}Radius`,
		type: 'options',
		default: defaultRadius,
		options: [
			{ name: '25', value: 25 },
			{ name: '50', value: 50 },
			{ name: '100', value: 100 },
		],
		description: `The store finder's own choices (default ${defaultRadius})`,
		routing: { request: { body: { radius: '={{ $value }}' } } },
	},
];

export const hottopicOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['hottopic'] } },
		options: [
			{
				name: 'Get Categories',
				value: 'categories',
				action: 'Get hot topic categories',
				description:
					'The site menu: sections and their category links (name, path, URL), each path an input of Get Category. , ,.',
				routing: request('/api/v1/hottopic/categories'),
			},
			{
				name: 'Get Category',
				value: 'category',
				action: 'Get a hot topic category',
				description: `The items of one category (a path from Get Categories: departments, sale and clearance, license and band pages), by path, link or category ID, with the same filters and sorts as Search Products and the breadcrumbs. ${GRID} ${PRICES} A path that is not a category is a charged 404. ${SITE} ${ONE}`,
				routing: request('/api/v1/hottopic/category'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a hot topic product',
				description: `One product (a master, a single item, or one variant by its SKU): price, was price, promotions, rating, stock and ship-to-me status, pre-order window, maximum order quantity, breadcrumbs, licenses, details, options and every variant (SKU, color, size, list price, availability). ${PRICES} A variant's list price is the price before promotions; send a variant SKU as the product ID for its promotional price. A dead ID is a charged 404. ${SITE} ${ONE}`,
				routing: request('/api/v1/hottopic/product'),
			},
			{
				name: 'Get Reviews',
				value: 'reviews',
				action: 'Get hot topic product reviews',
				description: `The newest reviews (up to 8) of one product with its review statistics: total, average, rating distribution, recommend counts and secondary rating averages; each review with rating, title, text, date, recommended, helpful votes, verified purchaser, photos and the brand's response. No reviewer names, nicknames or locations. Slow: answers take 30 to 50 seconds. A dead ID is a charged 404. ${SITE} ${ONE}`,
				routing: request('/api/v1/hottopic/reviews'),
			},
			{
				name: 'Get Search Suggestions',
				value: 'suggestions',
				action: 'Get hot topic search suggestions',
				description:
					"The search box's suggestions for what has been typed (text, the department it is in, and the search it runs). , ,.",
				routing: request('/api/v1/hottopic/suggestions'),
			},
			{
				name: 'Get Store Stock',
				value: 'storeStock',
				action: 'Get hot topic store stock',
				description: `In-store availability of one product at the brand's stores near a US ZIP code or a point (50 miles by default), as the product page's store panel shows it: per store pickup today, ship to store or unavailable, In Stock or Low Stock, ready time, presale and backorder flags, plus counts per status. No unit counts. For apparel, send the variant SKU of one size. ${SITE} ${ONE}`,
				routing: request('/api/v1/hottopic/store-stock'),
			},
			{
				name: 'Get Stores',
				value: 'stores',
				action: 'Get hot topic stores',
				description: `Stores of one brand near a US ZIP code or a point, nearest first: store ID, name, address, business phone, coordinates, distance and hours. Hot Topic lists US and Canadian stores, BoxLunch US stores. ${SITE} ${ONE}`,
				routing: request('/api/v1/hottopic/stores'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search hot topic products',
				description:
					"Keyword search with the site's six sorts and its license, band, size, gender, product type, color, rating, brand (Hot Topic) or silhouette (BoxLunch), clearance, price and pickup-store filters, up to 120 per page. , , , ,.",
				routing: request('/api/v1/hottopic/search'),
			},
		],
		default: 'search',
	},
];

export const hottopicFields: INodeProperties[] = [
	// -- Every operation --
	{
		displayName: 'Brand',
		name: 'hottopicBrand',
		type: 'options',
		default: 'hottopic',
		options: [
			{ name: 'BoxLunch', value: 'boxlunch' },
			{ name: 'Hot Topic', value: 'hottopic' },
		],
		displayOptions: show(ALL_OPS),
		description:
			'Hottopic.com or boxlunch.com. IDs are per brand; a product or category link sets the brand itself.',
		routing: { request: { body: { brand: '={{ $value === "hottopic" ? undefined : $value }}' } } },
	},

	// -- Search Products / Get Search Suggestions --
	{
		displayName: 'Query',
		name: 'hottopicSearchQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'funko',
		displayOptions: show(['search']),
		description: 'Keywords',
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
	{
		displayName: 'Query',
		name: 'hottopicSuggestionsQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'funk',
		displayOptions: show(['suggestions']),
		description: 'What has been typed so far',
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},

	// -- Get Category --
	{
		displayName: 'Path',
		name: 'hottopicCategoryPath',
		type: 'string',
		default: '',
		placeholder: '/toys-collectibles/funko/pop-vinyl/',
		displayOptions: show(['category']),
		description:
			'A category path from Get Categories. Give exactly one of Path, URL or Category ID.',
		routing: { request: { body: { path: TEXT } } },
	},
	{
		displayName: 'URL',
		name: 'hottopicCategoryUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.boxlunch.com/sale/shop-all-clearance/',
		displayOptions: show(['category']),
		description: 'Or a Hot Topic or BoxLunch category link (sets the brand)',
		routing: { request: { body: { url: TEXT } } },
	},
	{
		displayName: 'Category ID',
		name: 'hottopicCategoryId',
		type: 'string',
		default: '',
		placeholder: 'funko-pop',
		displayOptions: show(['category']),
		description: 'Or a category ID',
		routing: { request: { body: { category_id: TEXT } } },
	},
	options('hottopicSearchOptions', ['search'], gridOptions('hottopicSearch')),
	options('hottopicCategoryOptions', ['category'], gridOptions('hottopicCategory')),

	// -- Get Product / Get Store Stock / Get Reviews --
	{
		displayName: 'Product ID',
		name: 'hottopicPid',
		type: 'string',
		default: '',
		placeholder: '36821215',
		displayOptions: show(PRODUCT_OPS),
		description:
			'An 8-digit product ID: the product ID of a search item, a variant SKU from Get Product, or the number in a product link. Give a product ID or a URL.',
		routing: { request: { body: { pid: TEXT } } },
	},
	{
		displayName: 'Product URL',
		name: 'hottopicProductUrl',
		type: 'string',
		default: '',
		displayOptions: show(PRODUCT_OPS),
		description: 'Or a Hot Topic or BoxLunch product link (sets the brand)',
		routing: { request: { body: { url: TEXT } } },
	},

	// -- Get Stores / Get Store Stock --
	{
		displayName: 'ZIP Code',
		name: 'hottopicZip',
		type: 'string',
		default: '',
		placeholder: '60601',
		displayOptions: show(POINT_OPS),
		description:
			'A 5-digit US ZIP code. Or leave empty and set Latitude and Longitude in Additional Options.',
		routing: { request: { body: { zip: TEXT } } },
	},
	options('hottopicStoresOptions', ['stores'], pointOptions('hottopicStores', 25)),
	options('hottopicStoreStockOptions', ['storeStock'], pointOptions('hottopicStoreStock', 50)),
];
