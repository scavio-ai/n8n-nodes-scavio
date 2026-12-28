import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['autozone'], operation, ...extra },
});

// AutoZone (autozone.com, the US auto parts retailer), 12 operations. 1 credit each; 2 on
// Brazil Search Products, Brazil Get Product and Get Store Stock (Brazil only).
// United States on every operation; Brazil on Search, Get Product, Get Store Stock, Get
// Vehicles, Find Stores, Get Store and Get Categories; Mexico on Get Vehicles, Find Stores, Get
// Store and Get Categories only. Get Category Products, Get Brand Products, Get Reviews, Get
// Clearance and Get Rebates are US only and send no country. Lists are the first 24 results
// only (no paging). Brazil pages are slow and calls can queue behind the backend's concurrency
// limit, so every operation carries a 240s timeout, like HEMA.
// emptyBody: a base body {} so operations with only optional inputs still post JSON.
const request = (url: string, emptyBody = false) => ({
	request: { method: 'POST' as const, url, timeout: 240000, ...(emptyBody ? { body: {} } : {}) },
});

const sortOption: INodeProperties = {
	displayName: 'Sort',
	name: 'autozoneSort',
	type: 'options',
	default: 'relevance',
	options: [
		{ name: 'Price: High to Low', value: 'price_desc' },
		{ name: 'Price: Low to High', value: 'price_asc' },
		{ name: 'Relevance', value: 'relevance' },
	],
	description: "Result order (Relevance is AutoZone's own order, the default)",
	routing: { request: { body: { sort: '={{ $value === "relevance" ? undefined : $value }}' } } },
};

const filtersOption: INodeProperties = {
	displayName: 'Filters (JSON)',
	name: 'autozoneFilters',
	type: 'json',
	default: '',
	placeholder: '{ "position_name_s": "Front" }',
	description:
		"One facet: { facet: value }, with the key and value from an earlier response's facets list (e.g. position_name_s: Front, sub_brand_name_display_s: Duralast Gold). AutoZone's pages apply one at a time.",
	routing: {
		request: {
			body: {
				filters: '={{ $value ? (typeof $value === "string" ? JSON.parse($value) : $value) : undefined }}',
			},
		},
	},
};

const minPriceOption: INodeProperties = {
	displayName: 'Min Price',
	name: 'autozoneMinPrice',
	type: 'number',
	default: 0,
	typeOptions: { minValue: 0, numberPrecision: 2 },
	description: "Lowest price, in the market's currency (USD; BRL in Brazil)",
	routing: { request: { body: { min_price: '={{ $value || undefined }}' } } },
};

const maxPriceOption: INodeProperties = {
	displayName: 'Max Price',
	name: 'autozoneMaxPrice',
	type: 'number',
	default: 0,
	typeOptions: { minValue: 0, numberPrecision: 2 },
	description: "Highest price, in the market's currency",
	routing: { request: { body: { max_price: '={{ $value || undefined }}' } } },
};

const listOptions = [sortOption, filtersOption, minPriceOption, maxPriceOption];

const byName = (a: INodeProperties, b: INodeProperties) =>
	a.displayName.localeCompare(b.displayName);
const sorted = (options: INodeProperties[]) => options.sort(byName);

const listCollection = (name: string, operation: string, options: INodeProperties[]): INodeProperties => ({
	displayName: 'Additional Options',
	name,
	type: 'collection',
	placeholder: 'Add Option',
	default: {},
	displayOptions: show([operation]),
	options: sorted([...options]),
});

