import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['trademe'], operation, ...extra },
});

// Trade Me (trademe.co.nz), New Zealand's online marketplace. 2 operations, 1 credit each; credits_used is the truth.
// One market, New Zealand in NZD, Marketplace listings only (Motors, Property and Jobs are not included); no country or
// language param. One backend time constant, TIME "Usually 6 to 10 s; allow 90 s.", so every request
// timeout is 90 s. Search Listings needs Query, Category or both; Min / Max Price need a Category (Trade Me offers its
// price filter on a category search only) and Min Price is not above Max Price; nine category trees Trade Me shows on a
// different search page are refused (400). Get Listing: Listing ID or Listing URL, exactly one. The backend checks these
// (refused inputs: 400, not charged). A listing Trade Me does not have is a charged 404.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 90000, body: {} },
});

const TEXT = '={{ String($value).trim() || undefined }}';

const REGIONS: Array<[string, string]> = [
	['Auckland', 'auckland'],
	['Bay of Plenty', 'bay_of_plenty'],
	['Canterbury', 'canterbury'],
	['Gisborne', 'gisborne'],
	["Hawke's Bay", 'hawkes_bay'],
	['International', 'international'],
	['Manawatu', 'manawatu'],
	['Marlborough', 'marlborough'],
	['Nelson Bays', 'nelson_bays'],
	['New Zealand', 'new_zealand'],
	['North Island', 'north_island'],
	['Northland', 'northland'],
	['Otago', 'otago'],
	['South Island', 'south_island'],
	['Southland', 'southland'],
	['Taranaki', 'taranaki'],
	['Timaru - Oamaru', 'timaru_oamaru'],
	['Waikato', 'waikato'],
	['Wairarapa', 'wairarapa'],
	['Wellington', 'wellington'],
	['West Coast', 'west_coast'],
	['Whanganui', 'whanganui'],
];

export const trademeOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['trademe'] } },
		options: [
			{
				name: 'Get Listing',
				value: 'listing',
				action: 'Get a trade me listing',
				description: 'One Marketplace listing by ID or link',
				routing: request('/api/v1/trademe/listing'),
			},
			{
				name: 'Search Listings',
				value: 'search',
				action: 'Search trade me listings',
				description: 'Marketplace listings for the words typed, a category or both',
				routing: request('/api/v1/trademe/search'),
			},
		],
		default: 'search',
	},
];

