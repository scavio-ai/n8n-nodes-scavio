import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['reverb'], operation, ...extra },
});

// Reverb (reverb.com, the music gear marketplace; one global store priced for the buyer's currency and shipping
// region), 15 operations, 1 credit each, except Get Listing (2; 1 for a sold or ended listing), Get Shop (2), Get
// Seller Feedback (2) and Get Product Reviews by slug or URL (2; 1 by product ID). credits_used is the truth. Every
// operation carries a 180s timeout. Get Listing needs a listing ID or a URL; product, shop and feedback operations need
// a slug or a URL; Get Product Reviews needs a product ID, a slug or a URL; Category goes with its Product Type. The
// backend checks these (refused inputs: 400, not charged). body {} so operations with only optional inputs still post
// JSON. Price Guide values are Reverb's estimated value, as shown by Reverb.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 180000, body: {} },
});

const BILL = 'Failed calls and refused inputs are not charged; a not-found is charged.';
const MARKET =
	"Prices, shipping and totals are Reverb's own, converted to the chosen currency for a buyer in the shipping region.";
const PRIVACY =
	'Private sellers come by shop ID and storefront slug only: shop name, city and description are returned for business shops only, and feedback authors, recipients and reviewers are never returned.';
const PG = "Values are Reverb's estimated value, as shown by Reverb's Price Guide (not Scavio's).";

const CURRENCIES = ['USD', 'GBP', 'EUR', 'JPY', 'AUD', 'CAD'];
const CONDITIONS = [
	{ name: 'B-Stock', value: 'b-stock' },
	{ name: 'Brand New', value: 'brand-new' },
	{ name: 'Excellent', value: 'excellent' },
	{ name: 'Fair', value: 'fair' },
	{ name: 'Good', value: 'good' },
	{ name: 'Mint', value: 'mint' },
	{ name: 'Mint (Inventory)', value: 'mint-inventory' },
	{ name: 'New', value: 'new' },
	{ name: 'Non Functioning', value: 'non-functioning' },
	{ name: 'Poor', value: 'poor' },
	{ name: 'Used', value: 'used' },
	{ name: 'Very Good', value: 'very-good' },
];

const TEXT = '={{ String($value).trim() || undefined }}';
const LIST =
	'={{ String($value).includes(",") ? String($value).split(",").map((v) => v.trim()).filter((v) => v) : String($value).trim() || undefined }}';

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

const pageOption = (name: string, max: number, description: string): INodeProperties => ({
	displayName: 'Page',
	name,
	type: 'number',
	default: 1,
	typeOptions: { minValue: 1, maxValue: max },
	description,
	routing: { request: { body: { page: '={{ $value }}' } } },
});

const flag = (displayName: string, name: string, key: string, description: string): INodeProperties => ({
	displayName,
	name,
	type: 'boolean',
	default: false,
	description,
	routing: { request: { body: { [key]: '={{ $value || undefined }}' } } },
});

const marketOptions = (prefix: string): INodeProperties[] => [
	{
		displayName: 'Currency',
		name: `${prefix}Currency`,
		type: 'options',
		default: 'USD',
		options: CURRENCIES.map((c) => ({ name: c, value: c })),
		description: 'Display currency (default USD). Reverb converts each price to it.',
		routing: { request: { body: { currency: '={{ $value }}' } } },
	},
	{
		displayName: 'Language',
		name: `${prefix}Language`,
		type: 'options',
		default: 'en',
		options: [
			{ name: 'English', value: 'en' },
			{ name: 'French', value: 'fr' },
			{ name: 'German', value: 'de' },
			{ name: 'Italian', value: 'it' },
			{ name: 'Japanese', value: 'ja' },
			{ name: 'Spanish', value: 'es' },
		],
		description:
			"Translates Reverb's condition names and filter labels (default English); listing titles stay as the seller wrote them",
		routing: { request: { body: { language: '={{ $value }}' } } },
	},
	{
		displayName: 'Shipping Region',
		name: `${prefix}ShippingRegion`,
		type: 'string',
		default: '',
		placeholder: 'GB',
		description:
			"The buyer's country as a 2-letter code (US, GB, DE, JP, AU, CA ...); default the Continental U.S. Shipping prices and totals are Reverb's for this country, and listings that do not ship there are left out. A multi-country region is refused.",
		routing: { request: { body: { shipping_region: TEXT } } },
	},
];

