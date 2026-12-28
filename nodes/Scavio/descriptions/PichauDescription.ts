import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['pichau'], operation, ...extra },
});

// Pichau (pichau.com.br, Brazil's PC-parts store), 11 operations, 1 credit each; credits_used is the truth. Brazil
// only, BRL. Listings took 5 to 170 s in Black Friday week, product pages 5 to 60 s, Get Product Live and Get Search
// Suggestions 30 to 160 s: all carry a 300s timeout. Reviews take 2 to 8 s and carry 120s.
const request = (url: string, timeout: number, emptyBody = false) => ({
	request: { method: 'POST' as const, url, timeout, ...(emptyBody ? { body: {} } : {}) },
});
const SLOW_MS = 300000;
const FAST_MS = 120000;

const byName = (a: INodeProperties, b: INodeProperties) =>
	a.displayName.localeCompare(b.displayName);
const sorted = (options: INodeProperties[]) => options.sort(byName);

/** Filters, page and sort shared by every listing. */
const gridOptions = (prefix: string): INodeProperties[] => [
	{
		displayName: 'Filters (JSON)',
		name: `${prefix}Filters`,
		type: 'json',
		default: '{}',
		description:
			'Filters, at most 5 keys: key -> value, exactly as facets key and values value of an answer list them (e.g. marcas for the brand, price as a range such as 0_1000, rgpu, socket), e.g. {"marcas": "34"}. One value per key.',
		routing: {
			request: {
				body: {
					filters:
						'={{ (() => { const f = typeof $value === "string" ? JSON.parse($value || "{}") : $value; return f && Object.keys(f).length ? f : undefined; })() }}',
				},
			},
		},
	},
	{
		displayName: 'Page',
		name: `${prefix}Page`,
		type: 'number',
		default: 1,
		typeOptions: { minValue: 1, maxValue: 200 },
		description: 'Results page, 1-based, 36 products each',
		routing: { request: { body: { page: '={{ $value > 1 ? $value : undefined }}' } } },
	},
	{
		displayName: 'Sort',
		name: `${prefix}Sort`,
		type: 'options',
		default: 'relevance',
		options: [
			{ name: 'Name: A to Z', value: 'name_asc' },
			{ name: 'Name: Z to A', value: 'name_desc' },
			{ name: 'Price: High to Low', value: 'price_desc' },
			{ name: 'Price: Low to High', value: 'price_asc' },
			{ name: 'Relevance', value: 'relevance' },
		],
		routing: { request: { body: { sort: '={{ $value === "relevance" ? undefined : $value }}' } } },
	},
];

const listingOptions = (name: string, operation: string): INodeProperties => ({
	displayName: 'Additional Options',
	name,
	type: 'collection',
	placeholder: 'Add Option',
	default: {},
	displayOptions: show([operation]),
	options: sorted(gridOptions(name)),
});

const URL_KEY_BODY = {
	url_key: '={{ /^https?:/i.test(String($value).trim()) ? undefined : String($value).trim() }}',
	url: '={{ /^https?:/i.test(String($value).trim()) ? String($value).trim() : undefined }}',
};
const URL_KEY_HELP =
	"The product's url_key (url_key of a listing; the part after www.pichau.com.br/ in a product link) or a product link on www.pichau.com.br";
const SAMPLE_URL_KEY = 'placa-de-video-inno3d-geforce-rtx-5060-twin-x2-8gb-gddr7-128-bit-n50602-08d7-195071n-nac';

const productField = (name: string, operations: string[]): INodeProperties => ({
	displayName: 'URL Key or URL',
	name,
	type: 'string',
	required: true,
	default: '',
	placeholder: SAMPLE_URL_KEY,
	displayOptions: show(operations),
	routing: { request: { body: URL_KEY_BODY } },
	description: URL_KEY_HELP,
});

