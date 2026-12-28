import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['carscom'], operation, ...extra },
});

// Cars.com (cars.com, the US car marketplace run by Cars Commerce), 8 operations, 1 credit each;
// credits_used is the truth. US only (no country), prices in USD. Search Listings and Find
// Dealers need a US ZIP. Search pages can take up to about 80 s and a retry can follow, so every
// operation carries a 240s timeout.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 240000 },
});

// Comma-separated text -> string array, blanks dropped; empty -> not sent.
const splitList =
	'={{ String($value).split(",").map(s => s.trim()).filter(Boolean).length ? String($value).split(",").map(s => s.trim()).filter(Boolean) : undefined }}';
const trimmed = '={{ String($value).trim() || undefined }}';
const isUrl = '/^https?:/i.test(String($value).trim())';

const byName = (a: INodeProperties, b: INodeProperties) =>
	a.displayName.localeCompare(b.displayName);
const sorted = (options: INodeProperties[]) => options.sort(byName);

const zipField = (name: string, operation: string): INodeProperties => ({
	displayName: 'ZIP Code',
	name,
	type: 'string',
	required: true,
	default: '',
	placeholder: '10001',
	displayOptions: show([operation]),
	routing: { request: { body: { zip: '={{ String($value).trim() }}' } } },
	description: 'A 5-digit US ZIP code: Cars.com searches around it. An unknown ZIP answers 400.',
});

const dealerField = (name: string, operation: string): INodeProperties => ({
	displayName: 'Dealer ID or URL',
	name,
	type: 'string',
	required: true,
	default: '',
	placeholder: '97701',
	displayOptions: show([operation]),
	routing: {
		request: {
			body: {
				dealer_id: `={{ ${isUrl} ? undefined : String($value).trim() }}`,
				url: `={{ ${isUrl} ? String($value).trim() : undefined }}`,
			},
		},
	},
	description:
		"A Cars.com dealer ID (digits: a listing's dealer ID or a Find Dealers result) or a cars.com/dealers/ link",
});

const pageOption = (name: string, max: number, size: string): INodeProperties => ({
	displayName: 'Page',
	name,
	type: 'number',
	default: 1,
	typeOptions: { minValue: 1, maxValue: max },
	description: `Page (at most ${max}); ${size}`,
	routing: { request: { body: { page: '={{ $value === 1 ? undefined : $value }}' } } },
});

const reviewOptions = (prefix: string, sizes: number[]): INodeProperties[] => [
	pageOption(`${prefix}Page`, 1000, 'Page Size reviews a page'),
	{
		displayName: 'Page Size',
		name: `${prefix}PageSize`,
		type: 'options',
		default: 20,
		options: sizes.map((s) => ({ name: String(s), value: s })),
		description: 'Reviews a page',
		routing: { request: { body: { page_size: '={{ $value === 20 ? undefined : $value }}' } } },
	},
	{
		displayName: 'Sort',
		name: `${prefix}Sort`,
		type: 'options',
		default: 'most_recent',
		options: [
			{ name: 'Highest Rated', value: 'highest_rated' },
			{ name: 'Lowest Rated', value: 'lowest_rated' },
			{ name: 'Most Helpful', value: 'most_helpful' },
			{ name: 'Most Recent', value: 'most_recent' },
		],
		description: 'Review order',
		routing: { request: { body: { sort: '={{ $value === "most_recent" ? undefined : $value }}' } } },
	},
];

const RADII = [10, 20, 30, 40, 50, 75, 100, 150, 200, 250, 500, 750, 1000];
const DEALER_RADII = [10, 20, 30, 40, 50, 75, 100, 150, 200, 250, 500];
const MILEAGES = [10000, 20000, 30000, 40000, 50000, 60000, 70000, 80000, 90000, 100000, 150000, 200000, 250000];

