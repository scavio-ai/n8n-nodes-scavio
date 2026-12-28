import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['williamssonoma'], operation, ...extra },
});

// Williams-Sonoma, Inc. brands (Williams Sonoma, Pottery Barn, Pottery Barn Kids, Pottery Barn Teen, West Elm,
// Rejuvenation, Mark and Graham), 12 operations: 1 credit each, Search Products and Get Category Products 5;
// credits_used is the truth. US in USD; Canada (CAD) on Get Product only. Each operation offers only the brands the
// backend serves on it; a product link sets its own brand, so Brand is left out when a link is given. Product pages
// take up to 50 s and listings and reviews up to 60 s, so every operation carries a 180s timeout.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 180000 },
});

const byName = (a: INodeProperties, b: INodeProperties) =>
	a.displayName.localeCompare(b.displayName);
const sorted = (options: INodeProperties[]) => options.sort(byName);

const ALL_BRANDS = [
	{ name: 'Mark and Graham', value: 'mark_and_graham' },
	{ name: 'Pottery Barn', value: 'pottery_barn' },
	{ name: 'Pottery Barn Kids', value: 'pottery_barn_kids' },
	{ name: 'Pottery Barn Teen', value: 'pottery_barn_teen' },
	{ name: 'Rejuvenation', value: 'rejuvenation' },
	{ name: 'West Elm', value: 'west_elm' },
	{ name: 'Williams Sonoma', value: 'williams_sonoma' },
];
const STORE_BRANDS = ALL_BRANDS.filter((b) => b.value !== 'mark_and_graham');
const SEARCH_BRANDS = ALL_BRANDS.filter((b) => b.value === 'pottery_barn' || b.value === 'williams_sonoma');

const isUrl = (param: string) => `/^https?:/i.test(String($parameter["${param}"] ?? "").trim())`;
const trimmed = 'String($value).trim()';
const optionalText = `={{ ${trimmed} === "" ? undefined : ${trimmed} }}`;
// Comma-separated values sent as a list.
const splitList = '={{ String($value).split(",").map(s => s.trim()).filter(Boolean) }}';

/** A Brand field. Left out of the request when the operation's product field holds a link (the link sets the brand). */
const brandField = (
	name: string,
	operation: string,
	options: Array<{ name: string; value: string }>,
	description: string,
	productParam?: string,
): INodeProperties => ({
	displayName: 'Brand',
	name,
	type: 'options',
	required: true,
	default: 'williams_sonoma',
	options,
	displayOptions: show([operation]),
	routing: {
		request: {
			body: { brand: productParam ? `={{ ${isUrl(productParam)} ? undefined : $value }}` : '={{ $value }}' },
		},
	},
	description,
});

/** A product ID or brand-site product link: an https link goes to url, anything else to product. */
const productField = (name: string, operation: string, fixedBrand?: string): INodeProperties => ({
	displayName: 'Product ID or URL',
	name,
	type: 'string',
	required: true,
	default: '',
	placeholder: 'gabrielle-upholstered-sofa',
	displayOptions: show([operation]),
	routing: {
		request: {
			body: {
				product: `={{ /^https?:/i.test(${trimmed}) ? undefined : ${trimmed} }}`,
				url: `={{ /^https?:/i.test(${trimmed}) ? ${trimmed} : undefined }}`,
				...(fixedBrand ? { brand: `={{ /^https?:/i.test(${trimmed}) ? undefined : "${fixedBrand}" }}` } : {}),
			},
		},
	},
	description:
		'The product ID (the part after /products/ in a product link; product_id from Search Products or Get Category Products) or the product link on the brand site',
});

const zipField = (name: string, operation: string, required: boolean, description: string): INodeProperties => ({
	displayName: 'ZIP Code',
	name,
	type: 'string',
	required,
	default: '',
	placeholder: '94103',
	displayOptions: show([operation]),
	routing: { request: { body: { zip: required ? `={{ ${trimmed} }}` : optionalText } } },
	description,
});

