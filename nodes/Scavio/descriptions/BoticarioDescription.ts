import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['boticario'], operation, ...extra },
});

// O Boticario and Eudora (boticario.com.br, eudora.com.br, the beauty brands of Grupo Boticario), 11 operations;
// credits_used is the truth: 1 credit, 2 when a page needs a second route, Get Prices ceil(skus / 5). Brazil only, BRL.
// Page operations usually take 10 to 130 s and carry a 300s timeout; the others take 2 to 25 s and carry 120s.
const request = (url: string, timeout: number, emptyBody = false) => ({
	request: { method: 'POST' as const, url, timeout, ...(emptyBody ? { body: {} } : {}) },
});
const PAGE_MS = 300000;
const FAST_MS = 120000;

const byName = (a: INodeProperties, b: INodeProperties) =>
	a.displayName.localeCompare(b.displayName);
const sorted = (options: INodeProperties[]) => options.sort(byName);

/** A comma-separated list as one value or an array, or undefined when empty. */
const LIST =
	'={{ (() => { const a = String($value ?? "").split(",").map((s) => s.trim()).filter(Boolean); return a.length === 0 ? undefined : a.length === 1 ? a[0] : a; })() }}';

const ALL_OPS = [
	'search',
	'category',
	'categories',
	'deals',
	'promotions',
	'product',
	'prices',
	'reviews',
	'stores',
	'pickup',
	'suggestions',
];

const pageOption = (name: string, max: number): INodeProperties => ({
	displayName: 'Page',
	name,
	type: 'number',
	default: 1,
	typeOptions: { minValue: 1, maxValue: max },
	description: 'Page, 1-based; total_pages reports the last one',
	routing: { request: { body: { page: '={{ $value > 1 ? $value : undefined }}' } } },
});

const pageSizeOption = (name: string, max: number, dflt: number, what: string): INodeProperties => ({
	displayName: 'Page Size',
	name,
	type: 'number',
	default: dflt,
	typeOptions: { minValue: 1, maxValue: max },
	description: `${what} per page, 1 to ${max}`,
	routing: { request: { body: { page_size: `={{ $value === ${dflt} ? undefined : $value }}` } } },
});

const listOption = (displayName: string, name: string, key: string, description: string, placeholder = ''): INodeProperties => ({
	displayName,
	name,
	type: 'string',
	default: '',
	placeholder,
	description,
	routing: { request: { body: { [key]: LIST } } },
});

/** Sort, facet filters, price range and paging shared by Search Products, Get Category Products and Get Deals. */
const gridOptions = (prefix: string): INodeProperties[] => [
	listOption('Category', `${prefix}Category`, 'category', 'Category slug(s), comma-separated (facets key categoria)'),
	{
		displayName: 'Facets (JSON)',
		name: `${prefix}Facets`,
		type: 'json',
		default: '{}',
		description:
			'Any other facet the listing offers, by facets key, with a value or a list of values from facets values of an answer, e.g. {"familia-olfativa": "amadeirado"}',
		routing: {
			request: {
				body: {
					facets:
						'={{ (() => { const f = typeof $value === "string" ? JSON.parse($value || "{}") : $value; return f && Object.keys(f).length ? f : undefined; })() }}',
				},
			},
		},
	},
	listOption('Line', `${prefix}Line`, 'line', 'Product line slug(s), comma-separated (facets key linha)'),
	{
		displayName: 'Max Price (BRL)',
		name: `${prefix}MaxPrice`,
		type: 'number',
		default: 0,
		typeOptions: { minValue: 0 },
		description: 'Highest price in BRL; 0 means no limit',
		routing: { request: { body: { max_price: '={{ $value > 0 ? $value : undefined }}' } } },
	},
	{
		displayName: 'Min Price (BRL)',
		name: `${prefix}MinPrice`,
		type: 'number',
		default: 0,
		typeOptions: { minValue: 0 },
		description: 'Lowest price in BRL; 0 means no limit',
		routing: { request: { body: { min_price: '={{ $value > 0 ? $value : undefined }}' } } },
	},
	{
		displayName: 'Min Rating',
		name: `${prefix}MinRating`,
		type: 'options',
		default: 0,
		options: [
			{ name: 'Any', value: 0 },
			{ name: '1 Star or More', value: 1 },
			{ name: '2 Stars or More', value: 2 },
			{ name: '3 Stars or More', value: 3 },
			{ name: '4 Stars or More', value: 4 },
			{ name: '5 Stars', value: 5 },
		],
		routing: { request: { body: { min_rating: '={{ $value > 0 ? $value : undefined }}' } } },
	},
	pageOption(`${prefix}Page`, 100),
	listOption(
		'Product Brand',
		`${prefix}ProductBrand`,
		'product_brand',
		'Product brand slug(s) as the site writes them, comma-separated (facets key marca), e.g. egeo, floratta, lily',
		'egeo',
	),
	{
		displayName: 'Sort',
		name: `${prefix}Sort`,
		type: 'options',
		default: 'relevance',
		options: [
			{ name: 'Best Sellers', value: 'best_sellers' },
			{ name: 'Discount', value: 'discount' },
			{ name: 'Newest', value: 'newest' },
			{ name: 'Price: High to Low', value: 'price_desc' },
			{ name: 'Price: Low to High', value: 'price_asc' },
			{ name: 'Rating', value: 'rating' },
			{ name: 'Relevance', value: 'relevance' },
		],
		routing: { request: { body: { sort: '={{ $value === "relevance" ? undefined : $value }}' } } },
	},
];

