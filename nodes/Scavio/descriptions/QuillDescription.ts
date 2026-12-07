import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['quill'], operation, ...extra },
});

// Quill (quill.com, the US online office supply retailer): US only, USD, online only (no stores). 6 operations, 1
// credit each. credits_used is the truth. Every operation carries a 180s timeout (answers usually take 3 to 10 s,
// sometimes up to 60 s). Get Product and Get Reviews need a SKU or a Product URL (if both, the same item); Get Category
// needs a Category or a Category URL (not both); Filters are refinement tokens (<Facet>_<Value>, e.g. Brand_Hammermill),
// at most 5. The backend checks these (refused inputs: 400, not charged).
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 180000, body: {} },
});

const ITEM_OPS = ['product', 'reviews'];

const SITE = 'Quill (quill.com, the US online office supply retailer), US only, prices in USD, online only (no stores).';
const ONE =
	'Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit.';
const PRICES =
	"Prices are Quill's online prices as its site shows them to a visitor who is not signed in (Rewards+ member prices and business account prices are not covered); the was price is the struck-through price and the percent-off text the site's own flag, both as shown by Quill, and Scavio computes no discount.";
const ROW =
	'position, SKU, item number, name, URL, image, price and price text, was price and its text, percent-off text, unit and per-unit price text, quantity price tiers, minimum quantity, quantity multiple, price-in-cart flag, promo labels, subscribe + save text, delivery text, availability, rating and review count';
const LIST = `24 per page, with the total, total pages, the sort applied (as Quill shows it), applied filters and facets (send a value's filter token back in Filters); one row per item (${ROW})`;
const SLOW = 'Answers usually take 3 to 10 seconds, sometimes up to 60.';

const TEXT = '={{ String($value).trim() || undefined }}';
// Refinement tokens, one per line: a token can itself contain a comma or a space (e.g. "Number of Reams_8,400-Ream",
// "Delivery_Next day"), so the list is split on line breaks only and each token is sent unchanged.
const SPLIT_LINES =
	'={{ (() => { const out = String($value ?? "").split(/\\r?\\n/).map((s) => s.trim()).filter(Boolean); return out.length ? out : undefined; })() }}';

const SORTS = [
	{ name: 'Best Match', value: 'best_match' },
	{ name: 'On Sale', value: 'on_sale' },
	{ name: 'Price: High to Low', value: 'price_desc' },
	{ name: 'Price: Low to High', value: 'price_asc' },
	{ name: 'Rating', value: 'rating' },
];

const REVIEW_SORTS = [
	{ name: 'Helpful', value: 'helpful' },
	{ name: 'Newest', value: 'newest' },
	{ name: 'Rating: High to Low', value: 'rating_desc' },
	{ name: 'Rating: Low to High', value: 'rating_asc' },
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
		placeholder: 'Brand_Hammermill\nDelivery_Next day',
		description:
			"Up to 5 refinements, one per line, exactly as an earlier answer gives them in a facet value's filter (brand, category, delivery speed, price range, rating, product attributes), such as Brand_Hammermill or Delivery_Next day. A token can contain commas and spaces: keep each on its own line.",
		routing: { request: { body: { filters: SPLIT_LINES } } },
	},
	{
		displayName: 'Page',
		name: `${prefix}Page`,
		type: 'number',
		default: 1,
		typeOptions: { minValue: 1, maxValue: 100 },
		description: 'Page, 1 to 100 (24 items per page)',
		routing: { request: { body: { page: '={{ $value }}' } } },
	},
	{
		displayName: 'Sort',
		name: `${prefix}Sort`,
		type: 'options',
		default: 'best_match',
		options: SORTS,
		description: "Quill's sort menu (default Best Match; Rating is highest rated)",
		routing: { request: { body: { sort: '={{ $value }}' } } },
	},
];

