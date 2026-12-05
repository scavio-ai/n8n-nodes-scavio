import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['coles'], operation, ...extra },
});

// Coles (coles.com.au, one of Australia's two largest supermarket chains; Australia only, AUD), 8 operations, 1 credit
// each; credits_used is the truth. Prices, stock units and aisles are per store (Store ID, default 7674). Find Stores
// takes 15-30 s, so every operation carries a 180s timeout.
// emptyBody: a base body {} so operations with only optional inputs still post JSON.
const request = (url: string, emptyBody = false) => ({
	request: { method: 'POST' as const, url, timeout: 180000, ...(emptyBody ? { body: {} } : {}) },
});

const trimmed = '={{ String($value).trim() || undefined }}';

const SITE = "Coles (coles.com.au, one of Australia's two largest supermarket chains; Australia only, prices in AUD)";
const STORE =
	"Prices, stock units and aisles are the store's: send a Store ID for the store you choose (default 7674); store_used says which store the page priced at. Regional and remote stores can price differently from metro ones.";
const ITEM =
	'product_id, name, brand, size, URL, image, price, was price, saving and price text as shown by Coles, unit price, promotion and special type, offer text, multibuy, stock units at the store, aisle, limits and categories';
const NOT_SHOWN = 'Coles shows no end date for its specials; Flybuys member prices and reviews are not returned.';
const BILL = 'Failed calls and refused inputs are not charged; a not-found is charged.';

const storeIdOption = (name: string): INodeProperties => ({
	displayName: 'Store ID',
	name,
	type: 'string',
	default: '',
	placeholder: '313',
	description:
		"A Coles store number (Find Stores stores[].store_id of a COL store, e.g. 313 Karratha WA). Prices, stock and aisles are that store's. Default 7674.",
	routing: { request: { body: { store_id: trimmed } } },
});

const pageOption = (name: string): INodeProperties => ({
	displayName: 'Page',
	name,
	type: 'number',
	default: 1,
	typeOptions: { minValue: 1, maxValue: 200 },
	description: 'Page, 1-200 (48 products a page)',
	routing: { request: { body: { page: '={{ $value > 1 ? $value : undefined }}' } } },
});

const specialOption = (name: string): INodeProperties => ({
	displayName: 'Special',
	name,
	type: 'options',
	default: 'any',
	options: [
		{ name: 'Any Product', value: 'any' },
		{ name: 'Half Price', value: 'half_price' },
		{ name: 'Multibuy', value: 'multibuy' },
	],
	description: 'Only products on this kind of special',
	routing: { request: { body: { special: '={{ $value === "any" ? undefined : $value }}' } } },
});

const listSortOption = (name: string): INodeProperties => ({
	displayName: 'Sort',
	name,
	type: 'options',
	default: 'recommended',
	options: [
		{ name: 'Best Selling', value: 'best_selling' },
		{ name: 'Price: Low to High', value: 'price_asc' },
		{ name: 'Recommended', value: 'recommended' },
		{ name: 'Unit Price: Low to High', value: 'unit_price_asc' },
	],
	description: "Result order (recommended is the page's own order)",
	routing: { request: { body: { sort: '={{ $value === "recommended" ? undefined : $value }}' } } },
});

