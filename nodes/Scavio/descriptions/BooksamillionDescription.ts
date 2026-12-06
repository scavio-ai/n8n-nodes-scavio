import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['booksamillion'], operation, ...extra },
});

// Books-A-Million (booksamillion.com, the US bookstore chain): US only, USD. 7 operations, 1 credit each. credits_used
// is the truth. Every operation carries a 180s timeout (search about 14 to 24 s, reviews up to about 35 s, a store
// check sometimes up to 50 s). Get Product, Get Store Stock and Get Reviews need a Product ID or a Product URL (if both,
// the same product; an ISBN-10 is sent as its ISBN-13); Get List needs a List or a List URL (not both). Filters are
// {facet, value} objects exactly as an answer's facets give them, at most 6, one value per facet; Get Deals refuses a
// product_type filter (it is the Bargains product type already). The backend checks these (refused inputs: 400, not
// charged).
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 180000, body: {} },
});

const ITEM_OPS = ['product', 'storeStock', 'reviews'];
const ZIP_OPS = ['storeStock', 'stores'];

const SITE = 'Books-A-Million (booksamillion.com, the US bookstore chain), US only, prices in USD.';
const ONE = 'Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit.';
const PRICES =
	"Prices are Books-A-Million's own as its site shows them; online and in-store prices can differ for the same item, and Scavio computes no discount or saving.";
const ROW =
	'position, ID, ISBN-13, title, format, authors, online availability as shown, online price, the struck-through retail price when shown, publish date, URL and image';
const LIST = `20 per page, with the total (the site counts at most 10,000 results, flagged as capped), total pages, the sort applied, applied filters and facets with counts (product type, subject, author, format, series, price range, age range, language, new releases; send a value's filter back in Filters); one row per item (${ROW})`;
const LOCATOR =
	"Stores within 50 miles of the ZIP code, nearest first, as the site's store locator lists them: the total is the locator's own count, and it lists at most 5 stores even when it counts more.";
const STORE = 'store number, name, address, coordinates, business phone, hours, time zone and distance in miles';
const SLOW = 'Answers usually take 3 to 25 seconds, sometimes longer.';

const TEXT = '={{ String($value).trim() || undefined }}';
// Filters: one {facet, value} pair per row of the fixed collection, sent as an array of objects. Each value is sent
// whole (never split on commas: a value such as an author "Frost, Mark" contains one); rows with an empty facet or
// value are dropped.
const FILTER_ROWS =
	'={{ (() => { const rows = ($value && $value.filter) || []; const out = rows.map((r) => ({ facet: String(r.facet ?? "").trim(), value: String(r.value ?? "").trim() })).filter((r) => r.facet && r.value); return out.length ? out : undefined; })() }}';

