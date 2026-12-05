import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['bonanza'], operation, ...extra },
});

// Bonanza (bonanza.com, the US fixed-price marketplace; prices in USD, no auctions), 10 operations, 1 credit each;
// Get Listing with Include Description and Get Booth with Include Profile read a second page and cost 2. credits_used
// is the truth. Every operation carries a 180s timeout. Get Listing needs a listing ID or a URL (not both); with a
// price, free shipping or traits filter only page 1 exists. The backend checks these (refused inputs: 400, not
// charged). emptyBody: a base body {} so operations with only optional inputs still post JSON.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 180000, body: {} },
});

const BILL = 'Failed calls and refused inputs are not charged; a not-found is charged.';
const PRICES =
	"Prices in USD as shown by Bonanza; another currency is Bonanza's own conversion at the rate it states.";
const LISTING = `60 per page plus Featured rows, with Bonanza's own total. With a price, free shipping or traits filter Bonanza serves only page 1 (first_page_only). ${PRICES}`;

const TEXT = '={{ String($value).trim() || undefined }}';
// A comma-separated text field sent as a list.
const LIST =
	'={{ String($value).trim() ? String($value).split(",").map((v) => v.trim()).filter((v) => v) : undefined }}';

const MAX_PAGE = 167;

const SORTS = [
	{ name: 'Newest', value: 'newest' },
	{ name: 'Price: High to Low', value: 'price_desc' },
	{ name: 'Price: Low to High', value: 'price_asc' },
	{ name: 'Relevance', value: 'relevance' },
	{ name: 'Seller Rating', value: 'seller_rating' },
];

const CURRENCIES = [
	{ name: 'Australian Dollar (AUD)', value: 'AUD' },
	{ name: 'Brazilian Real (BRL)', value: 'BRL' },
	{ name: 'Canadian Dollar (CAD)', value: 'CAD' },
	{ name: 'Euro (EUR)', value: 'EUR' },
	{ name: 'Indian Rupee (INR)', value: 'INR' },
	{ name: 'Mexican Peso (MXN)', value: 'MXN' },
	{ name: 'Pound Sterling (GBP)', value: 'GBP' },
	{ name: 'US Dollar (USD)', value: 'USD' },
];

const sorted = (opts: INodeProperties[]): INodeProperties[] =>
	[...opts].sort((a, b) => a.displayName.localeCompare(b.displayName));

const currency = (name: string): INodeProperties => ({
	displayName: 'Currency',
	name,
	type: 'options',
	default: 'USD',
	options: CURRENCIES,
	description:
		"Display currency (default US dollar). Bonanza lists in USD; another currency is Bonanza's own conversion at the rate it states, returned as converted_price.",
	routing: { request: { body: { currency: '={{ $value }}' } } },
});

const categoryId = (
	name: string,
	description = 'A category ID from Get Categories (e.g. 1249 Video Games & Consoles)',
): INodeProperties => ({
	displayName: 'Category ID',
	name,
	type: 'string',
	default: '',
	placeholder: '1249',
	description,
	routing: { request: { body: { category_id: TEXT } } },
});

const page = (
	name: string,
	max = MAX_PAGE,
	description = `Page (1-${MAX_PAGE}), 60 listings per page`,
): INodeProperties => ({
	displayName: 'Page',
	name,
	type: 'number',
	default: 1,
	typeOptions: { minValue: 1, maxValue: max },
	description,
	routing: { request: { body: { page: '={{ $value }}' } } },
});

const sort = (name: string): INodeProperties => ({
	displayName: 'Sort',
	name,
	type: 'options',
	default: 'relevance',
	options: SORTS,
	description: "Bonanza's search sort (default relevance)",
	routing: { request: { body: { sort: '={{ $value }}' } } },
});

