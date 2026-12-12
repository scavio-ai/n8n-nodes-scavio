import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['wallapop'], operation, ...extra },
});

// Wallapop (the second-hand marketplace of Spain, Italy and Portugal; country es / it / pt, EUR, text in each site's
// language). 5 operations, 1 credit each. credits_used is the truth. Usually 1 to 8 s; allow 60 s (the backend's own
// text), so the request timeout is 60 s. Search Listings needs Query or Category ID; Subcategory ID needs Category ID;
// a City or a Latitude + Longitude (Search Around), Distance needs a place; a Next Page goes with Country only, so the
// Next Page mode sends nothing else. Get Item needs one of Slug, ID or URL. The backend checks these (refused inputs: 400,
// not charged). A removed listing or an unknown user ID is a charged 404.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 60000, body: {} },
});

const SITE = 'Wallapop, the second-hand marketplace of Spain, Italy and Portugal.';
const CHARGE = 'Failed calls and refused inputs are not charged; a not-found is charged.';
const MARKET =
	'Spain (default), Italy or Portugal: prices in EUR, titles, categories and labels in the language of that Wallapop site as Wallapop gives them.';
const PRICES = 'The price is the asking price as shown by Wallapop. Savings are never computed.';
const PRIVACY =
	"Privacy: a seller comes back as a Wallapop user ID with the site's own top-profile and professional flags only; a professional seller keeps the shop name Wallapop shows. A seller's name, picture, profile link, join date and location are never returned, nor the map point of a listing or seller. Phone numbers and email addresses written into titles, descriptions and reviews are replaced with [phone removed] / [email removed].";
const TIME = 'Usually 1 to 8 seconds; allow up to 60 seconds.';
const ROW =
	'ID, slug, URL, title, description, price, currency, category ID, categories (ID, name), images, reserved flag, shipping (shippable, seller ships), location (city, region, province, postal code, country code), promotion, refurbished and warranty flags, created and modified dates, and seller (user ID, top-profile flag)';

const TEXT = '={{ String($value).trim() || undefined }}';

const COUNTRIES = [
	{ name: 'Italy (it.wallapop.com)', value: 'it' },
	{ name: 'Portugal (pt.wallapop.com)', value: 'pt' },
	{ name: 'Spain (es.wallapop.com)', value: 'es' },
];

const countryField = (name: string, operation: string[]): INodeProperties => ({
	displayName: 'Country',
	name,
	type: 'options',
	default: 'es',
	options: COUNTRIES,
	displayOptions: show(operation),
	description: 'The Wallapop site to read',
	routing: { request: { body: { country: '={{ $value }}' } } },
});