export const quillOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['quill'] } },
		options: [
			{
				name: 'Get Category',
				value: 'category',
				action: 'Get quill category items',
				description: `One Quill category listing (cbc, cbk, cbl, cbd) or department page (cbu) by path or link, sorted, refined and paged like Search Products, ${LIST}, plus the category (type, ID, name, path, URL), breadcrumbs and the category links the page shows (sub-categories and shop-by links, with counts where shown). A brand within a category is a filter (such as Brand_Hammermill). ${PRICES} An unknown category is a charged 404. ${SLOW} ${SITE} ${ONE}`,
				routing: request('/api/v1/quill/category'),
			},
			{
				name: 'Get Deals',
				value: 'deals',
				action: 'Get quill hot deals',
				description: `Quill's Hot Deals page: the deals it shows first (up to 48), in the page's own order, with the total that answer lists; one row per item (${ROW}). The price is the deal price as shown on Quill's Hot Deals page and can differ from the price on the item's own page (Get Product); Quill changes the selection and the total from one request to the next. Further pages are not offered. Takes no input. ${PRICES} ${SLOW} ${SITE} ${ONE}`,
				routing: request('/api/v1/quill/deals'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a quill product',
				description: `One Quill item by SKU or link: item number, model number, brand, name, images, color, price and price text, was price and its text, percent-off text, unit, per-unit price text, unit conversion, quantity price tiers, minimum quantity, quantity multiple, price-in-cart flag, the subscribe + save offer (label and price as shown), availability, delivery estimate (for a visitor without a ZIP code), free shipping, shipping transit days, returns (days, free), rating, review count, key specs, description bullets, specifications, compatible printers (ink and toner) and breadcrumbs. ${PRICES} Delivery dates by ZIP code and question and answer text are not offered. Review text comes from Get Reviews. An unknown item is a charged 404. ${SLOW} ${SITE} ${ONE}`,
				routing: request('/api/v1/quill/product'),
			},
			{
				name: 'Get Reviews',
				value: 'reviews',
				action: 'Get quill reviews',
				description: `The reviews of one Quill item, 10 per page, sorted newest (default), helpful or by rating, with the rating, review count, rating distribution (stars, percent, count), total pages and the sort Quill applied; per review its ID, rating, title, text, date, the site's verified-buyer flag, helpful votes (yes and no) and photos. Reviews with a rating only have no title or text. No reviewer names. An unknown item is a charged 404. ${SLOW} ${SITE} ${ONE}`,
				routing: request('/api/v1/quill/reviews'),
			},
			{
				name: 'Get Search Suggestions',
				value: 'suggestions',
				action: 'Get quill search suggestions',
				description: `What Quill's search box suggests for a text: keyword matches (send one to Search Products) and top products with SKU, name, URL, image, price and price text, was price and its text and quantity price tiers, as shown by Quill. Either list can be empty. ${SLOW} ${SITE} ${ONE}`,
				routing: request('/api/v1/quill/suggestions'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search quill products',
				description: `Quill's product search by keywords, item number or model number, sorted (best match, price, rating, on sale), refined (brand, category, delivery speed, price range, rating, product attributes) and paged (pages up to 100), ${LIST}. When Quill answers a search with one product page it returns that product's SKU and link instead of rows; when it answers with a category page it says so and returns that page's items. A search with no results is an empty answer, not an error. ${PRICES} ${SLOW} ${SITE} ${ONE}`,
				routing: request('/api/v1/quill/search'),
			},
		],
		default: 'search',
	},
];

export const quillFields: INodeProperties[] = [
	// -- Search Products --
	{
		displayName: 'Query',
		name: 'quillSearchQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'copy paper',
		displayOptions: show(['search']),
		description: 'Keywords, a Quill item number or a model number',
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
	options('quillSearchOptions', ['search'], listOptions('quillSearch')),

	// -- Get Category --
	{
		displayName: 'Category',
		name: 'quillCategory',
		type: 'string',
		default: '',
		placeholder: 'copy-paper/cbc/228',
		displayOptions: show(['category']),
		description:
			'A Quill category as its links write it: slug/type/ID (such as copy-paper/cbc/228 or office-supplies/cbu/2) or type/ID (such as cbc/228); the type is cbc, cbk, cbl, cbd (category listings) or cbu (a department page). Paths come from the category links of an earlier answer or a product\'s breadcrumbs. Give a category or a category URL.',
		routing: { request: { body: { category: TEXT } } },
	},
	{
		displayName: 'Category URL',
		name: 'quillCategoryUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.quill.com/copy-paper/cbc/228.html',
		displayOptions: show(['category']),
		description: 'Or a quill.com category link',
		routing: { request: { body: { url: TEXT } } },
	},
	options('quillCategoryOptions', ['category'], listOptions('quillCategory')),

	// -- Get Product / Get Reviews --
	{
		displayName: 'SKU',
		name: 'quillSku',
		type: 'string',
		default: '',
		placeholder: '200885',
		displayOptions: show(ITEM_OPS),
		description:
			'A Quill SKU from Search Products, Get Category or Get Deals: digits, the number before .html in a product link (keep leading zeros). Give a SKU or a product URL.',
		routing: { request: { body: { sku: TEXT } } },
	},
	{
		displayName: 'Product URL',
		name: 'quillProductUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.quill.com/quill-brand-copy-paper/cbs/200885.html',
		displayOptions: show(ITEM_OPS),
		description: 'Or a quill.com product link',
		routing: { request: { body: { url: TEXT } } },
	},
	options('quillReviewsOptions', ['reviews'], [
		{
			displayName: 'Page',
			name: 'quillReviewsPage',
			type: 'number',
			default: 1,
			typeOptions: { minValue: 1, maxValue: 1000 },
			description: 'Page, 1 to 1,000 (10 reviews per page)',
			routing: { request: { body: { page: '={{ $value }}' } } },
		},
		{
			displayName: 'Sort',
			name: 'quillReviewsSort',
			type: 'options',
			default: 'newest',
			options: REVIEW_SORTS,
			description: "The review list's sort menu (default Newest)",
			routing: { request: { body: { sort: '={{ $value }}' } } },
		},
	]),

	// -- Get Search Suggestions --
	{
		displayName: 'Query',
		name: 'quillSuggestionsQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'toner',
		displayOptions: show(['suggestions']),
		description: 'The text typed into the search box (up to 60 characters)',
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
];
