import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['ssense'], operation, ...extra },
});

// SSENSE (ssense.com, luxury and designer fashion; 36 storefront countries / 41 storefront locales, prices in the
// market's own currency), 7 operations, 1 credit each; credits_used is the truth. Every operation carries a 180s timeout.
// Country must be one of the 36 storefronts and Language one the country offers (the backend refuses others, not
// charged); Color and Size are checked against the listing's own filter (unknown: 400, not charged).
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 180000, body: {} },
});

const BILL = 'Failed calls and refused inputs are not charged; a not-found is charged.';
const PRICES =
	'Price, regular price, sale price, price source (full_price or markdown) and final sale as shown by SSENSE, in the currency of the chosen country; Scavio computes no discount.';
const LISTING = `120 per page. ${PRICES} Total can be null when SSENSE shows only the number of pages (total_pages is given).`;

const COUNTRIES = [
	{ name: 'Argentina', value: 'ar' },
	{ name: 'Australia', value: 'au' },
	{ name: 'Austria', value: 'at' },
	{ name: 'Bahrain', value: 'bh' },
	{ name: 'Canada', value: 'ca' },
	{ name: 'China', value: 'cn' },
	{ name: 'Colombia', value: 'co' },
	{ name: 'Denmark', value: 'dk' },
	{ name: 'France', value: 'fr' },
	{ name: 'Germany', value: 'de' },
	{ name: 'Hong Kong', value: 'hk' },
	{ name: 'India', value: 'in' },
	{ name: 'Ireland', value: 'ie' },
	{ name: 'Israel', value: 'il' },
	{ name: 'Italy', value: 'it' },
	{ name: 'Japan', value: 'jp' },
	{ name: 'Malaysia', value: 'my' },
	{ name: 'Mexico', value: 'mx' },
	{ name: 'Netherlands', value: 'nl' },
	{ name: 'New Zealand', value: 'nz' },
	{ name: 'Norway', value: 'no' },
	{ name: 'Oman', value: 'om' },
	{ name: 'Philippines', value: 'ph' },
	{ name: 'Puerto Rico', value: 'pr' },
	{ name: 'Saudi Arabia', value: 'sa' },
	{ name: 'Singapore', value: 'sg' },
	{ name: 'South Korea', value: 'kr' },
	{ name: 'Spain', value: 'es' },
	{ name: 'Sweden', value: 'se' },
	{ name: 'Switzerland', value: 'ch' },
	{ name: 'Taiwan', value: 'tw' },
	{ name: 'Thailand', value: 'th' },
	{ name: 'United Arab Emirates', value: 'ae' },
	{ name: 'United Kingdom', value: 'gb' },
	{ name: 'United States', value: 'us' },
	{ name: 'Vietnam', value: 'vn' },
];

// Country and Language, inside each operation's Additional Options (sent only when added).
const market = (prefix: string): INodeProperties[] => [
	{
		displayName: 'Country',
		name: `${prefix}Country`,
		type: 'options',
		default: 'us',
		options: COUNTRIES,
		description:
			'The SSENSE storefront country (default United States). It sets the currency and the prices SSENSE shows.',
		routing: { request: { body: { country: '={{ $value }}' } } },
	},
	{
		displayName: 'Language',
		name: `${prefix}Language`,
		type: 'options',
		default: 'en',
		options: [
			{ name: 'Chinese', value: 'zh' },
			{ name: 'English', value: 'en' },
			{ name: 'French', value: 'fr' },
			{ name: 'Japanese', value: 'ja' },
			{ name: 'Korean', value: 'ko' },
		],
		description:
			'Storefront language where a country has two: Canada and Switzerland English or French, Japan English or Japanese, South Korea English or Korean, China English or Chinese (default English; France is French only, so leave this out for France). Text comes back in that language, as the market shows it.',
		routing: { request: { body: { language: '={{ $value }}' } } },
	},
];

const gender = (name: string, operations: string[]): INodeProperties => ({
	displayName: 'Department',
	name,
	type: 'options',
	required: true,
	default: 'men',
	options: [
		{ name: 'Everything Else', value: 'everything-else' },
		{ name: 'Men', value: 'men' },
		{ name: 'Women', value: 'women' },
	],
	displayOptions: show(operations),
	description: "SSENSE department: men, women or everything-else (SSENSE's Everything Else department)",
	routing: { request: { body: { gender: '={{ $value }}' } } },
});

