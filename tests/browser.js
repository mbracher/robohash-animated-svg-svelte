import { fileURLToPath, URL } from 'node:url';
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
			await page.clock.setFixedTime(new Date('2027-03-28T12:00:00Z'));
			const picker = page.getByRole('combobox', { name: 'Season' });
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
			const checkDetail = async (id, active) => {
				await page.waitForFunction(
					({ id, active }) => {
						const animations = globalThis.document.querySelectorAll(
							'#' + id + ' g[data-season] animateTransform'
						);
						return (
							animations.length > 0 &&
							Array.from(animations).every(
								(a) => a.parentNode.transform.animVal.numberOfItems > 0 === active
							)
						);
					},
					{ id, active }
				);
			};
			await checkPreview(true);
			await checkDetail('preview', true);
			await page.locator('#preview .robot_head').waitFor();
			assert.equal(
				await page
					.getByRole('button', { name: 'Robots', exact: true })
					.getAttribute('aria-pressed'),
				'true'
			);
			await page.getByRole('button', { name: 'Stop animation' }).click();
			await checkPreview(false);
			assert.equal(await page.locator('svg > g[data-season="easter"]').count(), 111);
			await checkDetail('preview', false);
			await picker.selectOption('none');
			assert.equal(await page.locator('svg > g[data-season]').count(), 0);
			await picker.selectOption('auto');
			assert.equal(await page.locator('#preview > g[data-season="easter"]').count(), 1);
			await picker.selectOption('spring');
			await checkPreview(false);
			await running('variant_0', true);
			await checkDetail('variant_0', true);
			await checkDetail('preview', false);
			await page.getByRole('button', { name: 'Shuffle' }).click();
			assert.match(await page.locator('textarea').inputValue(), /^robot-/);
			await checkPreview(false);
			await page.locator('textarea').fill('hello');
			await page.locator('#preview[color="#f6921e"]').waitFor();
			await checkPreview(false);
			const start = page.getByRole('button', { name: 'Start animation' });
			await start.click();
			await checkPreview(true);
			await checkDetail('preview', true);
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
			const tileColors = () =>
				page
					.locator('#gallery .tile')
					.evaluateAll((tiles) =>
						tiles.map((el) => globalThis.getComputedStyle(el).backgroundColor)
					);
			const robotColors = await tileColors();
			await page.getByRole('button', { name: 'Stop all robots' }).click();
			await running('sample_99', false);
			// Switch into the abstract styles from a stopped character and keep the
			// same text. Presets must animate with or without a seasonal overlay.
			const abstractStyles = [
				['Molecular', 'molecular'],
				['Mechanical', 'mechanical'],
				['Dataflow', 'dataflow'],
				['Holographic core', 'holographic-core'],
				['Bioluminescence', 'bioluminescence'],
				['Signal scope', 'signal-scope'],
				['Pigment Drift', 'pigment-drift'],
				['Light lattice', 'light-lattice'],
				['Heat field', 'heat-field'],
				['Kinetic Instruments', 'kinetic-instruments'],
				['Grain Flow', 'grain-flow'],
				['Echo stack', 'echo-stack']
			];
			const sveltePresets = {};
			let svelteGrain;
			const kinds = [
				'robot',
				'knight',
				'market-maker',
				'ninja',
				...abstractStyles.map(([, kind]) => kind)
			];
			const backgrounds = page.locator('#background');
			const panelColors = (selector) =>
				page
					.locator(selector + ' .avatar-backdrop > rect')
					.evaluateAll((panels) => panels.map((panel) => globalThis.getComputedStyle(panel).fill));

			await page.emulateMedia({ colorScheme: 'dark' });
			const app = page.locator('main');
			const checkBackground = async () => {
				// Compare each seed with itself, since the plain panels use the avatar color.
				const panels = () => panelColors(':is(#preview, #variant_0, #sample_99)');
				const motion = page.locator('#preview animateTransform').first();
				const started = await motion.evaluate((el) => el.getStartTime());
				assert.equal(await backgrounds.inputValue(), 'dark');
				assert.equal(await page.locator('#preview .avatar-backdrop:visible').count(), 1);
				const inks = () =>
					page
						.locator('#preview .pigment-drift path, #preview .pigment-drift circle')
						.evaluateAll((nodes) =>
							nodes.map((node) => {
								const style = globalThis.getComputedStyle(node);
								return node.localName === 'circle' ? style.fill : style.stroke;
							})
						);
				const darkInks = await inks();
				const dark = await panels();
				assert.equal(dark.length, 3);
				await backgrounds.selectOption('light');
				const light = await panels();
				const lightInks = await inks();
				if (darkInks.length) assert.ok(darkInks.every((paint, i) => paint !== lightInks[i]));
				assert.ok(light.every((color, i) => color !== dark[i]));
				await app.evaluate((el) => (el.style.colorScheme = 'light'));
				await page.getByRole('button', { name: 'Auto', exact: true }).click();
				assert.equal(await backgrounds.inputValue(), 'auto');
				assert.deepEqual(await panels(), light);
				assert.deepEqual(await inks(), lightInks);
				await app.evaluate((el) => (el.style.colorScheme = 'dark'));
				assert.deepEqual(await panels(), dark);
				assert.deepEqual(await inks(), darkInks);
				await app.evaluate((el) => {
					el.style.colorScheme = '';
					el.dataset.theme = 'light';
				});
				assert.deepEqual(await panels(), light);
				assert.deepEqual(await inks(), lightInks);
				await running('variant_0', false);
				await page.getByRole('button', { name: 'Transparent', exact: true }).click();
				await app.evaluate((el) => el.removeAttribute('data-theme'));
				assert.equal(await backgrounds.inputValue(), 'transparent');
				assert.equal(await page.locator('.avatar-backdrop:visible').count(), 0);
				await page.getByRole('button', { name: 'Dark', exact: true }).click();
				assert.deepEqual(await panels(), dark);
				await checkPreview(true);
				assert.equal(await motion.evaluate((el) => el.getStartTime()), started);
				await running('variant_0', false);
			};
			assert.equal(await backgrounds.inputValue(), 'transparent');
			assert.equal(await page.locator('.avatar-backdrop:visible').count(), 0);
			await backgrounds.selectOption('dark');
			for (const [label, kind] of abstractStyles) {
				await page.getByRole('button', { name: label, exact: true }).click();
				await page.locator('#preview > .' + kind).waitFor();
				await checkPreview(false);
				const presets = page.locator('.presets .' + kind + '[data-form]');
				sveltePresets[kind] = await presets.evaluateAll((items) =>
					items.map((item) => item.dataset.form)
				);
				assert.equal(sveltePresets[kind].length, 10);
				assert.equal(new Set(sveltePresets[kind]).size, 10);
				if (kind === 'grain-flow') {
					svelteGrain = await page.locator('#preview > .grain-flow').evaluate((el) => el.outerHTML);
				}
				await page.locator('#preview').click();
				await checkPreview(true);
				const motion = page.locator('#preview > .' + kind + ' animateTransform').first();
				const started = await motion.evaluate((el) => el.getStartTime());
				await checkBackground();
				await picker.selectOption('christmas');
				await checkDetail('preview', true);
				assert.equal(await motion.evaluate((el) => el.getStartTime()), started);
				await page.locator('#preview').click();
				await checkPreview(false);
				await checkDetail('preview', false);
				await picker.selectOption('spring');
			}
			// The expanded gallery uses the text seeds 0–99. Verify the previously
			// similar Nautilus pair and the playback controls on a seeded SVG.
			await page.getByRole('button', { name: 'Echo stack', exact: true }).click();
			const echoes = page.locator('.samples .echo-stack');
			assert.equal(await echoes.count(), 100);
			const spirals = await page
				.locator('#sample_84 .echo-stack, #sample_97 .echo-stack')
				.evaluateAll((items) =>
					items.map((item) => [item.dataset.form, item.querySelector('path').getAttribute('d')])
				);
			assert.deepEqual(
				spirals.map(([form]) => form),
				['Nautilus', 'Nautilus']
			);
			assert.notEqual(spirals[0][1], spirals[1][1]);
			await page.locator('#sample_84').click();
			await running('sample_84', true);
			const rim = page.locator('#sample_84 .echo-surfaces path').first();
			await page.waitForFunction(
				(before) =>
					globalThis.document.querySelector('#sample_84 .echo-surfaces path').getTotalLength() !==
					before,
				await rim.evaluate((path) => path.getTotalLength())
			);
			await page.locator('#sample_84').click();
			await running('sample_84', false);
			await page.getByRole('button', { name: 'Start all echo stacks' }).click();
			const stopEcho = page.getByRole('button', { name: 'Stop all echo stacks' });
			await stopEcho.waitFor();
			assert.equal(await page.locator('.samples [aria-pressed=true]').count(), 100);
			if (engine === firefox) {
				// Verify the pixels actually painted for every tile as well as the
				// underlying SVG clocks. No machine-specific frame rate threshold.
				await page.locator('.samples').evaluate((grid) => grid.scrollIntoView());
				const cells = page.locator('.samples canvas');
				assert.equal(await cells.count(), 100);
				assert.equal(await page.locator('.samples .echo-surfaces:visible').count(), 0);
				assert.equal(await page.locator('.presets canvas, .stage canvas').count(), 0);
				// The SVG marker belongs above the sheet, but the original backdrop
				// must never cover it. Sample an unpainted corner of every cell.
				const clock = page.locator('#sample_14 set');
				const started = await clock.evaluate((el) => el.getStartTime());
				const checkTiles = async (mode) => {
					await page.locator('.samples').evaluate((grid) => grid.scrollIntoView());
					await page.waitForFunction((mode) => {
						const cells = Array.from(globalThis.document.querySelectorAll('.samples canvas'));
						return (
							cells.length === 100 &&
							cells.every((canvas) => {
								const [r, g, b, a] = canvas.getContext('2d').getImageData(0, 0, 1, 1).data;
								if (mode === 'transparent') return a === 0;
								return (
									a === 255 && (mode === 'dark' ? Math.max(r, g, b) < 50 : Math.min(r, g, b) > 220)
								);
							})
						);
					}, mode);
					assert.equal(await page.locator('.samples .avatar-backdrop:visible').count(), 0);
					assert.equal(await clock.evaluate((el) => el.getStartTime()), started);
				};
				await checkTiles('dark');
				await backgrounds.selectOption('transparent');
				await checkTiles('transparent');
				await backgrounds.selectOption('light');
				await checkTiles('light');
				await backgrounds.selectOption('auto');
				await checkTiles('dark');
				await app.evaluate((el) => (el.dataset.theme = 'light'));
				await checkTiles('light');
				await app.evaluate((el) => el.removeAttribute('data-theme'));
				await backgrounds.selectOption('dark');
				await checkTiles('dark');
				await page.waitForFunction(async () => {
					const canvases = Array.from(globalThis.document.querySelectorAll('.samples canvas'));
					function sample(canvas) {
						const { width, height } = canvas;
						const pixels = canvas.getContext('2d').getImageData(0, 0, width, height).data;
						let sum = 0;
						for (let i = 0; i < pixels.length; i += 16)
							sum += pixels[i] + pixels[i + 1] + pixels[i + 2];
						return sum;
					}
					const before = canvases.map(sample);
					await new Promise((resolve) => globalThis.setTimeout(resolve, 140));
					return (
						canvases.length === 100 && canvases.every((canvas, i) => sample(canvas) !== before[i])
					);
				});
				await page.locator('#sample_84').click();
				await running('sample_84', false);
				await page.locator('#sample_84 .echo-surfaces').waitFor();
				assert.equal(await cells.count(), 99);
				await page.locator('#sample_84').click();
				await running('sample_84', true);
				await page.locator('canvas + #sample_84').waitFor();
			} else {
				const lengths = await echoes.evaluateAll((items) =>
					items.map((item) => item.querySelector('path').getTotalLength())
				);
				await page.waitForFunction(
					(before) =>
						Array.from(
							globalThis.document.querySelectorAll('.samples .echo-stack'),
							(item, i) => item.querySelector('path').getTotalLength() !== before[i]
						).every(Boolean),
					lengths
				);
			}
			await stopEcho.click();
			await running('sample_99', false);
			assert.equal(await page.locator('.samples canvas').count(), 0);
			await checkPreview(false);

			await page.getByRole('button', { name: 'Market Makers', exact: true }).click();
			await page.locator('#preview .trading_jacket').waitFor();
			assert.equal(await page.locator('.presets pattern').count(), 10);
			await running('variant_0', false);
			assert.equal(
				await page
					.locator('#variant_0 animateTransform')
					.first()
					.evaluate((el) => el.getAttribute('begin')),
				'variant_0.robotstart;variant_0_play.click'
			);
			assert.equal(await page.locator('textarea').inputValue(), 'hello');
			await checkPreview(false);
			const arm = page.locator('#preview .trader_arm');
			assert.equal(await arm.isVisible(), false);
			const restingTop = await arm.evaluate((el) => el.getCTM().f);
			const mouth = page.locator('#preview .trader_mouth');
			const restingWidth = await mouth.evaluate((el) => el.getBBox().width);
			await page.locator('#preview').click();
			await checkPreview(true);
			await arm.waitFor({ state: 'visible' });
			await checkBackground();
			await page.waitForFunction(
				(width) =>
					Math.abs(
						globalThis.document.querySelector('#preview .trader_mouth').getBBox().width - width
					) > 3,
				restingWidth
			);
			await page.waitForFunction(
				(top) => globalThis.document.querySelector('#preview .trader_arm').getCTM().f > top + 20,
				restingTop
			);
			await page.locator('#preview').click();
			await checkPreview(false);
			await arm.waitFor({ state: 'hidden' });
			assert.ok(Math.abs((await arm.evaluate((el) => el.getCTM().f)) - restingTop) < 1);
			assert.equal(await mouth.evaluate((el) => el.getBBox().width), restingWidth);
			assert.deepEqual(errors, []);
			await page.getByRole('button', { name: 'Ninjas', exact: true }).click();
			await checkPreview(false);
			assert.equal(await page.locator('.presets .ninja_head').count(), 10);
			assert.equal(await page.locator('.samples .ninja_head').count(), 100);
			const ninjaPaths = (selector) =>
				page
					.locator(selector + ' .ninja path')
					.evaluateAll((paths) => paths.map((path) => path.getAttribute('d')));
			const ninja = await ninjaPaths('#preview');
			assert.ok(ninja.length);
			const prop = page.locator('#preview .ninja_weapon');
			const glove = page.locator('#preview .ninja_glove');
			for (const part of [prop, glove]) assert.equal(await part.isVisible(), false);
			for (let play = 0; play < 2; play++) {
				await page.locator('#preview').click();
				await checkPreview(true);
				for (const part of [prop, glove]) await part.waitFor({ state: 'visible' });
				if (play === 0) await checkBackground();
				await page.locator('#preview').click();
				await checkPreview(false);
				for (const part of [prop, glove]) await part.waitFor({ state: 'hidden' });
			}
			await page.getByRole('button', { name: 'Knights', exact: true }).click();
			await page.locator('#preview .knight_head').waitFor();
			await checkPreview(false);
			await running('variant_0', false);
			await page.locator('#preview').click();
			await checkPreview(true);
			const plume = page.locator('#preview .knight_plume animateTransform');
			await plume.evaluate((el) => el.getStartTime());
			await checkBackground();
			await page.getByRole('button', { name: 'Robots', exact: true }).click();
			await page.locator('#preview .robot_head').waitFor();
			await checkPreview(true);
			await checkBackground();
			assert.deepEqual(errors, []);
			await page.getByRole('link', { name: 'try vanilla JavaScript / TypeScript' }).click();
			await page.locator('article').first().locator('.robot_head').waitFor();
			const vanillaProp = page.locator('article#ninja .ninja_weapon');
			await vanillaProp.waitFor({ state: 'visible' });
			await page.getByRole('button', { name: 'Stop Ninja animation' }).click();
			await page.getByLabel('Ninja name').fill('hello');
			assert.deepEqual(await ninjaPaths('article#ninja'), ninja);
			await vanillaProp.waitFor({ state: 'hidden' });
			await page.getByRole('button', { name: 'Start Ninja animation' }).click();
			await vanillaProp.waitFor({ state: 'visible' });
			const knight = page.getByRole('article').filter({ hasText: 'Knight' });
			await knight.getByRole('button', { name: 'Stop Knight animation' }).click();
			const knightId = await knight.locator('svg').getAttribute('id');
			const fieldIndex = await page
				.locator('article')
				.evaluateAll((cards) => cards.findIndex((card) => card.querySelector('.heat-field')));
			const field = page.locator('article .heat-field');
			const fieldMotion = field.locator('animateTransform').first();
			const fieldStart = await fieldMotion.evaluate((el) => el.getStartTime());
			assert.equal(await backgrounds.inputValue(), 'transparent');
			assert.equal(await page.locator('article .avatar-backdrop:visible').count(), 0);
			await backgrounds.selectOption('dark');
			const dark = await panelColors('article');
			assert.equal(dark.length, kinds.length);
			await backgrounds.selectOption('transparent');
			assert.equal(await page.locator('article .avatar-backdrop:visible').count(), 0);
			await backgrounds.selectOption('light');
			assert.equal(await page.locator('article .avatar-backdrop:visible').count(), kinds.length);
			const light = await panelColors('article');
			assert.ok(light.every((color, i) => color !== dark[i]));
			await backgrounds.selectOption('auto');
			assert.deepEqual(await panelColors('article'), dark);
			await page.emulateMedia({ colorScheme: 'light' });
			await page.waitForFunction(
				(color) =>
					globalThis.getComputedStyle(
						globalThis.document.querySelector('article .heat-field .avatar-backdrop > rect')
					).fill === color,
				light[fieldIndex]
			);
			assert.deepEqual(await panelColors('article'), light);
			await app.evaluate((el) => el.classList.add('dark'));
			assert.deepEqual(await panelColors('article'), dark);
			await field.evaluate((el) => el.closest('article').setAttribute('data-bs-theme', 'light'));
			assert.deepEqual(
				await panelColors('article'),
				dark.map((color, i) => (i === fieldIndex ? light[i] : color))
			);
			await backgrounds.selectOption('dark');
			await app.evaluate((el) => el.classList.remove('dark'));
			assert.deepEqual(await panelColors('article'), dark);
			assert.equal(await fieldMotion.evaluate((el) => el.getStartTime()), fieldStart);
			await running(knightId, false);
			for (const season of ['easter', 'christmas', 'new-year', 'none', 'spring']) {
				if (season !== 'easter') await picker.selectOption(season);
				assert.equal(
					await page.locator('article svg > g[data-season]').count(),
					season === 'none' ? 0 : kinds.length
				);
				if (season !== 'none')
					assert.equal(
						await page.locator(`article svg > g[data-season="${season}"] + g:last-child`).count(),
						kinds.length
					);
				await running(knightId, false);
				if (season === 'christmas' || season === 'new-year') {
					const robot = page.locator('article').first();
					const glow = 'article:first-child svg g[data-season] [opacity="0"]';
					await page.waitForFunction(
						(selector) =>
							Array.from(globalThis.document.querySelectorAll(selector)).some(
								(el) => Number(globalThis.getComputedStyle(el).opacity) > 0.1
							),
						glow
					);
					await robot.getByRole('button', { name: 'Stop Robot animation' }).click();
					await page.waitForFunction(
						(selector) =>
							Array.from(globalThis.document.querySelectorAll(selector)).every(
								(el) => Number(globalThis.getComputedStyle(el).opacity) === 0
							),
						glow
					);
					await robot.getByRole('button', { name: 'Start Robot animation' }).click();
				}
				if (season !== 'none') {
					await checkDetail(knightId, false);
					await checkDetail(await page.locator('article svg').first().getAttribute('id'), true);
				}
			}
			for (const [label, kind] of abstractStyles) {
				const card = page.getByRole('article').filter({ hasText: label });
				const id = await card.locator('svg').getAttribute('id');
				await running(id, true);
				await card.getByRole('button').click();
				await running(id, false);
				await card.getByRole('textbox').fill('worker-01');
				await running(id, false);
				await card.locator('svg > .' + kind + '[data-form]').waitFor();
				await card.getByRole('button').click();
				await running(id, true);
				await checkDetail(id, true);
			}
			await page.getByLabel('Knight name').fill('Alice');
			assert.equal(await knight.locator('g[data-season="spring"]').count(), 1);
			await running(knightId, false);
			await knight.getByRole('button', { name: 'Start Knight animation' }).click();
			await running(knightId, true);
			assert.equal(await page.locator('article svg').count(), kinds.length);
			await page.locator('article .trading_jacket').waitFor();
			await page.locator('article .knight_head').waitFor();
			await page.getByRole('link', { name: 'Svelte demo' }).click();
			await page.locator('#preview').waitFor();
			await page.waitForLoadState('networkidle');
			// Load the packaged module directly in a page without Svelte or a bundler.
			const modulePath = fileURLToPath(import.meta.resolve('robohash-animated-svg-svelte/vanilla'));
			await page.route('**/vanilla.js', (route) => route.fulfill({ path: modulePath }));
			const setPath = fileURLToPath(import.meta.resolve('robohash-animated-svg-svelte/svg-set'));
			await page.route('**/svg-set.js', (route) => route.fulfill({ path: setPath }));
			await page.route('**/vanilla.html', (route) =>
				route.fulfill({ contentType: 'text/html', body: '<!doctype html><body></body>' })
			);
			await page.goto('/vanilla.html');
			// A browser can load a static manifest and reuse it across value changes.
			const requested = [];
			await page.route('**/art/**', (route) => {
				const file = new URL(route.request().url()).pathname.split('/').pop();
				requested.push(file);
				if (file === 'set.json')
					return route.fulfill({
						json: {
							version: 1,
							files: ['red.svg', 'blue.svg'],
							layers: [
								{ name: 'Left', hashByte: 0 },
								{ name: 'Right', hashByte: 0 }
							]
						}
					});
				return route.fulfill({
					contentType: 'image/svg+xml',
					body: `<svg><circle fill="${file.split('.')[0]}"/></svg>`
				});
			});
			const colours = await page.evaluate(async () => {
				const { createRobot } = await import('/vanilla.js');
				const { loadSvgSet } = await import('/svg-set.js');
				const kind = await loadSvgSet('./art/set.json');
				const avatar = createRobot(globalThis.document.body, { kind, value: 'a' });
				const inspect = () =>
					Array.from(avatar.svg.querySelectorAll('svg circle'), (node) =>
						node.getAttribute('fill')
					);
				const initial = inspect();
				avatar.setValue('b');
				const updated = inspect();
				avatar.destroy();
				return [initial, updated];
			});
			assert.deepEqual(colours, [
				['blue', 'blue'],
				['red', 'red']
			]);
			assert.deepEqual(requested.sort(), ['blue.svg', 'red.svg', 'set.json']);
			// Check motion inside a real nested SVG, independently of the stop target.
			const custom = await page.evaluateHandle(async () => {
				const { createRobot } = await import('/vanilla.js');
				const { createSvgSet } = await import('/svg-set.js');
				const kind = createSvgSet([
					['<svg><circle r="80" fill="blue"/></svg>', '<svg><circle r="80" fill="red"/></svg>'],
					[
						`<svg viewBox="0 0 24 24"><g>
						<animateTransform attributeName="transform" type="translate"
							values="0 0;2 0;0 0" dur="2s" begin="0s" repeatCount="indefinite"/>
						<rect x="4" y="4" width="12" height="12"/>
					</g></svg>`
					]
				]);
				return createRobot(globalThis.document.body, {
					kind,
					value: 'hello',
					controlId: 'custom',
					clickable: true
				});
			});
			const moving = (active) =>
				page.waitForFunction((active) => {
					const layer = globalThis.document.querySelector('#custom > svg > g');
					return layer.transform.animVal.numberOfItems > 0 === active;
				}, active);
			await moving(false);
			await page.locator('#custom').click();
			await moving(true);
			await custom.evaluate((avatar) => {
				avatar.setValue('worker-01');
				avatar.setSeason('spring');
				avatar.setBackground('dark');
			});
			assert.equal(await page.locator('#custom circle').getAttribute('fill'), 'red');
			assert.equal(await page.locator('#custom [data-season]').count(), 0);
			await moving(true);
			await custom.evaluate((avatar) => avatar.stop());
			await moving(false);
			await custom.evaluate((avatar) => avatar.start());
			await moving(true);
			await custom.evaluate((avatar) => {
				avatar.setValue('hello');
				avatar.stop();
			});
			await running('custom', false);
			await moving(false);
			await custom.evaluate((avatar) => {
				avatar.setValue('worker-01');
				avatar.start();
			});
			await running('custom', true);
			await moving(true);
			await page.locator('#custom').click();
			await moving(false);
			await custom.evaluate((avatar) => avatar.destroy());
			const defaults = await page.evaluate(async (kinds) => {
				const { createRobot } = await import('/vanilla.js');
				return kinds.map((kind) => {
					const avatar = createRobot(globalThis.document.body, { kind });
					const panel = avatar.svg.querySelector('.avatar-backdrop');
					const display = globalThis.getComputedStyle(panel).display;
					avatar.destroy();
					return display;
				});
			}, kinds);
			assert.deepEqual(defaults, Array(kinds.length).fill('none'));
			// Seek across a full cycle and into the next lift without waiting on wall time.
			const armCycles = await page.evaluate(async () => {
				const { createRobot } = await import('/vanilla.js');
				return Array.from({ length: 10 }, (_, index) => {
					const avatar = createRobot(globalThis.document.body, {
						kind: 'ninja',
						index,
						startOnLoad: true,
						season: 'none'
					});
					const { svg } = avatar;
					svg.pauseAnimations();
					const cycle = svg.querySelector('.ninja_arm > animateTransform').getSimpleDuration();
					const parts = svg.querySelectorAll('.ninja_glove, .ninja_weapon');
					const bottom = svg.getBoundingClientRect().bottom;
					const frames = [0.25, 0.85, 1.25].map((phase) => {
						svg.setCurrentTime(cycle * phase);
						return Array.from(parts, (part) => part.getBoundingClientRect().top < bottom);
					});
					avatar.destroy();
					return { cycle, frames };
				});
			});
			assert.equal(new Set(armCycles.map(({ cycle }) => cycle)).size, 10);
			for (const { frames } of armCycles)
				assert.deepEqual(frames, [
					[true, true],
					[false, false],
					[true, true]
				]);
			// Check preset indexes against the Svelte gallery using the shipped entry point.
			const vanillaPresets = await page.evaluate(async (kinds) => {
				const { createRobot } = await import('/vanilla.js');
				const result = {};
				for (const kind of kinds) {
					result[kind] = Array.from({ length: 10 }, (_, index) => {
						const avatar = createRobot(globalThis.document.body, { kind, index });
						const form = avatar.svg.querySelector(':scope > .' + kind)?.dataset.form;
						avatar.destroy();
						return form;
					});
				}
				return result;
			}, Object.keys(sveltePresets));
			assert.deepEqual(vanillaPresets, sveltePresets);
			// Background changes recolor the actual surfaces, not just the panel.
			const echoPaint = await page.evaluate(async () => {
				const { createRobot } = await import('/vanilla.js');
				const avatar = createRobot(globalThis.document.body, {
					kind: 'echo-stack',
					index: 0,
					startOnLoad: true,
					autoSeason: false
				});
				const { svg } = avatar;
				const rim = svg.querySelector('.echo-surfaces path');
				const marker = svg.querySelector('.echo-surfaces use');
				svg.pauseAnimations();
				svg.setCurrentTime(2.3);
				const frames = ['dark', 'light', 'transparent', 'dark'].map((mode) => {
					avatar.setBackground(mode);
					const style = globalThis.getComputedStyle(rim);
					return {
						stroke: style.stroke,
						fill: style.fill,
						packet: globalThis.getComputedStyle(marker).stroke,
						length: rim.getTotalLength()
					};
				});
				avatar.destroy();
				return frames;
			});
			assert.deepEqual(echoPaint[0], echoPaint[3]);
			assert.equal(new Set(echoPaint.map((frame) => frame.length)).size, 1);
			for (const key of ['stroke', 'fill', 'packet'])
				assert.equal(new Set(echoPaint.map((frame) => frame[key])).size, 3);
			// The caliper reticle sits over the page, while the lens sits on dark metal.
			// Compare one exact frame across themes. The glass and moving jaws stay put.
			const instrumentPaint = await page.evaluate(async () => {
				const { createRobot } = await import('/vanilla.js');
				const avatar = createRobot(globalThis.document.body, {
					kind: 'kinetic-instruments',
					index: 0,
					autoSeason: false,
					startOnLoad: true
				});
				const art = avatar.svg.querySelector('.kinetic-instruments');
				const motion = art.querySelector('animateTransform');
				const marker = art.querySelector('path[d="M-16 0H16M0 -16V16"]');
				const glass = art.querySelector('radialGradient[id$="_lens"] stop[offset=".24"]');
				const halo = art.querySelector('.avatar-backdrop circle');
				avatar.svg.pauseAnimations();
				const jaw = () => motion.parentElement.getCTM().e;
				avatar.svg.setCurrentTime(0);
				const initial = jaw();
				avatar.svg.setCurrentTime(1);
				if (jaw() === initial) throw new Error('Caliper jaw did not move');
				const results = ['dark', 'light', 'transparent'].map((mode) => {
					avatar.setBackground(mode);
					if (!motion.isConnected) throw new Error('Instrument was replaced on theme change');
					return {
						stroke: globalThis.getComputedStyle(marker).stroke,
						glass: globalThis.getComputedStyle(glass).stopColor,
						halo: globalThis.getComputedStyle(halo).opacity,
						position: jaw()
					};
				});
				avatar.destroy();
				return results;
			});
			assert.equal(new Set(instrumentPaint.map((p) => p.stroke)).size, 3);
			assert.equal(new Set(instrumentPaint.map((p) => p.glass)).size, 1);
			assert.equal(new Set(instrumentPaint.map((p) => p.position)).size, 1);
			assert.ok(Number(instrumentPaint[0].halo) > Number(instrumentPaint[1].halo));
			// Exercise the documented text seeds and measure the animated paths,
			// independently of the outer group's rotation and the playback indicator.
			const latticeForms = await page.evaluate(async () => {
				const { createRobot } = await import('/vanilla.js');
				const seeds = [
					'Arlo',
					'Iris',
					'Jade',
					'Stella',
					'hello',
					'Nova',
					'Orion',
					'Lumen',
					'Vega',
					'Atlas'
				];
				return seeds.map((value) => {
					const avatar = createRobot(globalThis.document.body, {
						kind: 'light-lattice',
						value,
						autoSeason: false,
						startOnLoad: true
					});
					const { svg } = avatar;
					const art = svg.querySelector('.light-lattice');
					svg.pauseAnimations();
					const geometry = art.querySelector('animate[attributeName="d"]')?.parentNode;
					const signal = art.querySelector(
						'animate[attributeName="stroke-dashoffset"]'
					)?.parentNode;
					const sample = (time) => {
						svg.setCurrentTime(time);
						// Circuit tree sends pulses down fixed paths.
						if (!geometry) return globalThis.getComputedStyle(signal).strokeDashoffset;
						const point = geometry.getPointAtLength(geometry.getTotalLength() / 2);
						return [point.x, point.y].join(' ');
					};
					if (sample(0) === sample(0.83)) throw new Error('No motion for ' + value);
					// The relay's exposed signals adapt to the panel. Its edges stay
					// luminous against the same dark facets in every mode.
					if (art.dataset.form === 'Facet relay') {
						const colors = (mode) => {
							avatar.setBackground(mode);
							return [signal, geometry].map((el) => globalThis.getComputedStyle(el).stroke);
						};
						const modes = ['dark', 'light', 'transparent'].map(colors);
						if (new Set(modes.map(([stroke]) => stroke)).size !== 3)
							throw new Error('Signal contrast did not follow the background');
						if (new Set(modes.map(([, edge]) => edge)).size !== 1)
							throw new Error('Facet edges changed with the background');
					}
					avatar.destroy();
					return art.dataset.form;
				});
			});
			assert.deepEqual(latticeForms, sveltePresets['light-lattice']);
			// Compare the entire seeded SVG, including the scoped gradients and playback events.
			const grains = await page.evaluateHandle(async () => {
				const { createRobot } = await import('/vanilla.js');
				return createRobot(globalThis.document.body, {
					kind: 'grain-flow',
					value: 'hello',
					controlId: 'preview',
					clickable: true,
					autoSeason: false
				});
			});
			assert.ok(
				await grains.evaluate(
					(avatar, expected) => avatar.svg.firstElementChild.outerHTML === expected,
					svelteGrain
				)
			);
			const checkGrains = (moving) =>
				page.waitForFunction((moving) => {
					const motion = globalThis.document.querySelector('#preview .grain-flow animateTransform');
					return motion.parentNode.transform.animVal.numberOfItems > 0 === moving;
				}, moving);
			await checkGrains(false);
			await grains.evaluate((avatar) => avatar.start());
			await checkGrains(true);
			// A fixed panel overrides a conflicting host scheme. Transparent inherits
			// the scheme, and auto follows live host changes without resetting playback.
			const readPaint = (scheme, mode) =>
				grains.evaluate(
					(avatar, { scheme, mode }) => {
						const { svg } = avatar;
						svg.parentElement.style.colorScheme = scheme;
						if (mode) avatar.setBackground(mode);
						const style = (selector) => globalThis.getComputedStyle(svg.querySelector(selector));
						return {
							edge: style('path[stroke]').stroke,
							midtone: style('linearGradient stop:last-child').stopColor,
							accent: style('radialGradient stop').stopColor,
							start: svg.querySelector('animateMotion').getStartTime()
						};
					},
					{ scheme, mode }
				);
			const lightPaint = await readPaint('light');
			const darkPaint = await readPaint('dark');
			assert.notEqual(darkPaint.edge, lightPaint.edge);
			assert.notEqual(darkPaint.midtone, lightPaint.midtone);
			assert.equal(darkPaint.accent, lightPaint.accent);
			assert.equal(darkPaint.start, lightPaint.start);
			assert.deepEqual(await readPaint('dark', 'light'), lightPaint);
			assert.deepEqual(await readPaint('light', 'dark'), darkPaint);
			assert.deepEqual(await readPaint('light', 'auto'), lightPaint);
			await grains.evaluate(({ svg }) => (svg.parentElement.style.colorScheme = 'dark'));
			assert.deepEqual(await readPaint('dark'), darkPaint);
			assert.deepEqual(await readPaint('light', 'transparent'), lightPaint);
			await grains.evaluate(({ svg }) => svg.parentElement.style.removeProperty('color-scheme'));
			await page.waitForFunction(() => {
				const trail = globalThis.document.querySelector(
					'#preview .grain-flow animateMotion'
				).parentNode;
				return Number(globalThis.getComputedStyle(trail).opacity) > 0;
			});
			await grains.evaluate((avatar) => avatar.setValue('Sirocco'));
			await page.locator('#preview .grain-flow[data-form="Pyramid"]').waitFor();
			await checkGrains(true);
			await grains.evaluate((avatar) => avatar.stop());
			await checkGrains(false);
			await grains.evaluate((avatar) => avatar.destroy());
			const robots = await page.evaluateHandle(async () => {
				const { createRobot } = await import('/vanilla.js');
				return [
					createRobot(globalThis.document.body, {
						value: 'hello',
						clickable: true,
						width: 64,
						height: 64
					}),
					createRobot(globalThis.document.body, {
						value: 'hello',
						startOnLoad: true,
						autoSeason: false
					})
				];
			});
			const [first, second] = await robots.evaluate((items) => items.map((item) => item.svg.id));
			assert.notEqual(first, second);
			assert.equal(await page.locator('#' + first + ' > g[data-season="easter"]').count(), 1);
			assert.equal(await page.locator('#' + second + ' > g[data-season]').count(), 0);
			assert.equal(await page.locator('svg[color="#f6921e"]').count(), 2);
			await running(second, true);
			await page.locator('#' + first).click();
			await running(first, true);
			await robots.evaluate(([robot]) => robot.setValue('worker-01'));
			await page.locator('svg[color="#ed1d24"][width="64"]').waitFor();
			await running(first, true);
			await robots.evaluate(([robot]) => robot.toggle());
			await running(first, false);
			await running(second, true);
			// A replacement before the next SMIL frame must honor the most recent command.
			await robots.evaluate(([, robot]) => {
				robot.stop();
				robot.setValue('🤖');
			});
			await running(second, false);
			await robots.evaluate(([, robot]) => {
				robot.start();
				robot.setValue('hello');
			});
			await running(second, true);
			await robots.evaluate((items) => items.forEach((item) => item.destroy()));
			assert.equal(await page.locator('svg').count(), 0);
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

			// Start all before the Echo sample grid has been mounted. Firefox needs
			// to prepare its workers first, while WebKit starts the new SVGs on load.
			await page.goto('/?kind=echo-stack#gallery');
			await page.locator('#preview > .echo-stack').waitFor();
			assert.equal(await echoes.count(), 0);
			await page.getByRole('button', { name: 'Start all echo stacks' }).click();
			await stopEcho.waitFor();
			assert.equal(await page.locator('.samples [aria-pressed=true]').count(), 100);
			assert.equal(await page.locator('.samples canvas').count(), engine === firefox ? 100 : 0);
			await stopEcho.click();
			await running('sample_99', false);

			// A direct link should show the requested style without a manual switch.
			await page.goto('/?kind=grain-flow');
			await page.locator('#preview > .grain-flow').waitFor();
			assert.equal(await page.locator('.presets .grain-flow').count(), 10);

			// A single click must also start lazy samples on their first frame in WebKit.
			const startAll = page.getByRole('button', { name: 'Start all sand sculptures' });
			const stopAll = page.getByRole('button', { name: 'Stop all sand sculptures' });
			await startAll.click();
			await stopAll.waitFor();
			await running('sample_99', true);
			assert.equal(await page.locator('.samples [aria-pressed=true]').count(), 100);
			assert.equal(await page.locator('.tile .grain-flow .avatar-backdrop:visible').count(), 0);
			assert.deepEqual(await tileColors(), robotColors);
			await stopAll.click();
			await running('sample_99', false);
			assert.equal(await page.locator('.samples [aria-pressed=false]').count(), 100);
			await startAll.click();
			await stopAll.waitFor();
			await stopAll.click();
			await running('sample_0', false);

			// Opening the source file from disk used to leave every card blank.
			const offline = await browser.newPage({ offline: true });
			offline.setDefaultTimeout(5000);
			await offline.goto(new URL('../static/vanilla.html#grain-flow', import.meta.url).href);
			await offline.locator('#grain-flow .grain-flow[data-form="Pyramid"]').waitFor();
			assert.equal(await offline.locator('article svg').count(), kinds.length);
			await offline.getByLabel('Grain Flow name').fill('hello');
			await offline.locator('#grain-flow .grain-flow[data-form="Vortex"]').waitFor();
			await offline.locator('#background').selectOption('dark');
			await offline.locator('#grain-flow .avatar-backdrop').waitFor();
			await offline.close();
			console.log(engine.name(), 'passed');
		} finally {
			await browser.close();
		}
	}
} finally {
	await server.close();
}
