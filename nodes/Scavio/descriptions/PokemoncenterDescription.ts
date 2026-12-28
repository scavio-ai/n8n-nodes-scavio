import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['pokemoncenter'], operation, ...extra },
});

// Pokemon Center (pokemoncenter.com: us, ca, gb, au, nz, de). 4 operations, 1 credit each, except Get Category on the
// US store, which is 2. credits_used is the truth. Every operation usually answers in 5 to 20 s and carries a 120s
// timeout. Country is sent only when not us; Language (de or en) only for Germany and only when not de. A link's market
// must agree with Country / Language. Sorts: relevance, price_asc, price_desc, newest, best_selling; the store's own
// order is sent as nothing. Filters are a JSON object, one value per filter. Get Category needs exactly one of Category
// Slug or Category URL; Get Product needs Product ID or Product URL. A queue page is an uncharged 503. The backend checks
// these (refused inputs: 400, not charged).
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 120000, body: {} },
});

const ALL = ['search', 'category', 'categories', 'product'];

const TEXT = '={{ String($value).trim() || undefined }}';
const JSON_OBJECT =
	'={{ (() => { const f = typeof $value === "string" ? JSON.parse($value || "{}") : $value; return f && Object.keys(f).length ? f : undefined; })() }}';

const gridOptions = (prefix: string): INodeProperties['options'] => [
	{
		displayName: 'Filters (JSON)',
		name: `${prefix}Filters`,
		type: 'json',
		default: '{}',
		description:
			'The store\'s own filters, one value each, from an earlier answer\'s facets: category, character, type, region, gender or size to an option value, and in_stock, legendary, mythical, starter or fossil to true, e.g. {"character": "Mr. Mime", "in_stock": true}.',
		routing: { request: { body: { filters: JSON_OBJECT } } },
	},
	{
		displayName: 'Max Price',
		name: `${prefix}MaxPrice`,
		type: 'number',
		default: 0,
		typeOptions: { minValue: 0, maxValue: 100000 },
		description: "Highest price in the store's currency, or 0 for no limit",
		routing: { request: { body: { max_price: '={{ $value || undefined }}' } } },
	},
	{
		displayName: 'Min Price',
		name: `${prefix}MinPrice`,
		type: 'number',
		default: 0,
		typeOptions: { minValue: 0, maxValue: 100000 },
		description: "Lowest price in the store's currency, or 0 for no limit",
		routing: { request: { body: { min_price: '={{ $value || undefined }}' } } },
	},
	{
		displayName: 'Page',
		name: `${prefix}Page`,
		type: 'number',
		default: 1,
		typeOptions: { minValue: 1, maxValue: 100 },
		description: 'Page, 1 to 100, of 32 items each',
		routing: { request: { body: { page: '={{ $value }}' } } },
	},
	{
		displayName: 'Sort',
		name: `${prefix}Sort`,
		type: 'options',
		default: 'store',
		options: [
			{ name: 'Best Selling', value: 'best_selling' },
			{ name: 'Newest', value: 'newest' },
			{ name: 'Price: High to Low', value: 'price_desc' },
			{ name: 'Price: Low to High', value: 'price_asc' },
			{ name: 'Relevance', value: 'relevance' },
			{ name: "Store's Own Order", value: 'store' },
		],
		description: "The store's own order is relevance, or newest first on New Releases",
		routing: { request: { body: { sort: '={{ $value === "store" ? undefined : $value }}' } } },
	},
];

export const pokemoncenterOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['pokemoncenter'] } },
		options: [
			{
				name: 'Get Categories',
				value: 'categories',
				action: 'Get pokemoncenter categories',
				description: "The store's main menu, in its language",
				routing: request('/api/v1/pokemoncenter/categories'),
			},
			{
				name: 'Get Category',
				value: 'category',
				action: 'Get a pokemoncenter category',
				description: 'One category by slug or link',
				routing: request('/api/v1/pokemoncenter/category'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a pokemoncenter product',
				description: 'One product by ID or link',
				routing: request('/api/v1/pokemoncenter/product'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search pokemoncenter products',
				description: 'What the store finds for the words typed, 32 items a page',
				routing: request('/api/v1/pokemoncenter/search'),
			},
		],
		default: 'search',
	},
];

export const pokemoncenterFields: INodeProperties[] = [
	// -- Market: every operation --
	{
		displayName: 'Country',
		name: 'pokemoncenterCountry',
		type: 'options',
		default: 'us',
		options: [
			{ name: 'Australia (AUD)', value: 'au' },
			{ name: 'Canada (CAD)', value: 'ca' },
			{ name: 'Germany (EUR)', value: 'de' },
			{ name: 'New Zealand (NZD)', value: 'nz' },
			{ name: 'United Kingdom (GBP)', value: 'gb' },
			{ name: 'United States (USD)', value: 'us' },
		],
		displayOptions: show(ALL),
		description:
			"The Pokémon Center store, which answers in its own currency and must match a link's store. Japan is a separate site and is not offered.",
		routing: { request: { body: { country: '={{ $value === "us" ? undefined : $value }}' } } },
	},
	{
		displayName: 'Language',
		name: 'pokemoncenterLanguage',
		type: 'options',
		default: 'de',
		options: [
			{ name: 'English', value: 'en' },
			{ name: 'German', value: 'de' },
		],
		displayOptions: show(ALL, { pokemoncenterCountry: ['de'] }),
		description: "German or English on the German store, which must match a link's language",
		routing: { request: { body: { language: '={{ $value === "de" ? undefined : $value }}' } } },
	},

	// -- Search Products --
	{
		displayName: 'Query',
		name: 'pokemoncenterSearchQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'pikachu',
		displayOptions: show(['search']),
		description: "Words typed into the store's search box, up to 100 characters",
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'pokemoncenterSearchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['search']),
		options: gridOptions('pokemoncenterSearch'),
	},

	// -- Get Category --
	{
		displayName: 'Category Slug',
		name: 'pokemoncenterCategorySlug',
		type: 'string',
		default: '',
		placeholder: 'trading-card-game',
		displayOptions: show(['category']),
		description: 'A category as Get Categories lists it (its slug), given instead of a category URL',
		routing: { request: { body: { slug: TEXT } } },
	},
	{
		displayName: 'Category URL',
		name: 'pokemoncenterCategoryUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.pokemoncenter.com/category/plush',
		displayOptions: show(['category']),
		description:
			'Or a category link; it picks the store (a Country other than United States must match it), and its filters, sort and page are read from it and must not be set again below',
		routing: { request: { body: { url: TEXT } } },
	},
	{
		displayName: 'Additional Options',
		name: 'pokemoncenterCategoryOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['category']),
		options: gridOptions('pokemoncenterCategory'),
	},

	// -- Get Product --
	{
		displayName: 'Product ID',
		name: 'pokemoncenterProductId',
		type: 'string',
		default: '',
		placeholder: '72-10815-101',
		displayOptions: show(['product']),
		description: 'A product ID as a search row gives it, the code in a product link, given instead of a product URL',
		routing: { request: { body: { id: TEXT } } },
	},
	{
		displayName: 'Product URL',
		name: 'pokemoncenterProductUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.pokemoncenter.com/product/72-10815-101/pikachu-30th-celebration-plush-key-chain',
		displayOptions: show(['product']),
		description: 'Or a product link on pokemoncenter.com; the link picks the store, and a Country other than United States must match it',
		routing: { request: { body: { url: TEXT } } },
	},
];