export const carscomOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['carscom'] } },
		options: [
			{
				name: 'Find Dealers',
				value: 'dealers',
				action: 'Find carscom dealers',
				description: 'Find car dealers on Cars.com around a US ZIP',
				routing: request('/api/v1/carscom/dealers'),
			},
			{
				name: 'Get Dealer',
				value: 'dealer',
				action: 'Get a carscom dealer',
				description: "A car dealer's public profile on Cars.com by dealer ID",
				routing: request('/api/v1/carscom/dealer'),
			},
			{
				name: 'Get Dealer Inventory',
				value: 'dealer-inventory',
				action: 'Get carscom dealer inventory',
				description: "A dealer's vehicles for sale on Cars.com",
				routing: request('/api/v1/carscom/dealer-inventory'),
			},
			{
				name: 'Get Dealer Reviews',
				value: 'dealer-reviews',
				action: 'Get carscom dealer reviews',
				description: "A dealer's customer reviews on Cars.com",
				routing: request('/api/v1/carscom/dealer-reviews'),
			},
			{
				name: 'Get Listing',
				value: 'listing',
				action: 'Get a carscom listing',
				description: 'One car listing on Cars.com by listing ID or link',
				routing: request('/api/v1/carscom/listing'),
			},
			{
				name: 'Get Model Reviews',
				value: 'model-reviews',
				action: 'Get carscom model reviews',
				description: 'Owner reviews of one model year on Cars.com by make, model and year',
				routing: request('/api/v1/carscom/model-reviews'),
			},
			{
				name: 'Get Research',
				value: 'research',
				action: 'Get carscom research',
				description: 'Car research pages on Cars.com',
				routing: request('/api/v1/carscom/research'),
			},
			{
				name: 'Search Listings',
				value: 'search',
				action: 'Search carscom listings',
				description: 'Search the car listings of Cars.com',
				routing: request('/api/v1/carscom/search'),
			},
		],
		default: 'search',
	},
];

