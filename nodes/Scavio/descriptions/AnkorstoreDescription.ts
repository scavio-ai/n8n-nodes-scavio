import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['ankorstore'], operation, ...extra },
});

// Ankorstore (the European wholesale marketplace where independent shops buy from brands), 5 operations; the public
// view a visitor without an account sees. Search Products and Get Category Products 5 credits (typically 20-45 s), the
// rest 1; credits_used is the truth. Wholesale prices are not returned (signed-in retailers only). Every operation
// carries a 240s timeout.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 240000 },
});

const LANGUAGES = [
	{ name: 'English', value: 'en' },
	{ name: 'French', value: 'fr' },
	{ name: 'German', value: 'de' },
	{ name: 'Italian', value: 'it' },
	{ name: 'Spanish', value: 'es' },
];

const LINK_LANGUAGES = [{ name: "The Link's Language (Else English)", value: 'link' }, ...LANGUAGES];

const LANGUAGE_DESCRIPTION = 'Storefront language: names, descriptions, tags and category names come back in it when the brand provides them';

const language = (name: string, operation: string): INodeProperties => ({
	displayName: 'Language',
	name,
	type: 'options',
	default: 'en',
	options: LANGUAGES,
	displayOptions: show([operation]),
	routing: { request: { body: { language: '={{ $value === "en" ? undefined : $value }}' } } },
	description: LANGUAGE_DESCRIPTION,
});

const linkLanguage = (name: string, operation: string): INodeProperties => ({
	displayName: 'Language',
	name,
	type: 'options',
	default: 'link',
	options: LINK_LANGUAGES,
	displayOptions: show([operation]),
	routing: { request: { body: { language: '={{ $value === "link" ? undefined : $value }}' } } },
	description: LANGUAGE_DESCRIPTION,
});

const listingOptions = (name: string, operation: string, pageSize: number): INodeProperties => ({
	displayName: 'Additional Options',
	name,
	type: 'collection',
	placeholder: 'Add Option',
	default: {},
	displayOptions: show([operation]),
	options: [
		{
			displayName: 'Page',
			name: 'ankorstorePage',
			type: 'number',
			default: 1,
			typeOptions: { minValue: 1, maxValue: 100 },
			description: `Page, 1-100 (${pageSize} products a page)`,
			routing: { request: { body: { page: '={{ $value > 1 ? $value : undefined }}' } } },
		},
		{
			displayName: 'Visitor Country',
			name: 'ankorstoreCountry',
			type: 'options',
			default: 'GB',
			options: [
				{ name: 'France (EUR)', value: 'FR' },
				{ name: 'Germany (EUR)', value: 'DE' },
				{ name: 'Italy (EUR)', value: 'IT' },
				{ name: 'Spain (EUR)', value: 'ES' },
				{ name: 'United Kingdom (GBP)', value: 'GB' },
			],
			description:
				"The country the listing is shown for: prices follow it and only brands that ship there are listed. Left out, the language's home market is used.",
			routing: { request: { body: { country: '={{ $value }}' } } },
		},
	],
});

export const ankorstoreOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['ankorstore'] } },
		options: [
			{
				name: 'Get Brand',
				value: 'brand',
				action: 'Get an ankorstore brand',
				description: "One brand's public profile on Ankorstore by slug-ID or link",
				routing: request('/api/v1/ankorstore/brand'),
			},
			{
				name: 'Get Categories',
				value: 'categories',
				action: 'Get ankorstore categories',
				description: 'The shop tree of Ankorstore in one storefront language, up to 3 levels',
				routing: request('/api/v1/ankorstore/categories'),
			},
			{
				name: 'Get Category Products',
				value: 'category',
				action: 'Get ankorstore category products',
				description: "One category's products on Ankorstore for one visitor country, 99 a page",
				routing: request('/api/v1/ankorstore/category'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get an ankorstore product',
				description: 'One product of Ankorstore by link',
				routing: request('/api/v1/ankorstore/product'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search ankorstore products',
				description: 'Search the products of Ankorstore by keywords, in one storefront language',
				routing: request('/api/v1/ankorstore/search'),
			},
		],
		default: 'search',
	},
];

export const ankorstoreFields: INodeProperties[] = [
	// -- Search Products --
	{
		displayName: 'Keywords',
		name: 'ankorstoreQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'candle',
		displayOptions: show(['search']),
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
		description: "Keywords, as typed in Ankorstore's search box",
	},

	// -- Get Product --
	{
		displayName: 'Product Link',
		name: 'ankorstoreProductUrl',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'https://www.ankorstore.com/brand/small-foot-12652/wasserspielzeug-aufzieh-wal-1010892',
		displayOptions: show(['product']),
		routing: { request: { body: { url: '={{ String($value).trim() }}' } } },
		description: 'An Ankorstore product link (www, fr, de, es or it), as Search Products returns it for each product',
	},

	// -- Get Brand --
	{
		displayName: 'Brand Slug-ID or Link',
		name: 'ankorstoreBrand',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'small-foot-12652',
		displayOptions: show(['brand']),
		routing: { request: { body: { brand: '={{ String($value).trim() }}' } } },
		description: "The brand's slug-ID (the end of its Ankorstore brand link, e.g. small-foot-12652) or the link itself",
	},

	// -- Get Category Products --
	{
		displayName: 'Category Path',
		name: 'ankorstoreCategory',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'beauty-wellness-1279/fragrance-1281',
		displayOptions: show(['category']),
		routing: { request: { body: { category: '={{ String($value).trim() }}' } } },
		description: 'A category path from Get Categories in the same language (slugs are localized), a path starting with /shop or an Ankorstore shop link',
	},

	// -- Language --
	language('ankorstoreSearchLanguage', 'search'),
	language('ankorstoreCategoriesLanguage', 'categories'),
	linkLanguage('ankorstoreProductLanguage', 'product'),
	linkLanguage('ankorstoreBrandLanguage', 'brand'),
	linkLanguage('ankorstoreCategoryLanguage', 'category'),

	// -- Listing options --
	listingOptions('ankorstoreSearchOptions', 'search', 100),
	listingOptions('ankorstoreCategoryOptions', 'category', 99),
];
