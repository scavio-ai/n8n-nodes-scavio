import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['canon'], operation, ...extra },
});

// The Canon USA Store, Canon U.S.A.'s own online store (cameras, lenses, printers, ink and paper, scanners and
// refurbished items). 2 operations, 1 credit each; credits_used is the truth. US store only (www.usa.canon.com, USD):
// no Country, no Language. No keyword search. One backend time constant, TIME "Usually 5 to 60 s; allow 180 s.", so
// every request timeout is 180 s. Get Category: Items Per Page 12, 24 (default, not sent) or 36 (CN_PAGE_SIZES), Page
// 1 to 100 (CN_MAX_PAGE), sorts CN_SORTS (recommended = default, not sent), Filters up to 8 ids (CN_MAX_FILTERS) from
// facets[].values[].id (current_deals=<n>, facet_<key>=<n> or one price=<from>-<to>; at most 2 different camera, lens
// or printer attribute filters), In Stock Only. A comma also joins several values of one filter (key=1,2), so the
// Filters option is sent as a list, split on &, ; and on a comma that starts another key=. Get Category takes a
// category path or a category link (a link carries its own page, page size, sort and filters; any of them in both is a
// 400); Get Product one of a Product URL, a slug or a Product ID (an ID with a URL or slug is a 400; the URL wins over
// the slug). The backend checks these (refused inputs: 400, not charged). An unknown category, a page past the last or
// an unknown product is a charged 404.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 180000, body: {} },
});

const TEXT = '={{ String($value).trim() || undefined }}';
const FILTERS =
	'={{ (() => { const a = String($value ?? "").split(/[&;]|,(?=\\s*[A-Za-z][A-Za-z0-9_]{1,80}=)/).map((s) => s.trim()).filter(Boolean); return a.length ? a : undefined; })() }}';

export const canonOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['canon'] } },
		options: [
			{
				name: 'Get Category',
				value: 'category',
				action: 'Get a canon usa store category',
				description: 'One page of a Canon USA Store category by its path or link',
				routing: request('/api/v1/canon/category'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a canon usa store product',
				description: 'One Canon USA Store product by its link, slug or product ID',
				routing: request('/api/v1/canon/product'),
			},
		],
		default: 'category',
	},
];

export const canonFields: INodeProperties[] = [
	// -- Get Category --
	{
		displayName: 'Category',
		name: 'canonCategory',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'digital-cameras/mirrorless-cameras',
		displayOptions: show(['category']),
		description:
			"A category path as the store's links name it, e.g. digital-cameras/mirrorless-cameras, camera-lenses/mirrorless-lenses, printers/megatank-printers, ink-toner/ink, printer-paper/photo-paper, office/scanners, digital-cameras/refurbished-cameras, deals/lens-deals or printers; or a Canon USA Store category link such as https://www.usa.canon.com/shop/printers/megatank-printers (its page, page size, sort and filters are read from the link)",
		routing: { request: { body: { category: TEXT } } },
	},
	{
		displayName: 'Additional Options',
		name: 'canonCategoryOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['category']),
		options: [
			{
				displayName: 'Filters',
				name: 'canonCategoryFilters',
				type: 'string',
				default: '',
				placeholder: 'current_deals=1000, price=500-1000',
				description:
					'Up to 8 filter IDs, comma-separated, as the filter values of an earlier answer list them (their ID), e.g. current_deals=1000 (On Sale), facet_cameras_configuration=1122 (Body), facet_ink_color=924 or one price range such as price=500-1000. Several IDs of one filter match any of them. At most 2 different camera, lens or printer attribute filters in one request. Not with a category link that already carries filters.',
				routing: { request: { body: { filters: FILTERS } } },
			},
			{
				displayName: 'In Stock Only',
				name: 'canonCategoryInStockOnly',
				type: 'boolean',
				default: false,
				description: 'Whether to list only the items the store shows as in stock',
				routing: { request: { body: { in_stock_only: '={{ $value || undefined }}' } } },
			},
			{
				displayName: 'Items Per Page',
				name: 'canonCategoryPerPage',
				type: 'options',
				default: 24,
				options: [
					{ name: '12', value: 12 },
					{ name: '24', value: 24 },
					{ name: '36', value: 36 },
				],
				description: 'Products a page: 12, 24 (default) or 36',
				routing: { request: { body: { per_page: '={{ $value === 24 ? undefined : $value }}' } } },
			},
			{
				displayName: 'Page',
				name: 'canonCategoryPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 100 },
				description: 'Page number, 1 to 100',
				routing: { request: { body: { page: '={{ $value > 1 ? $value : undefined }}' } } },
			},
			{
				displayName: 'Sort',
				name: 'canonCategorySort',
				type: 'options',
				default: 'recommended',
				options: [
					{ name: 'Price: High to Low', value: 'price_desc' },
					{ name: 'Price: Low to High', value: 'price_asc' },
					{ name: 'Rating', value: 'rating' },
					{ name: 'Recommended', value: 'recommended' },
				],
				description: "The store's recommended order (default) or by price or rating",
				routing: {
					request: { body: { sort: '={{ $value === "recommended" ? undefined : $value }}' } },
				},
			},
		],
	},

	// -- Get Product --
	{
		displayName: 'Product URL',
		name: 'canonProductUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.usa.canon.com/shop/p/eos-r6-mark-iii',
		displayOptions: show(['product']),
		description: "A Canon USA Store product link as a product's link from Get Category gives it",
		routing: { request: { body: { url: TEXT } } },
	},
	{
		displayName: 'Product Slug',
		name: 'canonProductSlug',
		type: 'string',
		default: '',
		placeholder: 'eos-r6-mark-iii',
		displayOptions: show(['product']),
		description:
			"Or a product as a product's slug from Get Category gives it (the name in its link), given instead of a URL",
		routing: { request: { body: { slug: TEXT } } },
	},
	{
		displayName: 'Product ID',
		name: 'canonProductId',
		type: 'string',
		default: '',
		placeholder: '203033',
		displayOptions: show(['product']),
		description:
			"Or the store's product ID as a product's ID from Get Category gives it, given instead of a URL or slug",
		routing: { request: { body: { product_id: TEXT } } },
	},
];
