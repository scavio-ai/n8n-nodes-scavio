import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['otto'], operation, ...extra },
});

// OTTO (otto.de, Germany's large online store and marketplace; Germany only, EUR), 9 operations. Credits: 1 credit a call; get_otto_product 2; credits_used is the truth. Every operation carries a 180s timeout.
// emptyBody: a base body {} so operations with only optional inputs still post JSON.
const request = (url: string, emptyBody = false) => ({
	request: { method: 'POST' as const, url, timeout: 180000, ...(emptyBody ? { body: {} } : {}) },
});

const BILL = 'Failed calls and refused inputs are not charged; a not-found is charged.';

export const ottoOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['otto'] } },
		options: [
			{
				name: 'Get Categories',
				value: 'categories',
				action: 'Get otto categories',
				description: `OTTO: The category menu, one level at a time. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/otto/categories', true),
			},
			{
				name: 'Get Category Products',
				value: 'category',
				action: 'Get otto category products',
				description: `OTTO: One category's products by rule or path, with the same filters as search. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/otto/category', true),
			},
			{
				name: 'Get Deals',
				value: 'deals',
				action: 'Get otto deals',
				description: `OTTO: Products in an OTTO campaign or marked as reduced. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/otto/deals', true),
			},
			{
				name: 'Get Filters',
				value: 'filters',
				action: 'Get otto filters',
				description: `OTTO: The filter panel of a search or category listing, with counts per value. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/otto/filters', true),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a otto product',
				description: `OTTO: One product: price and UVP as shown by OTTO, variations, specs, delivery, seller. ${BILL} Costs 2 credits.`,
				routing: request('/api/v1/otto/product', true),
			},
			{
				name: 'Get Reviews',
				value: 'reviews',
				action: 'Get otto reviews',
				description: `OTTO: A product's customer reviews, 30 a page, with sort and a star filter (no reviewer names). ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/otto/reviews', true),
			},
			{
				name: 'Get Search Suggestions',
				value: 'suggestions',
				action: 'Get otto search suggestions',
				description: `OTTO: The search box suggestions for typed text. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/otto/suggestions'),
			},
			{
				name: 'Get Seller',
				value: 'seller',
				action: 'Get a otto seller',
				description:
					'OTTO: One marketplace seller by seller ID or a variation it sells: legal name, country, VAT ID, registry. , Costs 1 credit.',
				routing: request('/api/v1/otto/seller', true),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search otto products',
				description: `OTTO: Search products with OTTO's sorts, brand, category, seller, campaign, reduced and price filters. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/otto/search'),
			},
		],
		default: 'search',
	},
];

export const ottoFields: INodeProperties[] = [
	// -- Search Products --
	{
		displayName: 'Query',
		name: 'ottoSearchQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'kaffeevollautomat',
		displayOptions: show(['search']),
		description: 'Search keywords (German works best)',
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'ottoSearchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['search']),
		options: [
			{
				displayName: 'Brand',
				name: 'ottoSearchBrand',
				type: 'string',
				default: '',
				placeholder: 'samsung',
				description:
					'Brand value(s) as the filters endpoint lists them (facet marke, e.g. samsung, de-longhi). One value, or several comma-separated.',
				routing: {
					request: {
						body: {
							brand:
								'={{ String($value).includes(",") ? String($value).split(",").map((v) => v.trim()).filter((v) => v) : String($value).trim() || undefined }}',
						},
					},
				},
			},
			{
				displayName: 'Category',
				name: 'ottoSearchCategory',
				type: 'string',
				default: '',
				placeholder: 'kaffeemaschinen>kaffeevollautomaten',
				description:
					'Category path value(s) as the filters endpoint lists them (facet kategorien, e.g. fernseher or kaffeemaschinen&gt;kaffeevollautomaten). One value, or several comma-separated.',
				routing: {
					request: {
						body: {
							category:
								'={{ String($value).includes(",") ? String($value).split(",").map((v) => v.trim()).filter((v) => v) : String($value).trim() || undefined }}',
						},
					},
				},
			},
			{
				displayName: 'Deal',
				name: 'ottoSearchDeal',
				type: 'string',
				default: '',
				placeholder: 'deal-der-woche',
				description:
					'OTTO campaign value(s) (e.g. deal-des-tages, deal-der-woche, deal-des-monats, angebote-der-woche, top-deal, topmarken-reduziert, unser-tipp, cashback, black-friday, super-brand-weeks). One value, or several comma-separated.',
				routing: {
					request: {
						body: {
							deal: '={{ String($value).includes(",") ? String($value).split(",").map((v) => v.trim()).filter((v) => v) : String($value).trim() || undefined }}',
						},
					},
				},
			},
			{
				displayName: 'Filters',
				name: 'ottoSearchFilters',
				type: 'json',
				default: '{}',
				description:
					'Any other facet: facets[].name of the filters endpoint to value(s) (facets[].values[].value), at most 10 facets, e.g. {"bildschirmgroesse": "55-59-zoll"}. Example: {"farbe": ["schwarz"]}.',
				routing: {
					request: {
						body: { filters: '={{ typeof $value === "string" ? JSON.parse($value) : $value }}' },
					},
				},
			},
			{
				displayName: 'Maximum Price',
				name: 'ottoSearchPriceMax',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 1000000, numberPrecision: 2 },
				description: 'Highest price in whole euros',
				routing: { request: { body: { price_max: '={{ $value }}' } } },
			},
			{
				displayName: 'Minimum Price',
				name: 'ottoSearchPriceMin',
				type: 'number',
				default: 0,
				typeOptions: { minValue: 0, maxValue: 1000000, numberPrecision: 2 },
				description: 'Lowest price in whole euros',
				routing: { request: { body: { price_min: '={{ $value }}' } } },
			},
			{
				displayName: 'Offset',
				name: 'ottoSearchOffset',
				type: 'number',
				default: 0,
				typeOptions: { minValue: 0, maxValue: 24000 },
				description:
					'Instead of page: the organic position to start at (0-based). The rows from that position carry full detail (about 14 organic rows plus the sponsored rows OTTO places among them); next_offset in the answer continues from there.',
				routing: { request: { body: { offset: '={{ $value }}' } } },
			},
			{
				displayName: 'Page',
				name: 'ottoSearchPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 200 },
				description: 'Page (1-200), 120 rows per page as OTTO pages them (last_page in the answer)',
				routing: { request: { body: { page: '={{ $value }}' } } },
			},
			{
				displayName: 'Reduced Only',
				name: 'ottoSearchReduced',
				type: 'boolean',
				default: false,
				description: 'Whether to send reduced = true. Products OTTO marks as reduced.',
				routing: { request: { body: { reduced: '={{ $value }}' } } },
			},
			{
				displayName: 'Seller',
				name: 'ottoSearchSeller',
				type: 'string',
				default: '',
				placeholder: 'vidaxl-de',
				description:
					'Seller value(s) as the filters endpoint lists them (facet verkaeufer, e.g. otto, vidaxl-de). One value, or several comma-separated.',
				routing: {
					request: {
						body: {
							seller:
								'={{ String($value).includes(",") ? String($value).split(",").map((v) => v.trim()).filter((v) => v) : String($value).trim() || undefined }}',
						},
					},
				},
			},
			{
				displayName: 'Sort',
				name: 'ottoSearchSort',
				type: 'options',
				default: 'topseller',
				options: [
					{ name: 'Biggest Reduction', value: 'hoechste-reduzierung' },
					{ name: 'Newest', value: 'neuheiten' },
					{ name: 'Price: High to Low', value: 'preis-absteigend' },
					{ name: 'Price: Low to High', value: 'preis-aufsteigend' },
					{ name: 'Rating', value: 'bewertung' },
					{ name: 'Top Sellers', value: 'topseller' },
				],
				description:
					"OTTO's own sort: topseller (default), preis-aufsteigend (price low to high), preis-absteigend (price high to low), hoechste-reduzierung (largest reduction as shown), neuheiten (newest), bewertung (rating)",
				routing: { request: { body: { sort: '={{ $value }}' } } },
			},
		],
	},

	// -- Get Filters --
	{
		displayName: 'Additional Options',
		name: 'ottoFiltersOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['filters']),
		options: [
			{
				displayName: 'Brand',
				name: 'ottoFiltersBrand',
				type: 'string',
				default: '',
				placeholder: 'samsung',
				description:
					'Brand value(s) as the filters endpoint lists them (facet marke, e.g. samsung, de-longhi). One value, or several comma-separated.',
				routing: {
					request: {
						body: {
							brand:
								'={{ String($value).includes(",") ? String($value).split(",").map((v) => v.trim()).filter((v) => v) : String($value).trim() || undefined }}',
						},
					},
				},
			},
			{
				displayName: 'Category',
				name: 'ottoFiltersCategory',
				type: 'string',
				default: '',
				placeholder: 'kaffeemaschinen>kaffeevollautomaten',
				description:
					'Category path value(s) as the filters endpoint lists them (facet kategorien, e.g. fernseher or kaffeemaschinen&gt;kaffeevollautomaten). One value, or several comma-separated.',
				routing: {
					request: {
						body: {
							category:
								'={{ String($value).includes(",") ? String($value).split(",").map((v) => v.trim()).filter((v) => v) : String($value).trim() || undefined }}',
						},
					},
				},
			},
			{
				displayName: 'Deal',
				name: 'ottoFiltersDeal',
				type: 'string',
				default: '',
				placeholder: 'deal-der-woche',
				description:
					'OTTO campaign value(s) (e.g. deal-des-tages, deal-der-woche, deal-des-monats, angebote-der-woche, top-deal, topmarken-reduziert, unser-tipp, cashback, black-friday, super-brand-weeks). One value, or several comma-separated.',
				routing: {
					request: {
						body: {
							deal: '={{ String($value).includes(",") ? String($value).split(",").map((v) => v.trim()).filter((v) => v) : String($value).trim() || undefined }}',
						},
					},
				},
			},
			{
				displayName: 'Filters',
				name: 'ottoFiltersFilters',
				type: 'json',
				default: '{}',
				description:
					'Any other facet: facets[].name of the filters endpoint to value(s) (facets[].values[].value), at most 10 facets, e.g. {"bildschirmgroesse": "55-59-zoll"}. Example: {"farbe": ["schwarz"]}.',
				routing: {
					request: {
						body: { filters: '={{ typeof $value === "string" ? JSON.parse($value) : $value }}' },
					},
				},
			},
			{
				displayName: 'Maximum Price',
				name: 'ottoFiltersPriceMax',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 1000000, numberPrecision: 2 },
				description: 'Highest price in whole euros',
				routing: { request: { body: { price_max: '={{ $value }}' } } },
			},
			{
				displayName: 'Minimum Price',
				name: 'ottoFiltersPriceMin',
				type: 'number',
				default: 0,
				typeOptions: { minValue: 0, maxValue: 1000000, numberPrecision: 2 },
				description: 'Lowest price in whole euros',
				routing: { request: { body: { price_min: '={{ $value }}' } } },
			},
			{
				displayName: 'Query',
				name: 'ottoFiltersQuery',
				type: 'string',
				default: '',
				placeholder: 'fernseher',
				description: 'Search keywords. One of query, rule, category, deal or reduced is required.',
				routing: { request: { body: { query: '={{ String($value).trim() || undefined }}' } } },
			},
			{
				displayName: 'Reduced Only',
				name: 'ottoFiltersReduced',
				type: 'boolean',
				default: false,
				description: 'Whether to send reduced = true. Products OTTO marks as reduced.',
				routing: { request: { body: { reduced: '={{ $value }}' } } },
			},
			{
				displayName: 'Rule',
				name: 'ottoFiltersRule',
				type: 'string',
				default: '',
				description: 'A rule from categories[].rule (a category listing)',
				routing: { request: { body: { rule: '={{ String($value).trim() || undefined }}' } } },
			},
			{
				displayName: 'Seller',
				name: 'ottoFiltersSeller',
				type: 'string',
				default: '',
				placeholder: 'vidaxl-de',
				description:
					'Seller value(s) as the filters endpoint lists them (facet verkaeufer, e.g. otto, vidaxl-de). One value, or several comma-separated.',
				routing: {
					request: {
						body: {
							seller:
								'={{ String($value).includes(",") ? String($value).split(",").map((v) => v.trim()).filter((v) => v) : String($value).trim() || undefined }}',
						},
					},
				},
			},
			{
				displayName: 'Sort',
				name: 'ottoFiltersSort',
				type: 'options',
				default: 'topseller',
				options: [
					{ name: 'Biggest Reduction', value: 'hoechste-reduzierung' },
					{ name: 'Newest', value: 'neuheiten' },
					{ name: 'Price: High to Low', value: 'preis-absteigend' },
					{ name: 'Price: Low to High', value: 'preis-aufsteigend' },
					{ name: 'Rating', value: 'bewertung' },
					{ name: 'Top Sellers', value: 'topseller' },
				],
				description:
					"OTTO's own sort: topseller (default), preis-aufsteigend (price low to high), preis-absteigend (price high to low), hoechste-reduzierung (largest reduction as shown), neuheiten (newest), bewertung (rating)",
				routing: { request: { body: { sort: '={{ $value }}' } } },
			},
		],
	},

	// -- Get Category Products --
	{
		displayName: 'Rule',
		name: 'ottoCategoryRule',
		type: 'string',
		default: '',
		placeholder:
			'(und.(ist.sortiment.unterhaltungselektronik).(sind.kategorien.fernseher).(~.(v.1)))',
		displayOptions: show(['category']),
		description:
			"A category's rule (categories[].rule of the categories endpoint). rule or category is required.",
		routing: { request: { body: { rule: '={{ String($value).trim() || undefined }}' } } },
	},
	{
		displayName: 'Category',
		name: 'ottoCategoryCategory',
		type: 'string',
		default: '',
		placeholder: 'kaffeemaschinen>kaffeevollautomaten',
		displayOptions: show(['category']),
		description:
			'Category path value(s) as the filters endpoint lists them (facet kategorien, e.g. fernseher or kaffeemaschinen&gt;kaffeevollautomaten). One value, or several comma-separated.',
		routing: {
			request: {
				body: {
					category:
						'={{ String($value).includes(",") ? String($value).split(",").map((v) => v.trim()).filter((v) => v) : String($value).trim() || undefined }}',
				},
			},
		},
	},
	{
		displayName: 'Additional Options',
		name: 'ottoCategoryOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['category']),
		options: [
			{
				displayName: 'Brand',
				name: 'ottoCategoryBrand',
				type: 'string',
				default: '',
				placeholder: 'samsung',
				description:
					'Brand value(s) as the filters endpoint lists them (facet marke, e.g. samsung, de-longhi). One value, or several comma-separated.',
				routing: {
					request: {
						body: {
							brand:
								'={{ String($value).includes(",") ? String($value).split(",").map((v) => v.trim()).filter((v) => v) : String($value).trim() || undefined }}',
						},
					},
				},
			},
			{
				displayName: 'Deal',
				name: 'ottoCategoryDeal',
				type: 'string',
				default: '',
				placeholder: 'deal-der-woche',
				description:
					'OTTO campaign value(s) (e.g. deal-des-tages, deal-der-woche, deal-des-monats, angebote-der-woche, top-deal, topmarken-reduziert, unser-tipp, cashback, black-friday, super-brand-weeks). One value, or several comma-separated.',
				routing: {
					request: {
						body: {
							deal: '={{ String($value).includes(",") ? String($value).split(",").map((v) => v.trim()).filter((v) => v) : String($value).trim() || undefined }}',
						},
					},
				},
			},
			{
				displayName: 'Filters',
				name: 'ottoCategoryFilters',
				type: 'json',
				default: '{}',
				description:
					'Any other facet: facets[].name of the filters endpoint to value(s) (facets[].values[].value), at most 10 facets, e.g. {"bildschirmgroesse": "55-59-zoll"}. Example: {"farbe": ["schwarz"]}.',
				routing: {
					request: {
						body: { filters: '={{ typeof $value === "string" ? JSON.parse($value) : $value }}' },
					},
				},
			},
			{
				displayName: 'Maximum Price',
				name: 'ottoCategoryPriceMax',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 1000000, numberPrecision: 2 },
				description: 'Highest price in whole euros',
				routing: { request: { body: { price_max: '={{ $value }}' } } },
			},
			{
				displayName: 'Minimum Price',
				name: 'ottoCategoryPriceMin',
				type: 'number',
				default: 0,
				typeOptions: { minValue: 0, maxValue: 1000000, numberPrecision: 2 },
				description: 'Lowest price in whole euros',
				routing: { request: { body: { price_min: '={{ $value }}' } } },
			},
			{
				displayName: 'Offset',
				name: 'ottoCategoryOffset',
				type: 'number',
				default: 0,
				typeOptions: { minValue: 0, maxValue: 24000 },
				description:
					'Instead of page: the organic position to start at (0-based). The rows from that position carry full detail (about 14 organic rows plus the sponsored rows OTTO places among them); next_offset in the answer continues from there.',
				routing: { request: { body: { offset: '={{ $value }}' } } },
			},
			{
				displayName: 'Page',
				name: 'ottoCategoryPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 200 },
				description: 'Page (1-200), 120 rows per page as OTTO pages them (last_page in the answer)',
				routing: { request: { body: { page: '={{ $value }}' } } },
			},
			{
				displayName: 'Query',
				name: 'ottoCategoryQuery',
				type: 'string',
				default: '',
				description: 'Keywords within the category',
				routing: { request: { body: { query: '={{ String($value).trim() || undefined }}' } } },
			},
			{
				displayName: 'Reduced Only',
				name: 'ottoCategoryReduced',
				type: 'boolean',
				default: false,
				description: 'Whether to send reduced = true. Products OTTO marks as reduced.',
				routing: { request: { body: { reduced: '={{ $value }}' } } },
			},
			{
				displayName: 'Seller',
				name: 'ottoCategorySeller',
				type: 'string',
				default: '',
				placeholder: 'vidaxl-de',
				description:
					'Seller value(s) as the filters endpoint lists them (facet verkaeufer, e.g. otto, vidaxl-de). One value, or several comma-separated.',
				routing: {
					request: {
						body: {
							seller:
								'={{ String($value).includes(",") ? String($value).split(",").map((v) => v.trim()).filter((v) => v) : String($value).trim() || undefined }}',
						},
					},
				},
			},
			{
				displayName: 'Sort',
				name: 'ottoCategorySort',
				type: 'options',
				default: 'topseller',
				options: [
					{ name: 'Biggest Reduction', value: 'hoechste-reduzierung' },
					{ name: 'Newest', value: 'neuheiten' },
					{ name: 'Price: High to Low', value: 'preis-absteigend' },
					{ name: 'Price: Low to High', value: 'preis-aufsteigend' },
					{ name: 'Rating', value: 'bewertung' },
					{ name: 'Top Sellers', value: 'topseller' },
				],
				description:
					"OTTO's own sort: topseller (default), preis-aufsteigend (price low to high), preis-absteigend (price high to low), hoechste-reduzierung (largest reduction as shown), neuheiten (newest), bewertung (rating)",
				routing: { request: { body: { sort: '={{ $value }}' } } },
			},
		],
	},

	// -- Get Categories --
	{
		displayName: 'Additional Options',
		name: 'ottoCategoriesOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['categories']),
		options: [
			{
				displayName: 'Menu Path',
				name: 'ottoCategoriesMenuPath',
				type: 'string',
				default: '',
				description:
					'Categories[].menu_path of an earlier answer: opens that entry one level down. Without it: the top-level menu.',
				routing: { request: { body: { menu_path: '={{ String($value).trim() || undefined }}' } } },
			},
		],
	},

	// -- Get Deals --
	{
		displayName: 'Deal',
		name: 'ottoDealsDeal',
		type: 'string',
		default: '',
		placeholder: 'deal-der-woche',
		displayOptions: show(['deals']),
		description:
			'OTTO campaign value(s): deal-des-tages, deal-der-woche, deal-des-monats, angebote-der-woche, top-deal, topmarken-reduziert, unser-tipp, cashback, black-friday, super-brand-weeks. deal or reduced is required. One value, or several comma-separated.',
		routing: {
			request: {
				body: {
					deal: '={{ String($value).includes(",") ? String($value).split(",").map((v) => v.trim()).filter((v) => v) : String($value).trim() || undefined }}',
				},
			},
		},
	},
	{
		displayName: 'Additional Options',
		name: 'ottoDealsOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['deals']),
		options: [
			{
				displayName: 'Brand',
				name: 'ottoDealsBrand',
				type: 'string',
				default: '',
				placeholder: 'samsung',
				description:
					'Brand value(s) as the filters endpoint lists them (facet marke, e.g. samsung, de-longhi). One value, or several comma-separated.',
				routing: {
					request: {
						body: {
							brand:
								'={{ String($value).includes(",") ? String($value).split(",").map((v) => v.trim()).filter((v) => v) : String($value).trim() || undefined }}',
						},
					},
				},
			},
			{
				displayName: 'Category',
				name: 'ottoDealsCategory',
				type: 'string',
				default: '',
				placeholder: 'kaffeemaschinen>kaffeevollautomaten',
				description:
					'Category path value(s) as the filters endpoint lists them (facet kategorien, e.g. fernseher or kaffeemaschinen&gt;kaffeevollautomaten). One value, or several comma-separated.',
				routing: {
					request: {
						body: {
							category:
								'={{ String($value).includes(",") ? String($value).split(",").map((v) => v.trim()).filter((v) => v) : String($value).trim() || undefined }}',
						},
					},
				},
			},
			{
				displayName: 'Filters',
				name: 'ottoDealsFilters',
				type: 'json',
				default: '{}',
				description:
					'Any other facet: facets[].name of the filters endpoint to value(s) (facets[].values[].value), at most 10 facets, e.g. {"bildschirmgroesse": "55-59-zoll"}. Example: {"farbe": ["schwarz"]}.',
				routing: {
					request: {
						body: { filters: '={{ typeof $value === "string" ? JSON.parse($value) : $value }}' },
					},
				},
			},
			{
				displayName: 'Maximum Price',
				name: 'ottoDealsPriceMax',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 1000000, numberPrecision: 2 },
				description: 'Highest price in whole euros',
				routing: { request: { body: { price_max: '={{ $value }}' } } },
			},
			{
				displayName: 'Minimum Price',
				name: 'ottoDealsPriceMin',
				type: 'number',
				default: 0,
				typeOptions: { minValue: 0, maxValue: 1000000, numberPrecision: 2 },
				description: 'Lowest price in whole euros',
				routing: { request: { body: { price_min: '={{ $value }}' } } },
			},
			{
				displayName: 'Offset',
				name: 'ottoDealsOffset',
				type: 'number',
				default: 0,
				typeOptions: { minValue: 0, maxValue: 24000 },
				description:
					'Instead of page: the organic position to start at (0-based). The rows from that position carry full detail (about 14 organic rows plus the sponsored rows OTTO places among them); next_offset in the answer continues from there.',
				routing: { request: { body: { offset: '={{ $value }}' } } },
			},
			{
				displayName: 'Page',
				name: 'ottoDealsPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 200 },
				description: 'Page (1-200), 120 rows per page as OTTO pages them (last_page in the answer)',
				routing: { request: { body: { page: '={{ $value }}' } } },
			},
			{
				displayName: 'Query',
				name: 'ottoDealsQuery',
				type: 'string',
				default: '',
				description: 'Keywords within the deals',
				routing: { request: { body: { query: '={{ String($value).trim() || undefined }}' } } },
			},
			{
				displayName: 'Reduced Only',
				name: 'ottoDealsReduced',
				type: 'boolean',
				default: false,
				description: 'Whether to send reduced = true. Products OTTO marks as reduced.',
				routing: { request: { body: { reduced: '={{ $value }}' } } },
			},
			{
				displayName: 'Seller',
				name: 'ottoDealsSeller',
				type: 'string',
				default: '',
				placeholder: 'vidaxl-de',
				description:
					'Seller value(s) as the filters endpoint lists them (facet verkaeufer, e.g. otto, vidaxl-de). One value, or several comma-separated.',
				routing: {
					request: {
						body: {
							seller:
								'={{ String($value).includes(",") ? String($value).split(",").map((v) => v.trim()).filter((v) => v) : String($value).trim() || undefined }}',
						},
					},
				},
			},
			{
				displayName: 'Sort',
				name: 'ottoDealsSort',
				type: 'options',
				default: 'topseller',
				options: [
					{ name: 'Biggest Reduction', value: 'hoechste-reduzierung' },
					{ name: 'Newest', value: 'neuheiten' },
					{ name: 'Price: High to Low', value: 'preis-absteigend' },
					{ name: 'Price: Low to High', value: 'preis-aufsteigend' },
					{ name: 'Rating', value: 'bewertung' },
					{ name: 'Top Sellers', value: 'topseller' },
				],
				description:
					"OTTO's own sort: topseller (default), preis-aufsteigend (price low to high), preis-absteigend (price high to low), hoechste-reduzierung (largest reduction as shown), neuheiten (newest), bewertung (rating)",
				routing: { request: { body: { sort: '={{ $value }}' } } },
			},
		],
	},

	// -- Get Product --
	{
		displayName: 'Link',
		name: 'ottoProductUrl',
		type: 'string',
		default: '',
		placeholder:
			'https://www.otto.de/p/samsung-gu55u7099hu-led-fernseher-138-cm-55-zoll-4k-ultra-hd-smart-tv-purcolor-hdr-10plus-ots-lite-fuer-3d-sound-gaming-hub-ai-companion-2094820830/',
		displayOptions: show(['product']),
		description:
			'An otto.de product link (its variationId is used when present). URL or product_id is required.',
		routing: { request: { body: { url: '={{ String($value).trim() || undefined }}' } } },
	},
	{
		displayName: 'Product ID',
		name: 'ottoProductProductId',
		type: 'string',
		default: '',
		placeholder: '2094820830',
		displayOptions: show(['product']),
		description: 'Items[].product_id of a listing answer (e.g. 2094820830 or C1701057556)',
		routing: { request: { body: { product_id: '={{ String($value).trim() || undefined }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'ottoProductOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['product']),
		options: [
			{
				displayName: 'Variation ID',
				name: 'ottoProductVariationId',
				type: 'string',
				default: '',
				placeholder: '2094820832',
				description:
					'One variation (colour / size): items[].variation_id or variations[].variation_id of a product answer',
				routing: {
					request: { body: { variation_id: '={{ String($value).trim() || undefined }}' } },
				},
			},
		],
	},

	// -- Get Reviews --
	{
		displayName: 'Product ID',
		name: 'ottoReviewsProductId',
		type: 'string',
		default: '',
		placeholder: 'C1701057556',
		displayOptions: show(['reviews']),
		description:
			'Items[].product_id of a listing answer or product_id of a product answer. product_id or URL is required.',
		routing: { request: { body: { product_id: '={{ String($value).trim() || undefined }}' } } },
	},
	{
		displayName: 'Link',
		name: 'ottoReviewsUrl',
		type: 'string',
		default: '',
		displayOptions: show(['reviews']),
		description: 'An otto.de product link instead of product_id',
		routing: { request: { body: { url: '={{ String($value).trim() || undefined }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'ottoReviewsOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['reviews']),
		options: [
			{
				displayName: 'Page',
				name: 'ottoReviewsPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 1000 },
				description: 'Page, 30 reviews per page (total_pages in the answer)',
				routing: { request: { body: { page: '={{ $value }}' } } },
			},
			{
				displayName: 'Sort',
				name: 'ottoReviewsSort',
				type: 'options',
				default: 'default',
				options: [
					{ name: 'Default', value: 'default' },
					{ name: 'Highest Rating', value: 'highest_rating' },
					{ name: 'Lowest Rating', value: 'lowest_rating' },
					{ name: 'Most Helpful', value: 'most_helpful' },
					{ name: 'Newest', value: 'newest' },
				],
				description:
					"Default (OTTO's own order), newest, most_helpful, highest_rating, lowest_rating",
				routing: { request: { body: { sort: '={{ $value }}' } } },
			},
			{
				displayName: 'Stars',
				name: 'ottoReviewsStars',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 5 },
				description: 'Reviews with this many stars',
				routing: { request: { body: { stars: '={{ $value }}' } } },
			},
		],
	},

	// -- Get Search Suggestions --
	{
		displayName: 'Query',
		name: 'ottoSuggestionsQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'waschm',
		displayOptions: show(['suggestions']),
		description: 'What a visitor has typed in the search box',
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},

	// -- Get Seller --
	{
		displayName: 'Seller ID',
		name: 'ottoSellerSellerId',
		type: 'string',
		default: '',
		placeholder: '1138073',
		displayOptions: show(['seller']),
		description: 'Seller.ID of a product answer. seller_id or variation_id is required.',
		routing: { request: { body: { seller_id: '={{ String($value).trim() || undefined }}' } } },
	},
	{
		displayName: 'Variation ID',
		name: 'ottoSellerVariationId',
		type: 'string',
		default: '',
		placeholder: 'S42GJS6ALQU9',
		displayOptions: show(['seller']),
		description: 'A variation ID: its seller (two page reads, still 1 credit)',
		routing: { request: { body: { variation_id: '={{ String($value).trim() || undefined }}' } } },
	},
];
