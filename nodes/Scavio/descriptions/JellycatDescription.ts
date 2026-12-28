import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['jellycat'], operation, ...extra },
});

// Jellycat's own stores (soft toys and plush: Bashful bunnies, Amuseables, baby, books, gifts). 6 operations, 1 credit
// each; credits_used is the truth. Six stores by Country: us (also serving Canada, USD), gb (GBP), eu (EUR, English), de
// and fr (EUR, German / French), kr (KRW, Korean), each with its own catalog and product IDs (an ID from one store is not
// valid in another). Usually 2 to 8 s; allow 60 s (the backend's own text), so the request timeout is 60 s. Country is
// sent only when it is not us, Sort only when it is not the store's own order. Get Category takes a Path or a URL, Get
// Product and Get Reviews a Product ID or a Product URL, never both. Get Size Price takes the product ID and the size's
// options {option id: value id} (1 to 5 pairs) from Get Product. The backend checks these (refused inputs: 400, not
// charged). A path, product or size choice the store does not have is a charged 404.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 60000, body: {} },
});

const TEXT = '={{ String($value).trim() || undefined }}';

const SORTS = [
	{ name: 'Name: A to Z', value: 'name_asc' },
	{ name: 'Name: Z to A', value: 'name_desc' },
	{ name: 'Price: High to Low', value: 'price_desc' },
	{ name: 'Price: Low to High', value: 'price_asc' },
	{ name: "Store's Own Order", value: 'default' },
];

const listingOptions = (prefix: string): INodeProperties[] => [
	{
		displayName: 'Page',
		name: `${prefix}Page`,
		type: 'number',
		default: 1,
		typeOptions: { minValue: 1, maxValue: 100 },
		description: 'Page, 1 to 100',
		routing: { request: { body: { page: '={{ $value || undefined }}' } } },
	},
	{
		displayName: 'Sort',
		name: `${prefix}Sort`,
		type: 'options',
		default: 'default',
		options: SORTS,
		description: "The store's own order (default), price or name",
		routing: { request: { body: { sort: '={{ $value === "default" ? undefined : $value }}' } } },
	},
];

export const jellycatOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['jellycat'] } },
		options: [
			{
				name: 'Get Categories',
				value: 'categories',
				action: 'Get the jellycat store menu',
				description: "A Jellycat store's own menu, in its language",
				routing: request('/api/v1/jellycat/categories'),
			},
			{
				name: 'Get Category',
				value: 'category',
				action: 'Get a jellycat category',
				description: 'One listing of a Jellycat store by its path or link, 24 cards a page',
				routing: request('/api/v1/jellycat/category'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a jellycat product',
				description: 'One Jellycat product by its ID or link',
				routing: request('/api/v1/jellycat/product'),
			},
			{
				name: 'Get Reviews',
				value: 'reviews',
				action: 'Get jellycat product reviews',
				description: 'The reviews a Jellycat product page shows, 5 a page, newest first',
				routing: request('/api/v1/jellycat/reviews'),
			},
			{
				name: 'Get Size Price',
				value: 'variant',
				action: 'Get a jellycat size price',
				description: 'The price, codes and stock flag a Jellycat store shows for one size of a product',
				routing: request('/api/v1/jellycat/variant'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search jellycat products',
				description: "What a Jellycat store's own search finds for the words typed, 16 cards a page",
				routing: request('/api/v1/jellycat/search'),
			},
		],
		default: 'search',
	},
];

export const jellycatFields: INodeProperties[] = [
	{
		displayName: 'Country',
		name: 'jellycatCountry',
		type: 'options',
		default: 'us',
		options: [
			{ name: 'EU (EUR, English)', value: 'eu' },
			{ name: 'France (EUR)', value: 'fr' },
			{ name: 'Germany (EUR)', value: 'de' },
			{ name: 'Korea (KRW)', value: 'kr' },
			{ name: 'United Kingdom (GBP)', value: 'gb' },
			{ name: 'United States and Canada (USD)', value: 'us' },
		],
		displayOptions: show(['search', 'category', 'categories', 'product', 'variant', 'reviews']),
		description:
			"The Jellycat store, in its own language and currency. Product IDs differ between the stores. With a URL, the link's store is used and must agree with it.",
		routing: { request: { body: { country: '={{ $value === "us" ? undefined : $value }}' } } },
	},

	// -- Search Products --
	{
		displayName: 'Query',
		name: 'jellycatSearchQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'bunny',
		displayOptions: show(['search']),
		description: "Words typed into the store's search box, up to 100 characters (the store's language works best, e.g. hase on the German store)",
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'jellycatSearchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['search']),
		options: listingOptions('jellycatSearch'),
	},

	// -- Get Category --
	{
		displayName: 'Path',
		name: 'jellycatCategoryPath',
		type: 'string',
		default: '',
		placeholder: 'animals/bears',
		displayOptions: show(['category']),
		description:
			'A listing on the store as a path, from Get Categories (e.g. animals/bunnies, amuseables, collections/best-sellers), given instead of a URL',
		routing: { request: { body: { path: TEXT } } },
	},
	{
		displayName: 'Category URL',
		name: 'jellycatCategoryUrl',
		type: 'string',
		default: '',
		placeholder: 'https://us.jellycat.com/animals/bears',
		displayOptions: show(['category']),
		description: 'Or one listing link on a Jellycat store; the store is read from it',
		routing: { request: { body: { url: TEXT } } },
	},
	{
		displayName: 'Additional Options',
		name: 'jellycatCategoryOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['category']),
		options: listingOptions('jellycatCategory'),
	},

	// -- Get Product / Get Reviews --
	{
		displayName: 'Product ID',
		name: 'jellycatProductId',
		type: 'string',
		default: '',
		placeholder: '303',
		displayOptions: show(['product', 'reviews']),
		description: "The store's product ID from Search Products or Get Category on the same store, given instead of a URL",
		routing: { request: { body: { id: TEXT } } },
	},
	{
		displayName: 'Product URL',
		name: 'jellycatProductUrl',
		type: 'string',
		default: '',
		placeholder: 'https://us.jellycat.com/bashful-silver-bunny/',
		displayOptions: show(['product', 'reviews']),
		description: 'Or one product link on a Jellycat store; the store is read from it',
		routing: { request: { body: { url: TEXT } } },
	},
	{
		displayName: 'Additional Options',
		name: 'jellycatReviewsOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['reviews']),
		options: [
			{
				displayName: 'Page',
				name: 'jellycatReviewsPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 500 },
				description: 'Page of reviews, 5 a page, 1 to 500',
				routing: { request: { body: { page: '={{ $value || undefined }}' } } },
			},
		],
	},

	// -- Get Size Price --
	{
		displayName: 'Product ID',
		name: 'jellycatVariantId',
		type: 'string',
		required: true,
		default: '',
		placeholder: '303',
		displayOptions: show(['variant']),
		description: "The store's product ID from Get Product on the same store",
		routing: { request: { body: { id: '={{ String($value).trim() }}' } } },
	},
	{
		displayName: 'Size Options (JSON)',
		name: 'jellycatVariantOptions',
		type: 'json',
		required: true,
		default: '{}',
		placeholder: '{"140": "324"}',
		displayOptions: show(['variant']),
		description:
			'The size choice: the options of one size from Get Product, as {option ID: value ID}, e.g. {"140": "324"} (1 to 5 pairs)',
		routing: {
			request: {
				body: { options: '={{ typeof $value === "string" ? JSON.parse($value || "{}") : $value }}' },
			},
		},
	},
];
