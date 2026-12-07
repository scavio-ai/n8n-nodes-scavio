import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['tjmaxx'], operation, ...extra },
});

// T.J. Maxx (tjmaxx.tjx.com, the US off-price retailer's online store): US only, USD, online assortment only. 7
// operations, 1 credit each. credits_used is the truth. Every operation carries a 180s timeout (answers usually take
// 3 to 30 s; a search without results can take up to 60 s). The backend's brand param accepts only tjmaxx (its default),
// so it is not exposed. Get Product and Reveal Brand need a Style ID or a Product URL (if both, the same item); Get
// Category needs a Category or a Category URL (not both); Get Store needs a Store ID or a Store URL; Filters are
// refinement ids (digits), at most 8. The backend checks these (refused inputs: 400, not charged).
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 180000, body: {} },
});

const ITEM_OPS = ['product', 'reveal_brand'];

const SITE = "T.J. Maxx (tjmaxx.tjx.com, the US off-price retailer's online store), US only, prices in USD.";
const ONE = 'Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit.';
const PRICES =
	"Prices are T.J. Maxx's online prices as its site shows them; the original price is the struck-through price T.J. Maxx shows on marked-down and clearance items and the Compare At price is the Compare At price as shown by T.J. Maxx (its own reference price), both returned as shown, and Scavio derives nothing from them. Online assortment only: no store prices, store stock or store pickup.";
const ROW =
	'position, style ID, color ID, URL, brand, brand-hidden flag, title, price and price text, original price and its text, Compare At price and its text, low-stock text as shown, colors (color ID, name), image and collection flag';
const LIST = `up to 180 per page, with the total, total pages, the sort applied (as the site shows it), applied filters and facets (category, size, color, price; send a value's filter ID back in Filters); one row per item (${ROW}). Where the grid hides a brand, Reveal Brand or Get Product returns it`;
const SLOW = 'Answers usually take 3 to 30 seconds; a search without results can take up to 60.';

const TEXT = '={{ String($value).trim() || undefined }}';
// Refinement ids, one per line, sent as an array: the list is split on line breaks only (never on commas) and each
// line is sent unchanged.
const SPLIT_LINES =
	'={{ (() => { const out = String($value ?? "").split(/\\r?\\n/).map((s) => s.trim()).filter(Boolean); return out.length ? out : undefined; })() }}';

const SORTS = [
	{ name: 'Brand: A to Z', value: 'brand_asc' },
	{ name: 'Brand: Z to A', value: 'brand_desc' },
	{ name: 'Newest', value: 'newest' },
	{ name: 'Price: High to Low', value: 'price_desc' },
	{ name: 'Price: Low to High', value: 'price_asc' },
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
		typeOptions: { rows: 3 },
		default: '',
		placeholder: '58827',
		description:
			"Up to 8 refinement IDs, one per line, exactly as an earlier answer gives them in a facet value's filter (category, size, color, price)",
		routing: { request: { body: { filters: SPLIT_LINES } } },
	},
	{
		displayName: 'Page',
		name: `${prefix}Page`,
		type: 'number',
		default: 1,
		typeOptions: { minValue: 1, maxValue: 200 },
		description: 'Page, 1 to 200',
		routing: { request: { body: { page: '={{ $value }}' } } },
	},
	{
		displayName: 'Page Size',
		name: `${prefix}PageSize`,
		type: 'number',
		default: 180,
		typeOptions: { minValue: 1, maxValue: 180 },
		description: "Items per page, 1 to 180 (default 180, the site's own)",
		routing: { request: { body: { page_size: '={{ $value }}' } } },
	},
	{
		displayName: 'Sort',
		name: `${prefix}Sort`,
		type: 'options',
		default: 'relevance',
		options: SORTS,
		description: "The site's sort menu (default Relevance, the site's featured order)",
		routing: { request: { body: { sort: '={{ $value }}' } } },
	},
];

