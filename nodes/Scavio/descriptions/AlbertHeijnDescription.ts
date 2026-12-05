import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['albertheijn'], operation, ...extra },
});

// Albert Heijn (ah.nl, the Netherlands, country nl; ah.be, Belgium, country be; Dutch, EUR), 8 operations. Credits: 1 credit a call; credits_used is the truth. Every operation carries a 180s timeout.
// emptyBody: a base body {} so operations with only optional inputs still post JSON.
const request = (url: string, emptyBody = false) => ({
	request: { method: 'POST' as const, url, timeout: 180000, ...(emptyBody ? { body: {} } : {}) },
});

const BILL = 'Failed calls and refused inputs are not charged; a not-found is charged.';

export const albertheijnOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['albertheijn'] } },
		options: [
			{
				name: 'Find Stores',
				value: 'stores',
				action: 'Find albert heijn stores',
				description: `Albert Heijn: Every store in a city or town: format, address, opening days. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/albertheijn/stores'),
			},
			{
				name: 'Get Bonus Group Products',
				value: 'bonus-group',
				action: 'Get albert heijn bonus group products',
				description: `Albert Heijn: The products in one Bonus promotion. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/albertheijn/bonus-group', true),
			},
			{
				name: 'Get Bonus Offers',
				value: 'bonus',
				action: 'Get albert heijn bonus offers',
				description: `Albert Heijn: The weekly Bonus offers, this week or next, by Bonus category. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/albertheijn/bonus', true),
			},
			{
				name: 'Get Categories',
				value: 'categories',
				action: 'Get albert heijn categories',
				description: `Albert Heijn: The top-level categories with product counts. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/albertheijn/categories', true),
			},
			{
				name: 'Get Category Products',
				value: 'category',
				action: 'Get albert heijn category products',
				description: `Albert Heijn: One category's products, with sort and paging. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/albertheijn/category', true),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a albert heijn product',
				description: `Albert Heijn: One product: price, was price and member price as shown, nutrition, ingredients, allergens. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/albertheijn/product', true),
			},
			{
				name: 'Get Store',
				value: 'store',
				action: 'Get a albert heijn store',
				description: `Albert Heijn: One store: address, phone, opening days, services. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/albertheijn/store', true),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search albert heijn products',
				description: `Albert Heijn: Search products with brand, diet, allergy, Nutri-Score, price, category and Bonus filters. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/albertheijn/search'),
			},
		],
		default: 'search',
	},
];

