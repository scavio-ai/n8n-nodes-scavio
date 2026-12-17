import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['kleinanzeigen'], operation, ...extra },
});

// Kleinanzeigen (kleinanzeigen.de), Germany's classifieds marketplace. 4 operations, 1 credit each; credits_used is the
// truth. One market, Germany in EUR, values in German as the site gives them: no country or language param. One backend
// time constant, TIME "Usually 15 to 25 s; allow 90 s.", so every request timeout is 90 s. Search Ads needs Query,
// Category ID or both; Radius needs Location ID; Min Price not above Max Price; a page above 50 is refused (400). Get Ad:
// Ad ID or Ad URL, exactly one. Get Locations: 2+ characters. The backend checks these (refused inputs: 400, not
// charged). A removed or expired ad is a charged 404.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 90000, body: {} },
});

const SITE =
	"Kleinanzeigen (kleinanzeigen.de), Germany's classifieds marketplace, formerly eBay Kleinanzeigen. Scavio is not affiliated with Kleinanzeigen or eBay.";
const CHARGE = 'Failed calls and refused inputs are not charged; a not-found is charged.';
const MARKET =
	'Germany only: prices in EUR, values (titles, categories, attributes, places) in German as Kleinanzeigen gives them.';
const PRICES =
	"Prices are as shown on Kleinanzeigen: the price type is negotiable (VB, Verhandlungsbasis), fixed or give_away (Zu verschenken) and the price text is the page's own wording (VB alone: the seller names no amount). The earlier price is the seller's own earlier price as the page shows it, never a discount claim. Savings are never computed.";
const PRIVACY =
	"Privacy: private sellers' names are never returned. A private seller is a Kleinanzeigen user ID and seller type only; a commercial seller adds its Kleinanzeigen shop name and link where the page shows a shop. Phone numbers, email addresses and IBANs written into titles and descriptions are replaced with [phone removed] / [email removed] / [iban removed].";
const TIME = 'Usually 15 to 25 seconds; allow up to 90 seconds.';
const ROW =
	'ID, URL, title, short description as shown, price, price type, price text, earlier price and its text, currency, wanted flag, postcode, town, distance in km, date as shown, top-ad flag, shipping possible, buy now, attributes, images and seller (type, user ID, shop name, shop URL)';

const RADII = [5, 10, 20, 30, 50, 100, 150, 200];

const TEXT = '={{ String($value).trim() || undefined }}';

export const kleinanzeigenOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['kleinanzeigen'] } },
		options: [
			{
				name: 'Get Ad',
				value: 'ad',
				action: 'Get a kleinanzeigen ad',
				description: `One ad by ID or link. Returns the site, country, language, currency, requested ID, ID, URL, title, price, price type, price text, earlier price and its text, ad type (offered or wanted), condition, every attribute of the ad's detail list (name, value; cars, homes and jobs included), the ticked features, the category (ID, name, parent ID, path with IDs), the place (postcode, town, district, state, location ID), the date shown, the description, the photos, the shipping (possible, the line as shown, the cost it names), buy now (Direkt kaufen; null where the page shows no purchase option), the seller (type, user ID, business name, shop URL) and notes. View counts and a sold or reserved state are not returned. An ad that was removed or expired is a charged not-found. ${MARKET} ${PRICES} ${PRIVACY} ${TIME} ${SITE} ${CHARGE} Costs 1 credit.`,
				routing: request('/api/v1/kleinanzeigen/ad'),
			},
			{
				name: 'Get Categories',
				value: 'categories',
				action: 'Get kleinanzeigen categories',
				description: `Kleinanzeigen's own category list, in German: the site, country, language, currency, count, every top category (Auto, Rad & Boot, Immobilien, Elektronik, Jobs and more) with its sub-categories, each with the ID to send to Search Ads as Category ID, its link and the ad count the page shows, and notes. ${TIME} ${SITE} ${CHARGE} Costs 1 credit.`,
				routing: request('/api/v1/kleinanzeigen/categories'),
			},
			{
				name: 'Get Locations',
				value: 'locations',
				action: 'Get kleinanzeigen locations',
				description: `The places Kleinanzeigen suggests for a town, district or postcode, as the site names them: the site, country, language, currency, query, count, the places (ID, name), each ID to send to Search Ads as Location ID, and notes. ${MARKET} ${TIME} ${SITE} ${CHARGE} Costs 1 credit.`,
				routing: request('/api/v1/kleinanzeigen/locations'),
			},
			{
				name: 'Search Ads',
				value: 'search',
				action: 'Search kleinanzeigen ads',
				description: `Ads for the words typed and a category, place and radius, with Kleinanzeigen's filters (offered or wanted ads, private or commercial sellers, shipping possible or pickup only, Direkt kaufen, a price range in EUR) and sorts (relevance, newest, price low or high): about 25 ads a page, pages 1 to 50 (Kleinanzeigen shows at most 50 pages per search). Returns the site, country, language, currency, the query and filters sent, sort, page, total (the result count the page states), has more, the search link, count, the ads (${ROW}) and notes. Ads come in the order Kleinanzeigen shows them, top ads included as the page places them; the distance is given for a search with a Location ID and a Radius. Not offered: facet counts, a distance sort, carrier and per-category filters, other countries. ${MARKET} ${PRICES} ${PRIVACY} ${TIME} ${SITE} ${CHARGE} Costs 1 credit.`,
				routing: request('/api/v1/kleinanzeigen/search'),
			},
		],
		default: 'search',
	},
];