export const autozoneOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['autozone'] } },
		options: [
			{
				name: 'Find Stores',
				value: 'stores',
				action: 'Find autozone stores',
				description: "AutoZone's store directory in the United States",
				routing: request('/api/v1/autozone/stores', true),
			},
			{
				name: 'Get Brand Products',
				value: 'brand',
				action: 'Get autozone brand products',
				description: "One brand's products on AutoZone",
				routing: request('/api/v1/autozone/brand'),
			},
			{
				name: 'Get Categories',
				value: 'categories',
				action: 'Get autozone categories',
				description: "AutoZone's category menu",
				routing: request('/api/v1/autozone/categories', true),
			},
			{
				name: 'Get Category Products',
				value: 'category',
				action: 'Get autozone category products',
				description: "One AutoZone part type's products by path or link",
				routing: request('/api/v1/autozone/category'),
			},
			{
				name: 'Get Clearance',
				value: 'clearance',
				action: 'Get autozone clearance',
				description: "AutoZone's clearance list",
				routing: request('/api/v1/autozone/clearance', true),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get an autozone product',
				description: 'One AutoZone product in full by item ID or link',
				routing: request('/api/v1/autozone/product'),
			},
			{
				name: 'Get Rebates',
				value: 'rebates',
				action: 'Get autozone rebates',
				description: "AutoZone's current mail-in rebates",
				routing: request('/api/v1/autozone/rebates', true),
			},
			{
				name: 'Get Reviews',
				value: 'reviews',
				action: 'Get autozone reviews',
				description: 'Customer reviews of one AutoZone product, 10 a page (US only)',
				routing: request('/api/v1/autozone/reviews'),
			},
			{
				name: 'Get Store',
				value: 'store',
				action: 'Get an autozone store',
				description: 'One AutoZone store by slug or link',
				routing: request('/api/v1/autozone/store'),
			},
			{
				name: 'Get Store Stock (Brazil)',
				value: 'storeStock',
				action: 'Get autozone brazil store stock',
				description: 'Stock of one product at AutoZone stores in Brazil',
				routing: request('/api/v1/autozone/store-stock'),
			},
			{
				name: 'Get Vehicles',
				value: 'vehicles',
				action: 'Get autozone vehicles',
				description: "AutoZone's vehicle selector, one level at a time",
				routing: request('/api/v1/autozone/vehicles', true),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search autozone products',
				description: "Search AutoZone by keywords, an AutoZone part number or another brand's part number",
				routing: request('/api/v1/autozone/search'),
			},
		],
		default: 'category',
	},
];

