import console from 'node:console';
import assert from 'node:assert/strict';
import { chromium, firefox, webkit } from 'playwright';
import { preview } from 'vite';

const server = await preview({ preview: { host: '127.0.0.1', port: 0 } });
const baseURL = server.resolvedUrls.local[0];
try {
	for (const engine of [webkit, firefox, chromium]) {
		const browser = await engine.launch();
		try {
			const page = await browser.newPage({ baseURL });
			page.setDefaultTimeout(5000);
			const errors = [];
			page.on('pageerror', (error) => errors.push(error.message));
			page.on('console', (message) => {
				if (/hydration/i.test(message.text())) errors.push(message.text());
			});
			await page.goto('/', { waitUntil: 'networkidle' });
			const running = async (id, active) =>
				page.locator('#' + id + '_stop').waitFor({ state: active ? 'visible' : 'hidden' });
			const checkPreview = async (active) => {
				await running('preview', active);
				await page
					.locator('.controls .primary')
					.filter({
						hasText: active ? 'Stop animation' : 'Start animation'
					})
					.waitFor();
			};
			await checkPreview(true);
			await page.getByRole('button', { name: 'Stop animation' }).click();
			await checkPreview(false);
			await page.getByRole('button', { name: 'Shuffle' }).click();
			assert.match(await page.locator('textarea').inputValue(), /^robot-/);
			await checkPreview(false);
			await page.locator('textarea').fill('hello');
			await page.locator('#preview[color="#f6921e"]').waitFor();
			await checkPreview(false);
			const start = page.getByRole('button', { name: 'Start animation' });
			await start.click();
			await checkPreview(true);
			const head = page.locator('#preview animateTransform').first();
			const time = await head.evaluate((el) => el.getStartTime());
			await start.click();
			assert.equal(await head.evaluate((el) => el.getStartTime()), time);
			await page.locator('#preview').click();
			await checkPreview(false);
			for (let i = 0; i < 10; i++) {
				const id = 'variant_' + i;
				await running(id, true);
				await page.locator('#' + id).click();
				await running(id, false);
				await page.locator('#' + id).click();
				await running(id, true);
			}
			await checkPreview(false);
			await page.getByRole('button', { name: 'Start all robots' }).click();
			await running('sample_99', true);
			await page.getByRole('button', { name: 'Stop all robots' }).click();
			await running('sample_99', false);
			await checkPreview(false);
			assert.deepEqual(errors, []);
			// Firefox freezes the entire SMIL clock when JavaScript is disabled globally.
			// Block page scripts with CSP there and disable JavaScript entirely elsewhere.
			const standalone = await browser.newPage({ baseURL, javaScriptEnabled: engine === firefox });
			standalone.setDefaultTimeout(5000);
			const svg = await standalone.request.get('/robot_01.svg');
			assert.ok(svg.ok());
			const artwork = await svg.text();
			await standalone.route('**/inline.html', (route) =>
				route.fulfill({
					contentType: 'text/html',
					headers: { 'Content-Security-Policy': "script-src 'none'" },
					body: '<!doctype html>' + artwork
				})
			);
			await standalone.goto('/inline.html');
			const stop = standalone.locator('#robot_01_stop');
			await stop.waitFor({ state: 'visible' });
			await stop.click();
			await stop.waitFor({ state: 'hidden' });
			await standalone.locator('#robot_01_play').click();
			await stop.waitFor({ state: 'visible' });
			console.log(engine.name(), 'passed');
		} finally {
			await browser.close();
		}
	}
} finally {
	await server.close();
}
