import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['depop'], operation, ...extra },
});

// Depop, 14 operations. Buyer markets (country, default us): us, gb, au, ie, ca, nz, de, fr, it.
// Search Listings, Get Product, Get Category Listings, Get Brand Listings, Get Explore Page and
// Get Search Suggestions serve all nine; Get Similar Listings is US only (the backend defaults it
// to us, so it sends no country); the shop operations, Get Categories and Get Brands are global.
// Credits: search / category / brand / explore 1 (5 on New Zealand); product 1 on US, 2 on gb au
// ie ca de fr it, 6 on New Zealand; the rest 1. Storefront pages can take up to about a minute and
// the backend queues and retries, so every operation carries a 240s timeout.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 240000 },
});

const MARKET_OPS = ['search', 'product', 'category', 'brand', 'explore', 'suggestions'];
const SHOP_OPS = ['shop', 'shopProducts', 'shopSold', 'shopReviews'];

const listOptions = (withBrandIds: boolean) => {
	const options: INodeProperties[] = [
		{
			displayName: 'Colors',
			name: 'colors',
			type: 'multiOptions',
			default: [],
			options: [
				'black', 'blue', 'brown', 'burgundy', 'cream', 'gold', 'green', 'grey', 'khaki', 'multi',
				'navy', 'orange', 'pink', 'purple', 'red', 'silver', 'tan', 'white', 'yellow',
			].map((c) => ({ name: c.charAt(0).toUpperCase() + c.slice(1), value: c })),
			description: 'One or more colours',
			routing: { request: { body: { colors: '={{ $value && $value.length ? $value : undefined }}' } } },
		},
		{
			displayName: 'Conditions',
			name: 'conditions',
			type: 'multiOptions',
			default: [],
			options: [
				{ name: 'Brand New', value: 'brand_new' },
				{ name: 'Used - Excellent', value: 'used_excellent' },
				{ name: 'Used - Fair', value: 'used_fair' },
				{ name: 'Used - Good', value: 'used_good' },
				{ name: 'Used - Like New', value: 'used_like_new' },
			],
			description: 'One or more conditions',
			routing: {
				request: { body: { conditions: '={{ $value && $value.length ? $value : undefined }}' } },
			},
		},
		{
			displayName: 'Gender',
			name: 'gender',
			type: 'options',
			default: '',
			options: [
				{ name: 'Any', value: '' },
				{ name: 'Female', value: 'female' },
				{ name: 'Male', value: 'male' },
				{ name: 'Unisex', value: 'unisex' },
			],
			routing: { request: { body: { gender: '={{ $value || undefined }}' } } },
		},
		{
			displayName: 'Group',
			name: 'group',
			type: 'string',
			default: '',
			placeholder: 'bottoms',
			description: 'A group ID from Get Categories (tops, bottoms, footwear ...)',
			routing: { request: { body: { group: '={{ $value || undefined }}' } } },
		},
		{
			displayName: 'Kids Only',
			name: 'kids',
			type: 'boolean',
			default: false,
			description: "Whether to return only kids' listings",
			routing: { request: { body: { kids: '={{ $value || undefined }}' } } },
		},
		{
			displayName: 'Marked Down Only',
			name: 'on_sale',
			type: 'boolean',
			default: false,
			description: 'Whether to return only listings the seller marked down (items[].discounted)',
			routing: { request: { body: { on_sale: '={{ $value || undefined }}' } } },
		},
		{
			displayName: 'Max Price',
			name: 'price_max',
			type: 'number',
			default: 0,
			typeOptions: { minValue: 0 },
			description: "Highest listing price, in the market's currency",
			routing: { request: { body: { price_max: '={{ $value || undefined }}' } } },
		},
		{
			displayName: 'Min Price',
			name: 'price_min',
			type: 'number',
			default: 0,
			typeOptions: { minValue: 0 },
			description: "Lowest listing price, in the market's currency",
			routing: { request: { body: { price_min: '={{ $value || undefined }}' } } },
		},
		{
			displayName: 'Product Types',
			name: 'product_type',
			type: 'string',
			default: '',
			placeholder: 'jeans',
			description: 'Product type IDs from Get Categories, comma-separated (jeans, hoodies ...)',
			routing: { request: { body: { product_type: '={{ $value || undefined }}' } } },
		},
		{
			displayName: 'Size',
			name: 'size',
			type: 'string',
			default: '',
			placeholder: '4.15',
			description:
				'Size filter values (size_set_id.size_id, from Get Categories with Include Sizes), comma-separated. Depop honours it only partly.',
			routing: { request: { body: { size: '={{ $value || undefined }}' } } },
		},
		{
			displayName: 'Sort',
			name: 'sort',
			type: 'options',
			default: 'relevance',
			options: [
				{ name: 'Price: High to Low', value: 'price_desc' },
				{ name: 'Price: Low to High', value: 'price_asc' },
				{ name: 'Relevance', value: 'relevance' },
			],
			description:
				"Result order. Price sorts return Depop's first 24 for that order, in strict listing-price order. Newest and most popular are not available.",
			routing: { request: { body: { sort: '={{ $value === "relevance" ? undefined : $value }}' } } },
		},
	];
	if (withBrandIds) {
		options.unshift({
			displayName: 'Brand IDs',
			name: 'brand_ids',
			type: 'string',
			default: '',
			placeholder: '1673',
			description: 'Brand IDs (from Get Brands, items[].brand.ID), comma-separated, up to 20',
			routing: { request: { body: { brand_ids: '={{ $value || undefined }}' } } },
		});
	}
	return options;
};

