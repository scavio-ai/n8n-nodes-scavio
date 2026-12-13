import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['canadacomputers'], operation, ...extra },
});

// Canada Computers & Electronics' own online store (PC components, graphics cards, laptops, monitors, networking).
// 3 operations, 1 credit each; credits_used is the truth. Canada only, CAD; Language en (default, not sent) or fr. No
// Country field: the backend takes only ca, its default. One backend time constant, TIME "Usually 2 to 30 s; allow
// 180 s.", so every request timeout is 180 s. Search Products and Get Category: 12 items a page (CC_PAGE_SIZE), Page 1
// to 500 (CC_MAX_PAGE), sorts CC_SORTS (best_match = default, not sent), Filters up to 8 ids (CC_MAX_FILTERS)
// comma-separated from facets[].values[].id (the backend splits a comma-separated string only before a key=, so values
// with commas survive), Min / Max Price 0 to 100000 in CAD (CC_PRICE_MAX; 0 = not sent). Search Category is a
// categories[].value path ("Name|id>Name|id"). Get Category takes an id or a category link; Get Product a Product URL or
// an ID (the URL wins); with a link the link's language is used and Language must agree with it. The backend checks
// these (refused inputs: 400, not charged). An unknown category or product ID is a charged 404.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 180000, body: {} },
});

const SITE = "Canada Computers' own online store. Scavio is not affiliated with Canada Computers & Electronics.";
const CREDITS = 'Costs 1 credit. Failed calls and refused inputs are not charged; a not-found is charged.';
const MARKET =
	'Canada only, prices in CAD, in English (default) or French (French names, descriptions and filter values).';
const PRICES =
	'Prices are as shown by Canada Computers to a visitor who is not signed in: the price, the struck regular price and the saving it shows. Savings are never computed. A member deal shows its member price only after sign-in: the member deal is flagged and its member price is never returned.';
const TIME = 'Usually 2 to 30 seconds; allow up to 180 seconds.';
const ITEM =
	"ID, item code, name, link, summary, image, price, regular price, saving and saving percentage as shown, starting-at flag, clearance, open box, member deal flag, member price badge, in-store-only flag, in-store saving, coupon, promotion text, rating and count, free shipping, the online and in-store availability flags and messages as shown, available-for-order, preorder, backorder and special order flags, per-customer limit";
const LISTING =
	"the sort, the filters and price range applied, page, page count, items a page, Canada Computers' total, count, the items (" +
	ITEM +
	'), every filter with its value counts, price-band counts and the sorts';

const TEXT = '={{ String($value).trim() || undefined }}';

const listingOptions = (prefix: string): INodeProperties['options'] => [
	{
		displayName: 'Filters',
		name: `${prefix}Filters`,
		type: 'string',
		default: '',
		placeholder: 'brand=ASUS,currentOffers=On Sale',
		description:
			"Up to 8 filter IDs, comma-separated, as the filter values of an earlier answer list them (their ID), e.g. brand=ASUS, currentOffers=On Sale, customerReviews=4 & Up or stockAvailability=Ottawa|OD (shown in stock at that store). Several values of one filter match any of them; values of different filters narrow the results the way Canada Computers' own filter panel does.",
		routing: { request: { body: { filters: TEXT } } },
	},
	{
		displayName: 'Max Price',
		name: `${prefix}MaxPrice`,
		type: 'number',
		default: 0,
		typeOptions: { minValue: 0, maxValue: 100000 },
		description: "Highest price in CAD (Canada Computers' own price filter), 0 for none",
		routing: { request: { body: { price_max: '={{ $value > 0 ? $value : undefined }}' } } },
	},
	{
		displayName: 'Min Price',
		name: `${prefix}MinPrice`,
		type: 'number',
		default: 0,
		typeOptions: { minValue: 0, maxValue: 100000 },
		description: "Lowest price in CAD (Canada Computers' own price filter), 0 for none",
		routing: { request: { body: { price_min: '={{ $value > 0 ? $value : undefined }}' } } },
	},
	{
		displayName: 'Page',
		name: `${prefix}Page`,
		type: 'number',
		default: 1,
		typeOptions: { minValue: 1, maxValue: 500 },
		description: 'Page number, 1 to 500 (12 items a page)',
		routing: { request: { body: { page: '={{ $value > 1 ? $value : undefined }}' } } },
	},
	{
		displayName: 'Sort',
		name: `${prefix}Sort`,
		type: 'options',
		default: 'best_match',
		options: [
			{ name: 'Best Match', value: 'best_match' },
			{ name: 'Best Rating', value: 'best_rating' },
			{ name: 'Best Selling', value: 'best_selling' },
			{ name: 'Most Reviews', value: 'most_reviews' },
			{ name: 'Price: High to Low', value: 'price_desc' },
			{ name: 'Price: Low to High', value: 'price_asc' },
		],
		description: "Canada Computers' best match order (default) or another sort of its own sort menu",
		routing: { request: { body: { sort: '={{ $value === "best_match" ? undefined : $value }}' } } },
	},
];

