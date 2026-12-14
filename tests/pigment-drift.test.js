import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { pigmentDriftArtwork, pigmentDriftDrawing } from '../dist/abstract/pigment-drift.js';

test('Pigment Drift repeats a seed across preset indices', () => {
	assert.deepEqual(pigmentDriftArtwork('worker-01', 9), pigmentDriftDrawing([7, 6, 5, 2, 0, 3]));
	assert.deepEqual(pigmentDriftArtwork('雨', 2), pigmentDriftArtwork('雨', 6));
});

test('each Pigment Drift form exposes ten resting variations on every other axis', () => {
	for (let form = 0; form < 10; form++) {
		for (let axis = 1; axis < 6; axis++) {
			const variants = new Set();
			for (let digit = 0; digit < 10; digit++) {
				const code = [form, 4, 4, 4, 4, 4];
				code[axis] = digit;
				const still = pigmentDriftDrawing(code).markup.replace(/<animate[^>]*>/g, '');
				variants.add(createHash('sha256').update(still).digest('hex'));
			}
			assert.equal(variants.size, 10, 'form ' + form + ', axis ' + axis);
		}
	}
});

test('Tributaries uses open strokes that return to their starting pose', () => {
	for (let structure = 0; structure < 10; structure++) {
		const { markup } = pigmentDriftDrawing([0, structure, 4, structure, 0, 2]);
		const strokes = Array.from(markup.matchAll(/<animate attributeName="d" values="([^"]+)"/g));
		assert.ok(strokes.length >= 7);
		for (const [, values] of strokes) {
			const frames = values.split(';');
			assert.equal(frames.at(-1), frames[0]);
			assert.ok(new Set(frames).size > 1);
			for (const frame of frames) {
				const points = frame.slice(1).trim().split(' ').map(Number);
				assert.notDeepEqual(points.slice(0, 2), points.slice(-2));
			}
		}
		assert.doesNotMatch(markup, /attributeName="r"|values="0;-?360"/);
	}
});

test('Pigment Drift keeps color in the drawing on transparent backgrounds', () => {
	function luminance(hex) {
		const [r, g, b] = hex
			.slice(1)
			.match(/../g)
			.map((pair) => {
				const channel = parseInt(pair, 16) / 255;
				return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
			});
		return 0.2126 * r + 0.7152 * g + 0.0722 * b;
	}
	const presets = new Set();
	const palettes = new Set();
	for (let index = 0; index < 10; index++) {
		const preset = pigmentDriftArtwork('', index);
		assert.doesNotMatch(preset.markup, /<rect/);
		presets.add(preset.color);
		for (let seal = 0; seal < 10; seal++) {
			const { markup } = pigmentDriftDrawing([0, 4, 4, 4, index, seal]);
			const colors = new Set(
				Array.from(markup.matchAll(/--pd-\w+:color-mix\(in srgb,(#[a-f0-9]+),/g), (m) => m[1])
			);
			assert.equal(colors.size, 4);
			const surfaces = [
				'#dcd4fa',
				'#d7e9ff',
				'#ffdfbd',
				'#d6eed9',
				'#fcdae6',
				'#faedac',
				'#ffffff'
			];
			palettes.add([...colors].join());
			for (const paper of surfaces)
				for (const ink of colors) {
					const a = luminance(paper) + 0.05,
						b = luminance(ink) + 0.05;
					assert.ok(Math.max(a, b) / Math.min(a, b) >= 3, paper + ' / ' + ink);
				}
		}
	}
	assert.equal(presets.size, 10);
	assert.equal(palettes.size, 100);
});

test('the first 100 text seeds vary stroke geometry and both inks', () => {
	const shapes = new Set();
	const inks = new Set();
	for (let i = 0; i < 100; i++) {
		const { markup } = pigmentDriftArtwork(String(i), 0);
		const paths = Array.from(markup.matchAll(/<path d="([^"]+)" fill="none" stroke="([^"]+)"/g));
		assert.ok(paths.length);
		shapes.add(paths.map((m) => m[1]).join('|'));
		inks.add(
			[
				...new Set(
					Array.from(
						markup.matchAll(/--pd-(?:ink|wash|fleck):color-mix\(in srgb,(#[a-f0-9]+),/g),
						(m) => m[1]
					)
				)
			]
				.sort()
				.join()
		);
	}
	assert.equal(shapes.size, 100);
	assert.ok(inks.size >= 60);
});