export const carscomFields: INodeProperties[] = [
	// -- Search Listings --
	zipField('carscomSearchZip', 'search'),

	// -- Get Listing --
	{
		displayName: 'Listing ID or URL',
		name: 'carscomListing',
		type: 'string',
		required: true,
		default: '',
		placeholder: '90e3df05-5f5e-4f4d-a474-79eb2077c99a',
		displayOptions: show(['listing']),
		routing: {
			request: {
				body: {
					listing_id: `={{ ${isUrl} ? undefined : String($value).trim() }}`,
					url: `={{ ${isUrl} ? String($value).trim() : undefined }}`,
				},
			},
		},
		description: 'A Cars.com listing ID (listing_id from Search Listings) or a cars.com/vehicledetail/ link',
	},

	// -- Dealer operations --
	dealerField('carscomDealerId', 'dealer'),
	dealerField('carscomInventoryDealerId', 'dealer-inventory'),
	dealerField('carscomReviewsDealerId', 'dealer-reviews'),

	// -- Get Model Reviews, Get Research --
	{
		displayName: 'Make',
		name: 'carscomMake',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'Toyota',
		displayOptions: show(['model-reviews', 'research']),
		routing: { request: { body: { make: '={{ String($value).trim() }}' } } },
		description: 'A make as Cars.com lists it (Toyota, Ford, Land Rover ...) or its slug',
	},
	{
		displayName: 'Model',
		name: 'carscomReviewsModel',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'RAV4',
		displayOptions: show(['model-reviews']),
		routing: { request: { body: { model: '={{ String($value).trim() }}' } } },
		description: "A model of the make: the name (RAV4, F-150) or Cars.com's slug (rav4, f_150)",
	},
	{
		displayName: 'Year',
		name: 'carscomReviewsYear',
		type: 'number',
		required: true,
		default: 2019,
		typeOptions: { minValue: 1900, maxValue: 2028 },
		displayOptions: show(['model-reviews']),
		routing: { request: { body: { year: '={{ $value }}' } } },
		description: 'The model year',
	},

	// -- Find Dealers --
	zipField('carscomDealersZip', 'dealers'),

	// -- Additional Options --
	{
		displayName: 'Additional Options',
		name: 'carscomSearchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['search']),
		options: sorted([
			{
				displayName: 'Stock Type',
				name: 'carscomSearchStockType',
				type: 'options',
				default: 'all',
				options: [
					{ name: 'All (New, Used and Certified)', value: 'all' },
					{ name: 'Certified Pre-Owned', value: 'cpo' },
					{ name: 'New', value: 'new' },
					{ name: 'New and Certified', value: 'new_cpo' },
					{ name: 'Used', value: 'used' },
				],
				description: 'Which cars to search',
				routing: { request: { body: { stock_type: '={{ $value === "all" ? undefined : $value }}' } } },
			},
			{
				displayName: 'Make',
				name: 'carscomSearchMake',
				type: 'string',
				default: '',
				placeholder: 'Toyota',
				description: 'A make as Cars.com lists it or its slug (land_rover)',
				routing: { request: { body: { make: trimmed } } },
			},
			{
				displayName: 'Model',
				name: 'carscomSearchModel',
				type: 'string',
				default: '',
				placeholder: 'RAV4',
				description: "A model of Make: the name or Cars.com's slug (f_150). Needs Make.",
				routing: { request: { body: { model: trimmed } } },
			},
			{
				displayName: 'Radius (Miles)',
				name: 'carscomSearchRadius',
				type: 'options',
				default: 50,
				options: RADII.map((r) => ({ name: `${r} Miles`, value: r })),
				description: 'Miles around the ZIP',
				routing: { request: { body: { radius: '={{ $value === 50 ? undefined : $value }}' } } },
			},
			pageOption('carscomSearchPage', 417, '24 listings a page'),
			{
				displayName: 'Sort',
				name: 'carscomSearchSort',
				type: 'options',
				default: 'best_match',
				options: [
					{ name: 'Best Deal', value: 'best_deal' },
					{ name: 'Best Match', value: 'best_match' },
					{ name: 'Distance', value: 'distance' },
					{ name: 'Listed: Newest', value: 'listed_newest' },
					{ name: 'Listed: Oldest', value: 'listed_oldest' },
					{ name: 'Mileage: High to Low', value: 'mileage_high' },
					{ name: 'Mileage: Low to High', value: 'mileage_low' },
					{ name: 'Price: High to Low', value: 'price_high' },
					{ name: 'Price: Low to High', value: 'price_low' },
					{ name: 'Year: Newest', value: 'year_newest' },
					{ name: 'Year: Oldest', value: 'year_oldest' },
				],
				description: "Result order (Cars.com's 11 sorts)",
				routing: { request: { body: { sort: '={{ $value === "best_match" ? undefined : $value }}' } } },
			},
			{
				displayName: 'Year Min',
				name: 'carscomSearchYearMin',
				type: 'number',
				default: 0,
				typeOptions: { minValue: 0, maxValue: 2028 },
				description: 'Earliest model year, 1900-2028 (0: no minimum)',
				routing: { request: { body: { year_min: '={{ $value || undefined }}' } } },
			},
			{
				displayName: 'Year Max',
				name: 'carscomSearchYearMax',
				type: 'number',
				default: 0,
				typeOptions: { minValue: 0, maxValue: 2028 },
				description: 'Latest model year, 1900-2028 (0: no maximum)',
				routing: { request: { body: { year_max: '={{ $value || undefined }}' } } },
			},
			{
				displayName: 'Min Price',
				name: 'carscomSearchPriceMin',
				type: 'number',
				default: 0,
				typeOptions: { minValue: 0 },
				description: 'Lowest list price, whole USD (0: no minimum)',
				routing: { request: { body: { price_min: '={{ $value || undefined }}' } } },
			},
			{
				displayName: 'Max Price',
				name: 'carscomSearchPriceMax',
				type: 'number',
				default: 0,
				typeOptions: { minValue: 0 },
				description: 'Highest list price, whole USD (0: no maximum)',
				routing: { request: { body: { price_max: '={{ $value || undefined }}' } } },
			},
			{
				displayName: 'Max Mileage',
				name: 'carscomSearchMileageMax',
				type: 'options',
				default: 0,
				options: [
					{ name: 'Any', value: 0 },
					...MILEAGES.map((m) => ({ name: `${m.toLocaleString('en-US')} Miles`, value: m })),
				],
				description: "Most miles, one of Cars.com's steps",
				routing: { request: { body: { mileage_max: '={{ $value || undefined }}' } } },
			},
			{
				displayName: 'Trims',
				name: 'carscomSearchTrims',
				type: 'string',
				default: '',
				placeholder: 'XLE, XLE Premium',
				description: 'Trims of Make + Model, comma-separated names or slugs (at most 10). Needs Make and Model.',
				routing: { request: { body: { trims: splitList } } },
			},
			{
				displayName: 'Drivetrain',
				name: 'carscomSearchDrivetrain',
				type: 'multiOptions',
				default: [],
				options: [
					{ name: 'All-Wheel Drive', value: 'all_wheel_drive' },
					{ name: 'Four-Wheel Drive', value: 'four_wheel_drive' },
					{ name: 'Front-Wheel Drive', value: 'front_wheel_drive' },
					{ name: 'Rear-Wheel Drive', value: 'rear_wheel_drive' },
				],
				description: 'Drivetrains (empty: any)',
				routing: { request: { body: { drivetrain: '={{ $value && $value.length ? $value : undefined }}' } } },
			},
			{
				displayName: 'Exterior Color',
				name: 'carscomSearchExteriorPaint',
				type: 'string',
				default: '',
				placeholder: 'white, gray',
				description: 'Exterior colors, comma-separated (black, white, gray, silver, blue, red ...; at most 12)',
				routing: { request: { body: { exterior_color: splitList } } },
			},
			{
				displayName: 'Deal Rating',
				name: 'carscomSearchDealRating',
				type: 'multiOptions',
				default: [],
				options: [
					{ name: 'Fair Deal', value: 'fair' },
					{ name: 'Good Deal', value: 'good' },
					{ name: 'Great Deal', value: 'great' },
				],
				description: 'Cars.com deal ratings (empty: any)',
				routing: { request: { body: { deal_rating: '={{ $value && $value.length ? $value : undefined }}' } } },
			},
			{
				displayName: 'Body Style',
				name: 'carscomSearchBodyStyle',
				type: 'string',
				default: '',
				placeholder: 'suv, sedan',
				description: 'Body styles, comma-separated (suv, sedan, truck, coupe, hatchback, minivan, wagon, convertible ...; at most 10)',
				routing: { request: { body: { body_style: splitList } } },
			},
			{
				displayName: 'Seller Type',
				name: 'carscomSearchSellerType',
				type: 'options',
				default: '',
				options: [
					{ name: 'Any', value: '' },
					{ name: 'Dealership', value: 'dealership' },
					{ name: 'Private Seller', value: 'private' },
				],
				description: 'Dealership or private sellers',
				routing: { request: { body: { seller_type: '={{ $value || undefined }}' } } },
			},
			{
				displayName: 'Keyword',
				name: 'carscomSearchKeyword',
				type: 'string',
				default: '',
				placeholder: 'tow package',
				description: "Cars.com's keyword filter: words in the listing",
				routing: { request: { body: { keyword: trimmed } } },
			},
			{
				displayName: 'Include Facets',
				name: 'carscomSearchIncludeFacets',
				type: 'boolean',
				default: false,
				description: "Whether to also return the site's filter options with result counts for this search",
				routing: { request: { body: { include_facets: '={{ $value ? true : undefined }}' } } },
			},
		]),
	},
	{
		displayName: 'Additional Options',
		name: 'carscomInventoryOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['dealer-inventory']),
		options: [pageOption('carscomInventoryPage', 500, '24 vehicles a page')],
	},
	{
		displayName: 'Additional Options',
		name: 'carscomDealerReviewsOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['dealer-reviews']),
		options: sorted(reviewOptions('carscomDealerReviews', [10, 20, 30, 40])),
	},
	{
		displayName: 'Additional Options',
		name: 'carscomModelReviewsOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['model-reviews']),
		options: sorted(reviewOptions('carscomModelReviews', [10, 20, 30, 50, 100, 200])),
	},
	{
		displayName: 'Additional Options',
		name: 'carscomDealersOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['dealers']),
		options: sorted([
			{
				displayName: 'Radius (Miles)',
				name: 'carscomDealersRadius',
				type: 'options',
				default: 30,
				options: DEALER_RADII.map((r) => ({ name: `${r} Miles`, value: r })),
				description: 'Miles around the ZIP',
				routing: { request: { body: { radius: '={{ $value === 30 ? undefined : $value }}' } } },
			},
			{
				displayName: 'Make',
				name: 'carscomDealersMake',
				type: 'string',
				default: '',
				placeholder: 'Toyota',
				description: 'Only dealers that sell this make',
				routing: { request: { body: { make: trimmed } } },
			},
			{
				displayName: 'Min Rating',
				name: 'carscomDealersMinRating',
				type: 'options',
				default: 0,
				options: [
					{ name: 'Any', value: 0 },
					{ name: '1 & Up', value: 1 },
					{ name: '2 & Up', value: 2 },
					{ name: '3 & Up', value: 3 },
					{ name: '4 & Up', value: 4 },
				],
				description: 'Lowest dealer rating',
				routing: { request: { body: { min_rating: '={{ $value || undefined }}' } } },
			},
			{
				displayName: 'Sort',
				name: 'carscomDealersSort',
				type: 'options',
				default: 'rating',
				options: [
					{ name: 'Distance', value: 'distance' },
					{ name: 'Name', value: 'name' },
					{ name: 'Rating', value: 'rating' },
				],
				description: 'Dealer order',
				routing: { request: { body: { sort: '={{ $value === "rating" ? undefined : $value }}' } } },
			},
			{
				displayName: 'Dealer Name',
				name: 'carscomDealersName',
				type: 'string',
				default: '',
				placeholder: 'toyota',
				description: "Words in the dealer's name",
				routing: { request: { body: { dealer_name: trimmed } } },
			},
			pageOption('carscomDealersPage', 500, 'about 20 dealers a page'),
		]),
	},
	{
		displayName: 'Additional Options',
		name: 'carscomResearchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['research']),
		options: sorted([
			{
				displayName: 'Model',
				name: 'carscomResearchModel',
				type: 'string',
				default: '',
				placeholder: 'RAV4',
				description: "A model of the make: the name or Cars.com's slug",
				routing: { request: { body: { model: trimmed } } },
			},
			{
				displayName: 'Year',
				name: 'carscomResearchYear',
				type: 'number',
				default: 0,
				typeOptions: { minValue: 0, maxValue: 2028 },
				description: 'A model year, with Model (0: none)',
				routing: { request: { body: { year: '={{ $value || undefined }}' } } },
			},
			{
				displayName: 'Level',
				name: 'carscomResearchLevel',
				type: 'options',
				default: '',
				options: [
					{ name: 'Automatic', value: '' },
					{ name: 'Make', value: 'make' },
					{ name: 'Model', value: 'model' },
					{ name: 'Model Year', value: 'model_year' },
					{ name: 'Trims', value: 'trims' },
				],
				description:
					'Automatic: make without Model, model without Year, model year with Year. Model, Model Year and Trims need Model; Model Year and Trims need Year.',
				routing: { request: { body: { level: '={{ $value || undefined }}' } } },
			},
		]),
	},
];
