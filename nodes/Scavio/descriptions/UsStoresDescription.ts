import type { INodeProperties } from 'n8n-workflow';

// Eight US stores on one API shape, backend routes/us-stores.ts: search, category, product. Prices in USD.
// A product is read by its link or its ID, from one field: no store's ID holds a slash.
// An input a store cannot use (a second page, a sort it does not have) is not shown for it.

interface Listing {
	credits: number;
	time: string;
	/** What one call returns, as a phrase. */
	size: string;
	/** Sorts beyond relevance. */
	sorts?: string[];
	/** Last page the API takes; left out when there is only one. */
	maxPage?: number;
	/** False when the list shows no ratings. */
	rated?: false;
	note?: string;
}

interface UsStore {
	resource: string;
	name: string;
	/** What the store sells. */
	sells: string;
	search: Listing & { example: string };
	category: Listing & { example: string };
	product: { credits: number; time: string; example: string; rated?: false; note?: string };
}

const SORTS = [
	{ name: 'Best Sellers', value: 'best_sellers' },
	{ name: 'Biggest Discount', value: 'biggest_discount' },
	{ name: 'Name: A to Z', value: 'name_asc' },
	{ name: 'Name: Z to A', value: 'name_desc' },
	{ name: 'Newest', value: 'newest' },
	{ name: 'Price: High to Low', value: 'price_desc' },
	{ name: 'Price: Low to High', value: 'price_asc' },
	{ name: 'Rating', value: 'rating' },
	{ name: 'Relevance', value: 'relevance' },
	{ name: 'Top Rated', value: 'top_rated' },
	{ name: 'Top Sellers', value: 'top_sellers' },
];

const PRICE =
	'Price is what the store charges now, price_max the top of a range, regular_price the struck price.';
const FREE =
	'Failed calls and refused inputs are free; an empty list and a page the store no longer has are charged.';

const cost = (credits: number, time: string) =>
	`Usually takes ${time}. Costs ${credits} ${credits === 1 ? 'credit' : 'credits'}. ${FREE}`;
const sentences = (...parts: Array<string | undefined>) => parts.filter(Boolean).join(' ');

function usStoreOperations(store: UsStore): INodeProperties[] {
	const { resource, name, sells, search, category, product } = store;
	const request = (endpoint: string) => ({
		request: {
			method: 'POST' as const,
			url: `/api/v1/${resource}/${endpoint}`,
			timeout: 100000,
			body: {},
		},
	});
	return [
		{
			displayName: 'Operation',
			name: 'operation',
			type: 'options',
			noDataExpression: true,
			displayOptions: { show: { resource: [resource] } },
			options: [
				{
					name: 'Get Category Products',
					value: 'category',
					action: `Get ${name} category products`,
					description: sentences(
						`Products of one ${name} category (US store) by link or path: ${category.size}, with the total, breadcrumb and subcategories.`,
						PRICE,
						category.note,
						cost(category.credits, category.time),
					),
					routing: request('category'),
				},
				{
					name: 'Get Product',
					value: 'product',
					action: `Get a ${name} product`,
					description: sentences(
						`One ${name} product (US store) by link or ID: prices in USD, availability, description, features, images, colors${product.rated === false ? '' : ', rating'} and every variant the page lists.`,
						PRICE,
						product.note,
						cost(product.credits, product.time),
					),
					routing: request('product'),
				},
				{
					name: 'Search Products',
					value: 'search',
					action: `Search ${name} products`,
					description: sentences(
						`Search the ${name} US store (${sells}): ${search.size}, with the total. Each has name, brand, prices in USD, colors, badges, image and link${search.rated === false ? '' : ', and rating where the list shows it'}.`,
						PRICE,
						search.note,
						cost(search.credits, search.time),
					),
					routing: request('search'),
				},
			],
			default: 'search',
		},
	];
}

