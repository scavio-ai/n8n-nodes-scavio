import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['enjoei'], operation, ...extra },
});

// Enjoei (enjoei.com.br, Brazil's second-hand fashion marketplace), 9 operations, 1 credit each; credits_used is the
// truth. Brazil only, BRL. Search, category, shop listings and suggestions usually take 10 to 40 s, up to about two
// minutes, and carry a 240s timeout; the others take 2 to 10 s and carry 120s.
const request = (url: string, timeout: number, emptyBody = false) => ({
	request: { method: 'POST' as const, url, timeout, ...(emptyBody ? { body: {} } : {}) },
});
const SLOW_MS = 240000;
const FAST_MS = 120000;

const byName = (a: INodeProperties, b: INodeProperties) =>
	a.displayName.localeCompare(b.displayName);
const sorted = (options: INodeProperties[]) => options.sort(byName);

/** A comma-separated list as one value or an array, or undefined when empty. */
const LIST_VALUE =
	'={{ (() => { const a = String($value ?? "").split(",").map((s) => s.trim()).filter(Boolean); return a.length === 0 ? undefined : a.length === 1 ? a[0] : a; })() }}';

const listOption = (displayName: string, name: string, key: string, description: string, placeholder: string): INodeProperties => ({
	displayName,
	name,
	type: 'string',
	default: '',
	placeholder,
	description,
	routing: { request: { body: { [key]: LIST_VALUE } } },
});

const numberOption = (displayName: string, name: string, key: string, max: number, description: string): INodeProperties => ({
	displayName,
	name,
	type: 'number',
	default: 0,
	typeOptions: { minValue: 0, maxValue: max },
	description,
	routing: { request: { body: { [key]: '={{ $value > 0 ? $value : undefined }}' } } },
});

const cursorOption = (name: string): INodeProperties => ({
	displayName: 'Cursor',
	name,
	type: 'string',
	default: '',
	description: 'Next_cursor of the previous page; empty for page 1',
	routing: { request: { body: { cursor: '={{ String($value).trim() || undefined }}' } } },
});

/** Sort, filters and the cursor shared by Search Listings and Get Category Listings. */
const gridOptions = (prefix: string): INodeProperties[] => [
	listOption('Brand', `${prefix}Brand`, 'brand', 'Brand slug(s) as Enjoei writes them (facets brands slug), comma-separated, up to 10, e.g. farm, zara', 'farm'),
	{
		displayName: 'Condition',
		name: `${prefix}Condition`,
		type: 'options',
		default: 'any',
		options: [
			{ name: 'Any', value: 'any' },
			{ name: 'New', value: 'new' },
			{ name: 'Used', value: 'used' },
		],
		routing: { request: { body: { condition: '={{ $value === "any" ? undefined : $value }}' } } },
	},
	cursorOption(`${prefix}Cursor`),
	numberOption('Discount Max (%)', `${prefix}DiscountMax`, 'discount_max', 100, 'Largest discount, percent; 0 means no limit'),
	numberOption('Discount Min (%)', `${prefix}DiscountMin`, 'discount_min', 100, 'Smallest discount, percent; 0 means no limit'),
	{
		displayName: 'Listed Within',
		name: `${prefix}ListedWithin`,
		type: 'options',
		default: 'any',
		options: [
			{ name: '14 Days', value: '14d' },
			{ name: '24 Hours', value: '24h' },
			{ name: '30 Days', value: '30d' },
			{ name: '7 Days', value: '7d' },
			{ name: 'Any Time', value: 'any' },
		],
		routing: { request: { body: { listed_within: '={{ $value === "any" ? undefined : $value }}' } } },
	},
	numberOption('Max Price (BRL)', `${prefix}PriceMax`, 'price_max', 1000000, 'Highest price in BRL; 0 means no limit'),
	numberOption('Min Price (BRL)', `${prefix}PriceMin`, 'price_min', 1000000, 'Lowest price in BRL; 0 means no limit'),
	listOption('Size (Clothes)', `${prefix}SizeClothes`, 'size_clothes', 'Clothing size slug(s), comma-separated (facets sizes clothes: pp, p, m, g, gg, xgg, 36, 38 ...)', 'm'),
	listOption('Size (Shoes)', `${prefix}SizeShoes`, 'size_shoes', 'Shoe size slug(s), comma-separated (facets sizes shoes)', '37'),
	listOption('Size (Waist)', `${prefix}SizeWaist`, 'size_waist', 'Waist size slug(s), comma-separated (facets sizes waist)', '38'),
	{
		displayName: 'Sort',
		name: `${prefix}Sort`,
		type: 'options',
		default: 'relevance',
		options: [
			{ name: 'Discount', value: 'discount' },
			{ name: 'Price: High to Low', value: 'price_desc' },
			{ name: 'Price: Low to High', value: 'price_asc' },
			{ name: 'Relevance', value: 'relevance' },
		],
		routing: { request: { body: { sort: '={{ $value === "relevance" ? undefined : $value }}' } } },
	},
	{
		displayName: 'Store Kind',
		name: `${prefix}StoreKind`,
		type: 'options',
		default: 'any',
		options: [
			{ name: 'Any', value: 'any' },
			{ name: 'Celebrity Closets', value: 'celebrity' },
			{ name: 'Enjoei Pro', value: 'pro' },
		],
		routing: { request: { body: { store_kind: '={{ $value === "any" ? undefined : $value }}' } } },
	},
];

