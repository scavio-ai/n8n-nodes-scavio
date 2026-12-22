import type { INodeProperties } from 'n8n-workflow';

// Douban, 8 operations. Texts mirror the API's own request schemas.

// A live read can take up to 90 seconds. body: {} so operations with only optional inputs still post JSON.
const request = (url: string) => ({
	request: { method: 'POST' as const, url, timeout: 100000, body: {} },
});

export const doubanOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['douban'],
			},
		},
		options: [
			{
				name: 'Get Chart',
				value: 'chart',
				action: 'Get douban chart',
				description:
					'An official Douban chart or list in order, 20 a page: the Top 250 movies, movies in theaters, popular movies and series, bestselling and new books, popular albums. 6 credits; nothing found and failed calls are free.',
				routing: request('/api/v1/douban/chart'),
			},
			{
				name: 'Get Group',
				value: 'group',
				action: 'Get douban group',
				description:
					'A Douban group: name, description, tags, member and post counts, and when it was created. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/douban/group'),
			},
			{
				name: 'Get Group Topic',
				value: 'groupTopic',
				action: 'Get douban group topic',
				description:
					'A topic in a Douban group with its full text, group, author and up to 100 replies. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/douban/group/topic'),
			},
			{
				name: 'Get Person',
				value: 'person',
				action: 'Get douban person',
				description:
					'An actor, director or other film person on Douban: names, photo, short bio, gender, birth date and place, and follower count, as Douban writes them. 3 credits; nothing found and failed calls are free.',
				routing: request('/api/v1/douban/person'),
			},
			{
				name: 'Get Profile',
				value: 'profile',
				action: 'Get douban profile',
				description:
					"A Douban user's public profile: name, bio, location, follower and following counts, how many books, movies and albums they have marked, post and review counts, and when they joined. 4 credits; nothing found and failed calls are free.",
				routing: request('/api/v1/douban/profile'),
			},
			{
				name: 'Get Subject',
				value: 'subject',
				action: 'Get douban subject',
				description:
					'One Douban entry in full: titles, rating out of 10 and rating count, synopsis, genres, countries, release dates, comment and review counts and honors. Movies and series add directors, cast and running time, books add authors, translators, publisher, pages, price and table of contents, albums add artists and tracks. Fields that do not apply are null or empty. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/douban/subject'),
			},
			{
				name: 'Get Subject Comments',
				value: 'subjectComments',
				action: 'Get douban subject comments',
				description:
					"Short comments on a movie, series, book or album, most popular first, 20 a page, with the commenter's rating of 1 to 5 stars, like count and location. 3 credits; nothing found and failed calls are free.",
				routing: request('/api/v1/douban/subject/comments'),
			},
			{
				name: 'Search',
				value: 'search',
				action: 'Search douban',
				description:
					'Movies, series, books and albums on Douban that match a title or keyword, up to 20 a page, with rating out of 10, rating count, year and makers. English titles work. 1 credit; nothing found and failed calls are free.',
				routing: request('/api/v1/douban/search'),
			},
		],
		default: 'search',
	},
];

