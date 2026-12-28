import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['metro'], operation, ...extra },
});

// METRO / Makro (METRO AG's cash-and-carry wholesale online shops across Europe), 8 operations, 1 credit each;
// credits_used is the truth. One national shop per request (country, required, 19 markets). Prices are per store.
// Every operation carries a 120s timeout.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 120000 },
});

const ALL_OPS = ['search', 'product', 'category', 'categories', 'deals', 'stores', 'store', 'recommendations'];
const STORE_OPTIONAL_OPS = ['search', 'product', 'category', 'categories', 'deals', 'recommendations'];
const ARTICLE_OPS = ['product', 'recommendations'];

const listingOptions = (name: string, operation: string, withPromotion: boolean, withCategory: boolean): INodeProperties => ({
	displayName: 'Additional Options',
	name,
	type: 'collection',
	placeholder: 'Add Option',
	default: {},
	displayOptions: show([operation]),
	options: [
		{
			displayName: 'Brand',
			name: 'metroBrand',
			type: 'string',
			default: '',
			placeholder: 'RIOBA',
			description: 'One brand, as facets.brands[].name lists it',
			routing: { request: { body: { brand: '={{ String($value).trim() || undefined }}' } } },
		},
		...(withCategory
			? [
					{
						displayName: 'Category Path',
						name: 'metroCategoryFilter',
						type: 'string' as const,
						default: '',
						placeholder: 'vers/agf',
						description: 'Limit to a category path (categories[].path of Get Categories)',
						routing: { request: { body: { category: '={{ String($value).trim() || undefined }}' } } },
					},
				]
			: []),
		{
			displayName: 'Own Brand',
			name: 'metroOwnBrand',
			type: 'options',
			default: 'any',
			options: [
				{ name: 'Any Brand', value: 'any' },
				{ name: 'METRO / Makro Own Brands Only', value: 'true' },
				{ name: 'Other Brands Only', value: 'false' },
			],
			description: 'METRO / Makro own brands (METRO Chef, aro, ...) or other brands',
			routing: { request: { body: { own_brand: '={{ $value === "any" ? undefined : $value === "true" }}' } } },
		},
		{
			displayName: 'Page',
			name: 'metroPage',
			type: 'number',
			default: 1,
			typeOptions: { minValue: 1, maxValue: 200 },
			description: 'Page, 1-200 (24 products a page); total_pages says how deep the list goes',
			routing: { request: { body: { page: '={{ $value > 1 ? $value : undefined }}' } } },
		},
		...(withPromotion
			? [
					{
						displayName: 'Promotion Only',
						name: 'metroPromotion',
						type: 'boolean' as const,
						default: false,
						description: 'Whether to return only articles on promotion at the store',
						routing: { request: { body: { promotion: '={{ $value ? true : undefined }}' } } },
					},
				]
			: []),
		{
			displayName: 'Sort',
			name: 'metroSort',
			type: 'options',
			default: 'relevance',
			options: [
				{ name: 'Price, Lowest First', value: 'price_asc' },
				{ name: 'Relevance', value: 'relevance' },
			],
			description: 'Price sort is not offered where prices are login-only',
			routing: { request: { body: { sort: '={{ $value === "relevance" ? undefined : $value }}' } } },
		},
	],
});

export const metroOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['metro'] } },
		options: [
			{
				name: 'Get Categories',
				value: 'categories',
				action: 'Get metro makro categories',
				description: 'The category tree of one national shop of METRO / Makro for one store',
				routing: request('/api/v1/metro/categories'),
			},
			{
				name: 'Get Category Products',
				value: 'category',
				action: 'Get metro makro category products',
				description: "One category's products on METRO / Makro by path or link, at one store, 24 a page",
				routing: request('/api/v1/metro/category'),
			},
			{
				name: 'Get Deals',
				value: 'deals',
				action: 'Get metro makro deals',
				description: 'The articles on promotion at one store of METRO / Makro, 24 a page',
				routing: request('/api/v1/metro/deals'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a metro makro product',
				description: 'One METRO / Makro article at one store',
				routing: request('/api/v1/metro/product'),
			},
			{
				name: 'Get Recommendations',
				value: 'recommendations',
				action: 'Get metro makro recommendations',
				description: 'Articles frequently bought together with one article',
				routing: request('/api/v1/metro/recommendations'),
			},
			{
				name: 'Get Store',
				value: 'store',
				action: 'Get a metro makro store',
				description: 'One store of METRO / Makro by number',
				routing: request('/api/v1/metro/store'),
			},
			{
				name: 'Get Stores',
				value: 'stores',
				action: 'Get metro makro stores',
				description: 'Every store of one national shop of METRO / Makro',
				routing: request('/api/v1/metro/stores'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search metro makro products',
				description: 'Search one national shop of METRO / Makro at one store, 24 a page',
				routing: request('/api/v1/metro/search'),
			},
		],
		default: 'search',
	},
];