// Search, Get Sold Listings and Get Deals share Bonanza's search filters (names are unique per collection).
const listingOptions = (prefix: string): INodeProperties[] =>
	sorted([
		categoryId(`${prefix}CategoryId`),
		currency(`${prefix}Currency`),
		{
			displayName: 'Free Shipping Only',
			name: `${prefix}FreeShipping`,
			type: 'boolean',
			default: false,
			description:
				'Whether to keep only listings with free shipping (Bonanza then serves page 1 only)',
			routing: { request: { body: { free_shipping: '={{ $value || undefined }}' } } },
		},
		{
			displayName: 'Max Price',
			name: `${prefix}MaxPrice`,
			type: 'number',
			default: 0,
			typeOptions: { minValue: 0 },
			description: 'Highest price, USD (Bonanza then serves page 1 only)',
			routing: { request: { body: { max_price: '={{ $value }}' } } },
		},
		{
			displayName: 'Min Price',
			name: `${prefix}MinPrice`,
			type: 'number',
			default: 0,
			typeOptions: { minValue: 0 },
			description: 'Lowest price, USD (Bonanza then serves page 1 only)',
			routing: { request: { body: { min_price: '={{ $value }}' } } },
		},
		page(
			`${prefix}Page`,
			MAX_PAGE,
			`Page (1-${MAX_PAGE}), 60 listings per page; with a price, free shipping or traits filter only page 1 exists`,
		),
		sort(`${prefix}Sort`),
		{
			displayName: 'Traits',
			name: `${prefix}Traits`,
			type: 'string',
			default: '',
			placeholder: '96625:104750044',
			description:
				'Item-specific filters from Get Filters traits, as trait_id:value_id, comma-separated, up to 10 (Bonanza then serves page 1 only)',
			routing: { request: { body: { traits: LIST } } },
		},
	]);

const options = (name: string, operations: string[], opts: INodeProperties[]): INodeProperties => ({
	displayName: 'Additional Options',
	name,
	type: 'collection',
	placeholder: 'Add Option',
	default: {},
	displayOptions: show(operations),
	options: opts,
});

const queryField = (name: string, operation: string, description: string): INodeProperties => ({
	displayName: 'Query',
	name,
	type: 'string',
	default: '',
	placeholder: 'nintendo switch',
	displayOptions: show([operation]),
	description,
	routing: { request: { body: { query: TEXT } } },
});

export const bonanzaOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['bonanza'] } },
		options: [
			{
				name: 'Get Booth',
				value: 'booth',
				action: 'Get a bonanza booth',
				description: `A seller's booth (store) and its listings, 24 per page, searchable inside, with the booth's rating, feedback figure (it includes ratings imported from other marketplaces), membership and categories; Include Profile adds joined, last active, badges and the about text. Never avatars or contact links. An unknown booth is a charged 404. ${BILL} Costs 1 credit, 2 with Include Profile.`,
				routing: request('/api/v1/bonanza/booth'),
			},
			{
				name: 'Get Categories',
				value: 'categories',
				action: 'Get bonanza categories',
				description: `Bonanza's category list with subcategories; the IDs are the Category ID input of the other operations. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/bonanza/categories'),
			},
			{
				name: 'Get Category Listings',
				value: 'category',
				action: 'Get bonanza category listings',
				description: `Listings in one category, with sort and paging. Some categories serve only page 1; a later page then comes back empty with a note. ${LISTING} ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/bonanza/category'),
			},
			{
				name: 'Get Deals',
				value: 'deals',
				action: 'Get bonanza deals',
				description: `Without a query or category: Bonanza's coupons page (coupon categories, the coupons Bonanza features with their booth and sample listings). With a query or category: listings that carry a seller coupon, with the same filters as Search Listings. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/bonanza/deals'),
			},
			{
				name: 'Get Filters',
				value: 'filters',
				action: 'Get bonanza filters',
				description: `The categories, item specifics (traits with their values) and price ranges Bonanza shows for a keyword and / or category, with listing counts. Trait and value IDs are the Traits filter of the listing operations. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/bonanza/filters'),
			},
			{
				name: 'Get Listing',
				value: 'listing',
				action: 'Get a bonanza listing',
				description: `One listing by item number or link, available or sold: price (a sold listing's "Sold for"), variations, condition, item specifics, shipping, policies, the price the seller states on eBay (as Bonanza shows it, not checked) and the seller's booth, rating and badges. Include Description adds the seller's description as plain text. ${PRICES} ${BILL} Costs 1 credit, 2 with Include Description.`,
				routing: request('/api/v1/bonanza/listing'),
			},
			{
				name: 'Get Search Suggestions',
				value: 'suggestions',
				action: 'Get bonanza search suggestions',
				description: `What Bonanza's search box suggests for a partial term: search suggestions and suggested listings. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/bonanza/suggestions'),
			},
			{
				name: 'Get Seller Feedback',
				value: 'sellerFeedback',
				action: 'Get bonanza seller feedback',
				description: `A user's feedback as Bonanza shows it: star counts, totals on Bonanza and imported from other marketplaces, and dated rows with the item and the seller's response, about 20 per page. Buyer and reviewer names are never returned. An unknown user is a charged 404. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/bonanza/seller-feedback'),
			},
			{
				name: 'Get Sold Listings',
				value: 'sold',
				action: 'Get bonanza sold listings',
				description: `Listings Bonanza marks as sold within the last year, with the price shown on the sold listing. Bonanza shows no sale date, so none is returned. Same filters as Search Listings. ${LISTING} ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/bonanza/sold'),
			},
			{
				name: 'Search Listings',
				value: 'search',
				action: 'Search bonanza listings',
				description: `Search listings by keywords and / or category, with Bonanza's five sorts and its price, free shipping and item-specific filters. ${LISTING} ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/bonanza/search'),
			},
		],
		default: 'search',
	},
];

