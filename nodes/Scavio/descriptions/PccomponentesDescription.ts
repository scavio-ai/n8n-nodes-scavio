import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['pccomponentes'], operation, ...extra },
});

// PcComponentes (pccomponentes.com and its es pt fr it de be storefronts, EUR), 8 operations. Credits: 1 credit a call; credits_used is the truth. Every operation carries a 180s timeout.
// emptyBody: a base body {} so operations with only optional inputs still post JSON.
const request = (url: string, emptyBody = false) => ({
	request: { method: 'POST' as const, url, timeout: 180000, ...(emptyBody ? { body: {} } : {}) },
});

const BILL = 'Failed calls and refused inputs are not charged; a not-found is charged.';

export const pccomponentesOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['pccomponentes'] } },
		options: [
			{
				name: 'Get Brand Products',
				value: 'brand',
				action: 'Get pccomponentes brand products',
				description: `PcComponentes: One brand's products, optionally within a category. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/pccomponentes/brand'),
			},
			{
				name: 'Get Categories',
				value: 'categories',
				action: 'Get pccomponentes categories',
				description: `PcComponentes: The category menu. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/pccomponentes/categories', true),
			},
			{
				name: 'Get Category Products',
				value: 'category',
				action: 'Get pccomponentes category products',
				description: `PcComponentes: One category's products, 40 a page, sorted. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/pccomponentes/category'),
			},
			{
				name: 'Get Deals',
				value: 'deals',
				action: 'Get pccomponentes deals',
				description: `PcComponentes: The weekly top offers, 20 a page (Spain only). ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/pccomponentes/deals', true),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a pccomponentes product',
				description: `PcComponentes: One product: price, offers, Spain store stock, the 30 / 60 / 90-day lows as shown by PcComponentes. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/pccomponentes/product', true),
			},
			{
				name: 'Get Reviews',
				value: 'reviews',
				action: 'Get pccomponentes reviews',
				description: `PcComponentes: A product's customer reviews, up to 50 a page (no reviewer names). ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/pccomponentes/reviews'),
			},
			{
				name: 'Get Seller',
				value: 'seller',
				action: 'Get a pccomponentes seller',
				description: `PcComponentes: One marketplace store: legal entity, rating and listing. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/pccomponentes/seller'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search pccomponentes products',
				description: `PcComponentes: Search products, 40 a page, with sorts and filters. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/pccomponentes/search'),
			},
		],
		default: 'search',
	},
];

