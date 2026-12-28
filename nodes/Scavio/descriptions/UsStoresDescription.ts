import type { INodeProperties } from 'n8n-workflow';

// Eight US stores on one API shape, backend routes/us-stores.ts: search, category, product. Prices in USD.
// A product is read by its link or its ID, from one field: no store's ID holds a slash.
// An input a store cannot use (a second page, a sort it does not have) is not shown for it.

interface Listing {
	/** Sorts beyond relevance. */
	sorts?: string[];
	/** Last page the API takes; left out when there is only one. */
	maxPage?: number;
	example: string;
}

interface UsStore {
	resource: string;
	name: string;
	search: Listing;
	category: Listing;
	product: { example: string };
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

function usStoreOperations(store: UsStore): INodeProperties[] {
	const { resource, name } = store;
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
					description: `Products of one ${name} category by link or path`,
					routing: request('category'),
				},
				{
					name: 'Get Product',
					value: 'product',
					action: `Get a ${name} product`,
					description: `One ${name} product by link or ID`,
					routing: request('product'),
				},
				{
					name: 'Search Products',
					value: 'search',
					action: `Search ${name} products`,
					description: `Search the ${name} US store by keyword`,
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

const PRICES = ['price_asc', 'price_desc'];

const STORES: UsStore[] = [
	{
		resource: 'worldmarket',
		name: 'World Market',
		search: {
			sorts: ['top_sellers', 'newest', 'rating', ...PRICES],
			maxPage: 100,
			example: 'coffee mug',
		},
		category: {
			sorts: ['top_sellers', 'newest', 'rating', ...PRICES],
			maxPage: 100,
			example: 'c/rugs/rugs-by-style/wool-rugs',
		},
		product: {
			example:
				'https://www.worldmarket.com/p/bistro-distressed-wood-dining-chair-set-of-2-10360.html',
		},
	},
	{
		resource: 'skechers',
		name: 'Skechers',
		search: {
			sorts: ['best_sellers', 'newest', 'biggest_discount', ...PRICES],
			maxPage: 100,
			example: 'sandals',
		},
		category: {
			sorts: ['best_sellers', 'newest', 'biggest_discount', ...PRICES],
			maxPage: 100,
			example: 'women/shoes',
		},
		product: {
			example: 'https://www.skechers.com/go-walk-arch-fit-2.0-sandal---exhilarate/140876_NAT.html',
		},
	},
	{
		resource: 'pandora',
		name: 'Pandora',
		search: {
			sorts: ['best_sellers', 'newest', ...PRICES],
			maxPage: 100,
			example: 'bangle',
		},
		category: {
			sorts: ['best_sellers', 'newest', ...PRICES],
			maxPage: 100,
			example: 'charms/clips',
		},
		product: {
			example:
				'https://us.pandora.net/en/bracelets/bangles/pave-flower-charm-bangle/594481C01.html',
		},
	},
	{
		resource: 'bose',
		name: 'Bose',
		search: {
			sorts: ['name_asc', 'name_desc'],
			maxPage: 50,
			example: 'speaker',
		},
		category: {
			sorts: ['name_asc', 'name_desc'],
			maxPage: 50,
			example: 'c/headphones',
		},
		product: {
			example:
				'https://www.bose.com/p/headphones/bose-quietcomfort-headphones-2nd-gen/QC2G-HEADPHONEARN.html',
		},
	},
	{
		resource: 'landsend',
		name: "Lands' End",
		search: {
			example: 'swimsuit',
		},
		category: {
			sorts: ['newest', 'biggest_discount', 'top_rated', ...PRICES],
			maxPage: 100,
			example: 'shop/new-arrivals/S-013-xec',
		},
		product: {
			example: 'https://www.landsend.com/products/mens-super-t-long-sleeve-t-shirt/id_130670',
		},
	},
	{
		resource: 'neimanmarcus',
		name: 'Neiman Marcus',
		search: {
			sorts: ['best_sellers', 'newest', ...PRICES],
			maxPage: 200,
			example: 'dress',
		},
		category: {
			sorts: ['best_sellers', 'newest', ...PRICES],
			maxPage: 200,
			example: 'c/sale-all-sale-cat56750744',
		},
		product: {
			example:
				'https://www.neimanmarcus.com/p/cinq-a-sept-emin-stripe-sleeveless-a-line-midi-dress-prod288030125',
		},
	},
	{
		resource: 'ralphlauren',
		name: 'Ralph Lauren',
		search: {
			sorts: ['best_sellers', 'newest', 'top_rated', ...PRICES],
			maxPage: 100,
			example: 'polo shirt',
		},
		category: {
			sorts: ['best_sellers', 'newest', 'top_rated', ...PRICES],
			maxPage: 100,
			example: 'men-clothing-hoodies-sweatshirts',
		},
		product: {
			example:
				'https://www.ralphlauren.com/men-clothing-sweatshirts/luxury-jersey-quarter-zip-pullover/462516.html',
		},
	},
	{
		resource: 'columbia',
		name: 'Columbia',
		search: {
			sorts: ['newest', 'top_rated', ...PRICES],
			example: 'jacket',
		},
		category: {
			sorts: ['newest', 'top_rated', ...PRICES],
			example: 'c/womens-jackets',
		},
		product: {
			example: 'https://www.columbia.com/p/womens-powder-lite-ii-hooded-jacket-2089391.html',
		},
	},
];

export const usStoresOperations: INodeProperties[] = STORES.flatMap(usStoreOperations);
export const usStoresFields: INodeProperties[] = STORES.flatMap(usStoreFields);
