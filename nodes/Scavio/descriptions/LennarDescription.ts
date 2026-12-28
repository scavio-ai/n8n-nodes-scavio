import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['lennar'], operation, ...extra },
});

// Lennar (lennar.com, the US homebuilder), 11 operations, 1 credit each; credits_used is the truth.
// US only, USD (no country). Answers usually arrive within about 15 seconds, and calls can queue behind
// the backend's concurrency limit, so every operation carries a 240s timeout.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 240000 },
});

const byName = (a: INodeProperties, b: INodeProperties) =>
	a.displayName.localeCompare(b.displayName);
const sorted = (options: INodeProperties[]) => options.sort(byName);

const numberOption = (
	displayName: string,
	name: string,
	key: string,
	max: number,
	description: string,
): INodeProperties => ({
	displayName,
	name,
	type: 'number',
	default: 0,
	typeOptions: { minValue: 0, maxValue: max },
	description,
	routing: { request: { body: { [key]: '={{ $value > 0 ? $value : undefined }}' } } },
});

const multi = (
	displayName: string,
	name: string,
	key: string,
	options: Array<{ name: string; value: string }>,
	description: string,
): INodeProperties => ({
	displayName,
	name,
	type: 'multiOptions',
	default: [],
	options,
	description,
	routing: { request: { body: { [key]: '={{ $value && $value.length ? $value : undefined }}' } } },
});

const trimmed = (key: string) => ({ request: { body: { [key]: '={{ String($value).trim() }}' } } });

const comnumField = (name: string, operation: string): INodeProperties => ({
	displayName: 'Community Number',
	name,
	type: 'string',
	required: true,
	default: '',
	placeholder: '22704',
	displayOptions: show([operation]),
	routing: trimmed('comnum'),
	description: 'A Lennar community number (comnum in Search answers), 2 to 8 digits',
});

const lotIdField = (name: string, operation: string): INodeProperties => ({
	displayName: 'Lot ID',
	name,
	type: 'string',
	required: true,
	default: '',
	placeholder: '22704535134',
	displayOptions: show([operation]),
	routing: trimmed('lot_id'),
	description: 'A Lennar homesite lot ID (homes[].lot_id in Search answers)',
});

const marketField = (name: string, operation: string): INodeProperties => ({
	displayName: 'Market Code',
	name,
	type: 'string',
	required: true,
	default: '',
	placeholder: 'DAL',
	displayOptions: show([operation]),
	routing: trimmed('market'),
	description: 'A Lennar market code (from Get Markets, e.g. DAL, PHO, ORL, HOU)',
});

export const lennarOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['lennar'] } },
		options: [
			{
				name: 'Get Community',
				value: 'community',
				action: 'Get a lennar community',
				description: 'One Lennar community by community number',
				routing: request('/api/v1/lennar/community'),
			},
			{
				name: 'Get Home',
				value: 'home',
				action: 'Get a lennar home',
				description: 'One Lennar homesite by lot ID',
				routing: request('/api/v1/lennar/home'),
			},
			{
				name: 'Get Market',
				value: 'market',
				action: 'Get a lennar market',
				description: 'One Lennar metro market by market code',
				routing: request('/api/v1/lennar/market'),
			},
			{
				name: 'Get Markets',
				value: 'markets',
				action: 'Get lennar markets',
				description: 'Every state and metro market Lennar builds in',
				routing: request('/api/v1/lennar/markets'),
			},
			{
				name: 'Get Master-Planned Community',
				value: 'masterPlanned',
				action: 'Get a lennar master planned community',
				description: 'One Lennar master-planned community by ID',
				routing: request('/api/v1/lennar/master-planned'),
			},
			{
				name: 'Get Payment Estimate',
				value: 'payment',
				action: 'Get a lennar payment estimate',
				description: "The monthly payment estimate Lennar's calculator gives for a homesite",
				routing: request('/api/v1/lennar/payment'),
			},
			{
				name: 'Get Plan',
				value: 'plan',
				action: 'Get a lennar plan',
				description: 'One Lennar floor plan by community number and plan number',
				routing: request('/api/v1/lennar/plan'),
			},
			{
				name: 'Get Promotions',
				value: 'promotions',
				action: 'Get lennar promotions',
				description: 'The market-wide promotion Lennar shows for a market',
				routing: request('/api/v1/lennar/promotions'),
			},
			{
				name: 'Get Suggestions',
				value: 'suggestions',
				action: 'Get lennar suggestions',
				description: 'The places, communities and plans Lennar suggests for a few letters',
				routing: request('/api/v1/lennar/suggestions'),
			},
			{
				name: 'Resolve Link',
				value: 'resolve',
				action: 'Resolve a lennar link',
				description: 'Identify what a lennar.com link points to',
				routing: request('/api/v1/lennar/resolve'),
			},
			{
				name: 'Search',
				value: 'search',
				action: 'Search lennar',
				description: 'Search Lennar new homes or communities',
				routing: request('/api/v1/lennar/search'),
			},
		],
		default: 'search',
	},
];