export const doubanFields: INodeProperties[] = [
	{
		displayName: 'Chart',
		name: 'chart',
		type: 'options',
		required: true,
		default: 'movie_top250',
		displayOptions: {
			show: {
				resource: ['douban'],
				operation: ['chart'],
			},
		},
		options: [
			{
				name: 'Book Bestseller',
				value: 'book_bestseller',
			},
			{
				name: 'Book Nonfiction',
				value: 'book_nonfiction',
			},
			{
				name: 'Movie Hot Gaia',
				value: 'movie_hot_gaia',
			},
			{
				name: 'Movie Showing',
				value: 'movie_showing',
			},
			{
				name: 'Movie Top250',
				value: 'movie_top250',
			},
			{
				name: 'Music Single',
				value: 'music_single',
			},
			{
				name: 'Tv Hot',
				value: 'tv_hot',
			},
		],
		description:
			'Movie_top250 (Top 250 movies), movie_showing (in theaters), movie_hot_gaia (popular movies), tv_hot (popular series), book_bestseller (bestselling books), book_nonfiction (new nonfiction), music_single (popular music)',
		routing: {
			request: {
				body: {
					chart: '={{ $value }}',
				},
			},
		},
	},
	{
		displayName: 'Group ID',
		name: 'group_id',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['douban'],
				operation: ['group'],
			},
		},
		placeholder: '39338',
		description: 'Group number, or its link',
		routing: {
			request: {
				body: {
					group_id: '={{ String($value).trim() || undefined }}',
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
				resource: ['douban'],
				operation: ['groupTopic'],
			},
		},
		placeholder: 'https://www.douban.com/group/topic/509125930/',
		description: 'Topic link, or its number',
		routing: {
			request: {
				body: {
					url: '={{ String($value).trim() || undefined }}',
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
				resource: ['douban'],
				operation: ['person'],
			},
		},
		placeholder: 'https://movie.douban.com/celebrity/1054521/',
		description: 'Celebrity link, or its number. Personage links do not work.',
		routing: {
			request: {
				body: {
					url: '={{ String($value).trim() || undefined }}',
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
				resource: ['douban'],
				operation: ['profile'],
			},
		},
		placeholder: 'ahbei',
		description: 'Username or user number, or a profile link',
		routing: {
			request: {
				body: {
					username: '={{ String($value).trim() || undefined }}',
				},
			},
		},
	},
	{
		displayName: 'Keyword',
		name: 'keyword',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['douban'],
				operation: ['search'],
			},
		},
		placeholder: 'Harry Potter',
		routing: {
			request: {
				body: {
					keyword: '={{ String($value).trim() || undefined }}',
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
				resource: ['douban'],
				operation: ['subject', 'subjectComments'],
			},
		},
		placeholder: 'https://movie.douban.com/subject/1292052/',
		description: 'Link of a movie, series, book or album, or its number',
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
				resource: ['douban'],
				operation: ['chart'],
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
	{
		displayName: 'Additional Options',
		name: 'additionalOptions',
		type: 'collection',
		default: {},
		displayOptions: {
			show: {
				resource: ['douban'],
				operation: ['search'],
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
			{
				displayName: 'Type',
				name: 'type',
				type: 'options',
				default: 'all',
				options: [
					{
						name: 'All',
						value: 'all',
					},
					{
						name: 'Book',
						value: 'book',
					},
					{
						name: 'Movie',
						value: 'movie',
					},
					{
						name: 'Music',
						value: 'music',
					},
				],
				description: 'What to search. movie includes series. all when left out.',
				routing: {
					request: {
						body: {
							type: '={{ $value }}',
						},
					},
				},
			},
		],
	},
	{
		displayName: 'Additional Options',
		name: 'additionalOptions',
		type: 'collection',
		default: {},
		displayOptions: {
			show: {
				resource: ['douban'],
				operation: ['subject'],
			},
		},
		placeholder: 'Add Option',
		options: [
			{
				displayName: 'Type',
				name: 'type',
				type: 'options',
				default: 'movie',
				options: [
					{
						name: 'Book',
						value: 'book',
					},
					{
						name: 'Movie',
						value: 'movie',
					},
					{
						name: 'Music',
						value: 'music',
					},
					{
						name: 'Tv',
						value: 'tv',
					},
				],
				description:
					'Only needed when URL is a bare number: what the number is. movie when left out.',
				routing: {
					request: {
						body: {
							type: '={{ $value }}',
						},
					},
				},
			},
		],
	},
	{
		displayName: 'Additional Options',
		name: 'additionalOptions',
		type: 'collection',
		default: {},
		displayOptions: {
			show: {
				resource: ['douban'],
				operation: ['subjectComments'],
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
			{
				displayName: 'Type',
				name: 'type',
				type: 'options',
				default: 'movie',
				options: [
					{
						name: 'Book',
						value: 'book',
					},
					{
						name: 'Movie',
						value: 'movie',
					},
					{
						name: 'Music',
						value: 'music',
					},
					{
						name: 'Tv',
						value: 'tv',
					},
				],
				description:
					'Only needed when URL is a bare number: what the number is. movie when left out.',
				routing: {
					request: {
						body: {
							type: '={{ $value }}',
						},
					},
				},
			},
		],
	},
];
