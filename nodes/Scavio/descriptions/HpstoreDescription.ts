import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['hpstore'], operation, ...extra },
});

// The HP Store, HP's own US online store (laptops, desktops, printers, ink and toner, monitors and accessories). 2
// operations, 1 credit each; credits_used is the truth. US store only (www.hp.com/us-en/shop, USD): no Country, no
// Language. No keyword search. One backend time constant, TIME "Usually 5 to 45 s; allow 180 s.", so every request
// timeout is 180 s. Get Category: 48 products a page (HS_PAGE_SIZE, no page size option), Page 1 to 100
// (HS_MAX_PAGE), sorts HS_SORTS (no sort = the category's own default order, not sent), Filters up to 8 ids
// (HS_MAX_FILTERS) from facets[].values[].id. The backend splits a filters string on & only (a comma joins several
// values of one filter, e.g. segm=Home,Business), so the Filters option is sent as a list, split on &, ; and on a
// comma that starts another key=. Get Category takes a category name or a category link (a link carries its own
// filters, sort and page; filters in both is a 400); Get Product a Product URL or a slug (the URL wins). The backend
// checks these (refused inputs: 400, not charged). An unknown category, a page past the last or an unknown product is
// a charged 404.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 180000, body: {} },
});

const SITE = "HP's own online store. Scavio is not affiliated with HP.";
const CREDITS =
	'Costs 1 credit. Failed calls and refused inputs are not charged; a not-found is charged.';
const MARKET =
	'The HP Store in the United States (www.hp.com/us-en/shop), prices in USD; no other country.';
const PRICES =
	"Prices are as shown on the HP Store, before tax: the price shown, the struck price shown next to it and the store's own instant-savings line. Savings are never computed. These are the public prices shown to any visitor: member, employee and rewards prices are never returned.";
const STOCK =
	"The stock line (e.g. In Stock, Limited Stock, Hurry, last few remaining), the low-stock, coming-soon and back-order flags and the available date are the store's own; units left is the store's own figure where it gives one (some low-stock items), else empty.";
const TIME = 'Usually 5 to 45 seconds; allow up to 180 seconds.';
const ITEM =
	"SKU, name, item ID, slug, link, brand, price, struck price, instant-savings line, stock line and flags, units left, available date, product type (ready to ship, customizable, bundle or another brand the store sells), badges, rating, review count, UPC, GTIN, category, series, form factor, operating system, key points, offer titles, ship date, delivery estimate and a new flag";

const TEXT = '={{ String($value).trim() || undefined }}';
const FILTERS =
	'={{ (() => { const a = String($value ?? "").split(/[&;]|,(?=\\s*[A-Za-z]{2,24}=)/).map((s) => s.trim()).filter(Boolean); return a.length ? a : undefined; })() }}';

export const hpstoreOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['hpstore'] } },
		options: [
			{
				name: 'Get Category',
				value: 'category',
				action: 'Get an hp store category',
				description: `One page of 48 products of an HP Store category by its name (laptops, desktops, printers, monitors, accessories, ink, business-solutions, gaming, or a narrower one such as 17-inch-laptops) or link, in the category's own default order or by recommended, best selling, price, newest, rating, best deals or name, narrowed by the store's own filters (use, processor, memory, screen size, sale, availability and more). Returns the store, country, currency, site, category, name, link, the sort and filters applied, page, page count, products a page, the store's total, count, whether a further page exists, the products (${ITEM}), the filter panel with its values and counts, the sorts of this category's menu and notes. There is no keyword search: start from a category. A category with no products for these filters answers a total of 0 with no products. An unknown category, or a page past the last, is a charged 404. Send a product's slug to Get Product for its warranty, model, ship message, country of origin, offer texts and category path. ${MARKET} ${PRICES} ${STOCK} ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/hpstore/category'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get an hp store product',
				description: `One HP Store product page by its link or slug. Returns the store, country, currency, site, SKU, name, item ID, slug, link, brand, price, the struck price, the store's instant-savings line, the stock line and flags, units left, the available date, product type, badges, rating, review count, UPC, GTIN, category, series, model, form factor, operating system, key points, the store's offers (title and text), ship date and message, delivery estimate, warranty line, country of origin, a new flag, the store's category path and notes. Full tech spec sheets, review texts and images are not returned. An unknown product is a charged 404. ${MARKET} ${PRICES} ${STOCK} ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/hpstore/product'),
			},
		],
		default: 'category',
	},
];