export const metroFields: INodeProperties[] = [
	// -- Market: every operation --
	{
		displayName: 'Market',
		name: 'metroCountry',
		type: 'options',
		required: true,
		default: 'nl',
		options: [
			{ name: 'Austria (Catalog Only)', value: 'at' },
			{ name: 'Bulgaria (EUR)', value: 'bg' },
			{ name: 'Croatia (Catalog Only)', value: 'hr' },
			{ name: 'Czechia (Catalog Only)', value: 'cz' },
			{ name: 'France (Non-Food Prices Only)', value: 'fr' },
			{ name: 'Germany (Catalog Only)', value: 'de' },
			{ name: 'Hungary (HUF)', value: 'hu' },
			{ name: 'Italy (Catalog Only)', value: 'it' },
			{ name: 'Kazakhstan (KZT)', value: 'kz' },
			{ name: 'Moldova (MDL)', value: 'md' },
			{ name: 'Netherlands (EUR)', value: 'nl' },
			{ name: 'Poland (PLN)', value: 'pl' },
			{ name: 'Portugal (Catalog Only)', value: 'pt' },
			{ name: 'Romania (RON)', value: 'ro' },
			{ name: 'Serbia (RSD)', value: 'rs' },
			{ name: 'Slovakia (Catalog Only)', value: 'sk' },
			{ name: 'Spain (EUR)', value: 'es' },
			{ name: 'Turkey (Catalog Only)', value: 'tr' },
			{ name: 'Ukraine (UAH)', value: 'ua' },
		],
		displayOptions: show(ALL_OPS),
		routing: { request: { body: { country: '={{ $value }}' } } },
		description: 'The national shop. Catalog-only markets show prices to registered business customers only, so every price comes back null.',
	},

	// -- Search Products --
	{
		displayName: 'Search Text',
		name: 'metroQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'koffie',
		displayOptions: show(['search']),
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
		description: "Search text, up to 200 characters; the market's language works best (koffie, cafe, kawa)",
	},

	// -- Get Product / Get Recommendations --
	{
		displayName: 'Look Up By',
		name: 'metroLookupBy',
		type: 'options',
		default: 'article_id',
		options: [
			{ name: 'Article ID', value: 'article_id' },
			{ name: 'Product Link', value: 'url' },
		],
		displayOptions: show(ARTICLE_OPS),
		description: 'Whether the value is an article ID (items[].article_id) or a product link of the market\'s shop',
	},
	{
		displayName: 'Article ID or Link',
		name: 'metroArticle',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'BTY-X13731',
		displayOptions: show(ARTICLE_OPS),
		routing: {
			request: {
				body: {
					article_id: '={{ $parameter["metroLookupBy"] === "url" ? undefined : String($value).trim() }}',
					url: '={{ $parameter["metroLookupBy"] === "url" ? String($value).trim() : undefined }}',
				},
			},
		},
		description: 'An article ID as the shop writes it (e.g. BTY-X13731), or a product link such as https://producten.makro.nl/shop/pv/BTY-X13731/0032/0021',
	},

	// -- Get Category Products --
	{
		displayName: 'Category Path',
		name: 'metroCategory',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'frescos/carne',
		displayOptions: show(['category']),
		routing: { request: { body: { category: '={{ String($value).trim() }}' } } },
		description: "A category path (categories[].path of Get Categories, e.g. vers/agf or frescos/carne) or a category link of the market's shop",
	},

	// -- Get Store --
	{
		displayName: 'Store ID',
		name: 'metroStoreIdRequired',
		type: 'string',
		required: true,
		default: '',
		placeholder: '00001',
		displayOptions: show(['store']),
		routing: { request: { body: { store_id: '={{ String($value).trim() }}' } } },
		description: 'A store number of the market (stores[].store_id of Get Stores)',
	},

	// -- Store ID: optional --
	{
		displayName: 'Store ID',
		name: 'metroStoreId',
		type: 'string',
		default: '',
		placeholder: '00001',
		displayOptions: show(STORE_OPTIONAL_OPS),
		routing: { request: { body: { store_id: '={{ String($value).trim() || undefined }}' } } },
		description: "A store number of the market (stores[].store_id of Get Stores). Leave empty for the shop's default store. Prices and availability are per store.",
	},

	// -- Get Categories: depth --
	{
		displayName: 'Depth',
		name: 'metroDepth',
		type: 'number',
		default: 3,
		typeOptions: { minValue: 1, maxValue: 6 },
		displayOptions: show(['categories']),
		routing: { request: { body: { depth: '={{ $value === 3 ? undefined : $value }}' } } },
		description: 'Levels to return, 1-6 (6 is the whole tree)',
	},

	// -- Get Recommendations: pack --
	{
		displayName: 'Pack Number',
		name: 'metroBundle',
		type: 'string',
		default: '',
		placeholder: '0021',
		displayOptions: show(['recommendations']),
		routing: { request: { body: { bundle: '={{ String($value).trim() || undefined }}' } } },
		description: 'A pack of the article (bundles[].bundle_number, 4 digits). Leave empty for its first pack.',
	},

	// -- Listing options --
	listingOptions('metroSearchOptions', 'search', true, true),
	listingOptions('metroCategoryOptions', 'category', true, false),
	listingOptions('metroDealsOptions', 'deals', false, true),
];
