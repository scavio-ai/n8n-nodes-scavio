import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['apartmentlist'], operation, ...extra },
});

// Apartment List (apartmentlist.com, the US rental search site), 6 operations, 1 credit each;
// credits_used is the truth. US only, USD (no country). A filtered or sorted search can take up to
// about 2 minutes, so every operation carries a 240s timeout.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 240000 },
});

const byName = (a: INodeProperties, b: INodeProperties) =>
	a.displayName.localeCompare(b.displayName);
const sorted = (options: INodeProperties[]) => options.sort(byName);

const AMENITIES = [
	'is_pet_friendly', 'is_dog_friendly', 'is_cat_friendly', 'has_pool', 'has_gym', 'has_in_unit_laundry', 'has_on_site_laundry', 'has_laundry_connections', 'has_garage', 'has_parking',
	'has_hardwood_floors', 'has_dishwasher', 'has_air_conditioning', 'has_balcony', 'is_accessible', 'has_bbq', 'has_bathtub', 'has_business_center', 'has_elevator', 'has_doorman',
	'has_walk_in_closet', 'has_stainless_steel', 'has_granite_counter', 'has_garbage_disposal', 'has_furnished_option', 'has_fireplace', 'has_hot_tub', 'has_ceiling_fan',
];
const amenityName = (v: string) => {
	const words = v.replace(/^(is|has)_/, '').split('_');
	const s = words.join(' ').replace(/\bbbq\b/, 'BBQ');
	return s.charAt(0).toUpperCase() + s.slice(1);
};
const AMENITY_OPTIONS = AMENITIES.map((v) => ({ name: amenityName(v), value: v })).sort((a, b) =>
	a.name.localeCompare(b.name),
);

const BEDS = [
	{ name: '1 Bedroom', value: 1 },
	{ name: '2 Bedrooms', value: 2 },
	{ name: '3+ Bedrooms', value: 3 },
	{ name: 'Studio', value: 0 },
];

const bedsOption = (name: string, description: string): INodeProperties => ({
	displayName: 'Beds',
	name,
	type: 'multiOptions',
	default: [],
	options: BEDS,
	description,
	routing: { request: { body: { beds: '={{ $value && $value.length ? $value : undefined }}' } } },
});
const amenitiesOption = (name: string): INodeProperties => ({
	displayName: 'Amenities',
	name,
	type: 'multiOptions',
	default: [],
	options: AMENITY_OPTIONS,
	description: 'Amenity filters, all must match (up to 10; empty: any)',
	routing: { request: { body: { amenities: '={{ $value && $value.length ? $value : undefined }}' } } },
});

// The place inputs of Search Rentals and Get Market Summary: one of a place slug, city with state, or ZIP code.
const placeFields = (op: string, prefix: string): INodeProperties[] => [
	{
		displayName: 'Search By',
		name: `${prefix}By`,
		type: 'options',
		default: 'city',
		options: [
			{ name: 'City and State', value: 'city' },
			{ name: 'Location Slug', value: 'location' },
			{ name: 'ZIP Code', value: 'zip' },
		],
		displayOptions: show([op]),
		description: 'A city with its state, a place slug from Get Suggestions (city, neighborhood or ZIP code), or a ZIP code',
	},
	{
		displayName: 'City',
		name: `${prefix}City`,
		type: 'string',
		required: true,
		default: '',
		placeholder: 'Chicago',
		displayOptions: show([op], { [`${prefix}By`]: ['city'] }),
		routing: { request: { body: { city: '={{ String($value).trim() }}' } } },
		description: 'A US city name',
	},
	{
		displayName: 'State',
		name: `${prefix}State`,
		type: 'string',
		required: true,
		default: '',
		placeholder: 'IL',
		displayOptions: show([op], { [`${prefix}By`]: ['city'] }),
		routing: { request: { body: { state: '={{ String($value).trim().toUpperCase() }}' } } },
		description: 'The 2-letter US state code',
	},
	{
		displayName: 'Location Slug',
		name: `${prefix}Location`,
		type: 'string',
		required: true,
		default: '',
		placeholder: '/tx/austin',
		displayOptions: show([op], { [`${prefix}By`]: ['location'] }),
		routing: { request: { body: { location: '={{ String($value).trim() }}' } } },
		description:
			'A place slug from Get Suggestions: a city (/tx/austin), a neighborhood (/tx/austin/neighborhoods/riverside) or a ZIP code (/tx/austin/zip-78704)',
	},
	{
		displayName: 'ZIP Code',
		name: `${prefix}Zip`,
		type: 'string',
		required: true,
		default: '',
		placeholder: '78704',
		displayOptions: show([op], { [`${prefix}By`]: ['zip'] }),
		routing: { request: { body: { zip: '={{ String($value).trim() }}' } } },
		description: 'A 5-digit US ZIP code; Apartment List reads it under its city (see notes)',
	},
];

