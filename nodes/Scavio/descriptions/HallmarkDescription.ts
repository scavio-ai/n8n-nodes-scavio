import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['hallmark'], operation, ...extra },
});

// Hallmark (hallmark.com, the US store): US only, USD. 8 operations, 1 credit each. credits_used is the truth. Every
// operation carries a 180s timeout (most answers 2 to 9 s, a page of 99 10 s or more). Get Product, Get Store
// Availability and Get Reviews need an Item Number or a Product URL (if both, the same product); Get Listing needs
// exactly one of Path or URL; Get Stores and Get Store Availability need a ZIP code or a point (no radius: the site uses
// its own). Filters are sent as {refinement id: value or [values]}: the id is free text (an answer's
// facets[].attribute, such as occasion, recipient or Customer Rating; spaces and capitals kept; not a fixed list), one
// row per value, rows with the same id become an array, a value is the plain text facets[].options[].value shows, sent
// as is (never split on commas: For Her, and 4,5 stays one value); at most 8 ids and 10 values each. The backend checks these (refused inputs: 400, not charged). Country is not offered as a field: us is the only
// market and the default.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 180000, body: {} },
});

const ITEM_OPS = ['product', 'storeAvailability', 'reviews'];
const PLACE_OPS = ['stores', 'storeAvailability'];

const SITE = 'Hallmark (hallmark.com, the US store), US only, prices in USD.';
const ONE = 'Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit.';
const PRICES =
	'Price is the price as shown by Hallmark and was price a struck price shown next to it; Scavio computes no discount or saving. Member prices are not offered.';
const UNITS =
	"Units available online is the site's own figure, as given by Hallmark (never derived or totalled by Scavio), and availability the site's own stock words.";
const ROW =
	'item number, name, URL, image, price, was price, availability, units available online, rating, review count, badges, highlight, product line, personalization, category, subcategory and promo message';
const GRID = `up to 99 per page (99 by default), with the total, has more, facets (attribute, label, options with value, label, count and selected; send an attribute and a value back in Filters exactly as given) and the site's price bands with counts; one row per item (${ROW})`;
const STORE =
	'store ID, name, address, city, state, postal code, country, latitude, longitude, distance, business phone, hours, store pickup and ship-to-store flags';
const STORES_NOTE =
	"Stores come nearest first, 8 per page, within the radius the site itself uses for the point (returned as radius miles; there is no radius field). Most are independently owned Hallmark Gold Crown stores: name and phone are each store's published business details. Hours are the site's weekly list, as given. A ZIP code is placed at its center point.";
const SLOW = 'A page of 99 can take 10 seconds or more.';

const TEXT = '={{ String($value).trim() || undefined }}';
// Filters: one {name, value} row per value of the fixed collection, sent as {name: value} or {name: [values]} when a
// name repeats. Each value is sent whole and as typed (never split on commas); rows with an empty name
// or value are dropped.
const FILTER_ROWS =
	'={{ (() => { const rows = (($value && $value.filter) || []).map((r) => ({ name: String(r.name ?? "").trim(), value: String(r.value ?? "").trim() })).filter((r) => r.name && r.value); if (!rows.length) return undefined; const out = rows.reduce((acc, r) => { acc[r.name] = (acc[r.name] || []).concat([r.value]); return acc; }, {}); Object.keys(out).forEach((k) => { if (out[k].length === 1) out[k] = out[k][0]; }); return out; })() }}';

const SORTS = [
	{ name: 'Best Sellers', value: 'best_sellers' },
	{ name: 'Featured', value: 'featured' },
	{ name: 'Newest', value: 'newest' },
	{ name: 'Our Picks', value: 'our_picks' },
	{ name: 'Price: High to Low', value: 'price_desc' },
	{ name: 'Price: Low to High', value: 'price_asc' },
	{ name: 'Top Rated', value: 'top_rated' },
	{ name: 'Trending', value: 'trending' },
];

