import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['nellis'], operation, ...extra },
});

// Nellis Auction (nellisauction.com, the liquidation auction marketplace with pickup warehouses in Las
// Vegas, Phoenix, Houston, Philadelphia, Denver and Dallas), 4 operations, 1 credit each;
// credits_used is the truth. Shopping Location (6, default Las Vegas) on Search Lots and Get
// Categories; Get Locations takes it optionally (all 13 warehouses without it). Calls can queue
// behind the backend's concurrency limit, so every operation carries a 240s timeout.
// emptyBody: a base body {} so operations with only optional inputs still post JSON.
const request = (url: string, emptyBody = false) => ({
	request: { method: 'POST' as const, url, timeout: 240000, ...(emptyBody ? { body: {} } : {}) },
});

const IS_URL = '/^https?:/i.test(String($value).trim())';

const LOCATIONS: Array<[string, string]> = [
	['Dallas, TX (Run by Lots Of Auctions)', 'dallas'],
	['Denver, CO', 'denver'],
	['Houston, TX', 'houston'],
	['Las Vegas, NV', 'las-vegas'],
	['Philadelphia, PA (Pickup in Delran, NJ)', 'philadelphia'],
	['Phoenix, AZ', 'phoenix'],
];

const byName = (a: INodeProperties, b: INodeProperties) =>
	a.displayName.localeCompare(b.displayName);
const sorted = (options: INodeProperties[]) => options.sort(byName);

const nameFilter = (displayName: string, name: string, field: string, placeholder: string, description: string): INodeProperties => ({
	displayName,
	name,
	type: 'string',
	default: '',
	placeholder,
	description,
	routing: { request: { body: { [field]: '={{ String($value).trim() || undefined }}' } } },
});

const searchOptions: INodeProperties[] = [
	{
		displayName: 'Page',
		name: 'nellisPage',
		type: 'number',
		default: 1,
		typeOptions: { minValue: 1, maxValue: 625 },
		description: "Page (Nellis pages through 30,000 positions at most: page size x page)",
		routing: { request: { body: { page: '={{ $value === 1 ? undefined : $value }}' } } },
	},
	{
		displayName: 'Page Size',
		name: 'nellisPageSize',
		type: 'options',
		default: 120,
		options: [
			{ name: '48', value: 48 },
			{ name: '120', value: 120 },
			{ name: '240', value: 240 },
		],
		description: "Lots per page (Nellis's page sizes)",
		routing: { request: { body: { page_size: '={{ $value === 120 ? undefined : $value }}' } } },
	},
	{
		displayName: 'Sort',
		name: 'nellisSort',
		type: 'options',
		default: 'featured',
		options: [
			{ name: 'Bids: High to Low', value: 'bids_high' },
			{ name: 'Bids: Low to High', value: 'bids_low' },
			{ name: 'Current Bid: High to Low', value: 'price_high' },
			{ name: 'Current Bid: Low to High', value: 'price_low' },
			{ name: 'Ending Last', value: 'ending_last' },
			{ name: 'Ending Soon', value: 'ending_soon' },
			{ name: 'Estimated Retail: High to Low', value: 'retail_high' },
			{ name: 'Estimated Retail: Low to High', value: 'retail_low' },
			{ name: 'Featured', value: 'featured' },
		],
		description: "Result order (Featured is Nellis's own order; Nellis has no newest sort)",
		routing: { request: { body: { sort: '={{ $value === "featured" ? undefined : $value }}' } } },
	},
	nameFilter('Category', 'nellisCategory', 'category', 'Electronics', 'Top-level category (a categories[].name from Get Categories)'),
	nameFilter('Subcategory', 'nellisSubcategory', 'subcategory', 'TVs', 'Second-level category (a subcategories[].name from Get Categories)'),
	nameFilter('Brand', 'nellisBrand', 'brand', 'Samsung', 'Brand as Nellis lists it (facets.brands[].name)'),
	nameFilter(
		'Pickup Warehouse',
		'nellisPickupLocation',
		'pickup_location',
		'North Las Vegas',
		'A pickup warehouse of the shopping location chosen (facets.pickup_locations[].name or a name from Get Locations). A warehouse of another shopping location answers 400.',
	),
	nameFilter(
		'Auction Event Type',
		'nellisAuctionEventType',
		'auction_event_type',
		'Retail Returns',
		'Auction event type (facets.auction_event_types[].name), e.g. Retail Returns or Consigner / Third Party',
	),
	nameFilter(
		'Auction Event',
		'nellisAuctionEventName',
		'auction_event_name',
		'Daily Auction - North Las Vegas - Nov 24th',
		'Auction event (facets.auction_event_names[].name or an auction_events[].name from Get Categories)',
	),
	nameFilter('Color', 'nellisColor', 'color', 'Black', 'Color as Nellis lists it (facets.colors[].name)'),
	nameFilter('Size', 'nellisSize', 'size', 'Large', 'Size as Nellis lists it (facets.sizes[].name)'),
	{
		displayName: 'Condition Stars',
		name: 'nellisConditionRating',
		type: 'multiOptions',
		default: [],
		options: [
			{ name: '1 Star', value: 1 },
			{ name: '2 Stars', value: 2 },
			{ name: '3 Stars', value: 3 },
			{ name: '4 Stars', value: 4 },
			{ name: '5 Stars', value: 5 },
		],
		description: "Nellis's condition grade in stars (empty: any)",
		routing: {
			request: { body: { condition_rating: '={{ $value && $value.length ? $value : undefined }}' } },
		},
	},
	{
		displayName: 'Min Estimated Retail',
		name: 'nellisRetailMin',
		type: 'number',
		default: 0,
		typeOptions: { minValue: 0, numberPrecision: 2 },
		description: "Lowest Nellis Estimated Retail Price, USD (0: no minimum)",
		routing: { request: { body: { retail_min: '={{ $value || undefined }}' } } },
	},
	{
		displayName: 'Max Estimated Retail',
		name: 'nellisRetailMax',
		type: 'number',
		default: 0,
		typeOptions: { minValue: 0, numberPrecision: 2 },
		description: "Highest Nellis Estimated Retail Price, USD (0: no maximum)",
		routing: { request: { body: { retail_max: '={{ $value || undefined }}' } } },
	},
];

