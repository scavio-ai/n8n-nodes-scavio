import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['rackroomshoes'], operation, ...extra },
});

// Rack Room Shoes (rackroomshoes.com, one US store shared with Off Broadway Shoe Warehouse): US only, USD. 8 operations,
// 1 credit each, except Get Store Stock by ZIP code: ceil((stores checked + 1) / 5). credits_used is the truth. Every
// operation carries a 180s timeout (a later page, another sort or page size, or a filter takes about 12-20 s; reviews
// can take about 110 s). Get Category needs exactly one of Code or URL; Get Product and Get Reviews need a Product Code
// or a Product URL (if both, the same product); Get Store Stock needs a Variant Code with exactly one of Store Number or
// ZIP Code (Max Stores only with a ZIP code); Get Stores needs a ZIP code, or a latitude and longitude (Radius only with
// the point); Page is capped by Page Size (34 pages of 30, 12 of 90: the site serves up to 1,000 items of a grid).
// Filters are sent as {facet name: value or [values]}: the name is free text (an answer's facets[].name, such as
// category, style, brand, sizeWomens or priceRange; the backend matches it without regard to case, spaces, "-" or "_"),
// one row per value, rows with the same name become an array, a value is the plain text facets[].options[].value shows
// (such as Bootie & Ankle Boots or $20 - $29.99) and may not contain ":" or "\" or start with "-"; at most 8 names and
// 10 values each. The backend checks these (refused inputs: 400, not charged). Country is not offered as a field: us is
// the only market and the default.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 180000, body: {} },
});

const SITE = 'Rack Room Shoes (rackroomshoes.com, one US store shared with Off Broadway Shoe Warehouse), US only, prices in USD.';
const ONE = 'Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit.';
const PRICES =
	'Price is the price as shown by Rack Room Shoes and compare price the higher price it shows next to it (its was price) when it shows one; where the site shows "See Price in Cart" instead of a price, price and compare price are empty, the price-visible flag is false and the price note carries the site\'s text. Scavio computes no saving.';
const TAGS =
	"The sale, best seller, new arrival and online only flags are the site's own tags of the item, and rating is the item's star rating as the grid gives it.";
const ROW =
	"code, name, brand, URL, price, compare price, price-visible flag, price note, rating, sale, best seller, new arrival and online only flags, categories, the style's colors (each with its code, colors and materials), more colors and image";
const GRID = `30 or 90 per page, with the total (the site's own count, with its own flag for an exact count), total pages, has more, what the site applied (the site's own search can add a filter of its own for a keyword, shown there with a note), the facets (name, multi-select flag, options with value, count and selected; send a name and a value back in Filters exactly as given) and the sorts; one row per item (${ROW}). The site serves up to 1,000 items of one grid (34 pages of 30, 12 of 90) even when the total is higher`;
const SLOW =
	'Page 1 in the default order answers within about 10 seconds; a later page, another sort or page size, or a filter takes about 12 to 20 seconds.';
const PRODUCT_OPS = ['product', 'reviews'];

const TEXT = '={{ String($value).trim() || undefined }}';
// Filters: one {name, value} row per value of the fixed collection, sent as {name: value} or {name: [values]} when a
// name repeats. Each value is sent whole and as typed; rows with an empty name or value are dropped.
const FILTER_ROWS =
	'={{ (() => { const rows = (($value && $value.filter) || []).map((r) => ({ name: String(r.name ?? "").trim(), value: String(r.value ?? "").trim() })).filter((r) => r.name && r.value); if (!rows.length) return undefined; const out = rows.reduce((acc, r) => { acc[r.name] = (acc[r.name] || []).concat([r.value]); return acc; }, {}); Object.keys(out).forEach((k) => { if (out[k].length === 1) out[k] = out[k][0]; }); return out; })() }}';

const SORTS = [
	{ name: 'Brand: A to Z', value: 'brand_asc' },
	{ name: 'Brand: Z to A', value: 'brand_desc' },
	{ name: 'New Arrivals', value: 'new_arrivals' },
	{ name: 'Price: High to Low', value: 'price_desc' },
	{ name: 'Price: Low to High', value: 'price_asc' },
	{ name: 'Relevance', value: 'relevance' },
	{ name: 'Top Rated', value: 'top_rated' },
];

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

