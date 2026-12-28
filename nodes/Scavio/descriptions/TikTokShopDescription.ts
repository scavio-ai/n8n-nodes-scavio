import type { INodeProperties } from 'n8n-workflow';
import { PREVIOUS_VERSION } from './SocialShared';

// TikTok Shop on /api/v2/. No v2 exists for: Get Product, Get Search Suggestions.
// Operation and parameter names never change: saved workflows depend on them. See SocialShared.ts for the
// parameters that only older workflows use.

// A live read can take up to 90 seconds. body: {} so operations with only optional inputs still post JSON.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 100000, body: {} },
});

export const tiktokShopOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['tiktokShop'],
			},
		},
		options: [
			{
				name: 'Get Categories',
				value: 'categories',
				action: 'Get tiktok shop categories',
				description:
					'The TikTok Shop category tree',
				routing: request('/api/v2/tiktok-shop/categories'),
			},
			{
				name: 'Get Category Products',
				value: 'categoryProducts',
				action: 'Get tiktok shop category products',
				description:
					'Products in one TikTok Shop category',
				routing: request(
					'={{ ["GB"].includes(String($parameter.region ?? "")) ? "/api/v1/tiktok-shop/category/products" : "/api/v2/tiktok-shop/category/products" }}',
				),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a tiktok shop product',
				description:
					'Get full product detail',
				routing: {
					request: {
						method: 'POST',
						url: '/api/v1/tiktok-shop/product',
					},
				},
			},
			{
				name: 'Get Product Reviews',
				value: 'productReviews',
				action: 'Get tiktok shop product reviews',
				description:
					'Product reviews, 20 per page',
				routing: request(
					'={{ ["GB"].includes(String($parameter.region ?? "")) || !["","false"].includes(String($parameter.additionalOptions?.has_media ?? "")) || !["","false"].includes(String($parameter.additionalOptions?.verified_only ?? "")) ? "/api/v1/tiktok-shop/product/reviews" : "/api/v2/tiktok-shop/product/reviews" }}',
				),
			},
			{
				name: 'Get Search Suggestions',
				value: 'searchSuggestions',
				action: 'Get tiktok shop search suggestions',
				description:
					'Get keyword autocomplete and expansion for a partial query',
				routing: {
					request: {
						method: 'POST',
						url: '/api/v1/tiktok-shop/search/suggestions',
					},
				},
			},
			{
				name: 'Get Shop Products',
				value: 'shopProducts',
				action: 'Get tiktok shop shop products',
				description:
					"A shop's product catalog, 30 per page, up to 90 products",
				routing: request(
					'={{ ["GB"].includes(String($parameter.region ?? "")) ? "/api/v1/tiktok-shop/shop/products" : "/api/v2/tiktok-shop/shop/products" }}',
				),
			},
			{
				name: 'Resolve URL',
				value: 'resolve',
				action: 'Resolve a tiktok shop URL',
				description:
					'Resolve a TikTok Shop URL or short link to a product_id or shop_id',
				routing: request('/api/v2/tiktok-shop/resolve'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search tiktok shop products',
				description:
					'Search TikTok Shop products by keyword',
				routing: request('/api/v2/tiktok-shop/search'),
			},
		],
		default: 'search',
	},
];

