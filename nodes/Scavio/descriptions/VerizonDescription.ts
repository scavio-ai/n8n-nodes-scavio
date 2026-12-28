import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['verizon'], operation, ...extra },
});

// Verizon's own US online device shop (phones, smartwatches, tablets, hotspots and accessories). 2 operations, 1 credit
// each; credits_used is the truth. US shop only (www.verizon.com, USD): no Country, no Language. No keyword search. One
// backend time constant, TIME "Usually 3 to 25 s; allow 90 s.", so every request timeout is 90 s. Get Category: 24
// products a page (VZ_PAGE_SIZE, no page size option), Page 1 to 100 (VZ_MAX_PAGE), one optional Brand
// (facets.brands[].value); no sort and no other filter exist. Get Category takes a category name or a category link
// (a link carries its own brand and page; a brand in both is a 400); Get Product a Product URL or a slug (the URL
// wins). The backend checks these (refused inputs: 400, not charged). An unknown category or brand, a page past the
// last or an unknown product is a charged 404.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 90000, body: {} },
});

const TEXT = '={{ String($value).trim() || undefined }}';

export const verizonOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['verizon'] } },
		options: [
			{
				name: 'Get Category',
				value: 'category',
				action: 'Get a verizon category',
				description: 'One page of 24 products of a Verizon shop category by its name or link',
				routing: request('/api/v1/verizon/category'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a verizon product',
				description: 'One Verizon device or accessory by its link or slug',
				routing: request('/api/v1/verizon/product'),
			},
		],
		default: 'category',
	},
];

export const verizonFields: INodeProperties[] = [
	// -- Get Category --
	{
		displayName: 'Category',
		name: 'verizonCategory',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'smartphones',
		displayOptions: show(['category']),
		description:
			"A category as the shop's links name it: smartphones, basic-phones, connected-smartwatches, tablets, internet-devices (hotspots), certified-pre-owned, accessories (every accessory) or an accessory category such as phone-cases, audio, chargers or screen-protectors; or a Verizon category link such as https://www.verizon.com/smartphones/apple/ (its brand and page are read from the link)",
		routing: { request: { body: { category: TEXT } } },
	},
	{
		displayName: 'Additional Options',
		name: 'verizonCategoryOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['category']),
		options: [
			{
				displayName: 'Brand',
				name: 'verizonCategoryBrand',
				type: 'string',
				default: '',
				placeholder: 'apple',
				description:
					'One brand as the brands list of an earlier answer gives it (its value), e.g. apple, samsung, google, motorola or otterbox. Leave it empty for every brand. Not with a category link that already carries a brand.',
				routing: { request: { body: { brand: TEXT } } },
			},
			{
				displayName: 'Page',
				name: 'verizonCategoryPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 100 },
				description: 'Page number, 1 to 100; 24 products a page',
				routing: { request: { body: { page: '={{ $value > 1 ? $value : undefined }}' } } },
			},
		],
	},

	// -- Get Product --
	{
		displayName: 'Product URL',
		name: 'verizonProductUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.verizon.com/smartphones/samsung-galaxy-z-fold8/',
		displayOptions: show(['product']),
		description: "A Verizon product link as a product's link from Get Category gives it",
		routing: { request: { body: { url: TEXT } } },
	},
	{
		displayName: 'Product Slug',
		name: 'verizonProductSlug',
		type: 'string',
		default: '',
		placeholder: 'smartphones/samsung-galaxy-z-fold8',
		displayOptions: show(['product']),
		description:
			"Or a Verizon product as a product's slug gives it (its category and name, e.g. smartphones/samsung-galaxy-z-fold8 or products/apple-airpods-5), given instead of a URL",
		routing: { request: { body: { slug: TEXT } } },
	},
];
