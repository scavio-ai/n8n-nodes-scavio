import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['londondrugs'], operation, ...extra },
});

// London Drugs (londondrugs.com), the Canadian retail and drugstore chain. 4 operations, 1 credit each; credits_used is
// the truth. One site, the English site, prices in Canadian dollars as shown; stores in British Columbia, Alberta,
// Saskatchewan and Manitoba; no country or language param. One backend time constant, TIME "Usually 2 to 20 s; allow
// 90 s.", so every request timeout is 90 s. Search Products: Query or Category, exactly one; Filters takes at most 10
// facets of up to 20 values, and a price range in Filters is not sent with Min / Max Price; prices take at most 2
// decimals and Min Price is not above Max Price. Get Product: Product Code or Product URL, exactly one. Get Stores: every
// store, one province, or a latitude and longitude. The backend checks these (refused inputs: 400, not charged). A
// product London Drugs does not have is a charged 404.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 90000, body: {} },
});

const TEXT = '={{ String($value).trim() || undefined }}';
const LIST =
	'={{ (() => { const v = String($value ?? "").trim(); if (!v) return undefined; const l = v.startsWith("[") ? JSON.parse(v) : v.split(","); const out = l.map((x) => String(x).trim()).filter(Boolean); return out.length ? out : undefined; })() }}';
const JSON_FILTERS =
	'={{ (() => { const f = typeof $value === "string" ? JSON.parse($value || "{}") : $value; return f && Object.keys(f).length ? f : undefined; })() }}';

export const londondrugsOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['londondrugs'] } },
		options: [
			{
				name: 'Get Categories',
				value: 'categories',
				action: 'Get london drugs categories',
				description: "London Drugs' category menu",
				routing: request('/api/v1/londondrugs/categories'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a london drugs product',
				description: 'One product by product code or link',
				routing: request('/api/v1/londondrugs/product'),
			},
			{
				name: 'Get Stores',
				value: 'stores',
				action: 'Get london drugs stores',
				description: 'London Drugs stores',
				routing: request('/api/v1/londondrugs/stores'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search london drugs products',
				description: 'Products for the words typed or a category',
				routing: request('/api/v1/londondrugs/search'),
			},
		],
		default: 'search',
	},
];

