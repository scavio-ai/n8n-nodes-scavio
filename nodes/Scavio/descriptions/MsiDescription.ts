import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['msi'], operation, ...extra },
});

// MSI Store (us-store.msi.com, MSI's own US store: laptops, desktops, monitors, graphics cards, motherboards,
// components, gaming gear): US only, USD, so no Country field. 6 operations, 1 credit each; credits_used is the truth.
// Usually 1 to 5 s (up to about 15 s for 100 rows a page); allow 60 s (the backend's own text), so the request timeout
// is 60 s. Get Category takes a Category Path or a Category URL, Get Product a Product ID or a Product URL, never both;
// Filter IDs are the store's own ids from an earlier Get Category answer (up to 20). The backend checks these (refused
// inputs: 400, not charged). A path or product the store does not have is a charged 404 (a menu landing page that is
// not a listing too); reviews of an unknown ID answer the same empty panel as a product without reviews.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 60000, body: {} },
});

const TEXT = '={{ String($value).trim() || undefined }}';
const IDS =
	'={{ (() => { const a = String($value ?? "").split(",").map((s) => s.trim()).filter(Boolean); return a.length ? a : undefined; })() }}';

const SORTS = [
	{ name: 'Model: A to Z', value: 'model_asc' },
	{ name: 'Model: Z to A', value: 'model_desc' },
	{ name: 'Name: A to Z', value: 'name_asc' },
	{ name: 'Name: Z to A', value: 'name_desc' },
	{ name: 'Price: High to Low', value: 'price_desc' },
	{ name: 'Price: Low to High', value: 'price_asc' },
	{ name: 'Rating: Highest First', value: 'rating_desc' },
	{ name: 'Rating: Lowest First', value: 'rating_asc' },
	{ name: 'Relevance', value: 'relevance' },
];

const listingOptions = (prefix: string, maxSize: number): INodeProperties[] => [
	{
		displayName: 'Page',
		name: `${prefix}Page`,
		type: 'number',
		default: 1,
		typeOptions: { minValue: 1, maxValue: 200 },
		description: 'Page, 1 to 200',
		routing: { request: { body: { page: '={{ $value || undefined }}' } } },
	},
	{
		displayName: 'Page Size',
		name: `${prefix}PageSize`,
		type: 'number',
		default: 12,
		typeOptions: { minValue: 1, maxValue: maxSize },
		description: `Rows per page, 1 to ${maxSize} (12 by default, as on the store's own page)`,
		routing: { request: { body: { page_size: '={{ $value || undefined }}' } } },
	},
	{
		displayName: 'Sort',
		name: `${prefix}Sort`,
		type: 'options',
		default: 'relevance',
		options: SORTS,
		description: "Relevance (the store's own order) by default, or by name, price, rating or model",
		routing: { request: { body: { sort: '={{ $value === "relevance" ? undefined : $value }}' } } },
	},
];

export const msiOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['msi'] } },
		options: [
			{
				name: 'Get Categories',
				value: 'categories',
				action: 'Get msi store categories',
				description: "The MSI store's own menu",
				routing: request('/api/v1/msi/categories'),
			},
			{
				name: 'Get Category',
				value: 'category',
				action: 'Get an msi store category',
				description: 'One listing of the MSI store by its path or link',
				routing: request('/api/v1/msi/category'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get an msi store product',
				description: 'One MSI store product by its ID or link',
				routing: request('/api/v1/msi/product'),
			},
			{
				name: 'Get Reviews',
				value: 'reviews',
				action: 'Get msi store reviews',
				description: "The store's own review panel for one product, 3 a page, newest first",
				routing: request('/api/v1/msi/reviews'),
			},
			{
				name: 'Get Suggestions',
				value: 'suggestions',
				action: 'Get msi store suggestions',
				description: "The products the MSI store's search box suggests for the words typed",
				routing: request('/api/v1/msi/suggestions'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search msi store products',
				description: "What the MSI store's search box finds for the words typed, up to 100 rows a page",
				routing: request('/api/v1/msi/search'),
			},
		],
		default: 'search',
	},
];

export const msiFields: INodeProperties[] = [
	// -- Search Products --
	{
		displayName: 'Query',
		name: 'msiSearchQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'rtx 5070',
		displayOptions: show(['search']),
		description: "Words typed into the store's search box, up to 100 characters; a model name works best, e.g. MAG 271QPX",
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'msiSearchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['search']),
		options: listingOptions('msiSearch', 100),
	},

	// -- Get Category --
	{
		displayName: 'Category Path',
		name: 'msiCategoryPath',
		type: 'string',
		default: '',
		placeholder: 'Laptops/Gaming-Series/Stealth-GS-Series',
		displayOptions: show(['category']),
		description:
			'A listing as a store path (a path from Get Categories, e.g. Monitors/Gaming-Monitors/MAG-Series-Monitor or Sale/Refurbished/Certified-NB), given instead of a URL',
		routing: { request: { body: { path: TEXT } } },
	},
	{
		displayName: 'Category URL',
		name: 'msiCategoryUrl',
		type: 'string',
		default: '',
		placeholder: 'https://us-store.msi.com/Sale/LAST-CHANCE-CLEARANCE/Laptop-Deals',
		displayOptions: show(['category']),
		description: 'Or one listing link on the MSI store',
		routing: { request: { body: { url: TEXT } } },
	},
	{
		displayName: 'Additional Options',
		name: 'msiCategoryOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['category']),
		options: [
			{
				displayName: 'Filter IDs',
				name: 'msiCategoryFilters',
				type: 'string',
				default: '',
				placeholder: '158',
				description:
					"The store's filter IDs from the filters of an earlier answer for the same listing, comma-separated, up to 20; several IDs narrow the listing as the store does. IDs the store did not apply come back as unmatched.",
				routing: { request: { body: { filters: IDS } } },
			},
			...listingOptions('msiCategory', 60),
		],
	},

	// -- Get Product --
	{
		displayName: 'Product ID',
		name: 'msiProductId',
		type: 'string',
		default: '',
		placeholder: '2134',
		displayOptions: show(['product']),
		description:
			"The store's product ID from Search Products, Get Category or Get Suggestions (the SKU_2134 form works too), given instead of a URL",
		routing: { request: { body: { id: TEXT } } },
	},
	{
		displayName: 'Product URL',
		name: 'msiProductUrl',
		type: 'string',
		default: '',
		placeholder: 'https://us-store.msi.com/MAG-271QPX-QD-OLED',
		displayOptions: show(['product']),
		description: 'Or one product link on the MSI store',
		routing: { request: { body: { url: TEXT } } },
	},

	// -- Get Reviews --
	{
		displayName: 'Product ID',
		name: 'msiReviewsId',
		type: 'string',
		required: true,
		default: '',
		placeholder: '2134',
		displayOptions: show(['reviews']),
		description: "The store's product ID from Search Products, Get Category or Get Product",
		routing: { request: { body: { id: '={{ String($value).trim() }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'msiReviewsOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['reviews']),
		options: [
			{
				displayName: 'Page',
				name: 'msiReviewsPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 200 },
				description: 'Page of reviews, 1 to 200, 3 reviews a page',
				routing: { request: { body: { page: '={{ $value || undefined }}' } } },
			},
		],
	},

	// -- Get Suggestions --
	{
		displayName: 'Query',
		name: 'msiSuggestionsQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'stealth',
		displayOptions: show(['suggestions']),
		description: "The first letters or words of a product name, as typed into the store's search box, up to 100 characters",
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
];