const REVIEW_SORTS = [
	{ name: 'Most Helpful', value: 'most_helpful' },
	{ name: 'Newest', value: 'newest' },
	{ name: 'Rating: High to Low', value: 'rating_desc' },
	{ name: 'Rating: Low to High', value: 'rating_asc' },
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
			"Up to 8 filters with up to 10 values each, one value per row (rows with the same attribute are sent together and match any of their values), each exactly as an earlier answer's facets give it",
		options: [
			{
				displayName: 'Filter',
				name: 'filter',
				values: [
					{
						displayName: 'Attribute',
						name: 'name',
						type: 'string',
						default: '',
						placeholder: 'occasion',
						description:
							"The refinement ID as an earlier answer's facets give it, spaces and capitals kept, such as occasion, recipient or Customer Rating",
					},
					{
						displayName: 'Value',
						name: 'value',
						type: 'string',
						default: '',
						placeholder: 'Birthday',
						description:
							"One value as the text that facet's options show, kept whole even when it contains a comma, such as Birthday or For Her",
					},
				],
			},
		],
		routing: { request: { body: { filters: FILTER_ROWS } } },
	},
	{
		displayName: 'Max Price',
		name: `${prefix}MaxPrice`,
		type: 'number',
		default: 100,
		typeOptions: { minValue: 0, maxValue: 10000 },
		description: "Maximum price in USD, such as a price band's max price",
		routing: { request: { body: { max_price: '={{ $value }}' } } },
	},
	{
		displayName: 'Min Price',
		name: `${prefix}MinPrice`,
		type: 'number',
		default: 0,
		typeOptions: { minValue: 0, maxValue: 10000 },
		description: "Minimum price in USD, such as a price band's min price",
		routing: { request: { body: { min_price: '={{ $value }}' } } },
	},
	{
		displayName: 'Page',
		name: `${prefix}Page`,
		type: 'number',
		default: 1,
		typeOptions: { minValue: 1, maxValue: 100 },
		description: 'Page, 1 to 100',
		routing: { request: { body: { page: '={{ $value }}' } } },
	},
	{
		displayName: 'Page Size',
		name: `${prefix}PageSize`,
		type: 'number',
		default: 99,
		typeOptions: { minValue: 1, maxValue: 99 },
		description: "Items per page, 1 to 99 (default 99, the site's own page)",
		routing: { request: { body: { page_size: '={{ $value }}' } } },
	},
	{
		displayName: 'Sort',
		name: `${prefix}Sort`,
		type: 'options',
		default: 'featured',
		options: SORTS,
		description: "One of the site's eight sorts, left out for the site's default order",
		routing: { request: { body: { sort: '={{ $value }}' } } },
	},
];

const placeFields = (prefix: string, operations: string[]): INodeProperties[] => [
	{
		displayName: 'Find By',
		name: `${prefix}By`,
		type: 'options',
		default: 'zip',
		options: [
			{ name: 'US ZIP Code', value: 'zip' },
			{ name: 'Coordinates', value: 'point' },
		],
		displayOptions: show(operations),
		description: 'Look stores up near a US ZIP code, or near a point',
	},
	{
		displayName: 'ZIP Code',
		name: `${prefix}Zip`,
		type: 'string',
		required: true,
		default: '',
		placeholder: '64108',
		displayOptions: show(operations, { [`${prefix}By`]: ['zip'] }),
		routing: { request: { body: { zip: '={{ String($value).trim() }}' } } },
		description: 'A 5-digit US ZIP code, placed at its center point',
	},
	{
		displayName: 'Latitude',
		name: `${prefix}Latitude`,
		type: 'number',
		required: true,
		default: 0,
		typeOptions: { minValue: -90, maxValue: 90, numberPrecision: 6 },
		displayOptions: show(operations, { [`${prefix}By`]: ['point'] }),
		routing: { request: { body: { latitude: '={{ $value }}' } } },
		description: 'Latitude of the point, such as 39.085',
	},
	{
		displayName: 'Longitude',
		name: `${prefix}Longitude`,
		type: 'number',
		required: true,
		default: 0,
		typeOptions: { minValue: -180, maxValue: 180, numberPrecision: 6 },
		displayOptions: show(operations, { [`${prefix}By`]: ['point'] }),
		routing: { request: { body: { longitude: '={{ $value }}' } } },
		description: 'Longitude of the point, such as -94.586',
	},
	options(`${prefix}Options`, operations, [
		{
			displayName: 'Page',
			name: `${prefix}Page`,
			type: 'number',
			default: 1,
			typeOptions: { minValue: 1, maxValue: 10 },
			description: 'Page of 8 stores, 1 to 10',
			routing: { request: { body: { page: '={{ $value }}' } } },
		},
	]),
];

