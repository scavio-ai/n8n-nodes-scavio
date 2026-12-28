import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['theworks'], operation, ...extra },
});

// The Works (www.theworks.co.uk), the UK books, toys, games, jigsaws, stationery and crafts store. 4 operations,
// 1 credit each; credits_used is the truth. One market, the United Kingdom in GBP: no Country field (the backend
// takes only gb, its default). One backend time constant, TIME "Usually 1 to 8 s; allow 45 s.", so every request
// timeout is 45 s. Search Products and Get Category: Items per Page 1 to 100 (TW_MAX_PER_PAGE, default 20, not sent),
// Page 1 to 500 (TW_MAX_PAGE), sorts TW_SORTS (default = the site's own order, not sent), Filters sent as
// {key: value or [values]} (key = facets[].key, free text such as brand, numOfPieces or offer; one row per value, rows
// with the same key become an array, a value is sent whole, never split on commas; at most 5 keys and 10 values each),
// Category ID (search only: the Categories filter; on Get Category it is the lookup itself), Min / Max Price in pounds
// (0 = not sent). Get Category: exactly one of category, category_id or url. Get Product: ean (EAN-13 / ISBN-13, an
// 8-digit EAN, ISBN-10 or WKS_<EAN>) or url. Find Stores: latitude and longitude (required), radius 15 / 30 / 50 / 100
// / 300 miles (15 = default, not sent). The backend checks the rest (refused inputs: 400, not charged). A page past
// the last, an unknown EAN or category is a charged 404.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 45000, body: {} },
});

const TEXT = '={{ String($value).trim() || undefined }}';
// Filters: one {name, value} row per value of the fixed collection, sent as {name: value} or {name: [values]} when a
// name repeats. Each value is sent whole (never split on commas); rows with an empty name or value are dropped.
const FILTER_ROWS =
	'={{ (() => { const rows = (($value && $value.filter) || []).map((r) => ({ name: String(r.name ?? "").trim(), value: String(r.value ?? "").trim() })).filter((r) => r.name && r.value); if (!rows.length) return undefined; const out = rows.reduce((acc, r) => { acc[r.name] = (acc[r.name] || []).concat([r.value]); return acc; }, {}); Object.keys(out).forEach((k) => { if (out[k].length === 1) out[k] = out[k][0]; }); return out; })() }}';

type ListingOp = 'search' | 'category';

