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
				description: 'The site menu',
				routing: request('/api/v1/hallmark/categories'),
			},
			{
				name: 'Get Listing',
				value: 'listing',
				action: 'Get a hallmark listing',
				description: 'The items of one listing page by path or link',
				routing: request('/api/v1/hallmark/listing'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a hallmark product',
				description: 'One product by item number or link as its product page loads it',
				routing: request('/api/v1/hallmark/product'),
			},
			{
				name: 'Get Reviews',
				value: 'reviews',
				action: 'Get hallmark reviews',
				description: "One product's reviews, 4 per page, newest first or sorted by rating or helpfulness",
				routing: request('/api/v1/hallmark/reviews'),
			},
			{
				name: 'Get Search Suggestions',
				value: 'suggestions',
				action: 'Get hallmark search suggestions',
				description: "The search box's suggestions for what has been typed",
				routing: request('/api/v1/hallmark/suggestions'),
			},
			{
				name: 'Get Store Availability',
				value: 'storeAvailability',
				action: 'Get hallmark store availability',
				description: "One product's status at the stores near a US ZIP code or a point",
				routing: request('/api/v1/hallmark/store-availability'),
			},
			{
				name: 'Get Stores',
				value: 'stores',
				action: 'Get hallmark stores',
				description: 'Hallmark stores near a US ZIP code or a point',
				routing: request('/api/v1/hallmark/stores'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search hallmark products',
				description: 'Search Hallmark by keyword or item number',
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
