import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['verizon'], operation, ...extra },
});

// Verizon's own US online device shop (phones, smartwatches, tablets, hotspots and accessories). 2 operations, 1 credit
// each; credits_used is the truth. US shop only (www.verizon.com, USD): no Country, no Language. No keyword search. One
// backend time constant, TIME "Usually 3 to 25 s; allow 90 s.", so every request timeout is 90 s. Get Category: 24
// products a page (VZ_PAGE_SIZE, no page size option), Page 1 to 100 (VZ_MAX_PAGE), one optional Brand
// (facets.brands[].value); no sort and no other filter exist. Get Category takes a category name or a category link
// (a link carries its own brand and page; a brand in both is a 400); Get Product a Product URL or a slug (the URL
// wins). The backend checks these (refused inputs: 400, not charged). An unknown category or brand, a page past the
// last or an unknown product is a charged 404.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 90000, body: {} },
});

const SITE = "Verizon's own online device shop. Scavio is not affiliated with Verizon.";
const CREDITS =
	'Costs 1 credit. Failed calls and refused inputs are not charged; a not-found is charged.';
const MARKET =
	"Verizon's online shop in the United States (www.verizon.com), prices in USD; no other country.";
const PRICES =
	"Prices are as shown by Verizon, before tax: the full retail price, and the monthly device-payment price for the term shown with its down payment. A monthly price or an offer monthly price is a payment for the term, not the device's price. Promotions are Verizon's own offer lines as written, with the buying paths they apply to (new customer, add a line, upgrade); their line, plan and trade-in conditions are Verizon's. Savings are never computed and no plan price is included in a device price.";
const TIME = 'Usually 3 to 25 seconds; allow up to 90 seconds.';
const ITEM =
	"name, brand, product ID, slug, link, product type, default SKU and model, storage, colors with the shop's out-of-stock flag, certified pre-owned and all-out-of-stock flags, rating, review count, full retail price (original and discounted where shown), monthly device-payment price with its term and down payment (devices; accessories show none), Verizon's promotion lines with their type and buying paths, and release date";

const TEXT = '={{ String($value).trim() || undefined }}';

export const verizonOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['verizon'] } },
		options: [
			{
				name: 'Get Category',
				value: 'category',
				action: 'Get a verizon category',
				description: `One page of 24 products of a Verizon shop category by its name (smartphones, basic-phones, connected-smartwatches, tablets, internet-devices, certified-pre-owned, accessories, or an accessory category such as phone-cases, audio or chargers) or link, in the shop's own featured order, optionally for one brand. Returns the store, country, currency, site, category, brand, name, link, page, page count, products a page, Verizon's total, count, whether a further page exists, the products (${ITEM}), the brands with their counts and notes. There is no keyword search, no sort and no filter other than brand: start from a category. A category with no products answers a total of 0 with no products. An unknown category or brand, or a page past the last, is a charged 404. Send a product's slug to Get Product for every SKU with its UPC, stock, units available, each payment term with Verizon's own disclosure, the promotions' line and plan conditions, specs and box contents. ${MARKET} ${PRICES} ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/verizon/category'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a verizon product',
				description: `One Verizon device or accessory by its link or slug. Returns the store, country, currency, site, product ID, name, display name, brand, category, slug, link, operating system, certified pre-owned, coming-soon and out-of-stock flags, rating, review count, release date, default SKU, conditions, Verizon's promotions (text, type: trade in, bill credit, deal, buy more save more or featured; the buying paths they apply to: new customer, add a line, upgrade; the line and plan requirement as written), every SKU (color, capacity, condition, UPC, full retail price, monthly device-payment price per term with the down payment, the offer monthly price with the offer it needs and its buying paths, Verizon's own payment disclosure as written, in-stock flag, units available where the SKU shows in stock, back-order and pre-order flags, ship date, coming-soon and store-pickup flags, default term), box contents, specs, the category path and notes. Promotions are the offers shown for the default SKU; each SKU's own term offer is in its device payment terms. Review texts and images are not returned. An unknown product is a charged 404. ${MARKET} ${PRICES} ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/verizon/product'),
			},
		],
		default: 'category',
	},
];

export const verizonFields: INodeProperties[] = [
	// -- Get Category --
	{
		displayName: 'Category',
		name: 'verizonCategory',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'smartphones',
		displayOptions: show(['category']),
		description:
			"A category as the shop's links name it: smartphones, basic-phones, connected-smartwatches, tablets, internet-devices (hotspots), certified-pre-owned, accessories (every accessory) or an accessory category such as phone-cases, audio, chargers or screen-protectors; or a Verizon category link such as https://www.verizon.com/smartphones/apple/ (its brand and page are read from the link)",
		routing: { request: { body: { category: TEXT } } },
	},
	{
		displayName: 'Additional Options',
		name: 'verizonCategoryOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['category']),
		options: [
			{
				displayName: 'Brand',
				name: 'verizonCategoryBrand',
				type: 'string',
				default: '',
				placeholder: 'apple',
				description:
					'One brand as the brands list of an earlier answer gives it (its value), e.g. apple, samsung, google, motorola or otterbox. Leave it empty for every brand. Not with a category link that already carries a brand.',
				routing: { request: { body: { brand: TEXT } } },
			},
			{
				displayName: 'Page',
				name: 'verizonCategoryPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 100 },
				description: 'Page number, 1 to 100; 24 products a page',
				routing: { request: { body: { page: '={{ $value > 1 ? $value : undefined }}' } } },
			},
		],
	},

	// -- Get Product --
	{
		displayName: 'Product URL',
		name: 'verizonProductUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.verizon.com/smartphones/samsung-galaxy-z-fold8/',
		displayOptions: show(['product']),
		description: "A Verizon product link as a product's link from Get Category gives it",
		routing: { request: { body: { url: TEXT } } },
	},
	{
		displayName: 'Product Slug',
		name: 'verizonProductSlug',
		type: 'string',
		default: '',
		placeholder: 'smartphones/samsung-galaxy-z-fold8',
		displayOptions: show(['product']),
		description:
			"Or a Verizon product as a product's slug gives it (its category and name, e.g. smartphones/samsung-galaxy-z-fold8 or products/apple-airpods-5), given instead of a URL",
		routing: { request: { body: { slug: TEXT } } },
	},
];
