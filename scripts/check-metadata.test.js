const test = require('node:test');
const assert = require('node:assert');
const { checkMetadata, MAX_CATALOG_BYTES } = require('./check-metadata');

const node = (text, extra = {}) => ({
	name: 'scavio',
	properties: [
		{ name: 'resource', options: [{ name: 'Shop', value: 'shop' }] },
		{
			name: 'operation',
			displayOptions: { show: { resource: ['shop'] } },
			options: [{ name: 'Search', value: 'search', description: text, ...extra }],
		},
		{ name: 'query', description: 'x'.repeat(5000) },
	],
});

test('accepts 100 characters and leaves fields out of the catalog size', () => {
	const { stats, errors } = checkMetadata(node('x'.repeat(100)));
	assert.deepEqual(errors, []);
	assert.ok(stats.catalogBytes < 1000);
});

test('rejects 101 characters', () => {
	assert.match(checkMetadata(node('x'.repeat(101))).errors[0], /shop\.search: description is 101/);
});

test('rejects a missing description', () => {
	assert.match(checkMetadata(node(undefined)).errors[0], /shop\.search: no description/);
});

test('rejects catalog metadata over the limit', () => {
	const { errors } = checkMetadata(node('ok', { routing: 'x'.repeat(MAX_CATALOG_BYTES) }));
	assert.match(errors[0], /Resource and Operation lists are \d+ bytes/);
});
