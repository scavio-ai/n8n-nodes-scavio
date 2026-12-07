import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['familydollar'], operation, ...extra },
});

// Family Dollar (familydollar.com): US only, USD. 11 operations, 1 credit each. credits_used is the truth. Every
// operation carries a 180s timeout (store stock, stores, reviews, coupons and weekly ad take about 15 to 30 s). Search
// Products needs a Query unless Deals is set; Get Product, Get Online Stock, Get Store Stock and Get Reviews need an
// Item ID or a Product URL (not both); Get Store Stock needs the Store ID; Get Weekly Ad needs the Store Number and the
// Store ID of the same store; Get Store needs a Store URL or a Slug (not both). The backend checks these (refused
// inputs: 400, not charged).
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 180000, body: {} },
});

const ITEM_OPS = ['product', 'onlineStock', 'storeStock', 'reviews'];

const SITE = 'Family Dollar (familydollar.com, the US variety store chain), US only, prices in USD.';
const ONE =
	'Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit.';
const PRICES =
	"Prices are Family Dollar's online prices as its site shows them, from one national online price list; in-store prices can differ (Get Store Stock returns the price the product page received for a chosen store). During a sale the list price and the sale price are both returned exactly as Family Dollar gives them. The case price is Family Dollar's own price of the case pack and the minimum quantity its order minimum (empty when the site gives 0, never computed).";
const ONLINE =
	"Most Family Dollar items show out of stock online: that is the online inventory only, and a store's own stock differs (Get Store Stock gives a store's units).";
const ROW =
	"position, item ID, name, brand, URL, image, price, list price, sale price, deals, unit price text, case price, case pack, minimum quantity, rating, review count, online availability, in-stock-online flag, in-store-only, clearance, new and SNAP flags, UPCs and categories";
const LIST = `with the total, total pages, applied and resolved filters and facets (send a facet value ID back in Filters); one row per item (${ROW})`;
const SLOW = 'Answers take about 15 to 30 seconds.';

const TEXT = '={{ String($value).trim() || undefined }}';
const SPLIT =
	'={{ (() => { const out = String($value ?? "").split(",").map((s) => s.trim()).filter(Boolean); return out.length ? out : undefined; })() }}';

const SORTS = [
	{ name: 'Newest', value: 'newest' },
	{ name: 'Price: High to Low', value: 'price_high' },
	{ name: 'Price: Low to High', value: 'price_low' },
	{ name: 'Rating', value: 'rating' },
	{ name: 'Relevance', value: 'relevance' },
];

const DEALS = [
	{ name: 'Any', value: '' },
	{ name: 'Clearance', value: 'clearance' },
	{ name: 'Sale', value: 'sale' },
];

const sorted = (opts: INodeProperties[]): INodeProperties[] =>
	[...opts].sort((a, b) => a.displayName.localeCompare(b.displayName));

const options = (name: string, operations: string[], opts: INodeProperties[]): INodeProperties => ({
	displayName: 'Additional Options',
	name,
	type: 'collection',
	placeholder: 'Add Option',
	default: {},
	displayOptions: show(operations),
	options: sorted(opts),
});