export const colesOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['coles'] } },
		options: [
			{
				name: 'Find Stores',
				value: 'stores',
				action: 'Find coles stores',
				description: `The Coles group stores nearest an Australian postcode or suburb, as the Coles store finder lists them (up to 50, nearest first): store ID, brand (Coles, Liquorland, First Choice Liquor, Vintage Cellars), name, address, coordinates, distance, phone, hours today, open now and services. Takes 15-30 seconds. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/coles/stores'),
			},
			{
				name: 'Get Brand Products',
				value: 'brand',
				action: 'Get coles brand products',
				description: `One brand's products on ${SITE}, priced at the store you choose, best sellers first unless sorted otherwise: total, has_more and items (${ITEM}). ${STORE} ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/coles/brand'),
			},
			{
				name: 'Get Categories',
				value: 'categories',
				action: 'Get coles categories',
				description: `The category tree of ${SITE}: departments, categories and subcategories (3 levels) with their paths and product counts. With a category path: that category's subcategories. Paths feed Get Category Products. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/coles/categories', true),
			},
			{
				name: 'Get Category Products',
				value: 'category',
				action: 'Get coles category products',
				description: `One category's products on ${SITE} by path (1 to 3 levels), priced at the store you choose: total, has_more, items (${ITEM}) and filter counts. ${STORE} ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/coles/category'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a coles product',
				description: `One product on ${SITE} by ID or link, priced at the store you choose, with its stock units and aisle there: price, was price and saving as shown by Coles, unit price, barcode, ingredients, allergens, dietary, nutrition, country of origin, storage, variations and sizes. ${STORE} ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/coles/product'),
			},
			{
				name: 'Get Specials',
				value: 'specials',
				action: 'Get coles specials',
				description: `The products ${SITE} has on special this week, priced at the store you choose: every special, or half price or multibuy only; items (${ITEM}). ${NOT_SHOWN} ${STORE} ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/coles/specials', true),
			},
			{
				name: 'Get Store',
				value: 'store',
				action: 'Get a coles store',
				description: `One Coles store by store number or link: name, brand, address, coordinates, the store's own phone number, hours today, opening hours, holiday hours, services and next-door stores. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/coles/store'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search coles products',
				description: `Search ${SITE} by keywords or a product ID, priced at the store you choose, with Coles' brand, allergen, dietary and special filter counts: total, has_more and items (${ITEM}). ${NOT_SHOWN} ${STORE} ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/coles/search'),
			},
		],
		default: 'search',
	},
];

