import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['uhaul'], operation, ...extra },
});

// U-Haul (uhaul.com, the US and Canada truck rental and self-storage company), 8 operations, 1 credit each;
// credits_used is the truth. US and Canada (USD / CAD, miles / km), English, Spanish and French sites. Get Truck
// Quote takes about 25 s and can wait behind other quotes, so every operation carries a 180s timeout.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 180000 },
});

const byName = (a: INodeProperties, b: INodeProperties) =>
	a.displayName.localeCompare(b.displayName);
const sorted = (options: INodeProperties[]) => options.sort(byName);

const languageOption = (name: string): INodeProperties => ({
	displayName: 'Language',
	name,
	type: 'options',
	default: 'en',
	options: [
		{ name: 'English (www.uhaul.com)', value: 'en' },
		{ name: 'French (fr.uhaul.com)', value: 'fr' },
		{ name: 'Spanish (es.uhaul.com)', value: 'es' },
	],
	description: "The U-Haul site to read; the market follows the place. Sent only when it is not English.",
	routing: { request: { body: { language: '={{ $value === "en" ? undefined : $value }}' } } },
});

/** A U-Haul location or facility ID or uhaul.com link: digits go to the ID field, an https link to url. */
const entityField = (
	name: string,
	operation: string,
	idKey: string,
	placeholder: string,
	description: string,
): INodeProperties => ({
	displayName: 'ID or URL',
	name,
	type: 'string',
	required: true,
	default: '',
	placeholder,
	displayOptions: show([operation]),
	routing: {
		request: {
			body: {
				[idKey]: '={{ /^https?:/i.test(String($value).trim()) ? undefined : String($value).trim() }}',
				url: '={{ /^https?:/i.test(String($value).trim()) ? String($value).trim() : undefined }}',
			},
		},
	},
	description,
});

const placeField = (name: string, operation: string, placeholder: string): INodeProperties => ({
	displayName: 'Near',
	name,
	type: 'string',
	required: true,
	default: '',
	placeholder,
	displayOptions: show([operation]),
	routing: { request: { body: { near: '={{ String($value).trim() }}' } } },
	description: 'A city with its state or province, a ZIP code or a postal code (2 to 80 characters)',
});

export const uhaulOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['uhaul'] } },
		options: [
			{
				name: 'Find Locations',
				value: 'locations',
				action: 'Find uhaul locations',
				description: 'U-Haul locations near a city, ZIP or postal code',
				routing: request('/api/v1/uhaul/locations'),
			},
			{
				name: 'Get Location',
				value: 'location',
				action: 'Get a uhaul location',
				description: 'One U-Haul location by ID or link',
				routing: request('/api/v1/uhaul/location'),
			},
			{
				name: 'Get Moving Supplies',
				value: 'supplies',
				action: 'Get uhaul moving supplies',
				description: 'U-Haul moving supplies and prices by category or product link',
				routing: request('/api/v1/uhaul/supplies'),
			},
			{
				name: 'Get Reviews',
				value: 'reviews',
				action: 'Get uhaul location reviews',
				description: "U-Haul's own customer reviews of one U-Haul location or storage facility",
				routing: request('/api/v1/uhaul/reviews'),
			},
			{
				name: 'Get Storage Facility',
				value: 'storageFacility',
				action: 'Get a uhaul storage facility',
				description: 'One U-Haul self-storage facility in full by ID or link',
				routing: request('/api/v1/uhaul/storage-facility'),
			},
			{
				name: 'Get Suggestions',
				value: 'suggestions',
				action: 'Get uhaul place suggestions',
				description: "U-Haul's place suggestions for a partial city, ZIP or postal code",
				routing: request('/api/v1/uhaul/suggestions'),
			},
			{
				name: 'Get Truck Quote',
				value: 'truckQuote',
				action: 'Get a uhaul truck quote',
				description: "U-Haul truck rental rates for one move, read from U-Haul's public quote form",
				routing: request('/api/v1/uhaul/truck-quote'),
			},
			{
				name: 'Search Storage',
				value: 'storageSearch',
				action: 'Search uhaul storage facilities',
				description: 'U-Haul self-storage facilities near a city, ZIP or postal code',
				routing: request('/api/v1/uhaul/storage-search'),
			},
		],
		default: 'truckQuote',
	},
];

