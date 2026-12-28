import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['asda'], operation, ...extra },
});

// Asda (asda.com groceries, one of the UK's largest supermarket chains; Great Britain, GBP; no George clothing), 8
// operations, 1 credit each; credits_used is the truth. Search, category and offer listings take 10-60 s, so every
// operation carries a 180s timeout.
// emptyBody: a base body {} so operations with only optional inputs still post JSON.
const request = (url: string, emptyBody = false) => ({
	request: { method: 'POST' as const, url, timeout: 180000, ...(emptyBody ? { body: {} } : {}) },
});

const pageOption = (name: string): INodeProperties => ({
	displayName: 'Page',
	name,
	type: 'number',
	default: 1,
	typeOptions: { minValue: 1, maxValue: 100 },
	description: 'Page, 1-based; total_pages says how deep the list goes',
	routing: { request: { body: { page: '={{ $value > 1 ? $value : undefined }}' } } },
});

const nearFields = (operation: string, offsetStep: string): INodeProperties[] => [
	{
		displayName: 'Postcode or Town',
		name: `asda${operation}Postcode`,
		type: 'string',
		required: true,
		default: '',
		placeholder: 'LS11 5AD',
		displayOptions: show([operation]),
		routing: { request: { body: { postcode: '={{ String($value).trim() }}' } } },
		description: 'A UK postcode or town (LS11 5AD, EH1 1YZ, Cardiff)',
	},
	{
		displayName: 'Additional Options',
		name: `asda${operation}Options`,
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show([operation]),
		options: [
			{
				displayName: 'Offset',
				name: `asda${operation}Offset`,
				type: 'number',
				default: 0,
				typeOptions: { minValue: 0, maxValue: 490 },
				description: `Stores to skip, nearest first: ${offsetStep}`,
				routing: { request: { body: { offset: '={{ $value > 0 ? $value : undefined }}' } } },
			},
			{
				displayName: 'Radius (Miles)',
				name: `asda${operation}Radius`,
				type: 'number',
				default: 25,
				typeOptions: { minValue: 1, maxValue: 50 },
				description: 'Search radius in miles, 1-50',
				routing: { request: { body: { radius: '={{ $value === 25 ? undefined : $value }}' } } },
			},
		],
	},
];

export const asdaOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['asda'] } },
		options: [
			{
				name: 'Find Stores',
				value: 'stores',
				action: 'Find asda stores',
				description: 'Asda stores near a UK postcode or town, nearest first, 10 per answer',
				routing: request('/api/v1/asda/stores'),
			},
			{
				name: 'Get Categories',
				value: 'categories',
				action: 'Get asda categories',
				description: "Asda's grocery menu, or one department's aisles and shelves",
				routing: request('/api/v1/asda/categories', true),
			},
			{
				name: 'Get Category Products',
				value: 'category',
				action: 'Get asda category products',
				description: "One aisle's or shelf's products on Asda groceries by path or link, with paging",
				routing: request('/api/v1/asda/category'),
			},
			{
				name: 'Get Fuel Prices',
				value: 'fuelPrices',
				action: 'Get asda fuel prices',
				description: 'Asda filling-station fuel prices near a UK postcode or town',
				routing: request('/api/v1/asda/fuel-prices'),
			},
			{
				name: 'Get Offers',
				value: 'offers',
				action: 'Get asda offers',
				description: 'The offer lists of Asda groceries, a page at a time',
				routing: request('/api/v1/asda/offers', true),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get an asda product',
				description: 'One Asda product by product ID or link',
				routing: request('/api/v1/asda/product'),
			},
			{
				name: 'Get Store',
				value: 'store',
				action: 'Get an asda store',
				description: 'One Asda store page by link or path',
				routing: request('/api/v1/asda/store'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search asda products',
				description: 'Search Asda groceries by keyword',
				routing: request('/api/v1/asda/search'),
			},
		],
		default: 'search',
	},
];