const SORTS = [
	{ name: 'Bestselling', value: 'bestseller' },
	{ name: 'Price: High to Low', value: 'price_desc' },
	{ name: 'Price: Low to High', value: 'price_asc' },
	{ name: 'Release Date', value: 'release_date' },
	{ name: 'Relevance', value: 'relevance' },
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

const listOptions = (prefix: string, defaultSort: string, sortDescription: string): INodeProperties[] => [
	{
		displayName: 'Filters',
		name: `${prefix}Filters`,
		type: 'fixedCollection',
		typeOptions: { multipleValues: true },
		placeholder: 'Add Filter',
		default: {},
		description:
			"Up to 6 filters, one value per facet, each a facet and a value exactly as an earlier answer gives them in a facet value's filter",
		options: [
			{
				displayName: 'Filter',
				name: 'filter',
				values: [
					{
						displayName: 'Facet',
						name: 'facet',
						type: 'string',
						default: '',
						placeholder: 'authors',
						description:
							'The facet key as the filter gives it, such as product_type, bisac_descriptions, authors, binding, series or our_price',
					},
					{
						displayName: 'Value',
						name: 'value',
						type: 'string',
						default: '',
						placeholder: 'Frost, Mark',
						description:
							'The value as the filter gives it, kept whole even when it contains a comma, such as Books or Frost, Mark',
					},
				],
			},
		],
		routing: { request: { body: { filters: FILTER_ROWS } } },
	},
	{
		displayName: 'In Stores Only',
		name: `${prefix}InStoresOnly`,
		type: 'boolean',
		default: false,
		description:
			'Whether to keep only the items the site marks as available in its stores, without saying which store (use Get Store Stock for that)',
		routing: { request: { body: { in_stores_only: '={{ $value || undefined }}' } } },
	},
	{
		displayName: 'Page',
		name: `${prefix}Page`,
		type: 'number',
		default: 1,
		typeOptions: { minValue: 1, maxValue: 500 },
		description: 'Page, 1 to 500, 20 items a page',
		routing: { request: { body: { page: '={{ $value }}' } } },
	},
	{
		displayName: 'Sort',
		name: `${prefix}Sort`,
		type: 'options',
		default: defaultSort,
		options: SORTS,
		description: sortDescription,
		routing: { request: { body: { sort: '={{ $value }}' } } },
	},
];

export const booksamillionOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['booksamillion'] } },
		options: [
			{
				name: 'Get Deals',
				value: 'deals',
				action: 'Get books a million bargain books',
				description: `Books-A-Million's bargain books: the same answer as Search Products with the filter product_type = Bargains, bestselling first unless Sort says otherwise, with the retail price struck through as shown. Sorted, filtered (subject, format, author) and paged like Search Products, ${LIST}; a product_type filter is refused here. ${PRICES} ${SLOW} ${SITE} ${ONE}`,
				routing: request('/api/v1/booksamillion/deals'),
			},
			{
				name: 'Get List',
				value: 'lists',
				action: 'Get a books a million list',
				description: `One Books-A-Million curated list (bestsellers, coming soon, staff and seasonal picks) by name (such as bestfiction) or link, every item in the site's order: the list's name and heading, the count and per item its position, ID, title, authors, format, price and the list's saving badge as shown (such as Save 18%), URL and image. ${PRICES} An unknown list is a charged 404. ${SLOW} ${SITE} ${ONE}`,
				routing: request('/api/v1/booksamillion/lists'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a books a million product',
				description: `One Books-A-Million product by ISBN-13, ISBN-10, the site's ID or link: title, authors, format, image, URL, our price (the price shown), online price, store price, Millionaire's Club price, retail price and the site's own savings percent and amount (also for the club price) as shown, the price lines as shown, promotions, notices, online availability, ISBN-13, ISBN-10, UPC, publisher, publish and release dates, dimensions, shipping weight, page count, details, other formats with their price and the subject paths (a subject goes back into Filters as bisac_descriptions). A price is empty when the page gives none. ${PRICES} An unknown product is a charged 404. ${SLOW} ${SITE} ${ONE}`,
				routing: request('/api/v1/booksamillion/product'),
			},
			{
				name: 'Get Reviews',
				value: 'reviews',
				action: 'Get books a million reviews',
				description: `Customer reviews of one Books-A-Million product by ISBN-13, ISBN-10, the site's ID or link, 10 per page, newest first: the review summary (average rating, rating and review counts, star histogram, share who recommend it, review tags) and per review its ID, rating, title, text, date, would-recommend mark, the site's verified-buyer and staff badges, disclosure code, helpful and not-helpful votes and photo count. No reviewer names, nicknames, places or photos. An unknown product is a charged 404. Answers usually take 20 to 35 seconds. ${SITE} ${ONE}`,
				routing: request('/api/v1/booksamillion/reviews'),
			},
			{
				name: 'Get Store Stock',
				value: 'storeStock',
				action: 'Get books a million store stock',
				description: `Copies on hand of one product (ISBN-13, ISBN-10, the site's ID or link) at the Books-A-Million stores within 50 miles of a US ZIP code, as the product page's In-Store Pickup check shows them: the product as the check reports it (with its retail price), the stores counted, listed and with copies, and per store its ${STORE}, status line as shown (such as IN STOCK, LIMITED STOCK or OUT OF STOCK) and exact units on hand (empty for some non-book items, where the site shows no count). A store's count is not a guarantee a copy is on the shelf. ${LOCATOR} Store prices can differ from online prices (Get Product gives the store price). An unknown product or ZIP code is a charged 404. Answers usually take 3 to 15 seconds, sometimes up to 50. ${SITE} ${ONE}`,
				routing: request('/api/v1/booksamillion/store-stock'),
			},
			{
				name: 'Get Stores',
				value: 'stores',
				action: 'Get books a million stores',
				description: `Books-A-Million stores near a US ZIP code, per store its ${STORE}, as the store's published details show them. ${LOCATOR} A ZIP code with no store within 50 miles answers with none and is charged; an unknown ZIP code is a charged 404. Answers usually take 3 to 15 seconds, sometimes up to 50. ${SITE} ${ONE}`,
				routing: request('/api/v1/booksamillion/stores'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search books a million products',
				description: `Books-A-Million search by keywords, a title, an author or an ISBN, sorted (relevance, bestselling, release date, price), filtered and paged (pages up to 500), ${LIST}. A row's ID goes to Get Product, Get Store Stock or Get Reviews. ${PRICES} ${SLOW} ${SITE} ${ONE}`,
				routing: request('/api/v1/booksamillion/search'),
			},
		],
		default: 'search',
	},
];

