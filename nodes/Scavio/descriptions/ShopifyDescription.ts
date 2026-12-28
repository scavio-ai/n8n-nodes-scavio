import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['shopify'], operation, ...extra },
});

// Shopify stores (any store built on Shopify, read by its domain; the store's own currency and markets), 8 operations,
// 1 credit each. credits_used is the truth. Every operation carries a 180s timeout. Get Product needs a handle or a
// URL; Get Recommendations needs a product ID or a handle; page x limit stays within 25,000; the domain must be a bare
// public hostname. The backend checks these (refused inputs: 400, not charged). Not affiliated with Shopify.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 180000, body: {} },
});

const TEXT = '={{ String($value).trim() || undefined }}';

const COLLECTION_SORTS = [
	{ name: 'Best Selling', value: 'best-selling' },
	{ name: 'Date: New to Old', value: 'created-descending' },
	{ name: 'Date: Old to New', value: 'created-ascending' },
	{ name: 'Featured (Manual)', value: 'manual' },
	{ name: 'Price: High to Low', value: 'price-descending' },
	{ name: 'Price: Low to High', value: 'price-ascending' },
	{ name: 'Title: A to Z', value: 'title-ascending' },
	{ name: 'Title: Z to A', value: 'title-descending' },
];
const SEARCH_SORTS = [
	{ name: 'Date: New to Old', value: 'created-descending' },
	{ name: 'Date: Old to New', value: 'created-ascending' },
	{ name: 'Price: High to Low', value: 'price-descending' },
	{ name: 'Price: Low to High', value: 'price-ascending' },
	{ name: 'Relevance', value: 'relevance' },
	{ name: 'Title: A to Z', value: 'title-ascending' },
	{ name: 'Title: Z to A', value: 'title-descending' },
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

const countryOption = (name: string): INodeProperties => ({
	displayName: 'Country',
	name,
	type: 'string',
	default: '',
	placeholder: 'GB',
	description:
		'Two-letter country code (ISO 3166-1 alpha-2) to price for, when the store sells to that country as a separate market. Without it: what a US visitor sees.',
	routing: { request: { body: { country: '={{ String($value).trim().toUpperCase() || undefined }}' } } },
});

const pageOption = (name: string, max: number, description: string): INodeProperties => ({
	displayName: 'Page',
	name,
	type: 'number',
	default: 1,
	typeOptions: { minValue: 1, maxValue: max },
	description,
	routing: { request: { body: { page: '={{ $value }}' } } },
});

const limitOption = (name: string, max: number, defaultValue: number, description: string): INodeProperties => ({
	displayName: 'Limit',
	name,
	type: 'number',
	default: defaultValue,
	typeOptions: { minValue: 1, maxValue: max },
	description,
	routing: { request: { body: { limit: '={{ $value }}' } } },
});

const queryField = (operation: string, name: string, description: string): INodeProperties => ({
	displayName: 'Query',
	name,
	type: 'string',
	required: true,
	default: '',
	placeholder: 'knife',
	displayOptions: show([operation]),
	description,
	routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
});

export const shopifyOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['shopify'] } },
		options: [
			{
				name: 'Get Collection Products',
				value: 'collectionProducts',
				action: 'Get shopify collection products',
				description: "One collection's products by collection handle",
				routing: request('/api/v1/shopify/collection-products'),
			},
			{
				name: 'Get Collections',
				value: 'collections',
				action: 'Get shopify collections',
				description: "The store's published collections, up to 250 per page",
				routing: request('/api/v1/shopify/collections'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a shopify product',
				description: 'One product by handle or product link',
				routing: request('/api/v1/shopify/product'),
			},
			{
				name: 'Get Products',
				value: 'products',
				action: 'Get shopify products',
				description: "The store's catalog, newest published first, up to 250 per page",
				routing: request('/api/v1/shopify/products'),
			},
			{
				name: 'Get Recommendations',
				value: 'recommendations',
				action: 'Get shopify product recommendations',
				description: 'Up to 10 products the store recommends with one product',
				routing: request('/api/v1/shopify/recommendations'),
			},
			{
				name: 'Get Search Suggestions',
				value: 'suggestions',
				action: 'Get shopify search suggestions',
				description: "The suggestions the store's search box shows for the start of a search",
				routing: request('/api/v1/shopify/suggestions'),
			},
			{
				name: 'Get Store',
				value: 'store',
				action: 'Get a shopify store',
				description: "The store's name, currency and other identity details",
				routing: request('/api/v1/shopify/store'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search shopify products',
				description: "The store's own product search by keywords",
				routing: request('/api/v1/shopify/search'),
			},
		],
		default: 'products',
	},
];

