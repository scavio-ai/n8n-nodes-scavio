import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['officedepot'], operation, ...extra },
});

// Office Depot (officedepot.com; officemax.com is the same store and site): US only, USD. 6 operations, 1 credit each.
// credits_used is the truth. Every operation carries a 180s timeout (search, category, product, reviews and suggestions
// take about 10 to 60 s). Get Product and Get Reviews need an Item Number or a Product URL (if both, the same item); Get
// Category needs a Category or a Category URL (not both); Filters are facet tokens (<Facet>--<Value>), at most 3 in all
// with the ones in a category path; clearance is the Featured_Items--Clearance refinement, not a category. The backend
// checks these (refused inputs: 400, not charged).
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 180000, body: {} },
});

const ITEM_OPS = ['product', 'reviews'];

const SITE =
	'Office Depot and OfficeMax (officedepot.com, the US office supply retailer; officemax.com is the same online store), US only, prices in USD.';
const ONE =
	'Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit.';
const PRICES =
	"Prices are Office Depot's online prices as its site shows them to a visitor who is not signed in (business account contract prices are not covered); the regular price and the savings figures are Office Depot's own, as shown, and Scavio computes no discount. The online quantity is the quantity shown available online, not a store's stock (store stock and store prices are not offered).";
const ROW =
	'position, item number (SKU), name, brand, URL, image, price and price text, regular price and its text, savings text, unit, rating, review count, online quantity, clearance, new and sponsored flags, more-options flag, labels, department, category, sub-category and category ID';
const LIST = `24 per page, with the total, total pages, applied filters, breadcrumbs, facets (send a value's filter token back in Filters) and category refinements; one row per item (${ROW})`;
const SLOW = 'Answers take about 10 to 60 seconds.';

const TEXT = '={{ String($value).trim() || undefined }}';
const SPLIT =
	'={{ (() => { const out = String($value ?? "").split(",").map((s) => s.trim()).filter(Boolean); return out.length ? out : undefined; })() }}';

const SORTS = [
	{ name: 'Newest', value: 'newest' },
	{ name: 'Price: High to Low', value: 'price_desc' },
	{ name: 'Price: Low to High', value: 'price_asc' },
	{ name: 'Rating', value: 'rating' },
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
		default: '',
		placeholder: 'Brand--Pilot',
		description:
			"Up to 3 refinements, comma-separated, exactly as an earlier answer gives them in a facet value's filter (brand, color, availability, Featured Items such as Featured_Items--On_Sale, Featured_Items--Clearance or Pickup & Save)",
		routing: { request: { body: { filters: SPLIT } } },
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
		default: 'relevance',
		options: SORTS,
		description: "Office Depot's sort menu (default Relevance; Rating is customer rating)",
		routing: { request: { body: { sort: '={{ $value }}' } } },
	},
];

