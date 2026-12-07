import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['curtsy'], operation, ...extra },
});

// Curtsy (curtsyapp.com, the US women's clothing resale app; US listings, USD), 12 operations, 1 credit each, except
// Get Product with Include Comments (2; 1 when the comments do not answer, comments_read false). credits_used is the
// truth. Every operation carries a 180s timeout. Get Product and Get Similar Listings need a listing ID or a URL; Get
// Collection needs an ID and slug, or a URL; filter values must be Curtsy's own. The backend checks these (refused
// inputs: 400, not charged). body {} so operations with only optional inputs still post JSON.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 180000, body: {} },
});

const BILL = 'Failed calls and refused inputs are not charged; a not-found is charged.';
const PRICES =
	"Prices are US dollars as shown by Curtsy: price, the price with Curtsy's buyer fee as shown by Curtsy, the retail price as entered on the listing, and shipping.";
const PRIVACY =
	'Sellers are private individuals: only the seller ID and the public closet stats are returned, never a name, handle, photo, birthday, bio or body measurement.';
const PAGES =
	'24 per page; Curtsy shows no totals, so Has More is true when a page came back with 20 or more (Curtsy leaves out listings that sold after the page was built).';
const NOT_SOLD = 'Listings for sale only: sold listings and sold prices are not shown on Curtsy without an account.';

const TEXT = '={{ String($value).trim() || undefined }}';
const LIST =
	'={{ String($value).includes(",") ? String($value).split(",").map((v) => v.trim()).filter((v) => v) : String($value).trim() || undefined }}';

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

const listOption = (
	displayName: string,
	name: string,
	key: string,
	description: string,
	placeholder: string,
): INodeProperties => ({
	displayName,
	name,
	type: 'string',
	default: '',
	placeholder,
	description,
	routing: { request: { body: { [key]: LIST } } },
});

const pageOption = (name: string, max: number, description: string): INodeProperties => ({
	displayName: 'Page',
	name,
	type: 'number',
	default: 1,
	typeOptions: { minValue: 1, maxValue: max },
	description,
	routing: { request: { body: { page: '={{ $value }}' } } },
});

const sortOption = (name: string): INodeProperties => ({
	displayName: 'Sort',
	name,
	type: 'options',
	default: 'featured',
	options: [
		{ name: 'Featured', value: 'featured' },
		{ name: 'Popularity', value: 'popularity' },
		{ name: 'Price: High to Low', value: 'price_desc' },
		{ name: 'Price: Low to High', value: 'price_asc' },
		{ name: 'Recent', value: 'recent' },
	],
	description: "Curtsy's own sorts (default featured)",
	routing: { request: { body: { sort: '={{ $value }}' } } },
});

// The listing filters shared by Search Listings, Get Brand Listings and Get Category Listings.
const filterOptions = (prefix: string): INodeProperties[] => [
	listOption('Color', `${prefix}Color`, 'color', 'black, gray, white, silver, gold, tan, brown, red, orange, yellow, green, blue, purple, pink, comma-separated', 'black'),
	listOption('Formality', `${prefix}Formality`, 'formality', 'casual, semi-formal, business casual, very formal, comma-separated', 'casual'),
	{
		displayName: 'Free Shipping',
		name: `${prefix}FreeShipping`,
		type: 'boolean',
		default: false,
		description: 'Whether to keep only listings with free shipping',
		routing: { request: { body: { free_shipping: '={{ $value || undefined }}' } } },
	},
	listOption('Length', `${prefix}Length`, 'length', 'mini, knee, midi, maxi, hi-lo, comma-separated', 'midi'),
	{
		displayName: 'New With Tags',
		name: `${prefix}Nwt`,
		type: 'boolean',
		default: false,
		description: 'Whether to keep only listings new with tags',
		routing: { request: { body: { nwt: '={{ $value || undefined }}' } } },
	},
	listOption('Occasion', `${prefix}Occasion`, 'occasion', 'gameday, gala, prom, wedding, cocktail party, work / interview, day party, vacation, comma-separated', 'wedding'),
	listOption('Pant Size', `${prefix}PantSize`, 'pant_size', 'Pant size (bottoms): XS, S, M, L, XL, 23-34, comma-separated', '26'),
	{
		displayName: 'Price Max',
		name: `${prefix}PriceMax`,
		type: 'number',
		default: 0,
		typeOptions: { minValue: 0, maxValue: 100000 },
		description: 'Highest listing price, US dollars',
		routing: { request: { body: { price_max: '={{ $value }}' } } },
	},
	{
		displayName: 'Price Min',
		name: `${prefix}PriceMin`,
		type: 'number',
		default: 0,
		typeOptions: { minValue: 0, maxValue: 100000 },
		description: 'Lowest listing price, US dollars',
		routing: { request: { body: { price_min: '={{ $value }}' } } },
	},
	listOption('Shoe Size', `${prefix}ShoeSize`, 'shoe_size', 'Shoe size (footwear): 5 to 13.5 in half sizes, comma-separated', '8'),
	listOption(
		'Size',
		`${prefix}Size`,
		'size',
		'Clothing size: XXS, XS, S, M, L, XL, XXL, 1X-5X, XXS petite to XL petite, comma-separated. On footwear it is sent as a shoe size and on bottoms as a pant size, the way Curtsy filters them.',
		'M',
	),
	listOption('Sleeve', `${prefix}Sleeve`, 'sleeve', 'strapless, spaghetti straps, sleeveless, short, 3/4, long, comma-separated', 'long'),
];

