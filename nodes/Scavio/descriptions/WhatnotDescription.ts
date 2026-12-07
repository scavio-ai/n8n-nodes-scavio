import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['whatnot'], operation, ...extra },
});

// Whatnot (whatnot.com, the live-shopping marketplace: live auction shows and buy it now listings), 10 operations,
// 1 credit each; Search Listings and Get Listing in a market other than United States cost 2. credits_used is the
// truth. Every operation carries a 180s timeout (Get Show takes about 10 s). Get Listing and Get Show need an ID or a
// URL; the seller operations need a username or a URL. The backend checks these (refused inputs: 400, not charged).
// Every list is the first page only (Whatnot has no page parameter). emptyBody: a base body {} so operations with
// only optional inputs still post JSON.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 180000, body: {} },
});

const BILL = 'Failed calls and refused inputs are not charged; a not-found is charged.';
const FIRST =
	'First page only (Whatnot loads more by scrolling, with no page parameter); totals are Whatnot\'s own counts.';
const NO_BIDS =
	'Current bids, timers and winners are shown only to signed-in viewers in a live show, and sold prices are not shown to visitors, so they are not returned.';
const PRIVACY =
	'Sellers come by their public username; display name and bio only for accounts Whatnot marks as business sellers. Bidder, buyer, reviewer, viewer and chat names are never returned.';

const TEXT = '={{ String($value).trim() || undefined }}';
const LIST =
	'={{ String($value).includes(",") ? String($value).split(",").map((v) => v.trim()).filter((v) => v) : String($value).trim() || undefined }}';

const MARKETS = [
	{ name: 'Australia (AUD)', value: 'au' },
	{ name: 'Austria (EUR)', value: 'at' },
	{ name: 'Canada (CAD)', value: 'ca' },
	{ name: 'France (EUR)', value: 'fr' },
	{ name: 'Germany (EUR)', value: 'de' },
	{ name: 'Netherlands (EUR)', value: 'nl' },
	{ name: 'United Kingdom (GBP)', value: 'gb' },
	{ name: 'United States (USD)', value: 'us' },
];

const country = (name: string): INodeProperties => ({
	displayName: 'Country',
	name,
	type: 'options',
	default: 'us',
	options: MARKETS,
	description:
		'Visitor market (default United States). Whatnot sets the market from where the visitor is; prices stay in each listing\'s own currency as Whatnot shows them. Another market costs 2 credits.',
	routing: { request: { body: { country: '={{ $value }}' } } },
});

const sorted = (opts: INodeProperties[]): INodeProperties[] =>
	[...opts].sort((a, b) => a.displayName.localeCompare(b.displayName));

const options = (name: string, operations: string[], opts: INodeProperties[]): INodeProperties => ({
	displayName: 'Additional Options',
	name,
	type: 'collection',
	placeholder: 'Add Option',
	default: {},
	displayOptions: show(operations),
	options: sorted(opts),
});

const listOption = (
	displayName: string,
	name: string,
	key: string,
	description: string,
	placeholder: string,
): INodeProperties => ({
	displayName,
	name,
	type: 'string',
	default: '',
	placeholder,
	description,
	routing: { request: { body: { [key]: LIST } } },
});

// An ID field plus its URL alternative (listing, show).
const idFields = (
	operation: string,
	prefix: string,
	kind: string,
	example: string,
	description: string,
	path: string,
): INodeProperties[] => [
	{
		displayName: `${kind} ID`,
		name: `${prefix}Id`,
		type: 'string',
		default: '',
		placeholder: example,
		displayOptions: show([operation]),
		description: `${description}. Give an ID or a URL.`,
		routing: { request: { body: { id: TEXT } } },
	},
	{
		displayName: 'URL',
		name: `${prefix}Url`,
		type: 'string',
		default: '',
		displayOptions: show([operation]),
		description: `A whatnot.com/${path} link, instead of the ID`,
		routing: { request: { body: { url: TEXT } } },
	},
];

// A seller username field plus its URL alternative.
const userFields = (operation: string, prefix: string): INodeProperties[] => [
	{
		displayName: 'Username',
		name: `${prefix}Username`,
		type: 'string',
		default: '',
		placeholder: 'clovrcards',
		displayOptions: show([operation]),
		description: 'Seller username (seller.username). Give a username or a URL.',
		routing: { request: { body: { username: TEXT } } },
	},
	{
		displayName: 'URL',
		name: `${prefix}Url`,
		type: 'string',
		default: '',
		displayOptions: show([operation]),
		description: 'A whatnot.com/user/USERNAME link, instead of the username',
		routing: { request: { body: { url: TEXT } } },
	},
];

