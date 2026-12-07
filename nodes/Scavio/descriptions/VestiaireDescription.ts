import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['vestiaire'], operation, ...extra },
});

// Vestiaire Collective (vestiairecollective.com, the pre-owned luxury fashion marketplace; one global catalogue in 12
// currencies and 10 languages), 10 operations, 1 credit each; Get Category Listings by catalog path 2; credits_used is
// the truth. Every operation carries a 180s timeout. Country, Currency and Language are checked by the backend (refused
// inputs: 400, not charged); (page - 1) x limit must be at most 1,000.
// emptyBody: a base body {} so operations with only optional inputs still post JSON.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 180000, body: {} },
});

const BILL = 'Failed calls and refused inputs are not charged; a not-found is charged.';
const PRICES =
	"Prices as shown by Vestiaire Collective in the market currency; original_price is the seller's own earlier price, never a retail price.";
const LISTING = `Up to 60 per page. ${PRICES} Vestiaire Collective counts at most 10,000 results (total_capped) and serves results up to offset 1,000 (about 1,050 per query).`;

// A comma-separated text field sent as a list (one value: sent as a string).
const LIST =
	'={{ String($value).includes(",") ? String($value).split(",").map((v) => v.trim()).filter((v) => v) : String($value).trim() || undefined }}';
const TEXT = '={{ String($value).trim() || undefined }}';

const COUNTRIES = [
	{ name: 'Australia', value: 'AU' },
	{ name: 'Canada', value: 'CA' },
	{ name: 'Denmark', value: 'DK' },
	{ name: 'France', value: 'FR' },
	{ name: 'Germany', value: 'DE' },
	{ name: 'Hong Kong', value: 'HK' },
	{ name: 'Italy', value: 'IT' },
	{ name: 'Japan', value: 'JP' },
	{ name: 'Netherlands', value: 'NL' },
	{ name: 'Singapore', value: 'SG' },
	{ name: 'South Korea', value: 'KR' },
	{ name: 'Spain', value: 'ES' },
	{ name: 'Sweden', value: 'SE' },
	{ name: 'Switzerland', value: 'CH' },
	{ name: 'United Kingdom', value: 'GB' },
	{ name: 'United States', value: 'US' },
];

const CURRENCIES = [
	'AUD',
	'CAD',
	'CHF',
	'DKK',
	'EUR',
	'GBP',
	'HKD',
	'JPY',
	'KRW',
	'SEK',
	'SGD',
	'USD',
];

const LANGUAGES = [
	{ name: 'Chinese (Hong Kong)', value: 'zh-HK' },
	{ name: 'Dutch', value: 'nl' },
	{ name: 'English', value: 'en' },
	{ name: 'English (United States)', value: 'us' },
	{ name: 'French', value: 'fr' },
	{ name: 'German', value: 'de' },
	{ name: 'Italian', value: 'it' },
	{ name: 'Korean', value: 'ko' },
	{ name: 'Spanish', value: 'es' },
	{ name: 'Swedish', value: 'sv' },
];

// Country, Currency and Language, inside each operation's Additional Options (sent only when added).
const market = (prefix: string): INodeProperties[] => [
	{
		displayName: 'Country',
		name: `${prefix}Country`,
		type: 'options',
		default: 'US',
		options: COUNTRIES,
		description:
			'The buyer country (default United States). Item page prices depend on it; listings rank local items first.',
		routing: { request: { body: { country: '={{ $value }}' } } },
	},
	{
		displayName: 'Currency',
		name: `${prefix}Currency`,
		type: 'options',
		default: 'USD',
		options: CURRENCIES.map((c) => ({ name: c, value: c })),
		description: "Price currency. Default: the buyer country's.",
		routing: { request: { body: { currency: '={{ $value }}' } } },
	},
	{
		displayName: 'Language',
		name: `${prefix}Language`,
		type: 'options',
		default: 'us',
		options: LANGUAGES,
		description:
			"Language of names, conditions and categories (English (United States) for the United States, English elsewhere). Default: the buyer country's.",
		routing: { request: { body: { language: '={{ $value }}' } } },
	},
];