export const booksamillionFields: INodeProperties[] = [
	// -- Search Products --
	{
		displayName: 'Query',
		name: 'booksamillionSearchQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'dune',
		displayOptions: show(['search']),
		description: 'Keywords, a title, an author or an ISBN',
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
	options(
		'booksamillionSearchOptions',
		['search'],
		listOptions('booksamillionSearch', 'relevance', "The site's sort menu (default Relevance)"),
	),

	// -- Get Deals --
	options('booksamillionDealsOptions', ['deals'], [
		...listOptions('booksamillionDeals', 'bestseller', "The site's sort menu (default Bestselling)"),
		{
			displayName: 'Query',
			name: 'booksamillionDealsQuery',
			type: 'string',
			default: '',
			placeholder: 'fantasy',
			description: 'Keywords within the bargain books (default Bargains, as the site\'s own bargain links search)',
			routing: { request: { body: { query: TEXT } } },
		},
	]),

	// -- Get Product / Get Store Stock / Get Reviews --
	{
		displayName: 'Product ID',
		name: 'booksamillionId',
		type: 'string',
		default: '',
		placeholder: '9780441172719',
		displayOptions: show(ITEM_OPS),
		description:
			"An ISBN-13 or ISBN-10 for books or the site's ID from a search row (such as K9337369057699 for a movie), given instead of a product URL",
		routing: { request: { body: { id: TEXT } } },
	},
	{
		displayName: 'Product URL',
		name: 'booksamillionProductUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.booksamillion.com/p/Dune/Frank-Herbert/9780441172719',
		displayOptions: show(ITEM_OPS),
		description: 'Or a product link on booksamillion.com',
		routing: { request: { body: { url: TEXT } } },
	},

	// -- Get Store Stock / Get Stores --
	{
		displayName: 'ZIP Code',
		name: 'booksamillionZip',
		type: 'string',
		required: true,
		default: '',
		placeholder: '35203',
		displayOptions: show(ZIP_OPS),
		description: 'A 5-digit US ZIP code',
		routing: { request: { body: { zip: '={{ String($value).trim() }}' } } },
	},

	// -- Get Reviews --
	options('booksamillionReviewsOptions', ['reviews'], [
		{
			displayName: 'Page',
			name: 'booksamillionReviewsPage',
			type: 'number',
			default: 1,
			typeOptions: { minValue: 1, maxValue: 200 },
			description: 'Review page, 1 to 200, 10 reviews a page',
			routing: { request: { body: { page: '={{ $value }}' } } },
		},
	]),

	// -- Get List --
	{
		displayName: 'List',
		name: 'booksamillionList',
		type: 'string',
		default: '',
		placeholder: 'bestfiction',
		displayOptions: show(['lists']),
		description:
			"A list name as the site's links write it, such as bestfiction, bestnonfiction, bestkids, bestteen, upcoming-kids or upcoming-teen, given instead of a list URL",
		routing: { request: { body: { list: TEXT } } },
	},
	{
		displayName: 'List URL',
		name: 'booksamillionListUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.booksamillion.com/features?cat=bestfiction',
		displayOptions: show(['lists']),
		description: 'Or a list link on booksamillion.com',
		routing: { request: { body: { url: TEXT } } },
	},
];