// Sort, page, colour and size, one set per operation (names are unique per collection).
const listingOptions = (prefix: string): INodeProperties[] => [
	{
		displayName: 'Color',
		name: `${prefix}Color`,
		type: 'string',
		default: '',
		placeholder: 'black',
		description:
			'A colour as the storefront lists it (facets.colors[].key, e.g. black; French storefronts: noir). A colour SSENSE does not list for the listing is refused (400, not charged).',
		routing: { request: { body: { color: '={{ String($value).trim() || undefined }}' } } },
	},
	{
		displayName: 'Page',
		name: `${prefix}Page`,
		type: 'number',
		default: 1,
		typeOptions: { minValue: 1, maxValue: 500 },
		description: 'Page (1-500), 120 products per page',
		routing: { request: { body: { page: '={{ $value }}' } } },
	},
	{
		displayName: 'Size',
		name: `${prefix}Size`,
		type: 'string',
		default: '',
		placeholder: 'M',
		description:
			"A size as the listing's size filter shows it (facets.sizes[].key, e.g. 43, M, UNI). A size SSENSE does not list for the listing is refused (400, not charged).",
		routing: { request: { body: { size: '={{ String($value).trim() || undefined }}' } } },
	},
	{
		displayName: 'Sort',
		name: `${prefix}Sort`,
		type: 'options',
		default: 'relevance',
		options: [
			{ name: 'Discount: High to Low', value: 'discount_desc' },
			{ name: 'Discount: Low to High', value: 'discount_asc' },
			{ name: 'Latest Arrivals', value: 'newest' },
			{ name: 'Price: High to Low', value: 'price_desc' },
			{ name: 'Price: Low to High', value: 'price_asc' },
			{ name: 'Relevance', value: 'relevance' },
			{ name: 'Trending', value: 'popularity' },
		],
		description: "SSENSE's sort menu. Leave out for SSENSE's default order.",
		routing: { request: { body: { sort: '={{ $value }}' } } },
	},
];

const categoryOption = (name: string, description: string): INodeProperties => ({
	displayName: 'Category',
	name,
	type: 'string',
	default: '',
	placeholder: 'sneakers',
	description,
	routing: { request: { body: { category: '={{ String($value).trim() || undefined }}' } } },
});

const queryOption = (name: string, description: string): INodeProperties => ({
	displayName: 'Query',
	name,
	type: 'string',
	default: '',
	description,
	routing: { request: { body: { query: '={{ String($value).trim() || undefined }}' } } },
});

const saleOption = (name: string, description: string): INodeProperties => ({
	displayName: 'Sale Only',
	name,
	type: 'boolean',
	default: false,
	description,
	routing: { request: { body: { sale: '={{ $value }}' } } },
});