export const pichauOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['pichau'] } },
		options: [
			{
				name: 'Get Brand Products',
				value: 'brand',
				action: 'Get pichau brand products',
				description: "One brand's products on Pichau by brand slug",
				routing: request('/api/v1/pichau/brand', SLOW_MS),
			},
			{
				name: 'Get Categories',
				value: 'categories',
				action: 'Get the pichau category menu',
				description: 'The category menu of Pichau',
				routing: request('/api/v1/pichau/categories', SLOW_MS, true),
			},
			{
				name: 'Get Category Products',
				value: 'category',
				action: 'Get pichau category products',
				description: 'One category of Pichau by category path',
				routing: request('/api/v1/pichau/category', SLOW_MS),
			},
			{
				name: 'Get Coupons',
				value: 'coupons',
				action: 'Get pichau coupons',
				description: 'The coupons of Pichau',
				routing: request('/api/v1/pichau/coupons', SLOW_MS, true),
			},
			{
				name: 'Get Deals',
				value: 'deals',
				action: 'Get pichau deals',
				description: 'The deal listings of Pichau',
				routing: request('/api/v1/pichau/deals', SLOW_MS, true),
			},
			{
				name: 'Get Installments',
				value: 'installments',
				action: 'Get pichau installment plans',
				description: 'Every card installment plan of one Pichau product',
				routing: request('/api/v1/pichau/installments', SLOW_MS),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a pichau product',
				description: 'One product of Pichau by URL key or link',
				routing: request('/api/v1/pichau/product', SLOW_MS),
			},
			{
				name: 'Get Product Live',
				value: 'product_live',
				action: 'Get a pichau product page as loaded',
				description: 'One Pichau product read live from its page',
				routing: request('/api/v1/pichau/product-live', SLOW_MS),
			},
			{
				name: 'Get Reviews',
				value: 'reviews',
				action: 'Get pichau reviews',
				description: 'Customer reviews of one Pichau product by product ID',
				routing: request('/api/v1/pichau/reviews', FAST_MS),
			},
			{
				name: 'Get Search Suggestions',
				value: 'suggestions',
				action: 'Get pichau search suggestions',
				description: 'What the search box of Pichau suggests for what a shopper typed',
				routing: request('/api/v1/pichau/suggestions', SLOW_MS),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search pichau products',
				description: 'Search Pichau by keyword',
				routing: request('/api/v1/pichau/search', SLOW_MS),
			},
		],
		default: 'search',
	},
];

