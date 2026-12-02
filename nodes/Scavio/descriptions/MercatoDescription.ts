import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['mercato'], operation, ...extra },
});

// Mercato (the US online marketplace for independent grocers, butchers, bakeries and specialty food shops; US only,
// USD), 11 operations, 1 credit each; credits_used is the truth. Prices are set per store. Every operation carries a
// 120s timeout.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 120000 },
});

const SITE =
	'Mercato (the US online marketplace for independent grocers, butchers, bakeries and specialty food shops; US only, prices in USD, set by each store)';
const ITEM =
	'store_product_id, product_id, name, brand, URL, image, price (each or per lb), price text, price per lb, estimated (a weighed item), sale and original price, sale offer, limit and end time, net weight, packaging, quantity rules, in stock, organic, SNAP eligible, claims, ingredients and the store';
const STORE_ROW =
	'store ID, slug, name, type, neighborhood, address, phone, distance, order minimum, delivery fee to the ZIP, next delivery and pickup, same-day delivery, national shipping, SNAP, rating, review count, favorites, listings count, URL';
const NO_CODES = 'Mercato shows no UPC or SKU: store_product_id and product_id are the IDs.';
const BILL = 'Failed calls and refused inputs are not charged; a not-found is charged.';

const pageOption = (max: number, per: string): INodeProperties => ({
	displayName: 'Page',
	name: 'mercatoPage',
	type: 'number',
	default: 1,
	typeOptions: { minValue: 1, maxValue: max },
	description: `Page, 1-${max} (${per} a page)`,
	routing: { request: { body: { page: '={{ $value > 1 ? $value : undefined }}' } } },
});

const categoryOption: INodeProperties = {
	displayName: 'Category ID',
	name: 'mercatoCategoryId',
	type: 'string',
	default: '',
	placeholder: '120',
	description: 'A Mercato category ID (Get Categories categories[].category_id, e.g. 120 Pantry, 111 Meat); the IDs are the same at every store',
	routing: { request: { body: { category_id: '={{ String($value).trim() || undefined }}' } } },
};

