import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['ubiquiti'], operation, ...extra },
});

// The Ubiquiti Store (Ubiquiti's own online store: UniFi Wi-Fi, switching, cloud gateways, cameras, door access,
// accessories). 3 operations; credits_used is the truth: Search Products 2 for the whole store, 1 with a category (the
// backend's ubiquitiCreditCost); Get Category and Get Product 1. Ten regional stores (UBIQUITI_COUNTRIES): us (default,
// not sent), ca, uk, eu, jp, br, mx, sg, tw, me, each in its own currency. Language: en in every store, plus ja (jp), pt
// (br), es (mx), zh (tw), the local language the default in those four, so Language shows only for those four stores
// and the store's default is not sent. One backend time constant, TIME "Usually 3 to 15 s; allow 60 s.", so every request
// timeout is 60 s. Search Products: Limit 1 to 100, default 50 (UBIQUITI_SEARCH_LIMIT, not sent). Get Category takes a
// slug or a category link; Get Product a Product URL or a slug (the URL wins); with a link the link's store is used and
// Country / Language must agree with it. The backend checks these (refused inputs: 400, not charged). An unknown
// category or slug is a charged 404.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 60000, body: {} },
});

const TEXT = '={{ String($value).trim() || undefined }}';

export const ubiquitiOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['ubiquiti'] } },
		options: [
			{
				name: 'Get Category',
				value: 'category',
				action: 'Get a ubiquiti store category',
				description: 'Every product of a Ubiquiti Store category or of one of its sections',
				routing: request('/api/v1/ubiquiti/category'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a ubiquiti store product',
				description: 'One Ubiquiti Store product page by its slug or link',
				routing: request('/api/v1/ubiquiti/product'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search ubiquiti store products',
				description: 'The Ubiquiti Store products that match some words',
				routing: request('/api/v1/ubiquiti/search'),
			},
		],
		default: 'search',
	},
];

export const ubiquitiFields: INodeProperties[] = [
	{
		displayName: 'Country',
		name: 'ubiquitiCountry',
		type: 'options',
		default: 'us',
		options: [
			{ name: 'Brazil (BRL)', value: 'br' },
			{ name: 'Canada (CAD)', value: 'ca' },
			{ name: 'Europe (EUR)', value: 'eu' },
			{ name: 'Japan (JPY)', value: 'jp' },
			{ name: 'Mexico (MXN)', value: 'mx' },
			{ name: 'Middle East (AED)', value: 'me' },
			{ name: 'Singapore (SGD)', value: 'sg' },
			{ name: 'Taiwan (TWD)', value: 'tw' },
			{ name: 'United Kingdom (GBP)', value: 'uk' },
			{ name: 'United States (USD)', value: 'us' },
		],
		displayOptions: show(['search', 'category', 'product']),
		description:
			"The regional Ubiquiti Store, in its own currency. With a category or product link, the link's store is used and must agree with it.",
		routing: { request: { body: { country: '={{ $value === "us" ? undefined : $value }}' } } },
	},
	{
		displayName: 'Language',
		name: 'ubiquitiLanguage',
		type: 'options',
		default: 'default',
		options: [
			{ name: 'English', value: 'en' },
			{ name: 'Store Language', value: 'default' },
		],
		displayOptions: show(['search', 'category', 'product'], { ubiquitiCountry: ['jp', 'br', 'mx', 'tw'] }),
		description:
			"The store's own language (default: Japanese for Japan, Portuguese for Brazil, Spanish for Mexico, Chinese for Taiwan) or English. Product names stay as the store writes them; descriptions follow the language.",
		routing: { request: { body: { language: '={{ $value === "default" ? undefined : $value }}' } } },
	},

	// -- Search Products --
	{
		displayName: 'Query',
		name: 'ubiquitiQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'u7 pro',
		displayOptions: show(['search']),
		description:
			'Words to match (at most 10): a model or SKU (e.g. U7-Pro, usw-flex-mini, UDM-Pro-Max) or product words (e.g. access point wifi 7, poe switch 24, doorbell).',
		routing: { request: { body: { query: TEXT } } },
	},
	{
		displayName: 'Additional Options',
		name: 'ubiquitiSearchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['search']),
		options: [
			{
				displayName: 'Category',
				name: 'ubiquitiSearchCategory',
				type: 'string',
				default: '',
				placeholder: 'all-wifi',
				description:
					'Search one category or section only (1 credit instead of 2): a slug such as all-wifi, all-switching, all-cloud-gateways, all-physical-security, all-door-access, all-integrations, accessories-cables-dacs or wifi-outdoor, or a category link. Leave empty to search the whole store.',
				routing: { request: { body: { category: TEXT } } },
			},
			{
				displayName: 'Limit',
				name: 'ubiquitiSearchLimit',
				type: 'number',
				default: 50,
				typeOptions: { minValue: 1, maxValue: 100 },
				description: 'Max number of results to return',
				routing: { request: { body: { limit: '={{ $value === 50 ? undefined : $value }}' } } },
			},
		],
	},

	// -- Get Category --
	{
		displayName: 'Category',
		name: 'ubiquitiCategory',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'all-wifi',
		displayOptions: show(['category']),
		description:
			'A category slug (all-wifi, all-switching, all-cloud-gateways, all-physical-security, all-door-access, all-integrations or accessories-cables-dacs), a section as the sections of an earlier answer give it (e.g. wifi-flagship, switching-utility) or a category link such as https://store.ui.com/us/en/category/all-wifi (the store is read from the link)',
		routing: { request: { body: { category: TEXT } } },
	},

	// -- Get Product --
	{
		displayName: 'Product URL',
		name: 'ubiquitiProductUrl',
		type: 'string',
		default: '',
		placeholder: 'https://store.ui.com/us/en/products/u7-pro',
		displayOptions: show(['product']),
		description:
			"A Ubiquiti Store product link as an item's link from Search Products or Get Category gives it. The store and language are read from the link.",
		routing: { request: { body: { url: TEXT } } },
	},
	{
		displayName: 'Product Slug',
		name: 'ubiquitiProductSlug',
		type: 'string',
		default: '',
		placeholder: 'u7-pro',
		displayOptions: show(['product']),
		description:
			"Or a product slug as an item's slug gives it (the last part of its store link, e.g. e7, u7-pro, udm-pro-max), looked up in the store of Country, given instead of a URL",
		routing: { request: { body: { slug: TEXT } } },
	},
];
