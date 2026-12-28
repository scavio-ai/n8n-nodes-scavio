import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['netshoes'], operation, ...extra },
});

// Netshoes (netshoes.com.br, Brazil's sporting-goods store, part of Magalu), 11 operations, 1 credit each;
// credits_used is the truth. Brazil only, BRL. Search and list pages usually take 2 to 30 s and carry a 240s timeout;
// the others take 2 to 15 s and carry 180s.
const request = (url: string, timeout: number, emptyBody = false) => ({
	request: { method: 'POST' as const, url, timeout, ...(emptyBody ? { body: {} } : {}) },
});
const LIST_MS = 240000;
const FAST_MS = 180000;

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

const numberOption = (displayName: string, name: string, key: string, description: string): INodeProperties => ({
	displayName,
	name,
	type: 'number',
	default: 0,
	typeOptions: { minValue: 0, maxValue: 100000 },
	description,
	routing: { request: { body: { [key]: '={{ $value > 0 ? $value : undefined }}' } } },
});

/** Sort, filters and page shared by Search Products and Get List Products. */
const gridOptions = (prefix: string, maxPage: number, perPage: number): INodeProperties[] => [
	listOption('Brand', `${prefix}Brand`, 'brand', 'Brand facet value(s) (marca), comma-separated, e.g. nike, adidas', 'nike'),
	{
		displayName: 'Filters (JSON)',
		name: `${prefix}Filters`,
		type: 'json',
		default: '{}',
		description:
			'Any facet by its key (facets key of an answer): key -> value or [values], up to 12 values, e.g. {"tipo-de-produto": "tenis", "cor-principal": ["preto"]}',
		routing: {
			request: {
				body: {
					filters:
						'={{ (() => { const f = typeof $value === "string" ? JSON.parse($value || "{}") : $value; return f && Object.keys(f).length ? f : undefined; })() }}',
				},
			},
		},
	},
	listOption('Gender', `${prefix}Gender`, 'gender', 'Gender facet value(s) (genero), comma-separated: masculino, feminino, unissex, menino, menina', 'masculino'),
	numberOption('Max Price (BRL)', `${prefix}PriceMax`, 'price_max', 'Highest price in BRL; 0 means no limit'),
	numberOption('Min Price (BRL)', `${prefix}PriceMin`, 'price_min', 'Lowest price in BRL; 0 means no limit'),
	{
		displayName: 'Page',
		name: `${prefix}Page`,
		type: 'number',
		default: 1,
		typeOptions: { minValue: 1, maxValue: maxPage },
		description: `Results page, 1 to ${maxPage} (${perPage} per page)`,
		routing: { request: { body: { page: '={{ $value > 1 ? $value : undefined }}' } } },
	},
	listOption('Seller', `${prefix}Seller`, 'seller', "Sold-by facet value(s) (vendido-por), comma-separated: netshoes-netshoes or a marketplace seller's value", 'netshoes-netshoes'),
	listOption('Size', `${prefix}Size`, 'size', 'Size facet value(s) (tamanho), comma-separated, e.g. 42, m', '42'),
	{
		displayName: 'Sort',
		name: `${prefix}Sort`,
		type: 'options',
		default: 'relevance',
		options: [
			{ name: 'Best Sellers', value: 'best_sellers' },
			{ name: 'New Releases', value: 'new_releases' },
			{ name: 'Offers', value: 'offers' },
			{ name: 'Price: High to Low', value: 'price_desc' },
			{ name: 'Price: Low to High', value: 'price_asc' },
			{ name: 'Relevance', value: 'relevance' },
			{ name: 'Top Rated', value: 'top_rated' },
		],
		routing: { request: { body: { sort: '={{ $value === "relevance" ? undefined : $value }}' } } },
	},
];

const productField = (name: string, operations: string[], placeholder: string, description: string): INodeProperties => ({
	displayName: 'Product ID or URL',
	name,
	type: 'string',
	required: true,
	default: '',
	placeholder,
	displayOptions: show(operations),
	routing: {
		request: {
			body: {
				product_id: '={{ /^https?:/i.test(String($value).trim()) ? undefined : String($value).trim() }}',
				url: '={{ /^https?:/i.test(String($value).trim()) ? String($value).trim() : undefined }}',
			},
		},
	},
	description,
});

