import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['douglas'], operation, ...extra },
});

// Douglas (douglas.de, the Dusseldorf-based beauty retailer with about 1,960 stores in Europe),
// 10 operations on 15 storefronts. Credits: 1 per call, 2 on Italy (Find Stores and Get Store stay
// 1 there); Get Product with Variant EANs adds 1 per variant looked up (2 on Italy), up to 10;
// credits_used is the truth. Market (de default) on every operation. A listing page can take up to
// about 210 seconds, so every operation carries a 250s timeout.
// emptyBody: a base body {} so operations with only optional inputs still post JSON.
const request = (url: string, emptyBody = false) => ({
	request: { method: 'POST' as const, url, timeout: 250000, ...(emptyBody ? { body: {} } : {}) },
});

const trimmed = '={{ String($value).trim() || undefined }}';
const isUrl = '/^https?:/i.test(String($value).trim())';
const ALL_OPS = [
	'search',
	'category',
	'brand',
	'deals',
	'product',
	'stores',
	'store',
	'review-summary',
	'suggestions',
	'brands',
];

const byName = (a: INodeProperties, b: INodeProperties) =>
	a.displayName.localeCompare(b.displayName);
const sorted = (options: INodeProperties[]) => options.sort(byName);

const listOptions = (prefix: string): INodeProperties[] => [
	{
		displayName: 'Page',
		name: `${prefix}Page`,
		type: 'number',
		default: 1,
		typeOptions: { minValue: 1, maxValue: 200 },
		description: 'Page, 1-based (48 products a page)',
		routing: { request: { body: { page: '={{ $value === 1 ? undefined : $value }}' } } },
	},
	{
		displayName: 'Sort',
		name: `${prefix}Sort`,
		type: 'options',
		default: 'relevance',
		options: [
			{ name: 'Discount', value: 'discount' },
			{ name: 'Newest', value: 'newest' },
			{ name: 'Price: High to Low', value: 'price_desc' },
			{ name: 'Price: Low to High', value: 'price_asc' },
			{ name: 'Relevance', value: 'relevance' },
			{ name: 'Top Rated', value: 'top_rated' },
		],
		description:
			'Result order, where the storefront offers it (sorts lists what the page offers; sort_applied says what it answered)',
		routing: { request: { body: { sort: '={{ $value === "relevance" ? undefined : $value }}' } } },
	},
	{
		displayName: 'Brand Codes',
		name: `${prefix}BrandFilter`,
		type: 'string',
		default: '',
		placeholder: 'b0690',
		description: 'Only these brands: brand codes, comma-separated (e.g. b0690 DIOR, from Get Brands or a brand link)',
		routing: {
			request: {
				body: {
					brand_filter:
						'={{ String($value).trim() ? String($value).split(",").map(s => s.trim()).filter(Boolean) : undefined }}',
				},
			},
		},
	},
	{
		displayName: 'Sale Badge Only',
		name: `${prefix}SaleOnly`,
		type: 'boolean',
		default: false,
		description:
			"Whether to return only products with Douglas' own sale badge (SALE on Germany, the discount badge elsewhere). Not every reduced price carries it: was_price shows every reduction. Not offered on Switzerland.",
		routing: { request: { body: { sale_only: '={{ $value || undefined }}' } } },
	},
	{
		displayName: 'Filters (JSON)',
		name: `${prefix}Filters`,
		type: 'json',
		default: '',
		placeholder: '[{ "facet": "classificationClassName", "value": "Eau de Parfum" }]',
		description:
			'Any facet of an earlier response: a list of { facet, value } from facets[].facet and facets[].values[].value (e.g. classificationClassName, genderName, flagName). At most 10 values in all.',
		routing: {
			request: {
				body: {
					filters:
						'={{ typeof $value === "string" ? ($value.trim() ? JSON.parse($value) : undefined) : $value }}',
				},
			},
		},
	},
];