export const whatnotOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['whatnot'] } },
		options: [
			{
				name: 'Get Categories',
				value: 'categories',
				action: 'Get whatnot categories',
				description: `Whatnot's top-level categories as its browse page lists them, with subcategories, tag IDs, viewers and live and upcoming show counts. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/whatnot/categories'),
			},
			{
				name: 'Get Category Shows',
				value: 'categoryShows',
				action: 'Get whatnot category shows',
				description: `The shows of one category as its page lists them: live shows first; when fewer than a page are live, Whatnot fills the page with upcoming shows (each row carries its status), with live and upcoming totals. Read as a US visitor. ${FIRST} An unknown category is a charged 404. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/whatnot/category-shows'),
			},
			{
				name: 'Get Listing',
				value: 'listing',
				action: 'Get a whatnot listing',
				description: `One listing by ID or link: price in the listing's own currency as shown by Whatnot (starting price for an auction), format, condition, attributes, images, the show it is sold in and more from the seller. Shipping cost is not returned (Whatnot prices it for a buyer address). ${NO_BIDS} ${PRIVACY} An unknown listing is a charged 404. ${BILL} Costs 1 credit as a US visitor, 2 credits in another market.`,
				routing: request('/api/v1/whatnot/listing'),
			},
			{
				name: 'Get Seller',
				value: 'seller',
				action: 'Get a whatnot seller',
				description: `A seller profile by username or link: rating, review count, followers, sold count, average ship days, verified, Premier Shop, badges and whether the seller is live. Display name and bio only for accounts Whatnot marks as business sellers. A seller's show schedule is not returned. An unknown username is a charged 404. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/whatnot/seller'),
			},
			{
				name: 'Get Seller Reviews',
				value: 'sellerReviews',
				action: 'Get whatnot seller reviews',
				description: `The latest reviews of a seller: rating, shipping, packaging and accuracy ratings, text, the seller's response and date, with the reviews total. Reviewers are never returned. ${FIRST} An unknown username is a charged 404. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/whatnot/seller-reviews'),
			},
			{
				name: 'Get Seller Shop',
				value: 'sellerShop',
				action: 'Get a whatnot seller shop',
				description: `The listings in a seller's shop: the first 20 with prices as shown by Whatnot, Whatnot's exact total and facets. ${FIRST} An unknown username is a charged 404. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/whatnot/seller-shop'),
			},
			{
				name: 'Get Show',
				value: 'show',
				action: 'Get a whatnot show',
				description: `One show by ID or link, as its page shows it to a visitor: title, status, start time, viewers, categories, tags, the seller, the show's shop items with flash sale and giveaway counts, and the seller's own show notes. ${NO_BIDS} An unknown show is a charged 404. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/whatnot/show'),
			},
			{
				name: 'Search Listings',
				value: 'search',
				action: 'Search whatnot listings',
				description: `Buy it now and auction listings by keyword with Whatnot's sorts and format, price, condition, category, ship from and Premier Shop filters, 24 rows. Prices are in each listing's own currency as shown by Whatnot; in another market only Relevance puts that market's local sellers first. ${FIRST} Totals for very broad queries stop at Whatnot's 600,000 ceiling. ${NO_BIDS} ${BILL} Costs 1 credit as a US visitor, 2 credits in another market.`,
				routing: request('/api/v1/whatnot/search'),
			},
			{
				name: 'Search Sellers',
				value: 'sellerSearch',
				action: 'Search whatnot sellers',
				description: `Sellers whose username matches a query: followers, sold count, rating, review count, live now and badges. Only accounts with sales are returned (an account without sales is a buyer). ${FIRST} ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/whatnot/seller-search'),
			},
			{
				name: 'Search Shows',
				value: 'shows',
				action: 'Search whatnot shows',
				description: `Live and upcoming shows by keyword (titles, tags and categories), optionally by category tag ID, with viewer counts and Whatnot's live and upcoming totals. Read as a US visitor. ${FIRST} ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/whatnot/shows'),
			},
		],
		default: 'search',
	},
];

