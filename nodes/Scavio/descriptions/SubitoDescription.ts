import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[]) => ({
	show: { resource: ['subito'], operation },
});

// Subito.it (Italy's classifieds site; EUR, values in Italian as Subito gives them). 4 operations, 1 credit each.
// credits_used is the truth. Usually 2 to 8 s; allow 60 s (the backend's own text), so the request timeout is 60 s.
// Region is sent only when not italia, Ad Type and Sort only when chosen. Province needs Region and Town needs Province; Urgent Only and the price band work inside a category only;
// the year, mileage, power and length sorts on the auto category only. Get Ad needs Ad ID or Ad URL; Get Shop needs
// Shop ID or Shop URL, and a link's category, sort and page must not be set again. The backend checks these (refused
// inputs: 400, not charged). A category, ad type or place Subito does not have is a charged 404.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 60000, body: {} },
});

const SITE = "Subito.it, Italy's classifieds site for goods, cars, real estate and jobs.";
const CHARGE = 'Failed calls and refused inputs are not charged; a not-found is charged.';
const MARKET =
	'Italy only: prices in EUR, values (titles, categories, conditions, attributes, places) in Italian as Subito gives them.';
const PRICES =
	'The price is the asking price as shown by Subito, with its own wording (on job ads, the pay the ad states); null where the ad shows none. Savings are never computed.';
const PRIVACY =
	'Privacy: a private seller comes back as a Subito user ID with is_business false only, never a name, phone, email or profile; a business keeps its business name and shop ID only. Phone numbers and email addresses typed into ad text are replaced with [phone removed] / [email removed].';
const TIME = 'Usually 2 to 8 seconds; allow up to 60 seconds.';
const ITEM =
	'ID, URL, title, price, price text, currency, ad type, category (ID, name, slug, parent ID), condition, date, urgent flag, location (region, province, province code, town), images, attributes (key, name, value), shipping (shippable, shipped through Subito, method, cost, cost text, package size, carriers) and advertiser (user ID, is_business, business name, shop ID)';

const TEXT = '={{ String($value).trim() || undefined }}';

const REGIONS: Array<{ name: string; value: string }> = [
	{ name: 'Abruzzo', value: 'abruzzo' },
	{ name: 'Basilicata', value: 'basilicata' },
	{ name: 'Calabria', value: 'calabria' },
	{ name: 'Campania', value: 'campania' },
	{ name: 'Emilia-Romagna', value: 'emilia-romagna' },
	{ name: 'Friuli-Venezia Giulia', value: 'friuli-venezia-giulia' },
	{ name: 'Italia (Whole Country)', value: 'italia' },
	{ name: 'Lazio', value: 'lazio' },
	{ name: 'Liguria', value: 'liguria' },
	{ name: 'Lombardia', value: 'lombardia' },
	{ name: 'Marche', value: 'marche' },
	{ name: 'Molise', value: 'molise' },
	{ name: 'Piemonte', value: 'piemonte' },
	{ name: 'Puglia', value: 'puglia' },
	{ name: 'Sardegna', value: 'sardegna' },
	{ name: 'Sicilia', value: 'sicilia' },
	{ name: 'Toscana', value: 'toscana' },
	{ name: 'Trentino-Alto Adige', value: 'trentino-alto-adige' },
	{ name: 'Umbria', value: 'umbria' },
	{ name: "Valle d'Aosta", value: 'valle-d-aosta' },
	{ name: 'Veneto', value: 'veneto' },
];