export const autozoneFields: INodeProperties[] = [
	// -- Market --
	{
		displayName: 'Country',
		name: 'autozonePriceCountry',
		type: 'options',
		default: 'us',
		options: [
			{ name: 'Brazil (2 Credits)', value: 'br' },
			{ name: 'United States', value: 'us' },
		],
		displayOptions: show(['search'], {}),
		routing: { request: { body: { country: '={{ $value === "us" ? undefined : $value }}' } } },
		description:
			'United States (autozone.com, USD) or Brazil (autozone.com.br, BRL, Portuguese text, priced for store 7602 Sao Paulo). Mexico search is not offered.',
	},
	{
		displayName: 'Country',
		name: 'autozoneCountry',
		type: 'options',
		default: 'us',
		options: [
			{ name: 'Brazil', value: 'br' },
			{ name: 'Mexico', value: 'mx' },
			{ name: 'United States', value: 'us' },
		],
		displayOptions: show(['vehicles', 'stores', 'categories']),
		routing: { request: { body: { country: '={{ $value === "us" ? undefined : $value }}' } } },
		description: 'AutoZone United States (autozone.com), Brazil (autozone.com.br) or Mexico (autozone.com.mx)',
	},

	// -- Search Products --
	{
		displayName: 'Keyword or Part Number',
		name: 'autozoneQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'brake pads',
		displayOptions: show(['search']),
		routing: { request: { body: { query: '={{ $value }}' } } },
		description:
			"Keywords, an AutoZone part number (DG1210) or another brand's part number (PH3614, FL-820S). Brazil: Portuguese keywords (pastilha de freio).",
	},

	// -- Get Product, Get Reviews --
	{
		displayName: 'Product By',
		name: 'autozoneProductBy',
		type: 'options',
		default: 'id',
		options: [
			{ name: 'Item ID', value: 'id' },
			{ name: 'Product URL', value: 'url' },
		],
		displayOptions: show(['product', 'reviews', 'storeStock']),
		description: 'How to identify the product',
	},
	{
		displayName: 'Item ID',
		name: 'autozoneId',
		type: 'string',
		required: true,
		default: '',
		placeholder: '1399158',
		displayOptions: show(['product', 'reviews', 'storeStock'], { autozoneProductBy: ['id'] }),
		routing: { request: { body: { id: '={{ $value }}' } } },
		description: 'AutoZone item ID (the ID in items, the number at the end of the product link)',
	},
	{
		displayName: 'Product URL',
		name: 'autozoneProductUrl',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'https://www.autozone.com/p/duralast-floor-jack-d3thj/1399158',
		displayOptions: show(['product', 'reviews', 'storeStock'], { autozoneProductBy: ['url'] }),
		routing: { request: { body: { url: '={{ $value }}' } } },
		description: 'An AutoZone product link (its market is used)',
	},
	{
		displayName: 'Country',
		name: 'autozoneProductCountry',
		type: 'options',
		default: 'us',
		options: [
			{ name: 'Brazil (2 Credits)', value: 'br' },
			{ name: 'United States', value: 'us' },
		],
		displayOptions: show(['product'], { autozoneProductBy: ['id'] }),
		routing: { request: { body: { country: '={{ $value === "us" ? undefined : $value }}' } } },
		description: 'The market of the item ID. Mexico product is not offered.',
	},

	// -- Get Store Stock (Brazil) --
	{
		displayName: 'Store Number',
		name: 'autozoneStoreNumber',
		type: 'string',
		required: true,
		default: '',
		placeholder: '7602',
		displayOptions: show(['storeStock']),
		routing: { request: { body: { store_number: '={{ $value }}' } } },
		description: 'A Brazilian store number (Find Stores with Country Brazil, store_number)',
	},

	// -- Get Category Products --
	{
		displayName: 'Part Type Path',
		name: 'autozoneCategory',
		type: 'string',
		required: true,
		default: '',
		placeholder: '/brakes-and-traction-control/brake-pads',
		displayOptions: show(['category']),
		routing: { request: { body: { category: '={{ $value }}' } } },
		description: 'A part type path from Get Categories (children path with has_products true) or its AutoZone link',
	},
	{
		displayName: 'Vehicle Year',
		name: 'autozoneVehicleYear',
		type: 'number',
		default: 0,
		typeOptions: { minValue: 0, maxValue: 2100 },
		displayOptions: show(['category']),
		description: 'Optional: with Make and Model, only the parts that fit this vehicle (0 = every part)',
	},
	{
		displayName: 'Vehicle Make',
		name: 'autozoneVehicleMake',
		type: 'string',
		default: '',
		placeholder: 'Ford',
		displayOptions: show(['category']),
		description: 'The make as Get Vehicles lists it',
	},
	{
		displayName: 'Vehicle Model',
		name: 'autozoneVehicleModel',
		type: 'string',
		default: '',
		placeholder: 'F-150',
		displayOptions: show(['category']),
		routing: {
			request: {
				body: {
					vehicle:
						'={{ $parameter.autozoneVehicleYear && $parameter.autozoneVehicleMake && $value ? { year: $parameter.autozoneVehicleYear, make: $parameter.autozoneVehicleMake, model: $value } : undefined }}',
				},
			},
		},
		description:
			'The model as Get Vehicles lists it. An unknown make or model for that year is a not-found.',
	},

	// -- Get Brand Products --
	{
		displayName: 'Brand',
		name: 'autozoneBrand',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'duralast',
		displayOptions: show(['brand']),
		routing: { request: { body: { brand: '={{ $value }}' } } },
		description: 'A brand slug (duralast, duralast-gold, mobil-1) or its AutoZone link',
	},
	{
		displayName: 'Part Type Path',
		name: 'autozoneBrandCategory',
		type: 'string',
		default: '',
		placeholder: '/brakes-and-traction-control/brake-rotor',
		displayOptions: show(['brand']),
		routing: { request: { body: { category: '={{ $value || undefined }}' } } },
		description: "Optional: that brand's products in one part type",
	},

	// -- Get Vehicles --
	{
		displayName: 'Level',
		name: 'autozoneLevel',
		type: 'options',
		default: 'years',
		options: [
			{ name: 'Engines (US)', value: 'engines' },
			{ name: 'Makes', value: 'makes' },
			{ name: 'Models', value: 'models' },
			{ name: 'Submodels (US)', value: 'submodels' },
			{ name: 'Years', value: 'years' },
		],
		displayOptions: show(['vehicles']),
		routing: { request: { body: { level: '={{ $value === "years" ? undefined : $value }}' } } },
		description: 'Makes need a year; models a year and make ID; submodels and engines a year, make ID and model ID',
	},
	{
		displayName: 'Year',
		name: 'autozoneYear',
		type: 'number',
		required: true,
		default: 2018,
		typeOptions: { minValue: 1900, maxValue: 2100 },
		displayOptions: show(['vehicles'], { autozoneLevel: ['makes', 'models', 'submodels', 'engines'] }),
		routing: { request: { body: { year: '={{ $value }}' } } },
	},
	{
		displayName: 'Make ID',
		name: 'autozoneMakeId',
		type: 'number',
		required: true,
		default: 0,
		typeOptions: { minValue: 0 },
		displayOptions: show(['vehicles'], { autozoneLevel: ['models', 'submodels', 'engines'] }),
		routing: { request: { body: { make_id: '={{ $value }}' } } },
		description: 'The make ID from the makes level (makes[].make_id; 54 = Ford in the US)',
	},
	{
		displayName: 'Model ID',
		name: 'autozoneModelId',
		type: 'number',
		required: true,
		default: 0,
		typeOptions: { minValue: 0 },
		displayOptions: show(['vehicles'], { autozoneLevel: ['submodels', 'engines'] }),
		routing: { request: { body: { model_id: '={{ $value }}' } } },
		description: 'The model ID from the models level (models[].model_id; 666 = F-150 in the US)',
	},

	// -- Find Stores --
	{
		displayName: 'State',
		name: 'autozoneState',
		type: 'string',
		default: '',
		placeholder: 'tx',
		displayOptions: show(['stores']),
		routing: { request: { body: { state: '={{ $value || undefined }}' } } },
		description: 'Optional: a state from the states list (tx, vt, nuevo-leon, sao-paulo) lists its cities; empty lists the states',
	},
	{
		displayName: 'City',
		name: 'autozoneCity',
		type: 'string',
		default: '',
		placeholder: 'houston',
		displayOptions: show(['stores']),
		routing: { request: { body: { city: '={{ $value || undefined }}' } } },
		description: "Optional, with State: a city slug (cities[].city_slug) lists that city's stores",
	},

	// -- Get Store --
	{
		displayName: 'Store Slug or URL',
		name: 'autozoneStoreSlug',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'vt/barre/18-overlook-dr.html',
		displayOptions: show(['store']),
		routing: {
			request: {
				body: {
					slug: '={{ /^https?:\\/\\//.test($value) ? undefined : $value }}',
					url: '={{ /^https?:\\/\\//.test($value) ? $value : undefined }}',
				},
			},
		},
		description: 'A store slug from Find Stores (stores[].slug) or the store page link (its market is used)',
	},
	{
		displayName: 'Country',
		name: 'autozoneStoreCountry',
		type: 'options',
		default: 'us',
		options: [
			{ name: 'Brazil', value: 'br' },
			{ name: 'Mexico', value: 'mx' },
			{ name: 'United States', value: 'us' },
		],
		displayOptions: show(['store']),
		routing: {
			request: {
				body: {
					country: '={{ $value === "us" || /^https?:\\/\\//.test($parameter.autozoneStoreSlug) ? undefined : $value }}',
				},
			},
		},
		description: 'The market of the slug (ignored for a link)',
	},

	// -- Additional Options --
	listCollection('autozoneSearchOptions', 'search', [
		...listOptions,
		{
			displayName: 'Brand',
			name: 'autozoneSearchBrand',
			type: 'string',
			default: '',
			placeholder: 'Duralast Gold',
			description: 'A brand as facets lists it: the same as the brand facet filter',
			routing: { request: { body: { brand: '={{ $value || undefined }}' } } },
		},
	]),
	listCollection('autozoneCategoryOptions', 'category', listOptions),
	{
		displayName: 'Additional Options',
		name: 'autozoneReviewsOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['reviews']),
		options: sorted([
			{
				displayName: 'Page',
				name: 'autozoneReviewPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 1000 },
				description: 'Page (10 reviews a page; total_pages says how deep they go)',
				routing: { request: { body: { page: '={{ $value === 1 ? undefined : $value }}' } } },
			},
			{
				displayName: 'Sort',
				name: 'autozoneReviewSort',
				type: 'options',
				default: 'default',
				options: [
					{ name: 'Default', value: 'default' },
					{ name: 'Most Helpful', value: 'most_helpful' },
					{ name: 'Most Recent', value: 'most_recent' },
				],
				description: "Review order (AutoZone's default order unless set)",
				routing: { request: { body: { sort: '={{ $value === "default" ? undefined : $value }}' } } },
			},
			{
				displayName: 'Star Ratings',
				name: 'autozoneReviewStars',
				type: 'multiOptions',
				default: [],
				options: [
					{ name: '1 Star', value: 1 },
					{ name: '2 Stars', value: 2 },
					{ name: '3 Stars', value: 3 },
					{ name: '4 Stars', value: 4 },
					{ name: '5 Stars', value: 5 },
				],
				description: 'Only reviews with these star ratings',
				routing: { request: { body: { stars: '={{ $value && $value.length ? $value : undefined }}' } } },
			},
		]),
	},
];
