import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderHeat } from '../dist/abstract/heat-field.js';
import { heatSurfaces } from '../dist/abstract/heat-surfaces.js';

test('Heat field has independent structures, heat distributions, poses and palettes', () => {
	const outlines = new Set(),
		poses = new Set(),
		palettes = new Set();
	for (let i = 0; i < 1000; i++) {
		const form = Math.floor(i / 100),
			build = Math.floor(i / 10) % 10,
			distribution = i % 10;
		const { markup } = renderHeat([form, build, distribution, 4, 0, 0], 'sample');
		assert.doesNotMatch(markup, /NaN|undefined|Infinity/);
		outlines.add(markup.match(/<clipPath.*? d="([^"]+)"/)[1]);
	}
	// Isolate the other layers using a fixed surface.
	for (let i = 0; i < 100; i++) {
		const { markup } = renderHeat([0, 3, 4, i % 10, Math.floor(i / 10), i % 10], 'sample');
		poses.add(markup.match(/transform="rotate\(([-\d.]+)\)"><g clip-path/)[1]);
		palettes.add(markup.match(/<feComponentTransfer>.*<\/feComponentTransfer>/)[0]);
	}
	assert.deepEqual([outlines.size, poses.size, palettes.size], [1000, 10, 100]);
	assert.equal(outlines.size * poses.size * palettes.size, 1_000_000);
});

test('each turning surface stays in the heat field with matching path segments', () => {
	for (const surface of heatSurfaces)
		for (let build = 0; build < 10; build++) {
			const paths = new Set(),
				structure = new Set();
			for (let i = 0; i < 32; i++) {
				const d = surface(build, (i * Math.PI) / 16);
				paths.add(d);
				structure.add(d.replace(/-?[\d.]+/g, '#'));
				for (const [, x, y] of d.matchAll(/([-.\d]+) ([-.\d]+)/g)) {
					// The painted square is 230 units wide. The whole surface can
					// rotate inside the 400-unit view box at scale 1.34.
					assert.ok(Math.max(Math.abs(x), Math.abs(y)) < 115);
					assert.ok(Math.hypot(x, y) * 1.34 < 200);
				}
			}
			assert.equal(structure.size, 1);
			assert.ok(paths.size > 1);
		}
});
