import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['scheels'], operation, ...extra },
});

// Scheels (scheels.com, one US store): US only, USD. 8 operations, 1 credit each. credits_used is the truth. Every
// operation carries a 180s timeout (search, category, brand, reviews and suggestions
// can take 20 to 60 s). Search Products, Get Category and Get Brand offer only the first 24 items of a grid (the site loads
// more as the shopper scrolls), so no page field is offered; the only refinements are the four sorts and On Sale (no
// facet filters). Get Category needs exactly one of Slug or URL (Brand only with a slug); Get Product, Get Reviews and
// Get Store Stock need one of Product ID, SKU or Product URL; Get Store Stock takes several SKUs only with a Product ID
// or URL, and Max Stores only with a ZIP code. SKUs and store numbers are sent as one value, or an array when a
// comma-separated list holds several. The backend checks these (refused inputs: 400, not charged). Country is not
// offered as a field: us is the only market and the default.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 180000, body: {} },
});

const SITE = 'Scheels (scheels.com, one US store), US only, prices in USD.';
const ONE = 'Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit.';
const PRICES = 'Prices are as shown by Scheels; Scavio computes no saving.';
const ROW =
	"product ID, SKU, name, brand, URL, the lowest and highest variant price, the lowest and highest regular price, the site's own sale and promotional sale flags, rating, review count, category, the site's own badge, colors and variants (SKU, color, in-stock and sale flags)";
const GRID = `the first 24 items of the grid in the site's own order (the site loads further items as the shopper scrolls, which is not offered; use a sort or On Sale to reach other items), with the total (the site's own count), has more and the sorts; one row per item (${ROW}). The site's other filters are not offered`;
const SLOW =
	'This page can take 20 to 60 seconds; some calls fail at the source after a retry and are not charged.';
const PRODUCT_OPS = ['product', 'reviews', 'storeStock'];

const TEXT = '={{ String($value).trim() || undefined }}';
// A comma-separated list sent as one value, or as an array when it holds several. Empty: not sent.
const LIST =
	'={{ (() => { const out = String($value ?? "").split(",").map((s) => s.trim()).filter(Boolean); return out.length > 1 ? out : out[0]; })() }}';

const SORTS = [
	{ name: 'Most Popular', value: 'most_popular' },
	{ name: 'Newest', value: 'newest' },
	{ name: 'Price: High to Low', value: 'price_desc' },
	{ name: 'Price: Low to High', value: 'price_asc' },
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
		displayName: 'On Sale',
		name: `${prefix}OnSale`,
		type: 'boolean',
		default: false,
		description: "Whether to show only the items the site flags as on sale (its own On Sale refinement)",
		routing: { request: { body: { on_sale: '={{ $value || undefined }}' } } },
	},
	{
		displayName: 'Sort',
		name: `${prefix}Sort`,
		type: 'options',
		default: 'most_popular',
		options: SORTS,
		description: "One of the site's four sorts (most popular by default)",
		routing: { request: { body: { sort: '={{ $value }}' } } },
	},
];