/** The paging, sort and filter options of one listing operation. */
function listingOptions(op: ListingOp, name: string): INodeProperties {
	const categoryId: INodeProperties[] =
		op === 'search'
			? [
					{
						displayName: 'Category ID',
						name: 'categoryId',
						type: 'string',
						default: '',
						placeholder: 'art-paper',
						description:
							"A category ID as the Categories filter's values of an earlier answer give it (e.g. art-paper, fiction-books): the search within that category",
						routing: { request: { body: { category_id: TEXT } } },
					},
				]
			: [];
	return {
		displayName: 'Additional Options',
		name,
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show([op]),
		options: [
			...categoryId,
			{
				displayName: 'Filters',
				name: 'filters',
				type: 'fixedCollection',
				typeOptions: { multipleValues: true },
				placeholder: 'Add Filter',
				default: {},
				description:
					"Up to 5 filters with up to 10 values each, one value per row (rows with the same key are sent together and match any of their values), each exactly as an earlier answer's filters give it",
				options: [
					{
						displayName: 'Filter',
						name: 'filter',
						values: [
							{
								displayName: 'Key',
								name: 'name',
								type: 'string',
								default: '',
								placeholder: 'brand',
								description:
									"The filter key as an earlier answer's filters give it, such as brand, numOfPieces, offer, format, genre or interestAge",
							},
							{
								displayName: 'Value',
								name: 'value',
								type: 'string',
								default: '',
								placeholder: 'Corner Piece',
								description:
									"One value as that filter's values give it, kept whole even when it contains a comma, such as Corner Piece, 1000 or 2 for £16 Jigsaw Puzzles",
							},
						],
					},
				],
				routing: { request: { body: { filters: FILTER_ROWS } } },
			},
			{
				displayName: 'Items per Page',
				name: 'perPage',
				type: 'number',
				default: 20,
				typeOptions: { minValue: 1, maxValue: 100 },
				description: 'Items a page, 1 to 100',
				routing: { request: { body: { per_page: '={{ $value === 20 ? undefined : $value }}' } } },
			},
			{
				displayName: 'Max Price',
				name: 'maxPrice',
				type: 'number',
				default: 0,
				typeOptions: { minValue: 0, maxValue: 10000, numberPrecision: 2 },
				description: 'Highest price in pounds, as a Price filter range gives it (0 = no limit)',
				routing: { request: { body: { max_price: '={{ $value > 0 ? $value : undefined }}' } } },
			},
			{
				displayName: 'Min Price',
				name: 'minPrice',
				type: 'number',
				default: 0,
				typeOptions: { minValue: 0, maxValue: 10000, numberPrecision: 2 },
				description: 'Lowest price in pounds, as a Price filter range gives it (0 = no limit)',
				routing: { request: { body: { min_price: '={{ $value > 0 ? $value : undefined }}' } } },
			},
			{
				displayName: 'Page',
				name: 'page',
				type: 'number',
				default: 1,
				typeOptions: { minValue: 1, maxValue: 500 },
				description: 'Page number, 1 to 500',
				routing: { request: { body: { page: '={{ $value > 1 ? $value : undefined }}' } } },
			},
			{
				displayName: 'Sort',
				name: 'sort',
				type: 'options',
				default: 'default',
				options: [
					{ name: 'A to Z', value: 'a_to_z' },
					{ name: 'Best Selling', value: 'best_selling' },
					{ name: 'New Arrivals', value: 'new_arrivals' },
					{ name: 'Price: High to Low', value: 'price_desc' },
					{ name: 'Price: Low to High', value: 'price_asc' },
					{ name: "The Site's Own Order", value: 'default' },
					{ name: 'Z to A', value: 'z_to_a' },
				],
				description: "The site's own order (default), best selling, new arrivals, name or price",
				routing: {
					request: { body: { sort: '={{ $value === "default" ? undefined : $value }}' } },
				},
			},
		],
	};
}

export const theworksOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['theworks'] } },
		options: [
			{
				name: 'Find Stores',
				value: 'stores',
				action: 'Find the works stores',
				description: 'The Works stores near a point, in order of distance',
				routing: request('/api/v1/theworks/stores'),
			},
			{
				name: 'Get Category',
				value: 'category',
				action: 'Get a the works category',
				description: 'One The Works category by its path, ID or link',
				routing: request('/api/v1/theworks/category'),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a the works product',
				description: 'One The Works item by EAN / ISBN or link',
				routing: request('/api/v1/theworks/product'),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search the works products',
				description: 'One page of The Works search results for keywords',
				routing: request('/api/v1/theworks/search'),
			},
		],
		default: 'search',
	},
];

