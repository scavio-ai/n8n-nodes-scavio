import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['belk'], operation, ...extra },
});

// Belk (belk.com, the US Southern department store), 10 operations, billed on actual cost; credits_used is the truth.
// US only, USD. The backend answers inside a 90 s client timeout (retries included), so every operation carries 120s.
const request = (url: string, emptyBody = false) => ({
	request: { method: 'POST' as const, url, timeout: 120000, ...(emptyBody ? { body: {} } : {}) },
});

const byName = (a: INodeProperties, b: INodeProperties) =>
	a.displayName.localeCompare(b.displayName);
const sorted = (options: INodeProperties[]) => options.sort(byName);

/** A comma-separated list as an array, or undefined when empty. */
const list = (v = '$value') =>
	`={{ (() => { const a = String(${v} ?? "").split(",").map((s) => s.trim()).filter(Boolean); return a.length ? (a.length === 1 ? a[0] : a) : undefined; })() }}`;

const listOption = (displayName: string, name: string, key: string, placeholder: string, description: string): INodeProperties => ({
	displayName,
	name,
	type: 'string',
	default: '',
	placeholder,
	description,
	routing: { request: { body: { [key]: list() } } },
});

const promotionOption = (name: string): INodeProperties => ({
	displayName: 'Sales Promotion',
	name,
	type: 'multiOptions',
	default: [],
	options: [
		{ name: 'Belk Market (Marketplace)', value: 'belk_market' },
		{ name: 'Clearance', value: 'clearance' },
		{ name: 'Doorbusters', value: 'doorbusters' },
		{ name: 'Sale Items', value: 'sale' },
		{ name: 'Super Buys', value: 'super_buys' },
		{ name: "Today's Offers", value: 'todays_offers' },
	],
	description: "Items in Belk's Sales & Promotions; several match any of them",
	routing: { request: { body: { sales_promotion: '={{ $value && $value.length ? $value : undefined }}' } } },
});

/** The sorts, filters and paging shared by Search, Get Category Products and Get Deals. */
const gridOptions = (prefix: string, withPromotion: boolean): INodeProperties[] =>
	sorted([
		listOption('Brand', `${prefix}Brand`, 'brand', 'Calvin Klein, Michael Kors', 'Brands as the Brand facet spells them, comma-separated; several match any of them'),
		listOption('Color', `${prefix}Color`, 'color', 'Red', 'Colour groups (the Color facet: Black, Blue, Red ...), comma-separated'),
		listOption('Coupon Code', `${prefix}Coupon`, 'coupon_code', 'BFISHERE', 'Items a Belk coupon applies to (the Coupon Eligible facet), comma-separated'),
		listOption('Size', `${prefix}Size`, 'size', "Women's Regular/10", 'Sizes as group/size from the size facets (hierarchical_sizes values), comma-separated'),
		{
			displayName: 'Filters (JSON)',
			name: `${prefix}Filters`,
			type: 'json',
			default: '{}',
			description:
				'Any other facet from a previous answer\'s facets: its ID to one value or a list, up to 8, e.g. {"Gender": "Women", "Occasion": "Casual"}',
			routing: {
				request: {
					body: {
						filters:
							'={{ (() => { const f = typeof $value === "string" ? JSON.parse($value || "{}") : $value; return f && Object.keys(f).length ? f : undefined; })() }}',
					},
				},
			},
		},
		{
			displayName: 'Free Pickup Store ID',
			name: `${prefix}PickupStore`,
			type: 'string',
			default: '',
			placeholder: '452',
			description: 'Items available for free store pickup at this Belk store (store_id from Get Stores)',
			routing: { request: { body: { pickup_store_id: '={{ String($value).trim() || undefined }}' } } },
		},
		{
			displayName: 'Max Price',
			name: `${prefix}MaxPrice`,
			type: 'number',
			default: 0,
			typeOptions: { minValue: 0, numberPrecision: 2 },
			description: 'Maximum price in USD (0 = no maximum)',
			routing: { request: { body: { max_price: '={{ $value > 0 ? $value : undefined }}' } } },
		},
		{
			displayName: 'Min Discount',
			name: `${prefix}MinDiscount`,
			type: 'options',
			default: 0,
			options: [
				{ name: 'Any', value: 0 },
				{ name: '20% Off or More', value: 20 },
				{ name: '30% Off or More', value: 30 },
				{ name: '40% Off or More', value: 40 },
				{ name: '50% Off or More', value: 50 },
				{ name: '60% Off or More', value: 60 },
				{ name: '70% Off or More', value: 70 },
				{ name: '80% Off or More', value: 80 },
			],
			description: "Items at least this percent off (Belk's discount bands)",
			routing: { request: { body: { min_discount: '={{ $value > 0 ? $value : undefined }}' } } },
		},
		{
			displayName: 'Min Price',
			name: `${prefix}MinPrice`,
			type: 'number',
			default: 0,
			typeOptions: { minValue: 0, numberPrecision: 2 },
			description: 'Minimum price in USD (0 = no minimum)',
			routing: { request: { body: { min_price: '={{ $value > 0 ? $value : undefined }}' } } },
		},
		{
			displayName: 'Page',
			name: `${prefix}Page`,
			type: 'number',
			default: 1,
			typeOptions: { minValue: 1, maxValue: 200 },
			description: 'Page, 1 to 200 (60 items a page)',
			routing: { request: { body: { page: '={{ $value > 1 ? $value : undefined }}' } } },
		},
		{
			displayName: 'Sort',
			name: `${prefix}Sort`,
			type: 'options',
			default: 'relevance',
			options: [
				{ name: 'Discount (Highest % Off)', value: 'discount' },
				{ name: 'Doorbusters First', value: 'doorbusters_first' },
				{ name: 'Newest', value: 'newest' },
				{ name: 'Price: High to Low', value: 'price_high_to_low' },
				{ name: 'Price: Low to High', value: 'price_low_to_high' },
				{ name: 'Relevance', value: 'relevance' },
				{ name: 'Top Rated', value: 'top_rated' },
			],
			description: "Belk's 7 sorts",
			routing: { request: { body: { sort: '={{ $value === "relevance" ? undefined : $value }}' } } },
		},
		...(withPromotion ? [promotionOption(`${prefix}Promotion`)] : []),
	]);

