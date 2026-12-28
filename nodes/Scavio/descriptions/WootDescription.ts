import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['woot'], operation, ...extra },
});

// Woot! (woot.com, the daily deals shop). 5 operations, 1 credit each; credits_used is the truth. One market: the US,
// in USD; no Country field. No keyword search (the site has none): browse with Get Category, Get Events and Get Event.
// Two backend time constants: TIME "Usually 2 to 18 s; allow 60 s." for Get Offer, Get Event and Get Clearance (request
// timeout 60 s) and TIME_LISTING "Usually 8 to 40 s; allow 150 s." for Get Category and Get Events (request timeout
// 150 s). Get Category: 12 offers a page (WOOT_PAGE_SIZE), Page 1 to 500 (WOOT_MAX_PAGE), sorts bestselling (default,
// not sent), discount, newest, price_asc, price_desc; Subcategory empty or all = the whole category. Get Offer and Get
// Event take a slug or a link, never both. The backend checks these (refused inputs: 400, not charged). A subcategory the
// category does not list, and an offer or event Woot does not have, are charged 404s.
const request = (url: string, timeout: number) => ({
	request: { method: 'POST' as const, url, timeout, body: {} },
});

const TEXT = '={{ String($value).trim() || undefined }}';

export const wootOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['woot'] } },
		options: [
			{
				name: 'Get Category',
				value: 'category',
				action: 'Get a woot category listing',
				description: 'One page of a Woot category or subcategory listing',
				routing: request('/api/v1/woot/category', 150000),
			},
			{
				name: 'Get Clearance',
				value: 'clearance',
				action: 'Get the woot clearance offers',
				description: 'The items in Woot Clearance',
				routing: request('/api/v1/woot/clearance', 60000),
			},
			{
				name: 'Get Event',
				value: 'event',
				action: 'Get a woot sale',
				description: 'One sale of Woot by its slug or link, such as a brand sale or a holiday sale',
				routing: request('/api/v1/woot/event', 60000),
			},
			{
				name: 'Get Events',
				value: 'events',
				action: 'Get the woot sales of a category',
				description: 'The sales running now in one Woot category',
				routing: request('/api/v1/woot/events', 150000),
			},
			{
				name: 'Get Offer',
				value: 'offer',
				action: 'Get a woot offer',
				description: 'One Woot offer by its slug or link, Shirt shop offers included',
				routing: request('/api/v1/woot/offer', 60000),
			},
		],
		default: 'offer',
	},
];

export const wootFields: INodeProperties[] = [
	// -- Get Offer --
	{
		displayName: 'Offer Slug',
		name: 'wootOfferSlug',
		type: 'string',
		default: '',
		placeholder: 'thrustmaster-sol-r1-flight-joystick-10',
		displayOptions: show(['offer']),
		description:
			'The last part of an offer link, as Get Category, Get Clearance or Get Event gives it (slug), given instead of a URL',
		routing: { request: { body: { slug: TEXT } } },
	},
	{
		displayName: 'Offer URL',
		name: 'wootOfferUrl',
		type: 'string',
		default: '',
		placeholder: 'https://electronics.woot.com/offers/thrustmaster-sol-r1-flight-joystick-10',
		displayOptions: show(['offer']),
		description: 'Or one offer link on woot.com or one of its category sites',
		routing: { request: { body: { url: TEXT } } },
	},

	// -- Get Event --
	{
		displayName: 'Sale Slug',
		name: 'wootEventSlug',
		type: 'string',
		default: '',
		placeholder: 'super-awesome-holiday-gaming-sale',
		displayOptions: show(['event']),
		description:
			"The last part of a sale link, as Get Events gives it (slug) or an offer's sale, given instead of a URL",
		routing: { request: { body: { slug: TEXT } } },
	},
	{
		displayName: 'Sale URL',
		name: 'wootEventUrl',
		type: 'string',
		default: '',
		placeholder: 'https://sport.woot.com/plus/smartwool-socks-apparel',
		displayOptions: show(['event']),
		description: 'Or one sale link on woot.com or one of its category sites',
		routing: { request: { body: { url: TEXT } } },
	},

	// -- Get Category, Get Events --
	{
		displayName: 'Category',
		name: 'wootCategory',
		type: 'options',
		required: true,
		default: 'electronics',
		options: [
			{ name: 'Computers', value: 'computers' },
			{ name: 'Electronics', value: 'electronics' },
			{ name: 'Grocery & Household', value: 'grocery' },
			{ name: 'Home & Kitchen', value: 'home' },
			{ name: 'Sports & Outdoors', value: 'sport' },
			{ name: 'Tools & Garden', value: 'tools' },
		],
		displayOptions: show(['category', 'events']),
		description: 'The Woot category. Clearance has its own operation, Get Clearance.',
		routing: { request: { body: { category: '={{ $value }}' } } },
	},

	// -- Get Category --
	{
		displayName: 'Subcategory',
		name: 'wootSubcategory',
		type: 'string',
		default: '',
		placeholder: 'headphones',
		displayOptions: show(['category']),
		description:
			'A subcategory slug as Get Category or Get Events lists it; leave empty for the whole category',
		routing: { request: { body: { subcategory: TEXT } } },
	},
	{
		displayName: 'Additional Options',
		name: 'wootCategoryOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['category']),
		options: [
			{
				displayName: 'Page',
				name: 'wootCategoryPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 500 },
				description: 'Page number, 1 to 500 (12 offers a page)',
				routing: { request: { body: { page: '={{ $value || undefined }}' } } },
			},
			{
				displayName: 'Sort',
				name: 'wootCategorySort',
				type: 'options',
				default: 'bestselling',
				options: [
					{ name: 'Bestselling', value: 'bestselling' },
					{ name: 'Discount %', value: 'discount' },
					{ name: 'Newest First', value: 'newest' },
					{ name: 'Price: High to Low', value: 'price_desc' },
					{ name: 'Price: Low to High', value: 'price_asc' },
				],
				description: "The site's own sorts; Bestselling by default",
				routing: { request: { body: { sort: '={{ $value === "bestselling" ? undefined : $value }}' } } },
			},
		],
	},
];
