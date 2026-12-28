import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['sweetwater'], operation, ...extra },
});

// Sweetwater (sweetwater.com, the US online music instrument and pro audio retailer), 6 operations, 1 credit each;
// credits_used is the truth. US only, USD. Calls usually take 2 to 15 s; every operation carries a 180s timeout (the
// backend allows 90 s per attempt with one retry).
const request = (url: string, emptyBody = false) => ({
	request: { method: 'POST' as const, url, timeout: 180000, ...(emptyBody ? { body: {} } : {}) },
});

const byName = (a: INodeProperties, b: INodeProperties) =>
	a.displayName.localeCompare(b.displayName);
const sorted = (options: INodeProperties[]) => options.sort(byName);

const listSortOptions = [
	{ name: 'Brand: A - Z', value: 'brand' },
	{ name: 'Customer Rating', value: 'rating' },
	{ name: 'Lightest Guitar', value: 'lightest' },
	{ name: 'Most Popular', value: 'popular' },
	{ name: 'Newest Arrivals', value: 'newest' },
	{ name: 'Price: High to Low', value: 'price_desc' },
	{ name: 'Price: Low to High', value: 'price_asc' },
];

const pageOption = (name: string, description: string): INodeProperties => ({
	displayName: 'Page',
	name,
	type: 'number',
	default: 1,
	typeOptions: { minValue: 1, maxValue: 120 },
	description,
	routing: { request: { body: { page: '={{ $value > 1 ? $value : undefined }}' } } },
});

/** An item ID or a sweetwater.com product link, sent as item_id or url. */
const itemField = (name: string, operation: string): INodeProperties => ({
	displayName: 'Item ID or URL',
	name,
	type: 'string',
	required: true,
	default: '',
	placeholder: 'DD8',
	displayOptions: show([operation]),
	routing: {
		request: {
			body: {
				item_id: '={{ /^https?:/i.test(String($value).trim()) ? undefined : String($value).trim() }}',
				url: '={{ /^https?:/i.test(String($value).trim()) ? String($value).trim() : undefined }}',
			},
		},
	},
	description:
		'A Sweetwater item ID (item_id from another answer; the part before -- in a sweetwater.com/store/detail/ link, e.g. DD8) or a sweetwater.com product link. An open-box unit has its own ID (open_box item_id); a ?cond= open-box link selects that unit.',
});

export const sweetwaterOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['sweetwater'] } },
		options: [
			{
				name: 'Get Category Products',
				value: 'category',
				action: 'Get sweetwater category products',
				description: 'One Sweetwater category listing, 42 products per page',
				routing: request('/api/v1/sweetwater/category'),
			},
			{
				name: 'Get Deals',
				value: 'deals',
				action: 'Get sweetwater deals',
				description: 'The Sweetwater Deal Zone',
				routing: request('/api/v1/sweetwater/deals', true),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a sweetwater product',
				description: 'One Sweetwater product by item ID or link',
				routing: request('/api/v1/sweetwater/product'),
			},
			{
				name: 'Get Reviews',
				value: 'reviews',
				action: 'Get sweetwater reviews',
				description: 'Customer reviews of one Sweetwater product',
				routing: request('/api/v1/sweetwater/reviews'),
			},
			{
				name: 'Get Serial Units',
				value: 'serialUnits',
				action: 'Get sweetwater serial units',
				description: 'The serial-numbered units of one Sweetwater item',
				routing: request('/api/v1/sweetwater/serial-units'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search sweetwater products',
				description: 'Sweetwater keyword search',
				routing: request('/api/v1/sweetwater/search'),
			},
		],
		default: 'search',
	},
];

