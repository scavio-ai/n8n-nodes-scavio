import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['bstock'], operation, ...extra },
});

// B-Stock (bstock.com, the liquidation marketplace where retailers sell returns and overstock), 4 operations, 1 credit
// each; credits_used is the truth. Open listings only. Every operation takes 1 to 45 s and carries a 180s timeout.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 180000 },
});

const text = (displayName: string, name: string, wire: string, placeholder: string, description: string): INodeProperties => ({
	displayName,
	name,
	type: 'string',
	default: '',
	placeholder,
	description,
	routing: { request: { body: { [wire]: '={{ String($value).trim() || undefined }}' } } },
});

export const bstockOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['bstock'] } },
		options: [
			{
				name: 'Get Filters',
				value: 'filters',
				action: 'Get b stock filters',
				description: "The search filters of B-Stock with B-Stock's counts of open listings",
				routing: request('/api/v1/bstock/filters'),
			},
			{
				name: 'Get Lot',
				value: 'lot',
				action: 'Get a b stock lot',
				description: 'One lot of B-Stock by listing ID or link',
				routing: request('/api/v1/bstock/lot'),
			},
			{
				name: 'Get Storefronts',
				value: 'storefronts',
				action: 'Get b stock storefronts',
				description: 'The retailer and brand marketplaces of B-Stock with open listings right now',
				routing: request('/api/v1/bstock/storefronts'),
			},
			{
				name: 'Search Lots',
				value: 'search',
				action: 'Search b stock lots',
				description: 'Search the open liquidation lots of B-Stock by keyword',
				routing: request('/api/v1/bstock/search'),
			},
		],
		default: 'search',
	},
];

export const bstockFields: INodeProperties[] = [
	// -- Search Lots --
	{
		displayName: 'Keywords',
		name: 'bstockQuery',
		type: 'string',
		default: '',
		placeholder: 'laptop',
		displayOptions: show(['search']),
		routing: { request: { body: { q: '={{ String($value).trim() || undefined }}' } } },
		description: 'Keywords (up to 200 characters). Leave empty to list every open lot (filters and sort still apply).',
	},
	{
		displayName: 'Additional Options',
		name: 'bstockSearchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['search']),
		options: [
			{
				displayName: 'Buying Format',
				name: 'buyingFormat',
				type: 'options',
				default: 'AUCTION',
				options: [
					{ name: 'Auction', value: 'AUCTION' },
					{ name: 'Buy Now', value: 'BUY_NOW' },
					{ name: 'Make an Offer', value: 'MAKE_AN_OFFER' },
				],
				description: 'How the lot is sold',
				routing: { request: { body: { buying_format: '={{ $value }}' } } },
			},
			text('Category', 'category', 'category', 'Electronics', 'A top-level category from Get Filters (categories[].value)'),
			text('Condition', 'condition', 'condition', 'Like New', 'New, Like New, Used Good, Used Fair, Mixed, Salvage ... (Get Filters lists them)'),
			text('Inventory Type', 'inventoryType', 'inventory_type', 'Customer Returns', 'Customer Returns, Overstock, Shelf Pulls, Mixed/Other ... (Get Filters lists them)'),
			{
				displayName: 'Limit',
				name: 'limit',
				type: 'number',
				default: 50,
				typeOptions: { minValue: 1 },
				description: 'Max number of results to return',
				routing: { request: { body: { limit: '={{ $value }}' } } },
			},
			text('Manufacturer', 'manufacturer', 'manufacturer', 'Apple', 'A manufacturer as B-Stock lists it (Get Filters lists the top 500)'),
			{
				displayName: 'Offset',
				name: 'offset',
				type: 'number',
				default: 0,
				typeOptions: { minValue: 0, maxValue: 10000 },
				description: 'Listings to skip: offset + limit pages through total',
				routing: { request: { body: { offset: '={{ $value > 0 ? $value : undefined }}' } } },
			},
			text('Region', 'region', 'region', 'GA/US', 'Where the lot ships from: "GA/US" a US state, "ON/CA" a Canadian province, "/ES" a European country (Get Filters lists them)'),
			{
				displayName: 'Shipment Type',
				name: 'shipmentType',
				type: 'options',
				default: 'LTL',
				options: [
					{ name: 'LTL (Pallets)', value: 'LTL' },
					{ name: 'Parcel', value: 'PARCEL' },
					{ name: 'Truckload', value: 'Truckload' },
				],
				description: 'Shipment size',
				routing: { request: { body: { shipment_type: '={{ $value }}' } } },
			},
			{
				displayName: 'Sort',
				name: 'sort',
				type: 'options',
				default: 'recommended',
				options: [
					{ name: 'Ending Soonest', value: 'end_time' },
					{ name: 'Recommended', value: 'recommended' },
					{ name: 'Relevance (Needs Keywords)', value: 'relevance' },
				],
				description: "Order of the listings (B-Stock's default: relevance with keywords, recommended without)",
				routing: { request: { body: { sort: '={{ $value }}' } } },
			},
			text('Storefront', 'storefront', 'storefront', 'Target', 'A retailer or brand marketplace on B-Stock: ID, value or name from Get Storefronts'),
			text('Subcategory', 'subcategory', 'subcategory', 'Laptops', 'A second-level category from Get Filters (subcategories[].value)'),
		],
	},

	// -- Get Lot --
	{
		displayName: 'Listing ID or URL',
		name: 'bstockLot',
		type: 'string',
		required: true,
		default: '',
		placeholder: '6b05cd6821e9e20881d2a998',
		displayOptions: show(['lot']),
		routing: {
			request: {
				body: {
					id: '={{ /^https?:/i.test(String($value).trim()) ? undefined : String($value).trim() }}',
					url: '={{ /^https?:/i.test(String($value).trim()) ? String($value).trim() : undefined }}',
				},
			},
		},
		description: 'A listing ID (listing_id of Search Lots, 24 hex characters, or the number of an Amazon Europe lot) or a bstock.com listing link',
	},
];
