import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['goat'], operation, ...extra },
});

// GOAT (goat.com, the sneaker and apparel marketplace; one global catalogue, product text in English, prices in the market currency chosen by Country / Currency), 8 operations. Credits: 1 credit a call; get_goat_product 2; get_goat_countries 0; credits_used is the truth. Every operation carries a 180s timeout.
// emptyBody: a base body {} so operations with only optional inputs still post JSON.
const request = (url: string, emptyBody = false) => ({
	request: { method: 'POST' as const, url, timeout: 180000, ...(emptyBody ? { body: {} } : {}) },
});

const BILL = 'Failed calls and refused inputs are not charged; a not-found is charged.';

// A comma-separated text field sent as a list (one value: sent as a string).
const LIST =
	'={{ String($value).includes(",") ? String($value).split(",").map((v) => v.trim()).filter((v) => v) : String($value).trim() || undefined }}';

const CURRENCIES = [
	'AUD',
	'CAD',
	'CNY',
	'EUR',
	'GBP',
	'HKD',
	'JPY',
	'KRW',
	'MXN',
	'MYR',
	'PHP',
	'SGD',
	'TWD',
	'USD',
];

// Country and Currency options, one pair per operation (names are unique per collection).
const market = (prefix: string): INodeProperties[] => [
	{
		displayName: 'Country',
		name: `${prefix}Country`,
		type: 'string',
		default: '',
		placeholder: 'US',
		description:
			'The market: a 2-letter country code as GOAT lists it (Get Countries; Britain is UK, GB is accepted). Default US.',
		routing: {
			request: { body: { country: '={{ String($value).trim().toUpperCase() || undefined }}' } },
		},
	},
	{
		displayName: 'Currency',
		name: `${prefix}Currency`,
		type: 'options',
		default: 'USD',
		options: CURRENCIES.map((c) => ({ name: c, value: c })),
		description: "The display currency. Default: the country's currency in GOAT's list.",
		routing: { request: { body: { currency: '={{ $value }}' } } },
	},
];

export const goatOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['goat'] } },
		options: [
			{
				name: 'Get Brands',
				value: 'brands',
				action: 'Get goat brands',
				description: `GOAT: The brands GOAT lists, with product counts, for a query or category. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/goat/brands', true),
			},
			{
				name: 'Get Categories',
				value: 'categories',
				action: 'Get goat categories',
				description: `GOAT: The category tree with product counts, plus the size, gender, condition, color and year filter values. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/goat/categories', true),
			},
			{
				name: 'Get Countries',
				value: 'countries',
				action: 'Get goat countries',
				description:
					'GOAT: The countries and currencies GOAT lists (the values of Country and Currency). Costs 0 credits.',
				routing: request('/api/v1/goat/countries', true),
			},
			{
				name: 'Get Prices',
				value: 'prices',
				action: 'Get goat prices',
				description: `GOAT: The size prices of one product: lowest ask, instant-ship lowest, last sale and stock status per size, shoe condition and box condition, as shown by GOAT. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/goat/prices'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a goat product',
				description: `GOAT: One product by ID, slug or link: catalogue details plus one price row per size, shoe condition and box condition, as shown by GOAT. ${BILL} Costs 2 credits.`,
				routing: request('/api/v1/goat/product', true),
			},
			{
				name: 'Get Recent Sales',
				value: 'sales',
				action: 'Get goat recent sales',
				description: `GOAT: A product's recent sales, 20 a page: price, size and date, in US dollars in every market (no buyer data). ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/goat/sales'),
			},
			{
				name: 'Get Related Products',
				value: 'related',
				action: 'Get goat related products',
				description: `GOAT: The products GOAT recommends on a product's page (up to 8). ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/goat/related'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search goat products',
				description: `GOAT: Search products by keywords or style code: retail price, lowest price and instant-ship lowest as shown by GOAT, with condition, brand, category, gender, color, year, size and price filters. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/goat/search', true),
			},
		],
		default: 'search',
	},
];

