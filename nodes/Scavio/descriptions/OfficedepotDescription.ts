import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['officedepot'], operation, ...extra },
});

// Office Depot (officedepot.com; officemax.com is the same store and site): US only, USD. 6 operations, 1 credit each.
// credits_used is the truth. Every operation carries a 180s timeout (search, category, product, reviews and suggestions
// take about 10 to 60 s). Get Product and Get Reviews need an Item Number or a Product URL (if both, the same item); Get
// Category needs a Category or a Category URL (not both); Filters are facet tokens (<Facet>--<Value>), at most 3 in all
// with the ones in a category path; clearance is the Featured_Items--Clearance refinement, not a category. The backend
// checks these (refused inputs: 400, not charged).
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 180000, body: {} },
});

const ITEM_OPS = ['product', 'reviews'];

const TEXT = '={{ String($value).trim() || undefined }}';
const SPLIT =
	'={{ (() => { const out = String($value ?? "").split(",").map((s) => s.trim()).filter(Boolean); return out.length ? out : undefined; })() }}';

const SORTS = [
	{ name: 'Newest', value: 'newest' },
	{ name: 'Price: High to Low', value: 'price_desc' },
	{ name: 'Price: Low to High', value: 'price_asc' },
	{ name: 'Rating', value: 'rating' },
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

const listOptions = (prefix: string): INodeProperties[] => [
	{
		displayName: 'Filters',
		name: `${prefix}Filters`,
		type: 'string',
		default: '',
		placeholder: 'Brand--Pilot',
		description:
			"Up to 3 refinements, comma-separated, exactly as an earlier answer gives them in a facet value's filter (brand, color, availability, Featured Items such as Featured_Items--On_Sale, Featured_Items--Clearance or Pickup & Save)",
		routing: { request: { body: { filters: SPLIT } } },
	},
	{
		displayName: 'Page',
		name: `${prefix}Page`,
		type: 'number',
		default: 1,
		typeOptions: { minValue: 1, maxValue: 100 },
		description: 'Page, 1 to 100 (24 items per page)',
		routing: { request: { body: { page: '={{ $value }}' } } },
	},
	{
		displayName: 'Sort',
		name: `${prefix}Sort`,
		type: 'options',
		default: 'relevance',
		options: SORTS,
		description: "Office Depot's sort menu (default Relevance; Rating is customer rating)",
		routing: { request: { body: { sort: '={{ $value }}' } } },
	},
];

export const officedepotOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['officedepot'] } },
		options: [
			{
				name: 'Get Category',
				value: 'category',
				action: 'Get office depot category items',
				description: "One Office Depot category's items by ID, path or link",
				routing: request('/api/v1/officedepot/category'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get an office depot product',
				description: 'One Office Depot item by item number or link',
				routing: request('/api/v1/officedepot/product'),
			},
			{
				name: 'Get Reviews',
				value: 'reviews',
				action: 'Get office depot reviews',
				description: 'The reviews of one Office Depot item',
				routing: request('/api/v1/officedepot/reviews'),
			},
			{
				name: 'Get Search Suggestions',
				value: 'suggestions',
				action: 'Get office depot search suggestions',
				description: "What Office Depot's search box suggests for a text, in its order",
				routing: request('/api/v1/officedepot/suggestions'),
			},
			{
				name: 'Get Store',
				value: 'store',
				action: 'Get an office depot store',
				description: 'One Office Depot or OfficeMax store by store number',
				routing: request('/api/v1/officedepot/store'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search office depot products',
				description: "Office Depot's product search by keywords, item number or manufacturer number",
				routing: request('/api/v1/officedepot/search'),
			},
		],
		default: 'search',
	},
];

export const officedepotFields: INodeProperties[] = [
	// -- Search Products --
	{
		displayName: 'Query',
		name: 'officedepotSearchQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'stapler',
		displayOptions: show(['search']),
		description: 'Keywords, an Office Depot item number or a manufacturer number',
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
	options('officedepotSearchOptions', ['search'], listOptions('officedepotSearch')),

	// -- Get Category --
	{
		displayName: 'Category',
		name: 'officedepotCategory',
		type: 'string',
		default: '',
		placeholder: 'paper/N-530715',
		displayOptions: show(['category']),
		description:
			'An Office Depot category: an ID (such as 530715 or N-530715) or a path as category links write it after /b/ (such as paper/N-530715 or pens/Brand--Pilot/N-4520). IDs come from categories, category refinements, breadcrumbs or Get Search Suggestions. Give a category or a category URL.',
		routing: { request: { body: { category: TEXT } } },
	},
	{
		displayName: 'Category URL',
		name: 'officedepotCategoryUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.officedepot.com/b/paper/N-530715',
		displayOptions: show(['category']),
		description: 'Or an officedepot.com category link',
		routing: { request: { body: { url: TEXT } } },
	},
	options('officedepotCategoryOptions', ['category'], listOptions('officedepotCategory')),

	// -- Get Product / Get Reviews --
	{
		displayName: 'Item Number',
		name: 'officedepotSku',
		type: 'string',
		default: '',
		placeholder: '196517',
		displayOptions: show(ITEM_OPS),
		description:
			'An Office Depot item number (SKU) from Search Products or Get Category: digits, the number in a product link. Give an item number or a product URL.',
		routing: { request: { body: { sku: TEXT } } },
	},
	{
		displayName: 'Product URL',
		name: 'officedepotProductUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.officedepot.com/a/products/196517/',
		displayOptions: show(ITEM_OPS),
		description: 'Or an officedepot.com product link',
		routing: { request: { body: { url: TEXT } } },
	},

	// -- Get Search Suggestions --
	{
		displayName: 'Query',
		name: 'officedepotSuggestionsQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'toner',
		displayOptions: show(['suggestions']),
		description: 'The text typed into the search box (up to 60 characters)',
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},

	// -- Get Store --
	{
		displayName: 'Store Number',
		name: 'officedepotStoreId',
		type: 'string',
		required: true,
		default: '',
		placeholder: '3248',
		displayOptions: show(['store']),
		description: 'An Office Depot or OfficeMax store number (digits)',
		routing: { request: { body: { store_id: '={{ String($value).trim() }}' } } },
	},
];
