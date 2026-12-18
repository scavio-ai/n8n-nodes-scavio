import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['tradera'], operation, ...extra },
});

// Tradera (tradera.com), Sweden's online marketplace for auctions, fixed-price and second-hand items. 3 operations, 1
// credit each; credits_used is the truth. One market, Sweden in SEK, Swedish values as Tradera gives them; Language
// Swedish (default) or English (Tradera's English site: translated titles, the same SEK prices) on every operation. One
// backend time constant, TIME "Usually 1 to 6 s; allow 60 s.", so every request timeout is 60 s. Search Items needs
// Query, Category ID or both; Min Price not above Max Price; a page above 125 is refused (400). Get Item: Item ID or
// Item URL, exactly one (an English link answers in English unless Language says otherwise). The backend checks these
// (refused inputs: 400, not charged). An item Tradera does not have is a charged 404.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 60000, body: {} },
});

const SITE =
	"Tradera (tradera.com), Sweden's online marketplace for auctions, fixed-price and second-hand items. Scavio is not affiliated with Tradera.";
const CHARGE = 'Failed calls and refused inputs are not charged; a not-found is charged.';
const MARKET =
	"Sweden only: prices in SEK, Swedish values (titles, categories, conditions, attributes) as Tradera gives them; English returns Tradera's English site (Tradera's own translated titles, the same SEK prices).";
const PRICES =
	'Prices are as shown on Tradera, in SEK; savings are never computed. The discount rate and the price before the discount are set only where the page shows a discount. Sold prices and ended listings are as shown by Tradera.';
const PRIVACY =
	"Privacy: bidder and buyer data is never returned (no bidder, buyer or winner field; bid counts and amounts only, as shown); private sellers' names are never returned. A private seller is a Tradera member ID, seller type, the town the page shows and the rating average and count; a company seller adds its business name, whether it has a shop and its Tradera shop link. Phone numbers, email addresses and IBANs written into titles and descriptions are replaced with [phone removed] / [email removed] / [iban removed].";
const TIME = 'Usually 1 to 6 seconds; allow up to 60 seconds.';
const ROW =
	'ID, URL, title, category ID, images, item type, active flag, end time, price (the leading bid on an auction with bids, the opening bid on an auction without bids, the fixed price on fixed-price, shop and contact-only items), bid count, buy now (Köp nu) price, discount rate and price before the discount as shown, the sold price where Tradera shows it and seller (type, and the business name on company rows only)';

const TEXT = '={{ String($value).trim() || undefined }}';

const COUNTIES: Array<[string, string]> = [
	['Blekinge', 'blekinge'],
	['Dalarna', 'dalarna'],
	['Gävleborg', 'gavleborg'],
	['Gotland', 'gotland'],
	['Halland', 'halland'],
	['Jämtland', 'jamtland'],
	['Jönköping', 'jonkoping'],
	['Kalmar', 'kalmar'],
	['Kronoberg', 'kronoberg'],
	['Norrbotten', 'norrbotten'],
	['Örebro', 'orebro'],
	['Östergötland', 'ostergotland'],
	['Skåne', 'skane'],
	['Södermanland', 'sodermanland'],
	['Stockholm', 'stockholm'],
	['Uppsala', 'uppsala'],
	['Värmland', 'varmland'],
	['Västerbotten', 'vasterbotten'],
	['Västernorrland', 'vasternorrland'],
	['Västmanland', 'vastmanland'],
	['Västra Götaland', 'vastra_gotaland'],
];

const LANGUAGE_DESCRIPTION =
	"Swedish (Tradera's own site) or English (Tradera's English site: Tradera's own translated titles and category names, the same SEK prices)";

const language = (name: string, operation: string): INodeProperties => ({
	displayName: 'Language',
	name,
	type: 'options',
	default: 'sv',
	options: [
		{ name: 'English', value: 'en' },
		{ name: 'Swedish', value: 'sv' },
	],
	displayOptions: show([operation]),
	description: LANGUAGE_DESCRIPTION,
	routing: { request: { body: { language: '={{ $value === "sv" ? undefined : $value }}' } } },
});

