import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['tackledirect'], operation, ...extra },
});

// TackleDirect (tackledirect.com, one US store): US only, USD. 5 operations, 1 credit each. credits_used is the truth.
// Search Products, Get Product and Get Search Suggestions usually answer in 1 to 5 s and Get Reviews in 10 to 20 s, so
// they carry a 60s timeout; Get Product Group can take 20 to 60 s and carries 180s. Search Products needs a query or
// filters (filters alone browse the store); Get Product needs exactly one of Product URL or SKU. Filters are a JSON
// object {facet param: value, [values] or {low, high}}: params as an answer's facets[].param gives them (such as
// manufacturer, nt_tackle_type or nt_item_availability), values the plain text facets[].options[].value shows, at most
// 10 params and 20 values each; the range facets (ss_price, pd_rating, item_on_sale_percent) take one range, "low-high"
// with * for an open end or {low, high}. Items on sale and closeouts are filters; there is no category operation. The
// backend checks these (refused inputs: 400, not charged). Country is not offered as a field: us is the only market and
// the default.
const request = (url: string, timeout = 60000) => ({
	request: { method: 'POST' as const, url, timeout, body: {} },
});

const TEXT = '={{ String($value).trim() || undefined }}';
const JSON_FILTERS =
	'={{ (() => { const f = typeof $value === "string" ? JSON.parse($value || "{}") : $value; return f && Object.keys(f).length ? f : undefined; })() }}';

const SORTS = [
	{ name: 'Best Selling', value: 'best_selling' },
	{ name: 'Highest Rated', value: 'highest_rated' },
	{ name: 'Most Popular', value: 'most_popular' },
	{ name: 'Newest', value: 'newest' },
	{ name: 'Price: High to Low', value: 'price_desc' },
	{ name: 'Price: Low to High', value: 'price_asc' },
	{ name: 'Relevance', value: 'relevance' },
];

const sorted = (opts: INodeProperties[]): INodeProperties[] =>
	[...opts].sort((a, b) => a.displayName.localeCompare(b.displayName));

export const tackledirectOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['tackledirect'] } },
		options: [
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a tackledirect product',
				description: 'One product by link or SKU',
				routing: request('/api/v1/tackledirect/product'),
			},
			{
				name: 'Get Product Group',
				value: 'productGroup',
				action: 'Get a tackledirect product group',
				description: 'Every model on a multi-model product page',
				routing: request('/api/v1/tackledirect/product-group', 180000),
			},
			{
				name: 'Get Reviews',
				value: 'reviews',
				action: 'Get tackledirect reviews',
				description: "A product's review rollup and the first 10 reviews its page shows, in its own order",
				routing: request('/api/v1/tackledirect/reviews'),
			},
			{
				name: 'Get Search Suggestions',
				value: 'suggestions',
				action: 'Get tackledirect search suggestions',
				description: "The searches the site's search box suggests for a few letters, in its own order",
				routing: request('/api/v1/tackledirect/suggestions'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search tackledirect products',
				description: 'Keyword search, or a browse of the whole store by filters alone',
				routing: request('/api/v1/tackledirect/search'),
			},
		],
		default: 'search',
	},
];

export const tackledirectFields: INodeProperties[] = [
	// -- Search Products --
	{
		displayName: 'Query',
		name: 'tackledirectSearchQuery',
		type: 'string',
		default: '',
		placeholder: 'gamakatsu octopus hook',
		displayOptions: show(['search']),
		description: 'Keywords to search for, which may be left empty when Filters are set to browse the whole store by filters',
		routing: { request: { body: { query: TEXT } } },
	},
	{
		displayName: 'Additional Options',
		name: 'tackledirectSearchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['search']),
		options: sorted([
			{
				displayName: 'Filters (JSON)',
				name: 'tackledirectSearchFilters',
				type: 'json',
				default: '{}',
				description:
					'The site\'s own filters from an earlier answer\'s facets, a facet param to one value, a list or a range for price, rating and sale percent, e.g. {"manufacturer": ["Gamakatsu"], "ss_price": {"low": 10, "high": 24.99}}',
				routing: { request: { body: { filters: JSON_FILTERS } } },
			},
			{
				displayName: 'Page',
				name: 'tackledirectSearchPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 200 },
				description: 'Page, 1 to 200, with 50 items per page',
				routing: { request: { body: { page: '={{ $value }}' } } },
			},
			{
				displayName: 'Sort',
				name: 'tackledirectSearchSort',
				type: 'options',
				default: 'relevance',
				options: SORTS,
				description: "One of the site's seven sorts (relevance by default)",
				routing: { request: { body: { sort: '={{ $value }}' } } },
			},
		]),
	},

	// -- Get Product --
	{
		displayName: 'Product URL',
		name: 'tackledirectProductUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.tackledirect.com/ocean-tackle-international-oti-5106-10-raptor-lure-hooks-10-0-3pk.html',
		displayOptions: show(['product']),
		description: 'A product link on tackledirect.com from a search row, given instead of a SKU',
		routing: { request: { body: { url: TEXT } } },
	},
	{
		displayName: 'SKU',
		name: 'tackledirectProductSku',
		type: 'string',
		default: '',
		placeholder: 'OTI-5106-10',
		displayOptions: show(['product']),
		description: "Or a SKU as the site writes it, from a search row or its models' SKUs",
		routing: { request: { body: { sku: TEXT } } },
	},

	// -- Get Product Group, Get Reviews --
	{
		displayName: 'Product URL',
		name: 'tackledirectPageUrl',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'https://www.tackledirect.com/penn-ally-ii-boat-conventional-rods.html',
		displayOptions: show(['productGroup', 'reviews']),
		description: 'A product link on tackledirect.com from a search row',
		routing: { request: { body: { url: '={{ String($value).trim() }}' } } },
	},

	// -- Get Search Suggestions --
	{
		displayName: 'Query',
		name: 'tackledirectSuggestionsQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'penn re',
		displayOptions: show(['suggestions']),
		description: "The letters typed into the site's search box, at least 2",
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
];
