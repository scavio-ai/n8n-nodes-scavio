import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['overclockers'], operation, ...extra },
});

// Overclockers UK (www.overclockers.co.uk: PC components, graphics cards, gaming PCs and laptops, peripherals): the UK
// store only, GBP including VAT, so no Country field. 5 operations, 1 credit each; credits_used is the truth. Usually 2
// to 8 s; allow 60 s (the backend's own text), so the request timeout is 60 s. Filter is a JSON object of the store's
// refinements: {facet id: value or [values]}, at most 6 facets and 10 values each (price and promotion have their own
// fields). Get Category takes a Category Path or a Category URL, Get Product a Product Code or a Product URL, never both.
// The backend checks these (refused inputs: 400, not charged). A path or product the store does not have is a charged
// 404 (a menu landing page that is not a listing too).
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 60000, body: {} },
});

const SITE =
	'Overclockers UK (overclockers.co.uk); the UK store only, prices in GBP including VAT (it also ships to Ireland, in GBP). Scavio is not affiliated with Overclockers UK.';
const CREDITS = 'Costs 1 credit. Failed calls and refused inputs are not charged; a not-found is charged.';
const PRICES =
	"Prices are as shown by Overclockers UK in GBP including VAT: the price it asks now and the price it shows struck through next to it (empty when it shows one price), with the store's own badges (e.g. Save 2%, Offer, Top Seller, B Grade). Savings are never computed.";
const STOCK =
	"The stock line is the store's own (In Stock, Pre Order, Built To Order, Out of Stock) with its status ID; the store shows no unit counts. Ratings are the star average and review count the store shows; review texts are not returned.";
const TIME = 'Usually 2 to 8 seconds; allow up to 60 seconds.';
const LIST =
	"filters sent, filter values the store did not apply, price range sent, promotion, sort, page, page size (40), the store's total, page count, count, has more, the items (product code, name, URL, image, brand, category path, key specification line, price, price text, was price, was price text, stock line, stock status, star average, review count, badges, the store's popularity label, position), the store's refinements (ID, name, values with value, label and whether applied; the store shows no counts), the price range of the listing, sub-categories with paths and counts, the sorts and notes";

const TEXT = '={{ String($value).trim() || undefined }}';
const JSON_FILTERS =
	'={{ (() => { const f = typeof $value === "string" ? JSON.parse($value || "{}") : $value; return f && Object.keys(f).length ? f : undefined; })() }}';

const SORTS = [
	{ name: 'Best Rated', value: 'best_rated' },
	{ name: 'Best Selling', value: 'best_selling' },
	{ name: 'Name: A to Z', value: 'name_asc' },
	{ name: 'Name: Z to A', value: 'name_desc' },
	{ name: 'Newest', value: 'newest' },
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
			'The store\'s own refinements, one value or a list per facet, with the facet IDs and values of an earlier answer, e.g. {"brand": ["ASUS", "Western Digital"], "availabilityStatus": "in-stock"}. Several values of one facet widen it, several facets narrow it, as on the store. At most 6 facets and 10 values each; values the store did not apply come back as unmatched.',
		routing: { request: { body: { filters: JSON_FILTERS } } },
	},
	{
		displayName: 'Page',
		name: `${prefix}Page`,
		type: 'number',
		default: 1,
		typeOptions: { minValue: 1, maxValue: 100 },
		description: 'Page, 1 to 100, 40 items a page',
		routing: { request: { body: { page: '={{ $value || undefined }}' } } },
	},
	{
		displayName: 'Price Max',
		name: `${prefix}PriceMax`,
		type: 'number',
		default: 0,
		typeOptions: { minValue: 0, maxValue: 100000 },
		description: 'Highest price in GBP including VAT',
		routing: { request: { body: { price_max: '={{ $value || undefined }}' } } },
	},
	{
		displayName: 'Price Min',
		name: `${prefix}PriceMin`,
		type: 'number',
		default: 0,
		typeOptions: { minValue: 0, maxValue: 100000 },
		description: 'Lowest price in GBP including VAT',
		routing: { request: { body: { price_min: '={{ $value || undefined }}' } } },
	},
	{
		displayName: 'Promotion',
		name: `${prefix}Promotion`,
		type: 'string',
		default: '',
		placeholder: '0077',
		description: 'A promotion ID: a value of the promotion refinement of an earlier answer',
		routing: { request: { body: { promotion: TEXT } } },
	},
	{
		displayName: 'Sort',
		name: `${prefix}Sort`,
		type: 'options',
		default: 'relevance',
		options: SORTS,
		description: "Relevance (the store's own order) by default, or best rated, name, price, newest or best selling",
		routing: { request: { body: { sort: '={{ $value === "relevance" ? undefined : $value }}' } } },
	},
];