const itemFields = (operation: string, prefix: string): INodeProperties[] => [
	{
		displayName: 'Listing ID',
		name: `${prefix}Id`,
		type: 'string',
		default: '',
		placeholder: 'XKLVmgckr0',
		displayOptions: show([operation]),
		description: 'A Curtsy listing ID (10 letters and digits; the ID of a search result). Give a listing ID or a URL.',
		routing: { request: { body: { id: TEXT } } },
	},
	{
		displayName: 'URL',
		name: `${prefix}Url`,
		type: 'string',
		default: '',
		displayOptions: show([operation]),
		description: 'A curtsyapp.com/item/TITLE/ID link, instead of the listing ID',
		routing: { request: { body: { url: TEXT } } },
	},
];

const sellerIdField = (operation: string, name: string): INodeProperties => ({
	displayName: 'Seller ID',
	name,
	type: 'string',
	required: true,
	default: '',
	placeholder: '0C7Dv1HWNQ',
	displayOptions: show([operation]),
	description: 'A Curtsy seller ID (seller_id of a listing, 10 letters and digits) or a curtsyapp.com/closet/ID link',
	routing: { request: { body: { seller_id: '={{ String($value).trim() }}' } } },
});

export const curtsyOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['curtsy'] } },
		options: [
			{
				name: 'Get Brand Listings',
				value: 'brand',
				action: 'Get curtsy brand listings',
				description: `One brand's listings by route, name or brand link, optionally within a category, with sort, page and filters. ${PAGES} On the largest brands a price sort can time out at Curtsy and end in an uncharged 502 (recent, popularity and featured answer in seconds). An unknown brand is a charged 404. ${NOT_SOLD} ${PRIVACY} ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/curtsy/brand'),
			},
			{
				name: 'Get Brands',
				value: 'brands',
				action: 'Get curtsy brands',
				description: `Curtsy's brand directory (about 5,000 brands), optionally one letter: ID (the Brand IDs filter of Search Listings), name and route (the input of Get Brand Listings). ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/curtsy/brands'),
			},
			{
				name: 'Get Categories',
				value: 'categories',
				action: 'Get curtsy categories',
				description: `Curtsy's category tree, 3 levels: path is the Category filter of Search Listings, route the input of Get Category Listings and the Category option of Get Brand Listings. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/curtsy/categories'),
			},
			{
				name: 'Get Category Listings',
				value: 'category',
				action: 'Get curtsy category listings',
				description: `One category's listings by route, path or category link, with its subcategories and the size filter it takes, with sort, page and filters. ${PAGES} An unknown path is a charged 404. ${NOT_SOLD} ${PRIVACY} ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/curtsy/category'),
			},
			{
				name: 'Get Closet',
				value: 'closet',
				action: 'Get a curtsy closet',
				description: `One seller's closet by seller ID: joined, last seen, sales, purchases, positive ratings, time to ship, response time, loves, item and review counts, and the listings for sale, 50 per page. A closet that is private or gone is a charged 404. ${PRIVACY} ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/curtsy/closet'),
			},
			{
				name: 'Get Collection',
				value: 'collection',
				action: 'Get a curtsy collection',
				description: `One of Curtsy's editorial collections by ID and slug (or link): name, description and its listings, with sort and page. ${PAGES} An unknown collection is a charged 404. ${PRIVACY} ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/curtsy/collection'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a curtsy product',
				description: `One listing by ID or link: price, price with Curtsy's buyer fee and the buyer fee as shown by Curtsy, retail price as entered on the listing, shipping, condition, size, brand, category, color, description, badges as shown by Curtsy, availability, loves, images and the seller's public stats. Include Comments adds the comments (type, text and date; who wrote them is never returned). ${PRICES} ${PRIVACY} An unknown ID is a charged 404. ${BILL} Costs 1 credit; 2 with Include Comments (1 when the comments do not answer).`,
				routing: request('/api/v1/curtsy/product'),
			},
			{
				name: 'Get Search Suggestions',
				value: 'suggestions',
				action: 'Get curtsy search suggestions',
				description: `The suggestions Curtsy's search box shows for the start of a search: brands, searches and brand categories. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/curtsy/suggestions'),
			},
			{
				name: 'Get Seller Reviews',
				value: 'sellerReviews',
				action: 'Get curtsy seller reviews',
				description: `Every review Curtsy shows for one seller, in one answer: rating, label, text, date, shipped label, compliments and problems, with the seller's public stats. Reviews Curtsy marks private are not returned (counted in private_dropped); the reviewer is never returned. An unknown seller is a charged 404. ${PRIVACY} ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/curtsy/seller-reviews'),
			},
			{
				name: 'Get Similar Listings',
				value: 'similar',
				action: 'Get similar curtsy listings',
				description: `Up to about 50 listings Curtsy shows as similar to one listing (by ID or link; for sale only). ${PRIVACY} ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/curtsy/similar'),
			},
			{
				name: 'Get Trending Searches',
				value: 'trending',
				action: 'Get curtsy trending searches',
				description: `The searches Curtsy shows as trending, in its order. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/curtsy/trending'),
			},
			{
				name: 'Search Listings',
				value: 'search',
				action: 'Search curtsy listings',
				description: `Listings for sale by keywords as typed in the Curtsy search box (a brand name opens that brand's listings), optionally within a category or brands, with Curtsy's sorts and its size, color, price, new with tags, free shipping, occasion, formality, length and sleeve filters. ${PAGES} Keyword rows carry price and shipping; the price with the buyer fee and the retail price come from Get Product. ${NOT_SOLD} ${PRIVACY} ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/curtsy/search'),
			},
		],
		default: 'search',
	},
];

export const curtsyFields: INodeProperties[] = [
	// -- Search Listings --
	{
		displayName: 'Query',
		name: 'curtsySearchQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'red dress',
		displayOptions: show(['search']),
		description: 'Keywords, as typed in the Curtsy search box (a brand name opens that brand\'s listings)',
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
	options('curtsySearchOptions', ['search'], [
		listOption('Brand IDs', 'curtsySearchBrandId', 'brand_id', 'Up to 5 Curtsy brand IDs (ID from Get Brands), comma-separated', 'atwxW4EuDt'),
		{
			displayName: 'Category',
			name: 'curtsySearchCategory',
			type: 'string',
			default: '',
			placeholder: 'footwear',
			description: 'A category path as Get Categories spells it (path), e.g. footwear or "clothing > dresses, jumpsuits & sets > dress"',
			routing: { request: { body: { category: TEXT } } },
		},
		...filterOptions('curtsySearch'),
		pageOption('curtsySearchPage', 100, 'Page (1-100), 24 listings per page'),
		sortOption('curtsySearchSort'),
	]),

	// -- Get Product --
	...itemFields('product', 'curtsyProduct'),
	options('curtsyProductOptions', ['product'], [
		{
			displayName: 'Include Comments',
			name: 'curtsyProductIncludeComments',
			type: 'boolean',
			default: false,
			description: "Whether to add the listing's comments: type, text and date only (2 credits)",
			routing: { request: { body: { include_comments: '={{ $value || undefined }}' } } },
		},
	]),

	// -- Get Similar Listings --
	...itemFields('similar', 'curtsySimilar'),

	// -- Get Brand Listings --
	{
		displayName: 'Brand',
		name: 'curtsyBrand',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'free-people',
		displayOptions: show(['brand']),
		description: 'A Curtsy brand route (route from Get Brands, e.g. free-people), a brand name (Free People) or a curtsyapp.com/b/ROUTE link',
		routing: { request: { body: { brand: '={{ String($value).trim() }}' } } },
	},
	options('curtsyBrandOptions', ['brand'], [
		{
			displayName: 'Category',
			name: 'curtsyBrandCategory',
			type: 'string',
			default: '',
			placeholder: '/jeans-and-denim',
			description: 'Restrict to a category: its route from Get Categories, e.g. /jeans-and-denim or /footwear/boots',
			routing: { request: { body: { category: TEXT } } },
		},
		...filterOptions('curtsyBrand'),
		pageOption('curtsyBrandPage', 100, 'Page (1-100), 24 listings per page'),
		sortOption('curtsyBrandSort'),
	]),

	// -- Get Category Listings --
	{
		displayName: 'Category',
		name: 'curtsyCategory',
		type: 'string',
		required: true,
		default: '',
		placeholder: '/footwear',
		displayOptions: show(['category']),
		description: 'A Curtsy category route (route from Get Categories, e.g. /footwear), its path ("activewear > activewear tops > sports bras") or a category link',
		routing: { request: { body: { category: '={{ String($value).trim() }}' } } },
	},
	options('curtsyCategoryOptions', ['category'], [
		...filterOptions('curtsyCategory'),
		pageOption('curtsyCategoryPage', 100, 'Page (1-100), 24 listings per page'),
		sortOption('curtsyCategorySort'),
	]),

	// -- Get Collection --
	{
		displayName: 'Collection ID',
		name: 'curtsyCollectionId',
		type: 'string',
		default: '',
		placeholder: 'NJWfxwpxrH',
		displayOptions: show(['collection']),
		description: 'A Curtsy collection ID (10 letters and digits), with its slug. Give an ID and slug, or a URL.',
		routing: { request: { body: { id: TEXT } } },
	},
	{
		displayName: 'Slug',
		name: 'curtsyCollectionSlug',
		type: 'string',
		default: '',
		placeholder: 'hiking-layers',
		displayOptions: show(['collection']),
		description: "The collection's slug, as in its link",
		routing: { request: { body: { slug: TEXT } } },
	},
	{
		displayName: 'URL',
		name: 'curtsyCollectionUrl',
		type: 'string',
		default: '',
		displayOptions: show(['collection']),
		description: 'A curtsyapp.com/collection/SLUG/ID link, instead of the ID and slug',
		routing: { request: { body: { url: TEXT } } },
	},
	options('curtsyCollectionOptions', ['collection'], [
		pageOption('curtsyCollectionPage', 100, 'Page (1-100), 24 listings per page'),
		sortOption('curtsyCollectionSort'),
	]),

	// -- Get Closet --
	sellerIdField('closet', 'curtsyClosetSellerId'),
	options('curtsyClosetOptions', ['closet'], [
		pageOption('curtsyClosetPage', 50, 'Page of the closet (1-50), 50 listings per page'),
	]),

	// -- Get Seller Reviews --
	sellerIdField('sellerReviews', 'curtsySellerReviewsSellerId'),

	// -- Get Brands --
	options('curtsyBrandsOptions', ['brands'], [
		{
			displayName: 'Letter',
			name: 'curtsyBrandsLetter',
			type: 'string',
			default: '',
			placeholder: 'f',
			description: 'Only brands under this letter (a-z, or # for digits and symbols). Without it: all of them.',
			routing: { request: { body: { letter: TEXT } } },
		},
	]),

	// -- Get Search Suggestions --
	{
		displayName: 'Query',
		name: 'curtsySuggestionsQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'lulu',
		displayOptions: show(['suggestions']),
		description: 'The start of a search, as typed',
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
	},
];