export const tjmaxxOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['tjmaxx'] } },
		options: [
			{
				name: 'Get Categories',
				value: 'categories',
				action: 'Get tj maxx categories',
				description: `T.J. Maxx's main menu: each top link with its category and URL and its menu groups with their links (send a category to Get Category). Takes no input. ${SLOW} ${SITE} ${ONE}`,
				routing: request('/api/v1/tjmaxx/categories'),
			},
			{
				name: 'Get Category',
				value: 'category',
				action: 'Get tj maxx category items',
				description: `One T.J. Maxx category listing by category path, N- ID or link (clearance, new arrivals and every menu category), sorted, refined and paged like Search Products, ${LIST}; plus the category (path, IDs, name, URL), breadcrumbs and the page's own shop-by-category links. ${PRICES} An unknown category is a charged 404. ${SLOW} ${SITE} ${ONE}`,
				routing: request('/api/v1/tjmaxx/category'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a tj maxx product',
				description: `One T.J. Maxx item by style ID or link: name, brand, title, URL, color ID, price and price text, price type (regular or markedDown), clearance flag, original price and its text, Compare At price and its text, the site's own explanation of its Compare At price, the page's own savings line verbatim (when shown), units shown as available online in total and per SKU (T.J. Maxx's own stock figures), mixed color and size price flags, shipping surcharge, colors, sizes, SKUs (ID, price, online units, color, size), details, style number, collection ID, breadcrumbs and images. A collection ID (starting COL) answers the collection and its items, each sold separately. ${PRICES} An unknown item is a charged 404. ${SLOW} ${SITE} ${ONE}`,
				routing: request('/api/v1/tjmaxx/product'),
			},
			{
				name: 'Get Store',
				value: 'store',
				action: 'Get a tj maxx store',
				description: `One T.J. Maxx store by store ID or store page link: name, address, business phone, hours, store features, latitude, longitude, URL and the page's own list of nearby stores. An unknown store is a charged 404. ${SLOW} ${SITE} ${ONE}`,
				routing: request('/api/v1/tjmaxx/store'),
			},
			{
				name: 'Get Stores',
				value: 'stores',
				action: 'Get tj maxx stores',
				description: `T.J. Maxx's store directory (every US store it lists, incl. Puerto Rico), filtered by state, city, ZIP code start and store features, with the directory total, total, page, has-more flag and per store its ID, name, address, business phone, hours, features and URL. Stores are in the directory's own order; there is no distance search, and store stock, store prices and pickup are not offered. ${SLOW} ${SITE} ${ONE}`,
				routing: request('/api/v1/tjmaxx/stores'),
			},
			{
				name: 'Reveal Brand',
				value: 'reveal_brand',
				action: 'Reveal a tj maxx brand',
				description: `The brand behind a T.J. Maxx grid tile whose brand is hidden (the brand-hidden flag, the site's "reveal designer" link), by style ID or product link. An unknown item is a charged 404. ${SLOW} ${SITE} ${ONE}`,
				routing: request('/api/v1/tjmaxx/reveal-brand'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search tj maxx products',
				description: `T.J. Maxx's own keyword search, sorted (relevance, newest, brand, price), refined (category, size, color, price range) and paged (pages up to 200), ${LIST}. A search without results is an empty answer (charged), not an error. ${PRICES} ${SLOW} ${SITE} ${ONE}`,
				routing: request('/api/v1/tjmaxx/search'),
			},
		],
		default: 'search',
	},
];