export const traderaOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['tradera'] } },
		options: [
			{
				name: 'Get Categories',
				value: 'categories',
				action: 'Get tradera categories',
				description: `Tradera's own category list: the site, country, language, currency, count (the 34 top categories), total (every category listed), each top category (ID, name, link) with its sub-categories (ID, name, link), each ID to send to Search Items as Category ID, and notes. Deeper categories and the item counts per category come with a search: send a Category ID to Search Items and read its category facets. ${MARKET} ${TIME} ${SITE} ${CHARGE} Costs 1 credit.`,
				routing: request('/api/v1/tradera/categories'),
			},
			{
				name: 'Get Item',
				value: 'item',
				action: 'Get a tradera item',
				description: `One listing by ID or link. Returns the site, country, language, currency, requested ID, ID, URL, title, original language, item type, the category (ID, name, path with IDs), the condition (value, name, description), every attribute (field, name, values), quantity, start and end time, seconds left, visits as shown, the active, ended, finalized and sold flags, the sold price and how it sold (Auction, or Bin for buy now) as shown by Tradera, opening bid, buy now price, discount rate and price before the discount, bid count, leading bid (null while there are no bids), next valid bid, whether the reserve price is reached, make-an-offer flag, the current price and availability the page states, images, shipping options (provider, cost in SEK, from and to country, pickup), payment options, the buyer protection fee and total as shown, the description, the seller (member ID, type, business name, has shop, shop link, town, country, verified, rating average and count) and notes. Shop items stay listed while in stock and carry no end time. Not offered: bid history, the seller's other items. An item Tradera does not have is a charged not-found. ${MARKET} ${PRICES} ${PRIVACY} ${TIME} ${SITE} ${CHARGE} Costs 1 credit.`,
				routing: request('/api/v1/tradera/item'),
			},
			{
				name: 'Search Items',
				value: 'search',
				action: 'Search tradera items',
				description: `Items for the words typed and a category, with Tradera's filters (auction, fixed-price or contact-only items; private or company sellers; active, sold or unsold listings; the pickup county; condition; a price range in SEK) and its 10 sorts (relevance, ending soon, newest, price, price with shipping, most or fewest bids, popular): 80 items a page, pages 1 to 125 (Tradera shows at most 125 pages per search). Returns the site, country, language, currency, the query and filters sent, sort, page, total (the result count the page shows: 500+ above 500 results, total 500 with total capped true; a category search shows the exact count), has more, the search link, count, the items (${ROW}), the facets (category path, categories with counts, seller-type counts, conditions with counts) and notes. Items come in the order Tradera shows them. Sold and unsold are ended listings as shown by Tradera. Result rows carry no seller ID: the seller type is company on shop items and follows Seller Type when one is set. Not offered: bid history, member or shop item lists, search suggestions, saved searches, messages, other countries. ${MARKET} ${PRICES} ${PRIVACY} ${TIME} ${SITE} ${CHARGE} Costs 1 credit.`,
				routing: request('/api/v1/tradera/search'),
			},
		],
		default: 'search',
	},
];

