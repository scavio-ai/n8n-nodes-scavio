import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['hpstore'], operation, ...extra },
});

// The HP Store, HP's own US online store (laptops, desktops, printers, ink and toner, monitors and accessories). 2
// operations, 1 credit each; credits_used is the truth. US store only (www.hp.com/us-en/shop, USD): no Country, no
// Language. No keyword search. One backend time constant, TIME "Usually 5 to 45 s; allow 180 s.", so every request
// timeout is 180 s. Get Category: 48 products a page (HS_PAGE_SIZE, no page size option), Page 1 to 100
// (HS_MAX_PAGE), sorts HS_SORTS (no sort = the category's own default order, not sent), Filters up to 8 ids
// (HS_MAX_FILTERS) from facets[].values[].id. The backend splits a filters string on & only (a comma joins several
// values of one filter, e.g. segm=Home,Business), so the Filters option is sent as a list, split on &, ; and on a
// comma that starts another key=. Get Category takes a category name or a category link (a link carries its own
// filters, sort and page; filters in both is a 400); Get Product a Product URL or a slug (the URL wins). The backend
// checks these (refused inputs: 400, not charged). An unknown category, a page past the last or an unknown product is
// a charged 404.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 180000, body: {} },
});

const TEXT = '={{ String($value).trim() || undefined }}';
const FILTERS =
	'={{ (() => { const a = String($value ?? "").split(/[&;]|,(?=\\s*[A-Za-z]{2,24}=)/).map((s) => s.trim()).filter(Boolean); return a.length ? a : undefined; })() }}';

export const hpstoreOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['hpstore'] } },
		options: [
			{
				name: 'Get Category',
				value: 'category',
				action: 'Get an hp store category',
				description: 'One page of 48 products of an HP Store category by its name or link',
				routing: request('/api/v1/hpstore/category'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get an hp store product',
				description: 'One HP Store product page by its link or slug',
				routing: request('/api/v1/hpstore/product'),
			},
		],
		default: 'category',
	},
];

export const hpstoreFields: INodeProperties[] = [
	// -- Get Category --
	{
		displayName: 'Category',
		name: 'hpstoreCategory',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'laptops',
		displayOptions: show(['category']),
		description:
			"A category as the store's category links name it: laptops, desktops, printers, monitors (the accessories category with its Monitors filter), accessories, ink (ink, toner and paper), business-solutions, gaming, or a narrower one such as 17-inch-laptops or printers-on-sale; or an HP Store category link such as https://www.hp.com/us-en/shop/vwa/laptops/segm=Home (its filters, sort and page are read from the link)",
		routing: { request: { body: { category: TEXT } } },
	},
	{
		displayName: 'Additional Options',
		name: 'hpstoreCategoryOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['category']),
		options: [
			{
				displayName: 'Filters',
				name: 'hpstoreCategoryFilters',
				type: 'string',
				default: '',
				placeholder: 'segm=Home, proc=Intel-Core-i7',
				description:
					'Up to 8 filter IDs, comma-separated, as the filter values of an earlier answer list them (their ID), e.g. segm=Home, proc=Intel-Core-i7, scrs=17-, Deal=Sale, availability=In-Stock or subcat=Monitors (in accessories). Several values of one filter match any of them; different filters must all match. Not with a category link that already carries filters.',
				routing: { request: { body: { filters: FILTERS } } },
			},
			{
				displayName: 'Page',
				name: 'hpstoreCategoryPage',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 100 },
				description: 'Page number, 1 to 100; 48 products a page',
				routing: { request: { body: { page: '={{ $value > 1 ? $value : undefined }}' } } },
			},
			{
				displayName: 'Sort',
				name: 'hpstoreCategorySort',
				type: 'options',
				default: 'default',
				options: [
					{ name: 'Best Deals', value: 'best_deals' },
					{ name: 'Best Selling', value: 'best_selling' },
					{ name: 'Category Default', value: 'default' },
					{ name: 'Name', value: 'name' },
					{ name: 'Newest', value: 'newest' },
					{ name: 'Price: High to Low', value: 'price_desc' },
					{ name: 'Price: Low to High', value: 'price_asc' },
					{ name: 'Rating', value: 'rating' },
					{ name: 'Recommended', value: 'recommended' },
				],
				description:
					"The category's own default order (default: recommended for laptops, desktops and printers, best selling for accessories and ink) or another sort of the store's own sort menu; each category shows some of them",
				routing: { request: { body: { sort: '={{ $value === "default" ? undefined : $value }}' } } },
			},
		],
	},

	// -- Get Product --
	{
		displayName: 'Product URL',
		name: 'hpstoreProductUrl',
		type: 'string',
		default: '',
		placeholder: 'https://www.hp.com/us-en/shop/pdp/hp-officejet-pro-8125-all-in-one-printer',
		displayOptions: show(['product']),
		description: "An HP Store product link as a product's link from Get Category gives it",
		routing: { request: { body: { url: TEXT } } },
	},
	{
		displayName: 'Product Slug',
		name: 'hpstoreProductSlug',
		type: 'string',
		default: '',
		placeholder: 'hp-officejet-pro-8125-all-in-one-printer',
		displayOptions: show(['product']),
		description:
			"Or an HP Store product page name as a product's slug gives it (the part of the link after /pdp/), given instead of a URL",
		routing: { request: { body: { slug: TEXT } } },
	},
];