function usStoreFields(store: UsStore): INodeProperties[] {
	const { resource, name, search, category, product } = store;
	const show = (operation: string) => ({ show: { resource: [resource], operation: [operation] } });
	const listFields = (operation: string, { sorts, maxPage }: Listing): INodeProperties[] => [
		...(sorts
			? [
					{
						displayName: 'Sort By',
						name: 'sort_by',
						type: 'options' as const,
						options: SORTS.filter((s) => s.value === 'relevance' || sorts.includes(s.value)),
						default: 'relevance',
						displayOptions: show(operation),
						description: 'Order of the results',
						routing: { request: { body: { sort_by: '={{ $value }}' } } },
					},
				]
			: []),
		...(maxPage
			? [
					{
						displayName: 'Page',
						name: 'page',
						type: 'number' as const,
						default: 1,
						typeOptions: { minValue: 1, maxValue: maxPage },
						displayOptions: show(operation),
						description: `Page of the results, 1 to ${maxPage}`,
						routing: { request: { body: { page: '={{ $value }}' } } },
					},
				]
			: []),
	];
	return [
		{
			displayName: 'Query',
			name: 'query',
			type: 'string',
			default: '',
			required: true,
			placeholder: search.example,
			displayOptions: show('search'),
			description: 'Search words, up to 100 characters',
			routing: { request: { body: { query: '={{ $value }}' } } },
		},
		...listFields('search', search),
		{
			displayName: 'Category URL or Path',
			name: 'category',
			type: 'string',
			default: '',
			required: true,
			placeholder: category.example,
			displayOptions: show('category'),
			description: `Link of a ${name} category, or its path as subcategories or breadcrumb of an answer give it`,
			routing: { request: { body: { category: '={{ $value }}' } } },
		},
		...listFields('category', category),
		{
			displayName: 'Product URL or ID',
			name: 'product',
			type: 'string',
			default: '',
			required: true,
			placeholder: product.example,
			displayOptions: show('product'),
			description: `Link of a ${name} product, or the product_id from a search or category`,
			routing: {
				request: {
					body: {
						url: '={{ String($value).includes("/") ? String($value).trim() : undefined }}',
						product_id: '={{ String($value).includes("/") ? undefined : String($value).trim() }}',
					},
				},
			},
		},
	];
}

const NM_PROMO =
	'The promo_price is the price during the promotion named in badges, not the current price. The site shows no ratings.';
const LE_PROMO =
	"The promo_price is the price with the store's current promo code, not the current price.";
const OTHER_WORDS = 'Words that match nothing are answered with other products.';
const PRICES = ['price_asc', 'price_desc'];