export const wallapopOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['wallapop'] } },
		options: [
			{
				name: 'Get Categories',
				value: 'categories',
				action: 'Get wallapop categories',
				description: `Wallapop's own category tree for a market, in the language of its site: the site, country, language, currency, count and every category and subcategory (ID, name, category ID, subcategory ID, children) with the IDs to send to Search Listings, and notes. ${MARKET} ${TIME} ${SITE} ${CHARGE} Costs 1 credit.`,
				routing: request('/api/v1/wallapop/categories'),
			},
			{
				name: 'Get Item',
				value: 'item',
				action: 'Get a wallapop item',
				description: `One listing by slug, ID or link: title, description, type, price as shown (and the instalment price where Wallapop shows one, e.g. on cars, and a new-item price where the listing shows one), condition, brand, model, colour, size, every attribute Wallapop lists (key, name, value, code; year, km, engine and gearbox on cars), categories, images, the reserved, sold, expired and on-hold flags, views and favourites as shown, city and postal code, Wallapop's delivery options (carrier, method, cost) with the delivery days, whether it can be bought on Wallapop and takes offers, the seller (user ID, professional and top-profile flags, a professional's shop name) and notes. ${MARKET} ${PRICES} ${PRIVACY} A listing that was removed is a charged 404. ${TIME} ${SITE} ${CHARGE} Costs 1 credit.`,
				routing: request('/api/v1/wallapop/item'),
			},
			{
				name: 'Get Seller Items',
				value: 'seller_items',
				action: 'Get wallapop seller items',
				description: `The listings a seller has, by the seller's user ID: 40 a page in Wallapop's own order with a next page value for the following page (null on the last), each with ID, slug, URL, title, description, price, currency, category ID, condition, attributes, images, shipping and flags, and notes. The seller is given by user ID only. Phone numbers and email addresses written into listings are replaced with [phone removed] / [email removed]. ${MARKET} ${PRICES} An unknown user ID is a charged 404. ${TIME} ${SITE} ${CHARGE} Costs 1 credit.`,
				routing: request('/api/v1/wallapop/seller_items'),
			},
			{
				name: 'Get Seller Reviews',
				value: 'seller_reviews',
				action: 'Get wallapop seller reviews',
				description: `The reviews a seller has, by the seller's user ID, 40 a page, newest first: rating from 1 to 5, Wallapop's 0 to 100 score, the comment where one was written, the date and Wallapop's own relative wording, the kind of deal (buy or sell), whether it was shipped, and the item reviewed where Wallapop names it, with page, has more and notes. Reviewers are never returned (no name, picture, profile link or ID). Phone numbers and email addresses written into comments are replaced with [phone removed] / [email removed]. ${MARKET} An unknown user ID is a charged 404. ${TIME} ${SITE} ${CHARGE} Costs 1 credit.`,
				routing: request('/api/v1/wallapop/seller_reviews'),
			},
			{
				name: 'Search Listings',
				value: 'search',
				action: 'Search wallapop listings',
				description: `Listings for the words typed and a category, around a main city or a point: 40 a page in Wallapop's own order or by newest, closest, or price, with the distance, price, condition, shippable-only and date filters, and a next page value for the following 40 (no total count). The site, country, language, currency, the search sent, page size, count, has more, next page, the listings (${ROW}) and notes. Without a place the search centres on the market's main city (Madrid, Roma, Lisboa), as the site does; without a distance Wallapop mixes in listings from its other markets (the country code of each listing tells, and the notes say so). ${MARKET} ${PRICES} ${PRIVACY} ${TIME} ${SITE} ${CHARGE} Costs 1 credit.`,
				routing: request('/api/v1/wallapop/search'),
			},
		],
		default: 'search',
	},
];

