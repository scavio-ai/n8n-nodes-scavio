import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['alibaba'], operation, ...extra },
});

// Alibaba.com (the global B2B marketplace where buyers source from manufacturers and wholesale suppliers), 11 operations,
// 1 credit each; credits_used is the truth. One global catalogue in 16 display languages and 10 display currencies.
// Every operation carries a 180s timeout.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 180000 },
});

const SITE =
	'Alibaba.com (the global B2B marketplace where buyers source from manufacturers and wholesale suppliers; prices are the suppliers\' wholesale quotes, set in USD and shown in the display currency)';
const SUPPLIER_BRIEF =
	'supplier (company name and ID, country, years, verified, verified by, certifications, store rating, review count, shop host, URL)';
const NOT_COVERED = 'Review text, top-ranking and deals pages, and image search are not covered.';
const BILL = 'Failed calls and refused inputs are not charged; a not-found is charged.';
const PRIVACY = "The buyer's name is never returned; phone numbers and email addresses typed into a request are removed.";

const LANGUAGES: INodeProperties['options'] = [
	{ name: 'Arabic', value: 'ar' },
	{ name: 'Dutch', value: 'nl' },
	{ name: 'English', value: 'en' },
	{ name: 'French', value: 'fr' },
	{ name: 'German', value: 'de' },
	{ name: 'Hebrew', value: 'he' },
	{ name: 'Indonesian', value: 'id' },
	{ name: 'Italian', value: 'it' },
	{ name: 'Japanese', value: 'ja' },
	{ name: 'Korean', value: 'ko' },
	{ name: 'Portuguese', value: 'pt' },
	{ name: 'Russian', value: 'ru' },
	{ name: 'Spanish', value: 'es' },
	{ name: 'Thai', value: 'th' },
	{ name: 'Turkish', value: 'tr' },
	{ name: 'Vietnamese', value: 'vi' },
];

const CURRENCIES: INodeProperties['options'] = [
	{ name: 'AUD', value: 'AUD' },
	{ name: 'BRL', value: 'BRL' },
	{ name: 'CAD', value: 'CAD' },
	{ name: 'EUR', value: 'EUR' },
	{ name: 'GBP', value: 'GBP' },
	{ name: 'INR', value: 'INR' },
	{ name: 'JPY', value: 'JPY' },
	{ name: 'KRW', value: 'KRW' },
	{ name: 'MXN', value: 'MXN' },
	{ name: 'USD', value: 'USD' },
];

const currencyOption: INodeProperties = {
	displayName: 'Currency',
	name: 'alibabaCurrency',
	type: 'options',
	default: 'USD',
	options: CURRENCIES,
	description: 'Display currency; suppliers set prices in USD and the site converts them for display',
	routing: { request: { body: { currency: '={{ $value === "USD" ? undefined : $value }}' } } },
};

const languageOption: INodeProperties = {
	displayName: 'Language',
	name: 'alibabaLanguage',
	type: 'options',
	default: 'en',
	options: LANGUAGES,
	description: 'Display language: the same listings, translated by Alibaba.com (titles, spec names, units)',
	routing: { request: { body: { language: '={{ $value === "en" ? undefined : $value }}' } } },
};

const pageOption = (pageSize: number): INodeProperties => ({
	displayName: 'Page',
	name: 'alibabaPage',
	type: 'number',
	default: 1,
	typeOptions: { minValue: 1, maxValue: 100 },
	description: `Page, 1-100 (${pageSize} a page); total_pages says how deep the list goes`,
	routing: { request: { body: { page: '={{ $value > 1 ? $value : undefined }}' } } },
});

const supplierCountryOption: INodeProperties = {
	displayName: 'Supplier Country',
	name: 'alibabaSupplierCountry',
	type: 'string',
	default: '',
	placeholder: 'CN',
	description: 'Supplier location, a two-letter country code (CN, IN, VN, US, ...)',
	routing: { request: { body: { supplier_country: '={{ String($value).trim().toUpperCase() || undefined }}' } } },
};