const pointOptions = (prefix: string, defaultRadius: number): INodeProperties[] => [
	{
		displayName: 'Latitude',
		name: `${prefix}Latitude`,
		type: 'number',
		default: 0,
		typeOptions: { minValue: -90, maxValue: 90, numberPrecision: 6 },
		description: 'Latitude (with Longitude), instead of ZIP Code. Leave ZIP Code empty when you set it.',
		routing: { request: { body: { latitude: '={{ $value }}' } } },
	},
	{
		displayName: 'Longitude',
		name: `${prefix}Longitude`,
		type: 'number',
		default: 0,
		typeOptions: { minValue: -180, maxValue: 180, numberPrecision: 6 },
		description: 'Longitude (with Latitude)',
		routing: { request: { body: { longitude: '={{ $value }}' } } },
	},
	{
		displayName: 'Radius (Miles)',
		name: `${prefix}Radius`,
		type: 'number',
		default: defaultRadius,
		typeOptions: { minValue: 1, maxValue: 200 },
		description: `Radius in miles, 1 to 200 (default ${defaultRadius})`,
		routing: { request: { body: { radius: `={{ $value === ${defaultRadius} ? undefined : $value }}` } } },
	},
];

export const williamssonomaOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['williamssonoma'] } },
		options: [
			{
				name: 'Find Stores',
				value: 'stores',
				action: 'Find williams sonoma stores',
				description: 'US stores of the Williams-Sonoma brands',
				routing: request('/api/v1/williamssonoma/stores'),
			},
			{
				name: 'Get Categories',
				value: 'categories',
				action: 'Get williams sonoma categories',
				description: 'The category tree of one Williams-Sonoma brand',
				routing: request('/api/v1/williamssonoma/categories'),
			},
			{
				name: 'Get Category Products',
				value: 'category',
				action: 'Get williams sonoma category products',
				description: 'One Pottery Barn category listing by path or link (US)',
				routing: request('/api/v1/williamssonoma/category'),
			},
			{
				name: 'Get Configurator',
				value: 'configurator',
				action: 'Get a williams sonoma furniture configurator',
				description: 'The fabric configurator of a made-to-order Pottery Barn piece',
				routing: request('/api/v1/williamssonoma/configurator'),
			},
			{
				name: 'Get Delivery Estimate',
				value: 'deliveryEstimate',
				action: 'Get a williams sonoma delivery estimate',
				description: 'Standard-delivery dates to a US ZIP code for every SKU of one product',
				routing: request('/api/v1/williamssonoma/delivery-estimate'),
			},
			{
				name: 'Get Floor Samples',
				value: 'floorSamples',
				action: 'Get williams sonoma floor samples',
				description: 'The US stores showing one furniture piece on their floor',
				routing: request('/api/v1/williamssonoma/floor-samples'),
			},
			{
				name: 'Get Online Stock',
				value: 'stock',
				action: 'Get williams sonoma online stock',
				description: 'Online stock ranges per SKU of one product',
				routing: request('/api/v1/williamssonoma/stock'),
			},
			{
				name: 'Get Popular Searches',
				value: 'popularSearches',
				action: 'Get williams sonoma popular searches',
				description: "The day's most searched terms on one brand",
				routing: request('/api/v1/williamssonoma/popular-searches'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a williams sonoma product',
				description: 'One product of a Williams-Sonoma brand',
				routing: request('/api/v1/williamssonoma/product'),
			},
			{
				name: 'Get Reviews',
				value: 'reviews',
				action: 'Get williams sonoma product reviews',
				description: 'Customer reviews of one Williams Sonoma product (US)',
				routing: request('/api/v1/williamssonoma/reviews'),
			},
			{
				name: 'Get Store Pickup',
				value: 'storePickup',
				action: 'Get williams sonoma store pickup',
				description: 'Store pickup per SKU and store',
				routing: request('/api/v1/williamssonoma/store-pickup'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search williams sonoma products',
				description: 'Search Williams Sonoma or Pottery Barn by keyword (US)',
				routing: request('/api/v1/williamssonoma/search'),
			},
		],
		default: 'product',
	},
];

