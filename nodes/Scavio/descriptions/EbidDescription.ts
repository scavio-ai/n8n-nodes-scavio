import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['ebid'], operation, ...extra },
});

// eBid (ebid.net, the online auction and fixed-price marketplace; 23 country sites and the eu hub, one shared listing
// pool), 10 operations, 1 credit each; credits_used is the truth. Every operation carries a 180s timeout. Search and
// Get Ended Listings need a query or a category; Get Listing needs an ID or a URL (not both); postcode and distance go
// together; Find Stores needs a query with By, Sort or Page. The backend checks these (refused inputs: 400, not charged).
// emptyBody: a base body {} so operations with only optional inputs still post JSON.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 180000, body: {} },
});

const BILL = 'Failed calls and refused inputs are not charged; a not-found is charged.';
const MARKET =
	"Values as shown by eBid. Prices in the seller's currency, with eBid's own converted estimate in the site currency where the seller lists in another one.";
const LISTING = `59 per page, with the site's own total. ${MARKET}`;

const TEXT = '={{ String($value).trim() || undefined }}';

const COUNTRIES = [
	{ name: 'Australia', value: 'au' },
	{ name: 'Austria', value: 'at' },
	{ name: 'Belgium', value: 'be' },
	{ name: 'Brazil', value: 'br' },
	{ name: 'Canada', value: 'ca' },
	{ name: 'Denmark', value: 'dk' },
	{ name: 'Europe (eBid Hub)', value: 'eu' },
	{ name: 'France', value: 'fr' },
	{ name: 'Germany', value: 'de' },
	{ name: 'Hong Kong', value: 'hk' },
	{ name: 'India', value: 'in' },
	{ name: 'Ireland', value: 'ie' },
	{ name: 'Italy', value: 'it' },
	{ name: 'Malaysia', value: 'my' },
	{ name: 'Netherlands', value: 'nl' },
	{ name: 'New Zealand', value: 'nz' },
	{ name: 'Norway', value: 'no' },
	{ name: 'Portugal', value: 'pt' },
	{ name: 'Singapore', value: 'sg' },
	{ name: 'South Africa', value: 'za' },
	{ name: 'Spain', value: 'es' },
	{ name: 'Sweden', value: 'se' },
	{ name: 'United Kingdom', value: 'uk' },
	{ name: 'United States', value: 'us' },
];

const SORTS = [
	{ name: 'Ending Latest', value: 'ending_latest' },
	{ name: 'Ending Soonest', value: 'ending_soonest' },
	{ name: 'New Condition First', value: 'new_first' },
	{ name: 'Newest Listed', value: 'newest' },
	{ name: 'Price: High to Low', value: 'price_desc' },
	{ name: 'Price: Low to High', value: 'price_asc' },
	{ name: 'Title: A to Z', value: 'title_asc' },
	{ name: 'Title: Z to A', value: 'title_desc' },
	{ name: 'Used Condition First', value: 'used_first' },
];

const COMPLETED_SORTS = [
	{ name: 'Closed Newest', value: 'closed_newest' },
	{ name: 'Closed Oldest', value: 'closed_oldest' },
	{ name: 'New Condition First', value: 'new_first' },
	{ name: 'Newest Start', value: 'newest_start' },
	{ name: 'Price: High to Low', value: 'price_desc' },
	{ name: 'Price: Low to High', value: 'price_asc' },
	{ name: 'Title: A to Z', value: 'title_asc' },
	{ name: 'Title: Z to A', value: 'title_desc' },
	{ name: 'Used Condition First', value: 'used_first' },
];

const country = (name: string): INodeProperties => ({
	displayName: 'Country',
	name,
	type: 'options',
	default: 'uk',
	options: COUNTRIES,
	description:
		"The eBid country site (default United Kingdom; Europe is eBid's hub). The site sets the language, the currency prices are estimated in and the listings offered to that market.",
	routing: { request: { body: { country: '={{ $value }}' } } },
});

const page = (name: string, description = 'Page (1-500), 59 listings per page'): INodeProperties => ({
	displayName: 'Page',
	name,
	type: 'number',
	default: 1,
	typeOptions: { minValue: 1, maxValue: 500 },
	description,
	routing: { request: { body: { page: '={{ $value }}' } } },
});

