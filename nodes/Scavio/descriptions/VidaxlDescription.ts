import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['vidaxl'], operation, ...extra },
});

// vidaXL, the online home, garden and furniture store. 3 operations, 1 credit each; credits_used is the truth.
// Storefronts (VX_COUNTRIES): gb (vidaxl.co.uk, GBP, default, not sent), ie (vidaxl.ie, EUR), au (vidaxl.com.au, AUD)
// and ae (en.vidaxl.ae, AED), each with its own range and prices. One backend time constant, TIME "Usually 3 to 15 s;
// allow 60 s.", so every request timeout is 60 s. Search Products and Get Category: 30 items a page (VX_PER_PAGE),
// Page 1 to 400 (VX_MAX_PAGE), sorts VX_SORTS (recommended = the site's own order, not sent), Filters sent as
// {key: value or [values]} (key = facets[].key, free text such as colourText, materialText or brand; one row per
// value, rows with the same key become an array, a value is sent whole, never split on commas; at most 5 keys and 10
// values each), Category ID (search only: the Categories filter; on Get Category it is the lookup itself), Min / Max
// Price in the storefront's currency (0 = not sent). Get Category: category_id or url, exactly one. Get Product: ean
// (EAN-13) or url, exactly one. Listing items carry the 30-day lowest price but no saving line; the product carries
// both. The backend checks the rest (EAN check digit, link forms, a link's storefront agreeing with Country; refused
// inputs: 400, not charged). A page past the last, an unknown category or an EAN the storefront does not sell is a
// charged 404.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 60000, body: {} },
});

const SITE =
	'vidaXL, the online home, garden and furniture store. Scavio is not affiliated with vidaXL.';
const CREDITS =
	'Costs 1 credit. Failed calls and refused inputs are not charged; a not-found is charged.';
const MARKETS =
	'Storefronts: the United Kingdom in GBP (default), Ireland in EUR, Australia in AUD and the United Arab Emirates in AED, each with its own range and prices (never a conversion); an item one storefront sells can be missing on another. A link sets the storefront by itself.';
const PRICES =
	"Prices are as shown on vidaXL in the storefront's currency, with the figure the site prints struck through as the lowest price in the last 30 days where it shows one. Savings are never computed.";
const TIME = 'Usually 3 to 15 seconds; allow up to 60 seconds.';
const ITEM =
	"EAN, SKU, product group, name, link, image, price and the 30-day lowest price as shown, the site's labels (e.g. New lower price), the unit price line, the variation chips, each colour swatch with its own EAN, link and price, and the category trail";
const LISTING_RETURNS = `Returns the store, country, currency, site, the page type, the listing name, category ID, link, page, items per page, sort and its label, the filters sent, the site's total, page count, count, whether there is a next page, the items (${ITEM}), the site's filters with their counts (each with the request field its values go in and its key), the span of the site's price filter and notes.`;
const LISTING_LIMITS =
	"Up to 30 items a page and at most 400 pages; the total is the site's own count of matching items. Send an item's EAN to Get Product for the specifications, the You save line where shown, every variant's EAN and the stock status per variant.";

const TEXT = '={{ String($value).trim() || undefined }}';
// Filters: one {name, value} row per value of the fixed collection, sent as {name: value} or {name: [values]} when a
// name repeats. Each value is sent whole (never split on commas); rows with an empty name or value are dropped.
const FILTER_ROWS =
	'={{ (() => { const rows = (($value && $value.filter) || []).map((r) => ({ name: String(r.name ?? "").trim(), value: String(r.value ?? "").trim() })).filter((r) => r.name && r.value); if (!rows.length) return undefined; const out = rows.reduce((acc, r) => { acc[r.name] = (acc[r.name] || []).concat([r.value]); return acc; }, {}); Object.keys(out).forEach((k) => { if (out[k].length === 1) out[k] = out[k][0]; }); return out; })() }}';

type ListingOp = 'search' | 'category';

