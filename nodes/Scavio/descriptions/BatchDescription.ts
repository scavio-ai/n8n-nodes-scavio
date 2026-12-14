import type { INodeProperties } from 'n8n-workflow';

import { DEFAULT_POLL_SECONDS, DEFAULT_WAIT_SECONDS, MAX_WAIT_SECONDS, waitForJob } from './ExtractJobWait';

// The Batch API (/api/v1/batch): many calls to any data endpoint as one
// background job. Each item is billed exactly like the single call when it
// runs; failed and skipped items, creating, polling and cancelling are free.

const CAPS =
	'Items per batch: Free 25, PAYG 2,000, Hobby 1,000, Project 2,000, Bootstrap 5,000, Startup and above 10,000';

const show = (operation: string[], extra: Record<string, unknown[]> = {}) => ({
	show: { resource: ['batch'], operation, ...extra },
});

// JSON field -> parsed value; blank sends nothing (JSON drops undefined).
// Same shape as the JSON filter fields on the platform resources.
const parseJson =
	'={{ (() => { const v = typeof $value === "string" ? ($value.trim() ? JSON.parse($value) : undefined) : $value; return v && (Array.isArray(v) ? v.length : Object.keys(v).length) ? v : undefined; })() }}';

function batchIdField(operation: string, suffix = ''): INodeProperties {
	return {
		displayName: 'Batch ID',
		name: 'batchId',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'bat_01a275f1-...',
		displayOptions: show([operation]),
		description: 'The ID returned by Create Batch',
		routing: { request: { url: `=/api/v1/batch/{{ String($value).trim() }}${suffix}` } },
	};
}

export const batchOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['batch'] } },
		options: [
			{
				name: 'Cancel',
				value: 'cancel',
				action: 'Cancel a batch',
				description:
					'Stop a queued or running batch. Items not started are skipped and never billed; running items finish. Returns 409 if the batch already finished. Free.',
				routing: { request: { method: 'DELETE' } },
			},
			{
				name: 'Create',
				value: 'create',
				action: 'Create a batch',
				description: `Run many calls to any data endpoint as one background job: a list of requests, a matrix (every product at every store), or both. Each item costs what the single call costs; failed items are free. ${CAPS}.`,
				routing: {
					request: { method: 'POST', url: '/api/v1/batch' },
					output: { postReceive: [waitForJob('batch', '/api/v1')] },
				},
			},
			{
				name: 'Get Status',
				value: 'get',
				action: 'Get batch status and results',
				description:
					'Live progress (succeeded, failed, skipped, queued, running, credits used) and the items in input order with each endpoint\'s full response, paged with next_cursor. Kept 7 days. Free.',
				routing: { request: { method: 'GET' } },
			},
			{
				name: 'List',
				value: 'list',
				action: 'List batches',
				description: 'Your 50 most recent batches, newest first, without their items. Free.',
				routing: { request: { method: 'GET', url: '/api/v1/batch' } },
			},
		],
		default: 'create',
	},
];