const pgOptions = (prefix: string): INodeProperties[] => [
	{
		displayName: 'Conditions',
		name: `${prefix}Conditions`,
		type: 'multiOptions',
		default: [],
		options: [
			{ name: 'Excellent', value: 'excellent' },
			{ name: 'Fair', value: 'fair' },
			{ name: 'Good', value: 'good' },
			{ name: 'Mint', value: 'mint' },
			{ name: 'Poor', value: 'poor' },
			{ name: 'Very Good', value: 'very-good' },
		],
		description: "Used conditions (empty: mint, excellent, very good and good, as Reverb's Price Guide shows)",
		routing: { request: { body: { conditions: '={{ $value && $value.length ? $value : undefined }}' } } },
	},
	{
		displayName: 'Seller Country',
		name: `${prefix}Country`,
		type: 'string',
		default: '',
		placeholder: 'US',
		description: "Seller country of the sales Reverb's Price Guide uses, 2-letter code (default US)",
		routing: { request: { body: { country: TEXT } } },
	},
];

const slugFields = (operation: string, prefix: string, what: 'product' | 'shop', required = true): INodeProperties[] => [
	{
		displayName: what === 'product' ? 'Product Slug' : 'Shop Slug',
		name: `${prefix}Slug`,
		type: 'string',
		default: '',
		placeholder: what === 'product' ? 'boss-ds-1-distortion' : 'vintage-king',
		displayOptions: show([operation]),
		description:
			what === 'product'
				? `A Reverb product slug (slug from Get Product or a listing's product), e.g. boss-ds-1-distortion. Give a slug or a URL${required ? '' : ' (or a product ID)'}.`
				: "A Reverb shop's storefront slug (the shop slug of a listing), e.g. vintage-king. Give a slug or a URL.",
		routing: { request: { body: { slug: TEXT } } },
	},
	{
		displayName: 'URL',
		name: `${prefix}Url`,
		type: 'string',
		default: '',
		displayOptions: show([operation]),
		description: what === 'product' ? 'A reverb.com/p/ product link, instead of the slug' : 'A reverb.com/shop/ link, instead of the slug',
		routing: { request: { body: { url: TEXT } } },
	},
];

const priceGuideIdField = (operation: string, name: string): INodeProperties => ({
	displayName: 'Price Guide ID',
	name,
	type: 'string',
	required: true,
	default: '',
	placeholder: '881',
	displayOptions: show([operation]),
	description: 'A Reverb Price Guide ID (from Search Price Guide, Get Product or Get Listing), e.g. 881 (Boss DS-1)',
	routing: { request: { body: { price_guide_id: '={{ String($value).trim() }}' } } },
});

const sinceOption = (name: string, description: string): INodeProperties => ({
	displayName: 'Since',
	name,
	type: 'string',
	default: '',
	placeholder: '2025-01-01',
	description,
	routing: { request: { body: { since: TEXT } } },
});

