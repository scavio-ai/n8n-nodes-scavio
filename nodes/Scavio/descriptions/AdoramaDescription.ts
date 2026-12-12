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

const SITE =
	'Adorama (adorama.com, the New York photo, video, audio and electronics store); United States only, prices in USD. Scavio is not affiliated with Adorama.';
const CREDITS = 'Costs 1 credit. Failed calls and refused inputs are not charged; a not-found is charged.';
const PRICES =
	'Prices are in USD as shown by Adorama: the price it shows now and, when it shows one, the higher list price beside it, its sale end date and its mail-in rebate total. Savings are never computed.';
const STOCK =
	"Stock is Adorama's own status and wording (In Stock, Backordered with its ships-in text, Pre Order Now with its date) with its own flags for pickup at its New York City store; Adorama shows no unit counts.";
const USED =
	'A used item stands for a group of used units (its unit count and grade range are returned, the price is the lowest unit price); Get Product with its SKU lists every unit with its own grade and price.';
const REFUSED =
	'When Adorama asks for a visitor check or does not answer, the answer is an uncharged 502 or 503: try again in a little while.';
const TIME_SEARCH = 'Usually 3 to 20 seconds, at times about a minute; allow up to 180 seconds.';
const TIME = 'Usually 2 to 10 seconds, at times about 25 seconds; allow up to 120 seconds.';
const LIST =
	"the store, country, currency, query, category, condition, sort, filter sent, price range, the words Adorama searched for and the words it corrected, filter values Adorama did not apply, page, page size, Adorama's total, its new and used counts, page count, count, has more, the items (SKU, name, brand, URL, image, maker part, category, price, list price, new item price beside a used one, lowest used price, rebate total, badge, condition, refurbished flag, used grade range, unit count, in stock, stock status and note, pre-order, available to buy, no returns, NYC store pickup flags, rating, review count), the facets with counts, the categories with paths and subcategories, the parent category, the category path, the product opened and notes";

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
				description: `One category by its path or link (e.g. Audio/Microphones), 24 items a page with the same fields, filters, sorts and price range as Search Products, new items by default or used items: ${LIST}. A path Adorama does not know is a charged 404. ${USED} ${PRICES} ${STOCK} ${REFUSED} ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/adorama/category', 120000),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get an adorama product',
				description: `One product by SKU or page link: the store, country, currency, requested, SKU, selected variant, name, brand, model, URL, image, UPC, maker part, condition, refurbished, gray-market, discontinued, pre-order and no-returns flags, available to buy, price, list price, new item price, on sale, sale end date, rebate total, badge, in stock, stock status and note, expected date, NYC store pickup flags, category path, what is in the box, highlights, Adorama's used-options line, every variant (colors and kits each with its own price and stock, or every used unit with its grade, price and what is included), rating, review count, star breakdown, Q&A counts, up to the 30 newest review texts (title, text and date only, never a reviewer's name) and notes. A used unit's SKU opens its group. A SKU Adorama does not know is a charged 404. ${PRICES} ${STOCK} ${REFUSED} ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/adorama/product', 120000),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search adorama products',
				description: `What Adorama finds for the words typed, 24 items a page: ${LIST}. Narrow by condition, category and Adorama's own filters with counts (brand, price range, rating, discount, NYC store pickup and the category's own specs such as lens mount). Words that are exactly an Adorama SKU open that product: the answer then holds that one item. Send an item's SKU to Get Product and a category path to Get Category. ${USED} ${PRICES} ${STOCK} ${REFUSED} ${TIME_SEARCH} ${SITE} ${CREDITS}`,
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
