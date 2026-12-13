import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['onbuy'], operation, ...extra },
});

// OnBuy (www.onbuy.com), a UK online marketplace where business sellers list their products. 4 operations, 1 credit
// each; credits_used is the truth. Storefronts (OB_COUNTRIES): gb (GBP, default, not sent) and ie (EUR, its own
// listings). One backend time constant, TIME "Usually 1 to 5 s; allow 30 s.", so every request timeout is 30 s. Search
// Products, Get Category and Get Brand: 60 items a page (OB_PER_PAGE), Page 1 to 10 (OB_MAX_PAGE), sorts OB_SORTS
// (relevance = default, not sent), filters sent back from the facets: Brand IDs (up to 10, OB_MAX_BRANDS; refused on Get
// Brand, so not offered there), Category ID (refused on Get Category, so not offered there), Condition, Min / Max Price,
// Min Rating 2 to 5, Delivery Time 1 / 3 / 5, Hot Only, Features (up to 10, OB_MAX_FEATURES). Brand IDs and Features are
// sent as lists (one value per line or comma separated). Where the site shows "600+", total is empty and total_label
// carries the text: the most the site lists for one request, never a count. Get Product: a product link or a product ID
// (both is a 400), optional Condition (new = default, not sent). The backend checks the rest (query at most 15 words,
// category and brand forms, a link's storefront agreeing with Country; refused inputs: 400, not charged). An unknown
// category, brand page or product is a charged 404.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 30000, body: {} },
});

const SITE =
	'OnBuy, a UK online marketplace where business sellers list their products. Scavio is not affiliated with OnBuy.';
const CREDITS =
	'Costs 1 credit. Failed calls and refused inputs are not charged; a not-found is charged.';
const MARKETS =
	'Storefronts: the United Kingdom in GBP (default) and Ireland in EUR, with its own listings. A link on /gb/ or /ie/ sets the storefront by itself.';
const PRICES =
	"Prices are as shown on onbuy.com: the was price and saving label are the site's own, returned where the site shows them. Savings are never computed.";
const TIME = 'Usually 1 to 5 seconds; allow up to 30 seconds.';
const ITEM =
	"product ID, listing ID, OnBuy product code, name, brand, link, image, price, was price and saving label as shown, condition, delivery label, free delivery flag and delivery price, stars, the site's badges (e.g. Hot), whether it has options, and the category path with its IDs";
const LISTING_RETURNS = `Returns the store, country, currency, site, the query, category or brand sent, the listing name and breadcrumb, link, page, products per page, sort, the filters sent, total, total label, page count, count, whether there is a next page, the products (${ITEM}), the site's filters with their counts (each with the request field its values go in), the site's price span for the listing and notes.`;
const LISTING_LIMITS =
	'Up to 60 products a page and at most 10 pages. The total is the site\'s own figure where it shows an exact one; where the site shows "600+", the total is empty and the total label carries the text as shown: that is the most the site lists for one request, not a count of matching products. Send a product\'s link or ID to Get Product for every seller\'s offer.';

const TEXT = '={{ String($value).trim() || undefined }}';
const LIST =
	'={{ (() => { const a = String($value ?? "").split(/[\\s,|]+/).map((s) => s.trim()).filter(Boolean); return a.length ? a : undefined; })() }}';

type ListingOp = 'search' | 'category' | 'brand';

