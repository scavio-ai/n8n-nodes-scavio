import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['adorama'], operation, ...extra },
});

// Adorama (adorama.com): US store only, USD, so no Country field (the backend defaults to us). 3 operations, 1 credit
// each; credits_used is the truth. Search usually 3 to 20 s, at times about a minute, allow 180 s; Get Category and
// Get Product usually 2 to 10 s, at times about 25 s, allow 120 s (the backend's own texts), so the request timeouts are
// 180 s and 120 s. Filter is a JSON object of Adorama's own facets: {facet: value or [values]}, at most 10 values a facet
// and 20 in all; the price range goes once (Price Min / Price Max or the Price Range facet). Get Category takes a
// Category Path or a Category URL, Get Product a SKU or a Product URL, never both. The backend checks these (refused
// inputs: 400, not charged). An unknown SKU or category path is a charged 404; a visitor check or an unreachable site is
// an uncharged 502 / 503.
const request = (url: string, timeout: number) => ({
	request: { method: 'POST' as const, url, timeout, body: {} },
});

const TEXT = '={{ String($value).trim() || undefined }}';
const JSON_FILTERS =
	'={{ (() => { const f = typeof $value === "string" ? JSON.parse($value || "{}") : $value; return f && Object.keys(f).length ? f : undefined; })() }}';

const SORTS = [
	{ name: 'Highest Rated', value: 'rating' },
	{ name: 'Newest', value: 'newest' },
	{ name: 'Percent Savings', value: 'savings' },
	{ name: 'Price: High to Low', value: 'price_desc' },
	{ name: 'Price: Low to High', value: 'price_asc' },
	{ name: 'Relevance', value: 'relevance' },
];

const listingOptions = (prefix: string): INodeProperties[] => [
	{
		displayName: 'Filter (JSON)',
		name: `${prefix}Filters`,
		type: 'json',
		default: '{}',
		description:
			'Adorama\'s own filters, one value or a list per facet, with the facet IDs and option values of an earlier answer, e.g. {"Brand": "Sony", "Lens Mount": "Sony E"} or {"Brand": ["Sony", "Sigma"]}. Values are matched case-insensitively; a value Adorama did not apply comes back as unmatched. At most 10 values a facet and 20 in all; send the price range here or as Price Min / Price Max, not both.',
		routing: { request: { body: { filters: JSON_FILTERS } } },
	},
	{
		displayName: 'Page',
		name: `${prefix}Page`,
		type: 'number',
		default: 1,
		typeOptions: { minValue: 1, maxValue: 100 },
		description: 'Page, 1 to 100, 24 items a page',
		routing: { request: { body: { page: '={{ $value || undefined }}' } } },
	},
	{
		displayName: 'Price Max',
		name: `${prefix}PriceMax`,
		type: 'number',
		default: 0,
		typeOptions: { minValue: 0, maxValue: 1000000 },
		description: 'Highest price in whole USD (Adorama\'s own price range)',
		routing: { request: { body: { price_max: '={{ $value || undefined }}' } } },
	},
	{
		displayName: 'Price Min',
		name: `${prefix}PriceMin`,
		type: 'number',
		default: 0,
		typeOptions: { minValue: 0, maxValue: 1000000 },
		description: 'Lowest price in whole USD (Adorama\'s own price range)',
		routing: { request: { body: { price_min: '={{ $value || undefined }}' } } },
	},
	{
		displayName: 'Sort',
		name: `${prefix}Sort`,
		type: 'options',
		default: 'relevance',
		options: SORTS,
		description: "Relevance (Adorama's own order) by default, rating, newest, percent savings or price",
		routing: { request: { body: { sort: '={{ $value === "relevance" ? undefined : $value }}' } } },
	},
];

export const adoramaOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['adorama'] } },
		options: [
			{
				name: 'Get Category',
				value: 'category',
				action: 'Get an adorama category',
				description: 'One category by its path or link, 24 items a page',
				routing: request('/api/v1/adorama/category', 120000),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get an adorama product',
				description: 'One product by SKU or page link',
				routing: request('/api/v1/adorama/product', 120000),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search adorama products',
				description: 'What Adorama finds for the words typed, 24 items a page',
				routing: request('/api/v1/adorama/search', 180000),
			},
		],
		default: 'search',
	},
];

export const adoramaFields: INodeProperties[] = [
	// -- Search Products --
	{
		displayName: 'Query',
		name: 'adoramaSearchQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'sony a7 iv',
		displayOptions: show(['search']),
		description: "Words typed into Adorama's search box, up to 120 characters",
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'adoramaSearchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['search']),
		options: [
			{
				displayName: 'Category',
				name: 'adoramaSearchCategory',
				type: 'string',
				default: '',
				placeholder: 'Photography/Cameras',
				description: 'Search inside one category: a category path of an earlier answer or an Adorama category link',
				routing: { request: { body: { category: TEXT } } },
			},
			{
				displayName: 'Condition',
				name: 'adoramaSearchCondition',
				type: 'options',
				default: 'all',
				options: [
					{ name: 'All', value: 'all' },
					{ name: 'New', value: 'new' },
					{ name: 'Used', value: 'used' },
				],
				description:
					"All items by default, new or used (Adorama's used and open-box items). There is no refurbished filter: items carry a refurbished flag.",
				routing: { request: { body: { condition: '={{ $value === "all" ? undefined : $value }}' } } },
			},
			...listingOptions('adoramaSearch'),
		],
	},

	// -- Get Category --
	{
		displayName: 'Category Path',
		name: 'adoramaCategoryPath',
		type: 'string',
		default: '',
		placeholder: 'Audio/Microphones',
		displayOptions: show(['category']),
		description:
			'A category path as Adorama writes it (a category path of an earlier answer), given instead of a URL',
		routing: { request: { body: { path: TEXT } } },
	},
	{
		displayName: 'Category URL',
		name: 'adoramaCategoryUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.adorama.com/l/Audio/Microphones',
		displayOptions: show(['category']),
		description: 'Or one Adorama category link',
		routing: { request: { body: { url: TEXT } } },
	},
	{
		displayName: 'Additional Options',
		name: 'adoramaCategoryOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['category']),
		options: [
			{
				displayName: 'Condition',
				name: 'adoramaCategoryCondition',
				type: 'options',
				default: 'new',
				options: [
					{ name: 'New', value: 'new' },
					{ name: 'Used', value: 'used' },
				],
				description: "New items by default (Adorama's own category view) or used items",
				routing: { request: { body: { condition: '={{ $value === "new" ? undefined : $value }}' } } },
			},
			...listingOptions('adoramaCategory'),
		],
	},

	// -- Get Product --
	{
		displayName: 'SKU',
		name: 'adoramaProductSku',
		type: 'string',
		default: '',
		placeholder: 'ISOA7M4',
		displayOptions: show(['product']),
		description:
			"The item's Adorama SKU (an item's SKU from Search Products or a variant's SKU; a used unit's SKU opens its group), given instead of a URL",
		routing: { request: { body: { sku: TEXT } } },
	},
	{
		displayName: 'Product URL',
		name: 'adoramaProductUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.adorama.com/sony-alpha-a7-iv-mirrorless-camera-body-34mp-full-frame-4k/p/isoa7m4',
		displayOptions: show(['product']),
		description: 'Or one Adorama product page link',
		routing: { request: { body: { url: TEXT } } },
	},
];