const sort = (name: string, options = SORTS, def = 'ending_soonest'): INodeProperties => ({
	displayName: 'Sort',
	name,
	type: 'options',
	default: def,
	options,
	description: `Sort order as eBid offers it (default ${def.replace('_', ' ')})`,
	routing: { request: { body: { sort: '={{ $value }}' } } },
});

// eBid's search filters, one set per operation (names are unique per collection).
const filters = (prefix: string): INodeProperties[] => [
	{
		displayName: 'Buy Now Only',
		name: `${prefix}BuyNowOnly`,
		type: 'boolean',
		default: false,
		description: 'Whether to keep only listings with a buy-now price',
		routing: { request: { body: { buy_now_only: '={{ $value || undefined }}' } } },
	},
	{
		displayName: 'Category ID',
		name: `${prefix}Category`,
		type: 'string',
		default: '',
		placeholder: '642',
		description:
			'An eBid category ID (categories[].category_id or Get Categories category_id, e.g. 642 Coins & Banknotes)',
		routing: { request: { body: { category: TEXT } } },
	},
	{
		displayName: 'Condition',
		name: `${prefix}Condition`,
		type: 'options',
		default: 'used',
		options: [
			{ name: 'New', value: 'new' },
			{ name: 'Parts', value: 'parts' },
			{ name: 'Refurbished', value: 'refurbished' },
			{ name: 'Unused', value: 'unused' },
			{ name: 'Used', value: 'used' },
		],
		description: 'The condition filter eBid offers',
		routing: { request: { body: { condition: '={{ $value }}' } } },
	},
	{
		displayName: 'Distance',
		name: `${prefix}Distance`,
		type: 'number',
		default: 25,
		description:
			'With Postcode: 5, 10, 25, 100, 200, 500 or 1000 (miles on the English sites, as eBid offers them)',
		routing: { request: { body: { distance: '={{ $value }}' } } },
	},
	{
		displayName: 'Item Located In',
		name: `${prefix}LocatedIn`,
		type: 'options',
		default: 'uk',
		options: COUNTRIES.filter((c) => c.value !== 'eu'),
		description: 'Only items located in this country',
		routing: { request: { body: { located_in: '={{ $value }}' } } },
	},
	{
		displayName: 'Max Price',
		name: `${prefix}MaxPrice`,
		type: 'number',
		default: 0,
		typeOptions: { minValue: 0 },
		description: "Highest price, in the site's currency",
		routing: { request: { body: { max_price: '={{ $value }}' } } },
	},
	{
		displayName: 'Min Price',
		name: `${prefix}MinPrice`,
		type: 'number',
		default: 0,
		typeOptions: { minValue: 0 },
		description: "Lowest price, in the site's currency",
		routing: { request: { body: { min_price: '={{ $value }}' } } },
	},
	{
		displayName: 'Min Seller Feedback',
		name: `${prefix}MinFeedback`,
		type: 'number',
		default: 0,
		typeOptions: { minValue: 0 },
		description: 'Only sellers with at least this feedback score',
		routing: { request: { body: { min_feedback: '={{ $value }}' } } },
	},
	{
		displayName: 'Postcode',
		name: `${prefix}Postcode`,
		type: 'string',
		default: '',
		placeholder: 'SW1A 1AA',
		description: 'With Distance: only items within that distance of this postcode or ZIP',
		routing: { request: { body: { postcode: TEXT } } },
	},
	{
		displayName: 'Search Descriptions',
		name: `${prefix}SearchDescriptions`,
		type: 'boolean',
		default: false,
		description: 'Whether to match the query in listing descriptions too',
		routing: { request: { body: { search_descriptions: '={{ $value || undefined }}' } } },
	},
];

const listingOptions = (prefix: string, sorts = SORTS, def = 'ending_soonest'): INodeProperties[] =>
	[
		...filters(prefix),
		country(`${prefix}Country`),
		page(`${prefix}Page`),
		sort(`${prefix}Sort`, sorts, def),
	].sort((a, b) => a.displayName.localeCompare(b.displayName));

const usernameField = (name: string, operations: string[]): INodeProperties => ({
	displayName: 'Username',
	name,
	type: 'string',
	required: true,
	default: '',
	placeholder: 'gusfirefly',
	displayOptions: show(operations),
	description: 'An eBid username (items[].seller.username), or an ebid.net member link',
	routing: { request: { body: { username: '={{ String($value).trim() }}' } } },
});