export const scheelsOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['scheels'] } },
		options: [
			{
				name: 'Get Brand',
				value: 'brand',
				action: 'Get scheels brand products',
				description: `The items of one brand's page by its name, across the store or within one category, sorted and refined like Search Products: ${GRID}. ${PRICES} A brand without a page is a charged 404. ${SLOW} ${SITE} ${ONE}`,
				routing: request('/api/v1/scheels/brand'),
			},
			{
				name: 'Get Category',
				value: 'category',
				action: 'Get scheels category products',
				description: `The items of one category page by slug or link, optionally one brand within it, sorted and refined like Search Products: ${GRID}. ${PRICES} A slug without a page is a charged 404; a category the site has moved answers a 404 naming its new address. ${SLOW} ${SITE} ${ONE}`,
				routing: request('/api/v1/scheels/category'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a scheels product',
				description: `One product by product ID, SKU or link as its page shows it: product ID, name, brand, URL, category, gender, age group, the lowest and highest variant price, sale flag, order limit, HSA / FSA and Prop 65 flags, restricted states, the ships-from-vendor flag and vendor ship days, signature and return flags, the site's own social proof and callout labels, specifications, features and every variant (SKU, UPC, color, size, width, options, price, list price, sale flag, online in-stock flag, the site's own exact online units, coming-soon flag, release date, badge, URL, image and the requested flag). Online units are Scheels' own figures, never derived by Scavio. ${PRICES} Product questions and answers are not returned. Units per store: Get Store Stock. An unknown ID or SKU is a charged 404. ${SITE} ${ONE}`,
				routing: request('/api/v1/scheels/product'),
			},
			{
				name: 'Get Reviews',
				value: 'reviews',
				action: 'Get scheels reviews',
				description: `A product's review rollup (rating, review count, the 1-5 star breakdown, the averages of its rating dimensions such as Sizing, Value or Quality, and the incentivized, question, answer and comment counts; it can cover every color of the style) and the reviews its page shows in one visit: the first 3, then 20 more for each of up to 3 presses of Show More, so up to 63, in the widget's own order (rating, title, text, date, purchase date, recommended, incentivized and staff flags, helpful and not helpful votes, dimensions and photo count), with the short buyer comments. Later reviews are not offered. Reviewer and commenter names are never returned, nor the widget's AI-written summary; ratings and texts are as shown by Scheels. ${SLOW} ${SITE} ${ONE}`,
				routing: request('/api/v1/scheels/reviews'),
			},
			{
				name: 'Get Search Suggestions',
				value: 'suggestions',
				action: 'Get scheels search suggestions',
				description: `The searches and products the site's search box suggests for a few letters, in its own order. Send a search to Search Products and a product's SKU to Get Product. Each product carries its ${ROW}. ${PRICES} ${SLOW} ${SITE} ${ONE}`,
				routing: request('/api/v1/scheels/suggestions'),
			},
			{
				name: 'Get Store Stock',
				value: 'storeStock',
				action: 'Get scheels store stock',
				description: `The site's own exact units of each variant of a product at each Scheels store, from the product page: per variant its SKU, UPC, color, size, width, price, online in-stock flag, online units and the stores (store number, name, state, units, in-stock and low-stock flags, distance) with their count, plus the site's other stock channels (such as a banquet table, Scheels Hardware or Canada availability, never counted as stores), and the matching stores with their map points. Units are Scheels' own figures exactly as given, never derived or totalled by Scavio; state is as the store's stock record gives it (Wichita's reads WI). Filter by SKU, store number, state or the stores nearest a US ZIP code (distance computed by Scavio). An unknown ID or SKU is a charged 404. ${SITE} ${ONE}`,
				routing: request('/api/v1/scheels/store-stock'),
			},
			{
				name: 'Get Stores',
				value: 'stores',
				action: 'Get scheels stores',
				description: `Every Scheels store as the site lists it, by state or nearest first from a US ZIP code: store number, name, address, city, state, postal code, latitude, longitude, published phone and curbside phone, time zone, weekly hours, coming-soon and closed flags, the site's own pickup, ship to store and same day flags, its pickup notes and, with a ZIP code, the distance computed by Scavio. Send a store number to Get Store Stock. ${SITE} ${ONE}`,
				routing: request('/api/v1/scheels/stores'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search scheels products',
				description: `Keyword search with the site's four sorts (most popular, newest, price low to high and high to low) and its On Sale refinement: ${GRID}. Send a product ID or SKU to Get Product. ${PRICES} ${SLOW} ${SITE} ${ONE}`,
				routing: request('/api/v1/scheels/search'),
			},
		],
		default: 'search',
	},
];

