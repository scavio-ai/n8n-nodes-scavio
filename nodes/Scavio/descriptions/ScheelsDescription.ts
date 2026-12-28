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
				description: "The items of one brand's page by its name, across the store or within one category",
				routing: request('/api/v1/scheels/brand'),
			},
			{
				name: 'Get Category',
				value: 'category',
				action: 'Get scheels category products',
				description: 'The items of one category page by slug or link',
				routing: request('/api/v1/scheels/category'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a scheels product',
				description: 'One product by product ID, SKU or link',
				routing: request('/api/v1/scheels/product'),
			},
			{
				name: 'Get Reviews',
				value: 'reviews',
				action: 'Get scheels reviews',
				description: "A product's review rollup and the reviews its page shows in one visit",
				routing: request('/api/v1/scheels/reviews'),
			},
			{
				name: 'Get Search Suggestions',
				value: 'suggestions',
				action: 'Get scheels search suggestions',
				description: "The searches and products the site's search box suggests for a few letters",
				routing: request('/api/v1/scheels/suggestions'),
			},
			{
				name: 'Get Store Stock',
				value: 'storeStock',
				action: 'Get scheels store stock',
				description: "The site's own exact units of each variant of a product at each Scheels store",
				routing: request('/api/v1/scheels/store-stock'),
			},
			{
				name: 'Get Stores',
				value: 'stores',
				action: 'Get scheels stores',
				description: 'Every Scheels store, by state or nearest a ZIP code',
				routing: request('/api/v1/scheels/stores'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search scheels products',
				description: "Keyword search with the site's four sorts and its On Sale refinement",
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
