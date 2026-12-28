import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['dermstore'], operation, ...extra },
});

// Dermstore (dermstore.com, the US skincare and beauty retailer, shipping to the US and Canada),
// 7 operations, 1 credit each; credits_used is the truth. Country (us default, or ca in Dermstore's
// own CAD prices) on every operation. Calls can queue behind the backend's concurrency limit, so every
// operation carries a 240s timeout.
// emptyBody: a base body {} so operations with only optional inputs still post JSON.
const request = (url: string, emptyBody = false) => ({
	request: { method: 'POST' as const, url, timeout: 240000, ...(emptyBody ? { body: {} } : {}) },
});

const IS_URL = '/^https?:/i.test(String($value).trim())';
const ALL_OPS = ['search', 'list', 'product', 'suggestions', 'offers', 'brands', 'categories'];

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

const numberFilter = (displayName: string, name: string, field: string, maxValue: number, description: string): INodeProperties => ({
	displayName,
	name,
	type: 'number',
	default: 0,
	typeOptions: { minValue: 0, maxValue, numberPrecision: 2 },
	description,
	routing: { request: { body: { [field]: '={{ $value || undefined }}' } } },
});

const listOptions = (prefix: string): INodeProperties[] =>
	sorted([
		{
			displayName: 'Page',
			name: `${prefix}Page`,
			type: 'number',
			default: 1,
			typeOptions: { minValue: 1, maxValue: 10000 },
			description: 'Page (at most 10,000 positions: page x page size)',
			routing: { request: { body: { page: '={{ $value === 1 ? undefined : $value }}' } } },
		},
		{
			displayName: 'Page Size',
			name: `${prefix}PageSize`,
			type: 'number',
			default: 60,
			typeOptions: { minValue: 1, maxValue: 200 },
			description: 'Products per page, 1-200',
			routing: { request: { body: { page_size: '={{ $value === 60 ? undefined : $value }}' } } },
		},
		{
			displayName: 'Sort',
			name: `${prefix}Sort`,
			type: 'options',
			default: 'relevance',
			options: [
				{ name: 'Discount (Highest Percent Off First)', value: 'discount' },
				{ name: 'Name', value: 'name' },
				{ name: 'Newest', value: 'newest' },
				{ name: 'Popularity', value: 'popularity' },
				{ name: 'Price: High to Low', value: 'price_high' },
				{ name: 'Price: Low to High', value: 'price_low' },
				{ name: 'Relevance', value: 'relevance' },
			],
			description: "Result order (Dermstore's sort menu)",
			routing: { request: { body: { sort: '={{ $value === "relevance" ? undefined : $value }}' } } },
		},
		nameFilter('Brand', `${prefix}Brand`, 'brand', 'EltaMD', 'Brand as Dermstore names it, exact (facets option value)'),
		nameFilter('Skin Type', `${prefix}SkinType`, 'skin_type', 'Dry Skin', 'Skin type as Dermstore lists it'),
		nameFilter('Concern', `${prefix}Concern`, 'concern', 'Aging', 'Skin concern as Dermstore lists it'),
		nameFilter('SPF', `${prefix}Spf`, 'spf', 'SPF 30+', 'SPF band as Dermstore lists it'),
		nameFilter('Key Ingredient', `${prefix}KeyIngredient`, 'key_ingredient', 'Retinol', 'Key ingredient as Dermstore lists it'),
		nameFilter('Preference', `${prefix}Preference`, 'preference', 'Clean', 'Preference as Dermstore lists it (e.g. Clean, Vegan, Fragrance-Free)'),
		nameFilter('Gender', `${prefix}Gender`, 'gender', 'Female', 'Gender as Dermstore lists it'),
		numberFilter('Min Price', `${prefix}MinPrice`, 'min_price', 100000, "Lowest price in the market's currency (0: no minimum)"),
		numberFilter('Max Price', `${prefix}MaxPrice`, 'max_price', 100000, "Highest price in the market's currency (0: no maximum)"),
		numberFilter('Min Rating', `${prefix}MinRating`, 'min_rating', 5, 'Lowest average star rating, 1-5 (0: any)'),
		numberFilter('Min Discount', `${prefix}MinDiscount`, 'min_discount', 100, "Lowest percent off Dermstore's RRP (0: no minimum)"),
		numberFilter('Max Discount', `${prefix}MaxDiscount`, 'max_discount', 100, "Highest percent off Dermstore's RRP (0: no maximum)"),
		{
			displayName: 'Include Facets',
			name: `${prefix}IncludeFacets`,
			type: 'boolean',
			default: false,
			description: "Whether to also return Dermstore's filter counts for the results",
			routing: { request: { body: { include_facets: '={{ $value || undefined }}' } } },
		},
	]);