export const mercatoOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['mercato'] } },
		options: [
			{
				name: 'Get Categories',
				value: 'categories',
				action: 'Get mercato categories',
				description: `One store's categories on ${SITE} in three levels, with the store's item count in each, and the store's filters. Category IDs feed Search Products and Get Store Products. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/mercato/categories'),
			},
			{
				name: 'Get Deals',
				value: 'deals',
				action: 'Get mercato deals',
				description: `One store's discounted items on ${SITE} as its Discounted Items list shows them, 20 a page: total, has_more, count and products (${ITEM}). ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/mercato/deals'),
			},
			{
				name: 'Get Delivery Slots',
				value: 'deliverySlots',
				action: 'Get mercato delivery slots',
				description: `One store's delivery and pickup windows on ${SITE} for the next 30 days, as offered to a visitor in a US ZIP (nothing is booked): availability flags, order minimum, and each day's windows with open slots and the delivery fee. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/mercato/delivery-slots'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a mercato product',
				description: `One store's listing of a product on ${SITE} by store product ID: price (each or per lb), sale, stock flag, organic, SNAP, claims, description, ingredients, nutrition, the seller store (business address and phone) and same-day, next-day and pickup flags. ${NO_CODES} ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/mercato/product'),
			},
			{
				name: 'Get Product Across Stores',
				value: 'productGlobal',
				action: 'Get a mercato product across stores',
				description: `One product on ${SITE} as a visitor in a US ZIP sees it, by product ID or link: category, breadcrumbs, the store the site shows first with its listing and price, the other stores that list it (listed, not priced: send their store_product_id to Get Product) and related products. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/mercato/product-global'),
			},
			{
				name: 'Get Store',
				value: 'store',
				action: 'Get a mercato store',
				description: `One store on ${SITE} by slug, as its page shows it: address, phone, hours, about, order minimum, delivery fee, rating, review count, aisles, the first 20 products, its groupings (Featured, Popular in My Area, New Items...) and delivery ZIPs. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/mercato/store'),
			},
			{
				name: 'Get Store Info',
				value: 'storeInfo',
				action: 'Get mercato store info',
				description: `One store's published business details on ${SITE} by slug or ID: type, status, description, address, phone, rating, review count, favorites, logo, delivery ZIPs and featured products. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/mercato/store-info'),
			},
			{
				name: 'Get Store Products',
				value: 'storeProducts',
				action: 'Get mercato store products',
				description: `One store's products on ${SITE} with that store's prices, 20 a page, by keywords and category, sorted by featured, popularity, price or name: total, has_more, count, products (${ITEM}), subcategories and aisles. ${NO_CODES} ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/mercato/store-products'),
			},
			{
				name: 'Get Store Reviews',
				value: 'storeReviews',
				action: 'Get mercato store reviews',
				description: `One store's reviews on ${SITE}, newest first, 20 a page: rating (1-5), comment, date, likes and reply count. Reviewer names, initials, photos and home towns are not returned. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/mercato/store-reviews'),
			},
			{
				name: 'Get Stores',
				value: 'stores',
				action: 'Get mercato stores',
				description: `The stores on ${SITE} that serve a US ZIP, nearest first, 9 a page: ${STORE_ROW}. Phone numbers and addresses are the stores' published business contacts. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/mercato/stores'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search mercato products',
				description: `Search the stores on ${SITE} near a US ZIP for a product: the stores that list it, nearest first, 9 stores a page, each (${STORE_ROW}) with up to 15 of its matching products priced at that store (${ITEM}), plus the aisles. ${NO_CODES} ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/mercato/search'),
			},
		],
		default: 'search',
	},
];

export const mercatoFields: INodeProperties[] = [
	// -- ZIP: Search Products, Get Stores, Get Product Across Stores, Get Delivery Slots --
	{
		displayName: 'ZIP Code',
		name: 'mercatoZip',
		type: 'string',
		required: true,
		default: '',
		placeholder: '11201',
		displayOptions: show(['search', 'stores', 'productGlobal', 'deliverySlots']),
		routing: { request: { body: { zip: '={{ String($value).trim() }}' } } },
		description: 'A 5-digit US ZIP code: the answer lists what Mercato shows a visitor in that ZIP',
	},

	// -- Search Products --
	{
		displayName: 'Query',
		name: 'mercatoQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'olive oil',
		displayOptions: show(['search']),
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
		description: 'What to look for across the stores near the ZIP',
	},
	{
		displayName: 'Additional Options',
		name: 'mercatoSearchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['search']),
		options: [categoryOption, pageOption(40, '9 stores')],
	},

	// -- Get Stores --
	{
		displayName: 'Additional Options',
		name: 'mercatoStoresOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['stores']),
		options: [pageOption(40, '9 stores')],
	},

	// -- Store slug: Get Store, Get Store Products, Get Deals --
	{
		displayName: 'Store',
		name: 'mercatoStore',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'sahadis',
		displayOptions: show(['store', 'storeProducts', 'deals']),
		routing: { request: { body: { store: '={{ String($value).trim() }}' } } },
		description: 'A Mercato store slug (stores[].slug) or a mercato.com store link (/shop/)',
	},
	{
		displayName: 'Additional Options',
		name: 'mercatoStoreProductsOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['storeProducts']),
		options: [
			categoryOption,
			{
				displayName: 'Keywords',
				name: 'mercatoStoreQuery',
				type: 'string',
				default: '',
				placeholder: 'olive oil',
				description: "Keywords within the store; without them, the store's catalogue (or the category's)",
				routing: { request: { body: { query: '={{ String($value).trim() || undefined }}' } } },
			},
			{
				displayName: 'Order',
				name: 'mercatoOrder',
				type: 'options',
				default: 'default',
				options: [
					{ name: 'Ascending', value: 'asc' },
					{ name: 'Default for the Sort', value: 'default' },
					{ name: 'Descending', value: 'desc' },
				],
				description: 'With a sort only: descending is the default for featured and popularity, ascending for price and name',
				routing: { request: { body: { order: '={{ $value === "default" ? undefined : $value }}' } } },
			},
			pageOption(250, '20 products'),
			{
				displayName: 'Sort',
				name: 'mercatoSort',
				type: 'options',
				default: 'site',
				options: [
					{ name: 'Featured', value: 'featured' },
					{ name: 'Name', value: 'name' },
					{ name: 'Popularity', value: 'popularity' },
					{ name: 'Price', value: 'price' },
					{ name: "Site's Own Order", value: 'site' },
				],
				description: "The site's own order is relevance for keywords",
				routing: { request: { body: { sort: '={{ $value === "site" ? undefined : $value }}' } } },
			},
		],
	},
	{
		displayName: 'Additional Options',
		name: 'mercatoDealsOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['deals']),
		options: [pageOption(250, '20 products')],
	},

	// -- Get Product --
	{
		displayName: 'Store Product ID',
		name: 'mercatoStoreProductId',
		type: 'string',
		required: true,
		default: '',
		placeholder: '2898940',
		displayOptions: show(['product']),
		routing: { request: { body: { store_product_id: '={{ String($value).trim() }}' } } },
		description: "A store product ID (products[].store_product_id): one store's listing of a product",
	},

	// -- Get Product Across Stores --
	{
		displayName: 'Look Up By',
		name: 'mercatoLookupBy',
		type: 'options',
		default: 'product_id',
		options: [
			{ name: 'Product ID', value: 'product_id' },
			{ name: 'Product Link', value: 'url' },
		],
		displayOptions: show(['productGlobal']),
		description: 'Whether to send a Mercato product ID or a mercato.com product link (/item/)',
	},
	{
		displayName: 'Product ID',
		name: 'mercatoProductId',
		type: 'string',
		required: true,
		default: '',
		placeholder: '55043',
		displayOptions: show(['productGlobal'], { mercatoLookupBy: ['product_id'] }),
		routing: { request: { body: { product_id: '={{ String($value).trim() }}' } } },
		description: 'A Mercato product ID (products[].product_id): the product across stores',
	},
	{
		displayName: 'Product Link',
		name: 'mercatoProductUrl',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'https://www.mercato.com/item/...',
		displayOptions: show(['productGlobal'], { mercatoLookupBy: ['url'] }),
		routing: { request: { body: { url: '={{ String($value).trim() }}' } } },
		description: 'A mercato.com product link (/item/name/ID)',
	},

	// -- Store ID: Get Categories, Get Store Reviews, Get Delivery Slots --
	{
		displayName: 'Store ID',
		name: 'mercatoStoreId',
		type: 'string',
		required: true,
		default: '',
		placeholder: '59',
		displayOptions: show(['categories', 'storeReviews', 'deliverySlots']),
		routing: { request: { body: { store_id: '={{ String($value).trim() }}' } } },
		description: 'A Mercato store ID (stores[].store_id or Get Store Info store_id)',
	},
	{
		displayName: 'Additional Options',
		name: 'mercatoReviewsOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['storeReviews']),
		options: [pageOption(250, '20 reviews')],
	},

	// -- Get Store Info --
	{
		displayName: 'Store',
		name: 'mercatoStoreInfo',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'sahadis',
		displayOptions: show(['storeInfo']),
		routing: { request: { body: { store: '={{ String($value).trim() }}' } } },
		description: 'A Mercato store slug, its store ID (e.g. 59) or a mercato.com store link (/shop/)',
	},
];
