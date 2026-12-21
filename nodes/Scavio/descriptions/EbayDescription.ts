import type { INodeProperties } from 'n8n-workflow';

export const ebayOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['ebay'] } },
		options: [
			{
				name: 'Get Listing',
				value: 'product',
				action: 'Get an ebay listing',
				description:
					'Get one eBay listing in full: price, condition, images, item specifics, shipping, returns, auction state, seller. Costs 1 credit.',
				routing: { request: { method: 'POST', url: '/api/v1/ebay/product' } },
			},
			{
				name: 'Get Seller Feedback',
				value: 'sellerFeedback',
				action: 'Get ebay seller feedback',
				description:
					"Get a member's feedback, a page at a time: feedback score, 12-month positive percentage, positive / neutral / negative counts for 1, 6 and 12 months, detailed seller ratings, and each feedback with rating, comment, item, price and masked buyer. Costs 1 credit per page.",
				routing: { request: { method: 'POST', url: '/api/v1/ebay/seller-feedback' } },
			},
			{
				name: 'Get Seller Profile',
				value: 'seller',
				action: 'Get an ebay seller profile',
				description:
					"Get a seller profile card: store name, feedback score and percentage, items sold, followers, location, categories. This is a profile lookup only and cannot enumerate a catalogue, so page a seller's inventory with Search Listings instead. Costs 1 credit.",
				routing: { request: { method: 'POST', url: '/api/v1/ebay/seller' } },
			},
			{
				name: 'Search Listings',
				value: 'search',
				action: 'Search ebay listings',
				description:
					'Search live eBay listings: price, condition, bids, shipping, seller, feedback. Costs 1 credit.',
				routing: { request: { method: 'POST', url: '/api/v1/ebay/search' } },
			},
			{
				name: 'Search Sold Listings',
				value: 'searchSold',
				action: 'Search sold ebay listings',
				description:
					'Search completed eBay sales on 8 eBay sites: sold price, sale date, shipping, condition, seller. Costs 3 credits per 20 results, free when nothing is found.',
				routing: {
					request: { method: 'POST', url: '/api/v1/ebay/search', body: { sold: true } },
				},
			},
		],
		default: 'search',
	},
];

