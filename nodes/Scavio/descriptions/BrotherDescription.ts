import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['brother'], operation, ...extra },
});

// The Brother USA Store, Brother International's own US online store (printers, ink and toner, label makers, sewing
// and crafting machines, refurbished items). 2 operations, 1 credit each; credits_used is the truth. US store only
// (www.brother-usa.com, USD): no Country, no Language. No keyword search. One backend time constant, TIME "Usually 2
// to 15 s; allow 60 s.", so every request timeout is 60 s. Get Category: 15 products a page (BR_PAGE_SIZE, fixed, no
// page size option), Page 1 to 300 (BR_MAX_PAGE), sorts BR_SORTS (recommended = default, not sent), Filters up to 8
// values in all (BR_MAX_FILTERS) from facets[].values[].id (c_<attribute>=<value>; several values of one filter joined
// with |, each counting toward the 8; values holding a space have a null id and cannot be applied). The Filters option
// is sent as a list, split on a comma that starts another c_<attribute>= (as the backend splits a string). Get Category
// takes a category path or a category link (a link carries its own page, sort and filters; any of them in both is a
// 400); Get Product a Product URL or a Product ID (both is a 400). The backend checks these (refused inputs: 400, not
// charged). An unknown category, a page past the last or an unknown product is a charged 404.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 60000, body: {} },
});

const SITE = "Brother International's own US online store. Scavio is not affiliated with Brother.";
const CREDITS =
	'Costs 1 credit. Failed calls and refused inputs are not charged; a not-found is charged.';
const MARKET = 'The Brother USA Store (www.brother-usa.com), prices in USD; no other country.';
const PRICES =
	"Prices are in USD as shown on the Brother USA Store, before tax and shipping: the promotional price where the store shows one, with the list price it replaces as the struck regular price, else the list price. Tier prices are the store's list-price tiers by quantity. An item the store lists without an online price has no price and is marked as not sold online. Offers are the store's promotion lines as written, store-wide lines included. Savings are never computed.";
const TIME = 'Usually 2 to 15 seconds; allow up to 60 seconds.';
const ITEM =
	"product ID, name, link, condition (New or Refurbished), price, struck regular price, whether it is sold online, the store's orderable flag, tier prices, the store's promotion lines and the item's options (e.g. Condition New or Refurbished) with their own prices";

const TEXT = '={{ String($value).trim() || undefined }}';
const FILTERS =
	'={{ (() => { const a = String($value ?? "").split(/,(?=\\s*c_[A-Za-z0-9_]+\\s*=)/).map((s) => s.trim()).filter(Boolean); return a.length ? a : undefined; })() }}';

export const brotherOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['brother'] } },
		options: [
			{
				name: 'Get Category',
				value: 'category',
				action: 'Get a brother usa store category',
				description: `One page of a Brother USA Store category by its path (e.g. shop/printers/laser-printers, shop/printers/inkjet-printers, shop/ink-toner/toner, shop/label-makers-printers/office-home-label-makers, shop/sewing-embroidery/sewing, shop/cutting-crafting/cutting-machines, shop/deals/refurbished or outlet) or link, 15 products a page, in the store's recommended order or by price, narrowed by the store's own filters (condition, series, print technology, connectivity, features and more). Returns the store, country, currency, site, category, category ID, name, link, page, page count, products a page, the store's total, count, whether a further page exists, the sort and filters applied, the products (${ITEM}), the filter panel with its values and counts, the subcategories below the category, the category path and notes. Filter values without an ID are listed for information only. There is no keyword search: start from a category. A category with no products (or none for the filters) answers a total of 0 with no products. An unknown category, or a page past the last, is a charged 404. Send a product's ID or link to Get Product for its stock units, order quantity rules, every option, highlights, specs and box contents. ${MARKET} ${PRICES} ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/brother/category'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a brother usa store product',
				description: `One Brother USA Store product by its link or product ID. Returns the store, country, currency, site, product ID, name, brand, link, primary category ID, condition, price, struck regular price, whether it is sold online, the store's orderable, backorderable and preorderable flags, stock level and units available to sell (the store's own stock figures for the item, exact units as its data holds them; many items read 1000, the highest figure seen), minimum and step order quantity, tier prices, the store's promotion lines, the option attributes with their values, every option of the item (condition, or color and yield for supplies) with its product ID, list price and orderable flag, bullet highlights, the spec table by group, box contents, launch date and notes. Send an option's product ID for its own price as shown and its stock units. Supplies show no spec table or box contents. Ratings, review texts and images are not returned. An unknown product is a charged 404. ${MARKET} ${PRICES} ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/brother/product'),
			},
		],
		default: 'category',
	},
];

