import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['msi'], operation, ...extra },
});

// MSI Store (us-store.msi.com, MSI's own US store: laptops, desktops, monitors, graphics cards, motherboards,
// components, gaming gear): US only, USD, so no Country field. 6 operations, 1 credit each; credits_used is the truth.
// Usually 1 to 5 s (up to about 15 s for 100 rows a page); allow 60 s (the backend's own text), so the request timeout
// is 60 s. Get Category takes a Category Path or a Category URL, Get Product a Product ID or a Product URL, never both;
// Filter IDs are the store's own ids from an earlier Get Category answer (up to 20). The backend checks these (refused
// inputs: 400, not charged). A path or product the store does not have is a charged 404 (a menu landing page that is
// not a listing too); reviews of an unknown ID answer the same empty panel as a product without reviews.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 60000, body: {} },
});

const SITE =
	"The MSI store (us-store.msi.com, MSI's own US store); United States only, prices in USD. Scavio is not affiliated with MSI.";
const CREDITS = 'Costs 1 credit. Failed calls and refused inputs are not charged; a not-found is charged.';
const PRICES =
	"Prices are in USD as shown by the MSI store: the price it asks now, the price it shows struck through next to it (empty when it shows one price), its offer text (e.g. Limited Time Offer) and its own discount figure in USD (0 when it gives none). Savings are never computed.";
const AVAILABLE =
	'Available is true when the store shows its buy button for the item and false when it shows Notify Me in its place.';
const TIME = 'Usually 1 to 5 seconds (up to about 15 seconds for 100 rows a page); allow up to 60 seconds.';
const ITEM =
	'ID, name, URL, image, price, price text, was price, was price text, offer label, discount, available, category path, key points, position';

const TEXT = '={{ String($value).trim() || undefined }}';
const IDS =
	'={{ (() => { const a = String($value ?? "").split(",").map((s) => s.trim()).filter(Boolean); return a.length ? a : undefined; })() }}';

const SORTS = [
	{ name: 'Model: A to Z', value: 'model_asc' },
	{ name: 'Model: Z to A', value: 'model_desc' },
	{ name: 'Name: A to Z', value: 'name_asc' },
	{ name: 'Name: Z to A', value: 'name_desc' },
	{ name: 'Price: High to Low', value: 'price_desc' },
	{ name: 'Price: Low to High', value: 'price_asc' },
	{ name: 'Rating: Highest First', value: 'rating_desc' },
	{ name: 'Rating: Lowest First', value: 'rating_asc' },
	{ name: 'Relevance', value: 'relevance' },
];

const listingOptions = (prefix: string, maxSize: number): INodeProperties[] => [
	{
		displayName: 'Page',
		name: `${prefix}Page`,
		type: 'number',
		default: 1,
		typeOptions: { minValue: 1, maxValue: 200 },
		description: 'Page, 1 to 200',
		routing: { request: { body: { page: '={{ $value || undefined }}' } } },
	},
	{
		displayName: 'Page Size',
		name: `${prefix}PageSize`,
		type: 'number',
		default: 12,
		typeOptions: { minValue: 1, maxValue: maxSize },
		description: `Rows per page, 1 to ${maxSize} (12 by default, as on the store's own page)`,
		routing: { request: { body: { page_size: '={{ $value || undefined }}' } } },
	},
	{
		displayName: 'Sort',
		name: `${prefix}Sort`,
		type: 'options',
		default: 'relevance',
		options: SORTS,
		description: "Relevance (the store's own order) by default, or by name, price, rating or model",
		routing: { request: { body: { sort: '={{ $value === "relevance" ? undefined : $value }}' } } },
	},
];