export const alibabaOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['alibaba'] } },
		options: [
			{
				name: 'Get Buying Request',
				value: 'buyingRequest',
				action: 'Get an alibaba com buying request',
				description: `One buying request (RFQ) in full on ${SITE} by buying request ID or link: RFQ number, title, category path, quantity, ship-to country, posted date, quotes left and received, the specifications as the buyer filled them, the full details and the attachment count. ${PRIVACY} A request that does not exist or is closed is a charged 404. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/alibaba/buying-request'),
			},
			{
				name: 'Get Category Products',
				value: 'category',
				action: 'Get alibaba com category products',
				description: `One category's products on ${SITE}, 40 a page, with its subcategories and breadcrumb: unit price, MOQ, units sold and the supplier. Category pages are shown in USD only. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/alibaba/category'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get an alibaba com product',
				description: `One product of ${SITE} by product ID or link: quantity price tiers (with the supplier's USD price), MOQ, order multiple, lead time per quantity band, sample price, variants with stock and ships-from, specs, certifications, rating and the supplier's business metrics. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/alibaba/product'),
			},
			{
				name: 'Get Related Products',
				value: 'related',
				action: 'Get alibaba com related products',
				description: `The products ${SITE} recommends on a product's page (about 100), by product ID or link: title, image, price, MOQ and badge. The site shows these cards without a product ID or link, so none is returned: search a title to open one. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/alibaba/related'),
			},
			{
				name: 'Get Search Suggestions',
				value: 'suggestions',
				action: 'Get alibaba com search suggestions',
				description: `Up to 10 search phrases ${SITE} suggests for the start of a query. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/alibaba/suggestions'),
			},
			{
				name: 'Get Shipping Estimate',
				value: 'shipping',
				action: 'Get an alibaba com shipping estimate',
				description: `A product's shipping line as ${SITE} shows it to a buyer in the United States, by product ID or link: method, fee, free shipping, delivery (guaranteed date or transit time), delivery type, and freight_rate_only when the site shows its general sea-freight rate instead of a price for this product. United States only. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/alibaba/shipping'),
			},
			{
				name: 'Get Supplier',
				value: 'supplier',
				action: 'Get an alibaba com supplier',
				description: `One supplier's company profile on ${SITE} by shop name or link: business type, years, verification, 12-month performance against the industry average, main markets, trade and production capabilities, certifications. Business data; no contact person is returned. ${NOT_COVERED} ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/alibaba/supplier'),
			},
			{
				name: 'Get Supplier Products',
				value: 'supplierProducts',
				action: 'Get alibaba com supplier products',
				description: `One supplier's product list on ${SITE}, most recently updated first, 16 a page, with the shop's own product groups. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/alibaba/supplier-products'),
			},
			{
				name: 'Search Buying Requests',
				value: 'buyingRequests',
				action: 'Search alibaba com buying requests',
				description: `Search the open buying requests (RFQs) buyers post on ${SITE}, 20 a page: buying_request_id, RFQ number, title, description snippet, image, quantity, delivery country, posted, quotes left, attachments flag, buyer badges and URL. Leave the query out for every open request. ${PRIVACY} ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/alibaba/buying-requests'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search alibaba com products',
				description: `Search products on ${SITE}, 48 a page: total, total_pages, has_more, count, items (product_id, title, URL, image, unit price or range, promo price, MOQ, sponsored, units sold, delivery estimate, certifications, ${SUPPLIER_BRIEF}) and facets (categories, supplier countries, delivery dates). ${NOT_COVERED} ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/alibaba/search'),
			},
			{
				name: 'Search Suppliers',
				value: 'suppliers',
				action: 'Search alibaba com suppliers',
				description: `Search manufacturers and trading companies on ${SITE}, 20 a page: company name, shop host, years, verification, rating, response time, online revenue, main products, floor area, staff and sample products. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/alibaba/suppliers'),
			},
		],
		default: 'search',
	},
];

export const alibabaFields: INodeProperties[] = [
	// -- Search Products, Search Suppliers, Get Search Suggestions --
	{
		displayName: 'Query',
		name: 'alibabaQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'led strip lights',
		displayOptions: show(['search', 'suppliers', 'suggestions']),
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
		description: "Search words (letters, digits, spaces and - ' & + .); for suggestions, the start of a search",
	},
	{
		displayName: 'Additional Options',
		name: 'alibabaSearchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['search']),
		options: [
			{
				displayName: 'Category ID',
				name: 'alibabaCategoryFilter',
				type: 'string',
				default: '',
				placeholder: '39',
				description: "Limit to a category: a facets.categories[] ID or a category's category_id",
				routing: { request: { body: { category_id: '={{ String($value).trim() || undefined }}' } } },
			},
			currencyOption,
			{
				displayName: 'Delivery By',
				name: 'alibabaDeliveryBy',
				type: 'number',
				default: 0,
				typeOptions: { minValue: 0, maxValue: 31 },
				description: 'Guaranteed delivery by a date: an ID from facets.delivery_by (the day of the month in its label); 0 for any',
				routing: { request: { body: { delivery_by: '={{ $value > 0 ? $value : undefined }}' } } },
			},
			languageOption,
			{
				displayName: 'Max MOQ',
				name: 'alibabaMoqMax',
				type: 'number',
				default: 0,
				typeOptions: { minValue: 0 },
				description: 'Highest minimum order quantity; 0 for no bound',
				routing: { request: { body: { moq_max: '={{ $value > 0 ? $value : undefined }}' } } },
			},
			{
				displayName: 'Min Supplier Rating',
				name: 'alibabaMinReviewScore',
				type: 'options',
				default: 'any',
				options: [
					{ name: '4 and Up', value: '4' },
					{ name: '4.5 and Up', value: '4.5' },
					{ name: '5', value: '5' },
					{ name: 'Any', value: 'any' },
				],
				description: "Lowest supplier store rating",
				routing: { request: { body: { min_review_score: '={{ $value === "any" ? undefined : Number($value) }}' } } },
			},
			pageOption(48),
			{
				displayName: 'Price Max',
				name: 'alibabaPriceMax',
				type: 'number',
				default: 0,
				typeOptions: { minValue: 0, numberPrecision: 2 },
				description: 'Highest unit price, in the display currency; 0 for no bound',
				routing: { request: { body: { price_max: '={{ $value > 0 ? $value : undefined }}' } } },
			},
			{
				displayName: 'Price Min',
				name: 'alibabaPriceMin',
				type: 'number',
				default: 0,
				typeOptions: { minValue: 0, numberPrecision: 2 },
				description: 'Lowest unit price, in the display currency; 0 for no bound',
				routing: { request: { body: { price_min: '={{ $value > 0 ? $value : undefined }}' } } },
			},
			{
				displayName: 'Sample Available',
				name: 'alibabaSampleAvailable',
				type: 'boolean',
				default: false,
				description: 'Whether to return only products offered as a sample order (paid samples)',
				routing: { request: { body: { sample_available: '={{ $value ? true : undefined }}' } } },
			},
			{
				displayName: 'Sort',
				name: 'alibabaSort',
				type: 'options',
				default: 'relevance',
				options: [
					{ name: 'Most Ordered (Last 180 Days)', value: 'orders' },
					{ name: 'Relevance', value: 'relevance' },
					{ name: 'Supplier Response Rate', value: 'response_rate' },
				],
				routing: { request: { body: { sort: '={{ $value === "relevance" ? undefined : $value }}' } } },
			},
			supplierCountryOption,
			{
				displayName: 'Trade Assurance',
				name: 'alibabaTradeAssurance',
				type: 'boolean',
				default: false,
				description: 'Whether to return only suppliers offering Trade Assurance',
				routing: { request: { body: { trade_assurance: '={{ $value ? true : undefined }}' } } },
			},
			{
				displayName: 'Verified Supplier',
				name: 'alibabaVerifiedSupplier',
				type: 'boolean',
				default: false,
				description: 'Whether to return only Verified Suppliers (credentials inspected by a third-party company)',
				routing: { request: { body: { verified_supplier: '={{ $value ? true : undefined }}' } } },
			},
		],
	},
	{
		displayName: 'Additional Options',
		name: 'alibabaSuppliersOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['suppliers']),
		options: [pageOption(20), supplierCountryOption],
	},

	// -- Get Product, Get Shipping Estimate, Get Related Products --
	{
		displayName: 'Look Up By',
		name: 'alibabaLookupBy',
		type: 'options',
		default: 'product_id',
		options: [
			{ name: 'Product ID', value: 'product_id' },
			{ name: 'Product Link', value: 'url' },
		],
		displayOptions: show(['product', 'shipping', 'related']),
		description: 'Whether to send a product ID or a product link on alibaba.com',
	},
	{
		displayName: 'Product ID',
		name: 'alibabaProductId',
		type: 'string',
		required: true,
		default: '',
		placeholder: '1601315292887',
		displayOptions: show(['product', 'shipping', 'related'], { alibabaLookupBy: ['product_id'] }),
		routing: { request: { body: { product_id: '={{ String($value).trim() }}' } } },
		description: "The product's numeric ID (items[].product_id)",
	},
	{
		displayName: 'Product Link',
		name: 'alibabaProductUrl',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'https://www.alibaba.com/product-detail/...',
		displayOptions: show(['product', 'shipping', 'related'], { alibabaLookupBy: ['url'] }),
		routing: { request: { body: { url: '={{ String($value).trim() }}' } } },
		description: 'A product link on alibaba.com (any language host)',
	},
	{
		displayName: 'Additional Options',
		name: 'alibabaProductOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['product']),
		options: [currencyOption, languageOption],
	},

	// -- Get Supplier, Get Supplier Products --
	{
		displayName: 'Supplier',
		name: 'alibabaSupplier',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'chishuo.en.alibaba.com',
		displayOptions: show(['supplier', 'supplierProducts']),
		routing: { request: { body: { supplier: '={{ String($value).trim() }}' } } },
		description: "The supplier's shop host (supplier.shop_host), its shop name (supplier.subdomain, e.g. chishuo) or a link on the shop",
	},
	{
		displayName: 'Additional Options',
		name: 'alibabaSupplierProductsOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['supplierProducts']),
		options: [pageOption(16)],
	},

	// -- Get Category Products --
	{
		displayName: 'Category',
		name: 'alibabaCategory',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'Lights-Lighting_39',
		displayOptions: show(['category']),
		routing: { request: { body: { category: '={{ String($value).trim() }}' } } },
		description: 'A category slug_id (subcategories[].category, breadcrumb[].category), its numeric ID (39) or a category link',
	},
	{
		displayName: 'Additional Options',
		name: 'alibabaCategoryOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['category']),
		options: [pageOption(40)],
	},

	// -- Search Buying Requests --
	{
		displayName: 'Additional Options',
		name: 'alibabaBuyingRequestsOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['buyingRequests']),
		options: [
			{
				displayName: 'Delivery Country',
				name: 'alibabaRfqCountry',
				type: 'string',
				default: '',
				placeholder: 'US',
				description: 'Only requests shipping to this country, a two-letter country code (US, GB, DE, AE, ...)',
				routing: { request: { body: { country: '={{ String($value).trim().toUpperCase() || undefined }}' } } },
			},
			pageOption(20),
			{
				displayName: 'Posted Within',
				name: 'alibabaRfqPostedWithin',
				type: 'options',
				default: 'any',
				options: [
					{ name: 'Any Time', value: 'any' },
					{ name: 'Last 12 Hours', value: '12h' },
					{ name: 'Last 24 Hours', value: '24h' },
					{ name: 'Last 3 Days', value: '3d' },
					{ name: 'Last 3 Hours', value: '3h' },
					{ name: 'Last 7 Days', value: '7d' },
					{ name: 'Last Hour', value: '1h' },
				],
				description: 'Only requests posted in this window',
				routing: { request: { body: { posted_within: '={{ $value === "any" ? undefined : $value }}' } } },
			},
			{
				displayName: 'Query',
				name: 'alibabaRfqQuery',
				type: 'string',
				default: '',
				placeholder: 'led strip',
				description: "Search words in the requests (letters, digits, spaces and - ' & + .); leave empty for every open request",
				routing: { request: { body: { query: '={{ String($value).trim() || undefined }}' } } },
			},
			{
				displayName: 'Sort',
				name: 'alibabaRfqSort',
				type: 'options',
				default: 'relevance',
				options: [
					{ name: 'Newest', value: 'newest' },
					{ name: 'Relevance', value: 'relevance' },
				],
				routing: { request: { body: { sort: '={{ $value === "relevance" ? undefined : $value }}' } } },
			},
		],
	},

	// -- Get Buying Request --
	{
		displayName: 'Look Up By',
		name: 'alibabaRfqLookupBy',
		type: 'options',
		default: 'buying_request_id',
		options: [
			{ name: 'Buying Request ID', value: 'buying_request_id' },
			{ name: 'Buying Request Link', value: 'url' },
		],
		displayOptions: show(['buyingRequest']),
		description: 'Whether to send a buying request ID or a buying request link',
	},
	{
		displayName: 'Buying Request ID',
		name: 'alibabaBuyingRequestId',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'ID1Si01WFHKP3VF9SjtdHSP-...',
		displayOptions: show(['buyingRequest'], { alibabaRfqLookupBy: ['buying_request_id'] }),
		routing: { request: { body: { buying_request_id: '={{ String($value).trim() }}' } } },
		description: 'The items[].buying_request_id from Search Buying Requests (starts with ID1)',
	},
	{
		displayName: 'Buying Request Link',
		name: 'alibabaBuyingRequestUrl',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'https://sourcing.alibaba.com/rfq_detail.htm?p=...',
		displayOptions: show(['buyingRequest'], { alibabaRfqLookupBy: ['url'] }),
		routing: { request: { body: { url: '={{ String($value).trim() }}' } } },
		description: "The request's link on sourcing.alibaba.com, as Search Buying Requests returns it",
	},
];