export const londondrugsFields: INodeProperties[] = [
	// -- Search Products --
	{
		displayName: 'Search By',
		name: 'londondrugsSearchMode',
		type: 'options',
		default: 'query',
		options: [
			{ name: 'Category', value: 'category' },
			{ name: 'Query', value: 'query' },
		],
		displayOptions: show(['search']),
		description: "Words typed into London Drugs' search box, or a category",
	},
	{
		displayName: 'Query',
		name: 'londondrugsSearchQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'toothpaste',
		displayOptions: show(['search'], { londondrugsSearchMode: ['query'] }),
		description:
			"Words typed into London Drugs' search box, up to 100 characters. London Drugs shows a category page for many words (e.g. headphones): the answer then says so and carries that category.",
		routing: { request: { body: { query: TEXT } } },
	},
	{
		displayName: 'Category',
		name: 'londondrugsSearchCategory',
		type: 'string',
		required: true,
		default: '',
		placeholder: '451',
		displayOptions: show(['search'], { londondrugsSearchMode: ['category'] }),
		description:
			"A category code from Get Categories or a search answer's sub-categories, e.g. 451 (Headphones) or 855 (Shampoo), or a category link on londondrugs.com: a /category/<name>/c/<code> address",
		routing: { request: { body: { category: TEXT } } },
	},
	{
		displayName: 'Additional Options',
		name: 'londondrugsSearchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['search']),
		options: [
			{
				displayName: 'Brands',
				name: 'londondrugsSearchBrands',
				type: 'string',
				default: '',
				placeholder: 'audio technica, beats',
				description:
					'One brand or several (any of them), as the brand facet lists them, comma-separated or a JSON array, up to 20',
				routing: { request: { body: { brand: LIST } } },
			},
			{
				displayName: 'Filters (JSON)',
				name: 'londondrugsSearchFilters',
				type: 'json',
				default: '{}',
				description:
					'London Drugs\' facet filters from an earlier answer\'s facets: a facet ID to one value or a list (any of them), up to 10 facets, exactly as returned, e.g. {"department": "noise_cancelling"}, {"colour": "black"} or {"price": "[20 TO 50]"}. Several facets narrow together.',
				routing: { request: { body: { filters: JSON_FILTERS } } },
			},
			{
				displayName: 'Max Price',
				name: 'londondrugsSearchMaxPrice',
				type: 'number',
				default: 0,
				typeOptions: { minValue: 0, maxValue: 100000, numberPrecision: 2 },
				description: 'Highest price in Canadian dollars, up to 2 decimals, or 0 for no limit',
				routing: { request: { body: { max_price: '={{ $value || undefined }}' } } },
			},
			{
				displayName: 'Min Price',
				name: 'londondrugsSearchMinPrice',
				type: 'number',
				default: 0,
				typeOptions: { minValue: 0, maxValue: 100000, numberPrecision: 2 },
				description:
					"Lowest price in Canadian dollars, up to 2 decimals (London Drugs' price filter), or 0 for no limit",
				routing: { request: { body: { min_price: '={{ $value || undefined }}' } } },
			},
			{
				displayName: 'Page',
				name: 'londondrugsSearchPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 250 },
				description: 'Page, 1 to 250',
				routing: { request: { body: { page: '={{ $value > 1 ? $value : undefined }}' } } },
			},
			{
				displayName: 'Page Size',
				name: 'londondrugsSearchPageSize',
				type: 'options',
				default: 16,
				options: [
					{ name: '16 (As London Drugs Shows Them)', value: 16 },
					{ name: '32', value: 32 },
					{ name: '48', value: 48 },
				],
				description: 'Results per page',
				routing: { request: { body: { page_size: '={{ $value === 16 ? undefined : $value }}' } } },
			},
			{
				displayName: 'Proudly Canadian Only',
				name: 'londondrugsSearchProudlyCanadian',
				type: 'boolean',
				default: false,
				description:
					"Whether to return only items in London Drugs' Proudly Canadian filter (Canadian Made, Canadian Designed and Product of Canada items)",
				routing: { request: { body: { proudly_canadian: '={{ $value || undefined }}' } } },
			},
			{
				displayName: 'Sort',
				name: 'londondrugsSearchSort',
				type: 'options',
				default: 'recommended',
				options: [
					{ name: 'Highest Rated', value: 'highest_rated' },
					{ name: 'Name: A to Z', value: 'name_a_z' },
					{ name: 'Name: Z to A', value: 'name_z_a' },
					{ name: 'Price: High to Low', value: 'price_high_to_low' },
					{ name: 'Price: Low to High', value: 'price_low_to_high' },
					{ name: "Recommended (London Drugs' Own Order)", value: 'recommended' },
				],
				description: 'The order of the items, as London Drugs sorts them',
				routing: {
					request: { body: { sort: '={{ $value === "recommended" ? undefined : $value }}' } },
				},
			},
		],
	},

	// -- Get Product --
	{
		displayName: 'Look Up By',
		name: 'londondrugsProductMode',
		type: 'options',
		default: 'product_code',
		options: [
			{ name: 'Product Code', value: 'product_code' },
			{ name: 'Product Link', value: 'url' },
		],
		displayOptions: show(['product']),
		description: 'A product code, or a product link on londondrugs.com',
	},
	{
		displayName: 'Product Code',
		name: 'londondrugsProductCode',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'M0011787',
		displayOptions: show(['product'], { londondrugsProductMode: ['product_code'] }),
		description:
			'A product code as a search row gives it: an L or M followed by 7 digits. M codes are items with options; L codes are one item or one variant.',
		routing: { request: { body: { product_code: TEXT } } },
	},
	{
		displayName: 'Product URL',
		name: 'londondrugsProductUrl',
		type: 'string',
		required: true,
		default: '',
		displayOptions: show(['product'], { londondrugsProductMode: ['url'] }),
		description:
			'A product link on londondrugs.com, as the URL of a search row gives it: a /products/<name>/p/<code> address',
		routing: { request: { body: { url: TEXT } } },
	},

	// -- Get Stores --
	{
		displayName: 'Find By',
		name: 'londondrugsStoresBy',
		type: 'options',
		default: 'all',
		options: [
			{ name: 'All Stores (Store Directory)', value: 'all' },
			{ name: 'Coordinates (Nearest First)', value: 'coordinates' },
			{ name: 'Province', value: 'province' },
		],
		displayOptions: show(['stores']),
		description:
			'Every store of the store directory, one province, or the stores near a latitude and longitude by distance (with hours, services and phones)',
	},
	{
		displayName: 'Latitude',
		name: 'londondrugsStoresLatitude',
		type: 'number',
		required: true,
		default: 0,
		typeOptions: { minValue: -90, maxValue: 90, numberPrecision: 6 },
		placeholder: '49.2827',
		displayOptions: show(['stores'], { londondrugsStoresBy: ['coordinates'] }),
		description: 'Latitude of a point in Canada, e.g. 49.2827 (downtown Vancouver)',
		routing: { request: { body: { latitude: '={{ $value }}' } } },
	},
	{
		displayName: 'Longitude',
		name: 'londondrugsStoresLongitude',
		type: 'number',
		required: true,
		default: 0,
		typeOptions: { minValue: -180, maxValue: 180, numberPrecision: 6 },
		placeholder: '-123.1207',
		displayOptions: show(['stores'], { londondrugsStoresBy: ['coordinates'] }),
		description: 'Longitude of the point (negative, west), e.g. -123.1207',
		routing: { request: { body: { longitude: '={{ $value }}' } } },
	},
	{
		displayName: 'Province',
		name: 'londondrugsStoresProvince',
		type: 'options',
		default: 'bc',
		options: [
			{ name: 'Alberta', value: 'ab' },
			{ name: 'British Columbia', value: 'bc' },
			{ name: 'Manitoba', value: 'mb' },
			{ name: 'Saskatchewan', value: 'sk' },
		],
		displayOptions: show(['stores'], { londondrugsStoresBy: ['province'] }),
		description: 'The province whose London Drugs stores to list, from the store directory',
		routing: { request: { body: { province: '={{ $value }}' } } },
	},
];