export const hpstoreFields: INodeProperties[] = [
	// -- Get Category --
	{
		displayName: 'Category',
		name: 'hpstoreCategory',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'laptops',
		displayOptions: show(['category']),
		description:
			"A category as the store's category links name it: laptops, desktops, printers, monitors (the accessories category with its Monitors filter), accessories, ink (ink, toner and paper), business-solutions, gaming, or a narrower one such as 17-inch-laptops or printers-on-sale; or an HP Store category link such as https://www.hp.com/us-en/shop/vwa/laptops/segm=Home (its filters, sort and page are read from the link)",
		routing: { request: { body: { category: TEXT } } },
	},
	{
		displayName: 'Additional Options',
		name: 'hpstoreCategoryOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['category']),
		options: [
			{
				displayName: 'Filters',
				name: 'hpstoreCategoryFilters',
				type: 'string',
				default: '',
				placeholder: 'segm=Home, proc=Intel-Core-i7',
				description:
					'Up to 8 filter IDs, comma-separated, as the filter values of an earlier answer list them (their ID), e.g. segm=Home, proc=Intel-Core-i7, scrs=17-, Deal=Sale, availability=In-Stock or subcat=Monitors (in accessories). Several values of one filter match any of them; different filters must all match. Not with a category link that already carries filters.',
				routing: { request: { body: { filters: FILTERS } } },
			},
			{
				displayName: 'Page',
				name: 'hpstoreCategoryPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 100 },
				description: 'Page number, 1 to 100; 48 products a page',
				routing: { request: { body: { page: '={{ $value > 1 ? $value : undefined }}' } } },
			},
			{
				displayName: 'Sort',
				name: 'hpstoreCategorySort',
				type: 'options',
				default: 'default',
				options: [
					{ name: 'Best Deals', value: 'best_deals' },
					{ name: 'Best Selling', value: 'best_selling' },
					{ name: 'Category Default', value: 'default' },
					{ name: 'Name', value: 'name' },
					{ name: 'Newest', value: 'newest' },
					{ name: 'Price: High to Low', value: 'price_desc' },
					{ name: 'Price: Low to High', value: 'price_asc' },
					{ name: 'Rating', value: 'rating' },
					{ name: 'Recommended', value: 'recommended' },
				],
				description:
					"The category's own default order (default: recommended for laptops, desktops and printers, best selling for accessories and ink) or another sort of the store's own sort menu; each category shows some of them",
				routing: { request: { body: { sort: '={{ $value === "default" ? undefined : $value }}' } } },
			},
		],
	},

	// -- Get Product --
	{
		displayName: 'Product URL',
		name: 'hpstoreProductUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.hp.com/us-en/shop/pdp/hp-officejet-pro-8125-all-in-one-printer',
		displayOptions: show(['product']),
		description: "An HP Store product link as a product's link from Get Category gives it",
		routing: { request: { body: { url: TEXT } } },
	},
	{
		displayName: 'Product Slug',
		name: 'hpstoreProductSlug',
		type: 'string',
		default: '',
		placeholder: 'hp-officejet-pro-8125-all-in-one-printer',
		displayOptions: show(['product']),
		description:
			"Or an HP Store product page name as a product's slug gives it (the part of the link after /pdp/), given instead of a URL",
		routing: { request: { body: { slug: TEXT } } },
	},
];
