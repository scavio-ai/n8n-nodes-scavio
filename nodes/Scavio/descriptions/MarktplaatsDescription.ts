import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['marktplaats'], operation, ...extra },
});

// Marktplaats (marktplaats.nl, the Netherlands' largest classifieds marketplace) plus its Belgian sites 2dehands.be and
// 2ememain.be (Site; EUR), 8 operations, 1 credit each; Get Seller Listings page 2 and later can be 2; credits_used is
// the truth. Every operation carries a 120s timeout.
// emptyBody: a base body {} so operations with only optional inputs still post JSON.
const request = (url: string, emptyBody = false) => ({
	request: { method: 'POST' as const, url, timeout: 120000, ...(emptyBody ? { body: {} } : {}) },
});

const trimmed = '={{ String($value).trim() || undefined }}';

const SITE =
	"Marktplaats (marktplaats.nl, the Netherlands' largest classifieds marketplace) or its Belgian sites 2dehands.be (Dutch) and 2ememain.be (French); prices in EUR";
const CARD =
	'ID, title, description snippet, asking price and price type, condition, delivery, attributes, city, distance (with a postcode), posted label, image, category, reserved, paid placement flag, seller (ID, type, and the business name for business sellers only) and URL';
const PII = "Private sellers' names, bidders, contact details, coordinates and licence plates are never returned.";
const BILL = 'Failed calls and refused inputs are not charged; a not-found is charged.';

const pageOption = (name: string): INodeProperties => ({
	displayName: 'Page',
	name,
	type: 'number',
	default: 1,
	typeOptions: { minValue: 1, maxValue: 167 },
	description: 'Page, 1-167 (30 a page)',
	routing: { request: { body: { page: '={{ $value > 1 ? $value : undefined }}' } } },
});

const sellerRef = (operations: string[]): INodeProperties[] => [
	{
		displayName: 'Look Up By',
		name: 'marktplaatsSellerLookupBy',
		type: 'options',
		default: 'seller_id',
		options: [
			{ name: 'Seller ID', value: 'seller_id' },
			{ name: 'Seller Link', value: 'url' },
		],
		displayOptions: show(operations),
		description: 'Whether to send a seller ID or a seller link',
	},
	{
		displayName: 'Seller ID',
		name: 'marktplaatsSellerId',
		type: 'string',
		required: true,
		default: '',
		placeholder: '19190757',
		displayOptions: show(operations, { marktplaatsSellerLookupBy: ['seller_id'] }),
		routing: { request: { body: { seller_id: '={{ String($value).trim() }}' } } },
		description: 'A seller ID (the seller ID of a search result)',
	},
	{
		displayName: 'Seller Link',
		name: 'marktplaatsSellerUrl',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'https://www.marktplaats.nl/u/...',
		displayOptions: show(operations, { marktplaatsSellerLookupBy: ['url'] }),
		routing: { request: { body: { url: '={{ String($value).trim() }}' } } },
		description: 'A seller link from one of the three sites (/u/name/ID/)',
	},
];

export const marktplaatsOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['marktplaats'] } },
		options: [
			{
				name: 'Browse Subcategory',
				value: 'browse',
				action: 'Browse a marktplaats subcategory',
				description: `A subcategory's listing page on ${SITE}, with one facet value, keywords and paging, as the category page serves them: total, has_more, items (${CARD}), the page's stats (total and average asking price) and its facets. ${PII} ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/marktplaats/browse'),
			},
			{
				name: 'Get Categories',
				value: 'categories',
				action: 'Get marktplaats categories',
				description: `The category tree of ${SITE}: the top-level categories, or with a category ID its subcategories with live listing counts. IDs are the same on all three sites; keys (the input of Browse Subcategory) are in each site's language. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/marktplaats/categories', true),
			},
			{
				name: 'Get Listing',
				value: 'listing',
				action: 'Get a marktplaats listing',
				description: `One ad on ${SITE} by ID or link: title, description (phone numbers, emails and licence plates removed), asking price and price type, condition, bids (amounts and times only, never who bid), views, favorites, posted date, category, attributes, vehicle details for cars (never the plate), shipping options, city and the seller's type and membership. A sold or removed ad is a charged 404. ${PII} Costs 1 credit.`,
				routing: request('/api/v1/marktplaats/listing'),
			},
			{
				name: 'Get Price Guide',
				value: 'priceGuide',
				action: 'Get a marktplaats price guide',
				description: `The asking-price range of current ads similar to a query on marktplaats.nl, as its search page shows it: low, mid and high bands with their price range, average asking price and number of similar ads. Asking prices of live ads, not sold prices or a market value; marktplaats.nl only. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/marktplaats/price-guide'),
			},
			{
				name: 'Get Search Suggestions',
				value: 'suggestions',
				action: 'Get marktplaats search suggestions',
				description: `The search box's suggestions on ${SITE} for typed text, each with its category. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/marktplaats/suggestions'),
			},
			{
				name: 'Get Seller',
				value: 'seller',
				action: 'Get a marktplaats seller',
				description: `One seller on ${SITE} by ID or link: type (private or business), the business name for business sellers only, member since, rating, review count, city, verified and live listings total. A business seller's address, phone, email, chamber-of-commerce number and staff are never returned; review texts are not returned. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/marktplaats/seller'),
			},
			{
				name: 'Get Seller Listings',
				value: 'sellerListings',
				action: 'Get marktplaats seller listings',
				description: `A seller's live ads on ${SITE}, by seller ID or link, 30 a page: total, has_more and items (${CARD}). ${PII} ${BILL} Costs 1 credit; page 2 and later 2 when the link does not carry the seller's current link name.`,
				routing: request('/api/v1/marktplaats/seller-listings'),
			},
			{
				name: 'Search Listings',
				value: 'search',
				action: 'Search marktplaats listings',
				description: `Search live ads on ${SITE} by keywords and/or a top-level category, with condition, facet values, an asking-price range, a postcode and radius, and a sort, 30 a page: total, has_more, items (${CARD}), the paid block above the results and the facets. Sold listings and sold prices are not shown on the site. ${PII} ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/marktplaats/search'),
			},
		],
		default: 'search',
	},
];

