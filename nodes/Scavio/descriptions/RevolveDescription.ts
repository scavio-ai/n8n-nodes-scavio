import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['revolve'], operation, ...extra },
});

// Revolve's own US shop (revolve.com: women's and men's clothing, dresses, shoes, bags, designer brands, sale). 3
// operations, 2 credits each; credits_used is the truth. One market: the US, in USD; no Country field (the backend
// accepts only us). Usually 5 to 25 s; allow 60 s (the backend's TIME const), so the request timeout is 60 s. Search
// Products and Get Category: 50 rows a page (RV_PAGE_SIZE), Page 1 to 200 (RV_MAX_PAGE), sorts featured (default, not
// sent), newest, newest_markdowns (sale listings), popular, price_desc, price_asc, designer (RV_SORTS). Get Category takes
// a Category URL or a Category Path (ends in /br/ and a six-character id), Get Product a Style Number or a Product URL,
// never both. The backend checks these (refused inputs: 400, not charged). A listing or product Revolve does not have is
// a charged 404; a listing that cannot be read is an unbilled 502.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 60000, body: {} },
});

const SITE = "Revolve's own US shop (revolve.com). Scavio is not affiliated with Revolve or Revolve Group.";
const CREDITS = 'Costs 2 credits. Failed calls and refused inputs are not charged; a not-found is charged.';
const MARKET = 'One shop: the United States, prices in US dollars.';
const PRICES =
	'Prices are as shown by Revolve in US dollars: the price it shows now and the earlier price it shows struck through during a sale, with its own price text. Savings are never computed.';
const TIME = 'Usually 5 to 25 seconds; allow up to 60 seconds.';
const LIST =
	"sort, requested sort, page, page size, the site's total and page count, count, whether more pages follow, the items (style number, name, brand, department, URL, image, price and price text, earlier price and its text during a sale, color, category, the sizes in stock when the page shows them (the first 25 rows of page 1), pre-order-only flag, the style's other colors), the sorts the listing offers and notes";

const TEXT = '={{ String($value).trim() || undefined }}';

const SORTS = [
	{ name: 'Designer', value: 'designer' },
	{ name: 'Featured', value: 'featured' },
	{ name: 'Newest', value: 'newest' },
	{ name: 'Popular', value: 'popular' },
	{ name: 'Price: High to Low', value: 'price_desc' },
	{ name: 'Price: Low to High', value: 'price_asc' },
];

const listingOptions = (prefix: string, sorts: Array<{ name: string; value: string }>, sortHelp: string): INodeProperties[] => [
	{
		displayName: 'Page',
		name: `${prefix}Page`,
		type: 'number',
		default: 1,
		typeOptions: { minValue: 1, maxValue: 200 },
		description: 'Page number, 1 to 200 (50 rows a page)',
		routing: { request: { body: { page: '={{ $value || undefined }}' } } },
	},
	{
		displayName: 'Sort',
		name: `${prefix}Sort`,
		type: 'options',
		default: 'featured',
		options: sorts,
		description: sortHelp,
		routing: { request: { body: { sort: '={{ $value === "featured" ? undefined : $value }}' } } },
	},
];

export const revolveOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['revolve'] } },
		options: [
			{
				name: 'Get Category',
				value: 'category',
				action: 'Get a revolve listing',
				description: `One Revolve listing by its link or path: works on designer pages, sale pages and top-level listings (clothing, dresses, sale). 50 rows a page in the site's order or another sort (sale listings add Newest Markdowns): the store, country, currency, requested, path, URL, title, ${LIST}. A sort the listing does not offer answers in the site's order and says so in the notes. Send an item's style number to Get Product. Some sub-listings answer an unbilled error: "This Revolve listing cannot be read here (not charged). Use search, a designer page or a sale page instead." A listing Revolve does not have is a charged 404. ${MARKET} ${PRICES} ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/revolve/category'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a revolve product',
				description: `One Revolve product by its style number or link: the store, country, currency, requested, and the product (style number, name, title, brand, department, category, URL, currency, price and price text, earlier price and its text during a sale, in-stock, pre-order-only and final-sale flags, the estimated delivery text the site shows, color, the style's colors, size count, the sizes not sold out, every size with its own price and earlier price and the site's sold-out, last-one, pre-order and final-sale flags, details, the size the model wears, product measurements, images) and notes. Revolve shows no unit counts. Not offered: ratings, reviews, store stock. A style number Revolve does not have is a charged 404. ${MARKET} ${PRICES} ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/revolve/product'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search revolve products',
				description: `What the Revolve shop's search finds for the words typed, 50 rows a page in the site's order or another sort: the store, country, currency, query, ${LIST}. A sort the search does not offer answers in the site's order and says so in the notes. Send an item's style number to Get Product. No results is a charged empty answer. ${MARKET} ${PRICES} ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/revolve/search'),
			},
		],
		default: 'search',
	},
];

export const revolveFields: INodeProperties[] = [
	// -- Search Products --
	{
		displayName: 'Query',
		name: 'revolveSearchQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'maxi dress',
		displayOptions: show(['search']),
		description: "Keywords, as typed in the shop's search box, up to 100 characters",
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'revolveSearchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['search']),
		options: listingOptions('revolveSearch', SORTS, "Featured (the site's own order) by default, or newest, popular, price or designer"),
	},

	// -- Get Category --
	{
		displayName: 'Category URL',
		name: 'revolveCategoryUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.revolve.com/sale/all-sale-items/br/54cc7b/',
		displayOptions: show(['category']),
		description:
			'A Revolve listing link (a category, designer or sale page; its path ends in /br/ and a six-character ID), given instead of a path',
		routing: { request: { body: { url: TEXT } } },
	},
	{
		displayName: 'Category Path',
		name: 'revolveCategoryPath',
		type: 'string',
		default: '',
		placeholder: 'dresses/br/a8e981',
		displayOptions: show(['category']),
		description: 'Or the same listing as a path, such as dresses/br/a8e981 or sale/all-sale-items/br/54cc7b',
		routing: { request: { body: { path: TEXT } } },
	},
	{
		displayName: 'Additional Options',
		name: 'revolveCategoryOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['category']),
		options: listingOptions(
			'revolveCategory',
			[...SORTS.slice(0, 3), { name: 'Newest Markdowns', value: 'newest_markdowns' }, ...SORTS.slice(3)],
			"Featured (the site's own order) by default, or newest, newest markdowns (sale listings), popular, price or designer",
		),
	},

	// -- Get Product --
	{
		displayName: 'Style Number',
		name: 'revolveProductId',
		type: 'string',
		default: '',
		placeholder: 'LFUO-WD76',
		displayOptions: show(['product']),
		description: "Revolve's style number from Search Products or Get Category, given instead of a URL",
		routing: { request: { body: { id: TEXT } } },
	},
	{
		displayName: 'Product URL',
		name: 'revolveProductUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.revolve.com/la-fuori-botanical-symphony-printed-bodycon-dress-in-printed/dp/LFUO-WD76/',
		displayOptions: show(['product']),
		description: 'Or one Revolve product link',
		routing: { request: { body: { url: TEXT } } },
	},
];