const listCollection = (name: string, operation: string, withBrandIds: boolean): INodeProperties => ({
	displayName: 'Additional Options',
	name,
	type: 'collection',
	placeholder: 'Add Option',
	default: {},
	displayOptions: show([operation]),
	options: listOptions(withBrandIds),
});

const shopPaging: INodeProperties[] = [
	{
		displayName: 'Cursor',
		name: 'cursor',
		type: 'string',
		default: '',
		description: 'The next_cursor of the previous page',
		routing: { request: { body: { cursor: '={{ $value || undefined }}' } } },
	},
	{
		displayName: 'Page Size',
		name: 'pageSize',
		type: 'number',
		default: 24,
		typeOptions: { minValue: 1, maxValue: 24 },
		description: 'Listings per page, 1 to 24',
		routing: { request: { body: { limit: '={{ $value === 24 ? undefined : $value }}' } } },
	},
];

export const depopOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['depop'] } },
		options: [
			{
				name: 'Get Brand Listings',
				value: 'brand',
				action: 'Get depop brand listings',
				description: 'The first 24 listings of one brand in a buyer market',
				routing: request('/api/v1/depop/brand'),
			},
			{
				name: 'Get Brands',
				value: 'brands',
				action: 'Get depop brands',
				description: 'Depop brands by first letter, or one brand by slug with its description',
				routing: request('/api/v1/depop/brands'),
			},
			{
				name: 'Get Categories',
				value: 'categories',
				action: 'Get depop categories',
				description: "Depop's category tree",
				routing: request('/api/v1/depop/categories'),
			},
			{
				name: 'Get Category Listings',
				value: 'category',
				action: 'Get depop category listings',
				description: 'The first 24 listings of one category path in a buyer market',
				routing: request('/api/v1/depop/category'),
			},
			{
				name: 'Get Explore Page',
				value: 'explore',
				action: 'Get a depop explore page',
				description: "One of Depop's curated explore pages in a buyer market",
				routing: request('/api/v1/depop/explore'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a depop product',
				description: 'One listing by slug, link or product ID, priced for a buyer in the market',
				routing: request('/api/v1/depop/product'),
			},
			{
				name: 'Get Search Suggestions',
				value: 'suggestions',
				action: 'Get depop search suggestions',
				description: 'Search suggestions for a partial query, ranked for a buyer market',
				routing: request('/api/v1/depop/suggestions'),
			},
			{
				name: 'Get Shop',
				value: 'shop',
				action: 'Get a depop shop',
				description: 'A Depop shop by username or shop ID',
				routing: request('/api/v1/depop/shop'),
			},
			{
				name: 'Get Shop Listings',
				value: 'shopProducts',
				action: 'Get depop shop listings',
				description: "A shop's listings for sale, paged by cursor",
				routing: request('/api/v1/depop/shop-products'),
			},
			{
				name: 'Get Shop Reviews',
				value: 'shopReviews',
				action: 'Get depop shop reviews',
				description: 'Reviews a shop received as a seller or as a buyer, 24 per page',
				routing: request('/api/v1/depop/shop-reviews'),
			},
			{
				name: 'Get Shop Sold Listings',
				value: 'shopSold',
				action: 'Get depop shop sold listings',
				description: "A shop's sold listings with the price they sold at, paged by cursor",
				routing: request('/api/v1/depop/shop-sold'),
			},
			{
				name: 'Get Similar Listings (US)',
				value: 'similar',
				action: 'Get depop similar listings',
				description: 'Listings Depop shows as similar to one listing, for a US buyer',
				routing: request('/api/v1/depop/similar'),
			},
			{
				name: 'Search Listings',
				value: 'search',
				action: 'Search depop listings',
				description: 'Search listings for sale in one buyer market',
				routing: request('/api/v1/depop/search'),
			},
			{
				name: 'Search Shops',
				value: 'shopsSearch',
				action: 'Search depop shops',
				description: 'Shops whose username matches a query',
				routing: request('/api/v1/depop/shops-search'),
			},
		],
		default: 'search',
	},
];

