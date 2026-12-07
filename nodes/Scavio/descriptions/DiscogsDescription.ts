import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['discogs'], operation, ...extra },
});

// Discogs (discogs.com, the music database and record marketplace; one global site, visitor prices in USD), 10
// operations, 1 credit each. credits_used is the truth. Every operation carries a 180s timeout (Search Database, Get
// Listing and Search Marketplace are slow on Discogs' side). The ID operations need an ID or a URL; the two searches
// need a query or at least one filter; Decade must be a decade's first year. The backend checks these (refused inputs:
// 400, not charged). emptyBody: a base body {} so operations with only optional inputs still post JSON.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 180000, body: {} },
});

const BILL = 'Failed calls and refused inputs are not charged; a not-found is charged.';
const PRIVACY =
	'Sellers come by their public Discogs username and ID with their rating; never avatars, locations, seller terms, or buyer, reviewer or contributor usernames.';
const OFFERS =
	"Each offer is priced in the seller's own currency, with the USD figure Discogs shows next to it, as shown by Discogs.";

const TEXT = '={{ String($value).trim() || undefined }}';

const MAX_PAGE = 2000;
const SEARCH_MAX_PAGE = 400;

const CONDITIONS = [
	{ name: 'Fair (F)', value: 'fair' },
	{ name: 'Good (G)', value: 'good' },
	{ name: 'Good Plus (G+)', value: 'good_plus' },
	{ name: 'Mint (M)', value: 'mint' },
	{ name: 'Near Mint (NM or M-)', value: 'near_mint' },
	{ name: 'Poor (P)', value: 'poor' },
	{ name: 'Very Good (VG)', value: 'very_good' },
	{ name: 'Very Good Plus (VG+)', value: 'very_good_plus' },
];

const OFFER_SORTS = [
	{ name: 'Condition: Best First', value: 'condition_best' },
	{ name: 'Condition: Worst First', value: 'condition_worst' },
	{ name: 'Listed: Newest First', value: 'listed_newest' },
	{ name: 'Listed: Oldest First', value: 'listed_oldest' },
	{ name: 'Price: High to Low', value: 'price_desc' },
	{ name: 'Price: Low to High', value: 'price_asc' },
	{ name: 'Seller: A to Z', value: 'seller_asc' },
	{ name: 'Seller: Z to A', value: 'seller_desc' },
];

const SELLER_SORTS = [
	{ name: 'Artist: A to Z', value: 'artist_asc' },
	{ name: 'Artist: Z to A', value: 'artist_desc' },
	{ name: 'Condition: Best First', value: 'condition_best' },
	{ name: 'Condition: Worst First', value: 'condition_worst' },
	{ name: 'Label: A to Z', value: 'label_asc' },
	{ name: 'Label: Z to A', value: 'label_desc' },
	{ name: 'Listed: Newest First', value: 'listed_newest' },
	{ name: 'Listed: Oldest First', value: 'listed_oldest' },
	{ name: 'Price: High to Low', value: 'price_desc' },
	{ name: 'Price: Low to High', value: 'price_asc' },
	{ name: 'Seller: A to Z', value: 'seller_asc' },
	{ name: 'Seller: Z to A', value: 'seller_desc' },
	{ name: 'Title: A to Z', value: 'title_asc' },
	{ name: 'Title: Z to A', value: 'title_desc' },
];

const CURRENCIES = [
	{ name: 'Australian Dollar (AUD)', value: 'AUD' },
	{ name: 'Brazilian Real (BRL)', value: 'BRL' },
	{ name: 'Canadian Dollar (CAD)', value: 'CAD' },
	{ name: 'Euro (EUR)', value: 'EUR' },
	{ name: 'Japanese Yen (JPY)', value: 'JPY' },
	{ name: 'Mexican Peso (MXN)', value: 'MXN' },
	{ name: 'New Zealand Dollar (NZD)', value: 'NZD' },
	{ name: 'Pound Sterling (GBP)', value: 'GBP' },
	{ name: 'South African Rand (ZAR)', value: 'ZAR' },
	{ name: 'Swedish Krona (SEK)', value: 'SEK' },
	{ name: 'Swiss Franc (CHF)', value: 'CHF' },
	{ name: 'US Dollar (USD)', value: 'USD' },
];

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

const textOption = (
	displayName: string,
	name: string,
	key: string,
	description: string,
	placeholder = '',
): INodeProperties => ({
	displayName,
	name,
	type: 'string',
	default: '',
	placeholder,
	description,
	routing: { request: { body: { [key]: TEXT } } },
});

const page = (name: string, max: number, description: string): INodeProperties => ({
	displayName: 'Page',
	name,
	type: 'number',
	default: 1,
	typeOptions: { minValue: 1, maxValue: max },
	description,
	routing: { request: { body: { page: '={{ $value }}' } } },
});

