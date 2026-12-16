import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['alibaba1688'], operation, ...extra },
});

// 1688.com (Alibaba's China domestic wholesale marketplace, where factories sell in bulk in CNY), 3 operations, 1 credit
// each, 2 for product with premium; credits_used is the truth. The route path stays /api/v1/1688/...; the resource value is `alibaba1688` because
// an identifier cannot start with a digit. Search and product carry a 120s timeout, product reviews 180s.
const request = (url: string, timeout = 120000) => ({
	request: { method: 'POST' as const, url, timeout },
});

const SITE = "1688.com (Alibaba's China domestic wholesale marketplace, where factories sell in bulk in CNY)";
const NOT_COVERED =
	'Shop pages, full review history, Taobao, search suggestions and the category tree are not covered.';
const BILL =
	'When 1688.com asks for a verification step, the call fails and is not charged; try again later. Other failed calls and refused inputs are not charged; a not-found is charged.';

const offerFields = (operations: string[]): INodeProperties[] => [
	{
		displayName: 'Look Up By',
		name: 'alibaba1688LookupBy',
		type: 'options',
		default: 'offer_id',
		options: [
			{ name: 'Offer ID', value: 'offer_id' },
			{ name: 'Offer Link', value: 'url' },
		],
		displayOptions: show(operations),
		description: 'Whether to send a 1688.com offer ID or an offer link',
	},
	{
		displayName: 'Offer ID',
		name: 'alibaba1688OfferId',
		type: 'string',
		required: true,
		default: '',
		placeholder: '844959449618',
		displayOptions: show(operations, { alibaba1688LookupBy: ['offer_id'] }),
		routing: { request: { body: { offer_id: '={{ String($value).trim() }}' } } },
		description: 'A 1688.com offer ID (items[].product_id from Search Products, 6 to 15 digits)',
	},
	{
		displayName: 'Offer Link',
		name: 'alibaba1688OfferUrl',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'https://detail.1688.com/offer/844959449618.html',
		displayOptions: show(operations, { alibaba1688LookupBy: ['url'] }),
		routing: { request: { body: { url: '={{ String($value).trim() }}' } } },
		description: 'A 1688.com offer link (detail.1688.com/offer/...)',
	},
];