export const goatFields: INodeProperties[] = [
	// -- Search Products --
	{
		displayName: 'Query',
		name: 'goatSearchQuery',
		type: 'string',
		default: '',
		placeholder: 'jordan 4',
		displayOptions: show(['search']),
		description:
			'Keywords, as typed in the GOAT search box. Optional: without a query or SKU the filters browse the whole catalogue.',
		routing: { request: { body: { query: '={{ String($value).trim() || undefined }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'goatSearchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['search']),
		options: [
			{
				displayName: 'Brand',
				name: 'goatSearchBrand',
				type: 'string',
				default: '',
				placeholder: 'air-jordan',
				description:
					'One or more brand slugs (Get Brands brands[].slug, e.g. nike, air-jordan, new-balance). Comma-separated.',
				routing: { request: { body: { brand: LIST } } },
			},
			{
				displayName: 'Category',
				name: 'goatSearchCategory',
				type: 'string',
				default: '',
				placeholder: 'footwear',
				description:
					'One or more category slugs (Get Categories categories[].slug: footwear, apparel, accessories, bags, ...). Comma-separated.',
				routing: { request: { body: { category: LIST } } },
			},
			{
				displayName: 'Collection',
				name: 'goatSearchCollection',
				type: 'string',
				default: '',
				placeholder: 'just-dropped',
				description:
					'A GOAT collection slug (e.g. just-dropped, most-wanted-new, new-arrivals-apparel)',
				routing: { request: { body: { collection: '={{ String($value).trim() || undefined }}' } } },
			},
			{
				displayName: 'Color',
				name: 'goatSearchShades',
				type: 'string',
				default: '',
				placeholder: 'black',
				description:
					'One or more color slugs (black, white, grey, multi-color, ...; Get Categories colors[].value). Comma-separated.',
				routing: { request: { body: { color: LIST } } },
			},
			{
				displayName: 'Condition',
				name: 'goatSearchCondition',
				type: 'multiOptions',
				default: [],
				options: [
					{ name: 'GOAT Clean', value: 'goat_clean' },
					{ name: 'New (No Defects)', value: 'new_no_defects' },
					{ name: 'New (With Defects)', value: 'new_with_defects' },
					{ name: 'Used', value: 'used' },
				],
				description: "One or more conditions, in GOAT's own codes",
				routing: {
					request: { body: { condition: '={{ $value && $value.length ? $value : undefined }}' } },
				},
			},
			...market('goatSearch'),
			{
				displayName: 'Gender',
				name: 'goatSearchGender',
				type: 'multiOptions',
				default: [],
				options: [
					{ name: 'Infant', value: 'infant' },
					{ name: 'Men', value: 'men' },
					{ name: 'Women', value: 'women' },
					{ name: 'Youth', value: 'youth' },
				],
				description: 'One or more of men, women, youth, infant',
				routing: {
					request: { body: { gender: '={{ $value && $value.length ? $value : undefined }}' } },
				},
			},
			{
				displayName: 'Instant Ship Only',
				name: 'goatSearchInstantShip',
				type: 'boolean',
				default: false,
				description:
					'Whether to send instant_ship = true. true: restrict to products GOAT shows with an instant-ship price.',
				routing: { request: { body: { instant_ship: '={{ $value }}' } } },
			},
			{
				displayName: 'Page',
				name: 'goatSearchPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 100 },
				description: 'Page (1-100), 12 products per page',
				routing: { request: { body: { page: '={{ $value }}' } } },
			},
			{
				displayName: 'Price Max (USD)',
				name: 'goatSearchPriceMax',
				type: 'number',
				default: 0,
				typeOptions: { minValue: 0, numberPrecision: 2 },
				description: 'Highest price, in US dollars',
				routing: { request: { body: { price_max: '={{ $value }}' } } },
			},
			{
				displayName: 'Price Min (USD)',
				name: 'goatSearchPriceMin',
				type: 'number',
				default: 0,
				typeOptions: { minValue: 0, numberPrecision: 2 },
				description:
					"Lowest price, in US dollars (GOAT's price filter is in USD whatever the display currency)",
				routing: { request: { body: { price_min: '={{ $value }}' } } },
			},
			{
				displayName: 'Product Type',
				name: 'goatSearchProductType',
				type: 'string',
				default: '',
				placeholder: 'sneakers',
				description:
					'One or more product type slugs (categories[].product_types[].slug: sneakers, boots, tops, bottoms, ...). Comma-separated.',
				routing: { request: { body: { product_type: LIST } } },
			},
			{
				displayName: 'Size',
				name: 'goatSearchSize',
				type: 'string',
				default: '',
				placeholder: '10',
				description:
					"A US shoe size (e.g. 10 or 10.5; the men's run unless one gender is filtered) or a size key from Get Categories (e.g. universal_tops_men_m). With a size, lowest_price is for that size. Comma-separated for several.",
				routing: { request: { body: { size: LIST } } },
			},
			{
				displayName: 'SKU',
				name: 'goatSearchSku',
				type: 'string',
				default: '',
				placeholder: 'IX8180 001',
				description: 'A style code (SKU), instead of a query',
				routing: { request: { body: { sku: '={{ String($value).trim() || undefined }}' } } },
			},
			{
				displayName: 'Sort',
				name: 'goatSearchSort',
				type: 'options',
				default: 'popular',
				options: [
					{ name: 'Newest Release', value: 'newest_release' },
					{ name: 'Popular', value: 'popular' },
					{ name: 'Price: High to Low', value: 'price_desc' },
					{ name: 'Price: Low to High', value: 'price_asc' },
				],
				description:
					'Popular (default), newest_release (release date, newest first; with a year, upcoming releases), price_asc or price_desc',
				routing: { request: { body: { sort: '={{ $value }}' } } },
			},
			{
				displayName: 'Under Retail Only',
				name: 'goatSearchUnderRetail',
				type: 'boolean',
				default: false,
				description:
					'Whether to send under_retail = true. true: restrict to products GOAT flags as under retail.',
				routing: { request: { body: { under_retail: '={{ $value }}' } } },
			},
			{
				displayName: 'Year',
				name: 'goatSearchYear',
				type: 'string',
				default: '',
				placeholder: '2025',
				description:
					'One or more release years (e.g. 2025; a coming year with sort newest_release lists upcoming releases). Comma-separated.',
				routing: { request: { body: { year: LIST } } },
			},
		],
	},

	// -- Get Product --
	{
		displayName: 'Product ID',
		name: 'goatProductId',
		type: 'string',
		default: '',
		placeholder: '1730008',
		displayOptions: show(['product']),
		description: 'A GOAT product ID (the ID of a Search Products item). Give a product ID, a slug or a URL.',
		routing: { request: { body: { product_id: '={{ String($value).trim() || undefined }}' } } },
	},
	{
		displayName: 'Slug',
		name: 'goatProductSlug',
		type: 'string',
		default: '',
		placeholder: 'air-jordan-4-retro-og-bred-2026-ix8180-001',
		displayOptions: show(['product']),
		description: 'A GOAT product slug (Search Products items[].slug), instead of the product ID',
		routing: { request: { body: { slug: '={{ String($value).trim() || undefined }}' } } },
	},
	{
		displayName: 'URL',
		name: 'goatProductUrl',
		type: 'string',
		default: '',
		displayOptions: show(['product']),
		description: 'A goat.com product link, instead of the product ID or slug',
		routing: { request: { body: { url: '={{ String($value).trim() || undefined }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'goatProductOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['product']),
		options: market('goatProduct'),
	},

	// -- Get Prices --
	{
		displayName: 'Product ID',
		name: 'goatPricesProductId',
		type: 'string',
		required: true,
		default: '',
		placeholder: '1068308',
		displayOptions: show(['prices']),
		description: 'A GOAT product ID (the ID of a Search Products item or of Get Product)',
		routing: { request: { body: { product_id: '={{ String($value).trim() }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'goatPricesOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['prices']),
		options: market('goatPrices'),
	},

	// -- Get Recent Sales --
	{
		displayName: 'Slug',
		name: 'goatSalesSlug',
		type: 'string',
		required: true,
		default: '',
		placeholder: '990v6-made-in-usa-castlerock-m990gl6',
		displayOptions: show(['sales']),
		description: 'A GOAT product slug (Search Products items[].slug) or a goat.com product link',
		routing: { request: { body: { slug: '={{ String($value).trim() }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'goatSalesOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['sales']),
		options: [
			{
				displayName: 'Cursor',
				name: 'goatSalesCursor',
				type: 'string',
				default: '',
				description: 'Next_cursor of the previous page, for older sales',
				routing: { request: { body: { cursor: '={{ String($value).trim() || undefined }}' } } },
			},
		],
	},

	// -- Get Brands --
	{
		displayName: 'Additional Options',
		name: 'goatBrandsOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['brands']),
		options: [
			{
				displayName: 'Category',
				name: 'goatBrandsCategory',
				type: 'string',
				default: '',
				placeholder: 'apparel',
				description:
					'Restrict to brands in these categories (Get Categories categories[].slug). Comma-separated.',
				routing: { request: { body: { category: LIST } } },
			},
			...market('goatBrands'),
			{
				displayName: 'Query',
				name: 'goatBrandsQuery',
				type: 'string',
				default: '',
				placeholder: 'supreme',
				description: 'Restrict to brands with products matching these keywords',
				routing: { request: { body: { query: '={{ String($value).trim() || undefined }}' } } },
			},
		],
	},

	// -- Get Categories --
	{
		displayName: 'Additional Options',
		name: 'goatCategoriesOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['categories']),
		options: [
			{
				displayName: 'Brand',
				name: 'goatCategoriesBrand',
				type: 'string',
				default: '',
				placeholder: 'nike',
				description: 'Counts for these brands (Get Brands brands[].slug). Comma-separated.',
				routing: { request: { body: { brand: LIST } } },
			},
			...market('goatCategories'),
			{
				displayName: 'Query',
				name: 'goatCategoriesQuery',
				type: 'string',
				default: '',
				placeholder: 'dunk low',
				description: 'Counts for products matching these keywords',
				routing: { request: { body: { query: '={{ String($value).trim() || undefined }}' } } },
			},
		],
	},

	// -- Get Related Products --
	{
		displayName: 'Product ID',
		name: 'goatRelatedProductId',
		type: 'string',
		required: true,
		default: '',
		placeholder: '1068308',
		displayOptions: show(['related']),
		description: 'A GOAT product ID (the ID of a Search Products item)',
		routing: { request: { body: { product_id: '={{ String($value).trim() }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'goatRelatedOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['related']),
		options: market('goatRelated'),
	},

	// -- Get Countries --
	{
		displayName: 'Additional Options',
		name: 'goatCountriesOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['countries']),
		options: [
			{
				displayName: 'Ships To Only',
				name: 'goatCountriesShipsTo',
				type: 'boolean',
				default: false,
				description:
					'Whether to send ships_to = true. true: restrict to the countries GOAT lists as shipped to.',
				routing: { request: { body: { ships_to: '={{ $value }}' } } },
			},
		],
	},
];
