import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['canon'], operation, ...extra },
});

// The Canon USA Store, Canon U.S.A.'s own online store (cameras, lenses, printers, ink and paper, scanners and
// refurbished items). 2 operations, 1 credit each; credits_used is the truth. US store only (www.usa.canon.com, USD):
// no Country, no Language. No keyword search. One backend time constant, TIME "Usually 5 to 60 s; allow 180 s.", so
// every request timeout is 180 s. Get Category: Items Per Page 12, 24 (default, not sent) or 36 (CN_PAGE_SIZES), Page
// 1 to 100 (CN_MAX_PAGE), sorts CN_SORTS (recommended = default, not sent), Filters up to 8 ids (CN_MAX_FILTERS) from
// facets[].values[].id (current_deals=<n>, facet_<key>=<n> or one price=<from>-<to>; at most 2 different camera, lens
// or printer attribute filters), In Stock Only. A comma also joins several values of one filter (key=1,2), so the
// Filters option is sent as a list, split on &, ; and on a comma that starts another key=. Get Category takes a
// category path or a category link (a link carries its own page, page size, sort and filters; any of them in both is a
// 400); Get Product one of a Product URL, a slug or a Product ID (an ID with a URL or slug is a 400; the URL wins over
// the slug). The backend checks these (refused inputs: 400, not charged). An unknown category, a page past the last or
// an unknown product is a charged 404.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 180000, body: {} },
});

const SITE = "Canon U.S.A.'s own online store. Scavio is not affiliated with Canon.";
const CREDITS =
	'Costs 1 credit. Failed calls and refused inputs are not charged; a not-found is charged.';
const MARKET = 'The Canon USA Store (www.usa.canon.com), prices in USD; no other country.';
const PRICES =
	"Prices are in USD as shown on the Canon USA Store, before tax and shipping: the price with its own label (Special Price, or As low as for items with options, where it is the lowest option price) and the struck regular price where the store shows one. Offers are the store's own offer lines as written. Savings are never computed.";
const STOCK =
	"The stock flag and label are the store's own; an item the store lists without an online price is marked as not sold online and has no price.";
const TIME = 'Usually 5 to 60 seconds; allow up to 180 seconds.';
const ITEM =
	"product ID, item code, name, slug, link, price, struck regular price, price label, whether it is sold online, stock flag and label, and the store's offer lines (e.g. $200 Instant Savings, FREE Standard Shipping)";

const TEXT = '={{ String($value).trim() || undefined }}';
const FILTERS =
	'={{ (() => { const a = String($value ?? "").split(/[&;]|,(?=\\s*[A-Za-z][A-Za-z0-9_]{1,80}=)/).map((s) => s.trim()).filter(Boolean); return a.length ? a : undefined; })() }}';

export const canonOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['canon'] } },
		options: [
			{
				name: 'Get Category',
				value: 'category',
				action: 'Get a canon usa store category',
				description: `One page of a Canon USA Store category by its path (e.g. digital-cameras/mirrorless-cameras, camera-lenses/mirrorless-lenses, printers/megatank-printers, ink-toner/ink, office/scanners, digital-cameras/refurbished-cameras or deals/lens-deals) or link, 12, 24 or 36 products a page, in the store's recommended order or by price or rating, narrowed by the store's own filters (current deals such as On Sale or Free Shipping, product attributes, a price range) and to items the store shows as in stock. Returns the store, country, currency, site, category, name, link, page, page count, products a page, the store's total, count, whether a further page exists, the sort and filters applied, the in-stock-only flag, the products (${ITEM}), the filter panel with its values and counts, the count of items in stock, the category path and notes. There is no keyword search: start from a category. A category with no products (or none for the filters) answers a total of 0 with no products. An unknown category, or a page past the last, is a charged 404. Send a product's slug or product ID to Get Product for its rating, review count, offer terms, every option with its UPC, stock quantity and per-order limit, specs and box contents. ${MARKET} ${PRICES} ${STOCK} ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/canon/category'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a canon usa store product',
				description: `One Canon USA Store product by its link, slug or product ID. Returns the store, country, currency, site, product ID, SKU, item code, name, slug, link, whether it has options, price, struck regular price, price label, whether it is sold online, stock flag and label, rating and review count (the store's own review summary), the store's offer blocks with their terms as written (validity dates and limits), every option of the item (options as the store names them, e.g. New or Refurbished, color) with its item code, UPC, price, struck regular price, tier prices, stock flag and label, units in stock (the store's own stock quantity where it shows the option in stock), discontinued and free-shipping flags, per-order quantity limit and the offers that apply to it, plus the overview, the spec table by group, box contents, the category path and notes. An item without options has one option: the item itself. Review texts and images are not returned. An unknown product is a charged 404. ${MARKET} ${PRICES} ${STOCK} ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/canon/product'),
			},
		],
		default: 'category',
	},
];

