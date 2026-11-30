import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['veepee'], operation, ...extra },
});

// Veepee marketplace (France): Veepee's public marketplace catalogue on veepee.fr (home, leisure and beauty products
// from partner sellers; France only, EUR), 4 operations, 1 credit each; credits_used is the truth. Flash sales and
// keyword search are reserved for signed-in members and are not covered. Every operation carries a 150s timeout.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 150000 },
});

const SITE =
	"Veepee's public marketplace catalogue on veepee.fr (home, leisure and beauty products from partner sellers; France only, prices in EUR, French names as the page writes them)";
const SCOPE = "Veepee's flash sales and keyword search are reserved for signed-in members and are not covered.";
const PRICE =
	'price, price_from (a from-price), lowest_price_30_days or comparison_price (the struck-through price under the name of the page\'s own note on it), reference_price_note and discount_percent';
const CARD = `item_id, name, brand, color, seller_id, category_path, URL, image, ${PRICE}`;
const BILL = 'Failed upstream calls and refused inputs are not charged; a not-found is charged.';

const SORT: INodeProperties['options'] = [
	{ name: 'Price, Highest First', value: 'price_desc' },
	{ name: 'Price, Lowest First', value: 'price_asc' },
	{ name: 'Relevance', value: 'relevance' },
];

const pagingOptions = (name: string, operation: string, pageSize: number, extra: INodeProperties[]): INodeProperties => ({
	displayName: 'Additional Options',
	name,
	type: 'collection',
	placeholder: 'Add Option',
	default: {},
	displayOptions: show([operation]),
	options: ([
		...extra,
		{
			displayName: 'Page',
			name: 'veepeePage',
			type: 'number',
			default: 1,
			typeOptions: { minValue: 1, maxValue: 200 },
			description: `Page, 1-200 (${pageSize} products a page); total_pages says how deep the listing goes`,
			routing: { request: { body: { page: '={{ $value > 1 ? $value : undefined }}' } } },
		},
		{
			displayName: 'Sort',
			name: 'veepeeSort',
			type: 'options',
			default: 'relevance',
			options: SORT,
			description: "The page's 3 sorts. An item with a from-price is placed by one of its variants' prices, so a price sort is not always strictly ordered by the price shown.",
			routing: { request: { body: { sort: '={{ $value === "relevance" ? undefined : $value }}' } } },
		},
	] as INodeProperties[]).sort((a, b) => a.displayName.localeCompare(b.displayName)),
});

const CATEGORY_FILTERS: INodeProperties[] = [
	{
		displayName: 'Brand',
		name: 'veepeeBrandFilter',
		type: 'string',
		default: '',
		placeholder: 'Bosch',
		description: "A brand as the category's brand filter lists it (filters Brand options[].value)",
		routing: { request: { body: { brand: '={{ String($value).trim() || undefined }}' } } },
	},
	{
		displayName: 'Colour Filter',
		name: 'veepeeShade',
		type: 'string',
		default: '',
		placeholder: 'Noir',
		description: 'A colour as the colour filter lists it (filters Color options[].value)',
		routing: { request: { body: { color: '={{ String($value).trim() || undefined }}' } } },
	},
	{
		displayName: 'Gender',
		name: 'veepeeGender',
		type: 'options',
		default: 'any',
		options: [
			{ name: 'Any', value: 'any' },
			{ name: 'Female', value: 'female' },
			{ name: 'Male', value: 'male' },
		],
		description: 'Where the category has that filter',
		routing: { request: { body: { gender: '={{ $value === "any" ? undefined : $value }}' } } },
	},
	{
		displayName: 'Price Max (EUR)',
		name: 'veepeePriceMax',
		type: 'number',
		default: 0,
		typeOptions: { minValue: 0, maxValue: 100000 },
		description: 'Highest price in EUR; 0 for no bound',
		routing: { request: { body: { price_max: '={{ $value > 0 ? $value : undefined }}' } } },
	},
	{
		displayName: 'Price Min (EUR)',
		name: 'veepeePriceMin',
		type: 'number',
		default: 0,
		typeOptions: { minValue: 0, maxValue: 100000 },
		description: 'Lowest price in EUR; 0 for no bound',
		routing: { request: { body: { price_min: '={{ $value > 0 ? $value : undefined }}' } } },
	},
	{
		displayName: 'Product Type',
		name: 'veepeeProductType',
		type: 'string',
		default: '',
		placeholder: '#38:L3/3741/3759/3814/',
		description: 'A product type (filters UnisexCategory options[].value)',
		routing: { request: { body: { product_type: '={{ String($value).trim() || undefined }}' } } },
	},
];

