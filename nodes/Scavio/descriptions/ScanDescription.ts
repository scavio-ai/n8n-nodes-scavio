import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['scan'], operation, ...extra },
});

// Scan (www.scan.co.uk, the UK PC components and computer shop): the UK store only, GBP including VAT, so no Country
// field. 4 operations, 1 credit each; credits_used is the truth. Usually 2 to 8 s; allow 60 s (the backend's own text),
// so the request timeout is 60 s. The store lists every result of a search or listing on one page: sort, brand, in stock,
// price range, page and page size are applied by Scavio over that full list (page and page size up to 100, 50 rows by
// default; brand up to 10 names). Get Category takes a Category Path or a Category URL, Get Product an LN Code or a
// Product URL, never both. The backend checks these (refused inputs: 400, not charged). An unknown listing, a department
// page or an unknown product is a charged 404.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 60000, body: {} },
});

const SITE =
	'Scan (scan.co.uk, the UK PC components and computer shop); the UK store only, prices in GBP including VAT. Scavio is not affiliated with Scan.';
const CREDITS = 'Costs 1 credit. Failed calls and refused inputs are not charged; a not-found is charged.';
const PRICES =
	"Prices are as shown by Scan in GBP including VAT: the price it asks now and the price it shows struck through next to it with its own Was or RRP label (empty when it shows one price); every price is empty when Scan shows no price for an item. Savings are never computed.";
const STOCK =
	"The stock line is Scan's own (In stock, Low stock, Pre order, Due 20th Dec, ETA 1-2 days) with its longer wording and the store's in-stock flag; the store shows no unit counts. Ratings are the star average and review count Scan shows; review texts are not returned.";
const FULL_LIST =
	'Scan lists every result on one page, so one call covers them all: sort, brand, in stock, price range, page and page size are applied by Scavio over that full list.';
const TIME = 'Usually 2 to 8 seconds; allow up to 60 seconds.';
const LIST =
	"brands sent, in stock, price range sent, sort, page, page size, the store's total, total after narrowing, page count, count, has more, the items (LN code, name, full product line, URL, image, brand, page block, price, price text, was price, was price text, was price label, stock line, stock wording, in-stock flag, built to order, configurable, delivery day, delivery line, star average, review count, tags, key specifications, position) and brands with counts";

const TEXT = '={{ String($value).trim() || undefined }}';
const BRANDS =
	'={{ (() => { const a = String($value ?? "").split(",").map((s) => s.trim()).filter(Boolean); return a.length === 0 ? undefined : a.length === 1 ? a[0] : a; })() }}';

const SORTS = [
	{ name: 'Brand', value: 'brand' },
	{ name: 'Featured', value: 'featured' },
	{ name: 'Name: A to Z', value: 'name_asc' },
	{ name: 'Name: Z to A', value: 'name_desc' },
	{ name: 'Price: High to Low', value: 'price_desc' },
	{ name: 'Price: Low to High', value: 'price_asc' },
];

const listingOptions = (prefix: string): INodeProperties[] => [
	{
		displayName: 'Brand',
		name: `${prefix}Brand`,
		type: 'string',
		default: '',
		placeholder: 'ASUS, MSI',
		description: 'One brand, or up to 10 separated by commas, as the brands of an earlier answer show them',
		routing: { request: { body: { brand: BRANDS } } },
	},
	{
		displayName: 'In Stock Only',
		name: `${prefix}InStock`,
		type: 'boolean',
		default: false,
		description: 'Whether to keep only the items Scan marks in stock',
		routing: { request: { body: { in_stock: '={{ $value || undefined }}' } } },
	},
	{
		displayName: 'Page',
		name: `${prefix}Page`,
		type: 'number',
		default: 1,
		typeOptions: { minValue: 1, maxValue: 100 },
		description: 'Page of rows, 1 to 100',
		routing: { request: { body: { page: '={{ $value || undefined }}' } } },
	},
	{
		displayName: 'Page Size',
		name: `${prefix}PageSize`,
		type: 'number',
		default: 50,
		typeOptions: { minValue: 1, maxValue: 100 },
		description: 'Rows a page, up to 100 (50 by default)',
		routing: { request: { body: { page_size: '={{ $value || undefined }}' } } },
	},
	{
		displayName: 'Price Max',
		name: `${prefix}PriceMax`,
		type: 'number',
		default: 0,
		typeOptions: { minValue: 0, maxValue: 100000 },
		description: 'Highest price in GBP including VAT',
		routing: { request: { body: { price_max: '={{ $value || undefined }}' } } },
	},
	{
		displayName: 'Price Min',
		name: `${prefix}PriceMin`,
		type: 'number',
		default: 0,
		typeOptions: { minValue: 0, maxValue: 100000 },
		description: 'Lowest price in GBP including VAT',
		routing: { request: { body: { price_min: '={{ $value || undefined }}' } } },
	},
	{
		displayName: 'Sort',
		name: `${prefix}Sort`,
		type: 'options',
		default: 'featured',
		options: SORTS,
		description:
			"Featured (the store's own order) by default, or price, name or brand, applied by Scavio over the full list (items with no shown price sort last on price)",
		routing: { request: { body: { sort: '={{ $value === "featured" ? undefined : $value }}' } } },
	},
];