export const canonFields: INodeProperties[] = [
	// -- Get Category --
	{
		displayName: 'Category',
		name: 'canonCategory',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'digital-cameras/mirrorless-cameras',
		displayOptions: show(['category']),
		description:
			"A category path as the store's links name it, e.g. digital-cameras/mirrorless-cameras, camera-lenses/mirrorless-lenses, printers/megatank-printers, ink-toner/ink, printer-paper/photo-paper, office/scanners, digital-cameras/refurbished-cameras, deals/lens-deals or printers; or a Canon USA Store category link such as https://www.usa.canon.com/shop/printers/megatank-printers (its page, page size, sort and filters are read from the link)",
		routing: { request: { body: { category: TEXT } } },
	},
	{
		displayName: 'Additional Options',
		name: 'canonCategoryOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['category']),
		options: [
			{
				displayName: 'Filters',
				name: 'canonCategoryFilters',
				type: 'string',
				default: '',
				placeholder: 'current_deals=1000, price=500-1000',
				description:
					'Up to 8 filter IDs, comma-separated, as the filter values of an earlier answer list them (their ID), e.g. current_deals=1000 (On Sale), facet_cameras_configuration=1122 (Body), facet_ink_color=924 or one price range such as price=500-1000. Several IDs of one filter match any of them. At most 2 different camera, lens or printer attribute filters in one request. Not with a category link that already carries filters.',
				routing: { request: { body: { filters: FILTERS } } },
			},
			{
				displayName: 'In Stock Only',
				name: 'canonCategoryInStockOnly',
				type: 'boolean',
				default: false,
				description: 'Whether to list only the items the store shows as in stock',
				routing: { request: { body: { in_stock_only: '={{ $value || undefined }}' } } },
			},
			{
				displayName: 'Items Per Page',
				name: 'canonCategoryPerPage',
				type: 'options',
				default: 24,
				options: [
					{ name: '12', value: 12 },
					{ name: '24', value: 24 },
					{ name: '36', value: 36 },
				],
				description: 'Products a page: 12, 24 (default) or 36',
				routing: { request: { body: { per_page: '={{ $value === 24 ? undefined : $value }}' } } },
			},
			{
				displayName: 'Page',
				name: 'canonCategoryPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 100 },
				description: 'Page number, 1 to 100',
				routing: { request: { body: { page: '={{ $value > 1 ? $value : undefined }}' } } },
			},
			{
				displayName: 'Sort',
				name: 'canonCategorySort',
				type: 'options',
				default: 'recommended',
				options: [
					{ name: 'Price: High to Low', value: 'price_desc' },
					{ name: 'Price: Low to High', value: 'price_asc' },
					{ name: 'Rating', value: 'rating' },
					{ name: 'Recommended', value: 'recommended' },
				],
				description: "The store's recommended order (default) or by price or rating",
				routing: {
					request: { body: { sort: '={{ $value === "recommended" ? undefined : $value }}' } },
				},
			},
		],
	},

	// -- Get Product --
	{
		displayName: 'Product URL',
		name: 'canonProductUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.usa.canon.com/shop/p/eos-r6-mark-iii',
		displayOptions: show(['product']),
		description: "A Canon USA Store product link as a product's link from Get Category gives it",
		routing: { request: { body: { url: TEXT } } },
	},
	{
		displayName: 'Product Slug',
		name: 'canonProductSlug',
		type: 'string',
		default: '',
		placeholder: 'eos-r6-mark-iii',
		displayOptions: show(['product']),
		description:
			"Or a product as a product's slug from Get Category gives it (the name in its link), given instead of a URL",
		routing: { request: { body: { slug: TEXT } } },
	},
	{
		displayName: 'Product ID',
		name: 'canonProductId',
		type: 'string',
		default: '',
		placeholder: '203033',
		displayOptions: show(['product']),
		description:
			"Or the store's product ID as a product's ID from Get Category gives it, given instead of a URL or slug",
		routing: { request: { body: { product_id: TEXT } } },
	},
];
