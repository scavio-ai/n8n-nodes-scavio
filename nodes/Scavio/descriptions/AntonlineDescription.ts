import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['antonline'], operation, ...extra },
});

// ANTOnline (www.antonline.com), a US online electronics store (graphics cards, consoles, computers, monitors,
// networking). 2 operations, 1 credit each; credits_used is the truth. US store only (USD): no Country, no Language.
// Two backend time constants: TIME (search) "Usually 3 to 35 s; allow 180 s." -> 180 s request timeout, and
// PRODUCT_TIME (product) "Usually 3 to 10 s; allow 60 s." -> 60 s. Search Products: exactly one of query, category or
// url (Search By picks which is sent), optional Brand and up to 6 Filters values (AO_MAX_FILTERS) from
// facets[].values[].value (sent as a list, one value per line: a plain category value has no "=", so a comma split
// would be ambiguous), Page 1 to 100 (AO_MAX_PAGE), Products per Page AO_PER_PAGE (20 = default, not sent), sorts
// AO_SORTS (relevance = default, not sent). Get Product: a product link, or an inventory ID WITH its brand. The
// backend checks the rest (query up to 8 words, links without ?parameters; refused inputs: 400, not charged). A page
// past the last, an unknown category or link, or an unknown product is a charged 404.
const request = (url: string, timeout: number) => ({
	request: { method: 'POST' as const, url, timeout, body: {} },
});
const SEARCH_MS = 180000;
const PRODUCT_MS = 60000;

const SITE = 'ANTOnline, a US online electronics store. Scavio is not affiliated with ANTOnline.';
const CREDITS =
	'Costs 1 credit. Failed calls and refused inputs are not charged; a not-found is charged.';
const MARKET = 'ANTOnline (www.antonline.com), prices in USD; no other country.';
const PRICES =
	'Prices are in USD as shown on ANTOnline, before tax and shipping: the price shown, the struck MSRP and the "Save" amount where the store prints them. Savings are never computed. An item the store shows without a price has every price field empty.';
const SEARCH_TIME = 'Usually 3 to 35 seconds; allow up to 180 seconds.';
const PRODUCT_TIME = 'Usually 3 to 10 seconds; allow up to 60 seconds.';
const ITEM =
	'product ID, name, brand, link, image, price, MSRP and "Save" amount as shown, whether it is available and the store\'s label otherwise, bullet points and badges';

const TEXT = '={{ String($value).trim() || undefined }}';
const LINES =
	'={{ (() => { const a = String($value ?? "").split(/\\r?\\n/).map((s) => s.trim()).filter(Boolean); return a.length ? a : undefined; })() }}';

export const antonlineOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['antonline'] } },
		options: [
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get an antonline product',
				description: `One ANTOnline product by its link, or by its inventory ID with its brand. Returns the store, country, currency, site, product ID, name, full name, brand, MPN, GTIN, UPC, link, condition, availability, whether it is available and the store's label otherwise (e.g. Not Available), the stock and shipping labels shown, price, MSRP and "Save" amount as shown, the date the page gives its price, the most one order can hold, the store's purchase limit line as shown, badges, bullet highlights (they can include the store's own offer lines), the spec table by group, images, the category path and notes. An item the store shows as not available has no price fields. Ratings and reviews are not shown on ANTOnline product pages. An unknown product is a charged 404. ${MARKET} ${PRICES} ${PRODUCT_TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/antonline/product', PRODUCT_MS),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search antonline products',
				description: `One page of ANTOnline products for keywords, a category path or a listing link, in the store's own order or sorted by price, optionally narrowed by brand and the store's own filters (product type, processor, operating system, category and more). Returns the store, country, currency, site, the query, category, brand and filters sent, what came back (page type: results; landing page, a curated store page the keywords lead to, with its products but no total, sort or further pages; product, when the keywords open one product page; or no results), the name and link of the page the listing landed on and whether the store sent it on, page, page count, products a page, sort, the store's total, count, whether a further page exists, the products (${ITEM}), the filter panel with its values and links, subcategories, the breadcrumb and notes. A page past the last, or an unknown category or link, is a charged 404. Send a product's link, or its ID with its brand, to Get Product for MPN, GTIN, UPC, the spec table, stock and shipping labels and the order limit. ${MARKET} ${PRICES} ${SEARCH_TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/antonline/search', SEARCH_MS),
			},
		],
		default: 'search',
	},
];