export const kleinanzeigenFields: INodeProperties[] = [
	// -- Search Ads --
	{
		displayName: 'Query',
		name: 'kleinanzeigenSearchQuery',
		type: 'string',
		default: '',
		placeholder: 'fahrrad',
		displayOptions: show(['search']),
		description:
			"Words typed into Kleinanzeigen's search box, up to 100 characters. Send a query, a Category ID (below) or both.",
		routing: { request: { body: { query: TEXT } } },
	},
	{
		displayName: 'Additional Options',
		name: 'kleinanzeigenSearchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['search']),
		options: [
			{
				displayName: 'Ad Type',
				name: 'kleinanzeigenSearchAdType',
				type: 'options',
				default: 'both',
				options: [
					{ name: 'Offered', value: 'offered' },
					{ name: 'Offered and Wanted', value: 'both' },
					{ name: 'Wanted (Gesuche)', value: 'wanted' },
				],
				description: 'Ads offering something, ads looking for something (Gesuche), or both',
				routing: {
					request: { body: { ad_type: '={{ $value === "both" ? undefined : $value }}' } },
				},
			},
			{
				displayName: 'Buy Now Only',
				name: 'kleinanzeigenSearchBuyNowOnly',
				type: 'boolean',
				default: false,
				description:
					"Whether to return only ads with Kleinanzeigen's Direkt kaufen (buy now) option",
				routing: { request: { body: { buy_now_only: '={{ $value || undefined }}' } } },
			},
			{
				displayName: 'Category ID',
				name: 'kleinanzeigenSearchCategoryId',
				type: 'string',
				default: '',
				placeholder: '217',
				description:
					'A category ID as Get Categories lists it, e.g. 217 (Fahrräder & Zubehör), 216 (Autos) or 173 (Smartphones). Empty: all categories.',
				routing: { request: { body: { category_id: TEXT } } },
			},
			{
				displayName: 'Location ID',
				name: 'kleinanzeigenSearchLocationId',
				type: 'string',
				default: '',
				placeholder: '3331',
				description:
					'A place ID as Get Locations gives it, e.g. 3331 (Berlin) or 6411 (München). Empty: all of Germany.',
				routing: { request: { body: { location_id: TEXT } } },
			},
			{
				displayName: 'Max Price',
				name: 'kleinanzeigenSearchMaxPrice',
				type: 'number',
				default: 0,
				typeOptions: { minValue: 0, maxValue: 100000000 },
				description: 'Highest price in whole euros, or 0 for no limit',
				routing: { request: { body: { max_price: '={{ $value || undefined }}' } } },
			},
			{
				displayName: 'Min Price',
				name: 'kleinanzeigenSearchMinPrice',
				type: 'number',
				default: 0,
				typeOptions: { minValue: 0, maxValue: 100000000 },
				description: 'Lowest price in whole euros, or 0 for no limit',
				routing: { request: { body: { min_price: '={{ $value || undefined }}' } } },
			},
			{
				displayName: 'Page',
				name: 'kleinanzeigenSearchPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 50 },
				description:
					'Page, 1 to 50, of about 25 ads each. Kleinanzeigen shows at most 50 pages per search.',
				routing: { request: { body: { page: '={{ $value }}' } } },
			},
			{
				displayName: 'Radius (Km)',
				name: 'kleinanzeigenSearchRadius',
				type: 'options',
				default: 0,
				options: [
					{ name: 'The Place Only', value: 0 },
					...RADII.map((r) => ({ name: `${r} Km`, value: r })),
				],
				description: 'Kilometres around the Location ID. Needs a Location ID.',
				routing: { request: { body: { radius_km: '={{ $value || undefined }}' } } },
			},
			{
				displayName: 'Seller Type',
				name: 'kleinanzeigenSearchSellerType',
				type: 'options',
				default: 'both',
				options: [
					{ name: 'Commercial', value: 'commercial' },
					{ name: 'Private', value: 'private' },
					{ name: 'Private and Commercial', value: 'both' },
				],
				description: 'Ads from private sellers, from commercial sellers, or both',
				routing: {
					request: { body: { seller_type: '={{ $value === "both" ? undefined : $value }}' } },
				},
			},
			{
				displayName: 'Shipping',
				name: 'kleinanzeigenSearchShipping',
				type: 'options',
				default: 'both',
				options: [
					{ name: 'Either', value: 'both' },
					{ name: 'Pickup Only', value: 'no' },
					{ name: 'Shipping Possible', value: 'yes' },
				],
				description: 'Ads that can be shipped, ads for pickup only, or both',
				routing: {
					request: { body: { shipping: '={{ $value === "both" ? undefined : $value }}' } },
				},
			},
			{
				displayName: 'Sort',
				name: 'kleinanzeigenSearchSort',
				type: 'options',
				default: 'relevance',
				options: [
					{ name: 'Newest', value: 'newest' },
					{ name: 'Price: High to Low', value: 'price_desc' },
					{ name: 'Price: Low to High', value: 'price_asc' },
					{ name: "Relevance (Kleinanzeigen's Own Order)", value: 'relevance' },
				],
				description: 'The order of the ads',
				routing: {
					request: { body: { sort: '={{ $value === "relevance" ? undefined : $value }}' } },
				},
			},
		],
	},

	// -- Get Ad --
	{
		displayName: 'Look Up By',
		name: 'kleinanzeigenAdMode',
		type: 'options',
		default: 'id',
		options: [
			{ name: 'Ad ID', value: 'id' },
			{ name: 'Ad Link', value: 'url' },
		],
		displayOptions: show(['ad']),
		description: 'An ad ID, or an ad link on kleinanzeigen.de',
	},
	{
		displayName: 'Ad ID',
		name: 'kleinanzeigenAdId',
		type: 'string',
		required: true,
		default: '',
		placeholder: '3226354265',
		displayOptions: show(['ad'], { kleinanzeigenAdMode: ['id'] }),
		description: 'An ad ID as a search row gives it: the number in an ad link',
		routing: { request: { body: { id: TEXT } } },
	},
	{
		displayName: 'Ad URL',
		name: 'kleinanzeigenAdUrl',
		type: 'string',
		required: true,
		default: '',
		placeholder:
			'https://www.kleinanzeigen.de/s-anzeige/woom-4-explorer-20-zoll-kinderfahrrad-magnetic-blue/3591749951-217-1146',
		displayOptions: show(['ad'], { kleinanzeigenAdMode: ['url'] }),
		description: 'An ad link on kleinanzeigen.de, as the URL of a search row gives it',
		routing: { request: { body: { url: TEXT } } },
	},

	// -- Get Locations --
	{
		displayName: 'Town, District or Postcode',
		name: 'kleinanzeigenLocationsQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'München',
		displayOptions: show(['locations']),
		description:
			"A town, district or postcode as typed into Kleinanzeigen's place box, at least 2 characters (e.g. München or 80331)",
		routing: { request: { body: { query: TEXT } } },
	},
];