export const pccomponentesFields: INodeProperties[] = [
	{
		displayName: 'Country',
		name: 'pccomponentesCountry',
		type: 'options',
		default: 'es',
		options: [
			{ name: 'Belgium', value: 'be' },
			{ name: 'France', value: 'fr' },
			{ name: 'Germany', value: 'de' },
			{ name: 'Italy', value: 'it' },
			{ name: 'Portugal', value: 'pt' },
			{ name: 'Spain', value: 'es' },
		],
		displayOptions: show([
			'search',
			'product',
			'reviews',
			'categories',
			'category',
			'brand',
			'deals',
			'seller',
		]),
		description:
			'Storefront: es (pccomponentes.com, the default), pt (.pt), fr (.fr), it (.it), de (.de) or be (.be). Prices, sellers, delivery text and product links differ per storefront.',
		routing: { request: { body: { country: '={{ $value === "es" ? undefined : $value }}' } } },
	},

	// -- Search Products --
	{
		displayName: 'Query',
		name: 'pccomponentesSearchQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'ssd 1tb',
		displayOptions: show(['search']),
		description: 'Search keywords, as a shopper types them (a product ID also works)',
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'pccomponentesSearchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['search']),
		options: [
			{
				displayName: 'Brand IDs',
				name: 'pccomponentesSearchBrands',
				type: 'string',
				default: '',
				placeholder: '486',
				description:
					'Brand IDs as facets.brands[].ID lists them (e.g. 486 for Crucial). Comma-separated.',
				routing: {
					request: {
						body: {
							brands: '={{ String($value).split(",").map((v) => v.trim()).filter((v) => v) }}',
						},
					},
				},
			},
			{
				displayName: 'Condition',
				name: 'pccomponentesSearchCondition',
				type: 'options',
				default: 'new',
				options: [
					{ name: 'New', value: 'new' },
					{ name: 'Refurbished', value: 'refurbished' },
				],
				description: 'New: new products; refurbished: refurbished units',
				routing: { request: { body: { condition: '={{ $value }}' } } },
			},
			{
				displayName: 'Language',
				name: 'pccomponentesSearchLanguage',
				type: 'options',
				default: 'es',
				options: [
					{ name: 'DE', value: 'de' },
					{ name: 'ES', value: 'es' },
					{ name: 'FR', value: 'fr' },
					{ name: 'IT', value: 'it' },
					{ name: 'NL', value: 'nl' },
					{ name: 'PT', value: 'pt' },
				],
				description:
					'For country be: nl (the default) or fr (the French Belgian storefront). Other countries have one language each.',
				routing: { request: { body: { language: '={{ $value }}' } } },
			},
			{
				displayName: 'Maximum Price',
				name: 'pccomponentesSearchPriceMax',
				type: 'number',
				default: 0,
				typeOptions: { minValue: 0, maxValue: 1000000, numberPrecision: 2 },
				description: 'Highest price in EUR',
				routing: { request: { body: { price_max: '={{ $value }}' } } },
			},
			{
				displayName: 'Minimum Price',
				name: 'pccomponentesSearchPriceMin',
				type: 'number',
				default: 0,
				typeOptions: { minValue: 0, maxValue: 1000000, numberPrecision: 2 },
				description: 'Lowest price in EUR',
				routing: { request: { body: { price_min: '={{ $value }}' } } },
			},
			{
				displayName: 'Page',
				name: 'pccomponentesSearchPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 500 },
				description: 'Page, 1-based (total_pages in the answer)',
				routing: { request: { body: { page: '={{ $value }}' } } },
			},
			{
				displayName: 'Seller Type',
				name: 'pccomponentesSearchSellerType',
				type: 'options',
				default: 'pccomponentes',
				options: [
					{ name: 'Marketplace', value: 'marketplace' },
					{ name: 'PcComponentes', value: 'pccomponentes' },
				],
				description: 'Products sold by PcComponentes, or by marketplace sellers',
				routing: { request: { body: { seller_type: '={{ $value }}' } } },
			},
			{
				displayName: 'Sort',
				name: 'pccomponentesSearchSort',
				type: 'options',
				default: 'relevance',
				options: [
					{ name: 'Best Selling', value: 'best_selling' },
					{ name: 'Discount', value: 'discount' },
					{ name: 'Newest', value: 'newest' },
					{ name: 'Price: High to Low', value: 'price_desc' },
					{ name: 'Price: Low to High', value: 'price_asc' },
					{ name: 'Relevance', value: 'relevance' },
					{ name: 'Top Rated', value: 'top_rated' },
				],
				description:
					'Relevance (default), price_asc, price_desc, best_selling, discount (largest discount as shown), top_rated or newest',
				routing: { request: { body: { sort: '={{ $value }}' } } },
			},
		],
	},

	// -- Get Product --
	{
		displayName: 'Product ID',
		name: 'pccomponentesProductProductId',
		type: 'string',
		default: '',
		placeholder: '307638',
		displayOptions: show(['product']),
		description: 'The PcComponentes product ID (items[].product_id). The same on every storefront.',
		routing: { request: { body: { product_id: '={{ String($value).trim() || undefined }}' } } },
	},
	{
		displayName: 'Link',
		name: 'pccomponentesProductUrl',
		type: 'string',
		default: '',
		displayOptions: show(['product']),
		description:
			'A product link on any PcComponentes storefront (items[].URL). With a different country, the same product on that storefront is returned.',
		routing: { request: { body: { url: '={{ String($value).trim() || undefined }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'pccomponentesProductOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['product']),
		options: [
			{
				displayName: 'Language',
				name: 'pccomponentesProductLanguage',
				type: 'options',
				default: 'es',
				options: [
					{ name: 'DE', value: 'de' },
					{ name: 'ES', value: 'es' },
					{ name: 'FR', value: 'fr' },
					{ name: 'IT', value: 'it' },
					{ name: 'NL', value: 'nl' },
					{ name: 'PT', value: 'pt' },
				],
				description:
					'For country be: nl (the default) or fr (the French Belgian storefront). Other countries have one language each.',
				routing: { request: { body: { language: '={{ $value }}' } } },
			},
			{
				displayName: 'Refurbished',
				name: 'pccomponentesProductRefurbished',
				type: 'string',
				default: '',
				placeholder: 'functional',
				description:
					"A refurbished unit's grade as a card's link carries it (?refurbished=&lt;grade&gt;). With product_id, the refurbished card is chosen.",
				routing: {
					request: { body: { refurbished: '={{ String($value).trim() || undefined }}' } },
				},
			},
			{
				displayName: 'Slug',
				name: 'pccomponentesProductSlug',
				type: 'string',
				default: '',
				placeholder: 'disco-duro-crucial-bx500-1tb-disco-ssd-sata3-540mb-s',
				description:
					'The product slug on the requested storefront (items[].slug). Slugs differ per storefront.',
				routing: { request: { body: { slug: '={{ String($value).trim() || undefined }}' } } },
			},
		],
	},

	// -- Get Reviews --
	{
		displayName: 'Product ID',
		name: 'pccomponentesReviewsProductId',
		type: 'string',
		required: true,
		default: '',
		placeholder: '307638',
		displayOptions: show(['reviews']),
		description: 'The PcComponentes product ID (items[].product_id)',
		routing: { request: { body: { product_id: '={{ String($value).trim() }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'pccomponentesReviewsOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['reviews']),
		options: [
			{
				displayName: 'Language',
				name: 'pccomponentesReviewsLanguage',
				type: 'options',
				default: 'es',
				options: [
					{ name: 'DE', value: 'de' },
					{ name: 'ES', value: 'es' },
					{ name: 'FR', value: 'fr' },
					{ name: 'IT', value: 'it' },
					{ name: 'NL', value: 'nl' },
					{ name: 'PT', value: 'pt' },
				],
				description:
					'For country be: nl (the default) or fr (the French Belgian storefront). Other countries have one language each.',
				routing: { request: { body: { language: '={{ $value }}' } } },
			},
			{
				displayName: 'Order',
				name: 'pccomponentesReviewsOrder',
				type: 'options',
				default: 'relevance',
				options: [{ name: 'Relevance', value: 'relevance' }],
				description: "Relevance: the site's own order (the order offered)",
				routing: { request: { body: { order: '={{ $value }}' } } },
			},
			{
				displayName: 'Page',
				name: 'pccomponentesReviewsPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 1000 },
				description: 'Page, 1-based',
				routing: { request: { body: { page: '={{ $value }}' } } },
			},
			{
				displayName: 'Page Size',
				name: 'pccomponentesReviewsPageSize',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 50 },
				description: 'Reviews per page, at most 50 (default 20)',
				routing: { request: { body: { page_size: '={{ $value }}' } } },
			},
		],
	},

	// -- Get Categories --
	{
		displayName: 'Additional Options',
		name: 'pccomponentesCategoriesOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['categories']),
		options: [
			{
				displayName: 'Language',
				name: 'pccomponentesCategoriesLanguage',
				type: 'options',
				default: 'es',
				options: [
					{ name: 'DE', value: 'de' },
					{ name: 'ES', value: 'es' },
					{ name: 'FR', value: 'fr' },
					{ name: 'IT', value: 'it' },
					{ name: 'NL', value: 'nl' },
					{ name: 'PT', value: 'pt' },
				],
				description:
					'For country be: nl (the default) or fr (the French Belgian storefront). Other countries have one language each.',
				routing: { request: { body: { language: '={{ $value }}' } } },
			},
		],
	},

	// -- Get Category Products --
	{
		displayName: 'Category',
		name: 'pccomponentesCategoryCategory',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'tarjetas-graficas/nvidia',
		displayOptions: show(['category']),
		description:
			'A category path as the categories endpoint lists it (categories[].path, e.g. tarjetas-graficas or tarjetas-graficas/nvidia on es; paths differ per storefront) or a category link',
		routing: { request: { body: { category: '={{ String($value).trim() }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'pccomponentesCategoryOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['category']),
		options: [
			{
				displayName: 'Language',
				name: 'pccomponentesCategoryLanguage',
				type: 'options',
				default: 'es',
				options: [
					{ name: 'DE', value: 'de' },
					{ name: 'ES', value: 'es' },
					{ name: 'FR', value: 'fr' },
					{ name: 'IT', value: 'it' },
					{ name: 'NL', value: 'nl' },
					{ name: 'PT', value: 'pt' },
				],
				description:
					'For country be: nl (the default) or fr (the French Belgian storefront). Other countries have one language each.',
				routing: { request: { body: { language: '={{ $value }}' } } },
			},
			{
				displayName: 'Page',
				name: 'pccomponentesCategoryPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 500 },
				description: 'Page, 1-based (total_pages in the answer)',
				routing: { request: { body: { page: '={{ $value }}' } } },
			},
			{
				displayName: 'Sort',
				name: 'pccomponentesCategorySort',
				type: 'options',
				default: 'relevance',
				options: [
					{ name: 'Best Selling', value: 'best_selling' },
					{ name: 'Discount', value: 'discount' },
					{ name: 'Newest', value: 'newest' },
					{ name: 'Price: High to Low', value: 'price_desc' },
					{ name: 'Price: Low to High', value: 'price_asc' },
					{ name: 'Relevance', value: 'relevance' },
					{ name: 'Top Rated', value: 'top_rated' },
				],
				description:
					'Relevance (default), price_asc, price_desc, best_selling, discount (largest discount as shown), top_rated or newest',
				routing: { request: { body: { sort: '={{ $value }}' } } },
			},
		],
	},

	// -- Get Brand Products --
	{
		displayName: 'Brand',
		name: 'pccomponentesBrandBrand',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'msi',
		displayOptions: show(['brand']),
		description: 'A brand slug (facets.brands[].slug, e.g. crucial, msi, logitech) or a brand link',
		routing: { request: { body: { brand: '={{ String($value).trim() }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'pccomponentesBrandOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['brand']),
		options: [
			{
				displayName: 'Category',
				name: 'pccomponentesBrandCategory',
				type: 'string',
				default: '',
				placeholder: 'placas-base',
				description: 'Optional: one category slug of the brand (e.g. placas-base on es)',
				routing: { request: { body: { category: '={{ String($value).trim() || undefined }}' } } },
			},
			{
				displayName: 'Language',
				name: 'pccomponentesBrandLanguage',
				type: 'options',
				default: 'es',
				options: [
					{ name: 'DE', value: 'de' },
					{ name: 'ES', value: 'es' },
					{ name: 'FR', value: 'fr' },
					{ name: 'IT', value: 'it' },
					{ name: 'NL', value: 'nl' },
					{ name: 'PT', value: 'pt' },
				],
				description:
					'For country be: nl (the default) or fr (the French Belgian storefront). Other countries have one language each.',
				routing: { request: { body: { language: '={{ $value }}' } } },
			},
			{
				displayName: 'Page',
				name: 'pccomponentesBrandPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 500 },
				description: 'Page, 1-based (total_pages in the answer)',
				routing: { request: { body: { page: '={{ $value }}' } } },
			},
			{
				displayName: 'Sort',
				name: 'pccomponentesBrandSort',
				type: 'options',
				default: 'relevance',
				options: [
					{ name: 'Best Selling', value: 'best_selling' },
					{ name: 'Discount', value: 'discount' },
					{ name: 'Newest', value: 'newest' },
					{ name: 'Price: High to Low', value: 'price_desc' },
					{ name: 'Price: Low to High', value: 'price_asc' },
					{ name: 'Relevance', value: 'relevance' },
					{ name: 'Top Rated', value: 'top_rated' },
				],
				description:
					'Relevance (default), price_asc, price_desc, best_selling, discount (largest discount as shown), top_rated or newest',
				routing: { request: { body: { sort: '={{ $value }}' } } },
			},
		],
	},

	// -- Get Deals --
	{
		displayName: 'Additional Options',
		name: 'pccomponentesDealsOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['deals']),
		options: [
			{
				displayName: 'Language',
				name: 'pccomponentesDealsLanguage',
				type: 'options',
				default: 'es',
				options: [
					{ name: 'DE', value: 'de' },
					{ name: 'ES', value: 'es' },
					{ name: 'FR', value: 'fr' },
					{ name: 'IT', value: 'it' },
					{ name: 'NL', value: 'nl' },
					{ name: 'PT', value: 'pt' },
				],
				description:
					'For country be: nl (the default) or fr (the French Belgian storefront). Other countries have one language each.',
				routing: { request: { body: { language: '={{ $value }}' } } },
			},
			{
				displayName: 'Page',
				name: 'pccomponentesDealsPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 500 },
				description: 'Page, 1-based (total_pages in the answer)',
				routing: { request: { body: { page: '={{ $value }}' } } },
			},
			{
				displayName: 'Sort',
				name: 'pccomponentesDealsSort',
				type: 'options',
				default: 'relevance',
				options: [
					{ name: 'Best Selling', value: 'best_selling' },
					{ name: 'Discount', value: 'discount' },
					{ name: 'Newest', value: 'newest' },
					{ name: 'Price: High to Low', value: 'price_desc' },
					{ name: 'Price: Low to High', value: 'price_asc' },
					{ name: 'Relevance', value: 'relevance' },
					{ name: 'Top Rated', value: 'top_rated' },
				],
				description:
					'Relevance (default), price_asc, price_desc, best_selling, discount (largest discount as shown), top_rated or newest',
				routing: { request: { body: { sort: '={{ $value }}' } } },
			},
		],
	},

	// -- Get Seller --
	{
		displayName: 'Seller',
		name: 'pccomponentesSellerSeller',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'ocasionia-store',
		displayOptions: show(['seller']),
		description:
			'A marketplace store slug (offers[].seller_slug of the product endpoint, e.g. ocasionia-store) or a store link',
		routing: { request: { body: { seller: '={{ String($value).trim() }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'pccomponentesSellerOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['seller']),
		options: [
			{
				displayName: 'Language',
				name: 'pccomponentesSellerLanguage',
				type: 'options',
				default: 'es',
				options: [
					{ name: 'DE', value: 'de' },
					{ name: 'ES', value: 'es' },
					{ name: 'FR', value: 'fr' },
					{ name: 'IT', value: 'it' },
					{ name: 'NL', value: 'nl' },
					{ name: 'PT', value: 'pt' },
				],
				description:
					'For country be: nl (the default) or fr (the French Belgian storefront). Other countries have one language each.',
				routing: { request: { body: { language: '={{ $value }}' } } },
			},
			{
				displayName: 'Page',
				name: 'pccomponentesSellerPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 500 },
				description: "Page of the store's products, 20 each",
				routing: { request: { body: { page: '={{ $value }}' } } },
			},
		],
	},
];