export const veepeeOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['veepee'] } },
		options: [
			{
				name: 'Get Brand Products',
				value: 'brand',
				action: 'Get veepee brand products',
				description: `One brand's products on ${SITE} by brand slug, 24 a page, in the page's 3 sorts: brand, total, total_pages, has_more, count, items (${CARD}), the brand's top categories and the page's filters with counts. ${SCOPE} ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/veepee/brand'),
			},
			{
				name: 'Get Categories',
				value: 'categories',
				action: 'Get veepee categories',
				description: `The category tree of ${SITE}: every universe and category of the public catalogue (paths only), or, with a category path, its name, its universe's name and its current subcategories with names. ${SCOPE} ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/veepee/categories'),
			},
			{
				name: 'Get Category Products',
				value: 'category',
				action: 'Get veepee category products',
				description: `One category's products on ${SITE} by path, 48 a page, in the page's 3 sorts, filtered by brand, colour, gender, product type and price: universe, category, total, total_pages, has_more, count, items (${CARD}), filters with counts and subcategories. ${SCOPE} ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/veepee/category'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a veepee product',
				description: `One item of ${SITE} by item ID with its category, or by link: name, brand, brand_slug, color, images, ${PRICE}, variants (price, max_order_quantity: not a stock count, stock label), seller (a business, no contact details), delivery estimate and price, eco participation, repairability index, extra discount, the seller's datasheet and related products. No reviews exist on the page. ${SCOPE} ${BILL} Costs 1 credit.`,
				routing: request('/api/v1/veepee/product'),
			},
		],
		default: 'category',
	},
];

export const veepeeFields: INodeProperties[] = [
	// -- Get Category Products --
	{
		displayName: 'Category Path',
		name: 'veepeeCategory',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'maison/petit-electromenager-11228',
		displayOptions: show(['category']),
		routing: { request: { body: { category: '={{ String($value).trim() }}' } } },
		description: 'Universe/category or universe/category/subcategory (categories[].path, subcategories[].path, items[].category_path), or a veepee.fr category link',
	},

	// -- Get Categories --
	{
		displayName: 'Category Path',
		name: 'veepeeCategoriesParent',
		type: 'string',
		default: '',
		placeholder: 'loisirs/high-tech-10491',
		displayOptions: show(['categories']),
		routing: { request: { body: { category: '={{ String($value).trim() || undefined }}' } } },
		description: 'A category path (universe/category) for its name and subcategories; leave empty for every universe and category of the public catalogue',
	},

	// -- Get Product --
	{
		displayName: 'Look Up By',
		name: 'veepeeLookupBy',
		type: 'options',
		default: 'item_id',
		options: [
			{ name: 'Item ID and Category', value: 'item_id' },
			{ name: 'Product Link', value: 'url' },
		],
		displayOptions: show(['product']),
		description: 'Whether to send an item ID with its category, or a veepee.fr product link',
	},
	{
		displayName: 'Item ID',
		name: 'veepeeItemId',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'bppf98101260',
		displayOptions: show(['product'], { veepeeLookupBy: ['item_id'] }),
		routing: { request: { body: { item_id: '={{ String($value).trim() }}' } } },
		description: 'A Veepee item ID (items[].item_id)',
	},
	{
		displayName: 'Item Category',
		name: 'veepeeItemCategory',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'maison/art-de-la-table-11291',
		displayOptions: show(['product'], { veepeeLookupBy: ['item_id'] }),
		routing: { request: { body: { category: '={{ String($value).trim() }}' } } },
		description: "The item's universe/category (items[].category_path): Veepee serves an item under its own category",
	},
	{
		displayName: 'Product Link',
		name: 'veepeeProductUrl',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'https://www.veepee.fr/gr/p/...',
		displayOptions: show(['product'], { veepeeLookupBy: ['url'] }),
		routing: { request: { body: { url: '={{ String($value).trim() }}' } } },
		description: 'A veepee.fr product link (/gr/p/...)',
	},

	// -- Get Brand Products --
	{
		displayName: 'Brand Slug',
		name: 'veepeeBrand',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'dyson',
		displayOptions: show(['brand']),
		routing: { request: { body: { brand: '={{ String($value).trim() }}' } } },
		description: "A brand slug as Veepee's brand pages write it (brand_slug on a product, e.g. dyson, bosch, garmin)",
	},

	// -- Paging, sort and filters --
	pagingOptions('veepeeCategoryOptions', 'category', 48, CATEGORY_FILTERS),
	pagingOptions('veepeeBrandOptions', 'brand', 24, []),
];
