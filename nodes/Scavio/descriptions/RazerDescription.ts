import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[]) => ({
	show: { resource: ['razer'], operation },
});

// Razer Store, Razer's own online store (gaming mice, keyboards, headsets, laptops, chairs and accessories),
// www.razer.com: the US store and seven English storefronts (RZ_COUNTRIES us, ca, gb, eu, au, sg, ap, hk), each in its
// own currency. 1 operation, Get Product, 1 credit; credits_used is the truth. No keyword search and no category
// listings. One backend time constant, TIME "Usually 2 to 10 s; allow 45 s.", so the request timeout is 45 s.
// Get Product takes a Product URL (a product link, a storefront link such as /gb-en/..., a variant's own link ending in
// its SKU, or the path), an optional SKU from an earlier answer's variants and a Storefront (us is left out of the body,
// so a storefront link sets the storefront by itself). The backend checks these (refused inputs: 400, not charged; a
// storefront or SKU that disagrees with the link is a 400). An unknown product, or a SKU the page does not list, is a
// charged 404.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 45000, body: {} },
});

const TEXT = '={{ String($value).trim() || undefined }}';

export const razerOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['razer'] } },
		options: [
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a razer product',
				description: 'One Razer Store product by its link',
				routing: request('/api/v1/razer/product'),
			},
		],
		default: 'product',
	},
];

export const razerFields: INodeProperties[] = [
	{
		displayName: 'Product URL',
		name: 'razerProductUrl',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'https://www.razer.com/gaming-mice/razer-viper-v3-pro',
		displayOptions: show(['product']),
		description:
			"A Razer Store product link (e.g. https://www.razer.com/gaming-mice/razer-viper-v3-pro or https://www.razer.com/gb-en/gaming-laptops/razer-blade-16), a variant's own link ending in its SKU (e.g. https://www.razer.com/gaming-mice/razer-viper-v3-pro/RZ01-05120200-R3U1), or its path (e.g. gaming-mice/razer-viper-v3-pro). Each variant in an earlier answer gives its own link.",
		routing: { request: { body: { url: TEXT } } },
	},
	{
		displayName: 'SKU',
		name: 'razerSku',
		type: 'string',
		default: '',
		placeholder: 'RZ01-05120200-R3U1',
		displayOptions: show(['product']),
		description:
			"Optional: one of the variants the page lists, as a variant's SKU from an earlier answer gives it (e.g. another colour, edition, configuration or bundle). Empty: the variant the link names, else the one the store opens the page with. SKUs differ by storefront.",
		routing: { request: { body: { sku: TEXT } } },
	},
	{
		displayName: 'Storefront',
		name: 'razerCountry',
		type: 'options',
		default: 'us',
		options: [
			{ name: 'Asia-Pacific (NZD)', value: 'ap' },
			{ name: 'Australia (AUD)', value: 'au' },
			{ name: 'Canada (CAD)', value: 'ca' },
			{ name: 'Europe (EUR)', value: 'eu' },
			{ name: 'Hong Kong (HKD)', value: 'hk' },
			{ name: 'Singapore (SGD)', value: 'sg' },
			{ name: 'United Kingdom (GBP)', value: 'gb' },
			{ name: 'United States (USD)', value: 'us' },
		],
		displayOptions: show(['product']),
		description:
			"The storefront, in its own currency and with its own prices and SKUs, all in English. A storefront link (e.g. /gb-en/...) sets the storefront by itself: leave United States then, or pick the same one.",
		routing: { request: { body: { country: '={{ $value === "us" ? undefined : $value }}' } } },
	},
];