export const douglasOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['douglas'] } },
		options: [
			{
				name: 'Find Stores',
				value: 'stores',
				action: 'Find douglas stores',
				description: 'Douglas stores near a city or postcode on one storefront',
				routing: request('/api/v1/douglas/stores'),
			},
			{
				name: 'Get Brand Products',
				value: 'brand',
				action: 'Get douglas brand products',
				description: "One brand's products on Douglas",
				routing: request('/api/v1/douglas/brand'),
			},
			{
				name: 'Get Brands',
				value: 'brands',
				action: 'Get douglas brands',
				description: 'Every brand on one Douglas storefront',
				routing: request('/api/v1/douglas/brands', true),
			},
			{
				name: 'Get Category Products',
				value: 'category',
				action: 'Get douglas category products',
				description: 'One category of Douglas by path, code or link',
				routing: request('/api/v1/douglas/category'),
			},
			{
				name: 'Get Deals',
				value: 'deals',
				action: 'Get douglas deals',
				description: 'The deal lists of Douglas',
				routing: request('/api/v1/douglas/deals', true),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a douglas product',
				description: 'One product of Douglas',
				routing: request('/api/v1/douglas/product'),
			},
			{
				name: 'Get Review Summary',
				value: 'review-summary',
				action: 'Get a douglas review summary',
				description: "Douglas' own AI-generated summary of a product's customer reviews",
				routing: request('/api/v1/douglas/review-summary'),
			},
			{
				name: 'Get Store',
				value: 'store',
				action: 'Get a douglas store',
				description: 'One Douglas store by ID',
				routing: request('/api/v1/douglas/store'),
			},
			{
				name: 'Get Suggestions',
				value: 'suggestions',
				action: 'Get douglas suggestions',
				description: "Douglas' search suggestions for what a shopper has typed",
				routing: request('/api/v1/douglas/suggestions'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search douglas products',
				description: 'Search the products of Douglas by keywords',
				routing: request('/api/v1/douglas/search'),
			},
		],
		default: 'search',
	},
];