const handleField = (name: string, operations: string[]): INodeProperties => ({
	displayName: 'Handle',
	name,
	type: 'string',
	required: true,
	default: '',
	placeholder: 'utstore',
	displayOptions: show(operations),
	routing: { request: { body: { handle: '={{ String($value).trim() }}' } } },
	description: 'The shop handle (enjoei.com.br/@handle, seller_handle of a listing), with or without the @, or the shop link',
});

export const enjoeiOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['enjoei'] } },
		options: [
			{
				name: 'Get Categories',
				value: 'categories',
				action: 'Get enjoei categories',
				description: 'The Enjoei category tree',
				routing: request('/api/v1/enjoei/categories', FAST_MS, true),
			},
			{
				name: 'Get Category Listings',
				value: 'category',
				action: 'Get enjoei category listings',
				description: 'One Enjoei department, category or subcategory',
				routing: request('/api/v1/enjoei/category', SLOW_MS),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get an enjoei product',
				description: 'One Enjoei listing by product ID or link',
				routing: request('/api/v1/enjoei/product', FAST_MS),
			},
			{
				name: 'Get Search Suggestions',
				value: 'suggestions',
				action: 'Get enjoei search suggestions',
				description: 'The Enjoei search suggestions for what a shopper has typed',
				routing: request('/api/v1/enjoei/suggestions', SLOW_MS),
			},
			{
				name: 'Get Shop',
				value: 'shop',
				action: 'Get an enjoei shop',
				description: "A seller's shop on Enjoei by handle",
				routing: request('/api/v1/enjoei/shop', FAST_MS),
			},
			{
				name: 'Get Shop Listings',
				value: 'shop_listings',
				action: 'Get enjoei shop listings',
				description: 'The listings on sale in one shop on Enjoei by handle',
				routing: request('/api/v1/enjoei/shop-listings', SLOW_MS),
			},
			{
				name: 'Get Shop Reviews',
				value: 'shop_reviews',
				action: 'Get enjoei shop reviews',
				description: 'Buyer reviews of a shop on Enjoei by handle or shop ID, all, positive or negative',
				routing: request('/api/v1/enjoei/shop-reviews', FAST_MS),
			},
			{
				name: 'Get Shop Sold Listings',
				value: 'shop_sold',
				action: 'Get enjoei shop sold listings',
				description: "A shop's sold listings on Enjoei by handle and page",
				routing: request('/api/v1/enjoei/shop-sold', FAST_MS),
			},
			{
				name: 'Search Listings',
				value: 'search',
				action: 'Search enjoei listings',
				description: 'Enjoei listing search',
				routing: request('/api/v1/enjoei/search', SLOW_MS),
			},
		],
		default: 'search',
	},
];

