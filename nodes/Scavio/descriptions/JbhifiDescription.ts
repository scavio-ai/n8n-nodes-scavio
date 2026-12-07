import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['jbhifi'], operation, ...extra },
});

// JB Hi-Fi (jbhifi.com.au, AUD, country au; jbhifi.co.nz, NZD, country nz), 11 operations. Credits: 1 credit a call; get_jbhifi_store_stock with a postcode and get_jbhifi_reviews by sku alone 2; credits_used is the truth. Every operation carries a 180s timeout.
// emptyBody: a base body {} so operations with only optional inputs still post JSON.
const request = (url: string, emptyBody = false) => ({
	request: { method: 'POST' as const, url, timeout: 180000, ...(emptyBody ? { body: {} } : {}) },
});

const BILL = 'Failed calls and refused inputs are not charged; a not-found is charged.';

export const jbhifiOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['jbhifi'] } },
		options: [
			{
				name: 'Find Stores',
				value: 'stores',
				action: 'Find jb hi fi stores',
				description: `JB Hi-Fi: Stores nearest a postcode or all, by state or type: address, phone, hours. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/jbhifi/stores', true),
			},
			{
				name: 'Get Brand Products',
				value: 'brand',
				action: 'Get jb hi fi brand products',
				description: `JB Hi-Fi: One brand's products, inside a collection or by name. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/jbhifi/brand'),
			},
			{
				name: 'Get Catalogues',
				value: 'catalogues',
				action: 'Get jb hi fi catalogues',
				description: `JB Hi-Fi: The current catalogues with their dates. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/jbhifi/catalogues', true),
			},
			{
				name: 'Get Categories',
				value: 'categories',
				action: 'Get jb hi fi categories',
				description: `JB Hi-Fi: The site menu with its collection paths. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/jbhifi/categories', true),
			},
			{
				name: 'Get Category Products',
				value: 'category',
				action: 'Get jb hi fi category products',
				description: `JB Hi-Fi: One collection's products, with sort and filters. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/jbhifi/category'),
			},
			{
				name: 'Get Deals',
				value: 'deals',
				action: 'Get jb hi fi deals',
				description: `JB Hi-Fi: On sale, hottest or clearance deals, or any deals collection. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/jbhifi/deals', true),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a jb hi fi product',
				description: `JB Hi-Fi: One product by handle, SKU or link: price, was price when shown, cashback, availability. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/jbhifi/product', true),
			},
			{
				name: 'Get Reviews',
				value: 'reviews',
				action: 'Get jb hi fi reviews',
				description: `JB Hi-Fi: A product's customer reviews (no reviewer names). ${BILL} Costs 1 credit; 2 by SKU alone.`,
				routing: request('/api/v1/jbhifi/reviews', true),
			},
			{
				name: 'Get Search Suggestions',
				value: 'suggestions',
				action: 'Get jb hi fi search suggestions',
				description: `JB Hi-Fi: The search box suggestions: queries, products, collections. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/jbhifi/suggestions'),
			},
			{
				name: 'Get Store Stock',
				value: 'store-stock',
				action: 'Get jb hi fi store stock',
				description:
					'JB Hi-Fi: In stock and on display flags per store, by store IDs or nearest a postcode (no unit counts). , Costs 1 credit by store ID, 2 by postcode.',
				routing: request('/api/v1/jbhifi/store-stock', true),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search jb hi fi products',
				description: `JB Hi-Fi: Search products with eight sorts, brand and the listing's facet filters. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/jbhifi/search'),
			},
		],
		default: 'search',
	},
];