const gridOptions = (prefix: string): INodeProperties[] => [
	{
		displayName: 'Filters',
		name: `${prefix}Filters`,
		type: 'fixedCollection',
		typeOptions: { multipleValues: true },
		placeholder: 'Add Filter',
		default: {},
		description:
			"Up to 8 filters with up to 10 values each, one value per row (rows with the same facet name are sent together), each exactly as an earlier answer's facets give it",
		options: [
			{
				displayName: 'Filter',
				name: 'filter',
				values: [
					{
						displayName: 'Facet Name',
						name: 'name',
						type: 'string',
						default: '',
						placeholder: 'style',
						description:
							"The facet name as an earlier answer's facets give it, such as category, style, brand, sizeWomens, width or priceRange",
					},
					{
						displayName: 'Value',
						name: 'value',
						type: 'string',
						default: '',
						placeholder: 'Bootie & Ankle Boots',
						description:
							"One value as the plain text that facet's options show, such as $20 - $29.99, which may not contain a colon or a backslash or start with a hyphen",
					},
				],
			},
		],
		routing: { request: { body: { filters: FILTER_ROWS } } },
	},
	{
		displayName: 'Page',
		name: `${prefix}Page`,
		type: 'number',
		default: 1,
		typeOptions: { minValue: 1, maxValue: 34 },
		description: 'Page, 1 to 34 with 30 per page or 1 to 12 with 90 per page (the site serves up to 1,000 items of a grid)',
		routing: { request: { body: { page: '={{ $value }}' } } },
	},
	{
		displayName: 'Page Size',
		name: `${prefix}PageSize`,
		type: 'options',
		default: 30,
		options: [
			{ name: '30', value: 30 },
			{ name: '90', value: 90 },
		],
		description: "Items per page, one of the site's two page sizes (30 by default)",
		routing: { request: { body: { page_size: '={{ $value }}' } } },
	},
	{
		displayName: 'Sort',
		name: `${prefix}Sort`,
		type: 'options',
		default: 'relevance',
		options: SORTS,
		description: "One of the site's seven sorts (relevance by default)",
		routing: { request: { body: { sort: '={{ $value }}' } } },
	},
];

export const rackroomshoesOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['rackroomshoes'] } },
		options: [
			{
				name: 'Get Brand',
				value: 'brand',
				action: 'Get rack room shoes brand products',
				description: `The items of one brand page by its code or name, sorted, filtered and paged like Search Products, ${GRID}. ${PRICES} ${TAGS} A brand without a page is a charged 404. ${SLOW} ${SITE} ${ONE}`,
				routing: request('/api/v1/rackroomshoes/brand'),
			},
			{
				name: 'Get Category',
				value: 'category',
				action: 'Get rack room shoes category products',
				description: `The items of one category page by code or link, sorted, filtered and paged like Search Products, ${GRID}. ${PRICES} ${TAGS} A code without a page is a charged 404. ${SLOW} ${SITE} ${ONE}`,
				routing: request('/api/v1/rackroomshoes/category'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a rack room shoes product',
				description: `One product by 6-digit code or link as its page shows it: code, name, brand, primary and secondary color, URL, price, compare price, the site's price label, price-visible flag, price note, the lowest and highest size price, pickup, ship and expedited flags, categories, features, image, the style's other colors (code, colors, URL) and every size (12-digit variant code, size, width, the site's own size conversion, UPC, price, compare price, price-visible flag and the site's own pickup, ship and expedited flags). ${PRICES} Send a variant code to Get Store Stock. Products carry no banner: Rack Room Shoes and Off Broadway Shoe Warehouse sell one catalog on this site. A dead code is a charged 404. ${SITE} ${ONE}`,
				routing: request('/api/v1/rackroomshoes/product'),
			},
			{
				name: 'Get Reviews',
				value: 'reviews',
				action: 'Get rack room shoes reviews',
				description: `A product's review rollup (average rating, rating and review counts, the 1-5 star histogram, the recommended ratio and the pros, cons, best uses, sizing and width tallies as given; it can span every color of the style) and its first 10 reviews, the newest (rating, headline, comments, date, bottom line, properties, verified buyer and staff flags, helpful and not helpful votes, photo count). Later pages are not offered. Reviewer names, locations and self-descriptions are never returned; ratings and texts are as shown by Rack Room Shoes. Answers can take about 110 seconds. ${SITE} ${ONE}`,
				routing: request('/api/v1/rackroomshoes/reviews'),
			},
			{
				name: 'Get Sale',
				value: 'sale',
				action: 'Get rack room shoes sale products',
				description: `The items of the site's On Sale page (every item it tags as on sale), sorted, filtered and paged like Search Products, ${GRID}. Send a code to Get Product. ${PRICES} ${TAGS} ${SLOW} ${SITE} ${ONE}`,
				routing: request('/api/v1/rackroomshoes/sale'),
			},
			{
				name: 'Get Store Stock',
				value: 'storeStock',
				action: 'Get rack room shoes store stock',
				description: `The site's own stock figure of one size (a variant code from Get Product) at one store, or at the nearest stores to a US ZIP code (4 by default, up to 20): per store its store number, name, banner, address, city, state, postal code, published phone, distance in miles, stock level and status (Rack Room Shoes' own figure and status exactly as given, such as inStock, lowStock or outOfStock), the site's own flag for a rounded figure, the pickup flag and the fulfillment type, with the number of stores whose stock level is above 0. The figures are never derived or totalled by Scavio. An unknown store or variant is a charged 404, never a 0. Costs 1 credit for one store; by ZIP code ceil((stores checked + 1) / 5) credits (4 stores = 1 credit, 5 = 2, 20 = 5). Failed calls and refused inputs are not charged. ${SITE}`,
				routing: request('/api/v1/rackroomshoes/store-stock'),
			},
			{
				name: 'Get Stores',
				value: 'stores',
				action: 'Get rack room shoes stores',
				description: `The store finder's Rack Room Shoes and Off Broadway Shoe Warehouse stores near a US ZIP code (within the store finder's own distance) or a point, nearest first, 10 per page by default: store number, name, banner (the store's sign), address, city, state, postal code, country, published phone, latitude, longitude, distance, status as the site gives it, coming-soon, pickup and curbside flags, weekly hours and the site's own dated special hours (such as holiday hours), with the total and total pages. Send a store number to Get Store Stock. ${SITE} ${ONE}`,
				routing: request('/api/v1/rackroomshoes/stores'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search rack room shoes products',
				description: `Keyword search with the site's seven sorts (relevance, new arrivals, top rated, brand A to Z and Z to A, price) and filters as facet names from an earlier answer, ${GRID}. Send a code to Get Product. ${PRICES} ${TAGS} ${SLOW} ${SITE} ${ONE}`,
				routing: request('/api/v1/rackroomshoes/search'),
			},
		],
		default: 'search',
	},
];

