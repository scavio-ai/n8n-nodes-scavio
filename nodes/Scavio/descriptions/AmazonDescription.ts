import type { INodeProperties } from 'n8n-workflow';

// Amazon changed and the API now returns a normalized
// shape instead of a raw provider passthrough. Params that disappeared with it:
//
// - sort_by: the marketplace accepts every sort value and ignores all of them.
//   Verified across price-asc-rank, price-desc-rank, review-rank and
//   date-desc-rank: identical, unordered result sets. Exposing it would be a
//   filter that silently does nothing.
// - start_page: replaced by Page (the API still accepts start_page as a
//   deprecated alias, but new workflows should not learn it).
// - min_price / max_price: these were never in the API request schema before,
//   so the backend silently dropped them. Since 0.125.1 they are real again, on
//   Search Products and Get Offers: they filter the page Amazon returned (same
//   cost, the page can come back shorter), they are not a marketplace filter.
// - domain: replaced by Country, which is what the site actually wants (an ISO
//   3166-1 alpha-2 marketplace code, not an amazon.<suffix> string).

export const amazonOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['amazon'] } },
		options: [
			{
				name: 'Get Best Sellers',
				value: 'bestsellers',
				action: 'Get amazon best sellers',
				description:
					'Get Amazon\'s Best Sellers or New Releases top 100 for a category: 50 ranks a page, 2 pages, with ASIN, title, price, rating and review count. Ranks 31-50 of a page carry ASIN and rank only. Also returns the subcategories to drill into.',
				routing: { request: { method: 'POST', url: '/api/v1/amazon/bestsellers' } },
			},
			{
				name: 'Get Categories',
				value: 'categories',
				action: 'Get amazon categories',
				description:
					'Get one level of Amazon\'s category tree: the departments, or the children of a category, with the node IDs Get Category Products and Get Best Sellers take',
				routing: { request: { method: 'POST', url: '/api/v1/amazon/categories' } },
			},
			{
				name: 'Get Category Products',
				value: 'category',
				action: 'Get amazon category products',
				description:
					'Get the products in an Amazon category (browse node), a page at a time: ASIN, title, price, was price, rating, review count, badge',
				routing: { request: { method: 'POST', url: '/api/v1/amazon/category' } },
			},
			{
				name: 'Get Offers',
				value: 'offers',
				action: 'Get amazon offers',
				description:
					'Get every seller offer for an ASIN: price, seller name and ID, condition, shipping, discount and which offer holds the buy box. Page 1 only: the response reports has_more_pages, but there is no verified source-site param to request a later page.',
				routing: { request: { method: 'POST', url: '/api/v1/amazon/offers' } },
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get an amazon product',
				description:
					'Get full detail for an ASIN: title, brand, price, list price, rating, review count, availability, images, videos, specifications, variants, best sellers rank and structured shipping',
				routing: { request: { method: 'POST', url: '/api/v1/amazon/product' } },
			},
			{
				name: 'Get Search Suggestions',
				value: 'suggestions',
				action: 'Get amazon search suggestions',
				description:
					'Get the completions Amazon\'s search box offers for a partial term, in Amazon\'s order (about 10)',
				routing: { request: { method: 'POST', url: '/api/v1/amazon/suggestions' } },
			},
			{
				name: 'Get Seller',
				value: 'seller',
				action: 'Get an amazon seller',
				description:
					'Get a marketplace seller\'s profile: ratings for 30 days, 90 days, 12 months and lifetime, the star breakdown, business details and the latest 5 feedback entries. amazon.com only.',
				routing: { request: { method: 'POST', url: '/api/v1/amazon/seller' } },
			},
			{
				name: 'Get Seller Products',
				value: 'sellerProducts',
				action: 'Get amazon seller products',
				description:
					'Get the products a marketplace seller lists (their storefront), a page at a time',
				routing: { request: { method: 'POST', url: '/api/v1/amazon/seller-products' } },
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search amazon products',
				description:
					"Search Amazon by keyword and return product listings with ASIN, price, rating, review count, delivery and sponsored flag. Results always come back in the marketplace's default ranking: there is no sort param because every sort value the marketplace accepts returns the same unordered set.",
				routing: { request: { method: 'POST', url: '/api/v1/amazon/search' } },
			},
		],
		default: 'search',
	},
];