// Sort and paging, one set per operation (names are unique per collection).
const paging = (prefix: string): INodeProperties[] => [
	{
		displayName: 'Limit',
		name: `${prefix}Limit`,
		type: 'number',
		default: 50,
		typeOptions: { minValue: 1, maxValue: 60 },
		description: 'Max number of results to return',
		routing: { request: { body: { limit: '={{ $value }}' } } },
	},
	{
		displayName: 'Page',
		name: `${prefix}Page`,
		type: 'number',
		default: 1,
		typeOptions: { minValue: 1, maxValue: 1001 },
		description:
			'Page (1-based). (page - 1) x limit must be at most 1,000: Vestiaire Collective serves results up to offset 1,000.',
		routing: { request: { body: { page: '={{ $value }}' } } },
	},
	{
		displayName: 'Sort',
		name: `${prefix}Sort`,
		type: 'options',
		default: 'relevance',
		options: [
			{ name: 'Newest', value: 'newest' },
			{ name: 'Price: High to Low', value: 'price_desc' },
			{ name: 'Price: Low to High', value: 'price_asc' },
			{ name: 'Relevance', value: 'relevance' },
		],
		description: 'Relevance (default), newest (listing date) or price',
		routing: { request: { body: { sort: '={{ $value }}' } } },
	},
];

const availability = (name: string): INodeProperties => ({
	displayName: 'Availability',
	name,
	type: 'options',
	default: 'for_sale',
	options: [
		{ name: 'All', value: 'all' },
		{ name: 'For Sale', value: 'for_sale' },
		{ name: 'Sold', value: 'sold' },
	],
	description: 'For sale (default), sold or all',
	routing: { request: { body: { availability: '={{ $value }}' } } },
});

type FilterKey = 'brand_id' | 'category_id' | 'seller_id';