/** The paging, sort and filter options of one listing operation (brand_ids is refused on brand, category_id on category). */
function listingOptions(op: ListingOp, name: string): INodeProperties {
	const options: INodeProperties[] = [];
	if (op !== 'brand')
		options.push({
			displayName: 'Brand IDs',
			name: 'brandIds',
			type: 'string',
			default: '',
			placeholder: '4032',
			description:
				"Up to 10 brand IDs, one per line or comma-separated, as the Brand filter's values of an earlier answer give them (e.g. 4032 for Tefal); several list any of those brands",
			routing: { request: { body: { brand_ids: LIST } } },
		});
	if (op !== 'category')
		options.push({
			displayName: 'Category ID',
			name: 'categoryId',
			type: 'string',
			default: '',
			placeholder: '2584',
			description:
				"A category ID as the Category filter's values of an earlier answer give it (e.g. 2584 for Kettles)",
			routing: { request: { body: { category_id: TEXT } } },
		});
	options.push(
		{
			displayName: 'Condition',
			name: 'condition',
			type: 'options',
			default: 'new',
			options: [
				{ name: 'New', value: 'new' },
				{ name: 'Refurbished', value: 'refurbished' },
			],
			description: 'Only products in that condition',
			routing: { request: { body: { condition: '={{ $value }}' } } },
		},
		{
			displayName: 'Delivery Time',
			name: 'deliveryDays',
			type: 'options',
			default: 1,
			options: [
				{ name: 'Next Day', value: 1 },
				{ name: 'Within 3 Days', value: 3 },
				{ name: 'Within 5 Days', value: 5 },
			],
			description: "The site's Delivery Time filter",
			routing: { request: { body: { delivery_days: '={{ $value }}' } } },
		},
		{
			displayName: 'Features',
			name: 'features',
			type: 'string',
			default: '',
			placeholder: '1-122',
			description:
				"Up to 10 feature values, one per line or comma-separated, as a feature filter's values of an earlier answer give them (e.g. 1-122 for the colour Black); several are combined",
			routing: { request: { body: { features: LIST } } },
		},
		{
			displayName: 'Hot Only',
			name: 'hot',
			type: 'boolean',
			default: true,
			description: 'Whether to list only products the site tags Hot',
			routing: { request: { body: { hot: '={{ $value ? true : undefined }}' } } },
		},
		{
			displayName: 'Max Price',
			name: 'maxPrice',
			type: 'number',
			default: 0,
			typeOptions: { minValue: 0, numberPrecision: 2 },
			description: "Highest price, in the storefront's currency (0 = no limit)",
			routing: { request: { body: { max_price: '={{ $value > 0 ? $value : undefined }}' } } },
		},
		{
			displayName: 'Min Price',
			name: 'minPrice',
			type: 'number',
			default: 0,
			typeOptions: { minValue: 0, numberPrecision: 2 },
			description: "Lowest price, in the storefront's currency (0 = no limit)",
			routing: { request: { body: { min_price: '={{ $value > 0 ? $value : undefined }}' } } },
		},
		{
			displayName: 'Min Rating',
			name: 'minRating',
			type: 'options',
			default: 4,
			options: [
				{ name: '2 Stars and Up', value: 2 },
				{ name: '3 Stars and Up', value: 3 },
				{ name: '4 Stars and Up', value: 4 },
				{ name: '5 Stars', value: 5 },
			],
			description: 'Only products rated that many stars and up',
			routing: { request: { body: { min_rating: '={{ $value }}' } } },
		},
		{
			displayName: 'Page',
			name: 'page',
			type: 'number',
			default: 1,
			typeOptions: { minValue: 1, maxValue: 10 },
			description: 'Page number, 1 to 10; 60 products a page',
			routing: { request: { body: { page: '={{ $value > 1 ? $value : undefined }}' } } },
		},
		{
			displayName: 'Sort',
			name: 'sort',
			type: 'options',
			default: 'relevance',
			options: [
				{ name: 'Price: High to Low', value: 'price_desc' },
				{ name: 'Price: Low to High', value: 'price_asc' },
				{ name: 'Relevance', value: 'relevance' },
			],
			description: "The site's own order (default) or by price",
			routing: {
				request: { body: { sort: '={{ $value === "relevance" ? undefined : $value }}' } },
			},
		},
	);
	return {
		displayName: 'Additional Options',
		name,
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show([op]),
		options,
	};
}

export const onbuyOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['onbuy'] } },
		options: [
			{
				name: 'Get Brand',
				value: 'brand',
				action: 'Get an onbuy brand page',
				description: `One brand's page on OnBuy (e.g. Sony, LEGO, Russell Hobbs) by its page name or link: the products the brand page shows, in the site's own order or sorted by price, optionally narrowed by the site's own filters (category, condition, price, stars, delivery time, Hot and features such as colour), with the brand's name and ID. ${LISTING_RETURNS} ${LISTING_LIMITS} An unknown brand page is a charged not-found. ${MARKETS} ${PRICES} ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/onbuy/brand'),
			},
			{
				name: 'Get Category',
				value: 'category',
				action: 'Get an onbuy category',
				description: `One OnBuy category (e.g. Kettles, Headphones, Toy Building Sets) by its name, ID or link: the products the category page shows, in the site's own order or sorted by price, optionally narrowed by the site's own filters (brand, condition, price, stars, delivery time, Hot and features such as colour), with the category name and breadcrumb. ${LISTING_RETURNS} ${LISTING_LIMITS} An unknown category is a charged not-found. ${MARKETS} ${PRICES} ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/onbuy/category'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get an onbuy product',
				description: `One OnBuy product by its link or ID, for new (default) or refurbished. Returns the store, country, currency, site, product ID, OnBuy product code, name, link, brand and brand page, image, GTIN, MPN, category path and breadcrumb, the buy box (condition, stock label, availability, price, was price and saving label as shown, delivery label and price, the delivery line, returns, cashback label, the selling store with its orders figure and stars), the condition tabs with their "from" prices, the number of sellers, every seller the site lists for the condition (the store, its stars and reviews figure as shown, dispatch country, condition notes, warranty, returns, price, delivery charge, estimated delivery, total and the site's Recommended tag), the option selectors, the rating with its count and breakdown by stars, features, details, tags and notes. Sellers are business stores; store names that read like a person's name are withheld. Review texts are not returned. An unknown product is a charged not-found. ${MARKETS} ${PRICES} ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/onbuy/product'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search onbuy products',
				description: `One page of OnBuy search results for keywords, in the site's own order or sorted by price, optionally narrowed by the site's own filters (brand, category, condition, price, stars, delivery time, Hot and features such as colour or material). ${LISTING_RETURNS} ${LISTING_LIMITS} A search that matches nothing with the chosen filters is an empty page (charged). ${MARKETS} ${PRICES} ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/onbuy/search'),
			},
		],
		default: 'search',
	},
];

