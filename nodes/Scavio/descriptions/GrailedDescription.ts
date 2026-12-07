import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['grailed'], operation, ...extra },
});

// Grailed (grailed.com, the menswear and womenswear resale marketplace; one global storefront, USD), 10 operations,
// 1 credit each, except Search Listings by page depth (pages 1-5 1 credit, 6-10 2, 11-15 3, 16-20 4, 21-25 5) and Get
// Seller Listings by seller ID (2). credits_used is the truth. Every operation carries a 180s timeout (the first
// listing call can take about 40 s, a seller by ID about 20 s). Get Listing and Get Similar Listings need a listing ID
// or a URL; Get Seller and Get Seller Listings need one of seller ID, listing ID or URL. The backend checks these
// (refused inputs: 400, not charged). emptyBody: a base body {} so operations with only optional inputs still post
// JSON.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 180000, body: {} },
});

const BILL = 'Failed calls and refused inputs are not charged; a not-found is charged.';
const PRICES =
	"Prices are US dollars as shown by Grailed (one global storefront), with each listing's shipping price per buyer region.";
const PRIVACY =
	"Sellers come by ID and username with their public stats; buyers, the people who left ratings, avatars, payment details and the seller's own listing description are never returned.";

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

const department = (name: string, description: string): INodeProperties => ({
	displayName: 'Department',
	name,
	type: 'options',
	default: 'menswear',
	options: [
		{ name: 'Menswear', value: 'menswear' },
		{ name: 'Womenswear', value: 'womenswear' },
	],
	description,
	routing: { request: { body: { department: '={{ $value }}' } } },
});

// A listing ID field plus its URL alternative.
const listingFields = (operation: string, prefix: string, alt = ''): INodeProperties[] => [
	{
		displayName: 'Listing ID',
		name: `${prefix}ListingId`,
		type: 'string',
		default: '',
		placeholder: '112123555',
		displayOptions: show([operation]),
		description: `Listing ID: the number in grailed.com/listings/ID-..., or the ID of a search result. Give ${alt}a listing ID or a URL.`,
		routing: { request: { body: { listing_id: TEXT } } },
	},
	{
		displayName: 'URL',
		name: `${prefix}Url`,
		type: 'string',
		default: '',
		displayOptions: show([operation]),
		description: 'A grailed.com/listings/ID-TITLE link, instead of the listing ID',
		routing: { request: { body: { url: TEXT } } },
	},
];

const sellerIdField = (operation: string, prefix: string, required: boolean): INodeProperties => ({
	displayName: 'Seller ID',
	name: `${prefix}SellerId`,
	type: 'string',
	required,
	default: '',
	placeholder: '11211389',
	displayOptions: show([operation]),
	description: required
		? 'Seller ID (seller.id of Get Listing, items[].seller.id)'
		: 'Seller ID (seller.id of Get Listing, items[].seller.id). Give one of seller ID, listing ID or URL.',
	routing: { request: { body: { seller_id: TEXT } } },
});

