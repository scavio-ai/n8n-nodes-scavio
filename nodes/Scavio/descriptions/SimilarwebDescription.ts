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

const SITE =
	'Similarweb (similarweb.com), the website traffic and digital market intelligence platform. Scavio is not affiliated with Similarweb.';
const CREDITS =
	'Costs 2 credits. Failed calls and refused inputs are not charged; a not-found is charged.';
const ESTIMATES =
	"Every figure is Similarweb's own estimate for the snapshot month, as its free public page for the domain shows it, not a measured count of the site's traffic. Shares, rates and changes are fractions (0.25 = 25%).";
const TIME = 'Usually 2 to 8 seconds; allow up to 90 seconds.';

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
				description: `One website's traffic overview by domain or any link to the site, as Similarweb estimates it on its free public page. Returns the site, the domain requested and the domain answered, the snapshot month, the site's description, icon and category, the company profile Similarweb shows (name, year founded, employee and annual revenue ranges with the revenue currency as given, headquarters, industry, main domain), the global, country and category rank (each with the month before, its change, the rank history and the sites ranked next to it), the estimated visits in the snapshot month with their change on the month before, bounce rate, pages per visit, average visit duration (as shown and in seconds), the chart scale and the months the page charts (each with its change and its bar height as a fraction of the chart scale, not a visit count), the traffic channels in Similarweb's order with the place it gives each, the top countries by share of visits with the number of countries counted, audience age bands and gender split, similar sites with their category, category rank and affinity (1 is the closest), the organic and paid shares of search traffic with the keyword count and top keywords, social networks, audience interests, technologies in use, referring and outgoing sites with their categories, display advertising publishers and recent ads by size and active days, the sections with no data and notes. The free page shows the share of the leading traffic channel only; the other channels come back with no share. Revenue currency is as given: never assume one. Rows Similarweb hides on its free page (some referring, outgoing and publisher sites) are left out, with every total as the page gives it; ad images are not returned. A domain Similarweb shows no estimate for is a charged not-found: one answer covers a domain it does not know and a site with too little traffic for an estimate (its page shows no data under about 5,000 monthly visits). Not offered: the shares of channels other than the leading one, months before the ones the page charts, ad images, anything behind a Similarweb sign-in, more than one domain per call. ${ESTIMATES} ${TIME} ${SITE} ${CREDITS}`,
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