/** A product SKU, slug or link, sent as sku, slug or url. */
const productField = (name: string, operations: string[]): INodeProperties => ({
	displayName: 'Product (SKU, Slug or URL)',
	name,
	type: 'string',
	required: true,
	default: '',
	placeholder: 'B01863',
	displayOptions: show(operations),
	routing: {
		request: {
			body: {
				url: '={{ /^https?:/i.test(String($value).trim()) ? String($value).trim() : undefined }}',
				sku: '={{ /^[A-Za-z]{0,3}\\d+$/.test(String($value).trim()) ? String($value).trim() : undefined }}',
				slug: '={{ /^https?:/i.test(String($value).trim()) || /^[A-Za-z]{0,3}\\d+$/.test(String($value).trim()) ? undefined : String($value).trim() }}',
			},
		},
	},
	description: 'A product SKU (e.g. B01863), a product slug (e.g. base-liquida-cor-330-make-b-mate-salicylic-30g) or a boticario.com.br / eudora.com.br product link.',
});

const cepField = (name: string, operations: string[]): INodeProperties => ({
	displayName: 'CEP',
	name,
	type: 'string',
	required: true,
	default: '',
	placeholder: '01310-100',
	displayOptions: show(operations),
	routing: { request: { body: { cep: '={{ String($value).trim() }}' } } },
	description: 'A Brazilian CEP (postal code, 8 digits)',
});

export const boticarioOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['boticario'] } },
		options: [
			{
				name: 'Get Categories',
				value: 'categories',
				action: 'Get boticario categories',
				description: 'The O Boticario or Eudora category menu',
				routing: request('/api/v1/boticario/categories', PAGE_MS, true),
			},
			{
				name: 'Get Category Products',
				value: 'category',
				action: 'Get boticario category products',
				description: 'One O Boticario or Eudora listing',
				routing: request('/api/v1/boticario/category', PAGE_MS),
			},
			{
				name: 'Get Deals',
				value: 'deals',
				action: 'Get boticario deals',
				description: 'The O Boticario or Eudora deal listings',
				routing: request('/api/v1/boticario/deals', PAGE_MS, true),
			},
			{
				name: 'Get Delivery and Pickup',
				value: 'pickup',
				action: 'Get boticario delivery and pickup',
				description: 'Delivery and pickup for one O Boticario or Eudora product at a Brazilian CEP',
				routing: request('/api/v1/boticario/pickup', FAST_MS),
			},
			{
				name: 'Get Prices',
				value: 'prices',
				action: 'Get boticario prices',
				description: 'Current prices of up to 10 O Boticario or Eudora SKUs',
				routing: request('/api/v1/boticario/prices', FAST_MS),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a boticario product',
				description: 'One O Boticario or Eudora product by SKU, slug or link',
				routing: request('/api/v1/boticario/product', PAGE_MS),
			},
			{
				name: 'Get Promotion Conditions',
				value: 'promotions',
				action: 'Get boticario promotion conditions',
				description: 'The promotions conditions page of O Boticario or Eudora',
				routing: request('/api/v1/boticario/promotions', PAGE_MS, true),
			},
			{
				name: 'Get Reviews',
				value: 'reviews',
				action: 'Get boticario reviews',
				description: 'Reviews of one O Boticario or Eudora product',
				routing: request('/api/v1/boticario/reviews', FAST_MS),
			},
			{
				name: 'Get Search Suggestions',
				value: 'suggestions',
				action: 'Get boticario search suggestions',
				description: 'The O Boticario or Eudora search suggestions',
				routing: request('/api/v1/boticario/suggestions', FAST_MS),
			},
			{
				name: 'Get Stores',
				value: 'stores',
				action: 'Get boticario stores',
				description: 'Pickup stores near a Brazilian CEP',
				routing: request('/api/v1/boticario/stores', FAST_MS),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search boticario products',
				description: 'O Boticario or Eudora keyword search',
				routing: request('/api/v1/boticario/search', PAGE_MS),
			},
		],
		default: 'search',
	},
];

