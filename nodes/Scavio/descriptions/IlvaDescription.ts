import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[]) => ({
	show: { resource: ['ilva'], operation },
});

// ILVA, the Danish furniture retailer (ilva.dk in DKK, ilva.se in SEK). 1 operation, Get Product, 1 credit. credits_used
// is the truth. Answers usually take 2 to 10 s, an article-number lookup up to about 18 s; the request carries a 180s
// timeout. Get Product needs exactly one of Product URL or Article Number; Country (dk, se) is sent only when not dk and,
// with a URL, must match the link's store. The backend checks these (refused inputs: 400, not charged). Failed calls
// are not charged either; a not-found is charged.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 180000, body: {} },
});

const SITE =
	'ILVA, the Danish furniture and interior retailer (ilva.dk in Denmark, DKK; ilva.se in Sweden, SEK).';
const CREDITS = 'Failed calls and refused inputs are not charged; a not-found is charged. Costs 1 credit.';
const TIME = 'Usually 2 to 10 seconds, an article-number lookup up to about 18 seconds; allow up to 180 seconds.';

const TEXT = '={{ String($value).trim() || undefined }}';

export const ilvaOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['ilva'] } },
		options: [
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get an ilva product',
				description: `One product by link or article number, with the delivery boxes of the chosen variant: the country, currency, handle, product ID, URL, name, vendor, type, description, images, price, previous price (ILVA's own struck-through price, else null), availability, article number, variant ID and title, the variants (variant ID, article number, title, price, previous price, availability, URL), the assembled dimensions (width, depth, height, length, diameter, weight, each as text and a value in cm or kg) and the packaging: the number of packages and one entry per delivery box (label A, B, C ..., box number, boxes per unit, width, height, length, diameter, weight, quantity), for van, trailer and transport planning, freight quotes and assembly planning. Length is ILVA's Dybde / Djup, the box's long side. Packaging is null when the page shows no package section. The variant is the link's ?variant=, the article number's variant, else the first variant; variants can ship in other boxes. Availability is online availability as shown; there is no store stock or delivery date. Data comes in the store's language. ${TIME} ${SITE} ${CREDITS}`,
				routing: request('/api/v1/ilva/product'),
			},
		],
		default: 'product',
	},
];

export const ilvaFields: INodeProperties[] = [
	{
		displayName: 'Product URL',
		name: 'ilvaProductUrl',
		type: 'string',
		default: '',
		placeholder: 'https://ilva.dk/products/eiklund-vitrineskab-1',
		displayOptions: show(['product']),
		description:
			'An ILVA product link on ilva.dk or ilva.se, optionally with ?variant= for one variant; its store picks the country. Give this or an article number.',
		routing: { request: { body: { url: TEXT } } },
	},
	{
		displayName: 'Article Number',
		name: 'ilvaArticleNumber',
		type: 'string',
		default: '',
		placeholder: '1080583-5642948877',
		displayOptions: show(['product']),
		description:
			"Or ILVA's article number (Varenummer on ilva.dk, Artikelnummer on ilva.se) as the product page shows it: the full number for that variant, or the base number (e.g. 1080583) for the product's first variant",
		routing: { request: { body: { article_number: TEXT } } },
	},
	{
		displayName: 'Country',
		name: 'ilvaCountry',
		type: 'options',
		default: 'dk',
		options: [
			{ name: 'Denmark (DKK)', value: 'dk' },
			{ name: 'Sweden (SEK)', value: 'se' },
		],
		displayOptions: show(['product']),
		description:
			"The ILVA store for an article number. With a product URL the link's store decides, and a different country here is refused.",
		routing: { request: { body: { country: '={{ $value === "dk" ? undefined : $value }}' } } },
	},
];