/** The paging, sort and filter options of one listing operation. */
function listingOptions(op: ListingOp, name: string): INodeProperties {
	const categoryId: INodeProperties[] =
		op === 'search'
			? [
					{
						displayName: 'Category ID',
						name: 'categoryId',
						type: 'string',
						default: '',
						placeholder: '721',
						description:
							"A category ID as the Categories filter's values of an earlier answer give it (e.g. 721 for Pots & Planters): the search within that category",
						routing: { request: { body: { category_id: TEXT } } },
					},
				]
			: [];
	return {
		displayName: 'Additional Options',
		name,
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show([op]),
		options: [
			...categoryId,
			{
				displayName: 'Filters',
				name: 'filters',
				type: 'fixedCollection',
				typeOptions: { multipleValues: true },
				placeholder: 'Add Filter',
				default: {},
				description:
					"Up to 5 filters with up to 10 values each, one value per row (rows with the same key are sent together and match any of their values), each exactly as an earlier answer's filters give it",
				options: [
					{
						displayName: 'Filter',
						name: 'filter',
						values: [
							{
								displayName: 'Key',
								name: 'name',
								type: 'string',
								default: '',
								placeholder: 'colourText',
								description:
									"The filter key as an earlier answer's filters give it, such as colourText, materialText, brand, quantityText, shapeText or instrumentTypeText",
							},
							{
								displayName: 'Value',
								name: 'value',
								type: 'string',
								default: '',
								placeholder: 'Light Grey',
								description:
									"One value as that filter's values give it, kept whole even when it contains a comma, such as Light Grey, Polyester or 2",
							},
						],
					},
				],
				routing: { request: { body: { filters: FILTER_ROWS } } },
			},
			{
				displayName: 'Max Price',
				name: 'maxPrice',
				type: 'number',
				default: 0,
				typeOptions: { minValue: 0, numberPrecision: 2 },
				description: "Highest price in the storefront's currency (0 = no limit)",
				routing: { request: { body: { max_price: '={{ $value > 0 ? $value : undefined }}' } } },
			},
			{
				displayName: 'Min Price',
				name: 'minPrice',
				type: 'number',
				default: 0,
				typeOptions: { minValue: 0, numberPrecision: 2 },
				description: "Lowest price in the storefront's currency (0 = no limit)",
				routing: { request: { body: { min_price: '={{ $value > 0 ? $value : undefined }}' } } },
			},
			{
				displayName: 'Page',
				name: 'page',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 400 },
				description: 'Page number, 1 to 400; 30 items a page',
				routing: { request: { body: { page: '={{ $value > 1 ? $value : undefined }}' } } },
			},
			{
				displayName: 'Sort',
				name: 'sort',
				type: 'options',
				default: 'recommended',
				options: [
					{ name: 'A to Z', value: 'a_to_z' },
					{ name: 'Best Selling', value: 'best_selling' },
					{ name: 'Newest', value: 'newest' },
					{ name: 'Price: High to Low', value: 'price_desc' },
					{ name: 'Price: Low to High', value: 'price_asc' },
					{ name: 'Recommended', value: 'recommended' },
					{ name: 'Z to A', value: 'z_to_a' },
				],
				description:
					"The site's own order (Recommended, the default), best selling, newest, name or price",
				routing: {
					request: { body: { sort: '={{ $value === "recommended" ? undefined : $value }}' } },
				},
			},
		],
	};
}