export const theworksFields: INodeProperties[] = [
	// -- Search Products --
	{
		displayName: 'Keywords',
		name: 'theworksSearchQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'notebook',
		displayOptions: show(['search']),
		description:
			"Keywords as typed in the site's search box: a title, an author, a brand, a kind of item or an EAN / ISBN, e.g. notebook, jigsaw or 9780241810309",
		routing: { request: { body: { query: TEXT } } },
	},
	listingOptions('search', 'theworksSearchOptions'),

	// -- Get Category --
	{
		displayName: 'Look Up By',
		name: 'theworksCategoryMode',
		type: 'options',
		default: 'category',
		options: [
			{ name: 'Category ID', value: 'categoryId' },
			{ name: 'Category Path', value: 'category' },
			{ name: 'Link', value: 'url' },
		],
		displayOptions: show(['category']),
		description: 'A category path, a category ID, or a category link',
	},
	{
		displayName: 'Category Path',
		name: 'theworksCategory',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'toys-and-games/jigsaws',
		displayOptions: show(['category'], { theworksCategoryMode: ['category'] }),
		description:
			"A category path as the site's links name it, e.g. books, books/fiction-books, toys-and-games/jigsaws or art-and-craft/art-supplies/art-paper; a product's category trail gives them",
		routing: { request: { body: { category: TEXT } } },
	},
	{
		displayName: 'Category ID',
		name: 'theworksCategoryId',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'jigsaws',
		displayOptions: show(['category'], { theworksCategoryMode: ['categoryId'] }),
		description:
			"A category ID as the Categories filter's values of an earlier answer give it, e.g. jigsaws or fiction-books",
		routing: { request: { body: { category_id: TEXT } } },
	},
	{
		displayName: 'Link',
		name: 'theworksCategoryUrl',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'https://www.theworks.co.uk/c/toys-and-games/jigsaws',
		displayOptions: show(['category'], { theworksCategoryMode: ['url'] }),
		description: 'A The Works category link',
		routing: { request: { body: { url: TEXT } } },
	},
	listingOptions('category', 'theworksCategoryOptions'),

	// -- Get Product --
	{
		displayName: 'Look Up By',
		name: 'theworksProductMode',
		type: 'options',
		default: 'ean',
		options: [
			{ name: 'EAN / ISBN', value: 'ean' },
			{ name: 'Product Link', value: 'url' },
		],
		displayOptions: show(['product']),
		description: 'An EAN / ISBN, or a product link',
	},
	{
		displayName: 'EAN / ISBN',
		name: 'theworksEan',
		type: 'string',
		required: true,
		default: '',
		placeholder: '5052089426665',
		displayOptions: show(['product'], { theworksProductMode: ['ean'] }),
		description:
			"An EAN-13 or ISBN-13 as an item's EAN from a listing gives it, an 8-digit EAN, an ISBN-10, or the item number (WKS_ followed by the EAN)",
		routing: { request: { body: { ean: TEXT } } },
	},
	{
		displayName: 'Product URL',
		name: 'theworksProductUrl',
		type: 'string',
		required: true,
		default: '',
		placeholder:
			'https://www.theworks.co.uk/p/jigsaws/teatime-trouble-1000-piece-jigsaw-puzzle/5052089426665.html',
		displayOptions: show(['product'], { theworksProductMode: ['url'] }),
		description: "A The Works product link as an item's link from a listing gives it",
		routing: { request: { body: { url: TEXT } } },
	},

	// -- Find Stores --
	{
		displayName: 'Latitude',
		name: 'theworksLatitude',
		type: 'number',
		required: true,
		default: 0,
		typeOptions: { numberPrecision: 5 },
		displayOptions: show(['stores']),
		description:
			'Latitude of the point to search from (49 to 61, the UK and Ireland), such as 53.7997 for Leeds',
		routing: { request: { body: { latitude: '={{ $value }}' } } },
	},
	{
		displayName: 'Longitude',
		name: 'theworksLongitude',
		type: 'number',
		required: true,
		default: 0,
		typeOptions: { numberPrecision: 5 },
		displayOptions: show(['stores']),
		description: 'Longitude of the point to search from (-11 to 2.5), such as -1.5492 for Leeds',
		routing: { request: { body: { longitude: '={{ $value }}' } } },
	},
	{
		displayName: 'Radius (Miles)',
		name: 'theworksRadius',
		type: 'options',
		default: 15,
		options: [
			{ name: '100', value: 100 },
			{ name: '15', value: 15 },
			{ name: '30', value: 30 },
			{ name: '300', value: 300 },
			{ name: '50', value: 50 },
		],
		displayOptions: show(['stores']),
		description: "Search radius in miles, as the site's store finder offers",
		routing: { request: { body: { radius: '={{ $value === 15 ? undefined : $value }}' } } },
	},
];