export const rackroomshoesFields: INodeProperties[] = [
	// -- Search Products --
	{
		displayName: 'Query',
		name: 'rackroomshoesSearchQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'boots',
		displayOptions: show(['search']),
		description: 'Keywords to search for',
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
	options('rackroomshoesSearchOptions', ['search'], gridOptions('rackroomshoesSearch')),

	// -- Get Category --
	{
		displayName: 'Code',
		name: 'rackroomshoesCategoryCode',
		type: 'string',
		default: '',
		placeholder: 'womens',
		displayOptions: show(['category']),
		description:
			"A category page's code as the site links it (/cs/<code>), such as womens, mens, kids or womens-boots, given instead of a URL",
		routing: { request: { body: { code: TEXT } } },
	},
	{
		displayName: 'URL',
		name: 'rackroomshoesCategoryUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.rackroomshoes.com/cs/womens',
		displayOptions: show(['category']),
		description:
			'Or a category link on rackroomshoes.com, whose own filters, page, page size and sort are kept unless you set your own',
		routing: { request: { body: { url: TEXT } } },
	},
	options('rackroomshoesCategoryOptions', ['category'], gridOptions('rackroomshoesCategory')),

	// -- Get Sale --
	options('rackroomshoesSaleOptions', ['sale'], gridOptions('rackroomshoesSale')),

	// -- Get Brand --
	{
		displayName: 'Brand',
		name: 'rackroomshoesBrand',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'crocs',
		displayOptions: show(['brand']),
		description:
			"The brand page's code as the site links it, such as nike, crocs, dr.martens or heydude (a brand name is turned into that code)",
		routing: { request: { body: { brand: '={{ String($value).trim() }}' } } },
	},
	options('rackroomshoesBrandOptions', ['brand'], gridOptions('rackroomshoesBrand')),

	// -- Get Product, Get Reviews --
	{
		displayName: 'Product Code',
		name: 'rackroomshoesCode',
		type: 'string',
		default: '',
		placeholder: '402698',
		displayOptions: show(PRODUCT_OPS),
		description: "A product's 6-digit code from a search or listing row, given instead of a product URL",
		routing: { request: { body: { code: TEXT } } },
	},
	{
		displayName: 'Product URL',
		name: 'rackroomshoesProductUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.rackroomshoes.com/p/nike-womens-court-vision-low-sneaker/402698',
		displayOptions: show(PRODUCT_OPS),
		description: 'Or a product link on rackroomshoes.com',
		routing: { request: { body: { url: TEXT } } },
	},

	// -- Get Stores --
	{
		displayName: 'ZIP Code',
		name: 'rackroomshoesStoresZip',
		type: 'string',
		default: '',
		placeholder: '27601',
		displayOptions: show(['stores']),
		description: 'A 5-digit US ZIP code, given instead of a latitude and longitude',
		routing: { request: { body: { zip: TEXT } } },
	},
	options('rackroomshoesStoresOptions', ['stores'], [
		{
			displayName: 'Latitude',
			name: 'rackroomshoesStoresLatitude',
			type: 'number',
			default: 0,
			typeOptions: { minValue: 17, maxValue: 72, numberPrecision: 6 },
			placeholder: '35.84',
			description: 'Instead of a ZIP code, the latitude of a point in the US (sent with a longitude)',
			routing: { request: { body: { latitude: '={{ $value }}' } } },
		},
		{
			displayName: 'Longitude',
			name: 'rackroomshoesStoresLongitude',
			type: 'number',
			default: 0,
			typeOptions: { minValue: -180, maxValue: -60, numberPrecision: 6 },
			placeholder: '-78.68',
			description: 'Instead of a ZIP code, the longitude of a point in the US (sent with a latitude)',
			routing: { request: { body: { longitude: '={{ $value }}' } } },
		},
		{
			displayName: 'Page',
			name: 'rackroomshoesStoresPage',
			type: 'number',
			default: 1,
			typeOptions: { minValue: 1, maxValue: 50 },
			description: 'Page, 1 to 50',
			routing: { request: { body: { page: '={{ $value }}' } } },
		},
		{
			displayName: 'Page Size',
			name: 'rackroomshoesStoresPageSize',
			type: 'number',
			default: 10,
			typeOptions: { minValue: 1, maxValue: 20 },
			description: 'Stores per page, 1 to 20 (10 by default)',
			routing: { request: { body: { page_size: '={{ $value }}' } } },
		},
		{
			displayName: 'Radius (Miles)',
			name: 'rackroomshoesStoresRadius',
			type: 'number',
			default: 25,
			typeOptions: { minValue: 1, maxValue: 100 },
			description:
				"With a latitude and longitude, the distance from the point, 1 to 100 miles (25 by default; a ZIP code search uses the store finder's own distance)",
			routing: { request: { body: { radius_miles: '={{ $value }}' } } },
		},
	]),

	// -- Get Store Stock --
	{
		displayName: 'Variant Code',
		name: 'rackroomshoesStockVariant',
		type: 'string',
		required: true,
		default: '',
		placeholder: '070724026983',
		displayOptions: show(['storeStock']),
		description: "A size's 12-digit variant code from Get Product's sizes",
		routing: { request: { body: { variant: '={{ String($value).trim() }}' } } },
	},
	{
		displayName: 'Store Number',
		name: 'rackroomshoesStockStore',
		type: 'string',
		default: '',
		placeholder: '442',
		displayOptions: show(['storeStock']),
		description: 'One store number from Get Stores (costs 1 credit), given instead of a ZIP code',
		routing: { request: { body: { store: TEXT } } },
	},
	{
		displayName: 'ZIP Code',
		name: 'rackroomshoesStockZip',
		type: 'string',
		default: '',
		placeholder: '27601',
		displayOptions: show(['storeStock']),
		description: 'Or a 5-digit US ZIP code, whose nearest stores are checked',
		routing: { request: { body: { zip: TEXT } } },
	},
	options('rackroomshoesStockOptions', ['storeStock'], [
		{
			displayName: 'Max Stores',
			name: 'rackroomshoesStockMaxStores',
			type: 'number',
			default: 4,
			typeOptions: { minValue: 1, maxValue: 20 },
			description:
				'With a ZIP code, how many of the nearest stores to check, 1 to 20 (4 by default), costing ceil((stores checked + 1) / 5) credits',
			routing: { request: { body: { max_stores: '={{ $value }}' } } },
		},
	]),
];
