import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lightDesign, channels, processor } from '../dist/abstract/light.js';
import { holographicCore } from '../dist/abstract/holographic-core.js';
import { bioluminescence } from '../dist/abstract/bioluminescence.js';
import { signalScope } from '../dist/abstract/signal-scope.js';
import { lightLattice } from '../dist/abstract/light-lattice.js';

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

test('each lattice form varies at rest along all five remaining design axes', () => {
	const scenes = new Set();
	for (let form = 0; form < 10; form++) {
		for (let axis = 1; axis < 6; axis++) {
			const variants = new Set();
			for (let digit = 0; digit < 10; digit++) {
				const digits = [form, 0, 0, 0, 0, 0];
				digits[axis] = digit;
				const art = lightLattice(lightDesign('light-lattice', digits, 'sample'));
				assert.doesNotMatch(art, /NaN|undefined|Infinity/);
				const rest = still(art);
				variants.add(rest);
				if (axis === 1) scenes.add(rest);
			}
			assert.equal(variants.size, 10, 'form ' + form + ', axis ' + axis);
		}
	}
	assert.equal(scenes.size, 100);
});

test('each lattice form has five different path layouts in both poses', () => {
	for (let form = 0; form < 10; form++) {
		for (const offset of [0, 5]) {
			const layouts = new Set();
			for (let i = 0; i < 5; i++) {
				const digits = [form, 4, offset + i, 3, 0, 0];
				const art = lightLattice(lightDesign('light-lattice', digits, 'sample'));
				// Ignore colors, timing and the overall rotation.
				layouts.add(Array.from(still(art).matchAll(/ d="([^"]+)"/g), (m) => m[1]).join('|'));
				for (const [, values] of art.matchAll(/attributeName="d" values="([^"]+)"/g)) {
					const poses = values.split(';');
					assert.equal(poses[0], poses.at(-1));
				}
			}
			assert.equal(layouts.size, 5, 'form ' + form + ', offset ' + offset);
		}
	}
});

test('each sail light follows the tip of its blade throughout the turn', () => {
	for (let layout = 0; layout < 10; layout++) {
		const design = lightDesign('light-lattice', [7, 4, layout, 3, 0, 0], 'fan');
		const art = lightLattice(design);
		const blades = Array.from(art.matchAll(/attributeName="d" values="([^"]+)"/g));
		const lights = Array.from(art.matchAll(/type="translate" values="([^"]+)"/g));
		assert.equal(blades.length, 11);
		assert.equal(lights.length, blades.length);
		for (const [i, blade] of blades.entries()) {
			const tips = blade[1].split(';').map((d) => d.split(' ').slice(4, 6).join(' '));
			assert.deepEqual(lights[i][1].split(';'), tips);
		}
	}
});

test('Facet relay feeds a rotating shell with separate curved signals', () => {
	for (let n = 0; n < 10; n++) {
		const design = lightDesign('light-lattice', [2, n, 9 - n, n, n, 9 - n], 'relay');
		const art = lightLattice(design);
		const routes = Array.from(
			art.matchAll(/<path d="([^"]+)" pathLength="100" fill="none" stroke="([^"]+)"/g)
		);
		assert.ok(routes.length >= 4);
		assert.deepEqual(new Set(routes.map((m) => m[2])), new Set([design.body, design.hot]));
		for (const [, route] of routes) assert.match(route, /C/);
		assert.doesNotMatch(art, /stroke="white"/);
		const facets = Array.from(art.matchAll(/attributeName="d" values="([^"]+)"/g));
		assert.ok(facets.length >= 18);
		for (const [, values] of facets) {
			const poses = values.split(';');
			assert.equal(poses[0], poses.at(-1));
			assert.ok(new Set(poses).size >= 24);
		}
	}
});

test('Light lattice spreads its primary hues and keeps the accent distinct in all 100 palettes', () => {
	const hues = new Set();
	const backgrounds = new Set();
	const pairs = new Set();
	for (let primary = 0; primary < 10; primary++) {
		for (let accent = 0; accent < 10; accent++) {
			const d = lightDesign('light-lattice', [0, 0, 0, 0, primary, accent], 'sample');
			hues.add(d.hue);
			backgrounds.add(d.background);
			pairs.add(d.body + ' ' + d.hot);
			const gap = Math.abs(d.hue - d.accentHue);
			assert.ok(Math.min(gap, 360 - gap) >= 60, d.body + ' and ' + d.hot);
		}
	}
	assert.equal(pairs.size, 100);
	assert.equal(backgrounds.size, 10);
	assert.equal(hues.size, 10);
	// A set of ten different blues would pass a simple uniqueness check.
	const sorted = [...hues].sort((a, b) => a - b);
	sorted.push(sorted[0] + 360);
	for (let i = 1; i < sorted.length; i++) assert.ok(sorted[i] - sorted[i - 1] <= 75);
});
