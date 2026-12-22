import type { INodeProperties } from 'n8n-workflow';

// Discord, 3 operations. Texts mirror the API's own request schemas.

// A live read can take up to 90 seconds. body: {} so operations with only optional inputs still post JSON.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 100000, body: {} },
});

export const discordOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['discord'],
			},
		},
		options: [
			{
				name: 'Get Server',
				value: 'server',
				action: 'Get discord server',
				description:
					'One public server by invite code or invite link: member and online counts, description, boosts, feature flags, images and the channel the invite opens. A server ID works only when the server has its public widget on. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/discord/server'),
			},
			{
				name: 'Get Server Widget',
				value: 'serverWidget',
				action: 'Get discord server widget',
				description:
					'The public widget of a server by its ID: how many members are online, the public voice channels and an instant invite link. Works only for servers that have turned the widget on. 3 credits; nothing found and failed calls are free.',
				routing: request('/api/v1/discord/server/widget'),
			},
			{
				name: 'Get Servers',
				value: 'servers',
				action: 'Get discord servers',
				description:
					"Servers in Discord's public directory, 20 a page, with member and online counts. Filter by one category. 1 credit; nothing found and failed calls are free.",
				routing: request('/api/v1/discord/servers'),
			},
		],
		default: 'server',
	},
];

export const discordFields: INodeProperties[] = [
	{
		displayName: 'Invite',
		name: 'invite',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['discord'],
				operation: ['server'],
			},
		},
		placeholder: 'midjourney',
		description: 'Invite code, invite link (https://discord.gg/midjourney), or server ID',
		routing: {
			request: {
				body: {
					invite: '={{ String($value).trim() || undefined }}',
				},
			},
		},
	},
	{
		displayName: 'Server ID',
		name: 'server_id',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['discord'],
				operation: ['serverWidget'],
			},
		},
		placeholder: '267624335836053506',
		description:
			'Discord server ID, 17 to 20 digits. The server must have its public widget turned on.',
		routing: {
			request: {
				body: {
					server_id: '={{ String($value).trim() || undefined }}',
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
				resource: ['discord'],
				operation: ['servers'],
			},
		},
		placeholder: 'Add Option',
		options: [
			{
				displayName: 'Category',
				name: 'category',
				type: 'options',
				default: 'gaming',
				options: [
					{
						name: 'Education',
						value: 'education',
					},
					{
						name: 'Entertainment',
						value: 'entertainment',
					},
					{
						name: 'Gaming',
						value: 'gaming',
					},
					{
						name: 'Music',
						value: 'music',
					},
					{
						name: 'Science And Tech',
						value: 'science-and-tech',
					},
				],
				description: 'Directory category. Leave out for all of them.',
				routing: {
					request: {
						body: {
							category: '={{ $value }}',
						},
					},
				},
			},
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