export const tiktokShopFields: INodeProperties[] = [
	{
		displayName: 'Category ID',
		name: 'category_id',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['tiktokShop'],
				operation: ['categoryProducts'],
			},
		},
		placeholder: '601450',
		description: 'From /tiktok-shop/categories; any level works',
		routing: {
			request: {
				body: {
					category_id: '={{ $value }}',
				},
			},
		},
	},
	{
		displayName: 'Region',
		name: 'region',
		type: 'options',
		default: 'US',
		displayOptions: {
			show: {
				resource: ['tiktokShop'],
				operation: ['categoryProducts'],
			},
		},
		options: [
			{
				name: 'United Kingdom (Previous Version)',
				value: 'GB',
				description: PREVIOUS_VERSION,
			},
			{
				name: 'United States',
				value: 'US',
			},
		],
		description: 'Marketplace region: US',
		routing: {
			request: {
				body: {
					region: '={{ $value }}',
				},
			},
		},
	},
	{
		displayName: 'Product ID',
		name: 'product_id',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['tiktokShop'],
				operation: ['product', 'productReviews'],
			},
		},
		placeholder: '1732293553906094315',
		description:
			'Numeric TikTok Shop product ID. IDs from Search Products are not guaranteed to resolve on Get Product: only about 44% do, and a 404 for the rest is normal.',
		routing: {
			request: {
				body: {
					product_id: '={{ $value }}',
				},
			},
		},
	},
	{
		displayName: 'Region',
		name: 'region',
		type: 'options',
		default: 'US',
		displayOptions: {
			show: {
				resource: ['tiktokShop'],
				operation: ['product', 'searchSuggestions'],
			},
		},
		options: [
			{
				name: 'Indonesia',
				value: 'ID',
			},
			{
				name: 'Malaysia',
				value: 'MY',
			},
			{
				name: 'Philippines',
				value: 'PH',
			},
			{
				name: 'Singapore',
				value: 'SG',
			},
			{
				name: 'Thailand',
				value: 'TH',
			},
			{
				name: 'United Kingdom',
				value: 'GB',
			},
			{
				name: 'United States',
				value: 'US',
			},
			{
				name: 'Vietnam',
				value: 'VN',
			},
		],
		description: 'Marketplace region to query',
		routing: {
			request: {
				body: {
					region: '={{ $value }}',
				},
			},
		},
	},
	{
		displayName: 'Region',
		name: 'region',
		type: 'options',
		default: 'US',
		displayOptions: {
			show: {
				resource: ['tiktokShop'],
				operation: ['productReviews', 'shopProducts'],
			},
		},
		options: [
			{
				name: 'Indonesia',
				value: 'ID',
			},
			{
				name: 'Malaysia',
				value: 'MY',
			},
			{
				name: 'Philippines',
				value: 'PH',
			},
			{
				name: 'Singapore',
				value: 'SG',
			},
			{
				name: 'Thailand',
				value: 'TH',
			},
			{
				name: 'United Kingdom (Previous Version)',
				value: 'GB',
				description: PREVIOUS_VERSION,
			},
			{
				name: 'United States',
				value: 'US',
			},
			{
				name: 'Vietnam',
				value: 'VN',
			},
		],
		description: 'Marketplace region: US, SG, MY, PH, TH, VN, ID',
		routing: {
			request: {
				body: {
					region: '={{ $value }}',
				},
			},
		},
	},
	{
		displayName: 'Search',
		name: 'search',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['tiktokShop'],
				operation: ['searchSuggestions', 'search'],
			},
		},
		placeholder: 'phone case',
		description: 'Keyword to search TikTok Shop for',
		routing: {
			request: {
				body: {
					search: '={{ $value }}',
				},
			},
		},
	},
	{
		displayName: 'Shop ID',
		name: 'shop_id',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['tiktokShop'],
				operation: ['shopProducts'],
			},
		},
		placeholder: '7495514739648989419',
		description: 'A TikTok Shop seller ID',
		routing: {
			request: {
				body: {
					shop_id: '={{ $value }}',
				},
			},
		},
	},
	{
		displayName: 'URL',
		name: 'url',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['tiktokShop'],
				operation: ['resolve'],
			},
		},
		placeholder: 'https://vt.tiktok.com/ZT2AHoGsE/',
		description: 'TikTok Shop product page, store page or share link to resolve',
		routing: {
			request: {
				body: {
					url: '={{ $value }}',
				},
			},
		},
	},
	{
		displayName: 'Additional Options',
		name: 'additionalOptions',
		type: 'collection',
		default: {},
		displayOptions: {
			show: {
				resource: ['tiktokShop'],
				operation: ['categoryProducts', 'shopProducts', 'search'],
			},
		},
		placeholder: 'Add Option',
		options: [
			{
				displayName: 'Cursor',
				name: 'cursor',
				type: 'string',
				default: '',
				description:
					"Opaque cursor from a previous response's next_cursor. Works for 24 hours, and only with the same parameters.",
				routing: {
					request: {
						body: {
							cursor: '={{ ["", "0"].includes(String($value).trim()) ? undefined : $value }}',
						},
					},
				},
			},
		],
	},
	{
		displayName: 'Additional Options',
		name: 'additionalOptions',
		type: 'collection',
		default: {},
		displayOptions: {
			show: {
				resource: ['tiktokShop'],
				operation: ['productReviews'],
			},
		},
		placeholder: 'Add Option',
		options: [
			{
				displayName: 'Has Media (Previous Version)',
				name: 'has_media',
				type: 'boolean',
				default: false,
				description: PREVIOUS_VERSION,
				routing: {
					request: {
						body: {
							has_media: '={{ ["","false"].includes(String($value)) ? undefined : $value }}',
						},
					},
				},
			},
			{
				displayName: 'Page',
				name: 'page',
				type: 'number',
				default: 1,
				typeOptions: {
					minValue: 1,
					maxValue: 500,
				},
				description: '1-based page number, 1 to 5: the first 100 reviews can be read',
				routing: {
					request: {
						body: {
							page: '={{ $value }}',
						},
					},
				},
			},
			{
				displayName: 'Page Size',
				name: 'page_size',
				type: 'number',
				default: 20,
				typeOptions: {
					minValue: 1,
					maxValue: 200,
				},
				description:
					'Requested reviews per page. Reviews come in fixed pages of 20, so `count` reports how many this page holds.',
				routing: {
					request: {
						body: {
							page_size: '={{ $value }}',
						},
					},
				},
			},
			{
				displayName: 'Rating',
				name: 'rating',
				type: 'number',
				default: 5,
				typeOptions: {
					minValue: 1,
					maxValue: 5,
				},
				description: 'Only reviews with this star rating',
				routing: {
					request: {
						body: {
							rating: '={{ $value }}',
						},
					},
				},
			},
			{
				displayName: 'Sort',
				name: 'sort',
				type: 'options',
				default: 'relevant',
				options: [
					{
						name: 'Recent',
						value: 'recent',
					},
					{
						name: 'Relevant',
						value: 'relevant',
					},
				],
				description:
					'Relevant or recent. The two can come back in the same order; sort by created_at when order matters.',
				routing: {
					request: {
						body: {
							sort: '={{ $value }}',
						},
					},
				},
			},
			{
				displayName: 'Verified Only (Previous Version)',
				name: 'verified_only',
				type: 'boolean',
				default: false,
				description: PREVIOUS_VERSION,
				routing: {
					request: {
						body: {
							verified_only: '={{ ["","false"].includes(String($value)) ? undefined : $value }}',
						},
					},
				},
			},
		],
	},
];