const skuField = (name: string, operations: string[]): INodeProperties => ({
	displayName: 'SKU',
	name,
	type: 'string',
	required: true,
	default: '',
	placeholder: 'FBA-82XQ-006-38',
	displayOptions: show(operations),
	routing: { request: { body: { sku: '={{ String($value).trim() }}' } } },
	description: 'A size SKU (sizes sku of Get Product)',
});

const sellerOption = (name: string, description: string): INodeProperties => ({
	displayName: 'Seller ID',
	name,
	type: 'string',
	default: '',
	placeholder: '13644',
	description,
	routing: { request: { body: { seller_id: '={{ String($value).trim() || undefined }}' } } },
});

export const netshoesOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['netshoes'] } },
		options: [
			{
				name: 'Get Daily Deal',
				value: 'daily_deal',
				action: 'Get the netshoes daily deal',
				description: 'The Netshoes daily offer',
				routing: request('/api/v1/netshoes/daily-deal', FAST_MS, true),
			},
			{
				name: 'Get List Products',
				value: 'list',
				action: 'Get netshoes list products',
				description: 'A Netshoes list page by slug or /lst/ link, sorted and filtered like Search Products',
				routing: request('/api/v1/netshoes/list', LIST_MS, true),
			},
			{
				name: 'Get Offers',
				value: 'offers',
				action: 'Get netshoes offers for a size',
				description: "Every seller's offer for one size, by size SKU",
				routing: request('/api/v1/netshoes/offers', FAST_MS),
			},
			{
				name: 'Get Online Stock',
				value: 'inventory',
				action: 'Get netshoes online stock',
				description: 'The online stock count for one size, by size SKU',
				routing: request('/api/v1/netshoes/inventory', FAST_MS),
			},
			{
				name: 'Get Popular Searches',
				value: 'popular_searches',
				action: 'Get netshoes popular searches',
				description: 'The Netshoes popular searches',
				routing: request('/api/v1/netshoes/popular-searches', FAST_MS, true),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a netshoes product',
				description: 'One Netshoes product by product ID, a size SKU or a link',
				routing: request('/api/v1/netshoes/product', FAST_MS),
			},
			{
				name: 'Get Questions',
				value: 'questions',
				action: 'Get netshoes questions',
				description: "Shoppers' questions on one Netshoes product",
				routing: request('/api/v1/netshoes/questions', FAST_MS),
			},
			{
				name: 'Get Reviews',
				value: 'reviews',
				action: 'Get netshoes reviews',
				description: 'Reviews of one Netshoes product',
				routing: request('/api/v1/netshoes/reviews', FAST_MS),
			},
			{
				name: 'Get Seller',
				value: 'seller',
				action: 'Get a netshoes marketplace seller',
				description: 'A Netshoes marketplace seller by seller ID',
				routing: request('/api/v1/netshoes/seller', FAST_MS),
			},
			{
				name: 'Get Shipping',
				value: 'shipping',
				action: 'Get netshoes shipping by cep',
				description: 'Delivery options for one size to a Brazilian CEP',
				routing: request('/api/v1/netshoes/shipping', FAST_MS),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search netshoes products',
				description: 'Netshoes keyword search',
				routing: request('/api/v1/netshoes/search', LIST_MS),
			},
		],
		default: 'search',
	},
];