export const depopFields: INodeProperties[] = [
	// -- Market --
	{
		displayName: 'Country',
		name: 'country',
		type: 'options',
		default: 'us',
		options: [
			{ name: 'Australia (AUD)', value: 'au' },
			{ name: 'Canada (CAD)', value: 'ca' },
			{ name: 'France (EUR)', value: 'fr' },
			{ name: 'Germany (EUR)', value: 'de' },
			{ name: 'Ireland (EUR)', value: 'ie' },
			{ name: 'Italy (EUR)', value: 'it' },
			{ name: 'New Zealand (NZD)', value: 'nz' },
			{ name: 'United Kingdom (GBP)', value: 'gb' },
			{ name: 'United States (USD)', value: 'us' },
		],
		displayOptions: show(MARKET_OPS),
		routing: { request: { body: { country: '={{ $value === "us" ? undefined : $value }}' } } },
		description:
			"The buyer's country: results and prices are what a buyer there sees. New Zealand costs more (5 credits per list, 6 per product); Get Product costs 2 outside the US.",
	},

	// -- Search Listings, Get Search Suggestions, Search Shops --
	{
		displayName: 'Keyword',
		name: 'keyword',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'levis 501',
		displayOptions: show(['search']),
		routing: { request: { body: { query: '={{ $value }}' } } },
		description: 'Search keywords',
	},
	{
		displayName: 'Partial Query',
		name: 'suggestQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'carh',
		displayOptions: show(['suggestions']),
		routing: { request: { body: { query: '={{ $value }}' } } },
		description: 'What the shopper has typed so far',
	},
	{
		displayName: 'Username Query',
		name: 'shopQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'y2k',
		displayOptions: show(['shopsSearch']),
		routing: { request: { body: { query: '={{ $value }}' } } },
		description: 'Part of a shop username',
	},

	// -- Get Product --
	{
		displayName: 'Product By',
		name: 'productBy',
		type: 'options',
		default: 'slug',
		options: [
			{ name: 'Product ID', value: 'productId' },
			{ name: 'Product URL', value: 'url' },
			{ name: 'Slug', value: 'slug' },
		],
		displayOptions: show(['product']),
		description: 'How to identify the listing',
	},
	{
		displayName: 'Slug',
		name: 'slug',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'f0omem-levis-550-38x36-blue-jeans-662f',
		displayOptions: show(['product'], { productBy: ['slug'] }),
		routing: { request: { body: { slug: '={{ $value }}' } } },
		description: 'The listing slug (items[].slug of a search response)',
	},
	{
		displayName: 'Product URL',
		name: 'productUrl',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'https://www.depop.com/products/f0omem-levis-550-38x36-blue-jeans-662f/',
		displayOptions: show(['product'], { productBy: ['url'] }),
		routing: { request: { body: { url: '={{ $value }}' } } },
		description: 'A depop.com product link; the market is Country, not the link',
	},
	{
		displayName: 'Product ID',
		name: 'productId',
		type: 'string',
		required: true,
		default: '',
		placeholder: '1002884801',
		displayOptions: show(['product'], { productBy: ['productId'] }),
		routing: { request: { body: { product_id: '={{ $value }}' } } },
		description: 'The product ID (items[].product_id)',
	},
	{
		displayName: 'Product ID',
		name: 'similarProductId',
		type: 'string',
		required: true,
		default: '',
		placeholder: '1002884801',
		displayOptions: show(['similar']),
		routing: { request: { body: { product_id: '={{ $value }}' } } },
		description: 'The product ID (items[].product_id) of the listing to find similar ones for',
	},

	// -- Get Category Listings --
	{
		displayName: 'Category Path',
		name: 'categoryPath',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'mens/bottoms/jeans',
		displayOptions: show(['category']),
		routing: { request: { body: { category: '={{ $value }}' } } },
		description:
			'Department[/group[/product type]] from Get Categories (mens, womens, kids, everything-else), e.g. mens/bottoms/jeans',
	},

	// -- Get Brand Listings, Get Explore Page --
	{
		displayName: 'Brand Slug',
		name: 'brandSlug',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'carhartt',
		displayOptions: show(['brand']),
		routing: { request: { body: { slug: '={{ $value }}' } } },
		description: 'A brand slug from Get Brands (items[].brand.slug), e.g. carhartt, levi-s',
	},
	{
		displayName: 'Explore Page Slug',
		name: 'exploreSlug',
		type: 'string',
		required: true,
		default: '',
		placeholder: '90s-menswear',
		displayOptions: show(['explore']),
		routing: { request: { body: { slug: '={{ $value }}' } } },
		description:
			"A Depop explore page slug (depop.com/explore/SLUG/). Every response lists the market's other pages in more_slugs.",
	},

	// -- Shop operations --
	{
		displayName: 'Shop By',
		name: 'shopBy',
		type: 'options',
		default: 'username',
		options: [
			{ name: 'Shop ID', value: 'shopId' },
			{ name: 'Username', value: 'username' },
		],
		displayOptions: show(SHOP_OPS),
		description: 'How to identify the shop',
	},
	{
		displayName: 'Username',
		name: 'username',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'flomem',
		displayOptions: show(SHOP_OPS, { shopBy: ['username'] }),
		routing: { request: { body: { username: '={{ $value }}' } } },
		description: 'The shop username (depop.com/USERNAME/)',
	},
	{
		displayName: 'Shop ID',
		name: 'shopId',
		type: 'string',
		required: true,
		default: '',
		placeholder: '46847613',
		displayOptions: show(SHOP_OPS, { shopBy: ['shopId'] }),
		routing: { request: { body: { shop_id: '={{ $value }}' } } },
		description: 'The shop ID (shop_id of Get Shop, seller.ID of Get Product)',
	},

	// -- Get Brands --
	{
		displayName: 'Brands By',
		name: 'brandsBy',
		type: 'options',
		default: 'letter',
		options: [
			{ name: 'First Letter', value: 'letter' },
			{ name: 'Slug', value: 'slug' },
		],
		displayOptions: show(['brands']),
		description: 'List brands by first letter, or read one brand by slug',
	},
	{
		displayName: 'Letter',
		name: 'letter',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'c',
		displayOptions: show(['brands'], { brandsBy: ['letter'] }),
		routing: { request: { body: { letter: '={{ $value }}' } } },
		description: 'First letter a-z, or 0-9 for brands starting with a digit or symbol',
	},
	{
		displayName: 'Brand Slug',
		name: 'brandsSlug',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'carhartt',
		displayOptions: show(['brands'], { brandsBy: ['slug'] }),
		routing: { request: { body: { slug: '={{ $value }}' } } },
		description: 'One brand by slug (with its description)',
	},

	// -- Additional Options --
	listCollection('searchOptions', 'search', true),
	listCollection('categoryOptions', 'category', true),
	listCollection('brandOptions', 'brand', false),
	{
		displayName: 'Additional Options',
		name: 'shopListOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['shopProducts', 'shopSold']),
		options: shopPaging,
	},
	{
		displayName: 'Additional Options',
		name: 'shopReviewsOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['shopReviews']),
		options: [
			{
				displayName: 'Page',
				name: 'page',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 200 },
				description: 'Page, 1-based, 24 reviews each',
				routing: { request: { body: { page: '={{ $value === 1 ? undefined : $value }}' } } },
			},
			{
				displayName: 'Role',
				name: 'role',
				type: 'options',
				default: 'seller',
				options: [
					{ name: 'As Buyer (Reviews From Sellers)', value: 'buyer' },
					{ name: 'As Seller (Reviews From Buyers)', value: 'seller' },
				],
				routing: { request: { body: { role: '={{ $value === "seller" ? undefined : $value }}' } } },
			},
		],
	},
	{
		displayName: 'Additional Options',
		name: 'categoriesOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['categories']),
		options: [
			{
				displayName: 'Include Sizes',
				name: 'include_sizes',
				type: 'boolean',
				default: false,
				description: 'Whether to add the size sets (size systems and their size filter values)',
				routing: { request: { body: { include_sizes: '={{ $value || undefined }}' } } },
			},
			{
				displayName: 'Language',
				name: 'language',
				type: 'options',
				default: 'en',
				options: [
					{ name: 'English', value: 'en' },
					{ name: 'English (US)', value: 'en-US' },
					{ name: 'French', value: 'fr' },
					{ name: 'German', value: 'de' },
					{ name: 'Italian', value: 'it' },
				],
				description: 'Names of groups and product types (department names stay English)',
				routing: { request: { body: { language: '={{ $value === "en" ? undefined : $value }}' } } },
			},
		],
	},
];
