import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['waterstones'], operation, ...extra },
});

// Waterstones (www.waterstones.com), the UK bookseller. 5 operations, 1 credit each; credits_used is the truth. One
// market, the United Kingdom in GBP: no Country field (the backend takes only gb, its default). One backend time
// constant, TIME "Usually 3 to 20 s; allow 60 s.", so every request timeout is 60 s. Search Products and Get Category:
// 24 items a page (WS_PER_PAGE), Page 1 to 100 (WS_MAX_PAGE), sorts WS_SORTS (relevance = search default, not sent) and
// CATEGORY_SORTS (bestselling = default, not sent), filters sent back from the facets: Format (a name or a format ID),
// Category ID and Publisher ID (search and collections only; a category page refuses them with a 400), Facet IDs (up to
// 5, WS_MAX_FACETS, sent as a list: one per line or comma-separated), Min / Max Price (whole pounds, 0 to 5000), Min
// Rating 1 to 5. Where the site shows "2400 items", total is empty and total_label carries the text: the most the site
// lists for one listing, never a count. Get Category: exactly one of category, collection or url. Get Product: isbn or
// url (both is a 400). Get Bookshops: a location (the 10 nearest) or the A-Z directory by Page 1 to 30 (page with a
// location is a 400, so Page shows only without one). Get Bookshop: shop (a shop name or link; the backend reads a
// link sent as shop). The backend checks the rest (refused inputs: 400, not charged). A page past the last, an unknown
// ISBN, category, collection or shop is a charged 404.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 60000, body: {} },
});

const SITE =
	'Waterstones, the UK bookseller: books, stationery, games and gifts. Scavio is not affiliated with Waterstones.';
const CREDITS =
	'Costs 1 credit. Failed calls and refused inputs are not charged; a not-found is charged.';
const MARKET = 'One market: the United Kingdom, prices in GBP.';
const PRICES =
	'Prices are as shown on waterstones.com: the price and, where the site prints them, the RRP and its "Save" line. Savings are never computed.';
const TIME = 'Usually 3 to 20 seconds; allow up to 60 seconds.';
const ITEM =
	"ISBN, product ID, title, link, authors with their links, image, price and RRP as shown, format, the card's stock label as shown (e.g. In stock online, Pre-order) and the stars shown (in half stars)";
const LISTING_RETURNS = `Returns the store, country, currency, site, the page type, the listing name, link, page, items per page, sort, the filters sent and the filters the page shows as applied, total, total label, page count, count, whether there is a next page, the items (${ITEM}), the site's filters (each with the request field its values go in) and notes.`;
const LISTING_LIMITS =
	'Up to 24 items a page and at most 100 pages. The total is the site\'s own count where it is below 2400; where the site shows "2400 items", the total is empty and the total label carries the text as shown: that is the most the site lists for one listing, not a count of matching items. The site shows no counts on its filters. Send an item\'s ISBN to Get Product for the full detail.';

const TEXT = '={{ String($value).trim() || undefined }}';
const LIST =
	'={{ (() => { const a = String($value ?? "").split(/[\\s,|]+/).map((s) => s.trim()).filter(Boolean); return a.length ? a : undefined; })() }}';

const SORTS = [
	{ name: 'Bestselling', value: 'bestselling' },
	{ name: 'Price: High to Low', value: 'price_desc' },
	{ name: 'Price: Low to High', value: 'price_asc' },
	{ name: 'Publication Date: Newest First', value: 'pub_date_desc' },
	{ name: 'Publication Date: Oldest First', value: 'pub_date_asc' },
	{ name: 'Rating', value: 'rating' },
];

type ListingOp = 'search' | 'category';

