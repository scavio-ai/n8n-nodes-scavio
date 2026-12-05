import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['cdiscount'], operation, ...extra },
});

// Cdiscount (cdiscount.com, the French store and marketplace; France only, EUR), 5 operations. Credits: 2 credits a call; get_cdiscount_offers 5; credits_used is the truth. Every operation carries a 180s timeout.
// emptyBody: a base body {} so operations with only optional inputs still post JSON.
const request = (url: string, emptyBody = false) => ({
	request: { method: 'POST' as const, url, timeout: 180000, ...(emptyBody ? { body: {} } : {}) },
});

const BILL = 'Failed calls and refused inputs are not charged; a not-found is charged.';

export const cdiscountOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['cdiscount'] } },
		options: [
			{
				name: 'Get Category Products',
				value: 'category',
				action: 'Get cdiscount category products',
				description:
					"Cdiscount: One category's products by ID or link, with the same filters as search. , Costs 2 credits.",
				routing: request('/api/v1/cdiscount/category', true),
			},
			{
				name: 'Get Offers',
				value: 'offers',
				action: 'Get cdiscount offers',
				description: `Cdiscount: Every offer on a product from Cdiscount and marketplace sellers, low to high, with delivery options. ${BILL} Costs 5 credits.`,
				routing: request('/api/v1/cdiscount/offers', true),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a cdiscount product',
				description: `Cdiscount: One product: price and taxes, strike price as shown, seller, shipping, offers summary, specs, rating, five reviews (no names). ${BILL} Costs 2 credits.`,
				routing: request('/api/v1/cdiscount/product', true),
			},
			{
				name: 'Get Seller',
				value: 'seller',
				action: 'Get a cdiscount seller',
				description: `Cdiscount: One marketplace seller: rating, sales, legal form, and the shop's listing. ${BILL} Costs 2 credits.`,
				routing: request('/api/v1/cdiscount/seller', true),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search cdiscount products',
				description: `Cdiscount: Search products: price, strike price with Cdiscount's own label, condition, seller, rating, filter counts. ${BILL} Costs 2 credits.`,
				routing: request('/api/v1/cdiscount/search'),
			},
		],
		default: 'search',
	},
];

