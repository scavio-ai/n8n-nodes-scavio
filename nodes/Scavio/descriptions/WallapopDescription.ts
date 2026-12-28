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
				description: "Wallapop's own category tree for a market, in the language of its site",
				routing: request('/api/v1/wallapop/categories'),
			},
			{
				name: 'Get Item',
				value: 'item',
				action: 'Get a wallapop item',
				description: 'One listing by slug, ID or link',
				routing: request('/api/v1/wallapop/item'),
			},
			{
				name: 'Get Seller Items',
				value: 'seller_items',
				action: 'Get wallapop seller items',
				description: "One seller's listings by user ID",
				routing: request('/api/v1/wallapop/seller_items'),
			},
			{
				name: 'Get Seller Reviews',
				value: 'seller_reviews',
				action: 'Get wallapop seller reviews',
				description: "One seller's reviews by user ID, newest first",
				routing: request('/api/v1/wallapop/seller_reviews'),
			},
			{
				name: 'Search Listings',
				value: 'search',
				action: 'Search wallapop listings',
				description: 'Listings for the words typed and a category, around a main city or a point',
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