export const sweetwaterFields: INodeProperties[] = [
	// -- Search Products --
	{
		displayName: 'Query',
		name: 'sweetwaterQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'boss delay pedal',
		displayOptions: show(['search']),
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
		description: 'Search keywords (1 to 200 characters)',
	},
	{
		displayName: 'Additional Options',
		name: 'sweetwaterSearchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['search']),
		options: sorted([
			pageOption(
				'sweetwaterSearchPage',
				'Page, 1-based. Free-text search shows 42 results on one page (a page past 1 is an empty list); when the keyword opens a category, pages of 42 apply.',
			),
			{
				displayName: 'Sort',
				name: 'sweetwaterSearchSort',
				type: 'options',
				default: 'relevance',
				options: [...listSortOptions, { name: 'Relevance', value: 'relevance' }],
				description:
					'Free-text results stay in relevance order; a sort applies when the keyword opens a category (landed_on category)',
				routing: { request: { body: { sort: '={{ $value === "relevance" ? undefined : $value }}' } } },
			},
		]),
	},

	// -- Get Category Products --
	{
		displayName: 'Category',
		name: 'sweetwaterCategory',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'c590--Solid_Body_Guitars',
		displayOptions: show(['category']),
		routing: { request: { body: { category: '={{ String($value).trim() }}' } } },
		description:
			'A Sweetwater category: an ID (c590), a path (c590--Solid_Body_Guitars) or a sweetwater.com category link (facets on a pasted link are kept when Facets is not set)',
	},
	{
		displayName: 'Additional Options',
		name: 'sweetwaterCategoryOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['category']),
		options: sorted([
			{
				displayName: 'Facets (JSON)',
				name: 'sweetwaterCategoryFacets',
				type: 'json',
				default: '{}',
				description:
					'Facet filters as the site names them (facets name and values from an answer), several values per facet, up to 12 facets, e.g. {"Availability": ["In Stock"], "Brand": ["Fender", "Gibson"], "Price Range": ["$500 - $1,000"]}',
				routing: {
					request: {
						body: {
							facets:
								'={{ (() => { const f = typeof $value === "string" ? JSON.parse($value || "{}") : $value; return f && Object.keys(f).length ? f : undefined; })() }}',
						},
					},
				},
			},
			pageOption(
				'sweetwaterCategoryPage',
				'Page, 1-based, 42 products per page. Sweetwater counts at most 5,000 products in a listing, so the last page is 120.',
			),
			{
				displayName: 'Sort',
				name: 'sweetwaterCategorySort',
				type: 'options',
				default: 'popular',
				options: listSortOptions,
				description: "The site's sort menu",
				routing: { request: { body: { sort: '={{ $value === "popular" ? undefined : $value }}' } } },
			},
		]),
	},

	// -- Get Product, Get Serial Units, Get Reviews --
	itemField('sweetwaterProductItem', 'product'),
	itemField('sweetwaterSerialUnitsItem', 'serialUnits'),
	itemField('sweetwaterReviewsItem', 'reviews'),
	{
		displayName: 'Additional Options',
		name: 'sweetwaterReviewsOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['reviews']),
		options: sorted([
			{
				displayName: 'Limit',
				name: 'sweetwaterReviewsLimit',
				type: 'number',
				default: 25,
				typeOptions: { minValue: 1, maxValue: 100 },
				description: 'Max number of results to return',
				routing: { request: { body: { limit: '={{ $value }}' } } },
			},
			{
				displayName: 'Page',
				name: 'sweetwaterReviewsPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 1000 },
				description: 'Reviews page, 1-based',
				routing: { request: { body: { page: '={{ $value > 1 ? $value : undefined }}' } } },
			},
			{
				displayName: 'Sort',
				name: 'sweetwaterReviewsSort',
				type: 'options',
				default: 'newest',
				options: [
					{ name: 'Highest Rated', value: 'highest' },
					{ name: 'Lowest Rated', value: 'lowest' },
					{ name: 'Newest', value: 'newest' },
					{ name: 'Oldest', value: 'oldest' },
				],
				description: "The site's review sort menu",
				routing: { request: { body: { sort: '={{ $value === "newest" ? undefined : $value }}' } } },
			},
			{
				displayName: 'Stars',
				name: 'sweetwaterReviewsStars',
				type: 'options',
				default: 0,
				options: [
					{ name: 'All', value: 0 },
					{ name: '1 Star', value: 1 },
					{ name: '2 Stars', value: 2 },
					{ name: '3 Stars', value: 3 },
					{ name: '4 Stars', value: 4 },
					{ name: '5 Stars', value: 5 },
				],
				description: "Reviews with this many stars (the site's own filter)",
				routing: { request: { body: { stars: '={{ $value ? $value : undefined }}' } } },
			},
		]),
	},

	// -- Get Deals --
	{
		displayName: 'Additional Options',
		name: 'sweetwaterDealsOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['deals']),
		options: sorted([
			{
				displayName: 'Deal Page',
				name: 'sweetwaterDealsDeal',
				type: 'string',
				default: '',
				placeholder: 'guitar-deals',
				description:
					'A Deal Zone page (deal_pages slug from an answer: guitar-deals, price-drops, demos, bundles, rebates-and-promos ...). Leave empty for the whole Deal Zone.',
				routing: { request: { body: { deal: '={{ String($value).trim() || undefined }}' } } },
			},
			pageOption('sweetwaterDealsPage', 'Page, 1-based, 42 items per page (up to 120)'),
			{
				displayName: 'Sort',
				name: 'sweetwaterDealsSort',
				type: 'options',
				default: 'featured',
				options: [
					{ name: 'Best Deals', value: 'best_deals' },
					{ name: 'Brand: A - Z', value: 'brand' },
					{ name: 'Ending Soon', value: 'ending_soon' },
					{ name: 'Featured', value: 'featured' },
					{ name: 'Most Popular', value: 'popular' },
					{ name: 'Newest Arrivals', value: 'newest' },
					{ name: 'Newest Deals', value: 'newest_deals' },
					{ name: 'Price: High to Low', value: 'price_desc' },
					{ name: 'Price: Low to High', value: 'price_asc' },
				],
				description: "The Deal Zone sort menu (Featured is the Deal Zone's own order)",
				routing: { request: { body: { sort: '={{ $value === "featured" ? undefined : $value }}' } } },
			},
		]),
	},
];