export const shopifyFields: INodeProperties[] = [
	// -- Every operation --
	{
		displayName: 'Domain',
		name: 'shopifyDomain',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'www.leatherman.com',
		displayOptions: show(['store', 'products', 'product', 'collections', 'collectionProducts', 'search', 'suggestions', 'recommendations']),
		description:
			"The store's domain, bare: example.com or shop.example.com (a leading https:// and a trailing / are accepted). No path, query, port or user; IP addresses, localhost and internal names are refused.",
		routing: { request: { body: { domain: '={{ String($value).trim() }}' } } },
	},

	// -- Get Store --
	options('shopifyStoreOptions', ['store'], [countryOption('shopifyStoreCountry')]),

	// -- Get Products --
	options('shopifyProductsOptions', ['products'], [
		countryOption('shopifyProductsCountry'),
		limitOption('shopifyProductsLimit', 250, 50, 'Products per page (1-250, default 50)'),
		pageOption('shopifyProductsPage', 25000, 'Page (1+); Page x Limit must stay within 25,000'),
	]),

	// -- Get Product --
	{
		displayName: 'Handle',
		name: 'shopifyProductHandle',
		type: 'string',
		default: '',
		placeholder: 'curl',
		displayOptions: show(['product']),
		description: "The product's handle, as in its link (/products/HANDLE). Give a handle or a URL.",
		routing: { request: { body: { handle: TEXT } } },
	},
	{
		displayName: 'URL',
		name: 'shopifyProductUrl',
		type: 'string',
		default: '',
		displayOptions: show(['product']),
		description: 'A product link on the same store, instead of the handle',
		routing: { request: { body: { url: TEXT } } },
	},
	options('shopifyProductOptions', ['product'], [countryOption('shopifyProductCountry')]),

	// -- Get Collections --
	options('shopifyCollectionsOptions', ['collections'], [
		limitOption('shopifyCollectionsLimit', 250, 50, 'Collections per page (1-250, default 50)'),
		pageOption('shopifyCollectionsPage', 25000, 'Page (1+); Page x Limit must stay within 25,000'),
	]),

	// -- Get Collection Products --
	{
		displayName: 'Collection Handle',
		name: 'shopifyCollectionHandle',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'multi-tools',
		displayOptions: show(['collectionProducts']),
		description: "The collection's handle (handle from Get Collections, or /collections/HANDLE in its link)",
		routing: { request: { body: { handle: '={{ String($value).trim() }}' } } },
	},
	options('shopifyCollectionProductsOptions', ['collectionProducts'], [
		countryOption('shopifyCollectionProductsCountry'),
		limitOption(
			'shopifyCollectionProductsLimit',
			250,
			50,
			"Products per page without Sort (1-250, default 50). With Sort the store's own page size applies.",
		),
		pageOption(
			'shopifyCollectionProductsPage',
			25000,
			'Page (1+). Without Sort, Page x Limit must stay within 25,000; with Sort, 1-100.',
		),
		{
			displayName: 'Sort',
			name: 'shopifyCollectionProductsSort',
			type: 'options',
			default: 'best-selling',
			options: COLLECTION_SORTS,
			description: "The store's collection page in this order. Without it: the collection's default order with Limit per page.",
			routing: { request: { body: { sort: '={{ $value }}' } } },
		},
	]),

	// -- Search Products --
	queryField('search', 'shopifySearchQuery', "Keywords, as typed in the store's search box"),
	options('shopifySearchOptions', ['search'], [
		{
			displayName: 'Available Only',
			name: 'shopifySearchAvailableOnly',
			type: 'boolean',
			default: false,
			description: 'Whether to keep only products the store shows as available',
			routing: { request: { body: { available_only: '={{ $value || undefined }}' } } },
		},
		countryOption('shopifySearchCountry'),
		pageOption('shopifySearchPage', 100, "Page (1-100); the number per page is the store's own"),
		{
			displayName: 'Price Max',
			name: 'shopifySearchPriceMax',
			type: 'number',
			default: 0,
			typeOptions: { minValue: 0, maxValue: 10000000 },
			description: "Highest price, in the store's currency",
			routing: { request: { body: { price_max: '={{ $value }}' } } },
		},
		{
			displayName: 'Price Min',
			name: 'shopifySearchPriceMin',
			type: 'number',
			default: 0,
			typeOptions: { minValue: 0, maxValue: 10000000 },
			description: "Lowest price, in the store's currency",
			routing: { request: { body: { price_min: '={{ $value }}' } } },
		},
		{
			displayName: 'Sort',
			name: 'shopifySearchSort',
			type: 'options',
			default: 'relevance',
			options: SEARCH_SORTS,
			description: 'Order of the results (default relevance)',
			routing: { request: { body: { sort: '={{ $value }}' } } },
		},
	]),

	// -- Get Search Suggestions --
	queryField('suggestions', 'shopifySuggestionsQuery', 'The start of a search, as typed'),
	options('shopifySuggestionsOptions', ['suggestions'], [
		countryOption('shopifySuggestionsCountry'),
		limitOption('shopifySuggestionsLimit', 10, 10, 'Suggestions per type (1-10, default 10)'),
	]),

	// -- Get Recommendations --
	{
		displayName: 'Product ID',
		name: 'shopifyRecommendationsProductId',
		type: 'string',
		default: '',
		placeholder: '7818495262813',
		displayOptions: show(['recommendations']),
		description: "The product's numeric ID (ID from Get Products or Get Product). Give a product ID or a handle.",
		routing: { request: { body: { product_id: TEXT } } },
	},
	{
		displayName: 'Handle',
		name: 'shopifyRecommendationsHandle',
		type: 'string',
		default: '',
		placeholder: 'curl',
		displayOptions: show(['recommendations']),
		description: "The product's handle, instead of the product ID",
		routing: { request: { body: { handle: TEXT } } },
	},
	options('shopifyRecommendationsOptions', ['recommendations'], [
		countryOption('shopifyRecommendationsCountry'),
		limitOption('shopifyRecommendationsLimit', 10, 10, 'Products (1-10, default 10)'),
	]),
];
