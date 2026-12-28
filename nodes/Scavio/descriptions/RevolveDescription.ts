import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['revolve'], operation, ...extra },
});

// Revolve's own US shop (revolve.com: women's and men's clothing, dresses, shoes, bags, designer brands, sale). 3
// operations, 2 credits each; credits_used is the truth. One market: the US, in USD; no Country field (the backend
// accepts only us). Usually 5 to 25 s; allow 60 s (the backend's TIME const), so the request timeout is 60 s. Search
// Products and Get Category: 50 rows a page (RV_PAGE_SIZE), Page 1 to 200 (RV_MAX_PAGE), sorts featured (default, not
// sent), newest, newest_markdowns (sale listings), popular, price_desc, price_asc, designer (RV_SORTS). Get Category takes
// a Category URL or a Category Path (ends in /br/ and a six-character id), Get Product a Style Number or a Product URL,
// never both. The backend checks these (refused inputs: 400, not charged). A listing or product Revolve does not have is
// a charged 404; a listing that cannot be read is an unbilled 502.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 60000, body: {} },
});

const TEXT = '={{ String($value).trim() || undefined }}';

const SORTS = [
	{ name: 'Designer', value: 'designer' },
	{ name: 'Featured', value: 'featured' },
	{ name: 'Newest', value: 'newest' },
	{ name: 'Popular', value: 'popular' },
	{ name: 'Price: High to Low', value: 'price_desc' },
	{ name: 'Price: Low to High', value: 'price_asc' },
];

const listingOptions = (prefix: string, sorts: Array<{ name: string; value: string }>, sortHelp: string): INodeProperties[] => [
	{
		displayName: 'Page',
		name: `${prefix}Page`,
		type: 'number',
		default: 1,
		typeOptions: { minValue: 1, maxValue: 200 },
		description: 'Page number, 1 to 200 (50 rows a page)',
		routing: { request: { body: { page: '={{ $value || undefined }}' } } },
	},
	{
		displayName: 'Sort',
		name: `${prefix}Sort`,
		type: 'options',
		default: 'featured',
		options: sorts,
		description: sortHelp,
		routing: { request: { body: { sort: '={{ $value === "featured" ? undefined : $value }}' } } },
	},
];

export const revolveOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['revolve'] } },
		options: [
			{
				name: 'Get Category',
				value: 'category',
				action: 'Get a revolve listing',
				description: 'One Revolve listing by its link or path',
				routing: request('/api/v1/revolve/category'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a revolve product',
				description: 'One Revolve product by its style number or link',
				routing: request('/api/v1/revolve/product'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search revolve products',
				description: "What the Revolve shop's search finds for the words typed",
				routing: request('/api/v1/revolve/search'),
			},
		],
		default: 'search',
	},
];

export const revolveFields: INodeProperties[] = [
	// -- Search Products --
	{
		displayName: 'Query',
		name: 'revolveSearchQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'maxi dress',
		displayOptions: show(['search']),
		description: "Keywords, as typed in the shop's search box, up to 100 characters",
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'revolveSearchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['search']),
		options: listingOptions('revolveSearch', SORTS, "Featured (the site's own order) by default, or newest, popular, price or designer"),
	},

	// -- Get Category --
	{
		displayName: 'Category URL',
		name: 'revolveCategoryUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.revolve.com/sale/all-sale-items/br/54cc7b/',
		displayOptions: show(['category']),
		description:
			'A Revolve listing link (a category, designer or sale page; its path ends in /br/ and a six-character ID), given instead of a path',
		routing: { request: { body: { url: TEXT } } },
	},
	{
		displayName: 'Category Path',
		name: 'revolveCategoryPath',
		type: 'string',
		default: '',
		placeholder: 'dresses/br/a8e981',
		displayOptions: show(['category']),
		description: 'Or the same listing as a path, such as dresses/br/a8e981 or sale/all-sale-items/br/54cc7b',
		routing: { request: { body: { path: TEXT } } },
	},
	{
		displayName: 'Additional Options',
		name: 'revolveCategoryOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['category']),
		options: listingOptions(
			'revolveCategory',
			[...SORTS.slice(0, 3), { name: 'Newest Markdowns', value: 'newest_markdowns' }, ...SORTS.slice(3)],
			"Featured (the site's own order) by default, or newest, newest markdowns (sale listings), popular, price or designer",
		),
	},

	// -- Get Product --
	{
		displayName: 'Style Number',
		name: 'revolveProductId',
		type: 'string',
		default: '',
		placeholder: 'LFUO-WD76',
		displayOptions: show(['product']),
		description: "Revolve's style number from Search Products or Get Category, given instead of a URL",
		routing: { request: { body: { id: TEXT } } },
	},
	{
		displayName: 'Product URL',
		name: 'revolveProductUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.revolve.com/la-fuori-botanical-symphony-printed-bodycon-dress-in-printed/dp/LFUO-WD76/',
		displayOptions: show(['product']),
		description: 'Or one Revolve product link',
		routing: { request: { body: { url: TEXT } } },
	},
];