export const douglasFields: INodeProperties[] = [
	// -- Search Products --
	{
		displayName: 'Keywords',
		name: 'douglasQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'mascara',
		displayOptions: show(['search']),
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
		description: "Keywords, in the storefront's language",
	},

	// -- Get Category Products --
	{
		displayName: 'Category',
		name: 'douglasCategory',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'parfum/01',
		displayOptions: show(['category']),
		routing: { request: { body: { category: '={{ String($value).trim() }}' } } },
		description:
			'A category path ending in its code (parfum/01, make-up/lippen/lippenstift/030503), the code alone (01) or a category link',
	},

	// -- Get Brand Products --
	{
		displayName: 'Brand',
		name: 'douglasBrand',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'dior/b0690',
		displayOptions: show(['brand']),
		routing: { request: { body: { brand: '={{ String($value).trim() }}' } } },
		description: 'A brand code (b0690, from Get Brands), its path (dior/b0690) or a brand link',
	},

	// -- Get Product --
	{
		displayName: 'Product Code or URL',
		name: 'douglasProduct',
		type: 'string',
		required: true,
		default: '',
		placeholder: '5000005003',
		displayOptions: show(['product']),
		routing: {
			request: {
				body: {
					code: `={{ ${isUrl} ? undefined : String($value).trim() }}`,
					url: `={{ ${isUrl} ? String($value).trim() : undefined }}`,
				},
			},
		},
		description:
			"A Douglas product code (base_code, e.g. 5000005003, or a variant code, e.g. 289690) or a Douglas product link (its storefront sets the market).",
	},

	// -- Find Stores --
	{
		displayName: 'City or Postcode',
		name: 'douglasStoresQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'Berlin',
		displayOptions: show(['stores']),
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
		description: "A city or postcode: Douglas' own store finder places it",
	},

	// -- Get Store --
	{
		displayName: 'Store ID',
		name: 'douglasStoreId',
		type: 'string',
		required: true,
		default: '',
		placeholder: '00020475',
		displayOptions: show(['store']),
		routing: { request: { body: { store_id: '={{ String($value).trim() }}' } } },
		description: 'A Douglas store ID (store_id from Find Stores; leading zeros count)',
	},

	// -- Get Review Summary --
	{
		displayName: 'Base Product Code',
		name: 'douglasReviewCode',
		type: 'string',
		required: true,
		default: '',
		placeholder: '5000005003',
		displayOptions: show(['review-summary']),
		routing: { request: { body: { code: '={{ String($value).trim() }}' } } },
		description: 'A base product code (base_code from Get Product or a product list)',
	},

	// -- Get Suggestions --
	{
		displayName: 'Text',
		name: 'douglasSuggestionsQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'dior',
		displayOptions: show(['suggestions']),
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
		description: 'What a shopper has typed',
	},

	// -- Market --
	{
		displayName: 'Market',
		name: 'douglasMarket',
		type: 'options',
		default: 'de',
		options: [
			{ name: 'Austria', value: 'at' },
			{ name: 'Belgium (Dutch)', value: 'be-nl' },
			{ name: 'Belgium (French)', value: 'be-fr' },
			{ name: 'Czechia (CZK)', value: 'cz' },
			{ name: 'Germany', value: 'de' },
			{ name: 'Hungary (HUF)', value: 'hu' },
			{ name: 'Italy (2 Credits)', value: 'it' },
			{ name: 'Lithuania', value: 'lt' },
			{ name: 'Netherlands', value: 'nl' },
			{ name: 'Poland (PLN)', value: 'pl' },
			{ name: 'Romania (RON)', value: 'ro' },
			{ name: 'Slovakia', value: 'sk' },
			{ name: 'Spain', value: 'es' },
			{ name: 'Switzerland (French, CHF)', value: 'ch-fr' },
			{ name: 'Switzerland (German, CHF)', value: 'ch-de' },
		],
		displayOptions: show(ALL_OPS),
		routing: { request: { body: { market: '={{ $value === "de" ? undefined : $value }}' } } },
		description:
			"The Douglas storefront (EUR unless named). Names and texts come in its language; prices and assortment differ per storefront. Italy costs 2 credits (Find Stores and Get Store 1).",
	},

	// -- Additional Options --
	{
		displayName: 'Additional Options',
		name: 'douglasSearchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['search']),
		options: sorted(listOptions('douglasSearch')),
	},
	{
		displayName: 'Additional Options',
		name: 'douglasCategoryOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['category']),
		options: sorted(listOptions('douglasCategory')),
	},
	{
		displayName: 'Additional Options',
		name: 'douglasBrandOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['brand']),
		options: sorted(listOptions('douglasBrand')),
	},
	{
		displayName: 'Additional Options',
		name: 'douglasDealsOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['deals']),
		options: sorted([
			...listOptions('douglasDeals'),
			{
				displayName: 'Collection',
				name: 'douglasDealsCollection',
				type: 'options',
				default: 'sale',
				options: [
					{ name: 'Beauty Friday', value: 'beauty_friday' },
					{ name: 'Sale', value: 'sale' },
				],
				description:
					'The sale department, or the Beauty / Black Friday list while Douglas runs it. Not with a Category.',
				routing: { request: { body: { collection: '={{ $value === "sale" ? undefined : $value }}' } } },
			},
			{
				displayName: 'Category',
				name: 'douglasDealsCategory',
				type: 'string',
				default: '',
				placeholder: 'parfum/01',
				description:
					"Or any category (path, code or link): its products with Douglas' sale badge (not on Switzerland). Leave Collection on Sale.",
				routing: { request: { body: { category: trimmed } } },
			},
			{
				displayName: 'Include Promotions',
				name: 'douglasDealsPromotions',
				type: 'boolean',
				default: true,
				description:
					"Whether to also read the storefront's offers page (Germany, Austria, Switzerland and Poland link one)",
				routing: { request: { body: { include_promotions: '={{ $value === false ? false : undefined }}' } } },
			},
		]),
	},
	{
		displayName: 'Additional Options',
		name: 'douglasProductOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['product']),
		options: [
			{
				displayName: 'Variant EANs',
				name: 'douglasProductVariantsEan',
				type: 'boolean',
				default: false,
				description:
					"Whether to also look up each variant's EAN (one more call per variant, 1 credit each, 2 on Italy; up to 10)",
				routing: { request: { body: { variants_ean: '={{ $value || undefined }}' } } },
			},
		],
	},
	{
		displayName: 'Additional Options',
		name: 'douglasStoresOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['stores']),
		options: [
			{
				displayName: 'Page',
				name: 'douglasStoresPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 100 },
				description: 'Page, 1-based',
				routing: { request: { body: { page: '={{ $value === 1 ? undefined : $value }}' } } },
			},
			{
				displayName: 'Page Size',
				name: 'douglasStoresPageSize',
				type: 'number',
				default: 10,
				typeOptions: { minValue: 1, maxValue: 50 },
				description: 'Stores a page, 1-50',
				routing: { request: { body: { page_size: '={{ $value === 10 ? undefined : $value }}' } } },
			},
		],
	},
	{
		displayName: 'Additional Options',
		name: 'douglasSuggestionsOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['suggestions']),
		options: [
			{
				displayName: 'Max Products',
				name: 'douglasSuggestionsMax',
				type: 'number',
				default: 10,
				typeOptions: { minValue: 1, maxValue: 10 },
				description: 'Product suggestions to return, 1-10',
				routing: { request: { body: { max: '={{ $value === 10 ? undefined : $value }}' } } },
			},
		],
	},
	{
		displayName: 'Additional Options',
		name: 'douglasBrandsOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['brands']),
		options: [
			{
				displayName: 'Letter',
				name: 'douglasBrandsLetter',
				type: 'string',
				default: '',
				placeholder: 'D',
				description: 'Only brands under this letter (A-Z or #)',
				routing: { request: { body: { letter: trimmed } } },
			},
			{
				displayName: 'Name Contains',
				name: 'douglasBrandsQuery',
				type: 'string',
				default: '',
				placeholder: 'dior',
				description: 'Only brands whose name contains this (accents and case ignored)',
				routing: { request: { body: { query: trimmed } } },
			},
		],
	},
];