export const albertheijnFields: INodeProperties[] = [
	{
		displayName: 'Country',
		name: 'albertheijnCountry',
		type: 'options',
		default: 'nl',
		options: [
			{ name: 'Belgium (ah.be)', value: 'be' },
			{ name: 'Netherlands (ah.nl)', value: 'nl' },
		],
		displayOptions: show([
			'search',
			'product',
			'bonus',
			'bonus-group',
			'categories',
			'category',
			'stores',
			'store',
		]),
		description:
			'Nl (default): Albert Heijn Netherlands, ah.nl. be: Albert Heijn Belgium, ah.be. Both in Dutch with prices in EUR; prices, Bonus offers and promotion IDs differ per market. 1 credit a call.',
		routing: { request: { body: { country: '={{ $value === "nl" ? undefined : $value }}' } } },
	},

	// -- Search Products --
	{
		displayName: 'Query',
		name: 'albertheijnSearchQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'melk',
		displayOptions: show(['search']),
		description: "Search text, as typed in the shop's search box (Dutch product names work best)",
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'albertheijnSearchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['search']),
		options: [
			{
				displayName: 'Allergy',
				name: 'albertheijnSearchAllergy',
				type: 'string',
				default: '',
				placeholder: 'zonder-gluten',
				description:
					'Allergy filter (e.g. zonder-gluten, zonder-lactose): one value as facets returns it (facets[].values[].value)',
				routing: { request: { body: { allergy: '={{ String($value).trim() || undefined }}' } } },
			},
			{
				displayName: 'Bonus Only',
				name: 'albertheijnSearchBonus',
				type: 'boolean',
				default: false,
				description:
					'Whether to send bonus = true. true: keep the products with a Bonus offer this week.',
				routing: { request: { body: { bonus: '={{ $value }}' } } },
			},
			{
				displayName: 'Brand',
				name: 'albertheijnSearchBrand',
				type: 'string',
				default: '',
				placeholder: 'la-palma',
				description: 'Brand filter: one value as facets returns it (facets[].values[].value)',
				routing: { request: { body: { brand: '={{ String($value).trim() || undefined }}' } } },
			},
			{
				displayName: 'Category ID',
				name: 'albertheijnSearchCategoryId',
				type: 'number',
				default: 0,
				description: 'Product type filter: a facets Soort value (a category ID)',
				routing: { request: { body: { category_id: '={{ $value }}' } } },
			},
			{
				displayName: 'Diet',
				name: 'albertheijnSearchDiet',
				type: 'string',
				default: '',
				placeholder: 'biologisch',
				description:
					'Diet filter (e.g. biologisch, vegetarisch, laag-suiker): one value as facets returns it (facets[].values[].value)',
				routing: { request: { body: { diet: '={{ String($value).trim() || undefined }}' } } },
			},
			{
				displayName: 'Nutri-Score',
				name: 'albertheijnSearchNutriScore',
				type: 'options',
				default: 'a',
				options: [
					{ name: 'A', value: 'a' },
					{ name: 'B', value: 'b' },
					{ name: 'C', value: 'c' },
					{ name: 'D', value: 'd' },
					{ name: 'E', value: 'e' },
				],
				description: 'Nutri-Score filter: a to e',
				routing: { request: { body: { nutri_score: '={{ $value }}' } } },
			},
			{
				displayName: 'Page',
				name: 'albertheijnSearchPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 100 },
				description:
					'Page (default 1), 36 products a page; total_pages says how deep the list goes',
				routing: { request: { body: { page: '={{ $value }}' } } },
			},
			{
				displayName: 'Price Range',
				name: 'albertheijnSearchPriceRange',
				type: 'string',
				default: '',
				placeholder: '[100,200)',
				description:
					'Price band as facets returns it, in euro cents: "[100,200)" is 1.00 to 2.00 EUR',
				routing: {
					request: { body: { price_range: '={{ String($value).trim() || undefined }}' } },
				},
			},
			{
				displayName: 'Sort',
				name: 'albertheijnSearchSort',
				type: 'options',
				default: 'RELEVANCE',
				options: [
					{ name: 'Calories: Low to High', value: 'CALORIES_LOW_HIGH' },
					{ name: 'Carbohydrate: Low to High', value: 'CARBOHYDRATE_LOW_HIGH' },
					{ name: 'Fat: Low to High', value: 'FAT_LOW_HIGH' },
					{ name: 'Fiber: High to Low', value: 'FIBER_HIGH_LOW' },
					{ name: 'Nutri-Score: A to E', value: 'NUTRI_SCORE_A_E' },
					{ name: 'Price: High to Low', value: 'PRICE_HIGH_LOW' },
					{ name: 'Price: Low to High', value: 'PRICE_LOW_HIGH' },
					{ name: 'Protein: High to Low', value: 'PROTEIN_HIGH_LOW' },
					{ name: 'Relevance', value: 'RELEVANCE' },
					{ name: 'Salt: Low to High', value: 'SALT_LOW_HIGH' },
					{ name: 'Sugar: Low to High', value: 'SUGAR_LOW_HIGH' },
				],
				description:
					"The shop's own orders: RELEVANCE (default), PRICE_LOW_HIGH, PRICE_HIGH_LOW, NUTRI_SCORE_A_E, CALORIES_LOW_HIGH, SUGAR_LOW_HIGH, CARBOHYDRATE_LOW_HIGH, FAT_LOW_HIGH, SALT_LOW_HIGH, PROTEIN_HIGH_LOW, FIBER_HIGH_LOW",
				routing: { request: { body: { sort: '={{ $value }}' } } },
			},
		],
	},

	// -- Get Product --
	{
		displayName: 'Product ID',
		name: 'albertheijnProductProductId',
		type: 'string',
		default: '',
		placeholder: 'wi441199',
		displayOptions: show(['product']),
		description: 'An Albert Heijn product ID (items[].product_id, e.g. wi441199)',
		routing: { request: { body: { product_id: '={{ String($value).trim() || undefined }}' } } },
	},
	{
		displayName: 'Link',
		name: 'albertheijnProductUrl',
		type: 'string',
		default: '',
		displayOptions: show(['product']),
		description:
			'Or a product link: https://www.ah.nl/producten/product/wi&lt;ID&gt;/&lt;name&gt; (or ah.be). A link with its name answers faster than an ID alone.',
		routing: { request: { body: { url: '={{ String($value).trim() || undefined }}' } } },
	},

	// -- Get Bonus Offers --
	{
		displayName: 'Additional Options',
		name: 'albertheijnBonusOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['bonus']),
		options: [
			{
				displayName: 'Category',
				name: 'albertheijnBonusCategory',
				type: 'string',
				default: '',
				placeholder: 'kaas',
				description: 'Keep one Bonus category (categories[].ID, e.g. kaas, ETOS, GALL)',
				routing: { request: { body: { category: '={{ String($value).trim() || undefined }}' } } },
			},
			{
				displayName: 'Week',
				name: 'albertheijnBonusWeek',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 53 },
				description:
					'Bonus week number (bonus_periods[].week): the current week by default; the shop also shows next week from midweek',
				routing: { request: { body: { week: '={{ $value }}' } } },
			},
		],
	},

	// -- Get Bonus Group Products --
	{
		displayName: 'Promotion ID',
		name: 'albertheijnBonusGroupPromotionId',
		type: 'string',
		default: '',
		placeholder: '833037',
		displayOptions: show(['bonus-group']),
		description:
			'A Bonus promotion ID (bonus promotions[].promotion_id; some carry a leading minus, e.g. -22728). IDs are per market.',
		routing: { request: { body: { promotion_id: '={{ String($value).trim() || undefined }}' } } },
	},
	{
		displayName: 'Link',
		name: 'albertheijnBonusGroupUrl',
		type: 'string',
		default: '',
		displayOptions: show(['bonus-group']),
		description: 'Or a Bonus group link: https://www.ah.nl/bonus/groep/&lt;ID&gt; (or ah.be)',
		routing: { request: { body: { url: '={{ String($value).trim() || undefined }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'albertheijnBonusGroupOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['bonus-group']),
		options: [
			{
				displayName: 'Week',
				name: 'albertheijnBonusGroupWeek',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 53 },
				description: 'The Bonus week the promotion belongs to (default: the current week)',
				routing: { request: { body: { week: '={{ $value }}' } } },
			},
		],
	},

	// -- Get Categories --

	// -- Get Category Products --
	{
		displayName: 'Category ID',
		name: 'albertheijnCategoryCategoryId',
		type: 'number',
		default: 0,
		placeholder: '6401',
		displayOptions: show(['category']),
		description: 'A category ID from categories[] or subcategories[]',
		routing: { request: { body: { category_id: '={{ $value || undefined }}' } } },
	},
	{
		displayName: 'Slug',
		name: 'albertheijnCategorySlug',
		type: 'string',
		default: '',
		placeholder: 'groente-aardappelen',
		displayOptions: show(['category']),
		description:
			"That category's slug, exactly as categories[] or subcategories[] gives it (a wrong slug is a not-found)",
		routing: { request: { body: { slug: '={{ String($value).trim() || undefined }}' } } },
	},
	{
		displayName: 'Link',
		name: 'albertheijnCategoryUrl',
		type: 'string',
		default: '',
		displayOptions: show(['category']),
		description:
			'Or a category link: https://www.ah.nl/producten/&lt;ID&gt;/&lt;slug&gt; (or ah.be)',
		routing: { request: { body: { url: '={{ String($value).trim() || undefined }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'albertheijnCategoryOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['category']),
		options: [
			{
				displayName: 'Page',
				name: 'albertheijnCategoryPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 100 },
				description:
					'Page (default 1), 36 products a page; total_pages says how deep the list goes',
				routing: { request: { body: { page: '={{ $value }}' } } },
			},
			{
				displayName: 'Sort',
				name: 'albertheijnCategorySort',
				type: 'options',
				default: 'RELEVANCE',
				options: [
					{ name: 'Calories: Low to High', value: 'CALORIES_LOW_HIGH' },
					{ name: 'Carbohydrate: Low to High', value: 'CARBOHYDRATE_LOW_HIGH' },
					{ name: 'Fat: Low to High', value: 'FAT_LOW_HIGH' },
					{ name: 'Fiber: High to Low', value: 'FIBER_HIGH_LOW' },
					{ name: 'Nutri-Score: A to E', value: 'NUTRI_SCORE_A_E' },
					{ name: 'Price: High to Low', value: 'PRICE_HIGH_LOW' },
					{ name: 'Price: Low to High', value: 'PRICE_LOW_HIGH' },
					{ name: 'Protein: High to Low', value: 'PROTEIN_HIGH_LOW' },
					{ name: 'Relevance', value: 'RELEVANCE' },
					{ name: 'Salt: Low to High', value: 'SALT_LOW_HIGH' },
					{ name: 'Sugar: Low to High', value: 'SUGAR_LOW_HIGH' },
				],
				description:
					"The shop's own orders: RELEVANCE (default), PRICE_LOW_HIGH, PRICE_HIGH_LOW, NUTRI_SCORE_A_E, CALORIES_LOW_HIGH, SUGAR_LOW_HIGH, CARBOHYDRATE_LOW_HIGH, FAT_LOW_HIGH, SALT_LOW_HIGH, PROTEIN_HIGH_LOW, FIBER_HIGH_LOW",
				routing: { request: { body: { sort: '={{ $value }}' } } },
			},
		],
	},

	// -- Find Stores --
	{
		displayName: 'City',
		name: 'albertheijnStoresCity',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'Amsterdam',
		displayOptions: show(['stores']),
		description:
			'A city or town (e.g. Amsterdam, Den Haag, Utrecht; in be: Antwerpen, Gent, Brussel)',
		routing: { request: { body: { city: '={{ String($value).trim() }}' } } },
	},

	// -- Get Store --
	{
		displayName: 'Store ID',
		name: 'albertheijnStoreStoreId',
		type: 'string',
		default: '',
		placeholder: '1177',
		displayOptions: show(['store']),
		description: 'An Albert Heijn store ID (stores[].store_id)',
		routing: { request: { body: { store_id: '={{ String($value).trim() || undefined }}' } } },
	},
	{
		displayName: 'Link',
		name: 'albertheijnStoreUrl',
		type: 'string',
		default: '',
		displayOptions: show(['store']),
		description:
			'Or a store link: https://www.ah.nl/winkels/nederland/&lt;city&gt;/&lt;street&gt;/&lt;ID&gt; (or ah.be /winkels/belgie/...)',
		routing: { request: { body: { url: '={{ String($value).trim() || undefined }}' } } },
	},
];