export const antonlineFields: INodeProperties[] = [
	// -- Search Products --
	{
		displayName: 'Search By',
		name: 'antonlineSearchMode',
		type: 'options',
		default: 'query',
		options: [
			{ name: 'Category Path', value: 'category' },
			{ name: 'Keywords', value: 'query' },
			{ name: 'Listing Link', value: 'url' },
		],
		displayOptions: show(['search']),
		description: 'Search by keywords, by a category path, or by a listing link from an earlier answer',
	},
	{
		displayName: 'Keywords',
		name: 'antonlineSearchQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'rtx 5070',
		displayOptions: show(['search'], { antonlineSearchMode: ['query'] }),
		description:
			"Keywords as typed in the store's search box, up to 8 words, e.g. rtx 5070, nintendo switch 2, laptop or 27 inch monitor",
		routing: { request: { body: { query: TEXT } } },
	},
	{
		displayName: 'Category Path',
		name: 'antonlineSearchCategory',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'Computers/Computer_Displays/Monitors',
		displayOptions: show(['search'], { antonlineSearchMode: ['category'] }),
		description:
			"A category path as the store's links name it, e.g. Computers/Computer_Displays/Monitors, Computers/Computer_Systems/Notebooks, Electronics/Gaming_Devices or Audio_Electronics/Headphones+Earphones",
		routing: { request: { body: { category: TEXT } } },
	},
	{
		displayName: 'Listing Link',
		name: 'antonlineSearchUrl',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'https://www.antonline.com/rtx/5070/Computer_Systems',
		displayOptions: show(['search'], { antonlineSearchMode: ['url'] }),
		description:
			'An ANTOnline listing link without ?parameters, as the filter values, subcategories or breadcrumb of an earlier answer give it (use Page, Sort and Products per Page for paging and order). Product links go to Get Product.',
		routing: { request: { body: { url: TEXT } } },
	},
	{
		displayName: 'Additional Options',
		name: 'antonlineSearchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['search']),
		options: [
			{
				displayName: 'Brand',
				name: 'antonlineSearchBrand',
				type: 'string',
				default: '',
				placeholder: 'Lenovo',
				description: "A brand as the Brand filter's values of an earlier answer give it, e.g. Lenovo, Asus or Tripp_Lite",
				routing: { request: { body: { brand: TEXT } } },
			},
			{
				displayName: 'Filters',
				name: 'antonlineSearchFilters',
				type: 'string',
				typeOptions: { rows: 3 },
				default: '',
				placeholder: 'Product Type=Notebook\nOperating System=Windows 11 Pro',
				description:
					'Up to 6 filter values, one per line, as the filter values of an earlier answer give them (their value; every filter except Brand), e.g. Product Type=Notebook, Operating System=Windows 11 Pro or a category value such as Computer Systems. Several filters narrow the list together.',
				routing: { request: { body: { filters: LINES } } },
			},
			{
				displayName: 'Page',
				name: 'antonlineSearchPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 100 },
				description: 'Page number, 1 to 100; a landing page has no further pages',
				routing: { request: { body: { page: '={{ $value > 1 ? $value : undefined }}' } } },
			},
			{
				displayName: 'Products per Page',
				name: 'antonlineSearchPerPage',
				type: 'options',
				default: 20,
				options: [
					{ name: '20', value: 20 },
					{ name: '40', value: 40 },
					{ name: '60', value: 60 },
					{ name: '80', value: 80 },
				],
				description: 'Products a page: 20 (default), 40, 60 or 80',
				routing: { request: { body: { per_page: '={{ $value === 20 ? undefined : $value }}' } } },
			},
			{
				displayName: 'Sort',
				name: 'antonlineSearchSort',
				type: 'options',
				default: 'relevance',
				options: [
					{ name: 'Price: High to Low', value: 'price_desc' },
					{ name: 'Price: Low to High', value: 'price_asc' },
					{ name: 'Relevance', value: 'relevance' },
				],
				description: "The store's own order (default) or by price",
				routing: {
					request: { body: { sort: '={{ $value === "relevance" ? undefined : $value }}' } },
				},
			},
		],
	},

	// -- Get Product --
	{
		displayName: 'Look Up By',
		name: 'antonlineProductMode',
		type: 'options',
		default: 'url',
		options: [
			{ name: 'Inventory ID and Brand', value: 'id' },
			{ name: 'Product Link', value: 'url' },
		],
		displayOptions: show(['product']),
		description: "A product link, or the store's inventory ID with the brand it files the product under",
	},
	{
		displayName: 'Product URL',
		name: 'antonlineProductUrl',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'https://www.antonline.com/HP/Computers/Computer_Systems/Notebooks/1578372',
		displayOptions: show(['product'], { antonlineProductMode: ['url'] }),
		description: "An ANTOnline product link as a product's link from Search Products gives it",
		routing: { request: { body: { url: TEXT } } },
	},
	{
		displayName: 'Inventory ID',
		name: 'antonlineProductId',
		type: 'string',
		required: true,
		default: '',
		placeholder: '1578372',
		displayOptions: show(['product'], { antonlineProductMode: ['id'] }),
		description:
			"The store's inventory ID as a product's ID from Search Products gives it (the number at the end of a product link)",
		routing: { request: { body: { product_id: TEXT } } },
	},
	{
		displayName: 'Brand',
		name: 'antonlineProductBrand',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'HP',
		displayOptions: show(['product'], { antonlineProductMode: ['id'] }),
		description:
			"The brand the store files the product under, as a product's brand from Search Products gives it (the first part of the product link), e.g. HP, Asus or Nintendo",
		routing: { request: { body: { brand: TEXT } } },
	},
];