// The site's own filters, one set per operation. Keys in `omit` are fields the operation asks for at the top level.
const filters = (prefix: string, omit: FilterKey[] = []): INodeProperties[] => {
	const all: Array<INodeProperties & { key?: FilterKey }> = [
		{
			displayName: 'Brand IDs',
			key: 'brand_id',
			name: `${prefix}BrandId`,
			type: 'string',
			default: '',
			placeholder: '50',
			description:
				'Designer IDs (Get Brands brands[].ID, e.g. 50 Chanel), comma-separated, up to 10',
			routing: { request: { body: { brand_id: LIST } } },
		},
		{
			displayName: 'Category IDs',
			key: 'category_id',
			name: `${prefix}CategoryId`,
			type: 'string',
			default: '',
			placeholder: '59',
			description: 'Category IDs (Get Categories category_id, e.g. 59 handbags), comma-separated',
			routing: { request: { body: { category_id: LIST } } },
		},
		{
			displayName: 'Color IDs',
			name: `${prefix}ColorId`,
			type: 'string',
			default: '',
			placeholder: '14',
			description: 'Color IDs (facets: color_id, e.g. 14 black), comma-separated',
			routing: { request: { body: { color_id: LIST } } },
		},
		{
			displayName: 'Condition',
			name: `${prefix}Condition`,
			type: 'multiOptions',
			default: [],
			options: [
				{ name: 'Fair', value: 'fair' },
				{ name: 'Good', value: 'good' },
				{ name: 'Never Worn', value: 'never_worn' },
				{ name: 'Never Worn, With Tag', value: 'never_worn_with_tag' },
				{ name: 'Very Good', value: 'very_good' },
			],
			description: "Vestiaire Collective's own condition grades",
			routing: { request: { body: { condition: '={{ $value.length ? $value : undefined }}' } } },
		},
		{
			displayName: 'Direct Shipping Only',
			name: `${prefix}DirectShipping`,
			type: 'boolean',
			default: false,
			description: 'Whether to keep only items eligible for direct shipping from the seller',
			routing: { request: { body: { direct_shipping: '={{ $value || undefined }}' } } },
		},
		{
			displayName: 'Feed',
			name: `${prefix}Feed`,
			type: 'options',
			default: 'vintage',
			options: [
				{ name: 'New Items for You', value: 'new_items_for_you' },
				{ name: 'Trendy Items', value: 'trendy_items' },
				{ name: 'Vintage', value: 'vintage' },
				{ name: 'We Love', value: 'we_love' },
			],
			description: 'A curated feed the home page lists',
			routing: { request: { body: { feed: '={{ $value }}' } } },
		},
		{
			displayName: 'Item Country',
			name: `${prefix}ItemCountry`,
			type: 'string',
			default: '',
			placeholder: 'FR',
			description: 'Where the item is located (2-letter codes, e.g. FR), comma-separated',
			routing: { request: { body: { item_country: LIST } } },
		},
		{
			displayName: 'Material IDs',
			name: `${prefix}MaterialId`,
			type: 'string',
			default: '',
			placeholder: '3',
			description: 'Material IDs (facets: material_id, e.g. 3 leather), comma-separated',
			routing: { request: { body: { material_id: LIST } } },
		},
		{
			displayName: 'Model IDs',
			name: `${prefix}ModelId`,
			type: 'string',
			default: '',
			placeholder: '7597',
			description: 'Model IDs (items[].model.ID, e.g. 7597), comma-separated, up to 10',
			routing: { request: { body: { model_id: LIST } } },
		},
		{
			displayName: 'Price Drop Min (%)',
			name: `${prefix}PriceDropMin`,
			type: 'options',
			default: 20,
			options: [
				{ name: '20%', value: 20 },
				{ name: '30%', value: 30 },
				{ name: '40%', value: 40 },
				{ name: '50%', value: 50 },
			],
			description:
				"The price is at least this % below the seller's own original price (the site's price-drop filter)",
			routing: { request: { body: { price_drop_min: '={{ $value }}' } } },
		},
		{
			displayName: 'Price Range',
			name: `${prefix}PriceRange`,
			type: 'multiOptions',
			default: [],
			options: [
				{ name: '0-100', value: '0-100' },
				{ name: '100-500', value: '100-500' },
				{ name: '500+', value: '500+' },
			],
			description:
				"The site's price buckets in the market currency (an exact minimum or maximum is not offered: Vestiaire Collective ignores it)",
			routing: { request: { body: { price_range: '={{ $value.length ? $value : undefined }}' } } },
		},
		{
			displayName: 'Seller Badge',
			name: `${prefix}SellerBadge`,
			type: 'multiOptions',
			default: [],
			options: [
				{ name: 'Expert', value: 'expert' },
				{ name: 'Trusted', value: 'trusted' },
			],
			description: "The site's seller badges",
			routing: { request: { body: { seller_badge: '={{ $value.length ? $value : undefined }}' } } },
		},
		{
			displayName: 'Seller IDs',
			key: 'seller_id',
			name: `${prefix}SellerId`,
			type: 'string',
			default: '',
			placeholder: '19199976',
			description: 'Seller IDs (items[].seller.ID), comma-separated',
			routing: { request: { body: { seller_id: LIST } } },
		},
		{
			displayName: 'Size',
			name: `${prefix}Size`,
			type: 'string',
			default: '',
			placeholder: 'size3:6#33',
			description: 'Size values from the size facets, group:ID (e.g. size3:6#33), comma-separated',
			routing: { request: { body: { size: LIST } } },
		},
		{
			displayName: 'Subcategory IDs',
			name: `${prefix}SubcategoryId`,
			type: 'string',
			default: '',
			placeholder: '203',
			description:
				'Subcategory IDs (Get Categories subcategory_id, e.g. 203 crossbody bags), comma-separated',
			routing: { request: { body: { subcategory_id: LIST } } },
		},
		{
			displayName: 'Top Category IDs',
			name: `${prefix}TopCategoryId`,
			type: 'string',
			default: '',
			placeholder: '5',
			description:
				"Top category IDs (Get Categories top_category_id, e.g. 5 women's bags), comma-separated",
			routing: { request: { body: { top_category_id: LIST } } },
		},
		{
			displayName: 'Universe',
			name: `${prefix}Universe`,
			type: 'options',
			default: 'women',
			options: [
				{ name: 'Kids', value: 'kids' },
				{ name: 'Men', value: 'men' },
				{ name: 'Women', value: 'women' },
			],
			description: 'Women, men or kids',
			routing: { request: { body: { universe: '={{ $value }}' } } },
		},
		{
			displayName: 'Vintage Only',
			name: `${prefix}Vintage`,
			type: 'boolean',
			default: false,
			description: 'Whether to keep only items Vestiaire Collective marks as vintage',
			routing: { request: { body: { vintage: '={{ $value || undefined }}' } } },
		},
	];
	return all
		.filter((f) => !f.key || !omit.includes(f.key))
		.map(({ key: _key, ...f }) => f as INodeProperties);
};

