import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['jumbo'], operation, ...extra },
});

// Jumbo Supermarkten (jumbo.com, the Dutch supermarket chain; the Netherlands only, EUR), 8 operations. Credits: 1 credit a call; credits_used is the truth. Every operation carries a 180s timeout.
// emptyBody: a base body {} so operations with only optional inputs still post JSON.
const request = (url: string, emptyBody = false) => ({
	request: { method: 'POST' as const, url, timeout: 180000, ...(emptyBody ? { body: {} } : {}) },
});

const BILL = 'Failed calls and refused inputs are not charged; a not-found is charged.';

export const jumboOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['jumbo'] } },
		options: [
			{
				name: 'Find Stores',
				value: 'stores',
				action: 'Find jumbo supermarkten stores',
				description: `Jumbo Supermarkten: Stores within 10 km of a Dutch town or city centre. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/jumbo/stores'),
			},
			{
				name: 'Get Categories',
				value: 'categories',
				action: 'Get jumbo supermarkten categories',
				description: `Jumbo Supermarkten: The category tree, one level at a time. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/jumbo/categories', true),
			},
			{
				name: 'Get Category Products',
				value: 'category',
				action: 'Get jumbo supermarkten category products',
				description: `Jumbo Supermarkten: One category's products, with filters, sort and paging. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/jumbo/category'),
			},
			{
				name: 'Get Offer Products',
				value: 'offer',
				action: 'Get jumbo supermarkten offer products',
				description: `Jumbo Supermarkten: The products in one promotion, with its dates and conditions. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/jumbo/offer', true),
			},
			{
				name: 'Get Offers',
				value: 'offers',
				action: 'Get jumbo supermarkten offers',
				description: `Jumbo Supermarkten: The current offers as the offers page shows them, by period and section. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/jumbo/offers', true),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a jumbo supermarkten product',
				description: `Jumbo Supermarkten: One product by sku or link: price, promotions, nutrition, ingredients, allergens. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/jumbo/product', true),
			},
			{
				name: 'Get Store',
				value: 'store',
				action: 'Get a jumbo supermarkten store',
				description: `Jumbo Supermarkten: One store: address, phone, facilities, opening hours. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/jumbo/store', true),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search jumbo supermarkten products',
				description: `Jumbo Supermarkten: Search products: price, promo price, unit price, with filters and sort. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/jumbo/search'),
			},
		],
		default: 'search',
	},
];