export const ebayFields: INodeProperties[] = [
	// ── Search Listings: query and/or seller (eBay requires at least one) ──
	{
		displayName: 'Search By',
		name: 'searchBy',
		type: 'options',
		noDataExpression: true,
		default: 'keyword',
		displayOptions: { show: { resource: ['ebay'], operation: ['search'] } },
		options: [
			{ name: 'Keyword', value: 'keyword' },
			{ name: 'Keyword and Seller', value: 'keywordAndSeller' },
			{ name: 'Seller', value: 'seller' },
		],
		description:
			"Whether to search by keyword, by seller, or by both. eBay requires at least one of the two, and Seller on its own pages that seller's whole catalogue.",
	},
	{
		displayName: 'Query',
		name: 'query',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'nintendo switch oled',
		displayOptions: {
			show: {
				resource: ['ebay'],
				operation: ['search'],
				searchBy: ['keyword', 'keywordAndSeller'],
			},
		},
		routing: { request: { body: { query: '={{ $value }}' } } },
		description: 'Keyword to search eBay listings for',
	},
	{
		displayName: 'Seller',
		name: 'seller',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'musicmagpie',
		displayOptions: {
			show: {
				resource: ['ebay'],
				operation: ['search'],
				searchBy: ['keywordAndSeller', 'seller'],
			},
		},
		routing: { request: { body: { seller: '={{ $value }}' } } },
		description:
			"Username to scope the search to a single eBay seller. With no keyword this pages that seller's entire catalogue, which the Get Seller Profile operation cannot do.",
	},

	// ── Search Sold Listings ──
	{
		displayName: 'Query',
		name: 'query',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'nintendo switch oled',
		displayOptions: { show: { resource: ['ebay'], operation: ['searchSold'] } },
		routing: { request: { body: { query: '={{ $value }}' } } },
		description: 'Keyword to search completed eBay sales for',
	},
	{
		displayName: 'Limit',
		name: 'limit',
		type: 'number',
		typeOptions: { minValue: 1 },
		default: 50,
		displayOptions: { show: { resource: ['ebay'], operation: ['searchSold'] } },
		routing: { request: { body: { limit: '={{ $value }}' } } },
		description: 'Max number of results to return',
	},

	// ── Get Listing ──
	{
		displayName: 'Item ID',
		name: 'item_id',
		type: 'string',
		required: true,
		default: '',
		placeholder: '166123456789',
		displayOptions: { show: { resource: ['ebay'], operation: ['product'] } },
		routing: { request: { body: { item_id: '={{ $value }}' } } },
		description:
			'Item number from the listing, or a full eBay listing URL; tracking parameters are discarded',
	},

	// ── Get Seller Profile ──
	{
		displayName: 'Seller Username',
		name: 'seller',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'musicmagpie',
		displayOptions: { show: { resource: ['ebay'], operation: ['seller', 'sellerFeedback'] } },
		routing: { request: { body: { seller: '={{ $value }}' } } },
		description: 'Username exactly as it appears in an eBay /usr/ profile URL',
	},

	// ── Get Seller Feedback: options ──
	{
		displayName: 'Feedback Options',
		name: 'feedbackOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: { show: { resource: ['ebay'], operation: ['sellerFeedback'] } },
		options: [
			{
				displayName: 'Include Automated Feedback',
				name: 'include_automated',
				type: 'boolean',
				default: true,
				description:
					"Whether to include the positive feedback eBay leaves by itself when a buyer leaves none. Turn off for what buyers wrote.",
				routing: { request: { body: { include_automated: '={{ $value }}' } } },
			},
			{
				displayName: 'Page',
				name: 'page',
				type: 'number',
				typeOptions: { minValue: 1 },
				default: 1,
				description: 'Results page, 1-based. The response carries total_pages and has_next_page.',
				routing: { request: { body: { page: '={{ $value }}' } } },
			},
			{
				displayName: 'Per Page',
				name: 'limit',
				type: 'options',
				default: 25,
				description: 'Feedback per page; eBay offers only these sizes',
				options: [
					{ name: '25', value: 25 },
					{ name: '50', value: 50 },
					{ name: '100', value: 100 },
					{ name: '200', value: 200 },
				],
				routing: { request: { body: { limit: '={{ $value }}' } } },
			},
			{
				displayName: 'Period',
				name: 'period',
				type: 'options',
				default: 'all',
				description: 'Only feedback left in this window',
				options: [
					{ name: 'All Time', value: 'all' },
					{ name: 'Last Month', value: '1m' },
					{ name: 'Last 6 Months', value: '6m' },
					{ name: 'Last 12 Months', value: '12m' },
				],
				routing: { request: { body: { period: '={{ $value }}' } } },
			},
			{
				displayName: 'Role',
				name: 'role',
				type: 'options',
				default: 'seller',
				description: 'Which feedback to read',
				options: [
					{ name: 'All Received', value: 'all' },
					{ name: 'Received as Buyer', value: 'buyer' },
					{ name: 'Received as Seller', value: 'seller' },
				],
				routing: { request: { body: { role: '={{ $value }}' } } },
			},
			{
				displayName: 'Sort',
				name: 'sort',
				type: 'options',
				default: 'relevant',
				description: 'Order of the feedback: most relevant (eBay default) or newest first',
				options: [
					{ name: 'Most Recent', value: 'recent' },
					{ name: 'Most Relevant', value: 'relevant' },
				],
				routing: { request: { body: { sort: '={{ $value }}' } } },
			},
		],
	},

	// ── Additional Options: Search Listings ──
	{
		displayName: 'Additional Options',
		name: 'additionalOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: { show: { resource: ['ebay'], operation: ['search'] } },
		options: [
			{
				displayName: 'Buying Format',
				name: 'buying_format',
				type: 'options',
				default: 'buy_it_now',
				description: 'Restrict to one selling format',
				options: [
					{ name: 'Auction', value: 'auction' },
					{ name: 'Best Offer', value: 'best_offer' },
					{ name: 'Buy It Now', value: 'buy_it_now' },
				],
				routing: { request: { body: { buying_format: '={{ $value }}' } } },
			},
			{
				displayName: 'Category ID',
				name: 'category_id',
				type: 'string',
				default: '',
				placeholder: '139971',
				description:
					'Numeric eBay category ID, the value eBay carries as _sacat. An unrecognised category returns the unfiltered set under a 200 rather than an error.',
				routing: { request: { body: { category_id: '={{ $value }}' } } },
			},
			{
				displayName: 'Condition',
				name: 'condition',
				type: 'options',
				default: 'new',
				description: 'Restrict to one item condition',
				options: [
					{ name: 'For Parts', value: 'for_parts' },
					{ name: 'New', value: 'new' },
					{ name: 'Open Box', value: 'open_box' },
					{
						name: 'Refurbished',
						value: 'refurbished',
						description: 'The eBay parent condition, not one of its three graded tiers',
					},
					{ name: 'Used', value: 'used' },
				],
				routing: { request: { body: { condition: '={{ $value }}' } } },
			},
			{
				displayName: 'Free Shipping',
				name: 'free_shipping',
				type: 'boolean',
				default: false,
				description: 'Whether to keep only listings that ship for free',
				routing: { request: { body: { free_shipping: '={{ $value }}' } } },
			},
			{
				displayName: 'Max Price',
				name: 'max_price',
				type: 'number',
				default: 0,
				description: 'Maximum listing price in USD',
				routing: { request: { body: { max_price: '={{ $value }}' } } },
			},
			{
				displayName: 'Min Price',
				name: 'min_price',
				type: 'number',
				default: 0,
				description: 'Minimum listing price in USD',
				routing: { request: { body: { min_price: '={{ $value }}' } } },
			},
			{
				displayName: 'Page',
				name: 'page',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1 },
				description: 'Result page to read',
				routing: { request: { body: { page: '={{ $value }}' } } },
			},
			{
				displayName: 'Results Per Page',
				name: 'per_page',
				type: 'options',
				default: 60,
				description:
					'Listings per page. eBay accepts only 60, 120 or 240 and silently falls back to 60 for anything else.',
				options: [
					{ name: '60', value: 60 },
					{ name: '120', value: 120 },
					{ name: '240', value: 240 },
				],
				routing: { request: { body: { per_page: '={{ $value }}' } } },
			},
			{
				displayName: 'Sold Listings',
				name: 'sold',
				type: 'boolean',
				default: false,
				description:
					'Whether to search completed sales instead of live listings. Works only with Query and Min Price; the Search Sold Listings operation has the other options for it.',
				routing: { request: { body: { sold: '={{ $value }}' } } },
			},
			{
				displayName: 'Sort By',
				name: 'sort_by',
				type: 'options',
				default: 'best_match',
				description:
					'Result sort order. Distance sorts are deliberately absent because they would not rank by your location.',
				options: [
					{ name: 'Best Match', value: 'best_match' },
					{ name: 'Ending Soonest', value: 'ending_soonest' },
					{ name: 'Newly Listed', value: 'newly_listed' },
					{ name: 'Price: High to Low', value: 'price_high' },
					{ name: 'Price: Low to High', value: 'price_low' },
				],
				routing: { request: { body: { sort_by: '={{ $value }}' } } },
			},
		],
	},

	// ── Additional Options: Search Sold Listings ──
	{
		displayName: 'Additional Options',
		name: 'additionalOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: { show: { resource: ['ebay'], operation: ['searchSold'] } },
		options: [
			{
				displayName: 'Days Back',
				name: 'days',
				type: 'number',
				typeOptions: { minValue: 1, maxValue: 90 },
				default: 30,
				description: 'How many days back to look',
				routing: { request: { body: { days: '={{ $value }}' } } },
			},
			{
				displayName: 'eBay Site',
				name: 'site',
				type: 'options',
				default: 'ebay.com',
				description: 'Which eBay site to search. Prices are in its currency. The UK site gives no sale dates.',
				options: [
					{ name: 'Australia', value: 'ebay.com.au' },
					{ name: 'Canada', value: 'ebay.ca' },
					{ name: 'France', value: 'ebay.fr' },
					{ name: 'Germany', value: 'ebay.de' },
					{ name: 'Italy', value: 'ebay.it' },
					{ name: 'Spain', value: 'ebay.es' },
					{ name: 'United Kingdom', value: 'ebay.co.uk' },
					{ name: 'United States', value: 'ebay.com' },
				],
				routing: { request: { body: { site: '={{ $value }}' } } },
			},
			{
				displayName: 'Min Price',
				name: 'min_price',
				type: 'number',
				default: 0,
				description: "Lowest sold price, in the site's currency",
				routing: { request: { body: { min_price: '={{ $value }}' } } },
			},
			{
				displayName: 'Next Page',
				name: 'nextPage',
				type: 'string',
				default: '',
				description: 'The next_page_token of the last response, sent with the same query and options',
				routing: { request: { body: { page_token: '={{ $value }}' } } },
			},
		],
	},
];