export const colesFields: INodeProperties[] = [
	// -- Search Products --
	{
		displayName: 'Query',
		name: 'colesQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'milk',
		displayOptions: show(['search']),
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
		description: 'Keywords, or a Coles product ID',
	},
	{
		displayName: 'Additional Options',
		name: 'colesSearchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['search']),
		options: [
			pageOption('colesSearchPage'),
			{
				displayName: 'Sort',
				name: 'colesSearchSort',
				type: 'options',
				default: 'relevance',
				options: [
					{ name: 'Price: Low to High', value: 'price_asc' },
					{ name: 'Relevance', value: 'relevance' },
					{ name: 'Unit Price: Low to High', value: 'unit_price_asc' },
				],
				description: 'Result order',
				routing: { request: { body: { sort: '={{ $value === "relevance" ? undefined : $value }}' } } },
			},
			specialOption('colesSearchSpecial'),
			storeIdOption('colesSearchStoreId'),
		],
	},

	// -- Get Product --
	{
		displayName: 'Look Up By',
		name: 'colesLookupBy',
		type: 'options',
		default: 'product_id',
		options: [
			{ name: 'Product ID', value: 'product_id' },
			{ name: 'Product Link', value: 'url' },
		],
		displayOptions: show(['product']),
		description: 'Whether to send a Coles product ID or a coles.com.au product link',
	},
	{
		displayName: 'Product ID',
		name: 'colesProductId',
		type: 'string',
		required: true,
		default: '',
		placeholder: '8150288',
		displayOptions: show(['product'], { colesLookupBy: ['product_id'] }),
		routing: { request: { body: { product_id: '={{ String($value).trim() }}' } } },
		description: 'A Coles product ID (items[].product_id)',
	},
	{
		displayName: 'Product Link',
		name: 'colesProductUrl',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'https://www.coles.com.au/product/...',
		displayOptions: show(['product'], { colesLookupBy: ['url'] }),
		routing: { request: { body: { url: '={{ String($value).trim() }}' } } },
		description: 'A coles.com.au product link (/product/)',
	},
	{
		displayName: 'Additional Options',
		name: 'colesProductOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['product']),
		options: [storeIdOption('colesProductStoreId')],
	},

	// -- Get Category Products --
	{
		displayName: 'Category',
		name: 'colesCategory',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'dairy-eggs-fridge/milk',
		displayOptions: show(['category']),
		routing: { request: { body: { category: '={{ String($value).trim() }}' } } },
		description:
			'A category path, 1 to 3 levels as Coles writes it (Get Categories path, e.g. pantry/breakfast/breakfast-cereal), or a coles.com.au browse link',
	},
	{
		displayName: 'Additional Options',
		name: 'colesCategoryOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['category']),
		options: [
			pageOption('colesCategoryPage'),
			listSortOption('colesCategorySort'),
			specialOption('colesCategorySpecial'),
			storeIdOption('colesCategoryStoreId'),
		],
	},

	// -- Get Categories --
	{
		displayName: 'Additional Options',
		name: 'colesCategoriesOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['categories']),
		options: [
			{
				displayName: 'Category',
				name: 'colesCategoriesCategory',
				type: 'string',
				default: '',
				placeholder: 'dairy-eggs-fridge',
				description: "A category path: its subcategories. Empty: every Coles department with its categories and subcategories.",
				routing: { request: { body: { category: trimmed } } },
			},
		],
	},

	// -- Get Specials --
	{
		displayName: 'Additional Options',
		name: 'colesSpecialsOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['specials']),
		options: [
			pageOption('colesSpecialsPage'),
			listSortOption('colesSpecialsSort'),
			storeIdOption('colesSpecialsStoreId'),
			{
				displayName: 'Type',
				name: 'colesSpecialsType',
				type: 'options',
				default: 'all',
				options: [
					{ name: 'All Specials', value: 'all' },
					{ name: 'Half Price', value: 'half_price' },
					{ name: 'Multibuy', value: 'multibuy' },
				],
				description: 'Every product on special, or half price or multibuy only',
				routing: { request: { body: { type: '={{ $value === "all" ? undefined : $value }}' } } },
			},
		],
	},

	// -- Get Brand Products --
	{
		displayName: 'Brand',
		name: 'colesBrand',
		type: 'string',
		required: true,
		default: '',
		placeholder: '3955134709',
		displayOptions: show(['brand']),
		routing: { request: { body: { brand: '={{ String($value).trim() }}' } } },
		description:
			'A Coles brand ID (from the brand facet of a search, e.g. 3955134709 for Coles), its slug-ID as Coles writes it (air-wick-3308789130) or a coles.com.au brand link',
	},
	{
		displayName: 'Additional Options',
		name: 'colesBrandOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['brand']),
		options: [
			pageOption('colesBrandPage'),
			listSortOption('colesBrandSort'),
			specialOption('colesBrandSpecial'),
			storeIdOption('colesBrandStoreId'),
		],
	},

	// -- Get Store --
	{
		displayName: 'Look Up By',
		name: 'colesStoreLookupBy',
		type: 'options',
		default: 'store_id',
		options: [
			{ name: 'Store Link', value: 'url' },
			{ name: 'Store Number', value: 'store_id' },
		],
		displayOptions: show(['store']),
		description: 'Whether to send a Coles store number or a coles.com.au store link',
	},
	{
		displayName: 'Store Number',
		name: 'colesStoreId',
		type: 'string',
		required: true,
		default: '',
		placeholder: '313',
		displayOptions: show(['store'], { colesStoreLookupBy: ['store_id'] }),
		routing: { request: { body: { store_id: '={{ String($value).trim() }}' } } },
		description: 'A Coles store number (Find Stores stores[].store_id)',
	},
	{
		displayName: 'Store Link',
		name: 'colesStoreUrl',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'https://www.coles.com.au/find-stores/coles/wa/karratha-313',
		displayOptions: show(['store'], { colesStoreLookupBy: ['url'] }),
		routing: { request: { body: { url: '={{ String($value).trim() }}' } } },
		description: 'A coles.com.au store link (/find-stores/coles/)',
	},

	// -- Find Stores --
	{
		displayName: 'Location',
		name: 'colesLocation',
		type: 'string',
		required: true,
		default: '',
		placeholder: '2000',
		displayOptions: show(['stores']),
		routing: { request: { body: { location: '={{ String($value).trim() }}' } } },
		description: 'A 4-digit Australian postcode such as 2000, or a suburb name such as Fremantle',
	},
	{
		displayName: 'Additional Options',
		name: 'colesStoresOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['stores']),
		options: [
			{
				displayName: 'Coles Supermarkets Only',
				name: 'colesOnly',
				type: 'boolean',
				default: false,
				description:
					'Whether to list Coles Supermarkets stores only, instead of every Coles group store the finder lists (Coles, Liquorland, First Choice Liquor, Vintage Cellars)',
				routing: { request: { body: { coles_only: '={{ $value || undefined }}' } } },
			},
		],
	},
];