const options = (name: string, operations: string[], opts: INodeProperties[]): INodeProperties => ({
	displayName: 'Additional Options',
	name,
	type: 'collection',
	placeholder: 'Add Option',
	default: {},
	displayOptions: show(operations),
	options: opts,
});

export const ebidOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['ebid'] } },
		options: [
			{
				name: 'Find Stores',
				value: 'stores',
				action: 'Find ebid stores',
				description: `Stores whose name matches a query (20 per page, with sort), the stores of one username, or without a query the store directory with its categories and store counts. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/ebid/stores'),
			},
			{
				name: 'Get Categories',
				value: 'categories',
				action: 'Get ebid categories',
				description: `The category tree with live listing counts, or one category by path with its subcategories and the stores featured there. An unknown path is a charged 404. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/ebid/categories'),
			},
			{
				name: 'Get Ended Listings',
				value: 'completed',
				action: 'Get ebid ended listings',
				description: `Ended listings for a query or category, with the same filters as Search Listings. Ended is not sold: a listing that ended with 0 bids did not sell; open it with Get Listing for bids and the sale outcome. ${LISTING} ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/ebid/completed'),
			},
			{
				name: 'Get Home Page Listings',
				value: 'home',
				action: 'Get ebid home page listings',
				description: `The featured, closing soon and new listings and the featured stores on a site's home page; recently sold on the United Kingdom and United States sites only (the seller, never the buyer). ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/ebid/home'),
			},
			{
				name: 'Get Listing',
				value: 'listing',
				action: 'Get an ebid listing',
				description: `One listing by ID or link, live, ended or sold: prices, bids, bid history (time and amount only, no bidder names), shipping, seller, questions (never the asker) and the sale outcome as shown (never the buyer). ${MARKET} An unknown ID is a charged 404. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/ebid/listing'),
			},
			{
				name: 'Get Seller',
				value: 'seller',
				action: 'Get an ebid seller',
				description: `A member's public profile: feedback score and percentage, eBid's tier, member since, listings running, country (never the town or the profile text) and stores. An unknown username is a charged 404. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/ebid/seller'),
			},
			{
				name: 'Get Seller Feedback',
				value: 'sellerFeedback',
				action: 'Get ebid seller feedback',
				description: `A member's feedback, newest first, 50 per page: rating, role, comment, reply, date and item. The other party's username is never returned. An unknown username is a charged 404. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/ebid/seller-feedback'),
			},
			{
				name: 'Get Seller Listings',
				value: 'sellerListings',
				action: 'Get ebid seller listings',
				description: `A member's live listings offered to the site's market, with Search Listings' sorts. ${LISTING} No live listing (or an unknown username) is a charged 404. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/ebid/seller-listings'),
			},
			{
				name: 'Get Store',
				value: 'store',
				action: 'Get an ebid store',
				description: `One store by slug or link: owner, description, store categories and listings. ${LISTING} An unknown store is a charged 404. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/ebid/store'),
			},
			{
				name: 'Search Listings',
				value: 'search',
				action: 'Search ebid listings',
				description: `Search live listings by keywords or category, with eBid's filters (condition, price, buy now, item location, postcode distance, seller feedback, descriptions) and nine sorts, plus the category counts for the search. ${LISTING} ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/ebid/search'),
			},
		],
		default: 'search',
	},
];

