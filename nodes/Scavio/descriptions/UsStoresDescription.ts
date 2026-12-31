import type { INodeProperties, INodePropertyOptions } from 'n8n-workflow';

// US stores on one API shape, backend routes/us-stores.ts: search, category, product, and at some also clearance,
// stores and store-stock. Prices in USD.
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
	/** The store's online clearance list; left out when it has none. With departments, one of them is required. */
	clearance?: Omit<Listing, 'example'> & { departments?: INodePropertyOptions[] };
	/** Stores near a ZIP code. */
	stores?: { zip: string; radius: number; maxRadius: number };
	/** Stores by state or by a store's link, at a store without a search by ZIP code. */
	storesByState?: { state: string; url: string };
	/** One size's quantity in the stores, by ZIP code or store ID. */
	storeStock?: { sku: string; zip: string; storeId: string };
}

const SORTS = [
	{ name: 'Best Sellers', value: 'best_sellers' },
	{ name: 'Biggest Discount', value: 'biggest_discount' },
	{ name: 'Customer Favorites', value: 'customer_favorites' },
	{ name: 'Featured', value: 'featured' },
	{ name: 'Name: A to Z', value: 'name_asc' },
	{ name: 'Name: Z to A', value: 'name_desc' },
	{ name: 'Newest', value: 'newest' },
	{ name: 'Price: High to Low', value: 'price_desc' },
	{ name: 'Price: Low to High', value: 'price_asc' },
	{ name: 'Rating', value: 'rating' },
	{ name: 'Relevance', value: 'relevance' },
	{ name: 'Sale', value: 'sale' },
	{ name: 'Top Rated', value: 'top_rated' },
	{ name: 'Top Sellers', value: 'top_sellers' },
];

function usStoreOperations(store: UsStore): INodeProperties[] {
	const { resource, name, clearance, stores, storesByState, storeStock } = store;
	const request = (endpoint: string) => ({
		request: {
			method: 'POST' as const,
			url: `/api/v1/${resource}/${endpoint}`,
			timeout: 100000,
			body: {},
		},
	});
	// A list of its own: the operation lint rules cannot read a spread inside the property.
	const options: INodePropertyOptions[] = [
		...(stores || storesByState
			? [
					{
						name: 'Find Stores',
						value: 'stores',
						action: `Find ${name} stores`,
						description: stores
							? `${name} stores near a US ZIP code, with address, phone and hours`
							: `${name} stores of a US state, or one store's address, phone and hours`,
						routing: request('stores'),
					},
				]
			: []),
		{
			name: 'Get Category Products',
			value: 'category',
			action: `Get ${name} category products`,
			description: `Products of one ${name} category by link or path`,
			routing: request('category'),
		},
		...(clearance
			? [
					{
						name: 'Get Clearance',
						value: 'clearance',
						action: `Get ${name} clearance products`,
						description: clearance.departments
							? `One department of the ${name} online clearance list`
							: `The ${name} online clearance list`,
						routing: request('clearance'),
					},
				]
			: []),
		{
			name: 'Get Product',
			value: 'product',
			action: `Get a ${name} product`,
			description: `One ${name} product by link or ID`,
			routing: request('product'),
		},
		...(storeStock
			? [
					{
						name: 'Get Store Stock',
						value: 'store-stock',
						action: `Get ${name} store stock`,
						description: `How many of one size ${name} stores have, by ZIP code or store ID`,
						routing: request('store-stock'),
					},
				]
			: []),
		{
			name: 'Search Products',
			value: 'search',
			action: `Search ${name} products`,
			description: `Search the ${name} US store by keyword`,
			routing: request('search'),
		},
	];
	return [
		{
			displayName: 'Operation',
			name: 'operation',
			type: 'options',
			noDataExpression: true,
			displayOptions: { show: { resource: [resource] } },
			options,
			default: 'search',
		},
	];
}