export const dermstoreOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['dermstore'] } },
		options: [
			{
				name: 'Get Brands',
				value: 'brands',
				action: 'Get dermstore brands',
				description: 'The A-Z brand directory of Dermstore, or one letter',
				routing: request('/api/v1/dermstore/brands', true),
			},
			{
				name: 'Get Categories',
				value: 'categories',
				action: 'Get dermstore categories',
				description: 'The category tree of Dermstore',
				routing: request('/api/v1/dermstore/categories', true),
			},
			{
				name: 'Get List Page',
				value: 'list',
				action: 'Get a dermstore list page',
				description: 'The products of any Dermstore list page by path or link',
				routing: request('/api/v1/dermstore/list'),
			},
			{
				name: 'Get Offers',
				value: 'offers',
				action: 'Get dermstore offers',
				description: 'The current offers of Dermstore',
				routing: request('/api/v1/dermstore/offers', true),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a dermstore product',
				description: 'One Dermstore product by SKU or link',
				routing: request('/api/v1/dermstore/product'),
			},
			{
				name: 'Get Suggestions',
				value: 'suggestions',
				action: 'Get dermstore search suggestions',
				description: 'Dermstore search-box suggestions for typed text',
				routing: request('/api/v1/dermstore/suggestions'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search dermstore products',
				description: 'Search the catalogue of Dermstore by keywords or a Dermstore SKU',
				routing: request('/api/v1/dermstore/search'),
			},
		],
		default: 'search',
	},
];

export const dermstoreFields: INodeProperties[] = [
	// -- Search Products --
	{
		displayName: 'Keywords or SKU',
		name: 'dermstoreQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'uv clear spf 46',
		displayOptions: show(['search']),
		routing: { request: { body: { q: '={{ String($value).trim() }}' } } },
		description:
			'Keywords or a Dermstore SKU. A keyword Dermstore maps to a page (e.g. sunscreen, retinol, eltamd) returns that page\'s products, reported in resolved_from.',
	},

	// -- Get List Page --
	{
		displayName: 'List Page Path or URL',
		name: 'dermstoreList',
		type: 'string',
		required: true,
		default: '',
		placeholder: '/brands/eltamd',
		displayOptions: show(['list']),
		routing: {
			request: {
				body: {
					path: `={{ ${IS_URL} ? undefined : String($value).trim() }}`,
					url: `={{ ${IS_URL} ? String($value).trim() : undefined }}`,
				},
			},
		},
		description:
			'A Dermstore list page path (e.g. /brands/eltamd, /skin-care, /sale, /shop/black-friday/30-off, /ingredient/retinol; paths come from Get Categories, Get Brands and Get Offers) or a dermstore.com/c/ link',
	},

	// -- Get Product --
	{
		displayName: 'Product SKU or URL',
		name: 'dermstoreProduct',
		type: 'string',
		required: true,
		default: '',
		placeholder: '11289609',
		displayOptions: show(['product']),
		routing: {
			request: {
				body: {
					sku: `={{ ${IS_URL} ? undefined : String($value).trim() }}`,
					url: `={{ ${IS_URL} ? String($value).trim() : undefined }}`,
				},
			},
		},
		description: 'A Dermstore SKU (sku from a search or list, or a variant sku) or a dermstore.com/p/ product link',
	},

	// -- Get Suggestions --
	{
		displayName: 'Text',
		name: 'dermstoreSuggestionsQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'eltamd',
		displayOptions: show(['suggestions']),
		routing: { request: { body: { q: '={{ String($value).trim() }}' } } },
		description: 'The text typed so far',
	},

	// -- Get Brands --
	{
		displayName: 'Letter',
		name: 'dermstoreBrandsLetter',
		type: 'string',
		default: '',
		placeholder: 'E',
		displayOptions: show(['brands']),
		routing: { request: { body: { letter: '={{ String($value).trim() || undefined }}' } } },
		description: 'Only brands under this letter (A-Z, or 0-9). Empty: every brand.',
	},

	// -- Country --
	{
		displayName: 'Country',
		name: 'dermstoreCountry',
		type: 'options',
		default: 'us',
		options: [
			{ name: 'Canada (CAD)', value: 'ca' },
			{ name: 'United States (USD)', value: 'us' },
		],
		displayOptions: show(ALL_OPS),
		routing: { request: { body: { country: '={{ $value === "us" ? undefined : $value }}' } } },
		description: "The market. Canada returns Dermstore's own Canadian dollar prices (not converted).",
	},

	// -- Additional Options --
	{
		displayName: 'Additional Options',
		name: 'dermstoreSearchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['search']),
		options: listOptions('dermstoreSearch'),
	},
	{
		displayName: 'Additional Options',
		name: 'dermstoreListOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['list']),
		options: listOptions('dermstoreList'),
	},
];