export const jbhifiFields: INodeProperties[] = [
	{
		displayName: 'Country',
		name: 'jbhifiCountry',
		type: 'options',
		default: 'au',
		options: [
			{ name: 'Australia (jbhifi.com.au, AUD)', value: 'au' },
			{ name: 'New Zealand (jbhifi.co.nz, NZD)', value: 'nz' },
		],
		displayOptions: show([
			'search',
			'product',
			'store-stock',
			'stores',
			'category',
			'brand',
			'deals',
			'categories',
			'catalogues',
			'suggestions',
			'reviews',
		]),
		description:
			'Au (jbhifi.com.au, AUD, default) or nz (jbhifi.co.nz, NZD). A JB Hi-Fi link sets it. SKUs and store IDs differ between the two.',
		routing: { request: { body: { country: '={{ $value === "au" ? undefined : $value }}' } } },
	},

	// -- Search Products --
	{
		displayName: 'Query',
		name: 'jbhifiSearchQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'airpods',
		displayOptions: show(['search']),
		description: 'Keywords (required)',
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'jbhifiSearchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['search']),
		options: [
			{
				displayName: 'Brand',
				name: 'jbhifiSearchBrand',
				type: 'string',
				default: '',
				placeholder: 'SONY',
				description: 'Products of this brand (facets.Brand[].value)',
				routing: { request: { body: { brand: '={{ String($value).trim() || undefined }}' } } },
			},
			{
				displayName: 'Filters',
				name: 'jbhifiSearchFilters',
				type: 'json',
				default: '{}',
				description:
					'Facet filters as the listing\'s facets name them: { name: value or [values] } (e.g. Category, "Sold by", "Screen Size (Inches)"). Example: {"Category": "Gaming monitors"}.',
				routing: {
					request: {
						body: { filters: '={{ typeof $value === "string" ? JSON.parse($value) : $value }}' },
					},
				},
			},
			{
				displayName: 'Page',
				name: 'jbhifiSearchPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 8 },
				description: 'Page, 1-8 (default 1)',
				routing: { request: { body: { page: '={{ $value }}' } } },
			},
			{
				displayName: 'Page Size',
				name: 'jbhifiSearchPageSize',
				type: 'options',
				default: 36,
				options: [
					{ name: '100', value: 100 },
					{ name: '36', value: 36 },
					{ name: '72', value: 72 },
				],
				description: '36 (default), 72 or 100 products a page',
				routing: { request: { body: { page_size: '={{ $value }}' } } },
			},
			{
				displayName: 'Sort',
				name: 'jbhifiSearchSort',
				type: 'options',
				default: 'relevance',
				options: [
					{ name: 'Name: A to Z', value: 'name_asc' },
					{ name: 'Name: Z to A', value: 'name_desc' },
					{ name: 'Newest', value: 'newest' },
					{ name: 'Oldest', value: 'oldest' },
					{ name: 'Price: High to Low', value: 'price_desc' },
					{ name: 'Price: Low to High', value: 'price_asc' },
					{ name: 'Rating: High to Low', value: 'rating_desc' },
					{ name: 'Relevance', value: 'relevance' },
				],
				description:
					'Relevance (default), price_asc, price_desc, newest, oldest, name_asc, name_desc, rating_desc',
				routing: { request: { body: { sort: '={{ $value }}' } } },
			},
		],
	},

	// -- Get Product --
	{
		displayName: 'Handle',
		name: 'jbhifiProductHandle',
		type: 'string',
		default: '',
		placeholder: 'apple-airpods-5',
		displayOptions: show(['product']),
		description:
			'A product handle (items[].handle; the end of a product link). Send handle, sku or URL.',
		routing: { request: { body: { handle: '={{ String($value).trim() || undefined }}' } } },
	},
	{
		displayName: 'SKU',
		name: 'jbhifiProductSku',
		type: 'string',
		default: '',
		placeholder: '640446',
		displayOptions: show(['product']),
		description: 'A JB Hi-Fi SKU (items[].sku) of the market in country',
		routing: { request: { body: { sku: '={{ String($value).trim() || undefined }}' } } },
	},
	{
		displayName: 'Link',
		name: 'jbhifiProductUrl',
		type: 'string',
		default: '',
		displayOptions: show(['product']),
		description: 'A jbhifi.com.au or jbhifi.co.nz product link (sets country)',
		routing: { request: { body: { url: '={{ String($value).trim() || undefined }}' } } },
	},

	// -- Get Store Stock --
	{
		displayName: 'Handle',
		name: 'jbhifiStoreStockHandle',
		type: 'string',
		default: '',
		placeholder: 'apple-airpods-5',
		displayOptions: show(['store-stock']),
		description:
			'A product handle (items[].handle; the end of a product link). Send handle, sku or URL.',
		routing: { request: { body: { handle: '={{ String($value).trim() || undefined }}' } } },
	},
	{
		displayName: 'SKU',
		name: 'jbhifiStoreStockSku',
		type: 'string',
		default: '',
		placeholder: '640446',
		displayOptions: show(['store-stock']),
		description: 'A JB Hi-Fi SKU (items[].sku) of the market in country',
		routing: { request: { body: { sku: '={{ String($value).trim() || undefined }}' } } },
	},
	{
		displayName: 'Link',
		name: 'jbhifiStoreStockUrl',
		type: 'string',
		default: '',
		displayOptions: show(['store-stock']),
		description: 'A jbhifi.com.au or jbhifi.co.nz product link (sets country)',
		routing: { request: { body: { url: '={{ String($value).trim() || undefined }}' } } },
	},
	{
		displayName: 'Store ID',
		name: 'jbhifiStoreStockStoreId',
		type: 'string',
		default: '',
		placeholder: '99, 2',
		displayOptions: show(['store-stock']),
		description:
			'1-20 JB Hi-Fi store IDs (stores[].store_id) of the market: a list, a number or comma-separated. Send store_id or postcode. One value, or several comma-separated.',
		routing: {
			request: {
				body: {
					store_id:
						'={{ String($value).includes(",") ? String($value).split(",").map((v) => v.trim()).filter((v) => v) : String($value).trim() || undefined }}',
				},
			},
		},
	},
	{
		displayName: 'Postcode',
		name: 'jbhifiStoreStockPostcode',
		type: 'string',
		default: '',
		placeholder: '3000',
		displayOptions: show(['store-stock']),
		description: 'A 4-digit postcode: the stores nearest it',
		routing: { request: { body: { postcode: '={{ String($value).trim() || undefined }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'jbhifiStoreStockOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['store-stock']),
		options: [
			{
				displayName: 'Max Results',
				name: 'jbhifiStoreStockLimit',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 50 },
				description: 'With postcode: stores to return, 1-50 (default 10)',
				routing: { request: { body: { limit: '={{ $value }}' } } },
			},
		],
	},

	// -- Find Stores --
	{
		displayName: 'Additional Options',
		name: 'jbhifiStoresOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['stores']),
		options: [
			{
				displayName: 'Max Results',
				name: 'jbhifiStoresLimit',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 300 },
				description: 'Stores to return, 1-300 (default 20 near a postcode, else all)',
				routing: { request: { body: { limit: '={{ $value }}' } } },
			},
			{
				displayName: 'Postcode',
				name: 'jbhifiStoresPostcode',
				type: 'string',
				default: '',
				placeholder: '2000',
				description:
					'A 4-digit postcode: stores sorted nearest it, with distance_km. Without it, every store of the market.',
				routing: { request: { body: { postcode: '={{ String($value).trim() || undefined }}' } } },
			},
			{
				displayName: 'State',
				name: 'jbhifiStoresState',
				type: 'string',
				default: '',
				placeholder: 'NSW',
				description:
					'Australia: ACT, NSW, NT, QLD, SA, TAS, VIC or WA. New Zealand: North Island or South Island.',
				routing: { request: { body: { state: '={{ String($value).trim() || undefined }}' } } },
			},
			{
				displayName: 'Type',
				name: 'jbhifiStoresType',
				type: 'options',
				default: 'store',
				options: [
					{ name: 'Home', value: 'home' },
					{ name: 'Store', value: 'store' },
					{ name: 'Warehouse', value: 'warehouse' },
				],
				description: 'Store, home (JB Hi-Fi Home) or warehouse',
				routing: { request: { body: { type: '={{ $value }}' } } },
			},
		],
	},

	// -- Get Category Products --
	{
		displayName: 'Category',
		name: 'jbhifiCategoryCategory',
		type: 'string',
		required: true,
		default: '',
		placeholder: '/collections/headphones-speakers-audio/over-ear-wireless-headphones',
		displayOptions: show(['category']),
		description:
			'A collection path from categories (menus[].collection) or a JB Hi-Fi collection link',
		routing: { request: { body: { category: '={{ String($value).trim() }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'jbhifiCategoryOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['category']),
		options: [
			{
				displayName: 'Brand',
				name: 'jbhifiCategoryBrand',
				type: 'string',
				default: '',
				placeholder: 'SONY',
				description: 'Products of this brand (facets.Brand[].value)',
				routing: { request: { body: { brand: '={{ String($value).trim() || undefined }}' } } },
			},
			{
				displayName: 'Filters',
				name: 'jbhifiCategoryFilters',
				type: 'json',
				default: '{}',
				description:
					'Facet filters as the listing\'s facets name them: { name: value or [values] } (e.g. Category, "Sold by", "Screen Size (Inches)"). Example: {"Category": "Gaming monitors"}.',
				routing: {
					request: {
						body: { filters: '={{ typeof $value === "string" ? JSON.parse($value) : $value }}' },
					},
				},
			},
			{
				displayName: 'Page',
				name: 'jbhifiCategoryPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 8 },
				description: 'Page, 1-8 (default 1)',
				routing: { request: { body: { page: '={{ $value }}' } } },
			},
			{
				displayName: 'Page Size',
				name: 'jbhifiCategoryPageSize',
				type: 'options',
				default: 36,
				options: [
					{ name: '100', value: 100 },
					{ name: '36', value: 36 },
					{ name: '72', value: 72 },
				],
				description: '36 (default), 72 or 100 products a page',
				routing: { request: { body: { page_size: '={{ $value }}' } } },
			},
			{
				displayName: 'Sort',
				name: 'jbhifiCategorySort',
				type: 'options',
				default: 'relevance',
				options: [
					{ name: 'Name: A to Z', value: 'name_asc' },
					{ name: 'Name: Z to A', value: 'name_desc' },
					{ name: 'Newest', value: 'newest' },
					{ name: 'Oldest', value: 'oldest' },
					{ name: 'Price: High to Low', value: 'price_desc' },
					{ name: 'Price: Low to High', value: 'price_asc' },
					{ name: 'Rating: High to Low', value: 'rating_desc' },
					{ name: 'Relevance', value: 'relevance' },
				],
				description:
					'Relevance (default), price_asc, price_desc, newest, oldest, name_asc, name_desc, rating_desc',
				routing: { request: { body: { sort: '={{ $value }}' } } },
			},
		],
	},

	// -- Get Brand Products --
	{
		displayName: 'Brand',
		name: 'jbhifiBrandBrand',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'SONY',
		displayOptions: show(['brand']),
		description: 'A brand as the facets write it (facets.Brand[].value)',
		routing: { request: { body: { brand: '={{ String($value).trim() }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'jbhifiBrandOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['brand']),
		options: [
			{
				displayName: 'Category',
				name: 'jbhifiBrandCategory',
				type: 'string',
				default: '',
				placeholder: '/collections/tvs',
				description: 'A collection path: the brand inside it',
				routing: { request: { body: { category: '={{ String($value).trim() || undefined }}' } } },
			},
			{
				displayName: 'Filters',
				name: 'jbhifiBrandFilters',
				type: 'json',
				default: '{}',
				description:
					'Facet filters as the listing\'s facets name them: { name: value or [values] } (e.g. Category, "Sold by", "Screen Size (Inches)"). Example: {"Category": "Gaming monitors"}.',
				routing: {
					request: {
						body: { filters: '={{ typeof $value === "string" ? JSON.parse($value) : $value }}' },
					},
				},
			},
			{
				displayName: 'Page',
				name: 'jbhifiBrandPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 8 },
				description: 'Page, 1-8 (default 1)',
				routing: { request: { body: { page: '={{ $value }}' } } },
			},
			{
				displayName: 'Page Size',
				name: 'jbhifiBrandPageSize',
				type: 'options',
				default: 36,
				options: [
					{ name: '100', value: 100 },
					{ name: '36', value: 36 },
					{ name: '72', value: 72 },
				],
				description: '36 (default), 72 or 100 products a page',
				routing: { request: { body: { page_size: '={{ $value }}' } } },
			},
			{
				displayName: 'Sort',
				name: 'jbhifiBrandSort',
				type: 'options',
				default: 'relevance',
				options: [
					{ name: 'Name: A to Z', value: 'name_asc' },
					{ name: 'Name: Z to A', value: 'name_desc' },
					{ name: 'Newest', value: 'newest' },
					{ name: 'Oldest', value: 'oldest' },
					{ name: 'Price: High to Low', value: 'price_desc' },
					{ name: 'Price: Low to High', value: 'price_asc' },
					{ name: 'Rating: High to Low', value: 'rating_desc' },
					{ name: 'Relevance', value: 'relevance' },
				],
				description:
					'Relevance (default), price_asc, price_desc, newest, oldest, name_asc, name_desc, rating_desc',
				routing: { request: { body: { sort: '={{ $value }}' } } },
			},
		],
	},

	// -- Get Deals --
	{
		displayName: 'Collection',
		name: 'jbhifiDealsCollection',
		type: 'string',
		default: '',
		placeholder: '/collections/hot-deals-on-tvs',
		displayOptions: show(['deals']),
		description: 'Any deals or clearance collection path from categories',
		routing: { request: { body: { collection: '={{ String($value).trim() || undefined }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'jbhifiDealsOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['deals']),
		options: [
			{
				displayName: 'Brand',
				name: 'jbhifiDealsBrand',
				type: 'string',
				default: '',
				placeholder: 'SONY',
				description: 'Products of this brand (facets.Brand[].value)',
				routing: { request: { body: { brand: '={{ String($value).trim() || undefined }}' } } },
			},
			{
				displayName: 'Deal',
				name: 'jbhifiDealsDeal',
				type: 'options',
				default: 'on_sale',
				options: [
					{ name: 'Clearance', value: 'clearance' },
					{ name: 'Hottest', value: 'hottest' },
					{ name: 'On Sale', value: 'on_sale' },
				],
				description: 'On_sale (default), hottest or clearance. Send deal or collection.',
				routing: { request: { body: { deal: '={{ $value }}' } } },
			},
			{
				displayName: 'Filters',
				name: 'jbhifiDealsFilters',
				type: 'json',
				default: '{}',
				description:
					'Facet filters as the listing\'s facets name them: { name: value or [values] } (e.g. Category, "Sold by", "Screen Size (Inches)"). Example: {"Category": "Gaming monitors"}.',
				routing: {
					request: {
						body: { filters: '={{ typeof $value === "string" ? JSON.parse($value) : $value }}' },
					},
				},
			},
			{
				displayName: 'Page',
				name: 'jbhifiDealsPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 8 },
				description: 'Page, 1-8 (default 1)',
				routing: { request: { body: { page: '={{ $value }}' } } },
			},
			{
				displayName: 'Page Size',
				name: 'jbhifiDealsPageSize',
				type: 'options',
				default: 36,
				options: [
					{ name: '100', value: 100 },
					{ name: '36', value: 36 },
					{ name: '72', value: 72 },
				],
				description: '36 (default), 72 or 100 products a page',
				routing: { request: { body: { page_size: '={{ $value }}' } } },
			},
			{
				displayName: 'Sort',
				name: 'jbhifiDealsSort',
				type: 'options',
				default: 'relevance',
				options: [
					{ name: 'Name: A to Z', value: 'name_asc' },
					{ name: 'Name: Z to A', value: 'name_desc' },
					{ name: 'Newest', value: 'newest' },
					{ name: 'Oldest', value: 'oldest' },
					{ name: 'Price: High to Low', value: 'price_desc' },
					{ name: 'Price: Low to High', value: 'price_asc' },
					{ name: 'Rating: High to Low', value: 'rating_desc' },
					{ name: 'Relevance', value: 'relevance' },
				],
				description:
					'Relevance (default), price_asc, price_desc, newest, oldest, name_asc, name_desc, rating_desc',
				routing: { request: { body: { sort: '={{ $value }}' } } },
			},
		],
	},

	// -- Get Categories --

	// -- Get Catalogues --

	// -- Get Search Suggestions --
	{
		displayName: 'Query',
		name: 'jbhifiSuggestionsQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'ps5',
		displayOptions: show(['suggestions']),
		description: 'The text typed so far (2-60 characters). A SKU finds its product.',
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},

	// -- Get Reviews --
	{
		displayName: 'Handle',
		name: 'jbhifiReviewsHandle',
		type: 'string',
		default: '',
		placeholder: 'apple-airpods-5',
		displayOptions: show(['reviews']),
		description:
			'A product handle (items[].handle; the end of a product link). Send handle, sku or URL.',
		routing: { request: { body: { handle: '={{ String($value).trim() || undefined }}' } } },
	},
	{
		displayName: 'SKU',
		name: 'jbhifiReviewsSku',
		type: 'string',
		default: '',
		placeholder: '640446',
		displayOptions: show(['reviews']),
		description: 'A JB Hi-Fi SKU (items[].sku) of the market in country',
		routing: { request: { body: { sku: '={{ String($value).trim() || undefined }}' } } },
	},
	{
		displayName: 'Link',
		name: 'jbhifiReviewsUrl',
		type: 'string',
		default: '',
		displayOptions: show(['reviews']),
		description: 'A jbhifi.com.au or jbhifi.co.nz product link (sets country)',
		routing: { request: { body: { url: '={{ String($value).trim() || undefined }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'jbhifiReviewsOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['reviews']),
		options: [
			{
				displayName: 'Page',
				name: 'jbhifiReviewsPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 5 },
				description: 'Page, 1-5 (default 1): page 1 holds 8 reviews, each further page up to 30',
				routing: { request: { body: { page: '={{ $value }}' } } },
			},
		],
	},
];
