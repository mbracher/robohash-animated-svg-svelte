import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { URL } from 'node:url';
import { createSvgSet, loadSvgSet } from 'robohash-animated-svg-svelte/svg-set';
import { selectSvgLayers } from 'robohash-animated-svg-svelte/vanilla';

const { Response, AbortController } = globalThis;

const config = {
	version: 1,
	files: ['b.svg', 'a.svg'],
	defaultValue: 'default',
	layers: [
		{ name: 'Rear', folder: 'rear', hashByte: 4 },
		{
			name: 'Hull',
			folder: 'hull',
			hashByte: 63,
			bindings: [
				{ from: 'data-ink', attribute: 'fill', match: '#000' },
				{ from: 'data-ink', attribute: 'stroke', match: '#aaa' },
				{
					from: 'data-y',
					attribute: 'transform',
					match: 'translate(0 0)',
					value: 'translate(0 {value})'
				}
			]
		},
		{ name: 'Front', folder: 'front', hashByte: 4 },
		{ name: 'Static', files: ['star.svg'] }
	]
};
const files = {
	'rear/a.svg': '<svg><g fill="#000" transform="translate(0 0)"/></svg>',
	'rear/b.svg': '<svg><rect fill="#000" transform="translate(0 0)"/></svg>',
	'hull/b.svg': '<svg data-ink="#ff1100" data-y="-2.5"><rect fill="#000"/></svg>',
	'hull/a.svg': '<svg data-ink="#123" data-y="4"><circle fill="#000"/></svg>',
	'front/b.svg': '<svg><path stroke="#aaa" transform="translate(0 0)"/></svg>',
	'front/a.svg': '<svg><path stroke="#aaa" transform="translate(0 0)"/></svg>',
	'star.svg': '<svg><path stroke="#000"/></svg>'
};

test('manifest order, linked layers, forward and backward attribute bindings', () => {
	const set = createSvgSet(files, config);
	const combinations = new Set();
	for (let n = 0; n < 32; n++) {
		const value = '☀-' + n;
		const digest = createHash('sha512').update(value).digest();
		const a = digest[4] % 2,
			b = digest[63] % 2;
		combinations.add([a, b].join());
		const layers = selectSvgLayers(set, value, 9);
		assert.deepEqual(
			layers.map((x) => x.index),
			[a, b, a, 0]
		);
		assert.deepEqual(
			layers.map((x) => x.name),
			['Rear', 'Hull', 'Front', 'Static']
		);
		assert.equal(layers[0].path, 'rear/' + config.files[a]);
		assert.equal(layers[2].path, 'front/' + config.files[a]);
		const ink = b ? '#123' : '#ff1100';
		for (const { svg } of layers.slice(0, 3)) {
			assert.ok(svg.includes(ink));
			assert.doesNotMatch(svg, /data-ink|data-y|undefined/);
		}
		for (const { svg } of [layers[0], layers[2]])
			assert.ok(svg.includes(b ? 'translate(0 4)' : 'translate(0 -2.5)'));
		assert.match(layers[3].svg, /stroke="#000"/);
	}
	assert.equal(combinations.size, 4);
	assert.deepEqual(selectSvgLayers(set), selectSvgLayers(set, 'default'));
	const preset = createSvgSet(files, { ...config, defaultValue: undefined });
	assert.deepEqual(
		selectSvgLayers(preset, '', 3).map((x) => x.index),
		[1, 1, 1, 0]
	);
});

test('unlinked manifests use the usual chunk selection including layers after the first digest', () => {
	const layers = Array.from({ length: 15 }, (_, i) => ({ name: 'layer' + i, folder: 'rear' }));
	const kind = createSvgSet(files, { ...config, layers });
	const regular = createSvgSet(layers.map(() => config.files.map((f) => files['rear/' + f])));
	const picks = (set) => selectSvgLayers(set, 'Hello').map((x) => x.index);
	assert.deepEqual(picks(kind), picks(regular));
});

test('bad configuration, missing art, or unsafe attribute values fail during loading', () => {
	const layer = config.layers[0];
	const fail = (patch, pattern) =>
		assert.throws(() => createSvgSet(files, { ...config, ...patch }), pattern);
	fail({ version: 2 }, /version/);
	fail({ layers: [] }, /layer/);
	fail({ files: [] }, /filenames/);
	fail({ layers: [{ ...layer, hashByte: 64 }] }, /hashByte/);
	fail({ layers: [layer, { ...layer, files: ['a.svg'] }] }, /equal file counts/);
	for (const path of [
		'https://elsewhere.test/a.svg',
		'../a.svg',
		'/root.svg',
		'%2e%2e/a.svg',
		'a.svg?b.svg'
	])
		fail({ layers: [{ name: 'External', files: [path] }] }, /relative SVG path/);
	fail({ files: ['absent.svg'] }, /absent.svg/);
	const bad = { from: 'data-ink', attribute: 'href', match: '#aaa' };
	fail({ layers: [{ ...layer, bindings: [bad] }] }, /fill or stroke/);
	fail(
		{
			layers: [{ ...layer, bindings: [{ ...bad, attribute: 'transform', value: 'url({value})' }] }]
		},
		/numeric transform/
	);
	for (const svg of [
		'<svg/>',
		'<svg data-ink="url(#x)" data-y="3"/>',
		'<svg data-ink="#fff" data-y="4 &quot;"/>'
	])
		assert.throws(
			() => createSvgSet({ ...files, 'hull/b.svg': svg }, config),
			/hull\/b.svg: invalid/
		);
});

const url = new URL('https://example.test/sets/rocket/set.json');

test('one relative request per distinct file, independent of subsequent seeds', async (t) => {
	const seen = [];
	const events = [];
	const manifest = { ...config, layers: [...config.layers, config.layers[0]] };
	t.mock.method(globalThis, 'fetch', async (target, options) => {
		assert.equal(options.credentials, 'same-origin');
		seen.push(target.href);
		if (target.href === url.href) return Response.json(manifest);
		const path = target.href.slice(new URL('.', url).href.length);
		assert.ok(files[path]);
		return new Response(files[path]);
	});
	const kind = await loadSvgSet(url, {
		onProgress: (loaded, total) => events.push([loaded, total])
	});
	for (const seed of ['rocket', '🚀', '<hello>']) {
		assert.deepEqual(
			selectSvgLayers(kind, seed),
			selectSvgLayers(createSvgSet(files, manifest), seed)
		);
	}
	assert.equal(seen.length, Object.keys(files).length + 1);
	assert.equal(new Set(seen).size, seen.length);
	assert.deepEqual(
		events,
		Array.from({ length: 8 }, (_, i) => [i, 7])
	);
});

test('cancellation and failed static requests never return a partial set', async (t) => {
	const fetch = t.mock.method(globalThis, 'fetch', async (target) =>
		target.href === url.href ? Response.json(config) : new Response(null, { status: 404 })
	);
	const controller = new AbortController();
	controller.abort();
	await assert.rejects(loadSvgSet(url, { signal: controller.signal }), { name: 'AbortError' });
	assert.equal(fetch.mock.callCount(), 0);
	await assert.rejects(loadSvgSet(url), /rear\/b.svg: HTTP 404/);
	const pending = new AbortController();
	fetch.mock.mockImplementation(async (target, { signal }) => {
		if (target.href === url.href) return Response.json(config);
		pending.abort();
		signal.throwIfAborted();
	});
	await assert.rejects(loadSvgSet(url, { signal: pending.signal }), { name: 'AbortError' });
});