export const wallapopFields: INodeProperties[] = [
	// -- Search Listings --
	countryField('wallapopSearchCountry', ['search']),
	{
		displayName: 'Search For',
		name: 'wallapopSearchMode',
		type: 'options',
		default: 'new',
		options: [
			{ name: 'New Search', value: 'new' },
			{ name: 'Next Page of an Earlier Search', value: 'next' },
		],
		displayOptions: show(['search']),
		description:
			'A new search, or the next 40 listings of an earlier one (its next page value carries the whole search, so nothing else is sent)',
	},
	{
		displayName: 'Next Page',
		name: 'wallapopSearchNextPage',
		type: 'string',
		required: true,
		default: '',
		displayOptions: show(['search'], { wallapopSearchMode: ['next'] }),
		description:
			'The next_page value of the previous Search Listings answer, unchanged, with the same Country. Valid for about a day.',
		routing: { request: { body: { next_page: TEXT } } },
	},
	{
		displayName: 'Query',
		name: 'wallapopSearchQuery',
		type: 'string',
		default: '',
		placeholder: 'iphone 13',
		displayOptions: show(['search'], { wallapopSearchMode: ['new'] }),
		description:
			"Words typed into Wallapop's search box, up to 100 characters. Set a Query, a Category ID or both.",
		routing: { request: { body: { query: TEXT } } },
	},
	{
		displayName: 'Search Around',
		name: 'wallapopSearchPlace',
		type: 'options',
		default: 'default',
		options: [
			{ name: "The Market's Main City (Madrid, Roma, Lisboa)", value: 'default' },
			{ name: 'A Main City', value: 'city' },
			{ name: 'Coordinates', value: 'coordinates' },
		],
		displayOptions: show(['search'], { wallapopSearchMode: ['new'] }),
		description:
			"Where the search is centred. Without a choice, the market's main city, as the site does.",
	},
	{
		displayName: 'City',
		name: 'wallapopSearchCity',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'Barcelona',
		displayOptions: show(['search'], { wallapopSearchMode: ['new'], wallapopSearchPlace: ['city'] }),
		description:
			'A main city of the market (province or district capitals and the largest cities, e.g. Madrid, Barcelona, Sevilla, Milano, Lisboa, Porto). Any other place: use Coordinates.',
		routing: { request: { body: { city: TEXT } } },
	},
	{
		displayName: 'Latitude',
		name: 'wallapopSearchLatitude',
		type: 'number',
		required: true,
		default: 0,
		typeOptions: { minValue: -90, maxValue: 90, numberPrecision: 6 },
		displayOptions: show(['search'], {
			wallapopSearchMode: ['new'],
			wallapopSearchPlace: ['coordinates'],
		}),
		description: 'Latitude of the centre of the search',
		routing: { request: { body: { latitude: '={{ $value }}' } } },
	},
	{
		displayName: 'Longitude',
		name: 'wallapopSearchLongitude',
		type: 'number',
		required: true,
		default: 0,
		typeOptions: { minValue: -180, maxValue: 180, numberPrecision: 6 },
		displayOptions: show(['search'], {
			wallapopSearchMode: ['new'],
			wallapopSearchPlace: ['coordinates'],
		}),
		description: 'Longitude of the centre of the search',
		routing: { request: { body: { longitude: '={{ $value }}' } } },
	},
	{
		displayName: 'Distance (Km)',
		name: 'wallapopSearchDistance',
		type: 'number',
		default: 0,
		typeOptions: { minValue: 0, maxValue: 500 },
		displayOptions: show(['search'], {
			wallapopSearchMode: ['new'],
			wallapopSearchPlace: ['city', 'coordinates'],
		}),
		description:
			'Only listings within this many km (1 to 500) of the city or point, or 0 for no limit. Without it Wallapop mixes in listings from its other markets.',
		routing: { request: { body: { distance_km: '={{ $value || undefined }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'wallapopSearchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['search'], { wallapopSearchMode: ['new'] }),
		options: [
			{
				displayName: 'Category ID',
				name: 'wallapopSearchCategoryId',
				type: 'string',
				default: '',
				placeholder: '17000',
				description:
					'A category ID as Get Categories lists it (category_id), e.g. 17000 for bikes or 100 for cars',
				routing: { request: { body: { category_id: TEXT } } },
			},
			{
				displayName: 'Condition',
				name: 'wallapopSearchCondition',
				type: 'multiOptions',
				default: [],
				options: [
					{ name: 'As Good as New', value: 'as_good_as_new' },
					{ name: 'Fair', value: 'fair' },
					{ name: 'Good', value: 'good' },
					{ name: 'Has Given It All', value: 'has_given_it_all' },
					{ name: 'New', value: 'new' },
				],
				description: 'Only these conditions',
				routing: { request: { body: { condition: '={{ $value.length ? $value : undefined }}' } } },
			},
			{
				displayName: 'Max Price',
				name: 'wallapopSearchMaxPrice',
				type: 'number',
				default: 0,
				typeOptions: { minValue: 0, maxValue: 100000000 },
				description: 'Highest price in EUR, or 0 for no limit',
				routing: { request: { body: { max_price: '={{ $value || undefined }}' } } },
			},
			{
				displayName: 'Min Price',
				name: 'wallapopSearchMinPrice',
				type: 'number',
				default: 0,
				typeOptions: { minValue: 0, maxValue: 100000000 },
				description: 'Lowest price in EUR, or 0 for no limit',
				routing: { request: { body: { min_price: '={{ $value || undefined }}' } } },
			},
			{
				displayName: 'Posted Within',
				name: 'wallapopSearchPostedWithin',
				type: 'options',
				default: 'last_7_days',
				options: [
					{ name: 'Last 30 Days', value: 'last_30_days' },
					{ name: 'Last 7 Days', value: 'last_7_days' },
					{ name: 'Today', value: 'today' },
				],
				description: "Wallapop's own date filter, which goes by a listing's last update",
				routing: { request: { body: { posted_within: '={{ $value }}' } } },
			},
			{
				displayName: 'Shippable Only',
				name: 'wallapopSearchShippableOnly',
				type: 'boolean',
				default: false,
				description: 'Whether to return only listings that can be shipped',
				routing: { request: { body: { shippable_only: '={{ $value || undefined }}' } } },
			},
			{
				displayName: 'Sort',
				name: 'wallapopSearchSort',
				type: 'options',
				default: 'relevance',
				options: [
					{ name: 'Closest', value: 'closest' },
					{ name: 'Newest', value: 'newest' },
					{ name: 'Price: High to Low', value: 'price_desc' },
					{ name: 'Price: Low to High', value: 'price_asc' },
					{ name: "Relevance (Wallapop's Own Order)", value: 'relevance' },
				],
				description: "The order of the listings; by default Wallapop's own",
				routing: { request: { body: { sort: '={{ $value === "relevance" ? undefined : $value }}' } } },
			},
			{
				displayName: 'Subcategory ID',
				name: 'wallapopSearchSubcategoryId',
				type: 'string',
				default: '',
				placeholder: '10108',
				description: 'A subcategory ID of a deeper node of Get Categories (subcategory_id). Needs its Category ID.',
				routing: { request: { body: { subcategory_id: TEXT } } },
			},
		],
	},

	// -- Get Item --
	{
		displayName: 'Item By',
		name: 'wallapopItemBy',
		type: 'options',
		default: 'slug',
		options: [
			{ name: 'Slug', value: 'slug' },
			{ name: 'ID', value: 'id' },
			{ name: 'URL', value: 'url' },
		],
		displayOptions: show(['item']),
		description: 'How the listing is named',
	},
	{
		displayName: 'Slug',
		name: 'wallapopItemSlug',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'iphone-13-87-128gb-1333360034',
		displayOptions: show(['item'], { wallapopItemBy: ['slug'] }),
		description: 'The slug of a listing as Search Listings or Get Seller Items gives it',
		routing: { request: { body: { slug: TEXT } } },
	},
	{
		displayName: 'ID',
		name: 'wallapopItemId',
		type: 'string',
		required: true,
		default: '',
		placeholder: '8j3832nkeyz9',
		displayOptions: show(['item'], { wallapopItemBy: ['id'] }),
		description: "The ID of a listing as Search Listings gives it; the item's own market is used",
		routing: { request: { body: { id: TEXT } } },
	},
	{
		displayName: 'URL',
		name: 'wallapopItemUrl',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'https://es.wallapop.com/item/iphone-13-87-128gb-1333360034',
		displayOptions: show(['item'], { wallapopItemBy: ['url'] }),
		description: "A listing link on es, it or pt.wallapop.com; the link's site sets the market",
		routing: { request: { body: { url: TEXT } } },
	},
	{
		displayName: 'Country',
		name: 'wallapopItemCountry',
		type: 'options',
		default: 'es',
		options: COUNTRIES,
		displayOptions: show(['item'], { wallapopItemBy: ['slug'] }),
		description: 'The Wallapop site the slug is on',
		routing: { request: { body: { country: '={{ $value }}' } } },
	},

	// -- Get Categories --
	countryField('wallapopCategoriesCountry', ['categories']),

	// -- Get Seller Items --
	{
		displayName: 'User ID',
		name: 'wallapopSellerItemsUserId',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'wzyn587ge2j5',
		displayOptions: show(['seller_items']),
		description: "The seller's user ID from Search Listings or Get Item",
		routing: { request: { body: { user_id: TEXT } } },
	},
	countryField('wallapopSellerItemsCountry', ['seller_items']),
	{
		displayName: 'Additional Options',
		name: 'wallapopSellerItemsOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['seller_items']),
		options: [
			{
				displayName: 'Next Page',
				name: 'wallapopSellerItemsNextPage',
				type: 'string',
				default: '',
				description:
					'The next_page value of the previous Get Seller Items answer for the same user ID, unchanged',
				routing: { request: { body: { next_page: TEXT } } },
			},
		],
	},

	// -- Get Seller Reviews --
	{
		displayName: 'User ID',
		name: 'wallapopSellerReviewsUserId',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'wzyn587ge2j5',
		displayOptions: show(['seller_reviews']),
		description: "The seller's user ID from Search Listings or Get Item",
		routing: { request: { body: { user_id: TEXT } } },
	},
	countryField('wallapopSellerReviewsCountry', ['seller_reviews']),
	{
		displayName: 'Additional Options',
		name: 'wallapopSellerReviewsOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['seller_reviews']),
		options: [
			{
				displayName: 'Page',
				name: 'wallapopSellerReviewsPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 100 },
				description: 'Page, 1 to 100, of 40 reviews each',
				routing: { request: { body: { page: '={{ $value }}' } } },
			},
		],
	},
];
