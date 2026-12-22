import type { INodeProperties } from 'n8n-workflow';

// LowEndTalk, 3 operations. Texts mirror the API's own request schemas.

// A live read can take up to 90 seconds. body: {} so operations with only optional inputs still post JSON.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 100000, body: {} },
});

export const lowendtalkOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['lowendtalk'],
			},
		},
		options: [
			{
				name: 'Get Category Posts',
				value: 'categoryPosts',
				action: 'Get lowendtalk category posts',
				description:
					'Recent discussions in one LowEndTalk category, 20 a page and up to 100 in total, with the first 300 or so characters of the opening post. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/lowendtalk/category/posts'),
			},
			{
				name: 'Get Latest',
				value: 'latest',
				action: 'Get lowendtalk latest',
				description:
					"Recent discussions across LowEndTalk in the site's order, 20 a page and up to 100 in total, with title, category, author, date and the first 300 or so characters of the opening post. 1 credit; nothing found and failed calls are free.",
				routing: request('/api/v1/lowendtalk/latest'),
			},
			{
				name: 'Get Post Comments',
				value: 'postComments',
				action: 'Get lowendtalk post comments',
				description:
					'Replies in a LowEndTalk discussion, oldest first, up to 30 a page, with the full text. The opening post is not among them. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/lowendtalk/post/comments'),
			},
		],
		default: 'categoryPosts',
	},
];

export const lowendtalkFields: INodeProperties[] = [
	{
		displayName: 'Category',
		name: 'category',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['lowendtalk'],
				operation: ['categoryPosts'],
			},
		},
		placeholder: 'offers',
		description:
			'Category slug as in lowendtalk.com/categories/offers, e.g. offers, general, help, providers, requests',
		routing: {
			request: {
				body: {
					category: '={{ String($value).trim() || undefined }}',
				},
			},
		},
	},
	{
		displayName: 'URL',
		name: 'url',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['lowendtalk'],
				operation: ['postComments'],
			},
		},
		placeholder: 'https://lowendtalk.com/discussion/223558',
		description: 'Discussion link, or its number',
		routing: {
			request: {
				body: {
					url: '={{ String($value).trim() || undefined }}',
				},
			},
		},
	},
	{
		displayName: 'Additional Options',
		name: 'additionalOptions',
		type: 'collection',
		default: {},
		displayOptions: {
			show: {
				resource: ['lowendtalk'],
				operation: ['categoryPosts', 'latest', 'postComments'],
			},
		},
		placeholder: 'Add Option',
		options: [
			{
				displayName: 'Cursor',
				name: 'cursor',
				type: 'string',
				default: '',
				description:
					'The next_cursor from the previous response, sent with the same parameters within 24 hours',
				routing: {
					request: {
						body: {
							cursor: '={{ ["", "0"].includes(String($value).trim()) ? undefined : $value }}',
						},
					},
				},
			},
		],
	},
];