export const boticarioFields: INodeProperties[] = [
	{
		displayName: 'Brand',
		name: 'boticarioBrand',
		type: 'options',
		default: 'boticario',
		options: [
			{ name: 'Eudora', value: 'eudora' },
			{ name: 'O Boticario', value: 'boticario' },
		],
		displayOptions: show(ALL_OPS),
		description: 'The storefront: O Boticario (www.boticario.com.br) or Eudora (www.eudora.com.br)',
		routing: { request: { body: { brand: '={{ $value === "boticario" ? undefined : $value }}' } } },
	},

	// -- Search Products --
	{
		displayName: 'Query',
		name: 'boticarioQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'perfume',
		displayOptions: show(['search']),
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
		description: 'Search keywords in Portuguese, as shoppers type them (1 to 200 characters)',
	},
	{
		displayName: 'Additional Options',
		name: 'boticarioSearchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['search']),
		options: sorted(gridOptions('boticarioSearch')),
	},

	// -- Get Category Products --
	{
		displayName: 'Path',
		name: 'boticarioPath',
		type: 'string',
		required: true,
		default: '',
		placeholder: '/perfumaria/',
		displayOptions: show(['category']),
		routing: { request: { body: { path: '={{ String($value).trim() }}' } } },
		description:
			'A listing path or link: a department (/perfumaria/), a category (/maquiagem/boca/batom/), a product brand (/egeo/) or a path from Get Categories',
	},
	{
		displayName: 'Additional Options',
		name: 'boticarioCategoryOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['category']),
		options: sorted(gridOptions('boticarioCategory')),
	},

	// -- Get Deals --
	{
		displayName: 'Additional Options',
		name: 'boticarioDealsOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['deals']),
		options: sorted([
			{
				displayName: 'Deal Type',
				name: 'boticarioDealsType',
				type: 'options',
				default: 'beauty_week',
				options: [
					{ name: 'Beauty Week (Black Friday)', value: 'beauty_week' },
					{ name: 'Promotions Hub', value: 'promotions' },
				],
				routing: { request: { body: { type: '={{ $value === "beauty_week" ? undefined : $value }}' } } },
			},
			{
				displayName: 'Section',
				name: 'boticarioDealsSection',
				type: 'string',
				default: '',
				placeholder: 'perfumaria',
				description:
					"Optional sub-page as the site's links write it: a department (perfumaria, maquiagem, cabelos) or a promotion (menor-preco-do-mes, leve-x-pague-y, desconto-progressivo, cashback)",
				routing: { request: { body: { section: '={{ String($value).trim() || undefined }}' } } },
			},
			...gridOptions('boticarioDeals'),
		]),
	},

	// -- Get Product, Get Delivery and Pickup --
	productField('boticarioProduct', ['product', 'pickup']),
	cepField('boticarioPickupCep', ['pickup']),

	// -- Get Prices --
	{
		displayName: 'SKUs',
		name: 'boticarioSkus',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'B01863, B48734, B2022081233',
		displayOptions: show(['prices']),
		routing: { request: { body: { skus: '={{ String($value).trim() }}' } } },
		description: '1 to 10 SKUs, comma-separated; 1 credit per 5 SKUs',
	},

	// -- Get Reviews --
	{
		displayName: 'Product ID',
		name: 'boticarioReviewsProduct',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'B2022081233',
		displayOptions: show(['reviews']),
		routing: { request: { body: { product_id: '={{ String($value).trim() }}' } } },
		description: "A SKU (that shade's reviews) or the product_group_id from Get Product (every shade together)",
	},
	{
		displayName: 'Additional Options',
		name: 'boticarioReviewsOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['reviews']),
		options: sorted([
			pageOption('boticarioReviewsPage', 1000),
			pageSizeOption('boticarioReviewsPageSize', 50, 20, 'Reviews'),
			{
				displayName: 'Sort',
				name: 'boticarioReviewsSort',
				type: 'options',
				default: 'default',
				options: [
					{ name: "Default (Site's Order)", value: 'default' },
					{ name: 'Most Recent', value: 'most_recent' },
					{ name: 'Most Useful', value: 'most_useful' },
					{ name: 'Oldest', value: 'oldest' },
				],
				routing: { request: { body: { sort: '={{ $value === "default" ? undefined : $value }}' } } },
			},
			{
				displayName: 'Stars',
				name: 'boticarioReviewsStars',
				type: 'options',
				default: 0,
				options: [
					{ name: 'All', value: 0 },
					{ name: '1 Star', value: 1 },
					{ name: '2 Stars', value: 2 },
					{ name: '3 Stars', value: 3 },
					{ name: '4 Stars', value: 4 },
					{ name: '5 Stars', value: 5 },
				],
				description: 'Only reviews with this many stars',
				routing: { request: { body: { stars: '={{ $value > 0 ? $value : undefined }}' } } },
			},
		]),
	},

	// -- Get Stores --
	cepField('boticarioStoresCep', ['stores']),
	{
		displayName: 'Additional Options',
		name: 'boticarioStoresOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['stores']),
		options: sorted([
			pageOption('boticarioStoresPage', 100),
			pageSizeOption('boticarioStoresPageSize', 50, 20, 'Stores'),
			{
				displayName: 'Radius (Km)',
				name: 'boticarioStoresRadius',
				type: 'number',
				default: 0,
				typeOptions: { minValue: 0, maxValue: 100 },
				description: 'Radius around the CEP in km, 1 to 100; 0 means no radius',
				routing: { request: { body: { radius_km: '={{ $value > 0 ? $value : undefined }}' } } },
			},
		]),
	},

	// -- Get Search Suggestions --
	{
		displayName: 'Query',
		name: 'boticarioSuggestionsQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'perfume',
		displayOptions: show(['suggestions']),
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
		description: 'What a shopper types; a SKU works too (1 to 100 characters)',
	},
];