export const pichauFields: INodeProperties[] = [
	// -- Search Products --
	{
		displayName: 'Query',
		name: 'pichauQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'rtx 5060',
		displayOptions: show(['search']),
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
		description: 'Search keywords in Portuguese, as shoppers type them (1 to 120 characters)',
	},
	listingOptions('pichauSearchOptions', 'search'),

	// -- Get Category Products --
	{
		displayName: 'Category',
		name: 'pichauCategory',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'hardware/placa-de-video',
		displayOptions: show(['category']),
		routing: { request: { body: { category: '={{ String($value).trim() }}' } } },
		description:
			'A category path as the site writes it (path of Get Categories), e.g. hardware/placa-de-video, monitores, perifericos/teclado, cadeiras/gamer',
	},
	listingOptions('pichauCategoryOptions', 'category'),

	// -- Get Brand Products --
	{
		displayName: 'Brand',
		name: 'pichauBrand',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'corsair',
		displayOptions: show(['brand']),
		routing: { request: { body: { brand: '={{ String($value).trim() }}' } } },
		description: 'A brand slug (brand_slug of a listing, or the part after /marca/ in a brand link), e.g. corsair, asus, redragon',
	},
	listingOptions('pichauBrandOptions', 'brand'),

	// -- Get Deals --
	{
		displayName: 'Deal',
		name: 'pichauDeal',
		type: 'options',
		default: 'black_friday',
		displayOptions: show(['deals']),
		options: [
			{ name: 'Black Friday', value: 'black_friday' },
			{ name: 'Open Box', value: 'open_box' },
			{ name: 'Other Campaign', value: 'campaign' },
		],
		routing: {
			request: { body: { deal: '={{ $value === "black_friday" || $value === "campaign" ? undefined : $value }}' } },
		},
	},
	{
		displayName: 'Campaign',
		name: 'pichauDealsCampaign',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'blackfriday',
		displayOptions: show(['deals'], { pichauDeal: ['campaign'] }),
		routing: { request: { body: { campaign: '={{ String($value).trim() }}' } } },
		description: 'A campaign slug (offer campaign_path of a listing without promocao/)',
	},
	listingOptions('pichauDealsOptions', 'deals'),

	// -- Get Product, Get Product Live --
	productField('pichauProduct', ['product']),
	productField('pichauLiveProduct', ['product_live']),

	// -- Get Reviews --
	{
		displayName: 'Product ID',
		name: 'pichauReviewsProductId',
		type: 'string',
		required: true,
		default: '',
		placeholder: '31201',
		displayOptions: show(['reviews']),
		routing: { request: { body: { product_id: '={{ String($value).trim() }}' } } },
		description: 'The Pichau product ID (product_id of a listing or of Get Product)',
	},
	{
		displayName: 'Additional Options',
		name: 'pichauReviewsOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['reviews']),
		options: [
			{
				displayName: 'Page',
				name: 'pichauReviewsPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 500 },
				description: 'Page, 1-based, 10 reviews each (newest first)',
				routing: { request: { body: { page: '={{ $value > 1 ? $value : undefined }}' } } },
			},
			{
				displayName: 'Stars',
				name: 'pichauReviewsRating',
				type: 'number',
				default: 0,
				typeOptions: { minValue: 0, maxValue: 5 },
				description: 'Only reviews with this many stars, 1 to 5 (0 for every review)',
				routing: { request: { body: { rating: '={{ $value > 0 ? $value : undefined }}' } } },
			},
			{
				displayName: 'With Media Only',
				name: 'pichauReviewsWithMedia',
				type: 'boolean',
				default: false,
				description: 'Whether to return only reviews with photos or videos',
				routing: { request: { body: { with_media: '={{ $value ? true : undefined }}' } } },
			},
		],
	},

	// -- Get Installments --
	{
		displayName: 'Look Up By',
		name: 'pichauInstallmentsBy',
		type: 'options',
		default: 'product_id',
		options: [
			{ name: 'Product ID and Price', value: 'product_id' },
			{ name: 'URL Key or URL', value: 'url_key' },
		],
		displayOptions: show(['installments']),
	},
	{
		displayName: 'Product ID',
		name: 'pichauInstallmentsProductId',
		type: 'string',
		required: true,
		default: '',
		placeholder: '61004',
		displayOptions: show(['installments'], { pichauInstallmentsBy: ['product_id'] }),
		routing: { request: { body: { product_id: '={{ String($value).trim() }}' } } },
		description: 'The Pichau product ID (product_id of a listing)',
	},
	{
		displayName: 'Price',
		name: 'pichauInstallmentsPrice',
		type: 'number',
		required: true,
		default: 0,
		typeOptions: { minValue: 0, maxValue: 1000000, numberPrecision: 2 },
		displayOptions: show(['installments'], { pichauInstallmentsBy: ['product_id'] }),
		routing: { request: { body: { price: '={{ $value }}' } } },
		description: "The product's card price in BRL (price of a listing), e.g. 3717.64",
	},
	{
		displayName: 'URL Key or URL',
		name: 'pichauInstallmentsProduct',
		type: 'string',
		required: true,
		default: '',
		placeholder: SAMPLE_URL_KEY,
		displayOptions: show(['installments'], { pichauInstallmentsBy: ['url_key'] }),
		routing: { request: { body: URL_KEY_BODY } },
		description: `${URL_KEY_HELP}; the product page is read first for its ID and price`,
	},

	// -- Get Categories --
	{
		displayName: 'All Nodes',
		name: 'pichauCategoriesAll',
		type: 'boolean',
		default: false,
		displayOptions: show(['categories']),
		description:
			'Whether to return every node of the menu, including the campaign and partner pages the site keeps out of its menu',
		routing: { request: { body: { all: '={{ $value ? true : undefined }}' } } },
	},

	// -- Get Search Suggestions --
	{
		displayName: 'Query',
		name: 'pichauSuggestionsQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'rtx 5070',
		displayOptions: show(['suggestions']),
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
		description: 'What a shopper has typed into the search box (2 to 60 characters)',
	},
];