export const netshoesFields: INodeProperties[] = [
	// -- Search Products --
	{
		displayName: 'Query',
		name: 'netshoesQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'tenis corrida',
		displayOptions: show(['search']),
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
		description: 'Search keywords in Portuguese, as shoppers type them (1 to 120 characters)',
	},
	{
		displayName: 'Additional Options',
		name: 'netshoesSearchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['search']),
		options: sorted(gridOptions('netshoesSearch', 100, 100)),
	},

	// -- Get List Products --
	{
		displayName: 'Additional Options',
		name: 'netshoesListOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['list']),
		options: sorted([
			{
				displayName: 'List Slug or URL',
				name: 'netshoesListSlug',
				type: 'string',
				default: '',
				placeholder: 'tenis-black-friday',
				description: 'A list slug or its netshoes.com.br/lst/ link; empty for tenis-black-friday',
				routing: { request: { body: { slug: '={{ String($value).trim() || undefined }}' } } },
			},
			...gridOptions('netshoesList', 250, 45),
		]),
	},

	// -- Get Product --
	productField(
		'netshoesProduct',
		['product'],
		'FBA-82XQ-006',
		'The Netshoes product ID (the colour code, product_id of a listing), a size SKU, or a netshoes.com.br product link',
	),

	// -- Get Offers, Get Online Stock, Get Shipping --
	skuField('netshoesOffersSku', ['offers']),
	skuField('netshoesInventorySku', ['inventory']),
	{
		displayName: 'Additional Options',
		name: 'netshoesInventoryOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['inventory']),
		options: [sellerOption('netshoesInventorySeller', "The seller (sizes offers seller ID; 0 is Netshoes); empty for the size's buy-box seller")],
	},
	skuField('netshoesShippingSku', ['shipping']),
	{
		displayName: 'CEP',
		name: 'netshoesCep',
		type: 'string',
		required: true,
		default: '',
		placeholder: '01310-100',
		displayOptions: show(['shipping']),
		routing: { request: { body: { cep: '={{ String($value).trim() }}' } } },
		description: 'A Brazilian CEP (8 digits)',
	},
	{
		displayName: 'Additional Options',
		name: 'netshoesShippingOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['shipping']),
		options: [sellerOption('netshoesShippingSeller', "Quote this seller's offer (sizes offers seller ID); empty for the buy-box seller")],
	},

	// -- Get Reviews --
	productField(
		'netshoesReviewsProduct',
		['reviews'],
		'FBA-82XQ',
		'The product code shared by every colour (product_code), or a colour product ID, size SKU or product link',
	),
	{
		displayName: 'Additional Options',
		name: 'netshoesReviewsOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['reviews']),
		options: [
			{
				displayName: 'Page',
				name: 'netshoesReviewsPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 1000 },
				description: 'Page, 1-based (13 per page)',
				routing: { request: { body: { page: '={{ $value > 1 ? $value : undefined }}' } } },
			},
			{
				displayName: 'Rating',
				name: 'netshoesReviewsRating',
				type: 'options',
				default: 'any',
				options: [
					{ name: '1 Star', value: '1' },
					{ name: '2 Stars', value: '2' },
					{ name: '3 Stars', value: '3' },
					{ name: '4 Stars', value: '4' },
					{ name: '5 Stars', value: '5' },
					{ name: 'Any', value: 'any' },
					{ name: 'Negative (2 and 1 Star)', value: 'negative' },
					{ name: 'Positive (5 and 4 Stars)', value: 'positive' },
				],
				routing: {
					request: {
						body: {
							rating: '={{ $value === "any" ? undefined : /^\\d$/.test($value) ? Number($value) : $value }}',
						},
					},
				},
			},
			{
				displayName: 'With Photos',
				name: 'netshoesReviewsWithPhotos',
				type: 'boolean',
				default: false,
				description: 'Whether to return only reviews with photos',
				routing: { request: { body: { with_photos: '={{ $value || undefined }}' } } },
			},
		],
	},

	// -- Get Questions --
	productField(
		'netshoesQuestionsProduct',
		['questions'],
		'I0Y-0011',
		'The product code (product_code), or a colour product ID, size SKU or product link',
	),
	{
		displayName: 'Page',
		name: 'netshoesQuestionsPage',
		type: 'number',
		default: 1,
		typeOptions: { minValue: 1, maxValue: 1000 },
		displayOptions: show(['questions']),
		description: 'Page, 1-based (10 per page)',
		routing: { request: { body: { page: '={{ $value > 1 ? $value : undefined }}' } } },
	},

	// -- Get Seller --
	{
		displayName: 'Seller ID',
		name: 'netshoesSellerId',
		type: 'string',
		required: true,
		default: '',
		placeholder: '13644',
		displayOptions: show(['seller']),
		routing: { request: { body: { seller_id: '={{ String($value).trim() }}' } } },
		description: 'A marketplace seller ID (sizes offers seller ID of Get Product, seller_ids of Get Daily Deal)',
	},
];