/** A Belk product id or a belk.com product link. */
const productField = (name: string, operation: string): INodeProperties => ({
	displayName: 'Product ID or URL',
	name,
	type: 'string',
	required: true,
	default: '',
	placeholder: '18000269151219',
	displayOptions: show([operation]),
	routing: {
		request: {
			body: {
				product_id: '={{ /^https?:/i.test(String($value).trim()) ? undefined : String($value).trim() }}',
				url: '={{ /^https?:/i.test(String($value).trim()) ? String($value).trim() : undefined }}',
			},
		},
	},
	description:
		'A Belk product ID (the item ID from a listing, or the part before .html in a product link) or a belk.com product link',
});

export const belkOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['belk'] } },
		options: [
			{
				name: 'Get Categories',
				value: 'categories',
				action: 'Get belk categories',
				description: 'The Belk department menu',
				routing: request('/api/v1/belk/categories', true),
			},
			{
				name: 'Get Category Products',
				value: 'category',
				action: 'Get belk category products',
				description: "One Belk category's products by path or link",
				routing: request('/api/v1/belk/category'),
			},
			{
				name: 'Get Deals',
				value: 'deals',
				action: 'Get belk deals',
				description: 'Belk deal listings',
				routing: request('/api/v1/belk/deals'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a belk product',
				description: 'One Belk product by link or product ID',
				routing: request('/api/v1/belk/product'),
			},
			{
				name: 'Get Reviews',
				value: 'reviews',
				action: 'Get belk reviews',
				description: 'The 8 newest reviews of one Belk product',
				routing: request('/api/v1/belk/reviews'),
			},
			{
				name: 'Get Store',
				value: 'store',
				action: 'Get a belk store',
				description: 'One Belk store by ID',
				routing: request('/api/v1/belk/store'),
			},
			{
				name: 'Get Store Availability',
				value: 'storeAvailability',
				action: 'Get belk store availability',
				description: 'Exact store stock for 1 to 5 Belk variants at 1 to 10 Belk stores',
				routing: request('/api/v1/belk/store-availability'),
			},
			{
				name: 'Get Stores',
				value: 'stores',
				action: 'Get belk stores',
				description: 'The Belk stores near a US ZIP code',
				routing: request('/api/v1/belk/stores'),
			},
			{
				name: 'Get Variant',
				value: 'variant',
				action: 'Get a belk variant',
				description: 'One Belk variant',
				routing: request('/api/v1/belk/variant'),
			},
			{
				name: 'Search',
				value: 'search',
				action: 'Search belk',
				description: 'Search Belk by keyword',
				routing: request('/api/v1/belk/search'),
			},
		],
		default: 'search',
	},
];