export const batchFields: INodeProperties[] = [
	{
		displayName: 'Requests (JSON)',
		name: 'requests',
		type: 'json',
		default: '[\n  {"endpoint": "/api/v1/walmart/product", "body": {"product_id": "13544111159"}, "ref": "sku-1"}\n]',
		displayOptions: show(['create']),
		description:
			'Array of items, each {"endpoint", "body", "ref"}: endpoint is the path you would call, body the JSON you would send, ref your own ID returned with the result. Leave empty to use only a matrix. Build it from earlier nodes with an expression that maps every input item to one request.',
		routing: { request: { body: { requests: parseJson } } },
	},
	{
		displayName: 'Matrix (JSON)',
		name: 'matrix',
		type: 'json',
		default: '',
		placeholder:
			'{"endpoint": "/api/v1/walmart/product", "body": {"delivery_zip": "72712"}, "expand": {"product_id": ["13544111159"], "store_id": ["100", "5260"]}}',
		displayOptions: show(['create']),
		description:
			'Optional. One endpoint run for every combination of values: {"endpoint", "body", "expand": {field: [values]}}. 45 products x 30 stores = 1,350 items.',
		routing: { request: { body: { matrix: parseJson } } },
	},
	{
		displayName: 'Wait for Completion',
		name: 'waitForCompletion',
		type: 'boolean',
		default: false,
		displayOptions: show(['create']),
		description:
			'Whether to poll the batch until it finishes and return its status and first page of results. Off returns the batch ID at once; use Get Status to collect results. If the wait limit is reached, the latest status is returned with wait.timed_out set to true.',
	},
	{
		displayName: 'Max Wait (Seconds)',
		name: 'maxWaitSeconds',
		type: 'number',
		default: DEFAULT_WAIT_SECONDS,
		typeOptions: { minValue: 10, maxValue: MAX_WAIT_SECONDS },
		displayOptions: show(['create'], { waitForCompletion: [true] }),
		description: `How long to wait before returning the latest status, up to ${MAX_WAIT_SECONDS} seconds. Large batches keep running after the wait ends.`,
	},
	{
		displayName: 'Poll Interval (Seconds)',
		name: 'pollIntervalSeconds',
		type: 'number',
		default: DEFAULT_POLL_SECONDS,
		typeOptions: { minValue: 2, maxValue: 60 },
		displayOptions: show(['create'], { waitForCompletion: [true] }),
		description: 'Seconds between status checks while waiting. Status checks are free.',
	},
	{
		displayName: 'Additional Options',
		name: 'createOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['create']),
		options: [
			{
				displayName: 'Idempotency Key',
				name: 'idempotency_key',
				type: 'string',
				default: '',
				description:
					'Repeating a create with the same key within 24 hours returns the original batch instead of starting a new one. Up to 255 characters.',
				routing: { request: { headers: { 'Idempotency-Key': '={{ $value }}' } } },
			},
			{
				displayName: 'Max Concurrency',
				name: 'max_concurrency',
				type: 'number',
				default: 5,
				typeOptions: { minValue: 1, maxValue: 50 },
				description: "Run at most this many items at once. The API default is your plan's concurrency minus one.",
				routing: { request: { body: { max_concurrency: '={{ $value }}' } } },
			},
			{
				displayName: 'Webhook URL',
				name: 'webhook_url',
				type: 'string',
				default: '',
				placeholder: 'https://example.com/hooks/scavio',
				description:
					'HTTPS URL that receives a signed POST when the batch completes, fails or is cancelled. The signing secret is returned once, as webhook_secret, in this response.',
				routing: { request: { body: { webhook_url: '={{ $value }}' } } },
			},
		],
	},
	batchIdField('get'),
	{
		displayName: 'Additional Options',
		name: 'statusOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['get']),
		options: [
			{
				displayName: 'Cursor',
				name: 'cursor',
				type: 'string',
				default: '',
				description: 'The next_cursor from the previous response, to fetch the next page of items',
				routing: { request: { qs: { cursor: '={{ $value }}' } } },
			},
			{
				displayName: 'Include Response',
				name: 'include_response',
				type: 'boolean',
				default: true,
				description: "Whether to return each item's endpoint response. Turn off for a light progress view.",
				routing: { request: { qs: { include_response: '={{ $value ? "true" : "false" }}' } } },
			},
			{
				displayName: 'Items Per Page',
				name: 'page_size',
				type: 'number',
				default: 25,
				typeOptions: { minValue: 1, maxValue: 100 },
				description: 'Items per response, 1-100. The API default is 25. Responses are also cut at about 5 MB.',
				routing: { request: { qs: { limit: '={{ $value }}' } } },
			},
			{
				displayName: 'Status',
				name: 'status',
				type: 'options',
				default: 'succeeded',
				options: [
					{ name: 'Failed', value: 'failed' },
					{ name: 'Queued', value: 'queued' },
					{ name: 'Running', value: 'running' },
					{ name: 'Skipped', value: 'skipped' },
					{ name: 'Succeeded', value: 'succeeded' },
				],
				description: 'Only return items with this status',
				routing: { request: { qs: { status: '={{ $value }}' } } },
			},
		],
	},
	batchIdField('cancel'),
];