export const williamssonomaFields: INodeProperties[] = [
	// -- Brand --
	brandField('wsProductBrand', 'product', ALL_BRANDS, 'The brand. Canada serves Williams Sonoma, Pottery Barn and West Elm. Left out when Product ID or URL is a link.', 'wsProductId'),
	brandField('wsDeliveryBrand', 'deliveryEstimate', ALL_BRANDS, 'The brand. Left out when Product ID, URL or SKUs is a link.', 'wsDeliveryTarget'),
	brandField('wsStockBrand', 'stock', ALL_BRANDS, 'The brand. Left out when Product ID or URL is a link.', 'wsStockProductId'),
	brandField('wsPickupBrand', 'storePickup', STORE_BRANDS, 'The brand (every brand with stores)'),
	brandField('wsFloorBrand', 'floorSamples', STORE_BRANDS, 'The brand (every brand with stores). Left out when Product ID, URL or SKU is a link.', 'wsFloorTarget'),
	brandField('wsCategoriesBrand', 'categories', ALL_BRANDS, 'The brand'),
	brandField('wsSearchBrand', 'search', SEARCH_BRANDS, 'Williams Sonoma or Pottery Barn (West Elm search is not served)'),
	brandField('wsPopularBrand', 'popularSearches', ALL_BRANDS, 'The brand'),

	// -- Get Product, Get Online Stock, Get Reviews --
	productField('wsProductId', 'product'),
	productField('wsStockProductId', 'stock'),
	productField('wsReviewsProductId', 'reviews', 'williams_sonoma'),

	// -- Get Configurator --
	{
		displayName: 'Base SKU, Product ID or URL',
		name: 'wsConfiguratorTarget',
		type: 'string',
		required: true,
		default: '',
		placeholder: '4889446',
		displayOptions: show(['configurator']),
		routing: {
			request: {
				body: {
					base_sku: `={{ /^\\d+$/.test(${trimmed}) ? ${trimmed} : undefined }}`,
					url: `={{ /^https?:/i.test(${trimmed}) ? ${trimmed} : undefined }}`,
					product: `={{ /^\\d+$/.test(${trimmed}) || /^https?:/i.test(${trimmed}) ? undefined : ${trimmed} }}`,
					brand: `={{ /^https?:/i.test(${trimmed}) ? undefined : "pottery_barn" }}`,
				},
			},
		},
		description:
			'A Pottery Barn configurator base SKU (digits, configurator_base_skus from Get Product), a product ID, or a potterybarn.com product link',
	},

	// -- Get Delivery Estimate --
	{
		displayName: 'Product ID, URL or SKUs',
		name: 'wsDeliveryTarget',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'gabrielle-upholstered-sofa',
		displayOptions: show(['deliveryEstimate']),
		routing: {
			request: {
				body: {
					skus: `={{ /^[\\d,\\s]+$/.test(${trimmed}) ? ${trimmed}.split(",").map(s => s.trim()).filter(Boolean) : undefined }}`,
					url: `={{ /^https?:/i.test(${trimmed}) ? ${trimmed} : undefined }}`,
					product: `={{ /^[\\d,\\s]+$/.test(${trimmed}) || /^https?:/i.test(${trimmed}) ? undefined : ${trimmed} }}`,
				},
			},
		},
		description:
			'A product ID or product link (every SKU of the product), or up to 20 SKU IDs separated by commas (skus from Get Product)',
	},
	zipField('wsDeliveryZip', 'deliveryEstimate', true, 'The US ZIP code to deliver to'),

	// -- Get Store Pickup --
	{
		displayName: 'SKUs',
		name: 'wsPickupSkus',
		type: 'string',
		required: true,
		default: '',
		placeholder: '1468824,2600435',
		displayOptions: show(['storePickup']),
		routing: { request: { body: { skus: splitList } } },
		description: 'Up to 20 SKU IDs separated by commas (skus from Get Product)',
	},
	{
		displayName: 'Store Codes',
		name: 'wsPickupStores',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'ST:0859,ST:6016',
		displayOptions: show(['storePickup']),
		routing: { request: { body: { stores: splitList } } },
		description: 'Up to 10 store codes separated by commas (pickup_location_code from Find Stores)',
	},

	// -- Find Stores --
	zipField('wsStoresZip', 'stores', false, 'A US ZIP code. Leave empty to search by Latitude and Longitude (Additional Options).'),

	// -- Get Floor Samples --
	{
		displayName: 'Product ID, URL or SKU',
		name: 'wsFloorTarget',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'gabrielle-upholstered-sofa',
		displayOptions: show(['floorSamples']),
		routing: {
			request: {
				body: {
					sku: `={{ /^\\d+$/.test(${trimmed}) ? ${trimmed} : undefined }}`,
					url: `={{ /^https?:/i.test(${trimmed}) ? ${trimmed} : undefined }}`,
					product: `={{ /^\\d+$/.test(${trimmed}) || /^https?:/i.test(${trimmed}) ? undefined : ${trimmed} }}`,
				},
			},
		},
		description: 'A product ID, a product link, or one SKU ID (digits, from Get Product)',
	},
	zipField('wsFloorZip', 'floorSamples', false, 'A US ZIP code. Leave empty to search by Latitude and Longitude (Additional Options).'),

	// -- Get Category Products --
	{
		displayName: 'Category Path or URL',
		name: 'wsCategoryPath',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'furniture/sofas',
		displayOptions: show(['category']),
		routing: {
			request: {
				body: {
					path: `={{ /^https?:/i.test(${trimmed}) ? undefined : ${trimmed} }}`,
					url: `={{ /^https?:/i.test(${trimmed}) ? ${trimmed} : undefined }}`,
					brand: 'pottery_barn',
				},
			},
		},
		description:
			'A Pottery Barn category path under /shop/ (path from Get Categories, e.g. furniture/sofas or a sale path) or a potterybarn.com category link',
	},

	// -- Search Products --
	{
		displayName: 'Query',
		name: 'wsQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'chef knife',
		displayOptions: show(['search']),
		routing: { request: { body: { query: `={{ ${trimmed} }}` } } },
		description: 'Search keywords (1 to 100 characters)',
	},

	// -- Additional Options --
	{
		displayName: 'Additional Options',
		name: 'wsProductOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['product']),
		options: [
			{
				displayName: 'Market',
				name: 'wsProductMarket',
				type: 'options',
				default: 'us',
				options: [
					{ name: 'Canada (CAD)', value: 'ca' },
					{ name: 'United States (USD)', value: 'us' },
				],
				description:
					"The brand's US site (default) or Canadian site in English (Williams Sonoma, Pottery Barn and West Elm). A product link sets its own market.",
				routing: { request: { body: { market: '={{ $value === "us" ? undefined : $value }}' } } },
			},
		],
	},
	{
		displayName: 'Additional Options',
		name: 'wsStockOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['stock']),
		options: sorted([
			{
				displayName: 'SKUs',
				name: 'wsStockSkus',
				type: 'string',
				default: '',
				placeholder: '1468824',
				description: 'Limit the answer to these SKU IDs of the product (up to 20, separated by commas)',
				routing: { request: { body: { skus: splitList } } },
			},
			{
				displayName: 'ZIP Code',
				name: 'wsStockZip',
				type: 'string',
				default: '',
				placeholder: '10001',
				description: 'US ZIP code for the regional in-stock lists (default 10001). The unit ranges are national.',
				routing: { request: { body: { zip: optionalText } } },
			},
		]),
	},
	{
		displayName: 'Additional Options',
		name: 'wsStoresOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['stores']),
		options: sorted([
			{
				displayName: 'Brands',
				name: 'wsStoresBrands',
				type: 'multiOptions',
				default: [],
				options: STORE_BRANDS,
				description: 'Brands to list (default every brand with stores)',
				routing: {
					request: { body: { brands: '={{ $value.length ? $value : undefined }}' } },
				},
			},
			{
				displayName: 'Include Outlets',
				name: 'wsStoresOutlets',
				type: 'boolean',
				default: false,
				description: 'Whether to include outlet stores',
				routing: { request: { body: { include_outlets: '={{ $value ? true : undefined }}' } } },
			},
			...pointOptions('wsStores', 25),
		]),
	},
	{
		displayName: 'Additional Options',
		name: 'wsFloorOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['floorSamples']),
		options: sorted(pointOptions('wsFloor', 50)),
	},
	{
		displayName: 'Additional Options',
		name: 'wsCategoriesOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['categories']),
		options: [
			{
				displayName: 'Category',
				name: 'wsCategoriesCategory',
				type: 'string',
				default: '',
				placeholder: 'furniture',
				description: 'A top-level category ID: the answer is its full subtree',
				routing: { request: { body: { category: optionalText } } },
			},
		],
	},
	{
		displayName: 'Additional Options',
		name: 'wsCategoryOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['category']),
		options: [
			{
				displayName: 'Sort',
				name: 'wsCategorySort',
				type: 'options',
				default: 'featured',
				options: [
					{ name: 'Best Selling', value: 'best_selling' },
					{ name: 'Featured', value: 'featured' },
					{ name: 'Newest', value: 'newest' },
					{ name: 'Price: High to Low', value: 'price_desc' },
					{ name: 'Price: Low to High', value: 'price_asc' },
				],
				description: "The site's category sort",
				routing: { request: { body: { sort: '={{ $value === "featured" ? undefined : $value }}' } } },
			},
		],
	},
	{
		displayName: 'Additional Options',
		name: 'wsReviewsOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['reviews']),
		options: [
			{
				displayName: 'Page',
				name: 'wsReviewsPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 5 },
				description: 'Reviews page, 1 to 5: page 1 holds 8 reviews, every later page 30',
				routing: { request: { body: { page: '={{ $value === 1 ? undefined : $value }}' } } },
			},
		],
	},
];