export const lennarFields: INodeProperties[] = [
	// -- Search --
	{
		displayName: 'Mode',
		name: 'lennarSearchMode',
		type: 'options',
		default: 'homes',
		options: [
			{ name: 'Communities', value: 'communities' },
			{ name: 'Homes', value: 'homes' },
		],
		displayOptions: show(['search']),
		routing: { request: { body: { mode: '={{ $value === "homes" ? undefined : $value }}' } } },
		description: 'Homes (homesites and floor plans) or communities (communities and master-planned communities)',
	},
	{
		displayName: 'Search By',
		name: 'lennarSearchBy',
		type: 'options',
		default: 'market',
		options: [
			{ name: 'City', value: 'city' },
			{ name: 'Coordinates', value: 'coordinates' },
			{ name: 'Map Box', value: 'bounds' },
			{ name: 'Market Code', value: 'market' },
			{ name: 'State', value: 'state' },
			{ name: 'Text', value: 'text' },
		],
		displayOptions: show(['search']),
		description: 'The place to search: a market code, a state, a city, Lennar text search, a point or a map box',
	},
	{
		displayName: 'Market Code',
		name: 'lennarSearchMarket',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'DAL',
		displayOptions: show(['search'], { lennarSearchBy: ['market'] }),
		routing: trimmed('market'),
		description: 'A Lennar market code (from Get Markets, e.g. DAL, PHO, ORL, HOU)',
	},
	{
		displayName: 'State',
		name: 'lennarSearchState',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'TX',
		displayOptions: show(['search'], { lennarSearchBy: ['state'] }),
		routing: trimmed('state'),
		description: 'A two-letter state code',
	},
	{
		displayName: 'City',
		name: 'lennarSearchCity',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'Katy',
		displayOptions: show(['search'], { lennarSearchBy: ['city'] }),
		routing: trimmed('city'),
		description: 'A city name (cities from Get Market)',
	},
	{
		displayName: 'Text',
		name: 'lennarSearchText',
		type: 'string',
		required: true,
		default: '',
		displayOptions: show(['search'], { lennarSearchBy: ['text'] }),
		routing: trimmed('text'),
		description: 'Lennar text search: it matches community and plan names (use Get Suggestions for places)',
	},
	{
		displayName: 'Latitude',
		name: 'lennarSearchLatitude',
		type: 'number',
		required: true,
		default: 0,
		typeOptions: { minValue: 17, maxValue: 72, numberPrecision: 6 },
		displayOptions: show(['search'], { lennarSearchBy: ['coordinates'] }),
		routing: { request: { body: { latitude: '={{ $value }}' } } },
		description: 'Latitude of the point (e.g. 32.7767)',
	},
	{
		displayName: 'Longitude',
		name: 'lennarSearchLongitude',
		type: 'number',
		required: true,
		default: 0,
		typeOptions: { minValue: -180, maxValue: -60, numberPrecision: 6 },
		displayOptions: show(['search'], { lennarSearchBy: ['coordinates'] }),
		routing: { request: { body: { longitude: '={{ $value }}' } } },
		description: 'Longitude of the point (e.g. -96.797)',
	},
	{
		displayName: 'Radius (Miles)',
		name: 'lennarSearchRadius',
		type: 'number',
		default: 0,
		typeOptions: { minValue: 0, maxValue: 100 },
		displayOptions: show(['search'], { lennarSearchBy: ['coordinates'] }),
		routing: { request: { body: { radius: '={{ $value > 0 ? $value : undefined }}' } } },
		description: 'Miles around the point, 1 to 100 (0: Lennar default)',
	},
	{
		displayName: 'North',
		name: 'lennarSearchNorth',
		type: 'number',
		required: true,
		default: 0,
		typeOptions: { numberPrecision: 6 },
		displayOptions: show(['search'], { lennarSearchBy: ['bounds'] }),
		routing: {
			request: {
				body: {
					bounds:
						'={{ { north: $value, east: $parameter.lennarSearchEast, south: $parameter.lennarSearchSouth, west: $parameter.lennarSearchWest } }}',
				},
			},
		},
		description: "The map box's north latitude (a suggestion's search.bounds)",
	},
	{
		displayName: 'East',
		name: 'lennarSearchEast',
		type: 'number',
		required: true,
		default: 0,
		typeOptions: { numberPrecision: 6 },
		displayOptions: show(['search'], { lennarSearchBy: ['bounds'] }),
		description: "The map box's east longitude",
	},
	{
		displayName: 'South',
		name: 'lennarSearchSouth',
		type: 'number',
		required: true,
		default: 0,
		typeOptions: { numberPrecision: 6 },
		displayOptions: show(['search'], { lennarSearchBy: ['bounds'] }),
		description: "The map box's south latitude",
	},
	{
		displayName: 'West',
		name: 'lennarSearchWest',
		type: 'number',
		required: true,
		default: 0,
		typeOptions: { numberPrecision: 6 },
		displayOptions: show(['search'], { lennarSearchBy: ['bounds'] }),
		description: "The map box's west longitude",
	},

	// -- Get Community / Get Plan / Get Home / Get Payment Estimate --
	comnumField('lennarCommunityComnum', 'community'),
	comnumField('lennarPlanComnum', 'plan'),
	{
		displayName: 'Plan Number',
		name: 'lennarPlanNumber',
		type: 'string',
		required: true,
		default: '',
		placeholder: '4504',
		displayOptions: show(['plan']),
		routing: trimmed('plan_number'),
		description: "A plan number (plans[].plan_number from Get Community)",
	},
	lotIdField('lennarHomeLotId', 'home'),
	lotIdField('lennarPaymentLotId', 'payment'),
	comnumField('lennarPaymentComnum', 'payment'),
	{
		displayName: 'Down Payment',
		name: 'lennarPaymentDownPayment',
		type: 'number',
		required: true,
		default: 40000,
		typeOptions: { minValue: 0, maxValue: 50000000 },
		displayOptions: show(['payment']),
		routing: { request: { body: { down_payment: '={{ $value }}' } } },
		description: 'Down payment, USD',
	},
	{
		displayName: 'Interest Rate',
		name: 'lennarPaymentInterestRate',
		type: 'number',
		required: true,
		default: 0.065,
		typeOptions: { minValue: 0.0001, maxValue: 1, numberPrecision: 4 },
		displayOptions: show(['payment']),
		routing: { request: { body: { interest_rate: '={{ $value }}' } } },
		description: 'Interest rate as a decimal: 0.065 for 6.5% (values above 1 are refused)',
	},

	// -- Get Master-Planned Community --
	{
		displayName: 'Master-Planned Community ID',
		name: 'lennarMasterPlannedId',
		type: 'number',
		required: true,
		default: 0,
		typeOptions: { minValue: 1 },
		placeholder: '1916',
		displayOptions: show(['masterPlanned']),
		routing: { request: { body: { mpc_id: '={{ $value }}' } } },
		description: 'A master-planned community ID (mpc_id in Search answers with Mode Communities)',
	},

	// -- Get Market / Get Promotions --
	marketField('lennarMarketCode', 'market'),
	marketField('lennarPromotionsMarket', 'promotions'),

	// -- Get Suggestions --
	{
		displayName: 'Query',
		name: 'lennarSuggestionsQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'Katy',
		displayOptions: show(['suggestions']),
		routing: trimmed('query'),
		description: 'The start of a city, ZIP code, region, community or plan name (2 to 80 characters)',
	},

	// -- Resolve Link --
	{
		displayName: 'Link or Path',
		name: 'lennarResolveUrl',
		type: 'string',
		required: true,
		default: '',
		displayOptions: show(['resolve']),
		routing: {
			request: {
				body: {
					url: '={{ /^https?:/i.test(String($value).trim()) ? String($value).trim() : undefined }}',
					path: '={{ /^https?:/i.test(String($value).trim()) ? undefined : String($value).trim() }}',
				},
			},
		},
		description: 'A lennar.com community, plan, home or master-planned community link, or its path (/new-homes/...)',
	},

	// -- Additional Options --
	{
		displayName: 'Additional Options',
		name: 'lennarSearchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['search']),
		options: sorted([
			multi(
				'Availability',
				'lennarSearchAvailability',
				'availability',
				[
					{ name: 'Coming Soon', value: 'coming_soon' },
					{ name: 'Future Release', value: 'future_release' },
					{ name: 'Quick Move-In', value: 'quick_move_in' },
					{ name: 'Under Construction', value: 'under_construction' },
				],
				'Homesite availability (empty: any)',
			),
			numberOption('Baths Min', 'lennarSearchBathsMin', 'baths_min', 6, 'Fewest bathrooms, 1 to 6 (0: any)'),
			numberOption('Beds Min', 'lennarSearchBedsMin', 'beds_min', 6, 'Fewest bedrooms, 1 to 6 (0: any)'),
			multi(
				'Community Status',
				'lennarSearchCommunityStatus',
				'community_status',
				[
					{ name: 'Active', value: 'active' },
					{ name: 'Coming Soon', value: 'coming_soon' },
					{ name: 'Sold Out', value: 'sold_out' },
				],
				'Community status (empty: any)',
			),
			multi(
				'Community Types',
				'lennarSearchCommunityTypes',
				'community_types',
				[
					{ name: 'Active Adult (55+)', value: 'active_adult' },
					{ name: 'Lifestyle', value: 'lifestyle' },
				],
				'Community types (empty: any)',
			),
			{
				displayName: 'Feature Codes',
				name: 'lennarSearchFeatures',
				type: 'string',
				default: '',
				placeholder: 'SSTORY, 3GAR',
				description: 'Up to 10 feature codes, comma-separated, as Get Market gives them (features[].code)',
				routing: {
					request: {
						body: {
							features:
								'={{ String($value).trim() ? String($value).split(",").map((s) => s.trim()).filter((s) => s) : undefined }}',
						},
					},
				},
			},
			multi(
				'Home Types',
				'lennarSearchHomeTypes',
				'home_types',
				[
					{ name: 'Multi-Family', value: 'multi_family' },
					{ name: 'Next Gen', value: 'next_gen' },
					{ name: 'Single Family', value: 'single_family' },
					{ name: 'Single Story', value: 'single_story' },
				],
				'Home types (empty: any)',
			),
			{
				displayName: 'Page',
				name: 'lennarSearchPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 1000 },
				description: 'Page, from 1; has_more says whether another exists',
				routing: { request: { body: { page: '={{ $value > 1 ? $value : undefined }}' } } },
			},
			{
				displayName: 'Page Size',
				name: 'lennarSearchPageSize',
				type: 'number',
				default: 25,
				typeOptions: { minValue: 1, maxValue: 200 },
				description: 'Results per page, 1 to 200',
				routing: { request: { body: { page_size: '={{ $value === 25 ? undefined : $value }}' } } },
			},
			numberOption('Price Max', 'lennarSearchPriceMax', 'price_max', 50000000, 'Highest price, USD (0: any)'),
			numberOption('Price Min', 'lennarSearchPriceMin', 'price_min', 50000000, 'Lowest price, USD (0: any)'),
			{
				displayName: 'School District',
				name: 'lennarSearchSchoolDistrict',
				type: 'string',
				default: '',
				description: 'A school district code as Get Market gives it (school_districts[].code)',
				routing: { request: { body: { school_district: '={{ String($value).trim() || undefined }}' } } },
			},
			multi(
				'School Levels',
				'lennarSearchSchoolLevels',
				'school_levels',
				[
					{ name: 'Elementary', value: 'elementary' },
					{ name: 'High', value: 'high' },
					{ name: 'Middle', value: 'middle' },
				],
				'School levels (empty: any)',
			),
			{
				displayName: 'School Rating',
				name: 'lennarSearchSchoolRating',
				type: 'options',
				default: '',
				options: [
					{ name: 'A', value: 'A' },
					{ name: 'Any', value: '' },
					{ name: 'B', value: 'B' },
					{ name: 'C', value: 'C' },
					{ name: 'D', value: 'D' },
				],
				description: "Lennar's school rating filter",
				routing: { request: { body: { school_rating: '={{ $value || undefined }}' } } },
			},
			multi(
				'School Types',
				'lennarSearchSchoolTypes',
				'school_types',
				[
					{ name: 'Charter', value: 'charter' },
					{ name: 'Private', value: 'private' },
					{ name: 'Public', value: 'public' },
				],
				'School types (empty: any)',
			),
			{
				displayName: 'Sort',
				name: 'lennarSearchSort',
				type: 'options',
				default: 'featured',
				options: [
					{ name: 'Distance (Needs Coordinates)', value: 'distance' },
					{ name: 'Featured', value: 'featured' },
					{ name: 'Newest', value: 'newest' },
					{ name: 'Price: High to Low', value: 'price_desc' },
					{ name: 'Price: Low to High', value: 'price_asc' },
					{ name: 'Square Feet: High to Low', value: 'sqft_desc' },
					{ name: 'Square Feet: Low to High', value: 'sqft_asc' },
				],
				description: "Lennar's sort options",
				routing: { request: { body: { sort: '={{ $value === "featured" ? undefined : $value }}' } } },
			},
			numberOption('Sqft Max', 'lennarSearchSqftMax', 'sqft_max', 50000, 'Largest living area, square feet (0: any)'),
			numberOption('Sqft Min', 'lennarSearchSqftMin', 'sqft_min', 50000, 'Smallest living area, square feet (0: any)'),
		]),
	},
	{
		displayName: 'Additional Options',
		name: 'lennarSuggestionsOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['suggestions']),
		options: sorted([
			{
				displayName: 'Limit',
				name: 'lennarSuggestionsLimit',
				type: 'number',
				default: 10,
				typeOptions: { minValue: 1, maxValue: 20 },
				description: 'Max number of results to return',
				routing: { request: { body: { limit: '={{ $value === 10 ? undefined : $value }}' } } },
			},
			{
				displayName: 'Market Code',
				name: 'lennarSuggestionsMarket',
				type: 'string',
				default: '',
				placeholder: 'HOU',
				description: 'Favor one market (a market code)',
				routing: { request: { body: { market: '={{ String($value).trim() || undefined }}' } } },
			},
		]),
	},
];