const listingOptions = (
	prefix: string,
	omit: FilterKey[] = [],
	withAvailability = true,
): INodeProperties[] =>
	[
		...(withAvailability ? [availability(`${prefix}Availability`)] : []),
		...filters(prefix, omit),
		...paging(prefix),
		...market(prefix),
	].sort((a, b) => a.displayName.localeCompare(b.displayName));

const sellerIdField = (name: string, operations: string[]): INodeProperties => ({
	displayName: 'Seller ID',
	name,
	type: 'string',
	required: true,
	default: '',
	placeholder: '19199976',
	displayOptions: show(operations),
	description:
		"A seller ID (items[].seller.ID or the product's seller.ID) or a vestiairecollective.com profile link",
	routing: { request: { body: { seller_id: '={{ String($value).trim() }}' } } },
});

export const vestiaireOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['vestiaire'] } },
		options: [
			{
				name: 'Get Brand Listings',
				value: 'brand',
				action: 'Get vestiaire collective brand listings',
				description: `Vestiaire Collective: One designer's listings by designer ID, with the same sort, availability and filters as Search Listings. ${LISTING} No listings is a charged 404. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/vestiaire/brand'),
			},
			{
				name: 'Get Brands',
				value: 'brands',
				action: 'Get vestiaire collective brands',
				description: `Vestiaire Collective: The designer directory (about 13,700 designers, the same in every language), optionally filtered by name. A large answer (several seconds). ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/vestiaire/brands'),
			},
			{
				name: 'Get Categories',
				value: 'categories',
				action: 'Get vestiaire collective categories',
				description: `Vestiaire Collective: The category tree in the market language, with the listing count the site shows for each, optionally for one universe. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/vestiaire/categories'),
			},
			{
				name: 'Get Category Listings',
				value: 'category',
				action: 'Get vestiaire collective category listings',
				description: `Vestiaire Collective: One category's listings by category IDs (1 credit), or by a catalog page path such as /women-bags/chanel/ (2 credits: the page is read for the IDs it stands for, returned as resolved_filters). ${LISTING} An unknown path or no listings is a charged 404. ${BILL}`,
				routing: request('/api/v1/vestiaire/category'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a vestiaire collective product',
				description: `Vestiaire Collective: One item by ID or link, priced for the buyer country: price, the seller's original price, condition, measurements, the site's own authentication line as the page shows it, and the seller's public stats. ${PRICES} Private sellers come without name, username or picture. An unknown ID is a charged 404. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/vestiaire/product'),
			},
			{
				name: 'Get Search Suggestions',
				value: 'suggestions',
				action: 'Get vestiaire collective search suggestions',
				description: `Vestiaire Collective: The search suggestions the site shows for the start of a search. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/vestiaire/suggestions'),
			},
			{
				name: 'Get Seller',
				value: 'seller',
				action: 'Get a vestiaire collective seller',
				description: `Vestiaire Collective: A seller's public profile as shown: segment (C2C / B2C), badges, items sold and listed, followers, shipping time. Private sellers come without name, username or picture; business sellers with their shop name and username. No public seller reviews exist. An unknown ID is a charged 404. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/vestiaire/seller'),
			},
			{
				name: 'Get Seller Listings',
				value: 'sellerListings',
				action: 'Get vestiaire collective seller listings',
				description: `Vestiaire Collective: A seller's listings, for sale (default) or sold (the sold listings the site still shows), newest first by default, with the same filters as Search Listings. ${LISTING} ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/vestiaire/seller-listings'),
			},
			{
				name: 'Get Sold Listings',
				value: 'sold',
				action: 'Get vestiaire collective sold listings',
				description: `Vestiaire Collective: Sold listings the site still shows for a query and / or filters, a partial record (a seller can count more sales than are listed); the price is the listing's last price as shown, the sale date is on Get Product. ${LISTING} ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/vestiaire/sold'),
			},
			{
				name: 'Search Listings',
				value: 'search',
				action: 'Search vestiaire collective listings',
				description: `Vestiaire Collective: Search by keywords and / or the site's filters (designer, model, category, condition, color, material, size, item location, seller badge, vintage, direct shipping, price buckets, price drop, feed), for sale, sold or both. ${LISTING} ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/vestiaire/search'),
			},
		],
		default: 'search',
	},
];