export const scheelsFields: INodeProperties[] = [
	// -- Search Products --
	{
		displayName: 'Query',
		name: 'scheelsSearchQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'yeti cooler',
		displayOptions: show(['search']),
		description: 'Keywords to search for',
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
	options('scheelsSearchOptions', ['search'], gridOptions('scheelsSearch')),

	// -- Get Category --
	{
		displayName: 'Slug',
		name: 'scheelsCategorySlug',
		type: 'string',
		default: '',
		placeholder: 'fishing-reels',
		displayOptions: show(['category']),
		description:
			"A category page's slug as the site links it after /c/, such as running-shoes or fishing-reels, given instead of a URL",
		routing: { request: { body: { slug: TEXT } } },
	},
	{
		displayName: 'URL',
		name: 'scheelsCategoryUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.scheels.com/c/running-shoes',
		displayOptions: show(['category']),
		description:
			'Or a category link on scheels.com, whose brand, on-sale part and sort are kept unless you set your own',
		routing: { request: { body: { url: TEXT } } },
	},
	options('scheelsCategoryOptions', ['category'], [
		{
			displayName: 'Brand',
			name: 'scheelsCategoryBrand',
			type: 'string',
			default: '',
			placeholder: 'HOKA',
			description: 'With a slug, only this brand in the category (not with a URL)',
			routing: { request: { body: { brand: TEXT } } },
		},
		...gridOptions('scheelsCategory'),
	]),

	// -- Get Brand --
	{
		displayName: 'Brand',
		name: 'scheelsBrand',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'YETI',
		displayOptions: show(['brand']),
		description: 'A brand name as the site shows it, such as YETI, Carhartt or The North Face',
		routing: { request: { body: { brand: '={{ String($value).trim() }}' } } },
	},
	options('scheelsBrandOptions', ['brand'], [
		{
			displayName: 'Category',
			name: 'scheelsBrandCategory',
			type: 'string',
			default: '',
			placeholder: 'drinkware',
			description: 'A category slug to show the brand within that category (across the store by default)',
			routing: { request: { body: { category: TEXT } } },
		},
		...gridOptions('scheelsBrand'),
	]),

	// -- Get Product, Get Reviews, Get Store Stock --
	{
		displayName: 'Product ID',
		name: 'scheelsProductId',
		type: 'string',
		default: '',
		placeholder: '35481-104050',
		displayOptions: show(PRODUCT_OPS),
		description: 'The product ID as the site writes it, from a search or listing row, given instead of a SKU or URL',
		routing: { request: { body: { product_id: TEXT } } },
	},
	{
		displayName: 'SKU',
		name: 'scheelsSku',
		type: 'string',
		default: '',
		placeholder: '19277618041',
		displayOptions: show(['product', 'reviews']),
		description: "Or a variant's SKU from Get Product or a search row, which also marks that variant",
		routing: { request: { body: { sku: TEXT } } },
	},
	{
		displayName: 'Product URL',
		name: 'scheelsProductUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.scheels.com/p/35481-104050',
		displayOptions: show(PRODUCT_OPS),
		description: 'Or a product link on scheels.com',
		routing: { request: { body: { url: TEXT } } },
	},

	// -- Get Store Stock --
	{
		displayName: 'SKUs',
		name: 'scheelsStockSku',
		type: 'string',
		default: '',
		placeholder: '19277618041',
		displayOptions: show(['storeStock']),
		description:
			'One SKU alone names the product, or with a product ID or URL a comma-separated list of up to 50 SKUs to show (every variant by default)',
		routing: { request: { body: { sku: LIST } } },
	},
	options('scheelsStockOptions', ['storeStock'], [
		{
			displayName: 'In Stock Only',
			name: 'scheelsStockInStockOnly',
			type: 'boolean',
			default: false,
			description: 'Whether to show only the stores with units in stock',
			routing: { request: { body: { in_stock_only: '={{ $value || undefined }}' } } },
		},
		{
			displayName: 'Max Stores',
			name: 'scheelsStockMaxStores',
			type: 'number',
			default: 5,
			typeOptions: { minValue: 1, maxValue: 50 },
			description: 'With a ZIP code, how many of the nearest stores to show, 1 to 50 (5 by default)',
			routing: { request: { body: { max_stores: '={{ $value }}' } } },
		},
		{
			displayName: 'State',
			name: 'scheelsStockState',
			type: 'string',
			default: '',
			placeholder: 'ND',
			description: "Only stores in this state, a 2-letter code as the store's stock record gives it",
			routing: { request: { body: { state: TEXT } } },
		},
		{
			displayName: 'Store Numbers',
			name: 'scheelsStockStores',
			type: 'string',
			default: '',
			placeholder: '064',
			description: 'Only these store numbers from Get Stores, comma-separated, up to 50',
			routing: { request: { body: { store: LIST } } },
		},
		{
			displayName: 'ZIP Code',
			name: 'scheelsStockZip',
			type: 'string',
			default: '',
			placeholder: '58103',
			description: 'Only the stores nearest to this 5-digit US ZIP code, nearest first',
			routing: { request: { body: { zip: TEXT } } },
		},
	]),

	// -- Get Stores --
	options('scheelsStoresOptions', ['stores'], [
		{
			displayName: 'State',
			name: 'scheelsStoresState',
			type: 'string',
			default: '',
			placeholder: 'ND',
			description: 'Only stores in this state, a 2-letter code',
			routing: { request: { body: { state: TEXT } } },
		},
		{
			displayName: 'ZIP Code',
			name: 'scheelsStoresZip',
			type: 'string',
			default: '',
			placeholder: '58103',
			description: 'A 5-digit US ZIP code to list the stores nearest first, with their distance',
			routing: { request: { body: { zip: TEXT } } },
		},
	]),

	// -- Get Search Suggestions --
	{
		displayName: 'Query',
		name: 'scheelsSuggestionsQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'yet',
		displayOptions: show(['suggestions']),
		description: "The letters typed into the site's search box, at least 2",
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
];
