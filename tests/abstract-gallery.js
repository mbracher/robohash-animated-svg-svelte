import { URL } from 'node:url';
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import console from 'node:console';

const browser = await chromium.launch();
try {
	const page = await browser.newPage();
	const errors = [];
	page.on('pageerror', (e) => errors.push(e.message));
	await page.goto(new URL('../docs/abstract-gallery.html', import.meta.url).href);
	await page.waitForSelector('#cards canvas', { timeout: 3000 });
	const sample = 'worker-01';
	const hash = createHash('sha512').update(sample).digest('hex');
	const digits = Array.from(
		{ length: 6 },
		(_, i) => parseInt(hash.slice(i * 11, i * 11 + 11), 16) % 10
	);
	assert.deepEqual(
		await page.evaluate((text) => globalThis.abstractArt.fromText(text), sample),
		digits
	);
	for (const category of ['molecular', 'mechanical', 'dataflow']) {
		const button = page.locator('[data-category="' + category + '"]');
		await button.click();
		await page.locator('#seed').fill(sample);
		await page
			.locator('#cards [aria-current="true"][data-code="' + digits.join('') + '"]')
			.waitFor({ timeout: 3000 });
		assert.equal(await page.locator('#cards canvas').count(), 10);
		const codes = await page.locator('#cards button').evaluateAll((buttons) => {
			const art = globalThis.abstractArt;
			const seen = new Uint8Array(art.capacity);
			for (const button of buttons) {
				const original = Array.from(button.dataset.code, Number);
				for (let offset = 0; offset < 100000; offset++) {
					const code = art.variation(original, offset);
					if (code[0] !== original[0]) throw new Error('Form changed');
					const id = code.reduce((value, digit) => value * 10 + digit, 0);
					seen[id] = 1;
				}
			}
			return seen.reduce((a, b) => a + b, 0);
		});
		assert.equal(codes, 1000000);
		console.log(category, codes, 'distinct codes');
		const first = page.locator('#cards button').first();
		await first.click();
		const siblings = page.locator('#siblings button');
		assert.equal(await siblings.count(), 9);
		const before = await siblings.first().getAttribute('data-code');
		await page.locator('#again').click();
		const after = await siblings.first().getAttribute('data-code');
		assert.notEqual(before, after);
		await siblings.first().click();
		assert.equal(await page.locator('#id').textContent(), 'Design ' + after);
		const controls = page.locator('#traits select');
		assert.equal(await controls.count(), 6);
		for (let i = 0; i < 6; i++) await controls.nth(i).selectOption(String(i));
		assert.equal(await page.locator('#id').textContent(), 'Design 012345');
		const frame = () => page.locator('#big').evaluate((canvas) => canvas.toDataURL());
		const still = await frame();
		await page.locator('#playLarge').click();
		await page.waitForFunction(
			(image) => globalThis.document.querySelector('#big').toDataURL() !== image,
			still,
			{ timeout: 3000 }
		);
		await page.locator('#playLarge').click();
		await page.locator('#close').click();
		const result = await page.evaluate((category) => {
			const art = globalThis.abstractArt;
			const canvas = globalThis.document.createElement('canvas');
			const size = 96;
			canvas.width = canvas.height = size;
			const ctx = canvas.getContext('2d', { willReadFrequently: true });
			// Fingerprint pixels at rest, never metadata or animation timing.
			function fingerprint(digits, seconds = 0) {
				art.render(canvas, category, digits, seconds);
				const rgba = new Uint32Array(ctx.getImageData(0, 0, size, size).data.buffer);
				let a = 1,
					b = 7;
				for (const pixel of rgba) {
					a = Math.imul(a ^ pixel, 16777619);
					b = Math.imul(b + pixel, 1597334677);
				}
				return a + ',' + b;
			}
			const shapes = new Map(),
				palettes = [],
				dupes = [];
			for (let form = 0; form < 10; form++) {
				const rest = [form, 2, 3, 2, 0, 0];
				const start = fingerprint(rest);
				if (start === fingerprint(rest, 1.3))
					throw new Error('Static form ' + art.forms[category][form]);
				const colors = new Set();
				for (let p = 0; p < 100; p++)
					colors.add(fingerprint([form, 2, 3, 2, Math.floor(p / 10), p % 10]));
				palettes.push(colors.size);
				for (let i = 0; i < 1000; i++) {
					const code = [form, Math.floor(i / 100), Math.floor(i / 10) % 10, i % 10, 0, 0];
					const hash = fingerprint(code);
					if (shapes.has(hash) && dupes.length < 6) dupes.push([code.join(''), shapes.get(hash)]);
					shapes.set(hash, code.join(''));
				}
			}
			const clipped = new Set();
			for (let form = 0; form < 10; form++) {
				for (let i = 0; i < 120; i++) {
					const code = [form, i % 10, i % 2 ? 5 : 6, Math.floor(i / 10) % 5, 0, 0];
					art.render(canvas, category, code, (i * 0.373) % 8);
					const pixels = new Uint32Array(ctx.getImageData(0, 0, size, size).data.buffer);
					for (let j = 0; j < size; j++) {
						if (
							pixels[j] ||
							pixels[size * size - j - 1] ||
							pixels[j * size] ||
							pixels[j * size + size - 1]
						) {
							clipped.add(art.forms[category][form]);
							break;
						}
					}
				}
			}
			return { shapes: shapes.size, dupes, palettes, clipped: [...clipped] };
		}, category);
		console.log(category, result);
		assert.equal(result.shapes, 10000);
		assert.deepEqual(result.clipped, []);
		assert.ok(result.palettes.every((n) => n === 100));
	}
	assert.deepEqual(errors, []);
} finally {
	await browser.close();
}