export const tjmaxxFields: INodeProperties[] = [
	// -- Search Products --
	{
		displayName: 'Query',
		name: 'tjmaxxSearchQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'throw blanket',
		displayOptions: show(['search']),
		description: 'Keywords',
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
	options('tjmaxxSearchOptions', ['search'], listOptions('tjmaxxSearch')),

	// -- Get Category --
	{
		displayName: 'Category',
		name: 'tjmaxxCategory',
		type: 'string',
		default: '',
		placeholder: 'clearance/_/N-3951437597',
		displayOptions: show(['category']),
		description:
			"A category as the site writes it, from Get Categories, a listing's shop-by-category links or a product's breadcrumbs (such as clearance/_/N-3951437597 or new-arrivals/_/N-842114098), or its N- ID alone (such as 3951437597). Give a category or a category URL.",
		routing: { request: { body: { category: TEXT } } },
	},
	{
		displayName: 'Category URL',
		name: 'tjmaxxCategoryUrl',
		type: 'string',
		default: '',
		placeholder: 'https://tjmaxx.tjx.com/store/shop/clearance/_/N-3951437597',
		displayOptions: show(['category']),
		description: 'Or a category link on tjmaxx.tjx.com',
		routing: { request: { body: { url: TEXT } } },
	},
	options('tjmaxxCategoryOptions', ['category'], listOptions('tjmaxxCategory')),

	// -- Get Product / Reveal Brand --
	{
		displayName: 'Style ID',
		name: 'tjmaxxStyleId',
		type: 'string',
		default: '',
		placeholder: '1001204350',
		displayOptions: show(ITEM_OPS),
		description:
			'A style ID from Search Products or Get Category (digits). Get Product also takes a collection ID starting COL. Give a style ID or a product URL.',
		routing: { request: { body: { style_id: TEXT } } },
	},
	{
		displayName: 'Product URL',
		name: 'tjmaxxProductUrl',
		type: 'string',
		default: '',
		placeholder: 'https://tjmaxx.tjx.com/store/jump/product/18.5x26-Table-Lamp-With-Linen-Shade/1001204350',
		displayOptions: show(ITEM_OPS),
		description: 'Or a product link on tjmaxx.tjx.com',
		routing: { request: { body: { url: TEXT } } },
	},
	options('tjmaxxProductOptions', ['product'], [
		{
			displayName: 'Color ID',
			name: 'tjmaxxShadeId',
			type: 'string',
			default: '',
			placeholder: 'NS16274493',
			description:
				"A color ID from a row's color ID or the product's colors (the answer carries every color's SKUs either way)",
			routing: { request: { body: { color_id: TEXT } } },
		},
	]),

	// -- Get Stores --
	options('tjmaxxStoresOptions', ['stores'], [
		{
			displayName: 'City',
			name: 'tjmaxxStoresCity',
			type: 'string',
			default: '',
			placeholder: 'Abington',
			description: 'City name (exact match, case-insensitive)',
			routing: { request: { body: { city: TEXT } } },
		},
		{
			displayName: 'Features',
			name: 'tjmaxxStoresFeatures',
			type: 'multiOptions',
			default: [],
			options: [
				{ name: 'Delivery Service', value: 'delivery_service' },
				{ name: 'HomeGoods', value: 'homegoods' },
				{ name: 'The Runway', value: 'the_runway' },
			],
			description: "Store features every store must have, as the store directory's own feature icons mark them",
			routing: {
				request: { body: { features: '={{ $value && $value.length ? $value : undefined }}' } },
			},
		},
		{
			displayName: 'Page',
			name: 'tjmaxxStoresPage',
			type: 'number',
			default: 1,
			typeOptions: { minValue: 1, maxValue: 100 },
			description: 'Page, 1 to 100',
			routing: { request: { body: { page: '={{ $value }}' } } },
		},
		{
			displayName: 'Page Size',
			name: 'tjmaxxStoresPageSize',
			type: 'number',
			default: 100,
			typeOptions: { minValue: 1, maxValue: 500 },
			description: 'Stores per page, 1 to 500 (default 100)',
			routing: { request: { body: { page_size: '={{ $value }}' } } },
		},
		{
			displayName: 'State',
			name: 'tjmaxxStoresState',
			type: 'string',
			default: '',
			placeholder: 'PA',
			description: 'Two-letter state or territory code, such as PA or PR',
			routing: { request: { body: { state: TEXT } } },
		},
		{
			displayName: 'ZIP Code',
			name: 'tjmaxxStoresZip',
			type: 'string',
			default: '',
			placeholder: '191',
			description: 'A ZIP code or its first digits',
			routing: { request: { body: { zip: TEXT } } },
		},
	]),

	// -- Get Store --
	{
		displayName: 'Store ID',
		name: 'tjmaxxStoreId',
		type: 'string',
		default: '',
		placeholder: '611',
		displayOptions: show(['store']),
		description: 'A store ID from Get Stores (digits). Give a store ID or a store URL.',
		routing: { request: { body: { store_id: TEXT } } },
	},
	{
		displayName: 'Store URL',
		name: 'tjmaxxStoreUrl',
		type: 'string',
		default: '',
		placeholder: 'https://tjmaxx.tjx.com/store/stores/Abington-PA-19001/611/aboutstore',
		displayOptions: show(['store']),
		description: 'Or a store page link on tjmaxx.tjx.com',
		routing: { request: { body: { url: TEXT } } },
	},
];