const perPage = (name: string): INodeProperties => ({
	displayName: 'Per Page',
	name,
	type: 'options',
	default: 25,
	options: [
		{ name: '25', value: 25 },
		{ name: '50', value: 50 },
		{ name: '100', value: 100 },
		{ name: '250', value: 250 },
	],
	description: 'Rows per page (default 25)',
	routing: { request: { body: { per_page: '={{ $value }}' } } },
});

const condition = (name: string): INodeProperties => ({
	displayName: 'Media Condition',
	name,
	type: 'options',
	default: 'near_mint',
	options: CONDITIONS,
	description: 'Only offers with this media grade',
	routing: { request: { body: { condition: '={{ $value }}' } } },
});

// One Discogs ID field plus its URL alternative (release, master, artist, label, listing).
const idFields = (
	operation: string,
	prefix: string,
	key: string,
	kind: string,
	example: string,
	path: string,
): INodeProperties[] => [
	{
		displayName: `${kind} ID`,
		name: `${prefix}Id`,
		type: 'string',
		default: '',
		placeholder: example,
		displayOptions: show([operation]),
		description: `A Discogs ${kind.toLowerCase()} ID, or its discogs.com link. Give an ID or a URL.`,
		routing: { request: { body: { [key]: TEXT } } },
	},
	{
		displayName: 'URL',
		name: `${prefix}Url`,
		type: 'string',
		default: '',
		displayOptions: show([operation]),
		description: `A discogs.com ${path} link, instead of the ID`,
		routing: { request: { body: { url: TEXT } } },
	},
];

const usernameField = (name: string, operation: string): INodeProperties => ({
	displayName: 'Username',
	name,
	type: 'string',
	required: true,
	default: '',
	placeholder: 'recordsale-de',
	displayOptions: show([operation]),
	description:
		"A Discogs seller username (seller.username of an offer), or the seller's discogs.com link",
	routing: { request: { body: { username: '={{ String($value).trim() }}' } } },
});

export const discogsOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['discogs'] } },
		options: [
			{
				name: 'Get Artist',
				value: 'artist',
				action: 'Get a discogs artist',
				description: `One artist by ID or link: profile, real name, aliases, groups, members, discography stats and the first 25 main releases only, oldest first, with the discography total. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/discogs/artist'),
			},
			{
				name: 'Get Label',
				value: 'label',
				action: 'Get a discogs label',
				description: `One label by ID or link: profile, the business contacts Discogs lists, parent and sub-labels and the first 25 releases only by catalogue number, with the releases total. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/discogs/label'),
			},
			{
				name: 'Get Listing',
				value: 'listing',
				action: 'Get a discogs listing',
				description: `One marketplace listing by ID or link: price in the seller's currency, shipping, media and sleeve condition, comments, the release and the seller's rating and recent feedback. ${PRIVACY} A sold or removed listing is a charged 404. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/discogs/listing'),
			},
			{
				name: 'Get Master Release',
				value: 'master',
				action: 'Get a discogs master release',
				description: `One master release (all versions of a recording) by ID or link: tracklist, have / want, rating, the lowest price and for-sale count as shown by Discogs, and the first 40 versions only, oldest first, with the versions total. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/discogs/master'),
			},
			{
				name: 'Get Release',
				value: 'release',
				action: 'Get a discogs release',
				description: `One release by ID or link: tracklist, formats, labels and catalogue numbers, identifiers, credits, have / want, rating, and the Statistics box (last sold, lowest, median and highest sold, lowest for sale, for-sale count) as shown by Discogs. The full sales history needs a Discogs login and is not returned. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/discogs/release'),
			},
			{
				name: 'Get Release Listings',
				value: 'releaseListings',
				action: 'Get discogs release listings',
				description: `The marketplace offers for one release, as its For Sale page lists them: price, media and sleeve condition, ships from and the seller, with sorts and ships from, condition and currency filters, 25 to 250 per page. ${OFFERS} ${PRIVACY} ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/discogs/release-listings'),
			},
			{
				name: 'Get Seller',
				value: 'seller',
				action: 'Get a discogs seller',
				description: `A seller's storefront by username: rating, payment methods, ships from, the business seller block (business name and registration ID) when Discogs shows it, and the listings with sorts and format, genre and style filters. ${OFFERS} No avatar, location or seller terms. An unknown seller is a charged 404. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/discogs/seller'),
			},
			{
				name: 'Get Seller Feedback',
				value: 'sellerFeedback',
				action: 'Get discogs seller feedback',
				description: `A seller's feedback by username, 50 per page: counts, 3, 6 and 12 month figures, and rows with rating, comment, order and feedback dates. Filter by rating; there is no period filter. Buyer usernames are never returned. An unknown seller is a charged 404. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/discogs/seller-feedback'),
			},
			{
				name: 'Search Database',
				value: 'search',
				action: 'Search the discogs database',
				description: `Search releases, masters, artists and labels by keywords and Discogs' format, genre, style, country, year and decade filters, 25 per page with facets. Search rows carry no prices. Send a query or at least one filter. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/discogs/search'),
			},
			{
				name: 'Search Marketplace',
				value: 'marketplaceSearch',
				action: 'Search the discogs marketplace',
				description: `Items for sale from every seller by keywords, format, condition, ships from and style: the first 25 listings only, with the total, facets and price buckets. Later pages are not available; use Get Release Listings for every offer on one release. Send a query or at least one filter. ${OFFERS} ${PRIVACY} ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/discogs/marketplace-search'),
			},
		],
		default: 'search',
	},
];

