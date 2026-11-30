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

const SITE = "METRO / Makro (METRO AG's cash-and-carry wholesale online shops across Europe)";
const MARKETS =
	"Prices are shown to visitors in nl, es, bg, hu, kz, md, pl, ro, rs and ua, each in its own currency; fr shows non-food prices only; de, at, hr, cz, it, pt, sk and tr show prices to registered business customers only, so their answers carry the catalog with every price null (price_hidden_reason login_required).";
const STORE =
	'Prices and availability are per store (Makro Spain on 2026-11-30: 7.03 EUR gross at store 00001 Madrid, 6.79 at 00006 Tenerife with 0% VAT); store_id is the store the shop answered for. Without a store ID the shop uses its default store.';
const ITEM =
	'article_id, variant_number, name, brand, own_brand, food, image, URL, categories, availability and bundles (each pack with its EAN, stock status available / limited / unavailable and price: net, gross, VAT, list and strike-through price, unit price, deposit, price per unit, quantity tiers, promotions, labels)';
const LIST = `total, total_pages, has_more, count, items (${ITEM}), facets (brands with counts, diet types, certificates, promotion and own-brand counts) and result_categories`;
const NOT_COVERED = 'The shops have no reviews and no search suggestions; stock is a status, not units; leaflets and the METRO Markets marketplace are not covered.';
const BILL = 'Failed upstream calls and refused inputs are not charged; a not-found is charged.';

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
				description: `The category tree of one national shop of ${SITE} for one store: count, node_count and categories (ID, name, path for Get Category Products, children), 1 to 6 levels. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/metro/categories'),
			},
			{
				name: 'Get Category Products',
				value: 'category',
				action: 'Get metro makro category products',
				description: `One category's products on ${SITE} by path or link, at one store, 24 a page, with brand, promotion and own-brand filters and a price sort: ${LIST}. ${MARKETS} ${STORE} ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/metro/category'),
			},
			{
				name: 'Get Deals',
				value: 'deals',
				action: 'Get metro makro deals',
				description: `The articles on promotion at one store of ${SITE}, 24 a page, with the promotion detail per pack (promotion names, dates, tiers, quantity tiers, labels, strike-through prices): ${LIST}. Where prices are login-only every price and promotion detail is null. ${MARKETS} ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/metro/deals'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a metro makro product',
				description: `One article of ${SITE} in full at one store, by article ID or link: name, brand, categories, details, features (ingredients, allergens, storage, manufacturer), characteristics, nutrition, images, documents and every variant and pack with EANs, weights, dimensions and the store price. ${MARKETS} ${STORE} An article the shop does not have at the store is a charged 404. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/metro/product'),
			},
			{
				name: 'Get Recommendations',
				value: 'recommendations',
				action: 'Get metro makro recommendations',
				description: `The shop's "frequently bought together" articles for one article of ${SITE} at one store (up to 6), each with its packs, stock status and price. ${MARKETS} ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/metro/recommendations'),
			},
			{
				name: 'Get Store',
				value: 'store',
				action: 'Get a metro makro store',
				description: `One store of ${SITE} by number: name, address, time zone, the store's business contact block (phone, email, website) and opening hours. A store number the market does not have is a charged 404. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/metro/store'),
			},
			{
				name: 'Get Stores',
				value: 'stores',
				action: 'Get metro makro stores',
				description: `Every store of one national shop of ${SITE} (e.g. 37 in es, 102 in de): store_id (for every other operation), city, business phone and email, hours and store page. The street address is in Get Store. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/metro/stores'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search metro makro products',
				description: `Search one national shop of ${SITE} at one store, 24 a page, with brand, promotion, own-brand and category filters and a price sort: ${LIST}. A search with no match returns total 0. ${MARKETS} ${STORE} ${NOT_COVERED} ${BILL} Costs 1 credit.`,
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