export const jumboFields: INodeProperties[] = [
	// -- Search Products --
	{
		displayName: 'Query',
		name: 'jumboSearchQuery',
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
		name: 'jumboSearchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['search']),
		options: [
			{
				displayName: 'Brand',
				name: 'jumboSearchBrand',
				type: 'string',
				default: '',
				placeholder: 'douwe-egberts',
				description:
					'One brand, as the brand facet returns it (facets key Merken, values[].apply.brand)',
				routing: { request: { body: { brand: '={{ String($value).trim() || undefined }}' } } },
			},
			{
				displayName: 'Category',
				name: 'jumboSearchCategory',
				type: 'string',
				default: '',
				description:
					'Narrow the search to one category path (facets key category, values[].apply.category, e.g. zuivel,-boter-en-eieren)',
				routing: { request: { body: { category: '={{ String($value).trim() || undefined }}' } } },
			},
			{
				displayName: 'Filters',
				name: 'jumboSearchFilters',
				type: 'json',
				default: '[]',
				description:
					'Up to 10 attribute filters as the facets return them ("Group:Value", values[].apply.filters), e.g. Dieetvoorkeur:Biologisch or Lactosevrije melk:Ja. Values of one group widen the list; different groups narrow it. Example: ["Dieetvoorkeur:Biologisch"].',
				routing: {
					request: {
						body: { filters: '={{ typeof $value === "string" ? JSON.parse($value) : $value }}' },
					},
				},
			},
			{
				displayName: 'On Offer Only',
				name: 'jumboSearchOnOffer',
				type: 'boolean',
				default: false,
				description:
					'Whether to send on_offer = true. true: the products the shop lists as on offer (its Aanbiedingen filter).',
				routing: { request: { body: { on_offer: '={{ $value }}' } } },
			},
			{
				displayName: 'Page',
				name: 'jumboSearchPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 500 },
				description:
					'Page (default 1), 24 products a page; total_pages says how deep the list goes',
				routing: { request: { body: { page: '={{ $value }}' } } },
			},
			{
				displayName: 'Sort',
				name: 'jumboSearchSort',
				type: 'options',
				default: 'popularity',
				options: [
					{ name: 'Popularity', value: 'popularity' },
					{ name: 'Price: High to Low', value: 'price_desc' },
					{ name: 'Price: Low to High', value: 'price_asc' },
					{ name: 'Unit Price: Low to High', value: 'unit_price_asc' },
				],
				description:
					"Popularity (default), price_asc, price_desc or unit_price_asc (price per kg / l / piece, low to high): the shop's own four orders",
				routing: { request: { body: { sort: '={{ $value }}' } } },
			},
		],
	},

	// -- Get Product --
	{
		displayName: 'SKU',
		name: 'jumboProductSku',
		type: 'string',
		default: '',
		placeholder: '293407STK',
		displayOptions: show(['product']),
		description: 'A Jumbo sku (items[].sku: digits then letters, e.g. 293407STK)',
		routing: { request: { body: { sku: '={{ String($value).trim() || undefined }}' } } },
	},
	{
		displayName: 'Link',
		name: 'jumboProductUrl',
		type: 'string',
		default: '',
		displayOptions: show(['product']),
		description: 'Or a product link: https://www.jumbo.com/producten/&lt;name&gt;-&lt;sku&gt;',
		routing: { request: { body: { url: '={{ String($value).trim() || undefined }}' } } },
	},

	// -- Get Offers --

	// -- Get Offer Products --
	{
		displayName: 'Promotion ID',
		name: 'jumboOfferPromotionId',
		type: 'string',
		default: '',
		placeholder: '3024022',
		displayOptions: show(['offer']),
		description:
			'A Jumbo promotion ID (offers promotions[].promotion_id, e.g. 3024022 or wa49_rollade)',
		routing: { request: { body: { promotion_id: '={{ String($value).trim() || undefined }}' } } },
	},
	{
		displayName: 'Link',
		name: 'jumboOfferUrl',
		type: 'string',
		default: '',
		displayOptions: show(['offer']),
		description: 'Or an offer link: https://www.jumbo.com/aanbiedingen/&lt;name&gt;/&lt;ID&gt;',
		routing: { request: { body: { url: '={{ String($value).trim() || undefined }}' } } },
	},

	// -- Get Categories --
	{
		displayName: 'Additional Options',
		name: 'jumboCategoriesOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['categories']),
		options: [
			{
				displayName: 'Category',
				name: 'jumboCategoriesCategory',
				type: 'string',
				default: '',
				description: 'A category path to list the level under it (default: the top level)',
				routing: { request: { body: { category: '={{ String($value).trim() || undefined }}' } } },
			},
		],
	},

	// -- Get Category Products --
	{
		displayName: 'Category',
		name: 'jumboCategoryCategory',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'koffie-en-thee/koffiebonen',
		displayOptions: show(['category']),
		description:
			'A category path (categories subcategories[].category, e.g. koffie-en-thee or koffie-en-thee/koffiebonen) or a jumbo.com/producten/... category link.',
		routing: { request: { body: { category: '={{ String($value).trim() }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'jumboCategoryOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['category']),
		options: [
			{
				displayName: 'Brand',
				name: 'jumboCategoryBrand',
				type: 'string',
				default: '',
				placeholder: 'douwe-egberts',
				description:
					'One brand, as the brand facet returns it (facets key Merken, values[].apply.brand)',
				routing: { request: { body: { brand: '={{ String($value).trim() || undefined }}' } } },
			},
			{
				displayName: 'Filters',
				name: 'jumboCategoryFilters',
				type: 'json',
				default: '[]',
				description:
					'Up to 10 attribute filters as the facets return them ("Group:Value", values[].apply.filters), e.g. Dieetvoorkeur:Biologisch or Lactosevrije melk:Ja. Values of one group widen the list; different groups narrow it. Example: ["Dieetvoorkeur:Biologisch"].',
				routing: {
					request: {
						body: { filters: '={{ typeof $value === "string" ? JSON.parse($value) : $value }}' },
					},
				},
			},
			{
				displayName: 'On Offer Only',
				name: 'jumboCategoryOnOffer',
				type: 'boolean',
				default: false,
				description:
					'Whether to send on_offer = true. true: the products the shop lists as on offer (its Aanbiedingen filter).',
				routing: { request: { body: { on_offer: '={{ $value }}' } } },
			},
			{
				displayName: 'Page',
				name: 'jumboCategoryPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 500 },
				description:
					'Page (default 1), 24 products a page; total_pages says how deep the list goes',
				routing: { request: { body: { page: '={{ $value }}' } } },
			},
			{
				displayName: 'Sort',
				name: 'jumboCategorySort',
				type: 'options',
				default: 'popularity',
				options: [
					{ name: 'Popularity', value: 'popularity' },
					{ name: 'Price: High to Low', value: 'price_desc' },
					{ name: 'Price: Low to High', value: 'price_asc' },
					{ name: 'Unit Price: Low to High', value: 'unit_price_asc' },
				],
				description:
					"Popularity (default), price_asc, price_desc or unit_price_asc (price per kg / l / piece, low to high): the shop's own four orders",
				routing: { request: { body: { sort: '={{ $value }}' } } },
			},
		],
	},

	// -- Find Stores --
	{
		displayName: 'City',
		name: 'jumboStoresCity',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'Eindhoven',
		displayOptions: show(['stores']),
		description:
			'A Dutch town or city (e.g. Eindhoven, Den Haag, Utrecht) or a jumbo.com/winkel/&lt;city&gt; link',
		routing: { request: { body: { city: '={{ String($value).trim() }}' } } },
	},

	// -- Get Store --
	{
		displayName: 'Store ID',
		name: 'jumboStoreStoreId',
		type: 'string',
		default: '',
		placeholder: '4730',
		displayOptions: show(['store']),
		description: 'A Jumbo store ID (stores[].store_id)',
		routing: { request: { body: { store_id: '={{ String($value).trim() || undefined }}' } } },
	},
	{
		displayName: 'Link',
		name: 'jumboStoreUrl',
		type: 'string',
		default: '',
		displayOptions: show(['store']),
		description:
			"Or the store's link with its store ID (stores[].store_page: https://www.jumbo.com/winkel/&lt;city&gt;/&lt;store&gt;?storeId=&lt;ID&gt;)",
		routing: { request: { body: { url: '={{ String($value).trim() || undefined }}' } } },
	},
];