export const discogsFields: INodeProperties[] = [
	// -- Search Database --
	{
		displayName: 'Query',
		name: 'discogsSearchQuery',
		type: 'string',
		default: '',
		placeholder: 'nirvana nevermind',
		displayOptions: show(['search']),
		description:
			'Keywords as typed in the Discogs search box (artist, title, label, catalogue number, barcode). Send a query or at least one filter.',
		routing: { request: { body: { query: TEXT } } },
	},
	options(
		'discogsSearchOptions',
		['search'],
		[
			textOption(
				'Country',
				'discogsSearchCountry',
				'country',
				'A release country as Discogs lists it (e.g. UK, US, Germany)',
				'UK',
			),
			{
				displayName: 'Decade',
				name: 'discogsSearchDecade',
				type: 'number',
				default: 1990,
				typeOptions: { minValue: 1890, maxValue: 2030 },
				description: "A decade's first year (e.g. 1990)",
				routing: { request: { body: { decade: '={{ $value }}' } } },
			},
			textOption(
				'Format',
				'discogsSearchFormat',
				'format',
				'A format as Discogs lists it in facets (e.g. Vinyl, CD, Cassette)',
				'Vinyl',
			),
			textOption(
				'Genre',
				'discogsSearchGenre',
				'genre',
				'A genre as Discogs lists it (e.g. Rock, Electronic, Jazz)',
				'Rock',
			),
			page(
				'discogsSearchPage',
				SEARCH_MAX_PAGE,
				`Page (1-${SEARCH_MAX_PAGE}), 25 results per page`,
			),
			{
				displayName: 'Sort',
				name: 'discogsSearchSort',
				type: 'options',
				default: 'relevance',
				options: [
					{ name: 'Most Collected', value: 'have_desc' },
					{ name: 'Most Wanted', value: 'want_desc' },
					{ name: 'Relevance', value: 'relevance' },
					{ name: 'Title: A to Z', value: 'title_asc' },
					{ name: 'Title: Z to A', value: 'title_desc' },
					{ name: 'Year: New to Old', value: 'year_desc' },
					{ name: 'Year: Old to New', value: 'year_asc' },
				],
				description: 'Search sort (default relevance)',
				routing: { request: { body: { sort: '={{ $value }}' } } },
			},
			textOption(
				'Style',
				'discogsSearchStyle',
				'style',
				'A style as Discogs lists it (e.g. House, Grunge)',
				'Grunge',
			),
			{
				displayName: 'Type',
				name: 'discogsSearchType',
				type: 'options',
				default: 'all',
				options: [
					{ name: 'All', value: 'all' },
					{ name: 'Artist', value: 'artist' },
					{ name: 'Label', value: 'label' },
					{ name: 'Master Release', value: 'master' },
					{ name: 'Release', value: 'release' },
				],
				description: 'What to search (default all)',
				routing: { request: { body: { type: '={{ $value }}' } } },
			},
			{
				displayName: 'Year',
				name: 'discogsSearchYear',
				type: 'number',
				default: 1991,
				typeOptions: { minValue: 1860, maxValue: 2100 },
				description: 'A release year',
				routing: { request: { body: { year: '={{ $value }}' } } },
			},
		],
	),

	// -- Get Release --
	...idFields('release', 'discogsRelease', 'release_id', 'Release', '249504', 'release'),

	// -- Get Master Release --
	...idFields('master', 'discogsMaster', 'master_id', 'Master Release', '13814', 'master'),

	// -- Get Release Listings --
	...idFields(
		'releaseListings',
		'discogsReleaseListings',
		'release_id',
		'Release',
		'249504',
		'release',
	),
	options(
		'discogsReleaseListingsOptions',
		['releaseListings'],
		[
			{
				displayName: 'Currency',
				name: 'discogsReleaseListingsCurrency',
				type: 'options',
				default: 'USD',
				options: CURRENCIES,
				description: 'Only offers priced in this seller currency',
				routing: { request: { body: { currency: '={{ $value }}' } } },
			},
			condition('discogsReleaseListingsCondition'),
			page('discogsReleaseListingsPage', MAX_PAGE, `Page (1-${MAX_PAGE})`),
			perPage('discogsReleaseListingsPerPage'),
			textOption(
				'Ships From',
				'discogsReleaseListingsShipsFrom',
				'ships_from',
				'A seller country as Discogs writes it (e.g. United Kingdom, Germany, United States)',
				'United Kingdom',
			),
			{
				displayName: 'Sort',
				name: 'discogsReleaseListingsSort',
				type: 'options',
				default: 'price_asc',
				options: OFFER_SORTS,
				description: "Offer sort. Without it: Discogs' default order.",
				routing: { request: { body: { sort: '={{ $value }}' } } },
			},
		],
	),

	// -- Get Listing --
	...idFields(
		'listing',
		'discogsListing',
		'listing_id',
		'Listing',
		'3528577817',
		'marketplace listing (/sell/item/ID)',
	),

	// -- Search Marketplace --
	{
		displayName: 'Query',
		name: 'discogsMarketplaceSearchQuery',
		type: 'string',
		default: '',
		placeholder: 'miles davis kind of blue',
		displayOptions: show(['marketplaceSearch']),
		description:
			'Keywords (artist, title, label, catalogue number). Send a query or at least one filter.',
		routing: { request: { body: { query: TEXT } } },
	},
	options(
		'discogsMarketplaceSearchOptions',
		['marketplaceSearch'],
		[
			condition('discogsMarketplaceSearchCondition'),
			textOption(
				'Format',
				'discogsMarketplaceSearchFormat',
				'format',
				'A format as Discogs lists it (e.g. Vinyl, CD, Cassette)',
				'Vinyl',
			),
			textOption(
				'Ships From',
				'discogsMarketplaceSearchShipsFrom',
				'ships_from',
				'A seller country as Discogs writes it (e.g. United States)',
				'United States',
			),
			{
				displayName: 'Sort',
				name: 'discogsMarketplaceSearchSort',
				type: 'options',
				default: 'listed_newest',
				options: [
					{ name: 'Listed: Newest First', value: 'listed_newest' },
					{ name: 'Listed: Oldest First', value: 'listed_oldest' },
					{ name: 'Price: High to Low', value: 'price_desc' },
					{ name: 'Price: Low to High', value: 'price_asc' },
				],
				description: 'Marketplace sort (default newest listings first)',
				routing: { request: { body: { sort: '={{ $value }}' } } },
			},
			textOption(
				'Style',
				'discogsMarketplaceSearchStyle',
				'style',
				'A style as Discogs lists it (e.g. Techno)',
				'Techno',
			),
		],
	),

	// -- Get Artist --
	...idFields('artist', 'discogsArtist', 'artist_id', 'Artist', '125246', 'artist'),

	// -- Get Label --
	...idFields('label', 'discogsLabel', 'label_id', 'Label', '281', 'label'),

	// -- Get Seller --
	usernameField('discogsSellerUsername', 'seller'),
	options(
		'discogsSellerOptions',
		['seller'],
		[
			textOption(
				'Format',
				'discogsSellerFormat',
				'format',
				"A format from the storefront's facets (e.g. Vinyl, CD)",
				'Vinyl',
			),
			textOption(
				'Genre',
				'discogsSellerGenre',
				'genre',
				"A genre from the storefront's facets (e.g. Electronic)",
				'Electronic',
			),
			page('discogsSellerPage', MAX_PAGE, `Page (1-${MAX_PAGE})`),
			perPage('discogsSellerPerPage'),
			{
				displayName: 'Sort',
				name: 'discogsSellerSort',
				type: 'options',
				default: 'listed_newest',
				options: SELLER_SORTS,
				description: 'Storefront sort',
				routing: { request: { body: { sort: '={{ $value }}' } } },
			},
			textOption(
				'Style',
				'discogsSellerStyle',
				'style',
				"A style from the storefront's facets (e.g. House)",
				'House',
			),
		],
	),

	// -- Get Seller Feedback --
	usernameField('discogsSellerFeedbackUsername', 'sellerFeedback'),
	options(
		'discogsSellerFeedbackOptions',
		['sellerFeedback'],
		[
			page('discogsSellerFeedbackPage', MAX_PAGE, `Page (1-${MAX_PAGE}), 50 rows per page`),
			{
				displayName: 'Rating',
				name: 'discogsSellerFeedbackRating',
				type: 'options',
				default: 'positive',
				options: [
					{ name: 'Negative', value: 'negative' },
					{ name: 'Neutral', value: 'neutral' },
					{ name: 'Positive', value: 'positive' },
				],
				description: 'Only feedback with this rating. Without it: all feedback.',
				routing: { request: { body: { rating: '={{ $value }}' } } },
			},
		],
	),
];