export const vestiaireFields: INodeProperties[] = [
	// -- Search Listings --
	{
		displayName: 'Query',
		name: 'vestiaireSearchQuery',
		type: 'string',
		default: '',
		placeholder: 'chanel bag',
		displayOptions: show(['search']),
		description: 'Keywords, as typed in the search box. Required unless a filter or feed is set.',
		routing: { request: { body: { query: TEXT } } },
	},
	{
		displayName: 'Additional Options',
		name: 'vestiaireSearchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['search']),
		options: listingOptions('vestiaireSearch'),
	},

	// -- Get Sold Listings --
	{
		displayName: 'Query',
		name: 'vestiaireSoldQuery',
		type: 'string',
		default: '',
		placeholder: 'hermes birkin',
		displayOptions: show(['sold']),
		description: 'Keywords. Required unless a filter is set.',
		routing: { request: { body: { query: TEXT } } },
	},
	{
		displayName: 'Additional Options',
		name: 'vestiaireSoldOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['sold']),
		options: listingOptions('vestiaireSold', [], false),
	},

	// -- Get Product --
	{
		displayName: 'Product ID',
		name: 'vestiaireProductId',
		type: 'string',
		default: '',
		placeholder: '74535422',
		displayOptions: show(['product']),
		description: 'A Vestiaire Collective item ID (items[].ID). Give an item ID or a URL.',
		routing: { request: { body: { id: TEXT } } },
	},
	{
		displayName: 'URL',
		name: 'vestiaireProductUrl',
		type: 'string',
		default: '',
		displayOptions: show(['product']),
		description:
			'A vestiairecollective.com item link (ending in -ID.shtml), instead of the item ID',
		routing: { request: { body: { url: TEXT } } },
	},
	{
		displayName: 'Additional Options',
		name: 'vestiaireProductOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['product']),
		options: market('vestiaireProduct'),
	},

	// -- Get Seller --
	sellerIdField('vestiaireSellerId', ['seller']),
	{
		displayName: 'Additional Options',
		name: 'vestiaireSellerOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['seller']),
		options: market('vestiaireSeller'),
	},

	// -- Get Seller Listings --
	sellerIdField('vestiaireSellerListingsSellerId', ['sellerListings']),
	{
		displayName: 'Status',
		name: 'vestiaireSellerListingsStatus',
		type: 'options',
		default: 'for_sale',
		options: [
			{ name: 'For Sale', value: 'for_sale' },
			{ name: 'Sold', value: 'sold' },
		],
		displayOptions: show(['sellerListings']),
		description: 'For sale (default) or sold (the sold listings Vestiaire Collective still shows)',
		routing: { request: { body: { status: '={{ $value }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'vestiaireSellerListingsOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['sellerListings']),
		options: listingOptions('vestiaireSellerListings', ['seller_id'], false),
	},

	// -- Get Brands --
	{
		displayName: 'Additional Options',
		name: 'vestiaireBrandsOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['brands']),
		options: [
			...market('vestiaireBrands'),
			{
				displayName: 'Name Contains',
				name: 'vestiaireBrandsQuery',
				type: 'string',
				default: '',
				placeholder: 'chanel',
				description: 'Keep designers whose name contains this text (any case)',
				routing: { request: { body: { query: TEXT } } },
			},
		],
	},

	// -- Get Brand Listings --
	{
		displayName: 'Brand ID',
		name: 'vestiaireBrandId',
		type: 'string',
		required: true,
		default: '',
		placeholder: '50',
		displayOptions: show(['brand']),
		description: 'One designer ID (Get Brands brands[].ID, e.g. 50 Chanel)',
		routing: { request: { body: { brand_id: '={{ String($value).trim() }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'vestiaireBrandOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['brand']),
		options: listingOptions('vestiaireBrand', ['brand_id']),
	},

	// -- Get Categories --
	{
		displayName: 'Additional Options',
		name: 'vestiaireCategoriesOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['categories']),
		options: [
			...market('vestiaireCategories'),
			{
				displayName: 'Universe',
				name: 'vestiaireCategoriesUniverse',
				type: 'options',
				default: 'women',
				options: [
					{ name: 'Kids', value: 'kids' },
					{ name: 'Men', value: 'men' },
					{ name: 'Women', value: 'women' },
				],
				description: 'Only one universe: women, men or kids',
				routing: { request: { body: { universe: '={{ $value }}' } } },
			},
		],
	},

	// -- Get Category Listings --
	{
		displayName: 'Category IDs',
		name: 'vestiaireCategoryCategoryId',
		type: 'string',
		default: '',
		placeholder: '59',
		displayOptions: show(['category']),
		description:
			'Category IDs (Get Categories category_id, e.g. 59 handbags), comma-separated. Give category IDs, top category or subcategory IDs (Additional Options), or a catalog path.',
		routing: { request: { body: { category_id: LIST } } },
	},
	{
		displayName: 'Catalog Path',
		name: 'vestiaireCategoryPath',
		type: 'string',
		default: '',
		placeholder: '/women-bags/chanel/',
		displayOptions: show(['category']),
		description:
			'A catalog page path or link (category and / or designer pages, e.g. /women-bags/chanel/, /men-shoes/), instead of IDs: 2 credits',
		routing: { request: { body: { path: TEXT } } },
	},
	{
		displayName: 'Additional Options',
		name: 'vestiaireCategoryOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['category']),
		options: listingOptions('vestiaireCategory', ['category_id']),
	},

	// -- Get Search Suggestions --
	{
		displayName: 'Query',
		name: 'vestiaireSuggestionsQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'birk',
		displayOptions: show(['suggestions']),
		description: 'The start of a search, as typed',
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'vestiaireSuggestionsOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['suggestions']),
		options: [
			...market('vestiaireSuggestions'),
			{
				displayName: 'Universe',
				name: 'vestiaireSuggestionsUniverse',
				type: 'options',
				default: 'women',
				options: [
					{ name: 'Kids', value: 'kids' },
					{ name: 'Men', value: 'men' },
					{ name: 'Women', value: 'women' },
				],
				description: 'Women (default), men or kids',
				routing: { request: { body: { universe: '={{ $value }}' } } },
			},
		],
	},
];
