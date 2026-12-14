import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { kineticInstruments } from '../dist/abstract/kinetic-instruments.js';
import { designDigits, instrumentDigits } from '../dist/abstract/design.js';
import { avatarArtwork } from '../dist/avatar.js';

function geometry(markup) {
	const still = markup.replace(/<animate[^>]*>/g, '');
	const shape = Array.from(still.matchAll(/ (?:d|transform)="([^"]*)"/g), (m) => m[1]).join('|');
	return createHash('sha256').update(shape).digest('hex');
}

function bodies(markup) {
	// Exclude transforms, paint, thin tick marks and animation data.
	return Array.from(markup.matchAll(/<path d="([^"]*)" fill="(?!none)/g), (m) => m[1])
		.sort()
		.join('|');
}

test('Kinetic Instruments have distinct resting geometry across the four structural digits', () => {
	const shapes = new Set();
	for (let i = 0; i < 10000; i++) {
		const digits = String(i).padStart(4, '0').split('').map(Number);
		const { markup } = kineticInstruments([...digits, 0, 0], 'sample');
		shapes.add(geometry(markup));
	}
	assert.equal(shapes.size, 10000);
});

test('all ten metal finishes and ten optic colors vary independently on every instrument', () => {
	for (let form = 0; form < 10; form++) {
		const metals = new Set(),
			optics = new Set(),
			pairs = new Set();
		for (let i = 0; i < 100; i++) {
			const { markup, color } = kineticInstruments(
				[form, 1, 2, 3, Math.floor(i / 10), i % 10],
				'sample'
			);
			const metal = markup.match(/<linearGradient id="sample_steel"[^]*?<\/linearGradient>/)[0];
			const lens = markup.match(/<radialGradient id="sample_lens"[^]*?<\/radialGradient>/)[0];
			assert.ok(metal.includes(color));
			assert.match(markup, /url\(#sample_(steel|ceramic)\)/);
			// Light drums use illuminated strips instead of a lens.
			const light = lens.match(/stop-color="(#[0-9a-f]{6})"/)[1];
			assert.ok(markup.includes('url(#sample_lens)') || markup.includes(`stroke="${light}"`));
			metals.add(metal);
			optics.add(lens);
			pairs.add(metal + lens);
		}
		assert.deepEqual([metals.size, optics.size, pairs.size], [10, 10, 100]);
	}
});

test('text seeds reproduce the entire instrument including its motion', () => {
	const draw = (seed, index) =>
		avatarArtwork('kinetic-instruments', seed, index, '0s', 'indefinite', 'preview').markup;
	const scenes = new Set();
	for (let i = 0; i < 100; i++) {
		const seed = 'axis-' + i;
		const digits = instrumentDigits(seed, 0);
		assert.equal(digits.length, 10);
		assert.deepEqual(digits.slice(0, 6), designDigits(seed, 0));
		const scene = draw(seed, 0);
		assert.equal(scene, draw(seed, 9));
		assert.doesNotMatch(scene, /NaN|undefined|Infinity/);
		for (const [, id] of scene.matchAll(/url\(#([^)]+)\)/g)) {
			assert.match(id, /^preview_(chrome|shaft|silver|cut|steel|edge|satin|ceramic|lens|field)$/);
			assert.ok(scene.includes('id="' + id + '"'));
		}
		scenes.add(createHash('sha256').update(scene).digest('hex'));
	}
	assert.equal(scenes.size, 100);
});

test('seeds sharing all six original choices can select different hardware in every form', () => {
	const pairs = [
		[765, 6574],
		[323, 4590],
		[3231, 4288],
		[198, 8121],
		[237, 999],
		[294, 2275],
		[434, 1878],
		[3005, 3222],
		[17, 1369],
		[5116, 5774]
	];
	for (const [form, pair] of pairs.entries()) {
		const [a, b] = pair.map((i) => 'unit-' + i);
		assert.deepEqual(designDigits(a, 0), designDigits(b, 0));
		assert.equal(instrumentDigits(a, 0)[0], form);
		assert.deepEqual(instrumentDigits('', form).slice(0, 6), designDigits('', form));
		const draw = (value) =>
			avatarArtwork('kinetic-instruments', value, 0, '0s', 'indefinite', 'sample');
		assert.notEqual(geometry(draw(a).markup), geometry(draw(b).markup));
	}
});

test('frame and tooling choices vary the hardware independently of the original design digits', () => {
	for (let form = 0; form < 10; form++) {
		const parts = new Set(),
			shapes = new Set();
		for (let frame = 0; frame < 10; frame++) {
			for (let tool = 0; tool < 10; tool++) {
				const { markup } = kineticInstruments([form, 4, 4, 4, 1, 7, frame, tool, 0, 0], 'sample');
				shapes.add(geometry(markup));
				parts.add(bodies(markup));
			}
		}
		assert.equal(shapes.size, 100, 'form ' + form);
		// Five mounts and five tool heads, even ignoring orientation and proportions.
		assert.ok(parts.size >= 25, 'form ' + form);
	}
});

test('each instrument distributes finishes over the same geometry in 100 ways', () => {
	for (let form = 0; form < 10; form++) {
		const shapes = new Set(),
			finishes = new Set(),
			placements = new Set();
		for (let i = 0; i < 100; i++) {
			const { markup } = kineticInstruments(
				[form, 4, 4, 4, 1, 7, 0, 0, Math.floor(i / 10), i % 10],
				'sample'
			);
			shapes.add(geometry(markup));
			// Compare only metal gradients used on parts, in paint order.
			const gradients = new Map(
				Array.from(
					markup.matchAll(/<linearGradient id="([^"]+)"([^]*?)<\/linearGradient>/g),
					(m) => [m[1], m[2]]
				)
			);
			const refs = Array.from(markup.matchAll(/url\(#([^)]+)\)/g), (m) => m[1]).filter((id) =>
				gradients.has(id)
			);
			placements.add(refs.join('|'));
			finishes.add(refs.join('|') + [...new Set(refs)].map((id) => gradients.get(id)).join('|'));
		}
		assert.equal(shapes.size, 1);
		assert.equal(placements.size, 5, 'form ' + form);
		assert.equal(finishes.size, 100, 'form ' + form);
	}
});

test('all moving parts loop continuously on one seed-dependent period', () => {
	const periods = new Set();
	for (let form = 0; form < 10; form++) {
		for (let density = 0; density < 10; density++) {
			const { markup } = kineticInstruments(
				[form, density, 5, 4, 0, 3, 9 - density, density, 0, 0],
				'sample'
			);
			const durations = new Set(Array.from(markup.matchAll(/ dur="([^"]+)"/g), (m) => m[1]));
			assert.equal(durations.size, 1);
			periods.add([...durations][0]);
			assert.doesNotMatch(markup, /calcMode="discrete"/);
			const animations = Array.from(markup.matchAll(/<animate[^>]* values="([^"]+)"/g));
			assert.ok(animations.length > 1);
			for (const [tag, values] of animations) {
				const frames = values.split(';');
				assert.ok(new Set(frames).size > 1);
				if (frames[0] !== frames.at(-1)) {
					assert.match(tag, /type="rotate"/);
					assert.equal(Math.abs(Number(frames.at(-1)) - Number(frames[0])), 360);
				}
			}
		}
	}
	assert.equal(periods.size, 10);
});

test('every instrument changes physical parts at a fixed profile, pose and palette', () => {
	for (let form = 0; form < 10; form++) {
		const parts = new Set();
		for (let assembly = 0; assembly < 10; assembly++) {
			const { markup } = kineticInstruments([form, assembly, 4, 3, 2, 3], 'sample');
			parts.add(bodies(markup));
		}
		assert.equal(parts.size, 10, 'form ' + form);
	}
});

test('every assembly combines anodized parts with bare metal and matching sidewalls', () => {
	for (let form = 0; form < 10; form++) {
		for (let assembly = 0; assembly < 10; assembly++) {
			for (let primary = 0; primary < 10; primary++) {
				const { markup } = kineticInstruments(
					[form, assembly, 4, 3, primary, 2, assembly, primary, assembly, primary],
					'sample'
				);
				const art = markup.slice(markup.indexOf('</defs>'));
				// The encoder's anodized scale is drawn with a thick stroke.
				assert.match(art, /(?:fill|stroke)="url\(#sample_(steel|ceramic)\)"/);
				assert.match(art, /fill="url\(#sample_(silver|chrome|shaft)\)"/);
				assert.match(art, /fill="url\(#sample_cut\)"/);
			}
		}
	}
});