export const onbuyFields: INodeProperties[] = [
	{
		displayName: 'Country',
		name: 'onbuyCountry',
		type: 'options',
		default: 'gb',
		options: [
			{ name: 'Ireland (EUR)', value: 'ie' },
			{ name: 'United Kingdom (GBP)', value: 'gb' },
		],
		displayOptions: show(['search', 'category', 'brand', 'product']),
		description:
			'The storefront: the United Kingdom in GBP (default) or Ireland in EUR, with its own listings. With a link, the link\'s storefront is used and must agree with it.',
		routing: { request: { body: { country: '={{ $value === "gb" ? undefined : $value }}' } } },
	},

	// -- Search Products --
	{
		displayName: 'Keywords',
		name: 'onbuySearchQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'kettle',
		displayOptions: show(['search']),
		description:
			"Keywords as typed in the site's search box, up to 15 words, e.g. kettle, wireless headphones or lego star wars",
		routing: { request: { body: { query: TEXT } } },
	},
	listingOptions('search', 'onbuySearchOptions'),

	// -- Get Category --
	{
		displayName: 'Category',
		name: 'onbuyCategory',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'kettles~c2584',
		displayOptions: show(['category']),
		description:
			"A category as the site names it (a name ending in ~c and its ID, e.g. kettles~c2584 or headphones~c3241), its ID (e.g. 2584) or an OnBuy category link such as https://www.onbuy.com/gb/kettles~c2584/. A product's breadcrumb gives them; a top-level department without ~c and an ID lists no products.",
		routing: { request: { body: { category: TEXT } } },
	},
	listingOptions('category', 'onbuyCategoryOptions'),

	// -- Get Brand --
	{
		displayName: 'Brand',
		name: 'onbuyBrand',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'sony',
		displayOptions: show(['brand']),
		description:
			"A brand page name as the site's brand links give it (e.g. sony, russell-hobbs or lego) or an OnBuy brand link such as https://www.onbuy.com/gb/brands/sony/. A product's brand page gives it.",
		routing: { request: { body: { brand: TEXT } } },
	},
	listingOptions('brand', 'onbuyBrandOptions'),

	// -- Get Product --
	{
		displayName: 'Look Up By',
		name: 'onbuyProductMode',
		type: 'options',
		default: 'url',
		options: [
			{ name: 'Product ID', value: 'id' },
			{ name: 'Product Link', value: 'url' },
		],
		displayOptions: show(['product']),
		description: 'A product link, or the product ID',
	},
	{
		displayName: 'Product URL',
		name: 'onbuyProductUrl',
		type: 'string',
		required: true,
		default: '',
		placeholder:
			'https://www.onbuy.com/gb/p/sony-wh-1000xm6-noise-canceling-wireless-headphones-black~p134388985/',
		displayOptions: show(['product'], { onbuyProductMode: ['url'] }),
		description:
			"An OnBuy product link as a product's link from a listing gives it (the link's storefront, /gb/ or /ie/, is used)",
		routing: { request: { body: { url: TEXT } } },
	},
	{
		displayName: 'Product ID',
		name: 'onbuyProductId',
		type: 'string',
		required: true,
		default: '',
		placeholder: '134388985',
		displayOptions: show(['product'], { onbuyProductMode: ['id'] }),
		description:
			"The product ID as a product's ID from a listing gives it (the number after ~p in a product link), looked up on the storefront chosen in Country",
		routing: { request: { body: { product_id: TEXT } } },
	},
	{
		displayName: 'Condition',
		name: 'onbuyProductCondition',
		type: 'options',
		default: 'new',
		options: [
			{ name: 'New', value: 'new' },
			{ name: 'Refurbished', value: 'refurbished' },
		],
		displayOptions: show(['product']),
		description: 'The buy box and the sellers of that condition: new (default) or refurbished',
		routing: {
			request: { body: { condition: '={{ $value === "new" ? undefined : $value }}' } },
		},
	},
];