export const hallmarkOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['hallmark'] } },
		options: [
			{
				name: 'Get Categories',
				value: 'categories',
				action: 'Get hallmark categories',
				description: `The site menu: top sections with their headed groups and links (name, path, URL and the link's own filters). Each path or URL is an input of Get Listing. The answer carries the section and link counts. ${SITE} ${ONE}`,
				routing: request('/api/v1/hallmark/categories'),
			},
			{
				name: 'Get Listing',
				value: 'listing',
				action: 'Get a hallmark listing',
				description: `The items of one listing page (a category, collection or theme page from Get Categories, the sale page or a pre-order listing) by path or link, sorted, filtered and paged like Search Products, ${GRID}. A path the site moves elsewhere answers with the page it went to. ${PRICES} ${UNITS} A path that is not a listing is a charged 404. ${SLOW} ${SITE} ${ONE}`,
				routing: request('/api/v1/hallmark/listing'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a hallmark product',
				description: `One product by item number or link as its product page loads it: name, URL, brand, category, subcategory, price, was price, discount percent (the site's own, as shown), availability messages, low-stock message (the site's own words, such as Only 475 left), availability statement, in-stock date, units available online, max quantity allowed, availability levels (in stock, pre-order, back order, not available), available, ready to order, online, pre-order, coming soon, out of stock, in-store only, final sale, Keepsake, club members only and Hallmark+ exclusive flags, minimum and maximum order quantity, delivery options with their estimate as shown, store pickup offered, badges, highlight, product line, personalization, rating, review count, specs, package size, related item numbers and images. ${PRICES} ${UNITS} A dead item number is a charged 404. ${SITE} ${ONE}`,
				routing: request('/api/v1/hallmark/product'),
			},
			{
				name: 'Get Reviews',
				value: 'reviews',
				action: 'Get hallmark reviews',
				description: `One product's reviews as its review list shows them, 4 per page (the site's own page size), newest first or sorted by rating or helpfulness: review ID, rating, title, text, date, bought for (who the reviewer said it was for), helpful and unhelpful votes, photo count and the site's sweepstakes entry flag, with has more. Reviewer names are never returned; the total and average are on Get Product. A dead item number is a charged 404. ${SITE} ${ONE}`,
				routing: request('/api/v1/hallmark/reviews'),
			},
			{
				name: 'Get Search Suggestions',
				value: 'suggestions',
				action: 'Get hallmark search suggestions',
				description: `The search box's suggestions for what has been typed: phrases, products (item number, name, URL, image, price and was price as shown by Hallmark), categories (name, path and URL), brands and the box's own popular searches. Send an item number to Get Product and a path to Get Listing. ${SITE} ${ONE}`,
				routing: request('/api/v1/hallmark/suggestions'),
			},
			{
				name: 'Get Store Availability',
				value: 'storeAvailability',
				action: 'Get hallmark store availability',
				description: `One product's status at the stores near a US ZIP code or a point, as the site's store picker shows it: each store (${STORE}) with the product's status code, label and in-stock flag, such as In stock, Out of stock, Ships to store with its dates, Call for availability or the site's own low-stock words. Status only: no unit counts per store beyond those words. An item number the store picker does not know gets no answer from it (an uncharged error). ${STORES_NOTE} ${SITE} ${ONE}`,
				routing: request('/api/v1/hallmark/store-availability'),
			},
			{
				name: 'Get Stores',
				value: 'stores',
				action: 'Get hallmark stores',
				description: `Hallmark stores near a US ZIP code or a point, as the site's store picker lists them: ${STORE}. Has more says whether the site offers another page. ${STORES_NOTE} ${SITE} ${ONE}`,
				routing: request('/api/v1/hallmark/stores'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search hallmark products',
				description: `Keyword or item number search with the site's eight sorts (featured, best sellers, newest, top rated, price, our picks, trending), filters as refinement IDs from an earlier answer and a price range, ${GRID}. The site sends some keywords to a listing page: the answer names it and the items are that page's, with your sort, filters and page re-applied. An item number can go straight to its product, named in the answer. ${PRICES} ${UNITS} ${SLOW} ${SITE} ${ONE}`,
				routing: request('/api/v1/hallmark/search'),
			},
		],
		default: 'search',
	},
];

