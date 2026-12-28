import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, string[]> = {}) => ({
	show: { resource: ['mcmaster'], operation, ...extra },
});

// McMaster-Carr (mcmaster.com, the US industrial-supply catalog), 3 operations, 1 credit each; credits_used is the
// truth. United States, USD. Get Product and Get Categories carry a 180s timeout; search pages are large and slow
// (10 to 80 s, up to about 240 s) and carry 300s.
const request = (url: string, timeout: number) => ({
	request: { method: 'POST' as const, url, timeout },
});
const PAGE_MS = 180000;
const SEARCH_MS = 300000;

export const mcmasterOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['mcmaster'] } },
		options: [
			{
				name: 'Get Categories',
				value: 'categories',
				action: 'Get mc master carr categories',
				description: 'The top level of the catalogue of McMaster-Carr',
				routing: request('/api/v1/mcmaster/categories', PAGE_MS),
			},
			{
				name: 'Get Product',
				value: 'product',
				action: 'Get a mc master carr product',
				description: 'One part of McMaster-Carr by part number or part link',
				routing: request('/api/v1/mcmaster/product', PAGE_MS),
			},
			{
				name: 'Search Products',
				value: 'search',
				action: 'Search mc master carr products',
				description: 'A keyword page or a category page of McMaster-Carr',
				routing: request('/api/v1/mcmaster/search', SEARCH_MS),
			},
		],
		default: 'search',
	},
];

export const mcmasterFields: INodeProperties[] = [
	// -- Search Products --
	{
		displayName: 'Search By',
		name: 'mcmasterSearchBy',
		type: 'options',
		default: 'query',
		options: [
			{ name: 'Keywords', value: 'query' },
			{ name: 'Category Slug', value: 'category' },
		],
		displayOptions: show(['search']),
		description: 'Keywords as typed into the McMaster-Carr search box, or a category slug',
	},
	{
		displayName: 'Keywords',
		name: 'mcmasterQuery',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'hose clamps',
		displayOptions: show(['search'], { mcmasterSearchBy: ['query'] }),
		routing: { request: { body: { query: '={{ String($value).trim() }}' } } },
		description: 'Keywords (up to 120 characters); a part number answers with that part',
	},
	{
		displayName: 'Category Slug',
		name: 'mcmasterCategory',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'hose-clamps/worm-drive-clamps~~',
		displayOptions: show(['search'], { mcmasterSearchBy: ['category'] }),
		routing: { request: { body: { category: '={{ String($value).trim() }}' } } },
		description: "A slug from Get Categories, or a result's product_families[].slug, facets[].values[].slug or breadcrumbs[].slug, or a mcmaster.com/products/ link",
	},
	{
		displayName: 'Additional Options',
		name: 'mcmasterSearchOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['search']),
		options: [
			{
				displayName: 'Offset',
				name: 'offset',
				type: 'number',
				default: 0,
				typeOptions: { minValue: 0, maxValue: 20000 },
				description: 'Rows to skip on the page: the next answer starts at offset + count while has_more is true',
				routing: { request: { body: { offset: '={{ $value > 0 ? $value : undefined }}' } } },
			},
			{
				displayName: 'Rows per Answer',
				name: 'perPage',
				type: 'number',
				default: 50,
				typeOptions: { minValue: 1, maxValue: 100 },
				description: 'Part-number rows per answer, 1 to 100',
				routing: { request: { body: { per_page: '={{ $value }}' } } },
			},
		],
	},

	// -- Get Product --
	{
		displayName: 'Part Number or URL',
		name: 'mcmasterProduct',
		type: 'string',
		required: true,
		default: '',
		placeholder: '91251A540',
		displayOptions: show(['product']),
		routing: {
			request: {
				body: {
					part_number: '={{ /^https?:/i.test(String($value).trim()) ? undefined : String($value).trim() }}',
					url: '={{ /^https?:/i.test(String($value).trim()) ? String($value).trim() : undefined }}',
				},
			},
		},
		description: 'A McMaster-Carr part number (part_number of a search item) or a mcmaster.com part link',
	},
];