export const whatnotFields: INodeProperties[] = [
	// -- Search Listings --
	{
		displayName: 'Query',
		name: 'whatnotSearchQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'charizard',
		displayOptions: show(['search']),
		description: 'Search keywords, as typed in the Whatnot search box',
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
	options(
		'whatnotSearchOptions',
		['search'],
		[
			{
				displayName: 'Buying Format',
				name: 'whatnotSearchBuyingFormat',
				type: 'options',
				default: 'buy_it_now',
				options: [
					{ name: 'Auction', value: 'auction' },
					{ name: 'Buy It Now', value: 'buy_it_now' },
				],
				description: 'Buy it now, or auction (items sold by live auction in a show)',
				routing: { request: { body: { buying_format: '={{ $value }}' } } },
			},
			listOption(
				'Category',
				'whatnotSearchCategory',
				'category',
				'Category values from facets.categories[].value, comma-separated, up to 10',
				'pokemon_cards',
			),
			listOption(
				'Condition',
				'whatnotSearchCondition',
				'condition',
				'Conditions as Whatnot writes them (facets.attributes.Condition), comma-separated, up to 10',
				'New',
			),
			country('whatnotSearchCountry'),
			{
				displayName: 'Premier Shop Only',
				name: 'whatnotSearchPremierShop',
				type: 'boolean',
				default: false,
				description: "Whether to keep only Premier Shop sellers (Whatnot's own seller programme)",
				routing: { request: { body: { premier_shop: '={{ $value || undefined }}' } } },
			},
			{
				displayName: 'Price Max',
				name: 'whatnotSearchPriceMax',
				type: 'number',
				default: 0,
				typeOptions: { minValue: 0, maxValue: 10000000 },
				description: 'Highest price, compared with each listing\'s own amount in its own currency (no conversion)',
				routing: { request: { body: { price_max: '={{ $value }}' } } },
			},
			{
				displayName: 'Price Min',
				name: 'whatnotSearchPriceMin',
				type: 'number',
				default: 0,
				typeOptions: { minValue: 0, maxValue: 10000000 },
				description:
					'Lowest price, compared with each listing\'s own amount in its own currency (no conversion): 20 matches 20 USD, 20 GBP and 20 EUR alike',
				routing: { request: { body: { price_min: '={{ $value }}' } } },
			},
			listOption(
				'Ship From',
				'whatnotSearchShipFrom',
				'ship_from',
				'Two-letter countries the seller ships from (facets.ship_from[].value), comma-separated, up to 10',
				'US',
			),
			{
				displayName: 'Sort',
				name: 'whatnotSearchSort',
				type: 'options',
				default: 'relevance',
				options: [
					{ name: 'Newly Listed', value: 'newest' },
					{ name: 'Price: High to Low', value: 'price_desc' },
					{ name: 'Price: Low to High', value: 'price_asc' },
					{ name: 'Relevance', value: 'relevance' },
				],
				description: "Search sort (default relevance, Whatnot's Best Match)",
				routing: { request: { body: { sort: '={{ $value }}' } } },
			},
		],
	),

	// -- Get Listing --
	...idFields(
		'listing',
		'whatnotListing',
		'Listing',
		'TGlzdGluZ05vZGU6MjY5MjIwMDYwNg==',
		'Listing ID (items[].id) or its listing number',
		'listing/ID',
	),
	options('whatnotListingOptions', ['listing'], [country('whatnotListingCountry')]),

	// -- Search Shows --
	{
		displayName: 'Query',
		name: 'whatnotShowsQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'jordan',
		displayOptions: show(['shows']),
		description: 'Keywords matched against show titles, tags and categories',
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
	options(
		'whatnotShowsOptions',
		['shows'],
		[
			listOption(
				'Category Tag IDs',
				'whatnotShowsCategory',
				'category',
				'Category tag IDs (tag_id from Get Categories, e.g. 907 for Pokemon Cards), comma-separated, up to 10',
				'907',
			),
			{
				displayName: 'Sort',
				name: 'whatnotShowsSort',
				type: 'options',
				default: 'recommended',
				options: [
					{ name: 'Recommended', value: 'recommended' },
					{ name: 'Viewers: High to Low', value: 'viewers_desc' },
					{ name: 'Viewers: Low to High', value: 'viewers_asc' },
				],
				description: 'Show sort (default recommended)',
				routing: { request: { body: { sort: '={{ $value }}' } } },
			},
			{
				displayName: 'Status',
				name: 'whatnotShowsStatus',
				type: 'options',
				default: 'live',
				options: [
					{ name: 'Live', value: 'live' },
					{ name: 'Upcoming', value: 'upcoming' },
				],
				description: 'Live (on air now) or upcoming (scheduled). Without it: both.',
				routing: { request: { body: { status: '={{ $value }}' } } },
			},
		],
	),

	// -- Get Category Shows --
	{
		displayName: 'Category',
		name: 'whatnotCategoryShowsCategory',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'pokemon_cards',
		displayOptions: show(['categoryShows']),
		description:
			'A category name (name from Get Categories, e.g. pokemon_cards, sneakers_streetwear, sports_cards) or a whatnot.com/tag/NAME link',
		routing: { request: { body: { category: '={{ String($value).trim() }}' } } },
	},

	// -- Get Show --
	...idFields(
		'show',
		'whatnotShow',
		'Show',
		'21a2274f-7e60-4982-abb0-f808b6aa220f',
		'Show ID (shows[].id)',
		'live/ID',
	),

	// -- Get Seller --
	...userFields('seller', 'whatnotSeller'),

	// -- Get Seller Shop --
	...userFields('sellerShop', 'whatnotSellerShop'),

	// -- Get Seller Reviews --
	...userFields('sellerReviews', 'whatnotSellerReviews'),

	// -- Search Sellers --
	{
		displayName: 'Query',
		name: 'whatnotSellerSearchQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'sneakers',
		displayOptions: show(['sellerSearch']),
		description: 'Part of a seller username',
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
];