export const belkFields: INodeProperties[] = [
	// -- Search --
	{
		displayName: 'Query',
		name: 'belkQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'sweater',
		displayOptions: show(['search']),
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
		description: 'Search keywords (1 to 200 characters)',
	},
	{
		displayName: 'Additional Options',
		name: 'belkSearchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['search']),
		options: gridOptions('belkSearch', true),
	},

	// -- Get Category Products --
	{
		displayName: 'Category Path or URL',
		name: 'belkCategory',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'women/womens-clothing/sweaters',
		displayOptions: show(['category']),
		routing: { request: { body: { category: '={{ String($value).trim() }}' } } },
		description: 'A Belk category path (path from Get Categories) or a belk.com category link',
	},
	{
		displayName: 'Additional Options',
		name: 'belkCategoryOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['category']),
		options: gridOptions('belkCategory', true),
	},

	// -- Get Deals --
	{
		displayName: 'Deal Type',
		name: 'belkDealsType',
		type: 'options',
		default: 'doorbusters',
		options: [
			{ name: 'Clearance', value: 'clearance' },
			{ name: 'Doorbusters', value: 'doorbusters' },
			{ name: 'Sale Items', value: 'sale' },
			{ name: 'Super Buys', value: 'super_buys' },
			{ name: "Today's Offers", value: 'todays_offers' },
		],
		displayOptions: show(['deals']),
		routing: { request: { body: { type: '={{ $value === "doorbusters" ? undefined : $value }}' } } },
		description: 'Which deal listing to read',
	},
	{
		displayName: 'Additional Options',
		name: 'belkDealsOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['deals']),
		options: sorted([
			{
				displayName: 'Category Path',
				name: 'belkDealsCategory',
				type: 'string',
				default: '',
				placeholder: 'women',
				description: 'Deals inside this Belk category (a path from Get Categories). Empty: all of Belk.',
				routing: { request: { body: { category: '={{ String($value).trim() || undefined }}' } } },
			},
			...gridOptions('belkDeals', false),
		]),
	},

	// -- Get Product, Get Reviews --
	productField('belkProductId', 'product'),
	productField('belkReviewsProductId', 'reviews'),

	// -- Get Variant --
	{
		displayName: 'Variant ID',
		name: 'belkVariantId',
		type: 'string',
		required: true,
		default: '',
		placeholder: '0480046046048',
		displayOptions: show(['variant']),
		routing: { request: { body: { variant_id: '={{ String($value).trim() }}' } } },
		description: 'A Belk variant ID (variants[].variant_id from Get Product)',
	},
	{
		displayName: 'Include Color Prices',
		name: 'belkVariantColorPrices',
		type: 'boolean',
		default: false,
		displayOptions: show(['variant']),
		routing: { request: { body: { include_color_prices: '={{ $value ? true : undefined }}' } } },
		description: 'Whether to also return the price and stock flag of every colour at this size (4 credits instead of 2)',
	},

	// -- Get Store Availability --
	{
		displayName: 'Variant IDs',
		name: 'belkAvailabilityVariants',
		type: 'string',
		required: true,
		default: '',
		placeholder: '0480046046048',
		displayOptions: show(['storeAvailability']),
		routing: {
			request: {
				body: {
					items:
						'={{ (() => { const v = String($value).split(",").map((s) => s.trim()).filter(Boolean); const o = String($parameter.belkAvailabilityOrins ?? "").split(",").map((s) => s.trim()); return v.map((id, i) => (o[i] ? { variant_id: id, orin: o[i] } : { variant_id: id })); })() }}',
				},
			},
		},
		description: '1 to 5 Belk variant IDs (variants[].variant_id from Get Product), comma-separated',
	},
	{
		displayName: 'Orins',
		name: 'belkAvailabilityOrins',
		type: 'string',
		default: '',
		placeholder: '472209216',
		displayOptions: show(['storeAvailability']),
		description:
			'Optional: the orin of each variant from Get Variant, comma-separated in the same order as Variant IDs. A variant with its orin costs no lookup (1 credit a call instead of 2 more per variant). A wrong orin answers 0 at every store.',
	},
	{
		displayName: 'Store IDs',
		name: 'belkAvailabilityStores',
		type: 'string',
		required: true,
		default: '',
		placeholder: '452, 329, 270',
		displayOptions: show(['storeAvailability']),
		routing: {
			request: {
				body: {
					store_ids:
						'={{ String($value).split(",").map((s) => s.trim()).filter(Boolean) }}',
				},
			},
		},
		description: '1 to 10 Belk store IDs (store_id from Get Stores), comma-separated',
	},

	// -- Get Stores --
	{
		displayName: 'ZIP Code',
		name: 'belkStoresZip',
		type: 'string',
		required: true,
		default: '',
		placeholder: '28202',
		displayOptions: show(['stores']),
		routing: { request: { body: { zip: '={{ String($value).trim() }}' } } },
		description: 'A US ZIP code',
	},

	// -- Get Store --
	{
		displayName: 'Store ID',
		name: 'belkStoreId',
		type: 'string',
		required: true,
		default: '',
		placeholder: '452',
		displayOptions: show(['store']),
		routing: { request: { body: { store_id: '={{ String($value).trim() }}' } } },
		description: 'A Belk store ID (store_id from Get Stores)',
	},
];