export const brotherFields: INodeProperties[] = [
	// -- Get Category --
	{
		displayName: 'Category',
		name: 'brotherCategory',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'shop/printers/laser-printers',
		displayOptions: show(['category']),
		description:
			"A category path as the store's links name it after /c/, e.g. shop/printers/laser-printers, shop/printers/inkjet-printers, shop/ink-toner/toner, shop/ink-toner/ink, shop/label-makers-printers/office-home-label-makers, shop/sewing-embroidery/sewing, shop/cutting-crafting/cutting-machines, shop/deals/weekly-deals, shop/deals/refurbished or outlet (the subcategories of an earlier answer give the paths below a category); or a Brother USA Store category link such as https://www.brother-usa.com/c/shop/printers/laser-printers (its page, sort and filters are read from the link)",
		routing: { request: { body: { category: TEXT } } },
	},
	{
		displayName: 'Additional Options',
		name: 'brotherCategoryOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['category']),
		options: [
			{
				displayName: 'Filters',
				name: 'brotherCategoryFilters',
				type: 'string',
				default: '',
				placeholder: 'c_productCondition=Refurbished, c_productSeries=Workgroup',
				description:
					'Filter IDs, comma-separated, as the filter values of an earlier answer list them (their ID), e.g. c_productCondition=Refurbished or c_productSeries=Workgroup; several values of one filter as c_productSeries=Laser|Workgroup match any of them. Up to 8 filter values in all. Values without an ID cannot be used as filters. Not with a category link that already carries filters.',
				routing: { request: { body: { filters: FILTERS } } },
			},
			{
				displayName: 'Page',
				name: 'brotherCategoryPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 300 },
				description: 'Page number, 1 to 300; 15 products a page',
				routing: { request: { body: { page: '={{ $value > 1 ? $value : undefined }}' } } },
			},
			{
				displayName: 'Sort',
				name: 'brotherCategorySort',
				type: 'options',
				default: 'recommended',
				options: [
					{ name: 'Price: High to Low', value: 'price_desc' },
					{ name: 'Price: Low to High', value: 'price_asc' },
					{ name: 'Recommended', value: 'recommended' },
				],
				description: "The store's recommended order (default) or by price",
				routing: {
					request: { body: { sort: '={{ $value === "recommended" ? undefined : $value }}' } },
				},
			},
		],
	},

	// -- Get Product --
	{
		displayName: 'Product URL',
		name: 'brotherProductUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.brother-usa.com/p/laser-printers/HLL2405W',
		displayOptions: show(['product']),
		description: "A Brother USA Store product link as a product's link from Get Category gives it",
		routing: { request: { body: { url: TEXT } } },
	},
	{
		displayName: 'Product ID',
		name: 'brotherProductId',
		type: 'string',
		default: '',
		placeholder: 'HLL2405W',
		displayOptions: show(['product']),
		description:
			"Or the store's product ID as a product's ID from Get Category gives it (e.g. HLL2405W, TN229BK, or RMFCL2807DW for a refurbished option; printer IDs leave out the dash of the model name: HL-L2405W is HLL2405W), given instead of a URL",
		routing: { request: { body: { product_id: TEXT } } },
	},
];