export const ssenseOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['ssense'] } },
		options: [
			{
				name: 'Get Categories',
				value: 'categories',
				action: 'Get ssense categories',
				description: `SSENSE: The category tree of one department and country, with the product count SSENSE shows for each (names and slugs are the storefront's own). ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/ssense/categories'),
			},
			{
				name: 'Get Category Products',
				value: 'category',
				action: 'Get ssense category products',
				description: `SSENSE: One category's products (any level of the tree) in a department, optionally with keywords. ${LISTING} ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/ssense/category'),
			},
			{
				name: 'Get Designer Products',
				value: 'designer',
				action: 'Get ssense designer products',
				description: `SSENSE: One designer's products in a department, optionally on sale only, within a category or with keywords. ${LISTING} ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/ssense/designer'),
			},
			{
				name: 'Get Designers',
				value: 'designers',
				action: 'Get ssense designers',
				description: `SSENSE: Every designer in SSENSE's designer filter for one department and country, sorted by name, with SSENSE's product counts. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/ssense/designers'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get an ssense product',
				description: `SSENSE: One product by ID or link: ${PRICES} Also composition, origin, garment measurements and stock per size (exact units, or in stock plus SSENSE's low-stock number). SSENSE shows no reviews. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/ssense/product'),
			},
			{
				name: 'Get Sale Products',
				value: 'sale',
				action: 'Get ssense sale products',
				description: `SSENSE: The sale of one department, optionally within one category or with keywords. ${LISTING} ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/ssense/sale'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search ssense products',
				description: `SSENSE: Search a department by keywords, optionally within one designer, one category or the sale. ${LISTING} ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/ssense/search'),
			},
		],
		default: 'search',
	},
];

export const ssenseFields: INodeProperties[] = [
	// -- Search Products --
	{
		displayName: 'Query',
		name: 'ssenseSearchQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'hoodie',
		displayOptions: show(['search']),
		description: 'Keywords, as typed in the SSENSE search box',
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
	gender('ssenseSearchGender', ['search']),
	{
		displayName: 'Additional Options',
		name: 'ssenseSearchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['search']),
		options: [
			categoryOption(
				'ssenseSearchCategory',
				'Restrict to one category (Get Categories categories[].slug for the same country and language, e.g. sneakers)',
			),
			{
				displayName: 'Designer',
				name: 'ssenseSearchDesigner',
				type: 'string',
				default: '',
				placeholder: 'rick-owens',
				description: 'Restrict to one designer (Get Designers designers[].slug, e.g. rick-owens)',
				routing: { request: { body: { designer: '={{ String($value).trim() || undefined }}' } } },
			},
			saleOption('ssenseSearchSale', 'Whether to search the sale only'),
			...listingOptions('ssenseSearch'),
			...market('ssenseSearch'),
		],
	},

	// -- Get Product --
	{
		displayName: 'Product ID',
		name: 'ssenseProductId',
		type: 'string',
		default: '',
		placeholder: '19660831',
		displayOptions: show(['product']),
		description: 'An SSENSE product ID (the product ID in each listing result). Give a product ID or a URL.',
		routing: { request: { body: { id: '={{ String($value).trim() || undefined }}' } } },
	},
	{
		displayName: 'URL',
		name: 'ssenseProductUrl',
		type: 'string',
		default: '',
		displayOptions: show(['product']),
		description:
			'An ssense.com product link, instead of the product ID. Its storefront (e.g. fr-ca) is used when Country is not set.',
		routing: { request: { body: { url: '={{ String($value).trim() || undefined }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'ssenseProductOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['product']),
		options: market('ssenseProduct'),
	},

	// -- Get Designer Products --
	{
		displayName: 'Designer',
		name: 'ssenseDesignerSlug',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'acne-studios',
		displayOptions: show(['designer']),
		description:
			'A designer slug (Get Designers designers[].slug, e.g. acne-studios) or an ssense.com designer link',
		routing: { request: { body: { designer: '={{ String($value).trim() }}' } } },
	},
	gender('ssenseDesignerGender', ['designer']),
	{
		displayName: 'Additional Options',
		name: 'ssenseDesignerOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['designer']),
		options: [
			categoryOption('ssenseDesignerCategory', 'Restrict to one category (Get Categories categories[].slug)'),
			queryOption('ssenseDesignerQuery', "Keywords within the designer's products"),
			saleOption('ssenseDesignerSale', "Whether to return the designer's sale products only"),
			...listingOptions('ssenseDesigner'),
			...market('ssenseDesigner'),
		],
	},

	// -- Get Category Products --
	{
		displayName: 'Category',
		name: 'ssenseCategorySlug',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'sneakers',
		displayOptions: show(['category']),
		description:
			'A category slug for the same country and language (Get Categories categories[].slug at any level, e.g. sneakers, bags, hoodies-zipups; French storefronts: French slugs such as sacs)',
		routing: { request: { body: { category: '={{ String($value).trim() }}' } } },
	},
	gender('ssenseCategoryGender', ['category']),
	{
		displayName: 'Additional Options',
		name: 'ssenseCategoryOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['category']),
		options: [
			queryOption('ssenseCategoryQuery', 'Keywords within the category'),
			...listingOptions('ssenseCategory'),
			...market('ssenseCategory'),
		],
	},

	// -- Get Sale Products --
	gender('ssenseSaleGender', ['sale']),
	{
		displayName: 'Additional Options',
		name: 'ssenseSaleOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['sale']),
		options: [
			categoryOption('ssenseSaleCategory', 'Restrict the sale to one category (Get Categories categories[].slug)'),
			queryOption('ssenseSaleQuery', 'Keywords within the sale'),
			...listingOptions('ssenseSale'),
			...market('ssenseSale'),
		],
	},

	// -- Get Designers --
	gender('ssenseDesignersGender', ['designers']),
	{
		displayName: 'Additional Options',
		name: 'ssenseDesignersOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['designers']),
		options: market('ssenseDesigners'),
	},

	// -- Get Categories --
	gender('ssenseCategoriesGender', ['categories']),
	{
		displayName: 'Additional Options',
		name: 'ssenseCategoriesOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['categories']),
		options: market('ssenseCategories'),
	},
];