export const vidaxlOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['vidaxl'] } },
		options: [
			{
				name: 'Get Category',
				value: 'category',
				action: 'Get a vidaxl category',
				description: `One vidaXL category (e.g. Sofas, Pots & Planters, Furniture) by its ID or link: the items it lists, sorted by the site's own order (default), best selling, newest, name or price, optionally narrowed by the site's own filters (colour, material, brand, type, quantity, style) and a price range. ${LISTING_RETURNS} Sub-categories are the Categories filter's values (send one as the category ID). ${LISTING_LIMITS} An unknown category, or a page past the last, is a charged not-found. ${MARKETS} ${PRICES} ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/vidaxl/category'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a vidaxl product',
				description: `One vidaXL item by EAN or link. Returns the store, country, currency, site, EAN, SKU, product group, name, link, brand, colour, price, the 30-day lowest price and the site's You save line as shown, the tax line, the unit price line, the site's product status and in-stock flag, the site's labels (e.g. Less than 3 left), condition, the delivery time in days and return period the page states, the Specifications list, features, the category trail, categories, images, the item's options (colour, size, quantity in package), the site's variant count and every variant with its own EAN, options and the storefront's stock status, and notes. Each variant's price is its own call (send its EAN). Ratings and reviews are not returned (the site shows none). An EAN the storefront does not sell is a charged not-found. ${MARKETS} ${PRICES} ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/vidaxl/product'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search vidaxl products',
				description: `One page of vidaXL search results for keywords (a kind of item, a material, a colour, a size or an EAN), sorted by the site's own order (default), best selling, newest, name or price, optionally narrowed by category, price range or the site's own filters (colour, material, brand, type, quantity, shape). ${LISTING_RETURNS} ${LISTING_LIMITS} Where the site opens one of its categories for a keyword (e.g. sofa), the answer is that category's list with the page type category. A search that matches nothing is an empty answer (charged). ${MARKETS} ${PRICES} ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/vidaxl/search'),
			},
		],
		default: 'search',
	},
];

export const vidaxlFields: INodeProperties[] = [
	{
		displayName: 'Country',
		name: 'vidaxlCountry',
		type: 'options',
		default: 'gb',
		options: [
			{ name: 'Australia (AUD)', value: 'au' },
			{ name: 'Ireland (EUR)', value: 'ie' },
			{ name: 'United Arab Emirates (AED)', value: 'ae' },
			{ name: 'United Kingdom (GBP)', value: 'gb' },
		],
		displayOptions: show(['search', 'category', 'product']),
		description:
			"The storefront: the United Kingdom in GBP (default), Ireland in EUR, Australia in AUD or the United Arab Emirates in AED, each with its own range and prices. With a link, the link's storefront is used and must agree with it.",
		routing: { request: { body: { country: '={{ $value === "gb" ? undefined : $value }}' } } },
	},

	// -- Search Products --
	{
		displayName: 'Keywords',
		name: 'vidaxlSearchQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'planter',
		displayOptions: show(['search']),
		description:
			"Keywords as typed in the site's search box: a kind of item, a material, a colour, a size or an EAN, e.g. planter, garden bench or 8721364635661",
		routing: { request: { body: { query: TEXT } } },
	},
	listingOptions('search', 'vidaxlSearchOptions'),

	// -- Get Category --
	{
		displayName: 'Look Up By',
		name: 'vidaxlCategoryMode',
		type: 'options',
		default: 'categoryId',
		options: [
			{ name: 'Category ID', value: 'categoryId' },
			{ name: 'Link', value: 'url' },
		],
		displayOptions: show(['category']),
		description: 'A category ID, or a category link',
	},
	{
		displayName: 'Category ID',
		name: 'vidaxlCategoryId',
		type: 'string',
		required: true,
		default: '',
		placeholder: '460',
		displayOptions: show(['category'], { vidaxlCategoryMode: ['categoryId'] }),
		description:
			"A category ID as a category link (/g/ and the ID), a product's category trail or the Categories filter's values of an earlier answer give it, e.g. 460 for Sofas, 721 for Pots & Planters or 436 for Furniture",
		routing: { request: { body: { category_id: TEXT } } },
	},
	{
		displayName: 'Link',
		name: 'vidaxlCategoryUrl',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'https://www.vidaxl.co.uk/g/460/sofas',
		displayOptions: show(['category'], { vidaxlCategoryMode: ['url'] }),
		description:
			"A vidaXL category link on one of the four storefronts (the link's storefront is used)",
		routing: { request: { body: { url: TEXT } } },
	},
	listingOptions('category', 'vidaxlCategoryOptions'),

	// -- Get Product --
	{
		displayName: 'Look Up By',
		name: 'vidaxlProductMode',
		type: 'options',
		default: 'ean',
		options: [
			{ name: 'EAN', value: 'ean' },
			{ name: 'Product Link', value: 'url' },
		],
		displayOptions: show(['product']),
		description: 'An EAN, or a product link',
	},
	{
		displayName: 'EAN',
		name: 'vidaxlEan',
		type: 'string',
		required: true,
		default: '',
		placeholder: '8721364635661',
		displayOptions: show(['product'], { vidaxlProductMode: ['ean'] }),
		description:
			"An EAN-13 as an item's EAN, a colour swatch's EAN or a variant's EAN from an earlier answer gives it, looked up on the storefront chosen in Country",
		routing: { request: { body: { ean: TEXT } } },
	},
	{
		displayName: 'Product URL',
		name: 'vidaxlProductUrl',
		type: 'string',
		required: true,
		default: '',
		placeholder:
			'https://www.vidaxl.co.uk/e/vidaxl-2-seater-folding-sofa-bed-black-124-x-71-x-78-cm-fabric/8721364635661.html',
		displayOptions: show(['product'], { vidaxlProductMode: ['url'] }),
		description:
			"A vidaXL product link as an item's link from a listing gives it (the link's storefront is used)",
		routing: { request: { body: { url: TEXT } } },
	},
];