export const subitoOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['subito'] } },
		options: [
			{
				name: 'Get Ad',
				value: 'ad',
				action: 'Get a subito ad',
				description: `One ad by ID or link: ${ITEM}, with the description, availability, shop URL, the payment-on-Subito flag, Subito's own delivery options (to the door, to a pickup point, couriers) with the costs as shown, and notes. Cars, homes and jobs come with every attribute Subito lists. ${MARKET} ${PRICES} ${PRIVACY} An ad that was removed, sold or expired is a charged 404. ${TIME} ${SITE} ${CHARGE} Costs 1 credit.`,
				routing: request('/api/v1/subito/ad'),
			},
			{
				name: 'Get Categories',
				value: 'categories',
				action: 'Get subito categories',
				description: `Subito's category menu, in Italian: the site, country, language, currency, count and its groups (motori, immobili, lavoro e servizi, elettronica and more) with all 43 categories, each with the slug to send to Search Ads as Category and the ad type Subito lists it under, and notes. ${TIME} ${SITE} ${CHARGE} Costs 1 credit.`,
				routing: request('/api/v1/subito/categories'),
			},
			{
				name: 'Get Shop',
				value: 'shop',
				action: 'Get a subito shop',
				description: `A business's shop by shop ID or link: the shop ID, business name, URL, opening hours as it publishes them, the category and sort applied, page, page size, total, has more, count, the shop's own categories (ID, name) and its ads, 30 a page (ID, URL, title, price, price text, currency, category ID, specs, date, town, province code, image, photo count), and notes. Keyword search inside a shop is not offered (Subito does not apply it). Contact names and contact details are never returned. ${MARKET} ${PRICES} A shop Subito does not have is a charged 404. ${TIME} ${SITE} ${CHARGE} Costs 1 credit.`,
				routing: request('/api/v1/subito/shop'),
			},
			{
				name: 'Search Ads',
				value: 'search',
				action: 'Search subito ads',
				description: `Ads for the words typed, a category or group, an ad type (for sale, wanted, free, rent, holiday rent) and a place (all of Italy, a region, a province, a town), 30 a page: the site, country, language, currency, the query, category, ad type and place sent with their names, the sort Subito applied, the filters, page, page size, total and total pages (Subito's own counts), has more, count, the ads (${ITEM}, snippet) and notes. Promoted showcase ads are not mixed in. No radius search and no category-specific filters (car make or model, rooms). ${MARKET} ${PRICES} ${PRIVACY} A category, ad type or place Subito does not have is a charged 404; a filter Subito ignores is never passed on (an uncharged 502 after one retry). ${TIME} ${SITE} ${CHARGE} Costs 1 credit.`,
				routing: request('/api/v1/subito/search'),
			},
		],
		default: 'search',
	},
];

