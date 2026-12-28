import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[]) => ({
	show: { resource: ['similarweb'], operation },
});

// Similarweb (similarweb.com), the website traffic and digital market intelligence platform: one website's traffic
// overview as Similarweb estimates it on its free public page for the domain. 1 operation, Get Website Traffic, 2
// credits; credits_used is the truth. Global: any public domain, no country or language param. One backend time
// constant, TIME "Usually 2 to 8 s; allow 90 s.", so the request timeout is 90 s. Domain takes a bare domain, a
// subdomain or any link to the site; the backend looks it up as the hostname without the scheme, www., port, path or
// query and refuses anything that is not a public hostname (400, not charged). A domain Similarweb shows no estimate
// for (unknown to it, or with too little traffic) is a charged 404.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 90000, body: {} },
});

const TEXT = '={{ String($value).trim() || undefined }}';

export const similarwebOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['similarweb'] } },
		options: [
			{
				name: 'Get Website Traffic',
				value: 'website',
				action: 'Get similarweb website traffic',
				description: "One website's traffic overview by domain or link",
				routing: request('/api/v1/similarweb/website'),
			},
		],
		default: 'website',
	},
];

export const similarwebFields: INodeProperties[] = [
	{
		displayName: 'Domain',
		name: 'similarwebDomain',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'walmart.com',
		displayOptions: show(['website']),
		description:
			'The site to look up: a domain (e.g. walmart.com or careers.walmart.com) or any link to it (e.g. https://www.rei.com/c/camping-and-hiking). It is looked up as the hostname, without the scheme, www., port, path or query; a subdomain is kept, since Similarweb gives some subdomains their own estimate. An IP address, localhost or anything that is not a public hostname is refused.',
		routing: { request: { body: { domain: TEXT } } },
	},
];