export const officedepotOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['officedepot'] } },
		options: [
			{
				name: 'Get Category',
				value: 'category',
				action: 'Get office depot category items',
				description: `One Office Depot category's items by ID, path or link, sorted, refined and paged like Search Products, ${LIST}, plus the category's own tree (sub-categories and theirs). Brand pages and deals are refinements of a category (such as pens/Brand--Pilot/N-4520 or electronics/Featured_Items--On_Sale/N-9021); clearance is the Featured_Items--Clearance refinement. ${PRICES} An unknown category is a charged 404. ${SLOW} ${SITE} ${ONE}`,
				routing: request('/api/v1/officedepot/category'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get an office depot product',
				description: `One Office Depot item by item number or link: name, brand, manufacturer number, UPC, images, breadcrumbs, price and price text, regular price and its text, the savings block as shown (amount, text, expiry and its details with any coupon code), unit, minimum quantity, quantity increment, bulk prices, subscription (subscribable, percent-off text, price), online quantity, delivery message, delivery days and date, Office Depot's own flags (same-day delivery, store pickup, pickup only, delivery only, walk-in only, clearance, overstock, new), labels, rating, review count, rating distribution, recommended counts, question count, specifications, alternate items and variants (each with its own item number). ${PRICES} The delivery message is the promise the page shows to a visitor without a saved address. Review text comes from Get Reviews. An unknown item is a charged 404. ${SLOW} ${SITE} ${ONE}`,
				routing: request('/api/v1/officedepot/product'),
			},
			{
				name: 'Get Reviews',
				value: 'reviews',
				action: 'Get office depot reviews',
				description: `The reviews of one Office Depot item as its page shows them: the 4 newest written reviews, then the reviews with photos the page loads (no further pages), with the rating, review count, rating distribution, recommended counts, question and answer counts and the number of written reviews; per review its rating, title, text, date, recommended flag, syndicated flag, badges, secondary ratings, helpful votes, photos and responses (text and date). The review count also counts rating-only reviews. Question counts only, no question or answer text. No reviewer names, IDs or locations. An unknown item is a charged 404. ${SLOW} ${SITE} ${ONE}`,
				routing: request('/api/v1/officedepot/reviews'),
			},
			{
				name: 'Get Search Suggestions',
				value: 'suggestions',
				action: 'Get office depot search suggestions',
				description: `What Office Depot's search box suggests for a text, in its order: up to 20 search suggestions and the suggested categories (ID, name, URL). A category ID goes to Get Category. ${SLOW} ${SITE} ${ONE}`,
				routing: request('/api/v1/officedepot/suggestions'),
			},
			{
				name: 'Get Store',
				value: 'store',
				action: 'Get an office depot store',
				description: `One Office Depot or OfficeMax store by store number: brand, address, business phone, latitude, longitude, time zone, new-store flag, weekly hours (the site's own text) and the store's service flags (USPS, shredding, printing, tech recycling and trade-in, ink refill, photo print, notary, curbside pickup and more). Not offered: a store's stock or prices, and stores near a ZIP code or city. An unknown store is a charged 404. ${SITE} ${ONE}`,
				routing: request('/api/v1/officedepot/store'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search office depot products',
				description: `Office Depot's product search by keywords, item number or manufacturer number, sorted (relevance, newest, rating, price), refined (brand, color, availability, On Sale, Clearance, Pickup & Save, any facet) and paged (pages up to 100), ${LIST}. It also returns the corrected query, did-you-mean suggestions and the category a keyword redirects to. ${PRICES} ${SLOW} ${SITE} ${ONE}`,
				routing: request('/api/v1/officedepot/search'),
			},
		],
		default: 'search',
	},
];

export const officedepotFields: INodeProperties[] = [
	// -- Search Products --
	{
		displayName: 'Query',
		name: 'officedepotSearchQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'stapler',
		displayOptions: show(['search']),
		description: 'Keywords, an Office Depot item number or a manufacturer number',
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
	options('officedepotSearchOptions', ['search'], listOptions('officedepotSearch')),

	// -- Get Category --
	{
		displayName: 'Category',
		name: 'officedepotCategory',
		type: 'string',
		default: '',
		placeholder: 'paper/N-530715',
		displayOptions: show(['category']),
		description:
			'An Office Depot category: an ID (such as 530715 or N-530715) or a path as category links write it after /b/ (such as paper/N-530715 or pens/Brand--Pilot/N-4520). IDs come from categories, category refinements, breadcrumbs or Get Search Suggestions. Give a category or a category URL.',
		routing: { request: { body: { category: TEXT } } },
	},
	{
		displayName: 'Category URL',
		name: 'officedepotCategoryUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.officedepot.com/b/paper/N-530715',
		displayOptions: show(['category']),
		description: 'Or an officedepot.com category link',
		routing: { request: { body: { url: TEXT } } },
	},
	options('officedepotCategoryOptions', ['category'], listOptions('officedepotCategory')),

	// -- Get Product / Get Reviews --
	{
		displayName: 'Item Number',
		name: 'officedepotSku',
		type: 'string',
		default: '',
		placeholder: '196517',
		displayOptions: show(ITEM_OPS),
		description:
			'An Office Depot item number (SKU) from Search Products or Get Category: digits, the number in a product link. Give an item number or a product URL.',
		routing: { request: { body: { sku: TEXT } } },
	},
	{
		displayName: 'Product URL',
		name: 'officedepotProductUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.officedepot.com/a/products/196517/',
		displayOptions: show(ITEM_OPS),
		description: 'Or an officedepot.com product link',
		routing: { request: { body: { url: TEXT } } },
	},

	// -- Get Search Suggestions --
	{
		displayName: 'Query',
		name: 'officedepotSuggestionsQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'toner',
		displayOptions: show(['suggestions']),
		description: 'The text typed into the search box (up to 60 characters)',
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},

	// -- Get Store --
	{
		displayName: 'Store Number',
		name: 'officedepotStoreId',
		type: 'string',
		required: true,
		default: '',
		placeholder: '3248',
		displayOptions: show(['store']),
		description: 'An Office Depot or OfficeMax store number (digits)',
		routing: { request: { body: { store_id: '={{ String($value).trim() }}' } } },
	},
];