const listOptions = (prefix: string): INodeProperties[] => [
	{
		displayName: 'Brand',
		name: `${prefix}Brand`,
		type: 'string',
		default: '',
		placeholder: 'Bounty',
		description: "Only this brand, as Family Dollar writes it (the Brand facet's labels)",
		routing: { request: { body: { brand: TEXT } } },
	},
	{
		displayName: 'Deals',
		name: `${prefix}Deals`,
		type: 'options',
		default: '',
		options: DEALS,
		description: "Only the items Family Dollar's Deals filter marks Sale or Clearance",
		routing: { request: { body: { deals: '={{ $value || undefined }}' } } },
	},
	{
		displayName: 'Filters',
		name: `${prefix}Filters`,
		type: 'string',
		default: '',
		placeholder: '3543933063',
		description:
			'Up to 10 refinement IDs, comma-separated, exactly as an earlier answer gives them in the facet values (price point, material, age and more); several are combined',
		routing: { request: { body: { filters: SPLIT } } },
	},
	{
		displayName: 'In Store Only',
		name: `${prefix}InStoreOnly`,
		type: 'boolean',
		default: false,
		description: 'Whether to keep only the items Family Dollar sells in stores only',
		routing: { request: { body: { in_store_only: '={{ $value || undefined }}' } } },
	},
	{
		displayName: 'Max Price',
		name: `${prefix}MaxPrice`,
		type: 'number',
		default: 0,
		typeOptions: { minValue: 0, numberPrecision: 2 },
		description: 'Highest price in USD (0 for no limit)',
		routing: { request: { body: { max_price: '={{ $value || undefined }}' } } },
	},
	{
		displayName: 'Min Price',
		name: `${prefix}MinPrice`,
		type: 'number',
		default: 0,
		typeOptions: { minValue: 0, numberPrecision: 2 },
		description: 'Lowest price in USD (0 for no limit)',
		routing: { request: { body: { min_price: '={{ $value || undefined }}' } } },
	},
	{
		displayName: 'Page',
		name: `${prefix}Page`,
		type: 'number',
		default: 1,
		typeOptions: { minValue: 1, maxValue: 200 },
		description: 'Page, 1 to 200',
		routing: { request: { body: { page: '={{ $value }}' } } },
	},
	{
		displayName: 'Page Size',
		name: `${prefix}PageSize`,
		type: 'number',
		default: 48,
		typeOptions: { minValue: 1, maxValue: 48 },
		description: "Items per page, 1 to 48 (48 is the site's own page size)",
		routing: { request: { body: { page_size: '={{ $value }}' } } },
	},
	{
		displayName: 'Price Point',
		name: `${prefix}PricePoint`,
		type: 'string',
		default: '',
		placeholder: '1.25',
		description: "Only items at this price, as Family Dollar's Price facet lists it",
		routing: { request: { body: { price_point: TEXT } } },
	},
	{
		displayName: 'Rating',
		name: `${prefix}Rating`,
		type: 'number',
		default: 0,
		typeOptions: { minValue: 0, maxValue: 4 },
		description: "Only items rated this many stars and up, 1 to 4 (Family Dollar's rating filter; 0 for any)",
		routing: { request: { body: { rating: '={{ $value || undefined }}' } } },
	},
	{
		displayName: 'Sort',
		name: `${prefix}Sort`,
		type: 'options',
		default: 'relevance',
		options: SORTS,
		description: "Family Dollar's sort menu (default Relevance; Rating is the highest average rating first)",
		routing: { request: { body: { sort: '={{ $value }}' } } },
	},
];