const STORES: UsStore[] = [
	{
		resource: 'worldmarket',
		name: 'World Market',
		sells: 'home decor, furniture, rugs, food and drink',
		search: {
			credits: 1,
			time: '5 to 20 seconds',
			size: '60 products a page',
			sorts: ['top_sellers', 'newest', 'rating', ...PRICES],
			maxPage: 100,
			example: 'coffee mug',
		},
		category: {
			credits: 1,
			time: '5 to 20 seconds',
			size: '60 products a page',
			sorts: ['top_sellers', 'newest', 'rating', ...PRICES],
			maxPage: 100,
			example: 'c/rugs/rugs-by-style/wool-rugs',
			note: 'A top category such as c/rugs lists its subcategories and no products.',
		},
		product: {
			credits: 1,
			time: '5 to 20 seconds',
			example:
				'https://www.worldmarket.com/p/bistro-distressed-wood-dining-chair-set-of-2-10360.html',
		},
	},
	{
		resource: 'skechers',
		name: 'Skechers',
		sells: 'shoes, clothing and accessories',
		search: {
			credits: 1,
			time: '3 to 14 seconds',
			size: '24 products a page',
			sorts: ['best_sellers', 'newest', 'biggest_discount', ...PRICES],
			maxPage: 100,
			example: 'sandals',
			note: OTHER_WORDS,
		},
		category: {
			credits: 1,
			time: '3 to 14 seconds',
			size: '24 products a page',
			sorts: ['best_sellers', 'newest', 'biggest_discount', ...PRICES],
			maxPage: 100,
			example: 'women/shoes',
		},
		product: {
			credits: 1,
			time: '3 to 14 seconds',
			example: 'https://www.skechers.com/go-walk-arch-fit-2.0-sandal---exhilarate/140876_NAT.html',
			note: 'The product ID is the style and its color (140876_NAT); variants are the sizes of that color.',
		},
	},
	{
		resource: 'pandora',
		name: 'Pandora',
		sells: 'the jewelry store: jewelry and charms, not the music service',
		search: {
			credits: 1,
			time: '10 to 30 seconds',
			size: '28 products a page',
			sorts: ['best_sellers', 'newest', ...PRICES],
			maxPage: 100,
			example: 'bangle',
			note: `Colors are the metals offered. ${OTHER_WORDS}`,
		},
		category: {
			credits: 1,
			time: '10 to 30 seconds',
			size: '28 products a page',
			sorts: ['best_sellers', 'newest', ...PRICES],
			maxPage: 100,
			example: 'charms/clips',
			note: 'Colors are the metals offered.',
		},
		product: {
			credits: 1,
			time: '2 to 20 seconds',
			example:
				'https://us.pandora.net/en/bracelets/bangles/pave-flower-charm-bangle/594481C01.html',
		},
	},
	{
		resource: 'bose',
		name: 'Bose',
		sells: 'the bose.com store: headphones, speakers and soundbars; it does not control a speaker',
		search: {
			credits: 2,
			time: '3 to 27 seconds',
			size: 'up to 46 products a page',
			sorts: ['name_asc', 'name_desc'],
			maxPage: 50,
			example: 'speaker',
			note: 'The total is given on page 1 only, and a later page can repeat an accessory.',
		},
		category: {
			credits: 2,
			time: '3 to 27 seconds',
			size: '30 products a page',
			sorts: ['name_asc', 'name_desc'],
			maxPage: 50,
			example: 'c/headphones',
		},
		product: {
			credits: 2,
			time: '3 to 27 seconds',
			example:
				'https://www.bose.com/p/headphones/bose-quietcomfort-headphones-2nd-gen/QC2G-HEADPHONEARN.html',
			note: 'Only the color the page opens on has a price.',
		},
	},
	{
		resource: 'landsend',
		name: "Lands' End",
		sells: 'clothing, swimwear, outerwear and home',
		search: {
			credits: 1,
			time: '13 to 30 seconds',
			size: 'the first 96 matches by relevance',
			rated: false,
			example: 'swimsuit',
			note: `There is no second page and no other order: use Get Category Products to page and sort. Ratings and promo_price come from category and product only. ${OTHER_WORDS}`,
		},
		category: {
			credits: 1,
			time: '10 to 60 seconds',
			size: '48 products a page',
			sorts: ['newest', 'biggest_discount', 'top_rated', ...PRICES],
			maxPage: 100,
			example: 'shop/new-arrivals/S-013-xec',
			note: LE_PROMO,
		},
		product: {
			credits: 1,
			time: '10 to 60 seconds',
			example: 'https://www.landsend.com/products/mens-super-t-long-sleeve-t-shirt/id_130670',
			note: `${LE_PROMO} A product with nothing left to buy has no price and no variants.`,
		},
	},
	{
		resource: 'neimanmarcus',
		name: 'Neiman Marcus',
		sells: 'designer clothing, shoes, handbags and beauty',
		search: {
			credits: 1,
			time: '7 to 47 seconds',
			size: '60 products a page',
			sorts: ['best_sellers', 'newest', ...PRICES],
			maxPage: 200,
			rated: false,
			example: 'dress',
			note: `${NM_PROMO} Misspelled words are corrected.`,
		},
		category: {
			credits: 1,
			time: '7 to 47 seconds',
			size: '120 products a page',
			sorts: ['best_sellers', 'newest', ...PRICES],
			maxPage: 200,
			rated: false,
			example: 'c/sale-all-sale-cat56750744',
			note: NM_PROMO,
		},
		product: {
			credits: 2,
			time: '2 to 12 seconds',
			rated: false,
			example:
				'https://www.neimanmarcus.com/p/cinq-a-sept-emin-stripe-sleeveless-a-line-midi-dress-prod288030125',
			note: 'The promo_price is the price during a running promotion, not the current price. The site shows no ratings.',
		},
	},
	{
		resource: 'ralphlauren',
		name: 'Ralph Lauren',
		sells: 'clothing, shoes, accessories and home',
		search: {
			credits: 2,
			time: '7 to 31 seconds',
			size: '30 products a page',
			sorts: ['best_sellers', 'newest', 'top_rated', ...PRICES],
			maxPage: 100,
			example: 'polo shirt',
		},
		category: {
			credits: 2,
			time: '8 to 31 seconds',
			size: '30 products a page',
			sorts: ['best_sellers', 'newest', 'top_rated', ...PRICES],
			maxPage: 100,
			example: 'men-clothing-hoodies-sweatshirts',
			note: "Relevance is the store's top sellers here.",
		},
		product: {
			credits: 2,
			time: '8 to 40 seconds',
			example:
				'https://www.ralphlauren.com/men-clothing-sweatshirts/luxury-jersey-quarter-zip-pullover/462516.html',
			note: "Variants are the sizes of the color the page opens on; colors lists all of them. A collection's price is the range over its pieces, and a piece made to order has no price or variants.",
		},
	},
	{
		resource: 'columbia',
		name: 'Columbia',
		sells: 'Columbia Sportswear: outerwear, clothing and shoes',
		search: {
			credits: 2,
			time: '3 to 24 seconds',
			size: 'the first 47 products of the chosen order',
			sorts: ['newest', 'top_rated', ...PRICES],
			example: 'jacket',
			note: 'There is no second page: use Sort By or a category to reach others.',
		},
		category: {
			credits: 2,
			time: '3 to 24 seconds',
			size: 'the first 47 products of the chosen order',
			sorts: ['newest', 'top_rated', ...PRICES],
			example: 'c/womens-jackets',
			note: 'There is no second page: use Sort By or a subcategory to reach others.',
		},
		product: {
			credits: 2,
			time: '3 to 24 seconds',
			example: 'https://www.columbia.com/p/womens-powder-lite-ii-hooded-jacket-2089391.html',
		},
	},
];

export const usStoresOperations: INodeProperties[] = STORES.flatMap(usStoreOperations);
export const usStoresFields: INodeProperties[] = STORES.flatMap(usStoreFields);