export const traderaFields: INodeProperties[] = [
	// -- Search Items --
	{
		displayName: 'Query',
		name: 'traderaSearchQuery',
		type: 'string',
		default: '',
		placeholder: 'lego star wars',
		displayOptions: show(['search']),
		description:
			"Words typed into Tradera's search box, up to 100 characters. Send a query, a Category ID (below) or both.",
		routing: { request: { body: { query: TEXT } } },
	},
	language('traderaSearchLanguage', 'search'),
	{
		displayName: 'Additional Options',
		name: 'traderaSearchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['search']),
		options: [
			{
				displayName: 'Category ID',
				name: 'traderaSearchCategoryId',
				type: 'string',
				default: '',
				placeholder: '1804',
				description:
					'A category ID as Get Categories or the category facets list it, e.g. 302571 (Leksaker), 1804 (LEGO) or 340186 (iPhone iOS). Empty: all categories.',
				routing: { request: { body: { category_id: TEXT } } },
			},
			{
				displayName: 'Condition',
				name: 'traderaSearchCondition',
				type: 'options',
				default: 'any',
				options: [
					{ name: 'Any Condition', value: 'any' },
					{ name: 'Defective (Defekt)', value: 'defective' },
					{ name: 'Good (Gott Använt Skick)', value: 'good' },
					{ name: 'Okay (Okej Använt Skick)', value: 'okay' },
					{ name: 'Unused (Oanvänt)', value: 'unused' },
					{ name: 'Very Good (Mycket Gott Skick)', value: 'very_good' },
				],
				description: "Tradera's condition filter",
				routing: {
					request: { body: { condition: '={{ $value === "any" ? undefined : $value }}' } },
				},
			},
			{
				displayName: 'County',
				name: 'traderaSearchCounty',
				type: 'options',
				default: 'any',
				options: [
					{ name: 'All of Sweden', value: 'any' },
					...COUNTIES.map(([name, value]) => ({ name, value })),
				],
				description: "Tradera's pickup (Avhämtning) filter: one of the 21 Swedish counties",
				routing: {
					request: { body: { county: '={{ $value === "any" ? undefined : $value }}' } },
				},
			},
			{
				displayName: 'Item Type',
				name: 'traderaSearchItemType',
				type: 'options',
				default: 'all',
				options: [
					{ name: 'All Items', value: 'all' },
					{ name: 'Auction (With or Without Buy Now)', value: 'auction' },
					{ name: 'Contact Only', value: 'contact_only' },
					{ name: 'Fixed Price', value: 'fixed_price' },
				],
				description: 'Auctions, fixed-price items, contact-only listings, or all of them',
				routing: {
					request: { body: { item_type: '={{ $value === "all" ? undefined : $value }}' } },
				},
			},
			{
				displayName: 'Max Price',
				name: 'traderaSearchMaxPrice',
				type: 'number',
				default: 0,
				typeOptions: { minValue: 0, maxValue: 100000000 },
				description: 'Highest price in whole SEK, or 0 for no limit',
				routing: { request: { body: { max_price: '={{ $value || undefined }}' } } },
			},
			{
				displayName: 'Min Price',
				name: 'traderaSearchMinPrice',
				type: 'number',
				default: 0,
				typeOptions: { minValue: 0, maxValue: 100000000 },
				description: 'Lowest price in whole SEK, or 0 for no limit',
				routing: { request: { body: { min_price: '={{ $value || undefined }}' } } },
			},
			{
				displayName: 'Page',
				name: 'traderaSearchPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 125 },
				description:
					'Page, 1 to 125, of 80 items each. Tradera shows at most 125 pages per search.',
				routing: { request: { body: { page: '={{ $value }}' } } },
			},
			{
				displayName: 'Seller Type',
				name: 'traderaSearchSellerType',
				type: 'options',
				default: 'all',
				options: [
					{ name: 'All Sellers', value: 'all' },
					{ name: 'Company', value: 'company' },
					{ name: 'Private', value: 'private' },
				],
				description: "Tradera's own seller filter: private sellers, company sellers, or both",
				routing: {
					request: { body: { seller_type: '={{ $value === "all" ? undefined : $value }}' } },
				},
			},
			{
				displayName: 'Sort',
				name: 'traderaSearchSort',
				type: 'options',
				default: 'relevance',
				options: [
					{ name: 'Ending Soon', value: 'ending_soon' },
					{ name: 'Fewest Bids', value: 'fewest_bids' },
					{ name: 'Most Bids', value: 'most_bids' },
					{ name: 'Newest', value: 'newest' },
					{ name: 'Popular', value: 'popular' },
					{ name: 'Price With Shipping: High to Low', value: 'price_with_shipping_desc' },
					{ name: 'Price With Shipping: Low to High', value: 'price_with_shipping_asc' },
					{ name: 'Price: High to Low', value: 'price_desc' },
					{ name: 'Price: Low to High', value: 'price_asc' },
					{ name: "Relevance (Tradera's Own Order)", value: 'relevance' },
				],
				description: "The order of the items. Popular is Tradera's Popularitet order.",
				routing: {
					request: { body: { sort: '={{ $value === "relevance" ? undefined : $value }}' } },
				},
			},
			{
				displayName: 'Status',
				name: 'traderaSearchStatus',
				type: 'options',
				default: 'active',
				options: [
					{ name: 'Active', value: 'active' },
					{ name: 'Sold', value: 'sold' },
					{ name: 'Unsold', value: 'unsold' },
				],
				description:
					'Active listings, or ended listings as shown by Tradera: sold (with the sold price where Tradera shows it) or unsold',
				routing: {
					request: { body: { status: '={{ $value === "active" ? undefined : $value }}' } },
				},
			},
		],
	},

	// -- Get Item --
	{
		displayName: 'Look Up By',
		name: 'traderaItemMode',
		type: 'options',
		default: 'id',
		options: [
			{ name: 'Item ID', value: 'id' },
			{ name: 'Item Link', value: 'url' },
		],
		displayOptions: show(['item']),
		description: 'An item ID, or an item link on tradera.com',
	},
	{
		displayName: 'Item ID',
		name: 'traderaItemId',
		type: 'string',
		required: true,
		default: '',
		placeholder: '766244105',
		displayOptions: show(['item'], { traderaItemMode: ['id'] }),
		description: 'An item ID as a search row gives it: the item number in a Tradera link',
		routing: { request: { body: { id: TEXT } } },
	},
	{
		displayName: 'Item URL',
		name: 'traderaItemUrl',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'https://www.tradera.com/item/180405/766244105/lego-6285-black-seas-barracuda',
		displayOptions: show(['item'], { traderaItemMode: ['url'] }),
		description: 'An item link on tradera.com, as the URL of a search row gives it',
		routing: { request: { body: { url: TEXT } } },
	},
	{
		displayName: 'Language',
		name: 'traderaItemLanguage',
		type: 'options',
		default: 'link',
		options: [
			{ name: 'As the Link Shows (Swedish for an ID)', value: 'link' },
			{ name: 'English', value: 'en' },
			{ name: 'Swedish', value: 'sv' },
		],
		displayOptions: show(['item']),
		description: LANGUAGE_DESCRIPTION,
		routing: { request: { body: { language: '={{ $value === "link" ? undefined : $value }}' } } },
	},

	// -- Get Categories --
	language('traderaCategoriesLanguage', 'categories'),
];
