import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['hmv'], operation, ...extra },
});

// HMV (hmv.com), the UK music, film and pop-culture retailer. 3 operations, 1 credit each; credits_used is the truth.
// One market, the United Kingdom in GBP: country is gb only, so it is not sent. One backend time constant, TIME
// "Usually 3 to 9 s; allow 45 s.", so every request timeout is 45 s. Search Products and Get Category: 24 items a page
// (HMV_PER_PAGE), Page 1 to 500 (HMV_MAX_PAGE), sorts HMV_SORTS (relevance = the site's own order, not sent); no
// filters. Get Category: category (a path after /store/) or url, exactly one. Get Product: url or path
// (department/format/name), exactly one. The backend checks the rest (path and link forms; refused inputs: 400, not
// charged). A page past the last, a path without a product list or an unknown item is a charged 404.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 45000, body: {} },
});

const TEXT = '={{ String($value).trim() || undefined }}';

type ListingOp = 'search' | 'category';

/** The paging and sort options of one listing operation. */
function listingOptions(op: ListingOp, name: string): INodeProperties {
	return {
		displayName: 'Additional Options',
		name,
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show([op]),
		options: [
			{
				displayName: 'Page',
				name: 'page',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 500 },
				description: 'Page number, 1 to 500; 24 items a page',
				routing: { request: { body: { page: '={{ $value > 1 ? $value : undefined }}' } } },
			},
			{
				displayName: 'Sort',
				name: 'sort',
				type: 'options',
				default: 'relevance',
				options: [
					{ name: 'Best Sellers', value: 'best_sellers' },
					{ name: 'Price: High to Low', value: 'price_desc' },
					{ name: 'Price: Low to High', value: 'price_asc' },
					{ name: 'Release Date', value: 'release_date' },
					{ name: 'Relevance', value: 'relevance' },
				],
				description:
					"The site's own order (Relevance, the default), best sellers, price or release date",
				routing: {
					request: { body: { sort: '={{ $value === "relevance" ? undefined : $value }}' } },
				},
			},
		],
	};
}

export const hmvOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['hmv'] } },
		options: [
			{
				name: 'Get Category',
				value: 'category',
				action: 'Get an hmv category',
				description: 'One HMV listing page by its path or link',
				routing: request('/api/v1/hmv/category'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get an hmv product',
				description: 'One HMV item by link or path',
				routing: request('/api/v1/hmv/product'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search hmv products',
				description: 'One page of HMV search results for keywords',
				routing: request('/api/v1/hmv/search'),
			},
		],
		default: 'search',
	},
];

export const hmvFields: INodeProperties[] = [
	// -- Search Products --
	{
		displayName: 'Keywords',
		name: 'hmvSearchQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'star wars',
		displayOptions: show(['search']),
		description:
			"Keywords as typed in the site's search box: a title, an artist, a film or a kind of item, e.g. star wars",
		routing: { request: { body: { query: TEXT } } },
	},
	listingOptions('search', 'hmvSearchOptions'),

	// -- Get Category --
	{
		displayName: 'Look Up By',
		name: 'hmvCategoryMode',
		type: 'options',
		default: 'category',
		options: [
			{ name: 'Listing Path', value: 'category' },
			{ name: 'Link', value: 'url' },
		],
		displayOptions: show(['category']),
		description: 'A listing path, or a listing link',
	},
	{
		displayName: 'Listing Path',
		name: 'hmvCategoryPath',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'music/all-music-pre-orders',
		displayOptions: show(['category'], { hmvCategoryMode: ['category'] }),
		description:
			"A listing path as the site's links name it after /store/, e.g. artists/taylor-swift, music/all-music-pre-orders or promotions/colouredvinyl",
		routing: { request: { body: { category: TEXT } } },
	},
	{
		displayName: 'Link',
		name: 'hmvCategoryUrl',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'https://hmv.com/store/artists/oasis',
		displayOptions: show(['category'], { hmvCategoryMode: ['url'] }),
		description:
			"An HMV listing link: an artist page, a pre-orders list or an item's promotion page",
		routing: { request: { body: { url: TEXT } } },
	},
	listingOptions('category', 'hmvCategoryOptions'),

	// -- Get Product --
	{
		displayName: 'Look Up By',
		name: 'hmvProductMode',
		type: 'options',
		default: 'url',
		options: [
			{ name: 'Product Link', value: 'url' },
			{ name: 'Product Path', value: 'path' },
		],
		displayOptions: show(['product']),
		description: 'A product link, or its path',
	},
	{
		displayName: 'Product URL',
		name: 'hmvProductUrl',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'https://hmv.com/store/music/vinyl/knebworth-1996',
		displayOptions: show(['product'], { hmvProductMode: ['url'] }),
		description:
			"An HMV product link as an item's link from a listing gives it, or an alternative format's link",
		routing: { request: { body: { url: TEXT } } },
	},
	{
		displayName: 'Product Path',
		name: 'hmvProductPath',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'music/vinyl/knebworth-1996',
		displayOptions: show(['product'], { hmvProductMode: ['path'] }),
		description: "The product link's path after /store/ (department/format/name)",
		routing: { request: { body: { path: TEXT } } },
	},
];
