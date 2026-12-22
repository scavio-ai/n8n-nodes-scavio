import type { INodeProperties } from 'n8n-workflow';

// VK, 2 operations. Texts mirror the API's own request schemas.

// A live read can take up to 90 seconds. body: {} so operations with only optional inputs still post JSON.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 100000, body: {} },
});

export const vkOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['vk'],
			},
		},
		options: [
			{
				name: 'Get Community',
				value: 'community',
				action: 'Get vk community',
				description:
					'A public VK community: name, description, subscriber count, avatar and cover image. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/vk/community'),
			},
			{
				name: 'Get User Posts',
				value: 'userPosts',
				action: 'Get vk user posts',
				description:
					'Posts on the public wall of a VK community or user, up to 20 a page, with like, comment, repost and view counts. A pinned post comes first, then the newest. 4 credits; nothing found and failed calls are free.',
				routing: request('/api/v1/vk/user/posts'),
			},
		],
		default: 'community',
	},
];

export const vkFields: INodeProperties[] = [
	{
		displayName: 'Community ID',
		name: 'community_id',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['vk'],
				operation: ['community'],
			},
		},
		placeholder: '22822305',
		description: 'Community number, with or without club or public in front, or such a vk.com link',
		routing: {
			request: {
				body: {
					community_id: '={{ String($value).trim() || undefined }}',
				},
			},
		},
	},
	{
		displayName: 'Username',
		name: 'username',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['vk'],
				operation: ['userPosts'],
			},
		},
		placeholder: 'vk',
		description: 'Short name of a community or user (fastest), club number, or vk.com link',
		routing: {
			request: {
				body: {
					username: '={{ String($value).trim() || undefined }}',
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
				resource: ['vk'],
				operation: ['userPosts'],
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
					'Next_cursor from the previous response, sent with the same parameters within 24 hours',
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