export const alibaba1688Operations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['alibaba1688'] } },
		options: [
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a 1688 com product',
				description: `One offer of ${SITE} by offer ID or link, in Chinese with prices in CNY: price breaks by order quantity, MOQ, total stock, units sold, rating summary, SKU table with price and stock, specs, pack sizes and weights, shipping (ships from, delivery promise), services, images and the supplier (factory flag, service score, 3-month repeat rate). An offer whose prices the supplier shows to approved buyers only comes back with every price null. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/1688/product'),
			},
			{
				name: 'Get Product Reviews',
				value: 'productReviews',
				action: 'Get 1688 com product reviews',
				description: `The reviews shown on one offer page of ${SITE} (usually 3 to 7: the first page only), the offer's review summary (good rate, average rating, review count, tags) and the supplier's business card (business type, location, years, repeat rate, service scores, factory facts). Reviews carry no star rating each and no reviewer names; use the summary's average. Usually 12-21 seconds. ${NOT_COVERED} ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/1688/product-reviews', 180000),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search 1688 com products',
				description: `Search ${SITE} by keyword, 60 offers a page (up to 2,000 per search): total, total_pages, has_more, count, ad_count and items (product_id, title, URL, images, unit price or range, currency, MOQ, unit, sales, repeat rate, service tags, guarantees, ships-from city, sponsored flag, supplier name, years and badges). The domestic view answers in CNY; the overseas language views (English, Japanese, Russian and more) answer with machine-translated titles and USD prices. ${NOT_COVERED} ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/1688/search'),
			},
		],
		default: 'search',
	},
];

export const alibaba1688Fields: INodeProperties[] = [
	// -- Search Products --
	{
		displayName: 'Query',
		name: 'alibaba1688Query',
		type: 'string',
		required: true,
		default: '',
		placeholder: '保温杯',
		displayOptions: show(['search']),
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
		description: 'Search keyword; Chinese keywords match the domestic catalogue best, other languages work with their own language view',
	},
	{
		displayName: 'Additional Options',
		name: 'alibaba1688SearchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['search']),
		options: [
			{
				displayName: 'City',
				name: 'alibaba1688City',
				type: 'string',
				default: '',
				placeholder: '义乌市',
				description: 'Supplier city as 1688.com writes it, in Chinese with its 市 suffix',
				routing: { request: { body: { city: '={{ String($value).trim() || undefined }}' } } },
			},
			{
				displayName: 'Language View',
				name: 'alibaba1688Language',
				type: 'options',
				default: 'zh',
				options: [
					{ name: 'Chinese, Simplified (Domestic Site, CNY)', value: 'zh' },
					{ name: 'Chinese, Traditional (CNY)', value: 'zh-tw' },
					{ name: 'English (USD)', value: 'en' },
					{ name: 'Indonesian (USD)', value: 'id' },
					{ name: 'Japanese (USD)', value: 'ja' },
					{ name: 'Khmer (USD)', value: 'km' },
					{ name: 'Korean (USD)', value: 'ko' },
					{ name: 'Portuguese (USD)', value: 'pt' },
					{ name: 'Russian (USD)', value: 'ru' },
					{ name: 'Spanish (USD)', value: 'es' },
					{ name: 'Thai (USD)', value: 'th' },
					{ name: 'Turkish (USD)', value: 'tr' },
					{ name: 'Vietnamese (USD)', value: 'vi' },
				],
				description: "The domestic site (CNY) or one of the site's overseas views (machine-translated titles, USD prices)",
				routing: { request: { body: { language: '={{ $value === "zh" ? undefined : $value }}' } } },
			},
			{
				displayName: 'Min Order Quantity',
				name: 'alibaba1688MoqMin',
				type: 'number',
				default: 0,
				typeOptions: { minValue: 0 },
				description: 'Keeps offers whose minimum order quantity is at least this many units; 0 for no filter',
				routing: { request: { body: { moq_min: '={{ $value > 0 ? $value : undefined }}' } } },
			},
			{
				displayName: 'Page',
				name: 'alibaba1688Page',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 34 },
				description: 'Page, 1-34 (60 offers a page)',
				routing: { request: { body: { page: '={{ $value > 1 ? $value : undefined }}' } } },
			},
			{
				displayName: 'Price Max',
				name: 'alibaba1688PriceMax',
				type: 'number',
				default: 0,
				typeOptions: { minValue: 0, numberPrecision: 2 },
				description: "Highest unit price, in the answer's currency; 0 for no bound",
				routing: { request: { body: { price_max: '={{ $value > 0 ? $value : undefined }}' } } },
			},
			{
				displayName: 'Price Min',
				name: 'alibaba1688PriceMin',
				type: 'number',
				default: 0,
				typeOptions: { minValue: 0, numberPrecision: 2 },
				description: "Lowest unit price, in the answer's currency; 0 for no bound",
				routing: { request: { body: { price_min: '={{ $value > 0 ? $value : undefined }}' } } },
			},
			{
				displayName: 'Province',
				name: 'alibaba1688Province',
				type: 'string',
				default: '',
				placeholder: '浙江',
				description: 'Supplier province as 1688.com writes it, in Chinese',
				routing: { request: { body: { province: '={{ String($value).trim() || undefined }}' } } },
			},
			{
				displayName: 'Sort',
				name: 'alibaba1688Sort',
				type: 'options',
				default: 'relevance',
				options: [
					{ name: 'Most Sold', value: 'sales' },
					{ name: 'Most Sold (Last 90 Days)', value: 'sales_90_days' },
					{ name: 'Price, Highest First', value: 'price_desc' },
					{ name: 'Price, Lowest First', value: 'price_asc' },
					{ name: 'Relevance', value: 'relevance' },
				],
				routing: { request: { body: { sort: '={{ $value === "relevance" ? undefined : $value }}' } } },
			},
		],
	},

	// -- Get Product, Get Product Reviews --
	...offerFields(['product', 'productReviews']),

	// -- Get Product --
	{
		displayName: 'Premium',
		name: 'alibaba1688Premium',
		type: 'boolean',
		default: false,
		displayOptions: show(['product']),
		routing: { request: { body: { premium: '={{ $value || undefined }}' } } },
		description:
			'Whether to fetch the offer with higher reliability for 2 credits instead of 1. Use it to resend a request that failed.',
	},
];