export const subitoFields: INodeProperties[] = [
	// -- Search Ads --
	{
		displayName: 'Query',
		name: 'subitoSearchQuery',
		type: 'string',
		default: '',
		placeholder: 'iphone 13',
		displayOptions: show(['search']),
		description:
			"Words typed into Subito's search box, up to 100 characters. Leave empty to list a category or place.",
		routing: { request: { body: { query: TEXT } } },
	},
	{
		displayName: 'Additional Options',
		name: 'subitoSearchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['search']),
		options: [
			{
				displayName: 'Ad Type',
				name: 'subitoSearchAdType',
				type: 'options',
				default: 'category',
				options: [
					{ name: "Category's Own (For Sale on Most)", value: 'category' },
					{ name: 'For Sale', value: 'for_sale' },
					{ name: 'Free', value: 'free' },
					{ name: 'Holiday Rent', value: 'holiday_rent' },
					{ name: 'Rent', value: 'rent' },
					{ name: 'Wanted', value: 'wanted' },
				],
				description:
					'For sale on most categories, rent on camere-posti-letto and holiday rent on case-vacanza. An ad type Subito does not offer in the category is a charged 404.',
				routing: {
					request: { body: { ad_type: '={{ $value === "category" ? undefined : $value }}' } },
				},
			},
			{
				displayName: 'Category',
				name: 'subitoSearchCategory',
				type: 'string',
				default: '',
				placeholder: 'auto',
				description:
					'A category or group as Get Categories lists it (its slug), e.g. auto, appartamenti, telefonia, offerte-lavoro or motori. Empty: all categories.',
				routing: { request: { body: { category: TEXT } } },
			},
			{
				displayName: 'Max Price',
				name: 'subitoSearchMaxPrice',
				type: 'number',
				default: 0,
				typeOptions: { minValue: 0, maxValue: 100000000 },
				description: 'Highest price in whole euros, or 0 for no limit. Inside a category only.',
				routing: { request: { body: { max_price: '={{ $value || undefined }}' } } },
			},
			{
				displayName: 'Min Price',
				name: 'subitoSearchMinPrice',
				type: 'number',
				default: 0,
				typeOptions: { minValue: 0, maxValue: 100000000 },
				description: 'Lowest price in whole euros, or 0 for no limit. Inside a category only.',
				routing: { request: { body: { min_price: '={{ $value || undefined }}' } } },
			},
			{
				displayName: 'Page',
				name: 'subitoSearchPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 500 },
				description: 'Page, 1 to 500, of 30 ads each',
				routing: { request: { body: { page: '={{ $value }}' } } },
			},
			{
				displayName: 'Province',
				name: 'subitoSearchProvince',
				type: 'string',
				default: '',
				placeholder: 'milano',
				description:
					"A province of the region as Subito writes it in its links, e.g. milano, roma or monza-e-della-brianza. Needs Region.",
				routing: { request: { body: { province: TEXT } } },
			},
			{
				displayName: 'Region',
				name: 'subitoSearchRegion',
				type: 'options',
				default: 'italia',
				options: REGIONS,
				description: 'The whole of Italy or one of its 20 regions',
				routing: {
					request: { body: { region: '={{ $value === "italia" ? undefined : $value }}' } },
				},
			},
			{
				displayName: 'Shippable Only',
				name: 'subitoSearchShippableOnly',
				type: 'boolean',
				default: false,
				description: 'Whether to return only ads that can be shipped',
				routing: { request: { body: { shippable_only: '={{ $value || undefined }}' } } },
			},
			{
				displayName: 'Sort',
				name: 'subitoSearchSort',
				type: 'options',
				default: 'subito',
				options: [
					{ name: 'Length: Long to Short (Auto Only)', value: 'length_desc' },
					{ name: 'Length: Short to Long (Auto Only)', value: 'length_asc' },
					{ name: 'Mileage: High to Low (Auto Only)', value: 'mileage_desc' },
					{ name: 'Mileage: Low to High (Auto Only)', value: 'mileage_asc' },
					{ name: 'Newest', value: 'newest' },
					{ name: 'Power: High to Low (Auto Only)', value: 'power_desc' },
					{ name: 'Power: Low to High (Auto Only)', value: 'power_asc' },
					{ name: 'Price: High to Low', value: 'price_desc' },
					{ name: 'Price: Low to High', value: 'price_asc' },
					{ name: 'Relevance', value: 'relevance' },
					{ name: "Subito's Own Order", value: 'subito' },
					{ name: 'Year: New to Old (Auto Only)', value: 'year_desc' },
					{ name: 'Year: Old to New (Auto Only)', value: 'year_asc' },
				],
				description: 'The year, mileage, power and length sorts work on the auto category only',
				routing: { request: { body: { sort: '={{ $value === "subito" ? undefined : $value }}' } } },
			},
			{
				displayName: 'Title Only',
				name: 'subitoSearchTitleOnly',
				type: 'boolean',
				default: false,
				description: 'Whether to match the words in ad titles only',
				routing: { request: { body: { title_only: '={{ $value || undefined }}' } } },
			},
			{
				displayName: 'Town',
				name: 'subitoSearchTown',
				type: 'string',
				default: '',
				placeholder: 'milano',
				description:
					'A town of the province as Subito writes it in its links, e.g. milano or sesto-san-giovanni. Needs Province.',
				routing: { request: { body: { town: TEXT } } },
			},
			{
				displayName: 'Urgent Only',
				name: 'subitoSearchUrgentOnly',
				type: 'boolean',
				default: false,
				description: 'Whether to return only ads marked urgent (inside a category only)',
				routing: { request: { body: { urgent_only: '={{ $value || undefined }}' } } },
			},
		],
	},

	// -- Get Ad --
	{
		displayName: 'Ad ID',
		name: 'subitoAdId',
		type: 'string',
		default: '',
		placeholder: '671625482',
		displayOptions: show(['ad']),
		description: 'An ad ID as a search row gives it, the number at the end of an ad link, given instead of an ad URL',
		routing: { request: { body: { id: TEXT } } },
	},
	{
		displayName: 'Ad URL',
		name: 'subitoAdUrl',
		type: 'string',
		default: '',
		displayOptions: show(['ad']),
		description: 'Or an ad link on subito.it (the URL of a search row)',
		routing: { request: { body: { url: TEXT } } },
	},

	// -- Get Shop --
	{
		displayName: 'Shop ID',
		name: 'subitoShopId',
		type: 'string',
		default: '',
		placeholder: '7429',
		displayOptions: show(['shop']),
		description: "The advertiser's shop ID from Search Ads or Get Ad, given instead of a shop URL",
		routing: { request: { body: { shop_id: TEXT } } },
	},
	{
		displayName: 'Shop URL',
		name: 'subitoShopUrl',
		type: 'string',
		default: '',
		displayOptions: show(['shop']),
		description:
			"Or a shop link (the shop URL of Get Ad); its category, sort and page are read from it and must not be set again below",
		routing: { request: { body: { url: TEXT } } },
	},
	{
		displayName: 'Additional Options',
		name: 'subitoShopOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['shop']),
		options: [
			{
				displayName: 'Category ID',
				name: 'subitoShopCategoryId',
				type: 'string',
				default: '',
				placeholder: '7',
				description: "One of the shop's own categories (an ID from an earlier Get Shop answer)",
				routing: { request: { body: { category_id: TEXT } } },
			},
			{
				displayName: 'Page',
				name: 'subitoShopPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 200 },
				description: 'Page, 1 to 200, of 30 ads each',
				routing: { request: { body: { page: '={{ $value }}' } } },
			},
			{
				displayName: 'Sort',
				name: 'subitoShopSort',
				type: 'options',
				default: 'price_asc',
				options: [
					{ name: 'Newest', value: 'newest' },
					{ name: 'Price: Low to High', value: 'price_asc' },
				],
				description: "The shop's own two orders; without this option the shop lists newest first",
				routing: { request: { body: { sort: '={{ $value }}' } } },
			},
		],
	},
];