/** The paging, sort and filter options of one listing operation. */
function listingOptions(op: ListingOp, name: string): INodeProperties {
	const dflt = op === 'search' ? 'relevance' : 'bestselling';
	const idNote =
		op === 'search' ? '' : ' (collections only: a category page refuses it; send the sub-category itself as the category)';
	return {
		displayName: 'Additional Options',
		name,
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show([op]),
		options: [
			{
				displayName: 'Category ID',
				name: 'categoryId',
				type: 'string',
				default: '',
				placeholder: '4899',
				description: `A category ID as the Category filter's values of an earlier answer give it (e.g. 4899 Fiction, 4972 Non-Fiction, 2602 Children's)${idNote}`,
				routing: { request: { body: { category_id: TEXT } } },
			},
			{
				displayName: 'Facet IDs',
				name: 'facets',
				type: 'string',
				default: '',
				placeholder: '732',
				description:
					"Up to 5 filter IDs, one per line or comma-separated, as the values of the site's other filters in an earlier answer give them (e.g. 732 Signed Edition and 733 Exclusive Edition under Edition type, 352 French under Language, 499 Ages 9-12 under Interest age / level)",
				routing: { request: { body: { facets: LIST } } },
			},
			{
				displayName: 'Format',
				name: 'format',
				type: 'string',
				default: '',
				placeholder: 'paperback',
				description:
					"Paperback, hardback, board_book, spiral_bound, game, vinyl, calendar, cards, or a format ID as the Format filter's values of an earlier answer give it",
				routing: { request: { body: { format: TEXT } } },
			},
			{
				displayName: 'Max Price',
				name: 'maxPrice',
				type: 'number',
				default: 0,
				typeOptions: { minValue: 0, maxValue: 5000, numberPrecision: 0 },
				description: 'Highest price in whole pounds (0 = no limit)',
				routing: { request: { body: { max_price: '={{ $value > 0 ? $value : undefined }}' } } },
			},
			{
				displayName: 'Min Price',
				name: 'minPrice',
				type: 'number',
				default: 0,
				typeOptions: { minValue: 0, maxValue: 5000, numberPrecision: 0 },
				description: 'Lowest price in whole pounds (0 = no limit)',
				routing: { request: { body: { min_price: '={{ $value > 0 ? $value : undefined }}' } } },
			},
			{
				displayName: 'Min Rating',
				name: 'minRating',
				type: 'options',
				default: 4,
				options: [
					{ name: '1 Star and Up', value: 1 },
					{ name: '2 Stars and Up', value: 2 },
					{ name: '3 Stars and Up', value: 3 },
					{ name: '4 Stars and Up', value: 4 },
					{ name: '5 Stars', value: 5 },
				],
				description: "Only items rated that many stars and up, as the site's Review ratings filter",
				routing: { request: { body: { min_rating: '={{ $value }}' } } },
			},
			{
				displayName: 'Page',
				name: 'page',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 100 },
				description: 'Page number, 1 to 100; 24 items a page',
				routing: { request: { body: { page: '={{ $value > 1 ? $value : undefined }}' } } },
			},
			{
				displayName: 'Publisher ID',
				name: 'publisherId',
				type: 'string',
				default: '',
				placeholder: '271',
				description: `A publisher ID as the Publisher filter's values of an earlier answer give it${idNote}`,
				routing: { request: { body: { publisher_id: TEXT } } },
			},
			{
				displayName: 'Sort',
				name: 'sort',
				type: 'options',
				default: dflt,
				options:
					op === 'search'
						? [
								SORTS[0],
								SORTS[1],
								SORTS[2],
								SORTS[3],
								SORTS[4],
								SORTS[5],
								{ name: 'Relevance', value: 'relevance' },
							]
						: SORTS,
				description:
					op === 'search'
						? 'Relevance (default), bestselling, price, rating or publication date'
						: 'Bestselling (default), price, rating or publication date',
				routing: {
					request: { body: { sort: `={{ $value === "${dflt}" ? undefined : $value }}` } },
				},
			},
		],
	};
}