export const overclockersOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['overclockers'] } },
		options: [
			{
				name: 'Get Categories',
				value: 'categories',
				action: 'Get overclockers uk categories',
				description: `The Overclockers UK menu: the store, country, currency, count, about 1,100 entries in 15 departments (PC systems, laptops, PC components, peripherals, monitors, cooling, networking, deals, clearance and more) with their categories and sub-categories (name, path, URL, children) and notes. Send a path to Get Category. Deals, clearance and refurbished sections are listings too; a few entries are landing pages rather than product listings (Get Category answers those with a not-found). ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/overclockers/categories'),
			},
			{
				name: 'Get Category',
				value: 'category',
				action: 'Get an overclockers uk category',
				description: `One listing of Overclockers UK by its path or link: a category (e.g. graphics cards, gaming PCs, gaming monitors), a deals listing (flash deals, bundle deals, per-category deals), promotions, clearance or a refurbished section, 40 items a page with the same filters, price range, promotions and sorts as Search Products. Returns the store, country, currency, path, URL, page title, the words sent, ${LIST}. A path the store does not have is a charged 404. ${PRICES} ${STOCK} ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/overclockers/category'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get an overclockers uk product',
				description: `One Overclockers UK product by its product code or link: the store, country, currency, requested, and the product (code, name, URL, brand, EAN, manufacturer part number, images, price, price text, was price, was price text, stock line, stock status, the store's own line on where it sells the item, the delivery date it shows for its premium UK delivery, the standard delivery price and transit days, key specification line, category breadcrumb with paths, star average, review count, badges, the store's popularity label, for a configurable bundle the part selected by default in each section, and the full specification table with group, name and value) and notes. The other choices of a bundle are not returned. A product the store does not have is a charged 404. ${PRICES} ${STOCK} ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/overclockers/product'),
			},
			{
				name: 'Get Suggestions',
				value: 'suggestions',
				action: 'Get overclockers uk suggestions',
				description: `What the Overclockers UK search box suggests for the words typed, in its own order: the store, country, currency, query, count, suggested searches, products (code, name, URL, image), categories (name, path, the listing above it), the store's popular searches and notes. Send a product code to Get Product and a path to Get Category. ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/overclockers/suggestions'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search overclockers uk products',
				description: `What the Overclockers UK search finds for the words typed, 40 items a page: the store, country, currency, query, ${LIST}. Narrow by the store's refinements (brand, availability, rating, labels, specifications), a price range and promotions; eight sorts (relevance, best rated, name A to Z or Z to A, price low to high or high to low, newest, best selling). Send an item's product code to Get Product. ${PRICES} ${STOCK} ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/overclockers/search'),
			},
		],
		default: 'search',
	},
];

export const overclockersFields: INodeProperties[] = [
	// -- Search Products --
	{
		displayName: 'Query',
		name: 'overclockersSearchQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'rtx 5070',
		displayOptions: show(['search']),
		description: 'Words typed into the Overclockers UK search box, up to 100 characters',
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'overclockersSearchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['search']),
		options: listingOptions('overclockersSearch'),
	},

	// -- Get Category --
	{
		displayName: 'Category Path',
		name: 'overclockersCategoryPath',
		type: 'string',
		default: '',
		placeholder: 'pc-components/graphics-cards',
		displayOptions: show(['category']),
		description:
			'A listing as a store path (a path from Get Categories or the sub-categories of an answer, e.g. deals/flash-deals or monitors/refurbished-monitors), given instead of a URL',
		routing: { request: { body: { path: TEXT } } },
	},
	{
		displayName: 'Category URL',
		name: 'overclockersCategoryUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.overclockers.co.uk/deals/bundle-deals',
		displayOptions: show(['category']),
		description: 'Or one listing link on Overclockers UK',
		routing: { request: { body: { url: TEXT } } },
	},
	{
		displayName: 'Additional Options',
		name: 'overclockersCategoryOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['category']),
		options: [
			{
				displayName: 'Query',
				name: 'overclockersCategoryQuery',
				type: 'string',
				default: '',
				placeholder: 'rtx 5070',
				description: 'Words to narrow the listing with, up to 100 characters',
				routing: { request: { body: { query: TEXT } } },
			},
			...listingOptions('overclockersCategory'),
		],
	},

	// -- Get Product --
	{
		displayName: 'Product Code',
		name: 'overclockersProductId',
		type: 'string',
		default: '',
		placeholder: 'GRA-MSI-04633',
		displayOptions: show(['product']),
		description:
			"The store's product code from Search Products, Get Category or Get Suggestions, given instead of a URL",
		routing: { request: { body: { id: TEXT } } },
	},
	{
		displayName: 'Product URL',
		name: 'overclockersProductUrl',
		type: 'string',
		default: '',
		placeholder:
			'https://www.overclockers.co.uk/msi-geforce-rtx-5070-ventus-2x-oc-12gb-gddr7-pci-express-graphics-card/GRA-MSI-04633.html',
		displayOptions: show(['product']),
		description: 'Or one product link on Overclockers UK',
		routing: { request: { body: { url: TEXT } } },
	},

	// -- Get Suggestions --
	{
		displayName: 'Query',
		name: 'overclockersSuggestionsQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'rtx',
		displayOptions: show(['suggestions']),
		description: "The first letters or words of a search, as typed into the store's search box, up to 100 characters",
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
];