export const nellisOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['nellis'] } },
		options: [
			{
				name: 'Get Categories',
				value: 'categories',
				action: 'Get nellis auction categories',
				description: 'Live category, brand and event counts of one shopping location',
				routing: request('/api/v1/nellis/categories', true),
			},
			{
				name: 'Get Locations',
				value: 'locations',
				action: 'Get nellis auction pickup locations',
				description: 'The pickup warehouses of Nellis Auction, or those of one shopping location',
				routing: request('/api/v1/nellis/locations', true),
			},
			{
				name: 'Get Lot',
				value: 'item',
				action: 'Get a nellis auction lot',
				description: 'One Nellis Auction lot by ID or link, open, closed or sold',
				routing: request('/api/v1/nellis/item'),
			},
			{
				name: 'Search Lots',
				value: 'search',
				action: 'Search nellis auction lots',
				description: 'Search the open auctions of Nellis Auction in one shopping location',
				routing: request('/api/v1/nellis/search', true),
			},
		],
		default: 'search',
	},
];

export const nellisFields: INodeProperties[] = [
	// -- Search Lots --
	{
		displayName: 'Keywords',
		name: 'nellisQuery',
		type: 'string',
		default: '',
		placeholder: 'robot vacuum',
		displayOptions: show(['search']),
		routing: { request: { body: { q: '={{ String($value).trim() || undefined }}' } } },
		description: 'Keywords. Empty: every open auction in the shopping location (filters and sort still apply).',
	},

	// -- Get Lot --
	{
		displayName: 'Lot ID or URL',
		name: 'nellisItem',
		type: 'string',
		required: true,
		default: '',
		placeholder: '141281552',
		displayOptions: show(['item']),
		routing: {
			request: {
				body: {
					id: `={{ ${IS_URL} ? undefined : String($value).trim() }}`,
					url: `={{ ${IS_URL} ? String($value).trim() : undefined }}`,
				},
			},
		},
		description:
			'A Nellis Auction lot ID (ID from Search Lots, the number at the end of a nellisauction.com/p/ link, e.g. 141281552) or the lot link. Open, closed and sold lots.',
	},

	// -- Shopping Location --
	{
		displayName: 'Shopping Location',
		name: 'nellisLocation',
		type: 'options',
		default: 'las-vegas',
		options: LOCATIONS.map(([name, value]) => ({ name, value })),
		displayOptions: show(['search', 'categories']),
		routing: { request: { body: { location: '={{ $value === "las-vegas" ? undefined : $value }}' } } },
		description: 'The Nellis shopping location whose auctions to read',
	},
	{
		displayName: 'Shopping Location',
		name: 'nellisLocationsFilter',
		type: 'options',
		default: '',
		options: [{ name: 'All (13 Warehouses)', value: '' }, ...LOCATIONS.map(([name, value]) => ({ name, value }))],
		displayOptions: show(['locations']),
		routing: { request: { body: { location: '={{ $value || undefined }}' } } },
		description: 'Only the pickup warehouses of this shopping location',
	},

	// -- Additional Options --
	{
		displayName: 'Additional Options',
		name: 'nellisSearchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['search']),
		options: sorted([...searchOptions]),
	},
	{
		displayName: 'Additional Options',
		name: 'nellisCategoriesOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['categories']),
		options: [
			nameFilter(
				'Category',
				'nellisCategoriesCategory',
				'category',
				'Electronics',
				'One top-level category (a categories[].name): its subcategories, brands and auction events. Empty: every category.',
			),
		],
	},
];
