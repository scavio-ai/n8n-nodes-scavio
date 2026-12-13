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

const SITE =
	"Razer's own online store for gaming mice, keyboards, headsets, laptops, chairs and accessories: the United States in US dollars (default), Canada in Canadian dollars, the United Kingdom in pounds, Europe in euros, Australia in Australian dollars, Singapore in Singapore dollars, Asia-Pacific in New Zealand dollars and Hong Kong in Hong Kong dollars, all in English, each storefront with its own prices and SKUs. Scavio is not affiliated with Razer.";
const CREDITS =
	'Costs 1 credit. Failed calls and refused inputs are not charged; a not-found is charged.';
const PRICES =
	"Prices are as shown on razer.com in the storefront's own currency (never a conversion): the price is the variant's price now (the sale price when the store shows one) and the regular price the store's price shown next to a sale price. Savings are never computed.";
const TIME = 'Usually 2 to 10 seconds; allow up to 45 seconds.';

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
				description: `One Razer Store product by its link. Returns the store, country, storefront, currency, site, the link sent and the page answered, whether the store sent the link on to another page, the product code and name, and for the variant the link or SKU names its SKU, name and own link, the price and regular price as shown, the store's low and high price for the product, whether it is in stock, the stock status (in stock, low stock, out of stock or pre-order with the store's pre-order ship date as shown), the store's badge and offer line (the store's own text, as shown), the selected options, category, summary, image, key features, specifications, delivery options as listed with their cost, the free-shipping flag, the average rating, the store's early-access and member-only flags, the page's options (e.g. Color / Design, Model) and every variant the page lists (colour, edition, configuration or bundle) with its own SKU, name, link, options, price, regular price, stock status and rating, and notes. Without a SKU the answer is the variant the link names, else the one the store opens the page with; give a SKU from the variants list to pick another one. Prices shown to members only are never returned as a price. The rating is the average only: review counts, review texts and stock units are not returned. There is no keyword search or category listing: look up a product by its link. An unknown product, or a SKU the page does not list, is a charged 404. ${PRICES} ${TIME} ${SITE} ${CREDITS}`,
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