export const familydollarOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['familydollar'] } },
		options: [
			{
				name: 'Get Categories',
				value: 'categories',
				action: 'Get family dollar categories',
				description: `Family Dollar's category tree: without a category, the departments with every sub-category; with one, that category's sub-categories (ID, name, dimension ID, URL, route, children). A dimension ID goes to Get Category and to the Category option of Search Products. An unknown category is a charged 404. ${SITE} ${ONE}`,
				routing: request('/api/v1/familydollar/categories'),
			},
			{
				name: 'Get Category',
				value: 'category',
				action: 'Get family dollar category items',
				description: `One Family Dollar category's items by dimension ID, category ID or link, sorted, filtered and paged like Search Products (48 per page), ${LIST}. Clearance is a category. ${PRICES} ${ONLINE} An unknown category is a charged 404. ${SITE} ${ONE}`,
				routing: request('/api/v1/familydollar/category'),
			},
			{
				name: 'Get Coupons',
				value: 'coupons',
				action: 'Get family dollar coupons',
				description: `Family Dollar's digital coupons as its coupon page lists them to a visitor who is not signed in: ID, offer, brand, description, terms, categories, offer type, state, availability and redemption dates, expiry, retailer-exclusive flag, badges and image, with the total Family Dollar lists. Offer, description and terms are Family Dollar's own text; coupons are clipped in Family Dollar's own app or site. Department and Text narrow the list. ${SLOW} ${SITE} ${ONE}`,
				routing: request('/api/v1/familydollar/coupons'),
			},
			{
				name: 'Get Online Stock',
				value: 'onlineStock',
				action: 'Get family dollar online stock',
				description: `Family Dollar's online stock answer for one item: status (IN_STOCK, OUT_OF_STOCK and more), in-stock flag, units and orderable units, as given. ${ONLINE} An unknown item is a charged 404. ${SITE} ${ONE}`,
				routing: request('/api/v1/familydollar/online-stock'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a family dollar product',
				description: `One Family Dollar item by item number or link: name, brand, images, description, price, list price, sale price, on-sale flag, deals, unit price text, case price, case pack, minimum quantity, not-for-individual-sale flag, UPCs (zero-padded, as given), rating and review count, in-store-only, store pickup, shippable, online-only, order limit, clearance, new and SNAP flags, the online stock answer, specifications (dimensions, weight and more) and categories. ${PRICES} ${ONLINE} An unknown item is a charged 404. ${SITE} ${ONE}`,
				routing: request('/api/v1/familydollar/product'),
			},
			{
				name: 'Get Reviews',
				value: 'reviews',
				action: 'Get family dollar reviews',
				description: `The newest reviews of one Family Dollar item as its product page shows them (up to 8, newest first; no other page, sort or star filter), with the rating, review count, rating breakdown and recommended counts; per review its rating, title, text, date, recommended flag, syndication source, badges, secondary ratings, helpful votes, photo flag and the brand's responses (text and date). The rating figures cover every rating, so the review count can exceed the total of reviews with text. No reviewer names, locations or photos. An unknown item is a charged 404. ${SLOW} ${SITE} ${ONE}`,
				routing: request('/api/v1/familydollar/reviews'),
			},
			{
				name: 'Get Store',
				value: 'store',
				action: 'Get a family dollar store',
				description: `Family Dollar's store directory by link or slug: a state (its cities with their store counts), a city (its stores) or one store (store ID, store number, address, business phone, latitude, longitude, closed flag, time zone, hours, holiday hours, amenities, services, pickup flags and nearby stores). The store ID goes to Get Store Stock, the store number and store ID to Get Weekly Ad. An unknown page is a charged 404. ${SITE} ${ONE}`,
				routing: request('/api/v1/familydollar/store'),
			},
			{
				name: 'Get Store Stock',
				value: 'storeStock',
				action: 'Get family dollar store stock',
				description: `Units on hand of one Family Dollar item at one store, as Family Dollar's product page reports them for the store chosen: the store's units, status (AVAILABLE, LIMITED_STOCK, OUT_OF_STOCK, as given) and in-stock flag, the list and promo price the page received for the store (as given), and the ship-to-store and delivery lines from the distribution centre Family Dollar names (units, whole cases, case size, estimated date). The Store ID comes from Get Stores (a ZIP) or Get Store. An unknown item or store is a charged 404. ${SLOW} ${SITE} ${ONE}`,
				routing: request('/api/v1/familydollar/store-stock'),
			},
			{
				name: 'Get Stores',
				value: 'stores',
				action: 'Get family dollar stores',
				description: `The Family Dollar stores near a US ZIP code, as Family Dollar's store finder lists them (12 nearest): store ID, store number, address, business phone, latitude, longitude, distance in miles, closed flag, time zone, hours, holiday hours, amenities, the store's own service flags (EBT, WIC, ATM, propane, ice and more), pickup flags, slug and URL. The store ID goes to Get Store Stock, the store number and store ID to Get Weekly Ad, the slug to Get Store. ${SLOW} ${SITE} ${ONE}`,
				routing: request('/api/v1/familydollar/stores'),
			},
			{
				name: 'Get Weekly Ad',
				value: 'weeklyAd',
				action: 'Get a family dollar weekly ad',
				description: `The weekly ad Family Dollar shows for one store (its store number and store ID, both from Get Stores or Get Store): the store, its current flyers with their validity dates, the flyer shown and its items (name, brand, pre-price, price and post-price text, sale story, description, disclaimer, validity dates, categories, in-store-only flag, page), text exactly as the ad prints it. Weekly ad prices are regional: the same item can be advertised differently for stores in other areas. An unknown store is a charged 404. ${SLOW} ${SITE} ${ONE}`,
				routing: request('/api/v1/familydollar/weekly-ad'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search family dollar products',
				description: `Family Dollar's product search by keywords, sorted (relevance, price, newest, rating), filtered (category, deals sale or clearance, brand, price point, rating, in-store only, price range, any facet value) and paged (48 per page), ${LIST}. Deals alone, without a query, lists every sale or clearance item. ${PRICES} ${ONLINE} ${SITE} ${ONE}`,
				routing: request('/api/v1/familydollar/search'),
			},
		],
		default: 'search',
	},
];