function usStoreFields(store: UsStore): INodeProperties[] {
	const {
		resource,
		name,
		search,
		category,
		product,
		clearance,
		stores,
		storesByState,
		storeStock,
	} = store;
	const show = (operation: string) => ({ show: { resource: [resource], operation: [operation] } });
	const showBy = (operation: string, lookUpBy: string) => ({
		show: { resource: [resource], operation: [operation], lookUpBy: [lookUpBy] },
	});
	const listFields = (
		operation: string,
		{ sorts, maxPage }: Omit<Listing, 'example'>,
	): INodeProperties[] => [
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
	const zipHint = `5-digit US ZIP code. Check it first: ${name} answers a ZIP code that does not exist with stores from somewhere else.`;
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
		...(clearance?.departments
			? [
					{
						displayName: 'Department',
						name: 'department',
						type: 'options' as const,
						options: clearance.departments,
						default: 'camping',
						required: true,
						displayOptions: show('clearance'),
						description: 'Clearance department',
						routing: { request: { body: { department: '={{ $value }}' } } },
					},
				]
			: []),
		...(clearance ? listFields('clearance', clearance) : []),
		...(stores
			? [
					{
						displayName: 'ZIP Code',
						name: 'zip',
						type: 'string' as const,
						default: '',
						required: true,
						placeholder: stores.zip,
						displayOptions: show('stores'),
						description: zipHint,
						routing: { request: { body: { zip: '={{ String($value).trim() }}' } } },
					},
					{
						displayName: 'Radius (Miles)',
						name: 'radius_miles',
						type: 'number' as const,
						default: stores.radius,
						typeOptions: { minValue: 1, maxValue: stores.maxRadius },
						displayOptions: show('stores'),
						description: `How far to look, 1 to ${stores.maxRadius} miles`,
						routing: { request: { body: { radius_miles: '={{ $value }}' } } },
					},
				]
			: []),
		...(storesByState
			? [
					{
						displayName: 'Look Up By',
						name: 'lookUpBy',
						type: 'options' as const,
						options: [
							{ name: 'State', value: 'state' },
							{ name: 'Store Link', value: 'url' },
						],
						default: 'state',
						displayOptions: show('stores'),
						description: 'Whether to list the stores of a state or read one store',
					},
					{
						displayName: 'State',
						name: 'state',
						type: 'string' as const,
						default: '',
						required: true,
						placeholder: storesByState.state,
						displayOptions: showBy('stores', 'state'),
						description: 'Two-letter US state code. Gives the city and link of each store only.',
						routing: { request: { body: { state: '={{ String($value).trim() }}' } } },
					},
					{
						displayName: 'Store Link',
						name: 'url',
						type: 'string' as const,
						default: '',
						required: true,
						placeholder: storesByState.url,
						displayOptions: showBy('stores', 'url'),
						description:
							'The URL of a store from a look-up by state. Gives its address, phone, coordinates and hours.',
						routing: { request: { body: { url: '={{ String($value).trim() }}' } } },
					},
				]
			: []),
		...(storeStock
			? [
					{
						displayName: 'SKU',
						name: 'sku',
						type: 'string' as const,
						default: '',
						required: true,
						placeholder: storeStock.sku,
						displayOptions: show('store-stock'),
						description: 'One size of a product: the sku of a variant from Get Product',
						routing: { request: { body: { sku: '={{ String($value).trim() }}' } } },
					},
					{
						displayName: 'Look Up By',
						name: 'lookUpBy',
						type: 'options' as const,
						options: [
							{ name: 'Store ID', value: 'store_id' },
							{ name: 'ZIP Code', value: 'zip' },
						],
						default: 'zip',
						displayOptions: show('store-stock'),
						description: 'Whether to look near a ZIP code or in one store',
					},
					{
						displayName: 'ZIP Code',
						name: 'zip',
						type: 'string' as const,
						default: '',
						required: true,
						placeholder: storeStock.zip,
						displayOptions: showBy('store-stock', 'zip'),
						description: zipHint,
						routing: { request: { body: { zip: '={{ String($value).trim() }}' } } },
					},
					{
						displayName: 'Store ID',
						name: 'store_id',
						type: 'string' as const,
						default: '',
						required: true,
						placeholder: storeStock.storeId,
						displayOptions: showBy('store-stock', 'store_id'),
						description: 'The store_id of a store from Find Stores',
						routing: { request: { body: { store_id: '={{ String($value).trim() }}' } } },
					},
				]
			: []),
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
	{
		resource: 'bootbarn',
		name: 'Boot Barn',
		search: {
			sorts: ['best_sellers', 'newest', ...PRICES],
			maxPage: 250,
			example: 'ariat boots',
		},
		category: {
			sorts: ['best_sellers', 'newest', 'featured', 'customer_favorites', ...PRICES],
			maxPage: 250,
			example: 'mens/boots-shoes',
		},
		product: {
			example:
				'https://www.bootbarn.com/ariat-mens-booker-chelsea-boots---square-toe/2000293990.html',
		},
		clearance: {
			sorts: ['best_sellers', 'newest', 'featured', 'customer_favorites', ...PRICES],
			maxPage: 250,
		},
		stores: { zip: '84045', radius: 100, maxRadius: 500 },
		storeStock: { sku: '36459600037', zip: '84045', storeId: '0287' },
	},
	{
		resource: 'sportsmans',
		name: "Sportsman's Warehouse",
		search: {
			sorts: ['top_rated', 'sale', 'newest', ...PRICES],
			maxPage: 200,
			example: 'tent',
		},
		category: {
			sorts: ['top_rated', 'sale', 'newest', ...PRICES],
			maxPage: 200,
			example: 'camping-gear-supplies/tents-shelters/tents/c/cat100834',
		},
		product: {
			example:
				'https://www.sportsmans.com/footwear-outdoor-casual-men-women-youth/mens-winter-boots/tamarack-mens-tundra-ii-waterproof-winter-boots/p/p201543',
		},
		clearance: {
			sorts: ['top_rated', 'sale', 'newest', ...PRICES],
			maxPage: 200,
			departments: [
				{ name: 'Ammo', value: 'ammo' },
				{ name: 'Archery', value: 'archery' },
				{ name: 'Boating', value: 'boating' },
				{ name: 'Camo', value: 'camo' },
				{ name: 'Camping', value: 'camping' },
				{ name: 'Clothing', value: 'clothing' },
				{ name: 'Cooking', value: 'cooking' },
				{ name: 'Electronics', value: 'electronics' },
				{ name: 'Fishing', value: 'fishing' },
				{ name: 'Footwear', value: 'footwear' },
				{ name: 'Gun Safes', value: 'gun_safes' },
				{ name: 'Guns', value: 'guns' },
				{ name: 'Hunting', value: 'hunting' },
				{ name: 'Knives and Tools', value: 'knives_tools' },
				{ name: 'Optics', value: 'optics' },
				{ name: 'Shooting', value: 'shooting' },
			],
		},
		storesByState: {
			state: 'UT',
			url: 'https://stores.sportsmans.com/sportsmans-warehouse/us/ut/saratoga-springs/851-n.-redwood-rd',
		},
	},
];

export const usStoresOperations: INodeProperties[] = STORES.flatMap(usStoreOperations);
export const usStoresFields: INodeProperties[] = STORES.flatMap(usStoreFields);