export const grailedOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['grailed'] } },
		options: [
			{
				name: 'Get Categories',
				value: 'categories',
				action: 'Get grailed categories',
				description: `Grailed's category tree (menswear and womenswear) with its size charts: path is the Category filter of Search Listings, slug the input of Get Category, size_filter the Size filter. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/grailed/categories'),
			},
			{
				name: 'Get Category',
				value: 'category',
				action: 'Get a grailed category',
				description: `A category page by slug: total listings for sale and the first 40 listings in Grailed's default order, with facets and price range. Use Search Listings with Category for other orders and deeper pages. ${PRICES} An unknown category is a charged 404. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/grailed/category'),
			},
			{
				name: 'Get Designer',
				value: 'designer',
				action: 'Get a grailed designer',
				description: `A designer page by slug (optionally its department or category page): bio, followers, total listings for sale and the first 40 listings in Grailed's default order, facets, price range and related pages. Designer pages ignore sort: use Search Listings with Designers for other orders and deeper pages. ${PRICES} An unknown designer is a charged 404. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/grailed/designer'),
			},
			{
				name: 'Get Designers',
				value: 'designers',
				action: 'Get grailed designers',
				description: `Every designer in Grailed's directory (about 7,300) with ID, name, slug and listing count, optionally filtered by name. name is the Designers filter of Search Listings, slug the input of Get Designer. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/grailed/designers'),
			},
			{
				name: 'Get Listing',
				value: 'listing',
				action: 'Get a grailed listing',
				description: `One listing by ID or link: status, price, price drops, sold price and the shipping the buyer paid on a sold listing (as shown by Grailed), size, condition, designers, category, photos, measurements, shipping per buyer region, the seller's public stats, and on a sold listing the rating, note, tags and date left for the sale (never who left it). ${PRICES} ${PRIVACY} A removed listing is a charged 404. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/grailed/listing'),
			},
			{
				name: 'Get Seller',
				value: 'seller',
				action: 'Get a grailed seller',
				description: `A seller's public profile stats by seller ID, listing ID or link: location, joined, sold count, rating average and count, rating tags, total bought and sold, listings for sale, followers, badges, trusted partner and managed seller flags, vacation. By seller ID the stats are read from the seller's latest rated sale: a seller with no rated sales is a charged 404 (give a listing ID instead). ${PRIVACY} ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/grailed/seller'),
			},
			{
				name: 'Get Seller Listings',
				value: 'sellerListings',
				action: 'Get grailed seller listings',
				description: `A seller's listings for sale by seller ID, listing ID or link: the first 30 in Grailed's own order and the total (there is no next page). When the listing given is itself for sale Grailed leaves it out of the list and the total. ${PRICES} ${PRIVACY} ${BILL} Costs 1 credit by listing ID or URL, 2 by seller ID.`,
				routing: request('/api/v1/grailed/seller-listings'),
			},
			{
				name: 'Get Seller Sales',
				value: 'sellerSales',
				action: 'Get grailed seller sales',
				description: `A seller's rated sales, newest first, 25 per page, as shown on the seller's feedback: rating (1-5), note, tags, date and the listing that sold, with its sold price shipping included as this feed shows it. Sales without a rating do not appear; who left a rating is never returned. An unknown seller is a charged 404. ${BILL} Costs 1 credit per page.`,
				routing: request('/api/v1/grailed/seller-sales'),
			},
			{
				name: 'Get Similar Listings',
				value: 'similar',
				action: 'Get similar grailed listings',
				description: `Up to 30 listings Grailed shows as similar to one listing (by ID or link; sold listings too). ${PRICES} An unknown listing is a charged 404. ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/grailed/similar'),
			},
			{
				name: 'Search Listings',
				value: 'search',
				action: 'Search grailed listings',
				description: `Listings for sale by keyword and / or filters (designers, category, size, condition, department, strata, ships from, badges, price range) with Grailed's sorts: 40 per page, up to 25 pages (1,000 results per query, as on Grailed), with Grailed's total and facets. Sold listings are not searchable (Grailed requires sign-in). ${PRICES} ${PRIVACY} ${BILL} Costs 1 credit for pages 1-5, 2 for 6-10, 3 for 11-15, 4 for 16-20, 5 for 21-25.`,
				routing: request('/api/v1/grailed/search'),
			},
		],
		default: 'search',
	},
];

export const grailedFields: INodeProperties[] = [
	// -- Search Listings --
	{
		displayName: 'Query',
		name: 'grailedSearchQuery',
		type: 'string',
		default: '',
		placeholder: 'rick owens geobasket',
		displayOptions: show(['search']),
		description: 'Search keywords. Optional when a filter is set.',
		routing: { request: { body: { query: TEXT } } },
	},
	options(
		'grailedSearchOptions',
		['search'],
		[
			listOption(
				'Badges',
				'grailedSearchBadges',
				'badges',
				'staff_pick, by_grailed (listed by Grailed), comma-separated',
				'staff_pick',
			),
			listOption(
				'Category',
				'grailedSearchCategory',
				'category',
				'Category paths from Get Categories, comma-separated: a top-level path (footwear, womens_tops ...) is expanded to all its subcategories; or subcategory paths (footwear.lowtop_sneakers)',
				'footwear.lowtop_sneakers',
			),
			listOption(
				'Condition',
				'grailedSearchCondition',
				'condition',
				'is_new, is_gently_used, is_used, is_worn, is_not_specified, comma-separated',
				'is_new',
			),
			listOption(
				'Department',
				'grailedSearchDepartment',
				'department',
				'menswear, womenswear, comma-separated',
				'menswear',
			),
			listOption(
				'Designers',
				'grailedSearchDesigners',
				'designers',
				'Designer names as Get Designers (name) or facets.designers list them, comma-separated, up to 20; listings by any of them',
				'Rick Owens',
			),
			listOption(
				'Ships From',
				'grailedSearchLocation',
				'location',
				'Where the listing ships from: United States, Canada, United Kingdom, Europe, Asia, Australia/NZ, Other, comma-separated',
				'United States',
			),
			{
				displayName: 'Page',
				name: 'grailedSearchPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 25 },
				description:
					'Page, 1-based, 40 listings each, up to 25. Pages 1-5 cost 1 credit, 6-10 2, 11-15 3, 16-20 4, 21-25 5 (deeper pages take longer).',
				routing: { request: { body: { page: '={{ $value }}' } } },
			},
			{
				displayName: 'Price Max',
				name: 'grailedSearchPriceMax',
				type: 'number',
				default: 0,
				typeOptions: { minValue: 0, maxValue: 1000000 },
				description: 'Highest listing price, USD',
				routing: { request: { body: { price_max: '={{ $value }}' } } },
			},
			{
				displayName: 'Price Min',
				name: 'grailedSearchPriceMin',
				type: 'number',
				default: 0,
				typeOptions: { minValue: 0, maxValue: 1000000 },
				description: 'Lowest listing price, USD',
				routing: { request: { body: { price_min: '={{ $value }}' } } },
			},
			listOption(
				'Size',
				'grailedSearchSize',
				'size',
				'Sizes as TOP-LEVEL-CATEGORY.SIZE (size_filter from Get Categories), e.g. tops.m, footwear.10, bottoms.32, comma-separated',
				'footwear.10',
			),
			{
				displayName: 'Sort',
				name: 'grailedSearchSort',
				type: 'options',
				default: 'most_relevant',
				options: [
					{ name: 'Latest Activity', value: 'latest_activity' },
					{ name: 'Most Relevant', value: 'most_relevant' },
					{ name: 'New', value: 'new' },
					{ name: 'Price: High to Low', value: 'price_desc' },
					{ name: 'Price: Low to High', value: 'price_asc' },
					{ name: 'Trending', value: 'heat' },
				],
				description:
					'Search sort (default most relevant). Latest activity: recently bumped or updated; new: newly listed; trending: Grailed\'s heat sort.',
				routing: { request: { body: { sort: '={{ $value }}' } } },
			},
			listOption(
				'Strata',
				'grailedSearchStrata',
				'strata',
				"Grailed's market sections: grailed (Grails), hype, sartorial, basic, comma-separated",
				'grailed',
			),
		],
	),

	// -- Get Listing --
	...listingFields('listing', 'grailedListing'),

	// -- Get Similar Listings --
	...listingFields('similar', 'grailedSimilar'),

	// -- Get Seller Sales --
	sellerIdField('sellerSales', 'grailedSellerSales', true),
	options('grailedSellerSalesOptions', ['sellerSales'], [
		{
			displayName: 'Page',
			name: 'grailedSellerSalesPage',
			type: 'number',
			default: 1,
			typeOptions: { minValue: 1, maxValue: 400 },
			description: 'Page, 1-based, 25 rated sales each',
			routing: { request: { body: { page: '={{ $value }}' } } },
		},
	]),

	// -- Get Seller --
	sellerIdField('seller', 'grailedSeller', false),
	...listingFields('seller', 'grailedSeller', 'a seller ID, '),

	// -- Get Seller Listings --
	sellerIdField('sellerListings', 'grailedSellerListings', false),
	...listingFields('sellerListings', 'grailedSellerListings', 'a seller ID, '),

	// -- Get Designer --
	{
		displayName: 'Slug',
		name: 'grailedDesignerSlug',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'rick-owens',
		displayOptions: show(['designer']),
		description: 'Designer slug (slug from Get Designers), e.g. rick-owens, maison-margiela, supreme',
		routing: { request: { body: { slug: '={{ String($value).trim() }}' } } },
	},
	options('grailedDesignerOptions', ['designer'], [
		{
			displayName: 'Category',
			name: 'grailedDesignerCategory',
			type: 'string',
			default: '',
			placeholder: 'footwear',
			description:
				"A category slug from Get Categories (footwear, tops, low-top-sneakers, boots ...): the designer's page for that category",
			routing: { request: { body: { category: TEXT } } },
		},
		department('grailedDesignerDepartment', "Menswear or womenswear: the designer's department page"),
	]),

	// -- Get Category --
	{
		displayName: 'Slug',
		name: 'grailedCategorySlug',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'low-top-sneakers',
		displayOptions: show(['category']),
		description: 'Category slug from Get Categories (top-level or subcategory slug), e.g. low-top-sneakers, tops, boots',
		routing: { request: { body: { slug: '={{ String($value).trim() }}' } } },
	},
	options('grailedCategoryOptions', ['category'], [
		department('grailedCategoryDepartment', 'Menswear (default) or womenswear (for womens_* categories)'),
	]),

	// -- Get Designers --
	options('grailedDesignersOptions', ['designers'], [
		{
			displayName: 'Query',
			name: 'grailedDesignersQuery',
			type: 'string',
			default: '',
			placeholder: 'margiela',
			description: 'Designers whose name contains this text',
			routing: { request: { body: { query: TEXT } } },
		},
	]),
];