export const trademeFields: INodeProperties[] = [
	// -- Search Listings --
	{
		displayName: 'Query',
		name: 'trademeSearchQuery',
		type: 'string',
		default: '',
		placeholder: 'kettle',
		displayOptions: show(['search']),
		description:
			"Words typed into Trade Me's search box, up to 100 characters. Send a query, a category (below) or both.",
		routing: { request: { body: { query: TEXT } } },
	},
	{
		displayName: 'Category',
		name: 'trademeSearchCategory',
		type: 'string',
		default: '',
		placeholder: 'toys-models/lego-building-toys',
		displayOptions: show(['search']),
		description:
			"A Marketplace category path as a search answer's sub-categories or breadcrumbs, or a listing's category path, give it, e.g. toys-models/lego-building-toys or home-living/kitchen; or a category link on trademe.co.nz, a /a/marketplace/&lt;category path&gt; address. Without a query: the category's own page, with its sub-categories and their counts. Empty: all of Trade Me.",
		routing: { request: { body: { category: TEXT } } },
	},
	{
		displayName: 'Additional Options',
		name: 'trademeSearchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['search']),
		options: [
			{
				displayName: 'Buy Now Only',
				name: 'trademeSearchBuyNow',
				type: 'boolean',
				default: false,
				description:
					"Whether to return only listings with a Buy Now price (Trade Me's Buy Now filter)",
				routing: { request: { body: { buy_now: '={{ $value || undefined }}' } } },
			},
			{
				displayName: 'Clearance',
				name: 'trademeSearchClearance',
				type: 'options',
				default: 'all',
				options: [
					{ name: 'All Listings', value: 'all' },
					{ name: 'Clearance', value: 'clearance' },
					{ name: 'On Sale', value: 'on_sale' },
				],
				description: "Trade Me's Clearance filter: clearance or on-sale listings",
				routing: {
					request: { body: { clearance: '={{ $value === "all" ? undefined : $value }}' } },
				},
			},
			{
				displayName: 'Condition',
				name: 'trademeSearchCondition',
				type: 'options',
				default: 'any',
				options: [
					{ name: 'New', value: 'new' },
					{ name: 'New and Used', value: 'any' },
					{ name: 'Used', value: 'used' },
				],
				description: "Trade Me's condition filter",
				routing: {
					request: { body: { condition: '={{ $value === "any" ? undefined : $value }}' } },
				},
			},
			{
				displayName: 'Max Price',
				name: 'trademeSearchMaxPrice',
				type: 'number',
				default: 0,
				typeOptions: { minValue: 0, maxValue: 100000000 },
				description:
					'Highest price in whole NZD, or 0 for no limit. Needs a category: Trade Me offers its price filter on a category search only.',
				routing: { request: { body: { max_price: '={{ $value || undefined }}' } } },
			},
			{
				displayName: 'Min Price',
				name: 'trademeSearchMinPrice',
				type: 'number',
				default: 0,
				typeOptions: { minValue: 0, maxValue: 100000000 },
				description:
					'Lowest price in whole NZD, or 0 for no limit. Needs a category: Trade Me offers its price filter on a category search only.',
				routing: { request: { body: { min_price: '={{ $value || undefined }}' } } },
			},
			{
				displayName: 'Page',
				name: 'trademeSearchPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 500 },
				description: 'Page, 1 to 500, of 56 results each',
				routing: { request: { body: { page: '={{ $value > 1 ? $value : undefined }}' } } },
			},
			{
				displayName: 'Region',
				name: 'trademeSearchRegion',
				type: 'options',
				default: 'any',
				options: [
					{ name: 'All Regions', value: 'any' },
					...REGIONS.map(([name, value]) => ({ name, value })),
				],
				description: "The seller's region, as Trade Me's region filter names it",
				routing: {
					request: { body: { region: '={{ $value === "any" ? undefined : $value }}' } },
				},
			},
			{
				displayName: 'Shipping',
				name: 'trademeSearchShipping',
				type: 'options',
				default: 'all',
				options: [
					{ name: 'All Listings', value: 'all' },
					{ name: 'Free Shipping', value: 'free' },
					{ name: 'Pick-Up Available', value: 'pickup' },
				],
				description: 'Free shipping, or pick-up available',
				routing: {
					request: { body: { shipping: '={{ $value === "all" ? undefined : $value }}' } },
				},
			},
			{
				displayName: 'Sort',
				name: 'trademeSearchSort',
				type: 'options',
				default: 'relevance',
				options: [
					{ name: "Best Match (Trade Me's Own Order)", value: 'relevance' },
					{ name: 'Closing Soon', value: 'closing_soon' },
					{ name: 'Featured First', value: 'featured' },
					{ name: 'Highest Buy Now', value: 'buy_now_desc' },
					{ name: 'Highest Price', value: 'price_desc' },
					{ name: 'Largest Discount', value: 'largest_discount' },
					{ name: 'Latest Listings', value: 'newest' },
					{ name: 'Lowest Buy Now', value: 'buy_now_asc' },
					{ name: 'Lowest Price', value: 'price_asc' },
					{ name: 'Most Bids', value: 'most_bids' },
					{ name: 'Title', value: 'title' },
				],
				description: 'The order of the listings, as Trade Me names its sort orders',
				routing: {
					request: { body: { sort: '={{ $value === "relevance" ? undefined : $value }}' } },
				},
			},
		],
	},

	// -- Get Listing --
	{
		displayName: 'Look Up By',
		name: 'trademeListingMode',
		type: 'options',
		default: 'id',
		options: [
			{ name: 'Listing ID', value: 'id' },
			{ name: 'Listing Link', value: 'url' },
		],
		displayOptions: show(['listing']),
		description: 'A listing ID, or a Marketplace listing link on trademe.co.nz',
	},
	{
		displayName: 'Listing ID',
		name: 'trademeListingId',
		type: 'string',
		required: true,
		default: '',
		placeholder: '6278616424',
		displayOptions: show(['listing'], { trademeListingMode: ['id'] }),
		description: 'A listing ID as a search row gives it: the listing number in a Trade Me link',
		routing: { request: { body: { id: TEXT } } },
	},
	{
		displayName: 'Listing URL',
		name: 'trademeListingUrl',
		type: 'string',
		required: true,
		default: '',
		displayOptions: show(['listing'], { trademeListingMode: ['url'] }),
		description:
			'A Marketplace listing link on trademe.co.nz, as the URL of a search row gives it: a /a/marketplace/&lt;category path&gt;/listing/&lt;ID&gt; address, or the short /a/listing/&lt;ID&gt; form',
		routing: { request: { body: { url: TEXT } } },
	},
];