export const hallmarkFields: INodeProperties[] = [
	// -- Search Products --
	{
		displayName: 'Query',
		name: 'hallmarkSearchQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'keepsake ornament',
		displayOptions: show(['search']),
		description: 'Keywords or an item number',
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},

	// -- Get Listing --
	{
		displayName: 'Path',
		name: 'hallmarkListingPath',
		type: 'string',
		default: '',
		placeholder: '/ornaments/keepsake-ornaments/',
		displayOptions: show(['listing']),
		description:
			'A listing path from Get Categories (such as /sale/, /christmas/ or /ornaments/keepsake-ornaments/), given instead of a URL',
		routing: { request: { body: { path: TEXT } } },
	},
	{
		displayName: 'URL',
		name: 'hallmarkListingUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.hallmark.com/sale/',
		displayOptions: show(['listing']),
		description:
			'Or a listing link on hallmark.com, whose own filters, price band and sort are kept unless you set your own',
		routing: { request: { body: { url: TEXT } } },
	},
	options('hallmarkSearchOptions', ['search'], gridOptions('hallmarkSearch')),
	options('hallmarkListingOptions', ['listing'], gridOptions('hallmarkListing')),

	// -- Get Product / Get Store Availability / Get Reviews --
	{
		displayName: 'Item Number',
		name: 'hallmarkPid',
		type: 'string',
		default: '',
		placeholder: '5QXR8102',
		displayOptions: show(ITEM_OPS),
		description:
			'A Hallmark item number (a search row or the code ending a product link), given instead of a product URL',
		routing: { request: { body: { pid: TEXT } } },
	},
	{
		displayName: 'Product URL',
		name: 'hallmarkProductUrl',
		type: 'string',
		default: '',
		placeholder:
			'https://www.hallmark.com/ornaments/keepsake-ornaments/sweet-decade-2026-ornament-5QXR8102.html',
		displayOptions: show(ITEM_OPS),
		description: 'Or a product link on hallmark.com',
		routing: { request: { body: { url: TEXT } } },
	},

	// -- Get Stores / Get Store Availability --
	...placeFields('hallmarkPlace', PLACE_OPS),

	// -- Get Reviews --
	options('hallmarkReviewsOptions', ['reviews'], [
		{
			displayName: 'Page',
			name: 'hallmarkReviewsPage',
			type: 'number',
			default: 1,
			typeOptions: { minValue: 1, maxValue: 250 },
			description: 'Page of 4 reviews, 1 to 250',
			routing: { request: { body: { page: '={{ $value }}' } } },
		},
		{
			displayName: 'Sort',
			name: 'hallmarkReviewsSort',
			type: 'options',
			default: 'newest',
			options: REVIEW_SORTS,
			description: 'Review order, newest first by default',
			routing: { request: { body: { sort: '={{ $value }}' } } },
		},
	]),

	// -- Get Search Suggestions --
	{
		displayName: 'Query',
		name: 'hallmarkSuggestionsQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'snoopy',
		displayOptions: show(['suggestions']),
		description: 'What has been typed so far',
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
];
