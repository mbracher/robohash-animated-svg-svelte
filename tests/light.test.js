import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lightDesign, channels, processor } from '../dist/abstract/light.js';
import { holographicCore } from '../dist/abstract/holographic-core.js';
import { bioluminescence } from '../dist/abstract/bioluminescence.js';
import { signalScope } from '../dist/abstract/signal-scope.js';

const renderers = {
	'holographic-core': holographicCore,
	bioluminescence,
	'signal-scope': signalScope
};
const still = (markup) => markup.replace(/<animate(?:Transform)?\b[^>]*>/g, '');
for (const [kind, draw] of Object.entries(renderers)) {
	test(kind + ' has one million combinations of visible parts', () => {
		// Exercise the actual SVG generators for each independent layer at rest.
		const scenes = new Set(),
			routes = new Set(),
			cores = new Set(),
			palettes = new Set();
		for (let i = 0; i < 100; i++) {
			const a = Math.floor(i / 10),
				b = i % 10;
			const design = (digits) => lightDesign(kind, digits, 'sample');
			const scene = still(draw(design([a, b, 0, 0, 0, 0])));
			assert.doesNotMatch(scene, /NaN|undefined|Infinity/);
			scenes.add(scene);
			routes.add(still(channels(design([0, 0, b, 0, 0, 0])).tracks));
			cores.add(still(processor(design([0, 0, 0, b, 0, 0]))));
			const { body, hot } = design([0, 0, 0, 0, a, b]);
			palettes.add(body + ' ' + hot);
		}
		assert.deepEqual([scenes.size, routes.size, cores.size, palettes.size], [100, 10, 10, 100]);
		assert.equal(scenes.size * routes.size * cores.size * palettes.size, 1_000_000);
	});
}