export const ebidFields: INodeProperties[] = [
	// -- Search Listings --
	{
		displayName: 'Query',
		name: 'ebidSearchQuery',
		type: 'string',
		default: '',
		placeholder: 'lego',
		displayOptions: show(['search']),
		description: 'Keywords, as typed in the eBid search box. Required unless a category is set.',
		routing: { request: { body: { query: TEXT } } },
	},
	options('ebidSearchOptions', ['search'], listingOptions('ebidSearch')),

	// -- Get Ended Listings --
	{
		displayName: 'Query',
		name: 'ebidCompletedQuery',
		type: 'string',
		default: '',
		placeholder: 'lego',
		displayOptions: show(['completed']),
		description: 'Keywords. Required unless a category is set.',
		routing: { request: { body: { query: TEXT } } },
	},
	options(
		'ebidCompletedOptions',
		['completed'],
		listingOptions('ebidCompleted', COMPLETED_SORTS, 'closed_newest'),
	),

	// -- Get Listing --
	{
		displayName: 'Listing ID',
		name: 'ebidListingId',
		type: 'string',
		default: '',
		placeholder: '230666573',
		displayOptions: show(['listing']),
		description: 'An eBid listing ID (items[].listing_id). Give a listing ID or a URL, not both.',
		routing: { request: { body: { id: TEXT } } },
	},
	{
		displayName: 'URL',
		name: 'ebidListingUrl',
		type: 'string',
		default: '',
		displayOptions: show(['listing']),
		description: 'An ebid.net listing link (any country site), instead of the listing ID',
		routing: { request: { body: { url: TEXT } } },
	},
	options('ebidListingOptions', ['listing'], [country('ebidListingCountry')]),

	// -- Get Categories --
	options('ebidCategoriesOptions', ['categories'], [
		{
			displayName: 'Category Path',
			name: 'ebidCategoriesPath',
			type: 'string',
			default: '',
			placeholder: 'coins-banknotes',
			description:
				"A category path as the site's links give it (subcategories[].path, e.g. coins-banknotes/banknotes; paths follow the site's language). Without it: the top-level tree.",
			routing: { request: { body: { path: TEXT } } },
		},
		country('ebidCategoriesCountry'),
	]),

	// -- Get Seller --
	usernameField('ebidSellerUsername', ['seller']),
	options('ebidSellerOptions', ['seller'], [country('ebidSellerCountry')]),

	// -- Get Seller Feedback --
	usernameField('ebidSellerFeedbackUsername', ['sellerFeedback']),
	options('ebidSellerFeedbackOptions', ['sellerFeedback'], [
		country('ebidSellerFeedbackCountry'),
		page('ebidSellerFeedbackPage', 'Page (1-500), 50 feedback entries per page'),
	]),

	// -- Get Seller Listings --
	usernameField('ebidSellerListingsUsername', ['sellerListings']),
	options('ebidSellerListingsOptions', ['sellerListings'], [
		country('ebidSellerListingsCountry'),
		page('ebidSellerListingsPage'),
		sort('ebidSellerListingsSort'),
	]),

	// -- Get Store --
	{
		displayName: 'Store',
		name: 'ebidStore',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'CoinOtter',
		displayOptions: show(['store']),
		description:
			'An eBid store slug as in its link (stores[].slug, e.g. CoinOtter, Stevos-Coins), or an ebid.net store link',
		routing: { request: { body: { store: '={{ String($value).trim() }}' } } },
	},
	options('ebidStoreOptions', ['store'], [
		country('ebidStoreCountry'),
		page('ebidStorePage'),
	]),

	// -- Find Stores --
	{
		displayName: 'Query',
		name: 'ebidStoresQuery',
		type: 'string',
		default: '',
		placeholder: 'coins',
		displayOptions: show(['stores']),
		description:
			'Store name words (by title), or a username (by owner). Leave empty for the store directory.',
		routing: { request: { body: { query: TEXT } } },
	},
	options('ebidStoresOptions', ['stores'], [
		{
			displayName: 'By',
			name: 'ebidStoresBy',
			type: 'options',
			default: 'title',
			options: [
				{ name: 'Owner', value: 'owner' },
				{ name: 'Title', value: 'title' },
			],
			description: 'Title (default): stores whose name matches; owner: the stores of one username',
			routing: { request: { body: { by: '={{ $value }}' } } },
		},
		country('ebidStoresCountry'),
		page('ebidStoresPage', 'Page (1-500), 20 stores per page (by title only)'),
		{
			displayName: 'Sort',
			name: 'ebidStoresSort',
			type: 'options',
			default: 'title_asc',
			options: [
				{ name: 'Listings: High to Low', value: 'listings_desc' },
				{ name: 'Listings: Low to High', value: 'listings_asc' },
				{ name: 'Title: A to Z', value: 'title_asc' },
				{ name: 'Title: Z to A', value: 'title_desc' },
			],
			description: 'Store sort (by title only)',
			routing: { request: { body: { sort: '={{ $value }}' } } },
		},
	]),

	// -- Get Home Page Listings --
	options('ebidHomeOptions', ['home'], [country('ebidHomeCountry')]),
];