export const scanOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['scan'] } },
		options: [
			{
				name: 'Get Category',
				value: 'category',
				action: 'Get a scan category',
				description: `One Scan listing by its path or link: a listing (e.g. GeForce RTX 5070 graphics cards), a section page ending in /all with every listing of that section, or the store's offers page (todayonly), with the same rows as Search Products, each with the block of the page it sits in. ${FULL_LIST} Returns the store, country, currency, path, URL, page title, ${LIST}, the page's blocks with counts, the sorts and notes. A path the store does not have, or a department page that lists no products itself, is a charged 404. ${PRICES} ${STOCK} ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/scan/category'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a scan product',
				description: `One Scan product by its LN code or link: the store, country, currency, requested, and the product (LN code, name, full product line, URL, brand, manufacturer part number, barcode number, condition, images, price, price text, was price, was price text, was price label, stock line, stock wording, in-stock flag, built to order, tags, star average, review count, delivery day, cut-off line, delivery line, delivery and in-store pickup choices with their prices, breadcrumb with paths, model variants with their prices, the full specification table with group, name and value, warranty terms and the items frequently bought together with their prices) and notes. A product the store does not have is a charged 404. ${PRICES} ${STOCK} ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/scan/product'),
			},
			{
				name: 'Get Suggestions',
				value: 'suggestions',
				action: 'Get scan suggestions',
				description: `What the Scan search box shows for the words typed, in its own order: the store, country, currency, query, count, categories (name, path, the section above it and its path), products (LN code, name, URL, image, price, was price, in-stock flag, tags) and notes. Send an LN code to Get Product and a path to Get Category. Prices are in GBP including VAT as shown by Scan. ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/scan/suggestions'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search scan products',
				description: `What the Scan search finds for the words typed (a keyword, an LN code or a model number): the store, country, currency, query, ${LIST}, the store's matching categories (name, path, the section above it and its path), the sorts and notes. ${FULL_LIST} Send an item's LN code to Get Product and a category path to Get Category. ${PRICES} ${STOCK} ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/scan/search'),
			},
		],
		default: 'search',
	},
];

export const scanFields: INodeProperties[] = [
	// -- Search Products --
	{
		displayName: 'Query',
		name: 'scanSearchQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'rtx 5070',
		displayOptions: show(['search']),
		description: 'Words typed into the Scan search box (a keyword, an LN code or a model number), up to 100 characters',
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'scanSearchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['search']),
		options: listingOptions('scanSearch'),
	},

	// -- Get Category --
	{
		displayName: 'Category Path',
		name: 'scanCategoryPath',
		type: 'string',
		default: '',
		placeholder: 'gaming/gpu-nvidia-gaming/geforce-rtx-5070-graphics-cards',
		displayOptions: show(['category']),
		description:
			"A Scan listing as the part of its link after /shop/ (a category path from Search Products, Get Suggestions or a product's breadcrumb, e.g. gaming/gpu-nvidia-gaming/all), or todayonly for the store's offers page, given instead of a URL",
		routing: { request: { body: { path: TEXT } } },
	},
	{
		displayName: 'Category URL',
		name: 'scanCategoryUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.scan.co.uk/shop/gaming/gpu-nvidia-gaming/geforce-rtx-5070-graphics-cards',
		displayOptions: show(['category']),
		description: 'Or one listing link on Scan',
		routing: { request: { body: { url: TEXT } } },
	},
	{
		displayName: 'Additional Options',
		name: 'scanCategoryOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['category']),
		options: listingOptions('scanCategory'),
	},

	// -- Get Product --
	{
		displayName: 'LN Code',
		name: 'scanProductId',
		type: 'string',
		default: '',
		placeholder: 'LN156892',
		displayOptions: show(['product']),
		description: "Scan's LN code from Search Products, Get Category or Get Suggestions, given instead of a URL",
		routing: { request: { body: { id: TEXT } } },
	},
	{
		displayName: 'Product URL',
		name: 'scanProductUrl',
		type: 'string',
		default: '',
		placeholder:
			'https://www.scan.co.uk/products/asus-prime-nvidia-geforce-rtx-5070-oc-12gb-gddr7-ray-tracing-graphics-card-dlss-4-6144-core-2587-mhz',
		displayOptions: show(['product']),
		description: 'Or one product link on Scan',
		routing: { request: { body: { url: TEXT } } },
	},

	// -- Get Suggestions --
	{
		displayName: 'Query',
		name: 'scanSuggestionsQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'rtx 5070',
		displayOptions: show(['suggestions']),
		description: 'The first letters or words of a search, as typed into the Scan search box, up to 100 characters',
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
];