export const asdaFields: INodeProperties[] = [
	// -- Search Products --
	{
		displayName: 'Query',
		name: 'asdaQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'semi skimmed milk',
		displayOptions: show(['search']),
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
		description: "Search text, as typed in the shop's search box",
	},
	{
		displayName: 'Additional Options',
		name: 'asdaSearchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['search']),
		options: [
			pageOption('asdaSearchPage'),
			{
				displayName: 'Sort',
				name: 'asdaSearchSort',
				type: 'options',
				default: 'relevance',
				options: [
					{ name: 'Price: High to Low', value: 'price_desc' },
					{ name: 'Price: Low to High', value: 'price_asc' },
					{ name: 'Rating: High to Low', value: 'rating_desc' },
					{ name: 'Relevance', value: 'relevance' },
					{ name: 'Unit Price: High to Low', value: 'unit_price_desc' },
					{ name: 'Unit Price: Low to High', value: 'unit_price_asc' },
				],
				description: "Result order (the shop's own sorts)",
				routing: { request: { body: { sort: '={{ $value === "relevance" ? undefined : $value }}' } } },
			},
		],
	},

	// -- Get Product --
	{
		displayName: 'Look Up By',
		name: 'asdaLookupBy',
		type: 'options',
		default: 'product_id',
		options: [
			{ name: 'Product ID', value: 'product_id' },
			{ name: 'Product Link', value: 'url' },
		],
		displayOptions: show(['product']),
		description: 'Whether to send an Asda product ID or a product link',
	},
	{
		displayName: 'Product ID',
		name: 'asdaProductId',
		type: 'string',
		required: true,
		default: '',
		placeholder: '165468',
		displayOptions: show(['product'], { asdaLookupBy: ['product_id'] }),
		routing: { request: { body: { product_id: '={{ String($value).trim() }}' } } },
		description: 'An Asda product ID (items[].product_id, the number at the end of the product link)',
	},
	{
		displayName: 'Product Link',
		name: 'asdaProductUrl',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'https://www.asda.com/groceries/product/...',
		displayOptions: show(['product'], { asdaLookupBy: ['url'] }),
		routing: { request: { body: { url: '={{ String($value).trim() }}' } } },
		description: 'An asda.com groceries product link (/groceries/product/)',
	},

	// -- Get Category Products --
	{
		displayName: 'Category',
		name: 'asdaCategory',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'chilled-food/milk-butter-cream-eggs/fresh-milk',
		displayOptions: show(['category']),
		routing: { request: { body: { category: '={{ String($value).trim() }}' } } },
		description:
			'A category path from Get Categories (aisle or shelf paths answer products; a category or department path answers its landing list) or an asda.com groceries category link',
	},
	{
		displayName: 'Additional Options',
		name: 'asdaCategoryOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['category']),
		options: [pageOption('asdaCategoryPage')],
	},

	// -- Get Categories --
	{
		displayName: 'Additional Options',
		name: 'asdaCategoriesOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['categories']),
		options: [
			{
				displayName: 'Department ID',
				name: 'asdaDepartmentId',
				type: 'string',
				default: '',
				placeholder: '1215339432024',
				description: "A department ID from Get Categories, to list its aisles and shelves; empty for the top menu",
				routing: { request: { body: { department_id: '={{ String($value).trim() || undefined }}' } } },
			},
		],
	},

	// -- Get Offers --
	{
		displayName: 'Additional Options',
		name: 'asdaOffersOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['offers']),
		options: [
			pageOption('asdaOffersPage'),
			{
				displayName: 'Type',
				name: 'asdaOffersType',
				type: 'options',
				default: 'multibuys',
				options: [
					{ name: 'Multibuys', value: 'multibuys' },
					{ name: 'Rollback', value: 'rollback' },
				],
				description: 'Which offer list',
				routing: { request: { body: { type: '={{ $value === "multibuys" ? undefined : $value }}' } } },
			},
		],
	},

	// -- Find Stores, Get Fuel Prices --
	...nearFields('stores', '0, 10, 20'),
	...nearFields('fuelPrices', '0, 20, 40'),

	// -- Get Store --
	{
		displayName: 'Store',
		name: 'asdaStore',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'wales/cardiff/capital-retail-park-leckwith-road',
		displayOptions: show(['store']),
		routing: { request: { body: { store: '={{ String($value).trim() }}' } } },
		description: 'A store page link (stores[].store_page) or its path region/city/store (stores[].store_path)',
	},
];
