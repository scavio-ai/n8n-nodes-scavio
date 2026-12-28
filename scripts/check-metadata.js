// n8n refuses a node whose description data is over 1 MB. It counts the node header plus the
// Resource and Operation lists, the part its Cloud catalog stores; the fields are not in it.
// Details that do not fit here belong in docs/operations.
const MAX_OPERATION_DESCRIPTION = 100;
const MAX_CATALOG_BYTES = 900_000; // fails before n8n's 1,000,000

const bytes = (value) => Buffer.byteLength(JSON.stringify(value));

function checkMetadata(description) {
	const lists = description.properties.filter((p) => ['resource', 'operation'].includes(p.name));
	const operations = lists
		.filter((p) => p.name === 'operation')
		.flatMap((p) =>
			p.options.map((o) => ({
				id: `${p.displayOptions.show.resource.join(',')}.${o.value}`,
				length: (o.description ?? '').length,
			})),
		);
	const lengths = operations.map((o) => o.length);
	const stats = {
		operations: operations.length,
		max: Math.max(...lengths),
		average: lengths.reduce((a, b) => a + b, 0) / lengths.length,
		catalogBytes: bytes({ ...description, properties: lists }),
		fullBytes: bytes(description),
	};
	const errors = operations
		.filter((o) => o.length === 0 || o.length > MAX_OPERATION_DESCRIPTION)
		.map((o) =>
			o.length === 0
				? `${o.id}: no description`
				: `${o.id}: description is ${o.length} characters, the limit is ${MAX_OPERATION_DESCRIPTION}`,
		);
	if (stats.catalogBytes > MAX_CATALOG_BYTES) {
		errors.push(
			`Resource and Operation lists are ${stats.catalogBytes} bytes, the limit is ${MAX_CATALOG_BYTES}`,
		);
	}
	return { stats, errors };
}

module.exports = { checkMetadata, MAX_CATALOG_BYTES, MAX_OPERATION_DESCRIPTION };

if (require.main === module) {
	const { Scavio } = require('../dist/nodes/Scavio/Scavio.node.js');
	const { stats, errors } = checkMetadata(new Scavio().description);
	console.log(
		`${stats.operations} operations, descriptions max ${stats.max}, average ${stats.average.toFixed(1)} characters; ` +
			`catalog metadata ${stats.catalogBytes} bytes (limit ${MAX_CATALOG_BYTES}), with all fields ${stats.fullBytes}`,
	);
	if (errors.length) {
		console.error(errors.join('\n'));
		process.exit(1);
	}
}