export const bonanzaFields: INodeProperties[] = [
	// -- Search Listings --
	queryField(
		'bonanzaSearchQuery',
		'search',
		'Search keywords. Send a query, a category ID or both.',
	),
	options('bonanzaSearchOptions', ['search'], listingOptions('bonanzaSearch')),

	// -- Get Sold Listings --
	queryField('bonanzaSoldQuery', 'sold', 'Search keywords. Send a query, a category ID or both.'),
	options('bonanzaSoldOptions', ['sold'], listingOptions('bonanzaSold')),

	// -- Get Filters --
	queryField(
		'bonanzaFiltersQuery',
		'filters',
		'Search keywords. Send a query, a category ID or both.',
	),
	options('bonanzaFiltersOptions', ['filters'], [categoryId('bonanzaFiltersCategoryId')]),

	// -- Get Listing --
	{
		displayName: 'Listing ID',
		name: 'bonanzaListingId',
		type: 'string',
		default: '',
		placeholder: '776539556',
		displayOptions: show(['listing']),
		description:
			'A Bonanza item number (items[].listing_id). Give a listing ID or a URL, not both.',
		routing: { request: { body: { listing_id: TEXT } } },
	},
	{
		displayName: 'URL',
		name: 'bonanzaListingUrl',
		type: 'string',
		default: '',
		displayOptions: show(['listing']),
		description: 'A bonanza.com listing link, instead of the listing ID',
		routing: { request: { body: { url: TEXT } } },
	},
	options(
		'bonanzaListingOptions',
		['listing'],
		[
			currency('bonanzaListingCurrency'),
			{
				displayName: 'Include Description',
				name: 'bonanzaListingIncludeDescription',
				type: 'boolean',
				default: false,
				description:
					"Whether to also read the seller's description as plain text (one more page: 2 credits)",
				routing: { request: { body: { include_description: '={{ $value || undefined }}' } } },
			},
		],
	),

	// -- Get Category Listings --
	{
		displayName: 'Category ID',
		name: 'bonanzaCategoryId',
		type: 'string',
		required: true,
		default: '',
		placeholder: '1249',
		displayOptions: show(['category']),
		description: 'A category ID from Get Categories',
		routing: { request: { body: { category_id: '={{ String($value).trim() }}' } } },
	},
	options(
		'bonanzaCategoryOptions',
		['category'],
		[currency('bonanzaCategoryCurrency'), page('bonanzaCategoryPage'), sort('bonanzaCategorySort')],
	),

	// -- Get Booth --
	{
		displayName: 'Booth',
		name: 'bonanzaBooth',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'RetroGamersUS',
		displayOptions: show(['booth']),
		description:
			'A booth name as in bonanza.com/booths/BOOTH (seller.booth of a listing), or that link',
		routing: { request: { body: { booth: '={{ String($value).trim() }}' } } },
	},
	options(
		'bonanzaBoothOptions',
		['booth'],
		sorted([
			categoryId(
				'bonanzaBoothCategoryId',
				"Only this category inside the booth (categories[].id of the booth's answer)",
			),
			currency('bonanzaBoothCurrency'),
			{
				displayName: 'Include Profile',
				name: 'bonanzaBoothIncludeProfile',
				type: 'boolean',
				default: false,
				description:
					"Whether to also read the seller's profile: joined, last active, badges, about text (one more page: 2 credits)",
				routing: { request: { body: { include_profile: '={{ $value || undefined }}' } } },
			},
			page('bonanzaBoothPage', 500, 'Page (1-500), 24 listings per page'),
			{
				displayName: 'Query',
				name: 'bonanzaBoothQuery',
				type: 'string',
				default: '',
				placeholder: 'zelda',
				description: 'Search inside the booth',
				routing: { request: { body: { query: TEXT } } },
			},
			{
				displayName: 'Sort',
				name: 'bonanzaBoothSort',
				type: 'options',
				default: 'popularity',
				options: [
					{ name: 'Newest', value: 'newest' },
					{ name: 'Popularity', value: 'popularity' },
					{ name: 'Price: High to Low', value: 'price_desc' },
					{ name: 'Price: Low to High', value: 'price_asc' },
					{ name: 'SKU', value: 'sku' },
					{ name: 'Title', value: 'title' },
				],
				description: "The booth's own sort (default popularity)",
				routing: { request: { body: { sort: '={{ $value }}' } } },
			},
		]),
	),

	// -- Get Seller Feedback --
	{
		displayName: 'User ID',
		name: 'bonanzaSellerFeedbackUserId',
		type: 'string',
		required: true,
		default: '',
		placeholder: '32059770',
		displayOptions: show(['sellerFeedback']),
		description: 'A Bonanza user ID (seller.user_id of Get Listing, user_id of Get Booth)',
		routing: { request: { body: { user_id: '={{ String($value).trim() }}' } } },
	},
	options(
		'bonanzaSellerFeedbackOptions',
		['sellerFeedback'],
		[
			page('bonanzaSellerFeedbackPage', 1000, 'Page (1-1000), about 20 rows per page'),
			{
				displayName: 'Rating',
				name: 'bonanzaSellerFeedbackRating',
				type: 'number',
				default: 5,
				typeOptions: { minValue: 1, maxValue: 5 },
				description: 'Only rows with this many stars (1-5)',
				routing: { request: { body: { rating: '={{ $value }}' } } },
			},
			{
				displayName: 'Role',
				name: 'bonanzaSellerFeedbackRole',
				type: 'options',
				default: 'all',
				options: [
					{ name: 'All', value: 'all' },
					{ name: 'As Buyer (Received From Sellers)', value: 'as_buyer' },
					{ name: 'As Seller (Received From Buyers)', value: 'as_seller' },
				],
				description: 'Which feedback to read (default all)',
				routing: { request: { body: { role: '={{ $value }}' } } },
			},
		],
	),

	// -- Get Search Suggestions --
	{
		displayName: 'Term',
		name: 'bonanzaSuggestionsTerm',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'kitchenaid',
		displayOptions: show(['suggestions']),
		description: 'What the shopper has typed so far',
		routing: { request: { body: { term: '={{ String($value).trim() }}' } } },
	},

	// -- Get Deals --
	queryField(
		'bonanzaDealsQuery',
		'deals',
		"Search keywords. Leave empty (and no category ID) for Bonanza's coupons page.",
	),
	options('bonanzaDealsOptions', ['deals'], listingOptions('bonanzaDeals')),
];