// The city inputs of Get Rent Report and Get Review Summaries: a city slug, or city with state.
const cityFields = (op: string, prefix: string): INodeProperties[] => [
	{
		displayName: 'Search By',
		name: `${prefix}By`,
		type: 'options',
		default: 'city',
		options: [
			{ name: 'City and State', value: 'city' },
			{ name: 'City Slug', value: 'slug' },
		],
		displayOptions: show([op]),
		description: 'A city with its state, or the city slug from Get Suggestions',
	},
	{
		displayName: 'City',
		name: `${prefix}City`,
		type: 'string',
		required: true,
		default: '',
		placeholder: 'Austin',
		displayOptions: show([op], { [`${prefix}By`]: ['city'] }),
		routing: { request: { body: { city: '={{ String($value).trim() }}' } } },
		description: 'A US city name',
	},
	{
		displayName: 'State',
		name: `${prefix}State`,
		type: 'string',
		required: true,
		default: '',
		placeholder: 'TX',
		displayOptions: show([op], { [`${prefix}By`]: ['city'] }),
		routing: { request: { body: { state: '={{ String($value).trim().toUpperCase() }}' } } },
		description: 'The 2-letter US state code',
	},
	{
		displayName: 'City Slug',
		name: `${prefix}Slug`,
		type: 'string',
		required: true,
		default: '',
		placeholder: '/tx/austin',
		displayOptions: show([op], { [`${prefix}By`]: ['slug'] }),
		routing: { request: { body: { city_slug: '={{ String($value).trim() }}' } } },
		description: 'The slug of a city in Get Suggestions (e.g. /tx/austin)',
	},
];

export const apartmentlistOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['apartmentlist'] } },
		options: [
			{
				name: 'Get Listing',
				value: 'listing',
				action: 'Get an apartment list listing',
				description: 'One Apartment List listing in full by link or slug',
				routing: request('/api/v1/apartmentlist/listing'),
			},
			{
				name: 'Get Market Summary',
				value: 'marketSummary',
				action: 'Get an apartment list market summary',
				description: 'Average rents and a listings summary on Apartment List for a city',
				routing: request('/api/v1/apartmentlist/market-summary'),
			},
			{
				name: 'Get Rent Report',
				value: 'rentReport',
				action: 'Get an apartment list rent report',
				description: "Apartment List's monthly rent report for a US city",
				routing: request('/api/v1/apartmentlist/rent-report'),
			},
			{
				name: 'Get Review Summaries',
				value: 'reviewSummaries',
				action: 'Get apartment list review summaries',
				description: 'Resident-review summaries on Apartment List for every listing',
				routing: request('/api/v1/apartmentlist/review-summaries'),
			},
			{
				name: 'Get Suggestions',
				value: 'suggestions',
				action: 'Get apartment list suggestions',
				description: "Apartment List's location suggestions for a city",
				routing: request('/api/v1/apartmentlist/suggestions'),
			},
			{
				name: 'Search Rentals',
				value: 'search',
				action: 'Search apartment list rentals',
				description: 'Search rentals on Apartment List in a city, neighborhood or ZIP code, 20 a page',
				routing: request('/api/v1/apartmentlist/search'),
			},
		],
		default: 'search',
	},
];