export const enjoeiFields: INodeProperties[] = [
	// -- Search Listings --
	{
		displayName: 'Query',
		name: 'enjoeiQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'vestido farm',
		displayOptions: show(['search']),
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
		description: 'Search keywords in Portuguese, as shoppers type them (1 to 200 characters)',
	},
	{
		displayName: 'Additional Options',
		name: 'enjoeiSearchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['search']),
		options: sorted(gridOptions('enjoeiSearch')),
	},

	// -- Get Category Listings --
	{
		displayName: 'Department',
		name: 'enjoeiDepartment',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'feminino',
		displayOptions: show(['category']),
		routing: { request: { body: { department: '={{ String($value).trim() }}' } } },
		description: 'Department slug (params department from Get Categories), e.g. feminino, masculino, infantil, casa-e-decor',
	},
	{
		displayName: 'Additional Options',
		name: 'enjoeiCategoryOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['category']),
		options: sorted([
			{
				displayName: 'Category',
				name: 'enjoeiCategory',
				type: 'string',
				default: '',
				placeholder: 'feminino-roupas',
				description: 'Category slug in that department (params category from Get Categories)',
				routing: { request: { body: { category: '={{ String($value).trim() || undefined }}' } } },
			},
			{
				displayName: 'Query',
				name: 'enjoeiCategoryQuery',
				type: 'string',
				default: '',
				description: 'Optional keywords inside the category',
				routing: { request: { body: { query: '={{ String($value).trim() || undefined }}' } } },
			},
			{
				displayName: 'Subcategory',
				name: 'enjoeiSubcategory',
				type: 'string',
				default: '',
				placeholder: 'feminino-roupas-vestidos',
				description: 'Subcategory slug in that category (params subcategory from Get Categories); needs Category',
				routing: { request: { body: { subcategory: '={{ String($value).trim() || undefined }}' } } },
			},
			...gridOptions('enjoeiCategory'),
		]),
	},

	// -- Get Product --
	{
		displayName: 'Product ID or URL',
		name: 'enjoeiProduct',
		type: 'string',
		required: true,
		default: '',
		placeholder: '153252795',
		displayOptions: show(['product']),
		routing: {
			request: {
				body: {
					product_id: '={{ /^https?:/i.test(String($value).trim()) ? undefined : String($value).trim() }}',
					url: '={{ /^https?:/i.test(String($value).trim()) ? String($value).trim() : undefined }}',
				},
			},
		},
		description: 'The Enjoei product ID (ID of a listing) or a product link (https://www.enjoei.com.br/p/name-ID)',
	},

	// -- Get Shop, Get Shop Listings, Get Shop Sold Listings --
	handleField('enjoeiShopHandle', ['shop']),
	handleField('enjoeiListingsHandle', ['shop_listings']),
	{
		displayName: 'Additional Options',
		name: 'enjoeiListingsOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['shop_listings']),
		options: [cursorOption('enjoeiListingsCursor')],
	},
	handleField('enjoeiSoldHandle', ['shop_sold']),
	{
		displayName: 'Page',
		name: 'enjoeiSoldPage',
		type: 'number',
		default: 1,
		typeOptions: { minValue: 1, maxValue: 50 },
		displayOptions: show(['shop_sold']),
		description: 'Page, 1 to 50 (40 sold listings each)',
		routing: { request: { body: { page: '={{ $value > 1 ? $value : undefined }}' } } },
	},

	// -- Get Shop Reviews --
	{
		displayName: 'Handle or Shop ID',
		name: 'enjoeiReviewsShop',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'utstore',
		displayOptions: show(['shop_reviews']),
		routing: {
			request: {
				body: {
					shop_id: '={{ /^\\d{1,12}$/.test(String($value).trim()) ? String($value).trim() : undefined }}',
					handle: '={{ /^\\d{1,12}$/.test(String($value).trim()) ? undefined : String($value).trim() }}',
				},
			},
		},
		description: 'The shop handle (with or without the @, or the shop link), or the numeric seller ID (seller_id of Get Shop); a number is read as the seller ID',
	},
	{
		displayName: 'Additional Options',
		name: 'enjoeiReviewsOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['shop_reviews']),
		options: sorted([
			cursorOption('enjoeiReviewsCursor'),
			{
				displayName: 'Filter',
				name: 'enjoeiReviewsFilter',
				type: 'options',
				default: 'all',
				options: [
					{ name: 'All', value: 'all' },
					{ name: 'Negative', value: 'negative' },
					{ name: 'Positive', value: 'positive' },
				],
				routing: { request: { body: { filter: '={{ $value === "all" ? undefined : $value }}' } } },
			},
		]),
	},

	// -- Get Search Suggestions --
	{
		displayName: 'Query',
		name: 'enjoeiSuggestionsQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'vestido',
		displayOptions: show(['suggestions']),
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
		description: 'What the shopper has typed so far (1 to 100 characters)',
	},
];
