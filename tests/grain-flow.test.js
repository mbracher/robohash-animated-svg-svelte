import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { grainFlow, sandArtwork } from '../dist/abstract/grain-flow.js';
import { designDigits } from '../dist/abstract/design.js';

const still = (markup) =>
	markup.replace(/<animate(?:Transform|Motion)?\b[^>]*>/g, '').replace(/<defs>.*?<\/defs>/s, '');
const digest = (markup) => createHash('sha256').update(still(markup)).digest('hex');

test('Grain Flow seeds override presets and reproduce the same artwork', () => {
	const seen = new Set(),
		variants = new Set();
	for (let i = 0; i < 100; i++) {
		const seed = 'Sirocco ' + i;
		const d = grainFlow(seed, 0, 'sample');
		assert.deepEqual(d, grainFlow(seed, 9, 'sample'));
		assert.equal(d.form, designDigits(seed, 0)[0]);
		assert.doesNotMatch(d.markup, /NaN|undefined|Infinity/);
		assert.match(d.markup, /<animateMotion |<animate attributeName="d"/);
		seen.add(d.form);
		variants.add(digest(d.markup));
	}
	assert.equal(seen.size, 10);
	assert.equal(variants.size, 100);
});

test('Grain Flow combines theme colors in one style attribute per SVG element', () => {
	for (let index = 0; index < 10; index++) {
		const { markup } = grainFlow('', index, 'sample');
		assert.doesNotMatch(markup, / style="[^>]* style="/, `preset ${index}`);
	}
	const { markup } = grainFlow('', 5, 'sample');
	assert.match(markup, /style="fill:light-dark\([^)]+\);stroke:light-dark\([^)]+\)"/);
});

test('each Grain Flow form varies at rest along all six remaining axes', () => {
	const scenes = new Set();
	for (let form = 0; form < 10; form++) {
		assert.equal(grainFlow('', form, 'sample').form, form);
		for (let axis = 1; axis < 7; axis++) {
			const variants = new Set();
			for (let i = 0; i < 10; i++) {
				const digits = [form, 0, 0, 0, 0, 0, 0];
				digits[axis] = i;
				const key = digest(sandArtwork(digits, 'sample').markup);
				variants.add(key);
				scenes.add(key);
			}
			assert.equal(variants.size, 10);
		}
	}
	// The all-zero settings are shared across the six sweeps for each form.
	assert.equal(scenes.size, 550);
});

test('Grain Flow uses 100 distinct pigment and accent pairs', () => {
	const grains = new Set(),
		colors = new Set();
	for (let primary = 0; primary < 10; primary++) {
		for (let accent = 0; accent < 10; accent++) {
			const { color, markup } = sandArtwork([2, 0, 0, 0, primary, accent, 0], 'sample');
			const highlight = markup.match(/sample_halo"><stop stop-color="(#[0-9a-f]{6})"/)[1];
			assert.ok(still(markup).includes(`stroke="${color}"`));
			assert.ok(still(markup).includes(`stroke="${highlight}"`));
			grains.add(color);
			colors.add(color + highlight);
		}
	}
	assert.deepEqual([grains.size, colors.size], [10, 100]);
});

test('each form has five distinct constructions before color and reflection', () => {
	for (let form = 0; form < 10; form++) {
		const shapes = new Set();
		for (let layout = 0; layout < 5; layout++) {
			const { markup } = sandArtwork([form, 2, 3, 5, 0, 0, layout], 'sample');
			// Compare contours without the seed-dependent grain scatter.
			const outlines = still(markup).replace(/<path d="[^"]*h\.1[^"]*"[^>]*><\/path>/g, '');
			const geometry = Array.from(outlines.matchAll(/ (?:d|transform|r)="([^"]*)"/g), (m) => m[1]);
			shapes.add(geometry.join(' '));
		}
		assert.equal(shapes.size, 5);
	}
});

test('gallery numbers 0 through 99 use varied designs and batch the animated grains', () => {
	const shapes = new Set(),
		pairs = new Set(),
		scenes = new Set();
	let animations = 0;
	for (let i = 0; i < 100; i++) {
		const seed = String(i);
		const digits = designDigits(seed, 0, ['0000000']);
		const { markup, form } = grainFlow(seed, 0, 'sample');
		assert.deepEqual(grainFlow(seed, 0, 'sample'), sandArtwork(digits, 'sample'));
		assert.doesNotMatch(markup, /stroke-dashoffset/);
		assert.equal(markup.match(/<rect /g)?.length, 1);
		assert.match(markup, /class="avatar-backdrop"[^>]*><rect /);
		animations += markup.match(/<animate/g).length;
		scenes.add(digest(markup));
		shapes.add(form * 5 + (digits[6] % 5));
		pairs.add(digits[4] * 10 + digits[5]);
	}
	assert.equal(scenes.size, 100);
	assert.equal(shapes.size, 42);
	assert.equal(pairs.size, 64);
	// Keep the total below 20 motion elements per card on average, excluding decorations.
	assert.ok(animations < 2000, `${animations} motion elements in the gallery`);
});