export const amazonFields: INodeProperties[] = [
	// ── Keyword (search) ──
	{
		displayName: 'Query',
		name: 'query',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'wireless noise cancelling headphones',
		displayOptions: { show: { resource: ['amazon'], operation: ['search'] } },
		routing: { request: { body: { query: '={{ $value }}' } } },
		description: 'Product search query',
	},

	// ── ASIN (product, offers) ──
	// Sent on the wire as `query`, not `asin`. The API accepts both, but `query`
	// is the field every published Scavio client uses and keeps saved workflows
	// working across this upgrade.
	{
		displayName: 'ASIN',
		name: 'query',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'B09V3KXJPB',
		displayOptions: { show: { resource: ['amazon'], operation: ['product', 'offers'] } },
		routing: { request: { body: { query: '={{ $value }}' } } },
		description: 'The 10-character Amazon product ID, e.g. B09V3KXJPB. Found in /dp/ASIN URLs.',
	},

	// ── Query (suggestions) ──
	{
		displayName: 'Query',
		name: 'query',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'air fry',
		displayOptions: { show: { resource: ['amazon'], operation: ['suggestions'] } },
		routing: { request: { body: { query: '={{ $value }}' } } },
		description: 'What a shopper has typed so far, 1-100 characters',
	},

	// ── Category (best sellers, categories) ──
	{
		displayName: 'Category',
		name: 'category',
		type: 'string',
		default: '',
		placeholder: 'electronics',
		displayOptions: { show: { resource: ['amazon'], operation: ['bestsellers', 'categories'] } },
		routing: { request: { body: { category: '={{ $value || undefined }}' } } },
		description:
			'A department slug (electronics) or a node ID (502394), as returned in subcategories[].category. Leave empty for the top level.',
	},
	{
		displayName: 'List',
		name: 'list',
		type: 'options',
		default: 'bestsellers',
		displayOptions: { show: { resource: ['amazon'], operation: ['bestsellers'] } },
		options: [
			{ name: 'Best Sellers', value: 'bestsellers' },
			{ name: 'New Releases', value: 'new_releases' },
		],
		routing: { request: { body: { list: '={{ $value }}' } } },
	},

	// ── Node ID (category products) ──
	{
		displayName: 'Node ID',
		name: 'node_id',
		type: 'string',
		required: true,
		default: '',
		placeholder: '502394',
		displayOptions: { show: { resource: ['amazon'], operation: ['category'] } },
		routing: { request: { body: { node_id: '={{ $value }}' } } },
		description: 'Browse node ID, from Get Categories (subcategories[].node_id)',
	},

	// ── Seller ID (seller, seller products) ──
	{
		displayName: 'Seller ID',
		name: 'seller_id',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'A17MC6HOH9AVE6',
		displayOptions: { show: { resource: ['amazon'], operation: ['seller', 'sellerProducts'] } },
		routing: { request: { body: { seller_id: '={{ $value }}' } } },
		description: "Amazon seller ID: seller_id on an offer, or the seller= value in a seller page URL",
	},

	// ── Page (best sellers, category products, seller products) ──
	{
		displayName: 'Page',
		name: 'page',
		type: 'number',
		default: 1,
		typeOptions: { minValue: 1, maxValue: 2 },
		displayOptions: { show: { resource: ['amazon'], operation: ['bestsellers'] } },
		routing: { request: { body: { page: '={{ $value }}' } } },
		description: 'Page 1 is ranks 1-50, page 2 is ranks 51-100',
	},
	{
		displayName: 'Page',
		name: 'page',
		type: 'number',
		default: 1,
		typeOptions: { minValue: 1, maxValue: 400 },
		displayOptions: { show: { resource: ['amazon'], operation: ['category', 'sellerProducts'] } },
		routing: { request: { body: { page: '={{ $value }}' } } },
		description: 'Results page, 1-based. One page per call, 1 credit each.',
	},

	// ── Country (all operations) ──
	{
		displayName: 'Country',
		name: 'country',
		type: 'options',
		default: 'us',
		displayOptions: { show: { resource: ['amazon'] } },
		options: [
			{ name: 'Australia', value: 'au' },
			{ name: 'Belgium', value: 'be' },
			{ name: 'Brazil', value: 'br' },
			{ name: 'Canada', value: 'ca' },
			{ name: 'China', value: 'cn' },
			{ name: 'Egypt', value: 'eg' },
			{ name: 'France', value: 'fr' },
			{ name: 'Germany', value: 'de' },
			{ name: 'India', value: 'in' },
			{ name: 'Italy', value: 'it' },
			{ name: 'Japan', value: 'jp' },
			{ name: 'Mexico', value: 'mx' },
			{ name: 'Netherlands', value: 'nl' },
			{ name: 'Poland', value: 'pl' },
			{ name: 'Saudi Arabia', value: 'sa' },
			{ name: 'Singapore', value: 'sg' },
			{ name: 'Spain', value: 'es' },
			{ name: 'Sweden', value: 'se' },
			{ name: 'Turkey', value: 'tr' },
			{ name: 'United Arab Emirates', value: 'ae' },
			{ name: 'United Kingdom', value: 'gb' },
			{ name: 'United States', value: 'us' },
		],
		routing: { request: { body: { country: '={{ $value }}' } } },
		description:
			'Amazon marketplace to query, as an ISO 3166-1 alpha-2 code. Two do not match their domain suffix: amazon.com is United States (us) and amazon.co.uk is United Kingdom (gb). Best sellers, categories, category products and seller products work everywhere except China; search suggestions everywhere except China and India; Get Seller in the United States only.',
	},

	// ── Additional Options (search) ──
	{
		displayName: 'Additional Options',
		name: 'additionalOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: { show: { resource: ['amazon'], operation: ['search'] } },
		options: [
			{
				displayName: 'Max Price',
				name: 'max_price',
				type: 'number',
				default: 0,
				typeOptions: { minValue: 0 },
				description:
					'Keep only products priced at or below this, in the marketplace currency. Filters the page Amazon returned: same 1 credit, the page can come back shorter (removed_by_filters says by how many). Products with no price are dropped when a price filter is set.',
				routing: { request: { body: { max_price: '={{ $value }}' } } },
			},
			{
				displayName: 'Min Price',
				name: 'min_price',
				type: 'number',
				default: 0,
				typeOptions: { minValue: 0 },
				description:
					'Keep only products priced at or above this, in the marketplace currency. Filters the page Amazon returned, like Max Price. Must not be above Max Price.',
				routing: { request: { body: { min_price: '={{ $value }}' } } },
			},
			{
				displayName: 'Page',
				name: 'page',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1 },
				description:
					'Results page, 1-based. One page per call, and each call costs 1 credit.',
				routing: { request: { body: { page: '={{ $value }}' } } },
			},
		],
	},

	// ── Additional Options (offers) ──
	{
		displayName: 'Additional Options',
		name: 'additionalOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: { show: { resource: ['amazon'], operation: ['offers'] } },
		options: [
			{
				displayName: 'Max Price',
				name: 'max_price',
				type: 'number',
				default: 0,
				typeOptions: { minValue: 0 },
				description:
					'Keep only offers priced at or below this, in the marketplace currency. Filters the offers Amazon returned: same 1 credit, the list can come back shorter (removed_by_filters says by how many). Offers with no price are dropped when a price filter is set.',
				routing: { request: { body: { max_price: '={{ $value }}' } } },
			},
			{
				displayName: 'Min Price',
				name: 'min_price',
				type: 'number',
				default: 0,
				typeOptions: { minValue: 0 },
				description:
					'Keep only offers priced at or above this, in the marketplace currency. Filters the offers Amazon returned, like Max Price. Must not be above Max Price.',
				routing: { request: { body: { min_price: '={{ $value }}' } } },
			},
			{
				displayName: 'Seller',
				name: 'seller',
				type: 'string',
				default: '',
				placeholder: 'amazon',
				description:
					'Keep only one seller\'s offers. "amazon" keeps offers sold by Amazon itself (Amazon.com, Amazon.ca, Amazon.co.uk and so on), not Amazon Resale; any other value keeps the seller with that exact seller_name or seller_id, case ignored. Filters the offers Amazon returned: same 1 credit.',
				routing: { request: { body: { seller: '={{ $value || undefined }}' } } },
			},
		],
	},
];