export const cdiscountFields: INodeProperties[] = [
	// -- Search Products --
	{
		displayName: 'Query',
		name: 'cdiscountSearchQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'aspirateur dyson',
		displayOptions: show(['search']),
		description: 'Keywords (French works best: the store is French)',
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'cdiscountSearchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['search']),
		options: [
			{
				displayName: 'Filters',
				name: 'cdiscountSearchFilters',
				type: 'json',
				default: '[]',
				description:
					'Facet value IDs from facets[].values[].ID (e.g. Vendeur/[*;0] = sold by Cdiscount, A ne pas manquer/"promo"), at most 10. Example: ["Neuf ou occasion/\"neuf\""].',
				routing: {
					request: {
						body: { filters: '={{ typeof $value === "string" ? JSON.parse($value) : $value }}' },
					},
				},
			},
			{
				displayName: 'Page',
				name: 'cdiscountSearchPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 200 },
				description: 'Page (1-200), about 50 per page',
				routing: { request: { body: { page: '={{ $value }}' } } },
			},
		],
	},

	// -- Get Product --
	{
		displayName: 'Product ID',
		name: 'cdiscountProductProductId',
		type: 'string',
		default: '',
		placeholder: 'lego75375',
		displayOptions: show(['product']),
		description:
			'A Cdiscount product ID (items[].product_id: the end of a product link, f-&lt;department&gt;-&lt;product_id&gt;.html)',
		routing: { request: { body: { product_id: '={{ String($value).trim() || undefined }}' } } },
	},
	{
		displayName: 'Link',
		name: 'cdiscountProductUrl',
		type: 'string',
		default: '',
		displayOptions: show(['product']),
		description: 'A cdiscount.com product link, instead of product_id',
		routing: { request: { body: { url: '={{ String($value).trim() || undefined }}' } } },
	},

	// -- Get Offers --
	{
		displayName: 'Product ID',
		name: 'cdiscountOffersProductId',
		type: 'string',
		default: '',
		placeholder: 'lego75375',
		displayOptions: show(['offers']),
		description:
			'A Cdiscount product ID (items[].product_id: the end of a product link, f-&lt;department&gt;-&lt;product_id&gt;.html)',
		routing: { request: { body: { product_id: '={{ String($value).trim() || undefined }}' } } },
	},
	{
		displayName: 'Link',
		name: 'cdiscountOffersUrl',
		type: 'string',
		default: '',
		displayOptions: show(['offers']),
		description: 'A cdiscount.com product link, instead of product_id',
		routing: { request: { body: { url: '={{ String($value).trim() || undefined }}' } } },
	},

	// -- Get Category Products --
	{
		displayName: 'Category ID',
		name: 'cdiscountCategoryCategoryId',
		type: 'string',
		default: '',
		placeholder: '14404',
		displayOptions: show(['category']),
		description:
			"A category ID: the digits of a category link's l-&lt;ID&gt;.html (e.g. 14404 = smartphones)",
		routing: { request: { body: { category_id: '={{ String($value).trim() || undefined }}' } } },
	},
	{
		displayName: 'Link',
		name: 'cdiscountCategoryUrl',
		type: 'string',
		default: '',
		displayOptions: show(['category']),
		description: 'A cdiscount.com category link (/.../l-&lt;ID&gt;.html), instead of category_id',
		routing: { request: { body: { url: '={{ String($value).trim() || undefined }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'cdiscountCategoryOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['category']),
		options: [
			{
				displayName: 'Filters',
				name: 'cdiscountCategoryFilters',
				type: 'json',
				default: '[]',
				description:
					'Facet value IDs from facets[].values[].ID (e.g. Vendeur/[*;0] = sold by Cdiscount, A ne pas manquer/"promo"), at most 10. Example: ["Neuf ou occasion/\"neuf\""].',
				routing: {
					request: {
						body: { filters: '={{ typeof $value === "string" ? JSON.parse($value) : $value }}' },
					},
				},
			},
			{
				displayName: 'Page',
				name: 'cdiscountCategoryPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 200 },
				description: 'Page (1-200), about 50 per page',
				routing: { request: { body: { page: '={{ $value }}' } } },
			},
		],
	},

	// -- Get Seller --
	{
		displayName: 'Seller ID',
		name: 'cdiscountSellerSellerId',
		type: 'string',
		default: '',
		placeholder: '296566',
		displayOptions: show(['seller']),
		description:
			'A marketplace seller ID (items[].seller.ID; 0 is Cdiscount itself, which has no shop page)',
		routing: { request: { body: { seller_id: '={{ String($value).trim() || undefined }}' } } },
	},
	{
		displayName: 'Link',
		name: 'cdiscountSellerUrl',
		type: 'string',
		default: '',
		displayOptions: show(['seller']),
		description:
			'A seller shop link (/mpv-&lt;seller_id&gt;-&lt;name&gt;.html), instead of seller_id',
		routing: { request: { body: { url: '={{ String($value).trim() || undefined }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'cdiscountSellerOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['seller']),
		options: [
			{
				displayName: 'Filters',
				name: 'cdiscountSellerFilters',
				type: 'json',
				default: '[]',
				description:
					'Facet value IDs from facets[].values[].ID (e.g. Vendeur/[*;0] = sold by Cdiscount, A ne pas manquer/"promo"), at most 10. Example: ["Neuf ou occasion/\"neuf\""].',
				routing: {
					request: {
						body: { filters: '={{ typeof $value === "string" ? JSON.parse($value) : $value }}' },
					},
				},
			},
			{
				displayName: 'Page',
				name: 'cdiscountSellerPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 200 },
				description: 'Page (1-200), about 50 per page',
				routing: { request: { body: { page: '={{ $value }}' } } },
			},
		],
	},
];