export const msiOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['msi'] } },
		options: [
			{
				name: 'Get Categories',
				value: 'categories',
				action: 'Get msi store categories',
				description: `The MSI store's own menu: the store, country, currency, count, the groups (laptops, desktops, monitors, graphics cards, motherboards, components, gaming gear, EV solutions, sales), their product lines and series (name, path, URL, children) and notes. Send a path to Get Category. The sales group holds the store's promotions, last chance clearance and certified refurbished listings; a few entries are landing pages rather than product listings (Get Category answers those with a not-found). ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/msi/categories'),
			},
			{
				name: 'Get Category',
				value: 'category',
				action: 'Get an msi store category',
				description: `One listing of the MSI store by its path or link: a product line or series (e.g. Stealth GS gaming laptops, MAG gaming monitors) or a deals, last chance clearance or certified refurbished listing. Returns the store, country, currency, path, URL, page title, filter IDs sent, filter IDs the store did not apply, sort, page, page size, the store's total, page count, count, has more, the items (${ITEM}), the store's filters for the listing (name, options with ID, name and whether applied; the store shows no counts), the sorts and notes. A path the store does not have is a charged 404, and so is a menu landing page that is not a product listing. ${PRICES} ${AVAILABLE} ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/msi/category'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get an msi store product',
				description: `One MSI store product by its ID or link: the store, country, currency, requested, and the product (ID, name, URL, images, price, price text, was price, was price text, offer label, discount, available, the store's stock line such as In Stock, category path, model, condition (new or certified refurbished), the store's warranty badge text, key points, the options the store offers with it (required bundles with the add-on price shown next to each choice, and included offers) and its full specification table), and notes. A configured total for the options is never computed. Star ratings and reviews come from Get Reviews with the same ID. A product the store does not have is a charged 404. ${PRICES} ${AVAILABLE} ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/msi/product'),
			},
			{
				name: 'Get Reviews',
				value: 'reviews',
				action: 'Get msi store reviews',
				description: `The store's own review panel for one product, 3 a page, newest first: the store, country, currency, product ID, page, page count, has more, the rating (star average, review count, count per star, the average per aspect: Performance, Feature, Value, Reliability), count, the reviews (stars, title, text, date, the store's use questions with the reviewer's answers, aspect stars) and notes. Reviewer names are never returned. The store answers a product ID it does not have with the same empty panel as a product without reviews: check the ID with Get Product when it matters. ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/msi/reviews'),
			},
			{
				name: 'Get Suggestions',
				value: 'suggestions',
				action: 'Get msi store suggestions',
				description: `The products the MSI store's search box suggests for the words typed (up to 5, in its own order): the store, country, currency, query, count, the suggestions (ID, name, URL; the ID is empty for a suggestion that links to a listing rather than a product) and notes. Send an ID to Get Product. ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/msi/suggestions'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search msi store products',
				description: `What the MSI store's search box finds for the words typed, up to 100 rows a page: the store, country, currency, query, sort, page, page size, the store's total, page count, count, has more, the items (${ITEM}), the sorts and notes. The store's search matches words in product names, so accessories often come first: for a product line use Get Category. Send an item's ID to Get Product and Get Reviews. ${PRICES} ${AVAILABLE} ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/msi/search'),
			},
		],
		default: 'search',
	},
];

export const msiFields: INodeProperties[] = [
	// -- Search Products --
	{
		displayName: 'Query',
		name: 'msiSearchQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'rtx 5070',
		displayOptions: show(['search']),
		description: "Words typed into the store's search box, up to 100 characters; a model name works best, e.g. MAG 271QPX",
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'msiSearchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['search']),
		options: listingOptions('msiSearch', 100),
	},

	// -- Get Category --
	{
		displayName: 'Category Path',
		name: 'msiCategoryPath',
		type: 'string',
		default: '',
		placeholder: 'Laptops/Gaming-Series/Stealth-GS-Series',
		displayOptions: show(['category']),
		description:
			'A listing as a store path (a path from Get Categories, e.g. Monitors/Gaming-Monitors/MAG-Series-Monitor or Sale/Refurbished/Certified-NB), given instead of a URL',
		routing: { request: { body: { path: TEXT } } },
	},
	{
		displayName: 'Category URL',
		name: 'msiCategoryUrl',
		type: 'string',
		default: '',
		placeholder: 'https://us-store.msi.com/Sale/LAST-CHANCE-CLEARANCE/Laptop-Deals',
		displayOptions: show(['category']),
		description: 'Or one listing link on the MSI store',
		routing: { request: { body: { url: TEXT } } },
	},
	{
		displayName: 'Additional Options',
		name: 'msiCategoryOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['category']),
		options: [
			{
				displayName: 'Filter IDs',
				name: 'msiCategoryFilters',
				type: 'string',
				default: '',
				placeholder: '158',
				description:
					"The store's filter IDs from the filters of an earlier answer for the same listing, comma-separated, up to 20; several IDs narrow the listing as the store does. IDs the store did not apply come back as unmatched.",
				routing: { request: { body: { filters: IDS } } },
			},
			...listingOptions('msiCategory', 60),
		],
	},

	// -- Get Product --
	{
		displayName: 'Product ID',
		name: 'msiProductId',
		type: 'string',
		default: '',
		placeholder: '2134',
		displayOptions: show(['product']),
		description:
			"The store's product ID from Search Products, Get Category or Get Suggestions (the SKU_2134 form works too), given instead of a URL",
		routing: { request: { body: { id: TEXT } } },
	},
	{
		displayName: 'Product URL',
		name: 'msiProductUrl',
		type: 'string',
		default: '',
		placeholder: 'https://us-store.msi.com/MAG-271QPX-QD-OLED',
		displayOptions: show(['product']),
		description: 'Or one product link on the MSI store',
		routing: { request: { body: { url: TEXT } } },
	},

	// -- Get Reviews --
	{
		displayName: 'Product ID',
		name: 'msiReviewsId',
		type: 'string',
		required: true,
		default: '',
		placeholder: '2134',
		displayOptions: show(['reviews']),
		description: "The store's product ID from Search Products, Get Category or Get Product",
		routing: { request: { body: { id: '={{ String($value).trim() }}' } } },
	},
	{
		displayName: 'Additional Options',
		name: 'msiReviewsOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['reviews']),
		options: [
			{
				displayName: 'Page',
				name: 'msiReviewsPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 200 },
				description: 'Page of reviews, 1 to 200, 3 reviews a page',
				routing: { request: { body: { page: '={{ $value || undefined }}' } } },
			},
		],
	},

	// -- Get Suggestions --
	{
		displayName: 'Query',
		name: 'msiSuggestionsQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'stealth',
		displayOptions: show(['suggestions']),
		description: "The first letters or words of a product name, as typed into the store's search box, up to 100 characters",
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
];