export const reverbOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['reverb'] } },
		options: [
			{
				name: 'Get Brands',
				value: 'brands',
				action: 'Get reverb brands',
				description: `Reverb's brand directory, A to Z (about 995 makes): name, slug (the Make filter of Search Listings) and URL, optionally filtered by name. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/reverb/brands'),
			},
			{
				name: 'Get Categories',
				value: 'categories',
				action: 'Get reverb categories',
				description: `Reverb's category tree with live listing counts for the shipping region (counts depend on the region): slug (the Product Type or Category of Search Listings), name, count and subcategories. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/reverb/categories'),
			},
			{
				name: 'Get Listing',
				value: 'listing',
				action: 'Get a reverb listing',
				description: `One listing by ID or link: price in the chosen currency, condition, make, model, finish, specs, description (e-mail addresses and phone numbers removed), shipping, views, watchers, Price Guide ID, images and the shop. A sold or ended listing answers live false with its title, images and the catalog product Reverb now shows (no price; 1 credit). ${MARKET} ${PRIVACY} ${BILL} Costs 2 credits (1 for a sold or ended listing).`,
				routing: request('/api/v1/reverb/listing'),
			},
			{
				name: 'Get Price Guide',
				value: 'priceGuide',
				action: 'Get a reverb price guide',
				description: `Reverb's estimated value for one Price Guide ID: low, middle and high per used condition, now and 30 days ago (estimates_shown false when Reverb shows none). ${PG} ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/reverb/price-guide'),
			},
			{
				name: 'Get Price Guide History',
				value: 'priceGuideHistory',
				action: 'Get reverb price guide history',
				description: `Monthly sales count and average price for one Price Guide ID, as Reverb's Price Guide chart shows them (months without sales are absent). ${PG} ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/reverb/price-guide-history'),
			},
			{
				name: 'Get Price Guide Transactions',
				value: 'priceGuideTransactions',
				action: 'Get reverb price guide transactions',
				description: `Completed sales in Reverb's Price Guide for one Price Guide ID, newest first: date, condition and item price as shown (shipping and tax excluded). Rows carry no buyer or seller. ${PG} ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/reverb/price-guide-transactions'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a reverb product',
				description: `One catalog product (Reverb's product page) by slug or link: product ID, brand, model, finishes, year, made in, categories, specs, Price Guide IDs, review count and average rating, images. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/reverb/product'),
			},
			{
				name: 'Get Product Listings',
				value: 'productListings',
				action: 'Get reverb product listings',
				description: `Live listings of one catalog product by slug or link, 30 per page, with condition counts; condition all, new, used or one condition; Reverb's own order or by price. ${MARKET} ${PRIVACY} ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/reverb/product-listings'),
			},
			{
				name: 'Get Product Reviews',
				value: 'productReviews',
				action: 'Get reverb product reviews',
				description: `Reviews of one catalog product by product ID, slug or link, 5 per page in Reverb's order: title, text, rating, date, helpful votes and verified purchase, with the rating distribution. Reviewer names and avatars are never returned. ${BILL} Costs 1 credit by product ID, 2 by slug or URL.`,
				routing: request('/api/v1/reverb/product-reviews'),
			},
			{
				name: 'Get Search Suggestions',
				value: 'suggestions',
				action: 'Get reverb search suggestions',
				description: `The search suggestions Reverb shows for the start of a search, each with a few live listing IDs Reverb pairs with it. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/reverb/suggestions'),
			},
			{
				name: 'Get Seller Feedback',
				value: 'sellerFeedback',
				action: 'Get reverb seller feedback',
				description: `Feedback a shop's owner received, newest first, by shop slug or link: rating (1-5), message, date, item title and role (seller or buyer), with the rating percent and feedback count. Author and recipient names and the seller's replies are never returned. ${BILL} Costs 2 credits.`,
				routing: request('/api/v1/reverb/seller-feedback'),
			},
			{
				name: 'Get Shop',
				value: 'shop',
				action: 'Get a reverb shop',
				description: `One shop by storefront slug or link: shop ID, country, business, physical store, Preferred Seller, quick shipper and responder badges, vacation, feedback count and rating percent (Reverb's own figures), return policy and live listings that ship to the shipping region; business shops also name, city, region and description. ${PRIVACY} ${BILL} Costs 2 credits.`,
				routing: request('/api/v1/reverb/shop'),
			},
			{
				name: 'Get Shop Listings',
				value: 'shopListings',
				action: 'Get reverb shop listings',
				description: `A shop's listings by slug or link, 45 per page: live (default), sold (sold and ended) or all, as the shop page lists them. The sold view is Reverb's own mixed page, and sold rows carry the list price as shown with no sale date. ${MARKET} ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/reverb/shop-listings'),
			},
			{
				name: 'Search Listings',
				value: 'search',
				action: 'Search reverb listings',
				description: `Listings by keywords and / or filters, with Reverb's sorts and its condition, make, category, price, year, seller location, country of origin, deal, shipping and offer filters, plus filter tokens from facets; 60 per page, up to 166 pages (about 9,960 results per search, as on Reverb). Promoted rows are flagged; Sold lists listings Reverb shows as sold with their list price as shown and no sale date. ${MARKET} ${PRIVACY} ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/reverb/search'),
			},
			{
				name: 'Search Price Guide',
				value: 'priceGuideSearch',
				action: 'Search the reverb price guide',
				description: `Catalog products by name for Reverb's Price Guide, most sold first: product ID, slug, brand, finishes, Price Guide IDs and the estimated value range per condition. ${PG} ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/reverb/price-guide-search'),
			},
		],
		default: 'search',
	},
];

export const reverbFields: INodeProperties[] = [
	// -- Search Listings --
	{
		displayName: 'Query',
		name: 'reverbSearchQuery',
		type: 'string',
		default: '',
		placeholder: 'fender stratocaster',
		displayOptions: show(['search']),
		description: 'Search keywords. Optional when a filter is set.',
		routing: { request: { body: { query: TEXT } } },
	},
	options('reverbSearchOptions', ['search'], [
		flag('Accepts Offers', 'reverbSearchAcceptsOffers', 'accepts_offers', 'Whether to keep only listings that accept offers'),
		{
			displayName: 'Category',
			name: 'reverbSearchCategory',
			type: 'string',
			default: '',
			placeholder: 'solid-body',
			description: 'A subcategory slug (subcategory slug from Get Categories), with its Product Type',
			routing: { request: { body: { category: TEXT } } },
		},
		{
			displayName: 'Condition',
			name: 'reverbSearchCondition',
			type: 'options',
			default: 'used',
			options: CONDITIONS,
			description: 'One condition',
			routing: { request: { body: { condition: '={{ $value }}' } } },
		},
		{
			displayName: 'Country of Origin',
			name: 'reverbSearchCountryOfOrigin',
			type: 'string',
			default: '',
			placeholder: 'JP',
			description: 'Where the item was made: a 2-letter country code',
			routing: { request: { body: { country_of_origin: TEXT } } },
		},
		flag('Deals', 'reverbSearchDeals', 'deals', "Whether to keep only Reverb's Deals and Steals"),
		{
			displayName: 'Filters',
			name: 'reverbSearchFilters',
			type: 'string',
			default: '',
			placeholder: 'decades=1970s',
			description: 'Filter tokens exactly as the facets of a search give them (filter), up to 12, comma-separated',
			routing: { request: { body: { filters: LIST } } },
		},
		flag('Free Expedited Shipping', 'reverbSearchFreeExpedited', 'free_expedited_shipping', 'Whether to keep only listings with free expedited shipping'),
		flag('Free Shipping', 'reverbSearchFreeShipping', 'free_shipping', 'Whether to keep only listings with free shipping to the shipping region'),
		flag('Handmade', 'reverbSearchHandmade', 'handmade', 'Whether to keep only handmade items'),
		{
			displayName: 'Item Region',
			name: 'reverbSearchItemRegion',
			type: 'string',
			default: '',
			placeholder: 'US',
			description: 'Seller location: a 2-letter country code (or US_CON)',
			routing: { request: { body: { item_region: TEXT } } },
		},
		flag('Local Pickup', 'reverbSearchLocalPickup', 'local_pickup', 'Whether to keep only listings that offer local pickup'),
		{
			displayName: 'Make',
			name: 'reverbSearchMake',
			type: 'string',
			default: '',
			placeholder: 'fender',
			description: 'Brand slugs (slug from Get Brands), up to 5, comma-separated',
			routing: { request: { body: { make: LIST } } },
		},
		flag('On Sale', 'reverbSearchOnSale', 'on_sale', 'Whether to keep only listings on sale (original price and price ribbon as shown)'),
		pageOption('reverbSearchPage', 166, 'Page (1-166), 60 listings per page'),
		flag('Preferred Seller', 'reverbSearchPreferredSeller', 'preferred_seller', 'Whether to keep only Reverb Preferred Sellers'),
		{
			displayName: 'Price Max',
			name: 'reverbSearchPriceMax',
			type: 'number',
			default: 0,
			typeOptions: { minValue: 0, maxValue: 10000000 },
			description: 'Highest price, in the chosen currency',
			routing: { request: { body: { price_max: '={{ $value }}' } } },
		},
		{
			displayName: 'Price Min',
			name: 'reverbSearchPriceMin',
			type: 'number',
			default: 0,
			typeOptions: { minValue: 0, maxValue: 10000000 },
			description: 'Lowest price, in the chosen currency',
			routing: { request: { body: { price_min: '={{ $value }}' } } },
		},
		{
			displayName: 'Product Type',
			name: 'reverbSearchProductType',
			type: 'string',
			default: '',
			placeholder: 'electric-guitars',
			description: 'A root category slug (slug from Get Categories)',
			routing: { request: { body: { product_type: TEXT } } },
		},
		flag('Sold', 'reverbSearchSold', 'sold', 'Whether to list listings Reverb shows as sold (list price as shown, no sale date)'),
		{
			displayName: 'Sort',
			name: 'reverbSearchSort',
			type: 'options',
			default: 'best_match',
			options: [
				{ name: 'Best Match', value: 'best_match' },
				{ name: 'Newest', value: 'newest' },
				{ name: 'Price: High to Low', value: 'price_high' },
				{ name: 'Price: Low to High', value: 'price_low' },
			],
			description: "Reverb's own sorts (default best match)",
			routing: { request: { body: { sort: '={{ $value }}' } } },
		},
		{
			displayName: 'Year Max',
			name: 'reverbSearchYearMax',
			type: 'number',
			default: 2026,
			typeOptions: { minValue: 1800, maxValue: 2100 },
			description: 'Latest model year',
			routing: { request: { body: { year_max: '={{ $value }}' } } },
		},
		{
			displayName: 'Year Min',
			name: 'reverbSearchYearMin',
			type: 'number',
			default: 1950,
			typeOptions: { minValue: 1800, maxValue: 2100 },
			description: 'Earliest model year',
			routing: { request: { body: { year_min: '={{ $value }}' } } },
		},
		...marketOptions('reverbSearch'),
	]),

	// -- Get Listing --
	{
		displayName: 'Listing ID',
		name: 'reverbListingId',
		type: 'string',
		default: '',
		placeholder: '92216326',
		displayOptions: show(['listing']),
		description: 'A Reverb listing ID (the number in reverb.com/item/ID-...; listing_id of a search result). Give a listing ID or a URL.',
		routing: { request: { body: { id: TEXT } } },
	},
	{
		displayName: 'URL',
		name: 'reverbListingUrl',
		type: 'string',
		default: '',
		displayOptions: show(['listing']),
		description: 'A reverb.com/item/ link, instead of the listing ID',
		routing: { request: { body: { url: TEXT } } },
	},
	options('reverbListingOptions', ['listing'], marketOptions('reverbListing')),

	// -- Get Product --
	...slugFields('product', 'reverbProduct', 'product'),

	// -- Get Product Listings --
	...slugFields('productListings', 'reverbProductListings', 'product'),
	options('reverbProductListingsOptions', ['productListings'], [
		{
			displayName: 'Condition',
			name: 'reverbProductListingsCondition',
			type: 'options',
			default: 'all',
			options: [{ name: 'All', value: 'all' }, ...CONDITIONS],
			description: 'All (default), new, used (used and B-Stock) or one condition',
			routing: { request: { body: { condition: '={{ $value }}' } } },
		},
		pageOption('reverbProductListingsPage', 332, 'Page (1-332), 30 listings per page'),
		{
			displayName: 'Sort',
			name: 'reverbProductListingsSort',
			type: 'options',
			default: 'default',
			options: [
				{ name: 'Default', value: 'default' },
				{ name: 'Price: High to Low', value: 'price_high' },
				{ name: 'Price: Low to High', value: 'price_low' },
			],
			description: "Default is Reverb's own order",
			routing: { request: { body: { sort: '={{ $value }}' } } },
		},
		...marketOptions('reverbProductListings'),
	]),

	// -- Search Price Guide --
	{
		displayName: 'Query',
		name: 'reverbPriceGuideSearchQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'boss ds-1',
		displayOptions: show(['priceGuideSearch']),
		description: 'Product name or model',
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
	options('reverbPriceGuideSearchOptions', ['priceGuideSearch'], [
		pageOption('reverbPriceGuideSearchPage', 1000, 'Page, 1-based'),
		{
			displayName: 'Page Size',
			name: 'reverbPriceGuideSearchPageSize',
			type: 'number',
			default: 9,
			typeOptions: { minValue: 1, maxValue: 24 },
			description: 'Products per page, 1-24 (default 9)',
			routing: { request: { body: { page_size: '={{ $value }}' } } },
		},
		{
			displayName: 'Seller Country',
			name: 'reverbPriceGuideSearchCountry',
			type: 'string',
			default: '',
			placeholder: 'US',
			description: "Seller country of the sales Reverb's Price Guide uses, 2-letter code (default US)",
			routing: { request: { body: { country: TEXT } } },
		},
		...marketOptions('reverbPriceGuideSearch'),
	]),

	// -- Get Price Guide --
	priceGuideIdField('priceGuide', 'reverbPriceGuideId'),
	options('reverbPriceGuideOptions', ['priceGuide'], [...pgOptions('reverbPriceGuide'), ...marketOptions('reverbPriceGuide')]),

	// -- Get Price Guide Transactions --
	priceGuideIdField('priceGuideTransactions', 'reverbPriceGuideTransactionsId'),
	options('reverbPriceGuideTransactionsOptions', ['priceGuideTransactions'], [
		...pgOptions('reverbPriceGuideTransactions'),
		pageOption('reverbPriceGuideTransactionsPage', 1000, 'Page, 1-based'),
		{
			displayName: 'Page Size',
			name: 'reverbPriceGuideTransactionsPageSize',
			type: 'number',
			default: 20,
			typeOptions: { minValue: 1, maxValue: 50 },
			description: 'Sales per page, 1-50 (default 20)',
			routing: { request: { body: { page_size: '={{ $value }}' } } },
		},
		sinceOption('reverbPriceGuideTransactionsSince', 'Only sales from this date (YYYY-MM-DD, from 2010-01-01)'),
		...marketOptions('reverbPriceGuideTransactions'),
	]),

	// -- Get Price Guide History --
	priceGuideIdField('priceGuideHistory', 'reverbPriceGuideHistoryId'),
	options('reverbPriceGuideHistoryOptions', ['priceGuideHistory'], [
		...pgOptions('reverbPriceGuideHistory'),
		sinceOption(
			'reverbPriceGuideHistorySince',
			'First month (YYYY-MM-DD, from 2010-01-01; default the first day of the month two years ago)',
		),
		...marketOptions('reverbPriceGuideHistory'),
	]),

	// -- Get Shop --
	...slugFields('shop', 'reverbShop', 'shop'),
	options('reverbShopOptions', ['shop'], marketOptions('reverbShop')),

	// -- Get Shop Listings --
	...slugFields('shopListings', 'reverbShopListings', 'shop'),
	options('reverbShopListingsOptions', ['shopListings'], [
		pageOption('reverbShopListingsPage', 221, 'Page (1-221), 45 listings per page'),
		{
			displayName: 'Status',
			name: 'reverbShopListingsStatus',
			type: 'options',
			default: 'live',
			options: [
				{ name: 'All', value: 'all' },
				{ name: 'Live', value: 'live' },
				{ name: 'Sold', value: 'sold' },
			],
			description: 'Live (default), sold (sold and ended) or all, as the shop page lists them',
			routing: { request: { body: { status: '={{ $value }}' } } },
		},
		...marketOptions('reverbShopListings'),
	]),

	// -- Get Seller Feedback --
	...slugFields('sellerFeedback', 'reverbSellerFeedback', 'shop'),
	options('reverbSellerFeedbackOptions', ['sellerFeedback'], [
		pageOption('reverbSellerFeedbackPage', 1000, 'Page, 1-based'),
		{
			displayName: 'Page Size',
			name: 'reverbSellerFeedbackPageSize',
			type: 'number',
			default: 10,
			typeOptions: { minValue: 1, maxValue: 50 },
			description: 'Entries per page, 1-50 (default 10)',
			routing: { request: { body: { page_size: '={{ $value }}' } } },
		},
		{
			displayName: 'Type',
			name: 'reverbSellerFeedbackType',
			type: 'options',
			default: 'all',
			options: [
				{ name: 'All', value: 'all' },
				{ name: 'As Buyer', value: 'as_buyer' },
				{ name: 'As Seller', value: 'as_seller' },
			],
			description: "Feedback the shop's owner received in that role (default all)",
			routing: { request: { body: { type: '={{ $value }}' } } },
		},
	]),

	// -- Get Product Reviews --
	{
		displayName: 'Product ID',
		name: 'reverbProductReviewsProductId',
		type: 'string',
		default: '',
		placeholder: '61',
		displayOptions: show(['productReviews']),
		description: 'A Reverb product ID (product ID from Get Product), e.g. 61 (Boss DS-1). Give a product ID, a slug or a URL; by product ID costs 1 credit.',
		routing: { request: { body: { product_id: TEXT } } },
	},
	...slugFields('productReviews', 'reverbProductReviews', 'product', false),
	options('reverbProductReviewsOptions', ['productReviews'], [
		pageOption('reverbProductReviewsPage', 1000, 'Page, 1-based, 5 reviews per page'),
		flag('Verified Only', 'reverbProductReviewsVerifiedOnly', 'verified_only', 'Whether to keep only reviews Reverb marks as purchased on Reverb'),
	]),

	// -- Get Search Suggestions --
	{
		displayName: 'Query',
		name: 'reverbSuggestionsQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'fender jazz',
		displayOptions: show(['suggestions']),
		description: 'The start of a search, as typed',
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
	options('reverbSuggestionsOptions', ['suggestions'], marketOptions('reverbSuggestions')),

	// -- Get Brands --
	options('reverbBrandsOptions', ['brands'], [
		{
			displayName: 'Query',
			name: 'reverbBrandsQuery',
			type: 'string',
			default: '',
			placeholder: 'fender',
			description: 'Only brands whose name or slug contains this text',
			routing: { request: { body: { query: TEXT } } },
		},
	]),

	// -- Get Categories --
	options('reverbCategoriesOptions', ['categories'], marketOptions('reverbCategories')),
];