export const waterstonesOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['waterstones'] } },
		options: [
			{
				name: 'Get Bookshop',
				value: 'bookshop',
				action: 'Get a waterstones bookshop',
				description: `One Waterstones bookshop by its name or link. Returns the store, country, site, shop name and ID, name, link, address, latitude and longitude, facilities, the opening line for today or tomorrow as shown, the opening times the shop page lists for the coming days (about two and a half weeks ahead: day, date as shown, opens and closes as shown, whether closed, and the site's note for special days such as Christmas Eve), the shop's own published phone number and notes. Stock per shop is not returned. An unknown shop is a charged not-found. ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/waterstones/bookshop'),
			},
			{
				name: 'Get Bookshops',
				value: 'bookshops',
				action: 'Get waterstones bookshops',
				description: `Waterstones bookshops near a town, city or postcode (the 10 nearest as the site's shop finder lists them, with the distance it shows in miles), or the site's A-Z shop directory a page at a time. Returns the store, country, site, location, page, page count, whether there is a next page, count, the shops (shop name, name, link, address, distance in miles, the opening line for today or tomorrow as shown, facilities such as Café, Step-free access, Wi-Fi, Toilets) and notes. Send a shop name to Get Bookshop for its opening times and phone. ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/waterstones/bookshops'),
			},
			{
				name: 'Get Category',
				value: 'category',
				action: 'Get a waterstones category',
				description: `One Waterstones category (e.g. Science Fiction, Food and Drink, Children's) or collection (e.g. Signed & Special Editions, Great Book Deals) by its path, name or link: the items it lists, sorted by bestselling (default), price, rating or publication date, optionally narrowed by the site's own filters (format, price, rating and its other filters; a collection also category and publisher), with a category's sub-categories. ${LISTING_RETURNS} A category also returns its sub-categories (send one as the category). ${LISTING_LIMITS} A collection shows no total. An unknown category or collection, or a page past the last, is a charged not-found. ${MARKET} ${PRICES} ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/waterstones/category'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a waterstones product',
				description: `One Waterstones item by ISBN / EAN or link. Returns the store, country, currency, site, ISBN, product ID, name, the title as shown, link, format, contributors with their roles (author, illustrator, translator ...), publisher, publication date, pages, language, dimensions in mm, weight in grams, price, RRP and "Save" line as shown, availability, whether it can be ordered, the stock and dispatch labels shown beside the price (a figure such as 10+ as shown), the stars shown (in half stars) and review count shown, the site's subject categories and category paths, images, the site's own search for the title's other formats and editions, and notes. Review texts and stock per shop are not returned. An unknown ISBN is a charged not-found. ${MARKET} ${PRICES} ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/waterstones/product'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search waterstones products',
				description: `One page of Waterstones search results for keywords (a title, an author, a subject or an ISBN), sorted by relevance (default), bestselling, price, rating or publication date, optionally narrowed by the site's own filters (format, category, publisher, price, rating, age, language, edition type). ${LISTING_RETURNS} ${LISTING_LIMITS} An ISBN or an exact title can open one item's page: the page type is product and the items hold that one item. A search that matches nothing is an empty answer with the page type no_results (charged). ${MARKET} ${PRICES} ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/waterstones/search'),
			},
		],
		default: 'search',
	},
];

export const waterstonesFields: INodeProperties[] = [
	// -- Search Products --
	{
		displayName: 'Keywords',
		name: 'waterstonesSearchQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'dune',
		displayOptions: show(['search']),
		description:
			"Keywords as typed in the site's search box, up to 15 words: a title, an author, a subject or an ISBN, e.g. dune, terry pratchett or 9780340960196",
		routing: { request: { body: { query: TEXT } } },
	},
	listingOptions('search', 'waterstonesSearchOptions'),

	// -- Get Category --
	{
		displayName: 'Look Up By',
		name: 'waterstonesCategoryMode',
		type: 'options',
		default: 'category',
		options: [
			{ name: 'Category Path', value: 'category' },
			{ name: 'Collection', value: 'collection' },
			{ name: 'Link', value: 'url' },
		],
		displayOptions: show(['category']),
		description: 'A category path, a collection, or a category or collection link',
	},
	{
		displayName: 'Category Path',
		name: 'waterstonesCategory',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'fiction/science-fiction-fantasy-horror/science-fiction',
		displayOptions: show(['category'], { waterstonesCategoryMode: ['category'] }),
		description:
			"A category path as the site's category links name it, e.g. fiction/crime-thrillers-mystery, non-fiction/food-drink or childrens-teenage-education; a product's category paths and a category's sub-categories give them",
		routing: { request: { body: { category: TEXT } } },
	},
	{
		displayName: 'Collection',
		name: 'waterstonesCollection',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'special-editions',
		displayOptions: show(['category'], { waterstonesCategoryMode: ['collection'] }),
		description:
			'A collection as its link names it, e.g. special-editions (Signed & Special Editions) or great-book-deals',
		routing: { request: { body: { collection: TEXT } } },
	},
	{
		displayName: 'Link',
		name: 'waterstonesCategoryUrl',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'https://www.waterstones.com/campaign/special-editions',
		displayOptions: show(['category'], { waterstonesCategoryMode: ['url'] }),
		description: 'A Waterstones category or collection link',
		routing: { request: { body: { url: TEXT } } },
	},
	listingOptions('category', 'waterstonesCategoryOptions'),

	// -- Get Product --
	{
		displayName: 'Look Up By',
		name: 'waterstonesProductMode',
		type: 'options',
		default: 'isbn',
		options: [
			{ name: 'ISBN', value: 'isbn' },
			{ name: 'Product Link', value: 'url' },
		],
		displayOptions: show(['product']),
		description: 'An ISBN / EAN, or a product link',
	},
	{
		displayName: 'ISBN',
		name: 'waterstonesIsbn',
		type: 'string',
		required: true,
		default: '',
		placeholder: '9780340960196',
		displayOptions: show(['product'], { waterstonesProductMode: ['isbn'] }),
		description:
			"An ISBN-13 or EAN-13 as an item's ISBN from a listing gives it (hyphens allowed), or an ISBN-10",
		routing: { request: { body: { isbn: TEXT } } },
	},
	{
		displayName: 'Product URL',
		name: 'waterstonesProductUrl',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'https://www.waterstones.com/book/dune/frank-herbert/9780340960196',
		displayOptions: show(['product'], { waterstonesProductMode: ['url'] }),
		description: "A Waterstones product link as an item's link from a listing gives it",
		routing: { request: { body: { url: TEXT } } },
	},

	// -- Get Bookshops --
	{
		displayName: 'Location',
		name: 'waterstonesLocation',
		type: 'string',
		default: '',
		placeholder: 'Leeds',
		displayOptions: show(['bookshops']),
		description:
			'A town, city or postcode (e.g. Leeds, Piccadilly or EH2 2AN): the 10 nearest shops. Leave empty for the A-Z shop directory.',
		routing: { request: { body: { location: TEXT } } },
	},
	{
		displayName: 'Page',
		name: 'waterstonesDirectoryPage',
		type: 'number',
		default: 1,
		typeOptions: { minValue: 1, maxValue: 30 },
		displayOptions: show(['bookshops'], { waterstonesLocation: [''] }),
		description: 'For the A-Z shop directory (no location): the page, 1 to 30',
		routing: { request: { body: { page: '={{ $value > 1 ? $value : undefined }}' } } },
	},

	// -- Get Bookshop --
	{
		displayName: 'Shop',
		name: 'waterstonesShop',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'leeds-93',
		displayOptions: show(['bookshop']),
		description:
			"A shop name as a shop's name from Get Bookshops gives it (e.g. leeds-93 or edinburgh-west-end), or a Waterstones bookshop link such as https://www.waterstones.com/bookshops/leeds-93",
		routing: { request: { body: { shop: TEXT } } },
	},
];