export const canadacomputersOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['canadacomputers'] } },
		options: [
			{
				name: 'Get Category',
				value: 'category',
				action: 'Get a canada computers store category',
				description: `One page of 12 items of a Canada Computers store category by its ID (e.g. 914 graphics cards, 1291 internal SSDs) or link, with the same sorts, filters and price range as Search Products. Returns the store, country, language, currency, category, ${LISTING}, the category path, its subcategories with counts and notes. An unknown category is a charged 404. Send an item's link or ID to Get Product for the units shown online and at each store. ${MARKET} ${PRICES} ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/canadacomputers/category'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a canada computers store product',
				description: `One Canada Computers product page by its link or ID. Returns the store, country, language, currency, ID, item code, part number, GTIN, name, title, link, brand, category and category path, badge, member deal flag (its member price is never returned), price, the saving and sale end the page shows, open box status and the open box or new listing of the same item with its ID, link and price, condition, stock state, delivery status, free shipping, rating with its star distribution, protection plans with prices, return and warranty periods, specs, weight, images, the units shown online and at each of the 42 stores (store, code, province, address, today's and tomorrow's hours; the exact figure, empty when the page shows a capped figure, and the figure exactly as shown, e.g. 10+) and notes. Review texts are not returned. An unknown ID is a charged 404. ${MARKET} ${PRICES} ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/canadacomputers/product'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search canada computers store products',
				description: `One page of 12 items of Canada Computers' own store search for the words typed, in its best match order or by best selling, rating, price or review count, narrowed by its own filters (brand, current offers such as on sale, clearance or open box, in stock at a given store, rating, specs), a price range or a category. Returns the store, country, language, currency, query, category, no match (true when Canada Computers matches nothing for the words, with no items), ${LISTING}, the category path, the categories of the results with counts and notes. Send an item's link or ID to Get Product for the units shown online and at each store. ${MARKET} ${PRICES} ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/canadacomputers/search'),
			},
		],
		default: 'search',
	},
];

export const canadacomputersFields: INodeProperties[] = [
	{
		displayName: 'Language',
		name: 'canadacomputersLanguage',
		type: 'options',
		default: 'en',
		options: [
			{ name: 'English', value: 'en' },
			{ name: 'French', value: 'fr' },
		],
		displayOptions: show(['search', 'category', 'product']),
		description:
			'The store in English (default) or French; prices are in CAD in both. With a category or product link, the link\'s language is used and must agree with it.',
		routing: { request: { body: { language: '={{ $value === "en" ? undefined : $value }}' } } },
	},

	// -- Search Products --
	{
		displayName: 'Query',
		name: 'canadacomputersQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'rtx 5070',
		displayOptions: show(['search']),
		description: "Search words, as typed in Canada Computers' own store search (e.g. rtx 5070, nvme ssd, ryzen 7 9800x3d)",
		routing: { request: { body: { query: TEXT } } },
	},
	{
		displayName: 'Additional Options',
		name: 'canadacomputersSearchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['search']),
		options: [
			{
				displayName: 'Category',
				name: 'canadacomputersSearchCategory',
				type: 'string',
				default: '',
				placeholder: 'Graphics Cards|914',
				description:
					'Narrow the search to a category: the value of one of the categories of an earlier search answer, e.g. Graphics Cards|914 or Graphics Cards|914>Desktop Graphics Cards|915',
				routing: { request: { body: { category: TEXT } } },
			},
			...(listingOptions('canadacomputersSearch') ?? []),
		],
	},

	// -- Get Category --
	{
		displayName: 'Category',
		name: 'canadacomputersCategory',
		type: 'string',
		required: true,
		default: '',
		placeholder: '914',
		displayOptions: show(['category']),
		description:
			'A category ID as the categories, subcategories or category path of an earlier answer give it (e.g. 914 graphics cards, 1291 internal SSDs) or a Canada Computers category link such as https://www.canadacomputers.com/en/914/graphics-cards (the language is read from the link)',
		routing: { request: { body: { category: TEXT } } },
	},
	{
		displayName: 'Additional Options',
		name: 'canadacomputersCategoryOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['category']),
		options: listingOptions('canadacomputersCategory'),
	},

	// -- Get Product --
	{
		displayName: 'Product URL',
		name: 'canadacomputersProductUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.canadacomputers.com/en/powered-by-nvidia/268300/asus-prime-geforce-rtx-5070-12gb-gddr7-graphics-card-prime-rtx5070-12g.html',
		displayOptions: show(['product']),
		description: "A Canada Computers product link as an item's link from Search Products or Get Category gives it. The language is read from the link.",
		routing: { request: { body: { url: TEXT } } },
	},
	{
		displayName: 'Product ID',
		name: 'canadacomputersProductId',
		type: 'string',
		default: '',
		placeholder: '268300',
		displayOptions: show(['product']),
		description: "Or a Canada Computers product ID as an item's ID gives it (the number in its product links), looked up in the store of Language, given instead of a URL",
		routing: { request: { body: { id: TEXT } } },
	},
];