export const familydollarFields: INodeProperties[] = [
	// -- Search Products --
	{
		displayName: 'Query',
		name: 'familydollarSearchQuery',
		type: 'string',
		default: '',
		placeholder: 'paper towels',
		displayOptions: show(['search']),
		description: 'Keywords. Required unless the Deals option is set (Deals alone lists every sale or clearance item).',
		routing: { request: { body: { q: TEXT } } },
	},
	options('familydollarSearchOptions', ['search'], [
		...listOptions('familydollarSearch'),
		{
			displayName: 'Category',
			name: 'familydollarSearchCategory',
			type: 'string',
			default: '',
			placeholder: '2434039999',
			description: 'Only items in this category: a dimension ID from Get Categories or a Category facet value ID',
			routing: { request: { body: { category: TEXT } } },
		},
	]),

	// -- Get Category --
	{
		displayName: 'Category',
		name: 'familydollarCategory',
		type: 'string',
		required: true,
		default: '',
		placeholder: '2434039999',
		displayOptions: show(['category']),
		description:
			'A Family Dollar category: a dimension ID (2434039999 is Laundry Care) or a category ID (such as fd-laundry-care) from Get Categories, or a familydollar.com category link',
		routing: { request: { body: { category: '={{ String($value).trim() }}' } } },
	},
	options('familydollarCategoryOptions', ['category'], [
		...listOptions('familydollarCategory'),
		{
			displayName: 'Query',
			name: 'familydollarCategoryQuery',
			type: 'string',
			default: '',
			description: 'Keywords inside the category',
			routing: { request: { body: { q: TEXT } } },
		},
	]),

	// -- Get Categories --
	options('familydollarCategoriesOptions', ['categories'], [
		{
			displayName: 'Category',
			name: 'familydollarCategoriesCategory',
			type: 'string',
			default: '',
			placeholder: 'fd-household',
			description:
				'One category (dimension ID, category ID or a familydollar.com category link): its sub-categories. Leave empty for the departments.',
			routing: { request: { body: { category: TEXT } } },
		},
	]),

	// -- Get Product / Get Online Stock / Get Store Stock / Get Reviews --
	{
		displayName: 'Item ID',
		name: 'familydollarItemId',
		type: 'string',
		default: '',
		placeholder: 'FD3000628',
		displayOptions: show(ITEM_OPS),
		description:
			'A Family Dollar item number from Search Products or Get Category (FD and digits, the end of a product link). UPCs are not item numbers. Give an item ID or a product URL.',
		routing: { request: { body: { item_id: TEXT } } },
	},
	{
		displayName: 'Product URL',
		name: 'familydollarProductUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.familydollar.com/sparkle-paper-towel-white-6-double-rolls/FD3000628',
		displayOptions: show(ITEM_OPS),
		description: 'Or a familydollar.com product link',
		routing: { request: { body: { url: TEXT } } },
	},

	// -- Get Store Stock --
	{
		displayName: 'Store ID',
		name: 'familydollarStockStoreId',
		type: 'string',
		required: true,
		default: '',
		placeholder: '23635',
		displayOptions: show(['storeStock']),
		description: 'A Family Dollar store ID from Get Stores or Get Store (a ZIP code alone does not pick a store)',
		routing: { request: { body: { store_id: '={{ String($value).trim() }}' } } },
	},
	options('familydollarStockOptions', ['storeStock'], [
		{
			displayName: 'State',
			name: 'familydollarStockState',
			type: 'string',
			default: '',
			placeholder: 'TX',
			description: "The store's two-letter state, sent along with the store as Family Dollar's own store picker does",
			routing: { request: { body: { state: TEXT } } },
		},
		{
			displayName: 'ZIP Code',
			name: 'familydollarStockZip',
			type: 'string',
			default: '',
			placeholder: '79603',
			description: "The store's ZIP code, sent along with the store as Family Dollar's own store picker does",
			routing: { request: { body: { zip: TEXT } } },
		},
	]),

	// -- Get Stores --
	{
		displayName: 'ZIP Code',
		name: 'familydollarStoresZip',
		type: 'string',
		required: true,
		default: '',
		placeholder: '79603',
		displayOptions: show(['stores']),
		description: 'A US ZIP code: the 12 nearest stores',
		routing: { request: { body: { zip: '={{ String($value).trim() }}' } } },
	},

	// -- Get Store --
	{
		displayName: 'Store URL',
		name: 'familydollarStoreUrl',
		type: 'string',
		default: '',
		placeholder: 'https://locations.familydollar.com/tx/abilene/866-grape-street',
		displayOptions: show(['store']),
		description:
			"A Family Dollar store directory page: a state, a city or a store (a store's URL from Get Stores). Give a store URL or a slug.",
		routing: { request: { body: { url: TEXT } } },
	},
	{
		displayName: 'Slug',
		name: 'familydollarStoreSlug',
		type: 'string',
		default: '',
		placeholder: 'tx/abilene',
		displayOptions: show(['store']),
		description:
			"Or a slug: tx (a state: its cities), tx/abilene (a city: its stores) or a store's slug from Get Stores",
		routing: { request: { body: { slug: TEXT } } },
	},

	// -- Get Coupons --
	options('familydollarCouponsOptions', ['coupons'], [
		{
			displayName: 'Department',
			name: 'familydollarCouponsCategory',
			type: 'string',
			default: '',
			placeholder: 'fd-household',
			description: "Only coupons in this Family Dollar department, as a coupon's categories give it (such as fd-household, fd-beauty or STOREWIDE)",
			routing: { request: { body: { category: TEXT } } },
		},
		{
			displayName: 'Text',
			name: 'familydollarCouponsQuery',
			type: 'string',
			default: '',
			description: 'Only coupons whose offer, brand or description contains this text',
			routing: { request: { body: { q: TEXT } } },
		},
	]),

	// -- Get Weekly Ad --
	{
		displayName: 'Store Number',
		name: 'familydollarAdStoreNumber',
		type: 'string',
		required: true,
		default: '',
		placeholder: '1722',
		displayOptions: show(['weeklyAd']),
		description: 'A Family Dollar store number from Get Stores or Get Store',
		routing: { request: { body: { store_number: '={{ String($value).trim() }}' } } },
	},
	{
		displayName: 'Store ID',
		name: 'familydollarAdStoreId',
		type: 'string',
		required: true,
		default: '',
		placeholder: '21722',
		displayOptions: show(['weeklyAd']),
		description: "The same store's ID from Get Stores or Get Store (the weekly ad page needs both)",
		routing: { request: { body: { store_id: '={{ String($value).trim() }}' } } },
	},
	options('familydollarAdOptions', ['weeklyAd'], [
		{
			displayName: 'State',
			name: 'familydollarAdState',
			type: 'string',
			default: '',
			placeholder: 'TX',
			description: "The store's two-letter state",
			routing: { request: { body: { state: TEXT } } },
		},
		{
			displayName: 'ZIP Code',
			name: 'familydollarAdZip',
			type: 'string',
			default: '',
			placeholder: '79603',
			description: "The store's ZIP code",
			routing: { request: { body: { zip: TEXT } } },
		},
	]),
];