export const marktplaatsFields: INodeProperties[] = [
	{
		displayName: 'Site',
		name: 'marktplaatsSite',
		type: 'options',
		default: 'marktplaats.nl',
		options: [
			{ name: '2dehands.be (Belgium, Dutch)', value: '2dehands.be' },
			{ name: '2ememain.be (Belgium, French)', value: '2ememain.be' },
			{ name: 'Marktplaats.nl (Netherlands)', value: 'marktplaats.nl' },
		],
		displayOptions: show(['search', 'browse', 'listing', 'seller', 'sellerListings', 'categories', 'suggestions']),
		description: 'Which site to read; all three show prices in EUR',
		routing: { request: { body: { site: '={{ $value === "marktplaats.nl" ? undefined : $value }}' } } },
	},

	// -- Search Listings --
	{
		displayName: 'Query',
		name: 'marktplaatsQuery',
		type: 'string',
		default: '',
		placeholder: 'iphone 13',
		displayOptions: show(['search']),
		routing: { request: { body: { query: trimmed } } },
		description: 'Keywords; a query or a category ID is required',
	},
	{
		displayName: 'Additional Options',
		name: 'marktplaatsSearchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['search']),
		options: [
			{
				displayName: 'Attribute IDs',
				name: 'marktplaatsAttributeIds',
				type: 'string',
				default: '',
				placeholder: '34',
				description: 'Up to 10 facet value IDs from a previous search, comma-separated (34 is shipping offered)',
				routing: {
					request: {
						body: {
							attribute_ids:
								'={{ String($value).trim() ? String($value).split(",").map(s => s.trim()).filter(Boolean) : undefined }}',
						},
					},
				},
			},
			{
				displayName: 'Category ID',
				name: 'marktplaatsSearchCategoryId',
				type: 'string',
				default: '',
				placeholder: '820',
				description: 'A top-level category ID from Get Categories (820 is Telecommunicatie); for a subcategory use Browse Subcategory',
				routing: { request: { body: { category_id: trimmed } } },
			},
			{
				displayName: 'Condition',
				name: 'marktplaatsCondition',
				type: 'options',
				default: 'any',
				options: [
					{ name: 'Any', value: 'any' },
					{ name: 'As Good as New', value: 'as_good_as_new' },
					{ name: 'New', value: 'new' },
					{ name: 'Not Working', value: 'not_working' },
					{ name: 'Refurbished', value: 'refurbished' },
					{ name: 'Used', value: 'used' },
				],
				description: "The site's condition filter",
				routing: { request: { body: { condition: '={{ $value === "any" ? undefined : $value }}' } } },
			},
			{
				displayName: 'Distance (Km)',
				name: 'marktplaatsDistanceKm',
				type: 'number',
				default: 10,
				typeOptions: { minValue: 1, maxValue: 250 },
				description: 'Radius around the postcode in km; add it together with Postcode',
				routing: { request: { body: { distance_km: '={{ $value }}' } } },
			},
			pageOption('marktplaatsSearchPage'),
			{
				displayName: 'Postcode',
				name: 'marktplaatsPostcode',
				type: 'string',
				default: '',
				placeholder: '3511AB',
				description: "A postcode in the site's country (NL 1234AB, BE 1234): results near it, each with its distance; add it together with Distance (Km)",
				routing: { request: { body: { postcode: trimmed } } },
			},
			{
				displayName: 'Price Max',
				name: 'marktplaatsPriceMax',
				type: 'number',
				default: 0,
				typeOptions: { minValue: 0 },
				description: 'Highest asking price in euros (0 for no limit)',
				routing: { request: { body: { price_max: '={{ $value > 0 ? $value : undefined }}' } } },
			},
			{
				displayName: 'Price Min',
				name: 'marktplaatsPriceMin',
				type: 'number',
				default: 0,
				typeOptions: { minValue: 0 },
				description: 'Lowest asking price in euros',
				routing: { request: { body: { price_min: '={{ $value > 0 ? $value : undefined }}' } } },
			},
			{
				displayName: 'Sort',
				name: 'marktplaatsSort',
				type: 'options',
				default: 'site',
				options: [
					{ name: 'Newest', value: 'newest' },
					{ name: 'Oldest', value: 'oldest' },
					{ name: 'Price: High to Low', value: 'price_desc' },
					{ name: 'Price: Low to High', value: 'price_asc' },
					{ name: 'Relevance', value: 'relevance' },
					{ name: "Site's Own Order", value: 'site' },
				],
				description: 'Result order',
				routing: { request: { body: { sort: '={{ $value === "site" ? undefined : $value }}' } } },
			},
		],
	},

	// -- Browse Subcategory --
	{
		displayName: 'Category Key',
		name: 'marktplaatsBrowseCategory',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'fietsen-en-brommers',
		displayOptions: show(['browse']),
		routing: { request: { body: { category: '={{ String($value).trim() }}' } } },
		description: "A top-level category key from Get Categories on the same site (keys are in the site's language)",
	},
	{
		displayName: 'Subcategory Key',
		name: 'marktplaatsBrowseSubcategory',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'fietsen-dames-damesfietsen',
		displayOptions: show(['browse']),
		routing: { request: { body: { subcategory: '={{ String($value).trim() }}' } } },
		description: 'A subcategory key of that category (Get Categories with its category ID lists them)',
	},
	{
		displayName: 'Additional Options',
		name: 'marktplaatsBrowseOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['browse']),
		options: [
			{
				displayName: 'Filter Value ID',
				name: 'marktplaatsFilterValueId',
				type: 'string',
				default: '',
				placeholder: '3408',
				description: 'One facet value ID of the subcategory (3408 is Batavus)',
				routing: { request: { body: { filter_value_id: trimmed } } },
			},
			{
				displayName: 'Keywords',
				name: 'marktplaatsBrowseQuery',
				type: 'string',
				default: '',
				placeholder: 'gazelle',
				description: 'Keywords within the subcategory',
				routing: { request: { body: { query: trimmed } } },
			},
			pageOption('marktplaatsBrowsePage'),
		],
	},

	// -- Get Listing --
	{
		displayName: 'Look Up By',
		name: 'marktplaatsListingLookupBy',
		type: 'options',
		default: 'id',
		options: [
			{ name: 'Listing ID', value: 'id' },
			{ name: 'Listing Link', value: 'url' },
		],
		displayOptions: show(['listing']),
		description: 'Whether to send a listing ID or an ad link',
	},
	{
		displayName: 'Listing ID',
		name: 'marktplaatsListingId',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'm2473524999',
		displayOptions: show(['listing'], { marktplaatsListingLookupBy: ['id'] }),
		routing: { request: { body: { id: '={{ String($value).trim() }}' } } },
		description: 'A listing ID (m or a followed by digits)',
	},
	{
		displayName: 'Listing Link',
		name: 'marktplaatsListingUrl',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'https://www.marktplaats.nl/v/...',
		displayOptions: show(['listing'], { marktplaatsListingLookupBy: ['url'] }),
		routing: { request: { body: { url: '={{ String($value).trim() }}' } } },
		description: 'An ad link from one of the three sites (the link decides the site)',
	},

	// -- Seller reference: Get Seller, Get Seller Listings --
	...sellerRef(['seller', 'sellerListings']),
	{
		displayName: 'Additional Options',
		name: 'marktplaatsSellerListingsOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['sellerListings']),
		options: [pageOption('marktplaatsSellerListingsPage')],
	},

	// -- Get Categories --
	{
		displayName: 'Additional Options',
		name: 'marktplaatsCategoriesOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['categories']),
		options: [
			{
				displayName: 'Category ID',
				name: 'marktplaatsCategoriesCategoryId',
				type: 'string',
				default: '',
				placeholder: '445',
				description: 'A top-level category ID: its subcategories with live listing counts; empty for the top-level categories',
				routing: { request: { body: { category_id: trimmed } } },
			},
		],
	},

	// -- Get Search Suggestions --
	{
		displayName: 'Prefix',
		name: 'marktplaatsPrefix',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'fatb',
		displayOptions: show(['suggestions']),
		routing: { request: { body: { prefix: '={{ String($value).trim() }}' } } },
		description: 'What a visitor has typed in the search box',
	},

	// -- Get Price Guide (marktplaats.nl only) --
	{
		displayName: 'Query',
		name: 'marktplaatsPriceGuideQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'playstation 5',
		displayOptions: show(['priceGuide']),
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
		description: 'What to price (marktplaats.nl only)',
	},
];