export const uhaulFields: INodeProperties[] = [
	// -- Get Truck Quote --
	{
		displayName: 'Pickup',
		name: 'uhaulPickup',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'Dallas, TX',
		displayOptions: show(['truckQuote']),
		routing: { request: { body: { pickup: '={{ String($value).trim() }}' } } },
		description: 'A city with its state or province, a US ZIP code or a Canadian postal code (Get Suggestions returns valid values)',
	},
	{
		displayName: 'Drop-Off',
		name: 'uhaulDropoff',
		type: 'string',
		default: '',
		placeholder: 'Austin, TX',
		displayOptions: show(['truckQuote']),
		routing: {
			request: {
				body: { dropoff: '={{ String($value).trim() === "" ? undefined : String($value).trim() }}' },
			},
		},
		description: 'Drop-off for a one-way move; leave empty for an in-town quote. Must differ from Pickup.',
	},
	{
		displayName: 'Pickup Date',
		name: 'uhaulDate',
		type: 'string',
		required: true,
		default: '',
		placeholder: '2026-12-10',
		displayOptions: show(['truckQuote']),
		routing: { request: { body: { date: '={{ String($value).trim().slice(0, 10) }}' } } },
		description: 'Pickup day as YYYY-MM-DD: today or later, up to 330 days ahead',
	},

	// -- Find Locations, Search Storage --
	placeField('uhaulLocationsNear', 'locations', '75201'),
	placeField('uhaulStorageNear', 'storageSearch', 'Phoenix, AZ'),

	// -- Get Location, Get Storage Facility, Get Reviews --
	entityField(
		'uhaulLocationId',
		'location',
		'location_id',
		'741028',
		'A U-Haul location ID (5 to 7 digits; location_id from Find Locations) or the location link',
	),
	entityField(
		'uhaulFacilityId',
		'storageFacility',
		'facility_id',
		'741065',
		'A U-Haul storage facility ID (5 to 7 digits; facility_id from Search Storage) or the facility link',
	),
	entityField(
		'uhaulReviewsLocationId',
		'reviews',
		'location_id',
		'741028',
		'A U-Haul location or storage facility ID (5 to 7 digits) or its link',
	),

	// -- Get Suggestions --
	{
		displayName: 'Term',
		name: 'uhaulTerm',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'dall',
		displayOptions: show(['suggestions']),
		routing: { request: { body: { term: '={{ String($value).trim() }}' } } },
		description: 'The start of a city, a ZIP code or a postal code (2 to 60 characters)',
	},

	// -- Get Moving Supplies --
	{
		displayName: 'Category or URL',
		name: 'uhaulSupplies',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'Boxes',
		displayOptions: show(['supplies']),
		routing: {
			request: {
				body: {
					category: '={{ /^https?:/i.test(String($value).trim()) ? undefined : String($value).trim() }}',
					url: '={{ /^https?:/i.test(String($value).trim()) ? String($value).trim() : undefined }}',
				},
			},
		},
		description:
			"A moving supplies category as U-Haul's link writes it (Boxes, Packing-Supplies, Tape, Boxes/Standard-Sized-Moving-Boxes) or a www.uhaul.com moving supplies category or product link",
	},

	// -- Additional Options --
	{
		displayName: 'Additional Options',
		name: 'uhaulTruckQuoteOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['truckQuote']),
		options: [languageOption('uhaulTruckQuoteLanguage')],
	},
	{
		displayName: 'Additional Options',
		name: 'uhaulLocationsOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['locations']),
		options: sorted([
			languageOption('uhaulLocationsLanguage'),
			{
				displayName: 'Page',
				name: 'uhaulLocationsPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 50 },
				description: 'Page from 1 to 50 (6 locations a page where U-Haul pages)',
				routing: { request: { body: { page: '={{ $value === 1 ? undefined : $value }}' } } },
			},
			{
				displayName: 'Service',
				name: 'uhaulLocationsService',
				type: 'options',
				default: 'truck_rentals',
				options: [
					{ name: 'Moving Supplies', value: 'moving_supplies' },
					{ name: 'Self Storage', value: 'self_storage' },
					{ name: 'Trailer Rentals', value: 'trailer_rentals' },
					{ name: 'Truck Rentals', value: 'truck_rentals' },
				],
				description: 'Which U-Haul service the locations offer',
				routing: {
					request: { body: { service: '={{ $value === "truck_rentals" ? undefined : $value }}' } },
				},
			},
		]),
	},
	{
		displayName: 'Additional Options',
		name: 'uhaulLocationOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['location']),
		options: [languageOption('uhaulLocationLanguage')],
	},
	{
		displayName: 'Additional Options',
		name: 'uhaulStorageOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['storageSearch']),
		options: sorted([
			{
				displayName: 'Features',
				name: 'uhaulStorageFeatures',
				type: 'multiOptions',
				default: [],
				options: [
					{ name: 'Climate Control', value: 'climate_control' },
					{ name: 'Indoor Storage', value: 'indoor' },
					{ name: 'Online Move-In / Rent Now', value: 'rent_now_online' },
					{ name: 'Outdoor / Drive Up', value: 'drive_up' },
					{ name: 'Portable Storage', value: 'portable' },
					{ name: 'RV / Boat / Vehicle Storage', value: 'vehicle' },
				],
				description: 'Facilities with every one of these features (empty: any)',
				routing: { request: { body: { features: '={{ $value && $value.length ? $value : undefined }}' } } },
			},
			languageOption('uhaulStorageLanguage'),
			{
				displayName: 'Sort',
				name: 'uhaulStorageSort',
				type: 'options',
				default: 'distance',
				options: [
					{ name: 'Distance', value: 'distance' },
					{ name: 'Price (Starting Rate, Low to High)', value: 'price' },
					{ name: 'Rating (High to Low)', value: 'rating' },
				],
				description: 'Order of the facilities',
				routing: { request: { body: { sort: '={{ $value === "distance" ? undefined : $value }}' } } },
			},
		]),
	},
	{
		displayName: 'Additional Options',
		name: 'uhaulFacilityOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['storageFacility']),
		options: [languageOption('uhaulFacilityLanguage')],
	},
	{
		displayName: 'Additional Options',
		name: 'uhaulReviewsOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['reviews']),
		options: sorted([
			{
				displayName: 'Page',
				name: 'uhaulReviewsPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 200 },
				description: 'Page from 1 to 200',
				routing: { request: { body: { page: '={{ $value === 1 ? undefined : $value }}' } } },
			},
			{
				displayName: 'Page Size',
				name: 'uhaulReviewsPageSize',
				type: 'number',
				default: 20,
				typeOptions: { minValue: 1, maxValue: 100 },
				description: 'Reviews per page, 1 to 100',
				routing: { request: { body: { page_size: '={{ $value === 20 ? undefined : $value }}' } } },
			},
			{
				displayName: 'Service',
				name: 'uhaulReviewsService',
				type: 'options',
				default: 'all',
				options: [
					{ name: 'All', value: 'all' },
					{ name: 'Storage', value: 'storage' },
					{ name: 'Trucks', value: 'trucks' },
					{ name: 'U-Box', value: 'ubox' },
				],
				description: 'Reviews of this U-Haul service',
				routing: { request: { body: { service: '={{ $value === "all" ? undefined : $value }}' } } },
			},
			{
				displayName: 'Sort',
				name: 'uhaulReviewsSort',
				type: 'options',
				default: 'newest',
				options: [
					{ name: 'Highest Rating', value: 'highest' },
					{ name: 'Lowest Rating', value: 'lowest' },
					{ name: 'Newest', value: 'newest' },
				],
				description: 'Order of the reviews',
				routing: { request: { body: { sort: '={{ $value === "newest" ? undefined : $value }}' } } },
			},
			{
				displayName: 'Stars',
				name: 'uhaulReviewsStars',
				type: 'number',
				default: 0,
				typeOptions: { minValue: 0, maxValue: 5 },
				description: 'Only reviews with this many stars, 1 to 5 (0: any)',
				routing: { request: { body: { stars: '={{ $value ? $value : undefined }}' } } },
			},
		]),
	},
	{
		displayName: 'Additional Options',
		name: 'uhaulSuppliesOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['supplies']),
		options: [
			{
				displayName: 'Country',
				name: 'uhaulSuppliesCountry',
				type: 'options',
				default: 'us',
				options: [
					{ name: 'Canada (CAD)', value: 'ca' },
					{ name: 'United States (USD)', value: 'us' },
				],
				description: "Which market's prices to read",
				routing: { request: { body: { country: '={{ $value === "us" ? undefined : $value }}' } } },
			},
		],
	},
];