export const apartmentlistFields: INodeProperties[] = [
	// -- Search Rentals --
	...placeFields('search', 'apartmentlistSearch'),

	// -- Get Listing --
	{
		displayName: 'Listing URL or Slug',
		name: 'apartmentlistListingId',
		type: 'string',
		required: true,
		default: '',
		placeholder: '/tx/austin/the-asher',
		displayOptions: show(['listing']),
		routing: {
			request: {
				body: {
					slug: '={{ /^https?:/i.test(String($value).trim()) ? undefined : String($value).trim() }}',
					url: '={{ /^https?:/i.test(String($value).trim()) ? String($value).trim() : undefined }}',
				},
			},
		},
		description: 'The listing link or slug Search Rentals returns',
	},

	// -- Get Rent Report --
	...cityFields('rentReport', 'apartmentlistRentReport'),

	// -- Get Market Summary --
	...placeFields('marketSummary', 'apartmentlistMarketSummary'),

	// -- Get Review Summaries --
	...cityFields('reviewSummaries', 'apartmentlistReviewSummaries'),

	// -- Get Suggestions --
	{
		displayName: 'Query',
		name: 'apartmentlistSuggestionsQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'Austin',
		displayOptions: show(['suggestions']),
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
		description: 'A city, neighborhood, ZIP code, county or state (2 to 80 characters)',
	},

	// -- Additional Options --
	{
		displayName: 'Additional Options',
		name: 'apartmentlistSearchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['search']),
		options: sorted([
			amenitiesOption('apartmentlistSearchAmenities'),
			{
				displayName: 'Baths',
				name: 'apartmentlistSearchBaths',
				type: 'number',
				default: 0,
				typeOptions: { minValue: 0, maxValue: 3 },
				description: 'Bathrooms: 1, 2 or 3 (or more); 0: any',
				routing: { request: { body: { baths: '={{ $value >= 1 ? $value : undefined }}' } } },
			},
			bedsOption('apartmentlistSearchBeds', 'Bedrooms (empty: any)'),
			{
				displayName: 'Move-In Date',
				name: 'apartmentlistSearchMoveIn',
				type: 'string',
				default: '',
				placeholder: '2027-01-15',
				description: 'Move-in date, YYYY-MM-DD',
				routing: { request: { body: { move_in_date: '={{ String($value).trim().slice(0, 10) || undefined }}' } } },
			},
			{
				displayName: 'Occupancy Types',
				name: 'apartmentlistSearchOccupancy',
				type: 'multiOptions',
				default: [],
				options: [
					{ name: 'Affordable', value: 'affordable' },
					{ name: 'Co-Living', value: 'co-living' },
					{ name: 'Military', value: 'military' },
					{ name: 'Senior', value: 'senior' },
					{ name: 'Student', value: 'student' },
				],
				description: 'Occupancy types (empty: any)',
				routing: { request: { body: { occupancy_types: '={{ $value && $value.length ? $value : undefined }}' } } },
			},
			{
				displayName: 'Page',
				name: 'apartmentlistSearchPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 250 },
				description: 'Page of 20, from 1; pages says how many',
				routing: { request: { body: { page: '={{ $value === 1 ? undefined : $value }}' } } },
			},
			{
				displayName: 'Price Max',
				name: 'apartmentlistSearchPriceMax',
				type: 'number',
				default: 0,
				typeOptions: { minValue: 0, maxValue: 100000 },
				description: 'Highest monthly rent, USD (0: no limit)',
				routing: { request: { body: { price_max: '={{ $value > 0 ? $value : undefined }}' } } },
			},
			{
				displayName: 'Price Min',
				name: 'apartmentlistSearchPriceMin',
				type: 'number',
				default: 0,
				typeOptions: { minValue: 0, maxValue: 100000 },
				description: 'Lowest monthly rent, USD (0: no minimum)',
				routing: { request: { body: { price_min: '={{ $value > 0 ? $value : undefined }}' } } },
			},
			{
				displayName: 'Sort',
				name: 'apartmentlistSearchSort',
				type: 'options',
				default: '',
				options: [
					{ name: 'Best Match', value: 'best_match' },
					{ name: 'Map Order (No Sort)', value: '' },
					{ name: 'Newest', value: 'freshness' },
					{ name: 'Price: High to Low', value: 'price_desc' },
					{ name: 'Price: Low to High', value: 'price_asc' },
				],
				description: "Apartment List's sorts; without sort or filters, listings come in Apartment List's map order",
				routing: { request: { body: { sort: '={{ $value || undefined }}' } } },
			},
		]),
	},
	{
		displayName: 'Additional Options',
		name: 'apartmentlistMarketSummaryOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['marketSummary']),
		options: sorted([
			amenitiesOption('apartmentlistMarketSummaryAmenities'),
			bedsOption('apartmentlistMarketSummaryBeds', 'Bedrooms to summarize (empty: all)'),
		]),
	},
];
