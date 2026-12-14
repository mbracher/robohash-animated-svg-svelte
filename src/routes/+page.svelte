<script lang="ts">
	import { asset } from '$app/paths';
	import { echoGallery } from './echo-gallery.js';
	import { defaultBackground, watchScheme, type AvatarBackground } from '../lib/background.js';
	import { forms, isAbstract, isSciFi } from '../lib/abstract/design.js';
	import { onDestroy, onMount, tick } from 'svelte';
	import RobohashAnimatedSvg from '../lib/RobohashAnimatedSvg.svelte';

	import { seasons, labels } from '../demo-season.js';
	import { localSeason, type Season } from '../lib/season.js';
	let automatic: Season = 'none';
	let choice: Season | 'auto' = 'auto';
	$: season = choice === 'auto' ? automatic : choice;
	$: autoSeason = choice !== 'none';
	$: override = choice === 'auto' || choice === 'none' ? undefined : choice;

	type Robot = ReturnType<typeof RobohashAnimatedSvg>;
	let robot: Robot;
	let seed = 'hello';
	const modes = ['auto', 'dark', 'light', 'transparent'] as const;
	let background: AvatarBackground = defaultBackground;
	let generator: HTMLElement;
	let scheme: 'light' | 'dark' = 'dark';
	const kinds = [
		'robot',
		'knight',
		'market-maker',
		'ninja',
		'molecular',
		'mechanical',
		'dataflow',
		'holographic-core',
		'bioluminescence',
		'signal-scope',
		'pigment-drift',
		'light-lattice',
		'heat-field',
		'kinetic-instruments',
		'grain-flow',
		'echo-stack'
	] as const;
	let kind: (typeof kinds)[number] = 'robot';
	const names = {
		robot: 'Robot',
		knight: 'Knight',
		ninja: 'Ninja',
		'market-maker': 'Market Maker',
		molecular: 'Molecular',
		mechanical: 'Mechanical',
		dataflow: 'Dataflow',
		'holographic-core': 'Holographic core',
		bioluminescence: 'Bioluminescence',
		'signal-scope': 'Signal scope',
		'pigment-drift': 'Pigment Drift',
		'light-lattice': 'Light lattice',
		'heat-field': 'Heat field',
		'kinetic-instruments': 'Kinetic Instruments',
		'grain-flow': 'Grain Flow',
		'echo-stack': 'Echo stack'
	};
	const nouns = {
		robot: 'robot',
		knight: 'knight',
		ninja: 'ninja',
		'market-maker': 'Market Maker',
		molecular: 'molecule',
		mechanical: 'machine',
		dataflow: 'dataflow',
		'holographic-core': 'holographic core',
		bioluminescence: 'light bloom',
		'signal-scope': 'signal scope',
		'pigment-drift': 'Pigment Drift',
		'light-lattice': 'light lattice',
		'heat-field': 'heat field',
		'kinetic-instruments': 'kinetic instrument',
		'grain-flow': 'sand sculpture',
		'echo-stack': 'echo stack'
	};
	const parts = {
		robot: 'a color, body, face, eyes, mouth and accessory',
		'market-maker': 'a jacket pattern, hand signal, facial hair, glasses and floor badge',
		knight: 'a helmet with a matching visor, metal finish, plume and badge',
		ninja: 'a hood, headband, crest, expression, mask, jacket pattern and weapon',
		molecular: 'a structure, atom count, thickness, atom shape, viewing angle and colors',
		mechanical: 'a mechanism, moving parts, build, viewing angle and colors',
		dataflow: 'a layout, component count, processor shape, viewing angle and colors',
		'holographic-core':
			'a projection, density, input and output channels, center shape and two colors',
		bioluminescence: 'a growth pattern, density, input and output channels, nucleus and two colors',
		'signal-scope':
			'a display, trace density, input and output channels, center shape and two colors',
		'pigment-drift': 'a form, structure, brush pattern and weight, pose and two ink colors',
		'light-lattice': 'a form, density, layout, node design and two colors',
		'heat-field': 'a surface, structure, heat distribution, angle and two color ranges',
		'kinetic-instruments':
			'an instrument, frame, moving parts, pose, metal finishes and light color',
		'grain-flow': 'a form, its construction, grain layers, proportions, tilt and two colors',
		'echo-stack':
			'a surface, layer count and spacing, profile, tilt, color family, shade and accent'
	};
	const movements = {
		robot: 'a head tilt to a blinking eye',
		'market-maker': 'a trader’s raised hand to a blink',
		knight: 'a swaying plume to a moving visor',
		ninja: 'a quick sideways glance to a gloved hand rising and falling',
		molecular: 'rotating molecular bonds to twisting strands',
		mechanical: 'meshing gears to reciprocating pistons',
		dataflow: 'packets splitting across workers to layers stacking into a batch',
		'holographic-core': 'rotating projections to the central processing pulse',
		bioluminescence: 'pulsing filaments to rippling membranes',
		'signal-scope': 'sweeping beams to traveling waveforms',
		'pigment-drift': 'unfurling brushstrokes to streams of ink merging',
		'light-lattice': 'rising towers to folding surfaces',
		'heat-field': 'turning thermal surfaces to sweeping scans',
		'kinetic-instruments': 'sliding calipers to spinning gyroscopes',
		'grain-flow': 'windblown ridges to sand climbing a rotating pyramid',
		'echo-stack': 'turning cross sections to waves of light'
	};
	$: panel = background === 'auto' ? scheme : background;
	$: singular = nouns[kind];
	$: article = kind === 'echo-stack' ? 'an' : 'a';
	$: formNames = isAbstract(kind) ? forms[kind] : undefined;
	let variantAutoplay = Array<boolean>(10).fill(true);
	let sampleAutoplay = Array<boolean>(100).fill(false);
	function selectKind(next: typeof kind) {
		if (next === kind) return;
		previewAutoplay = previewRunning;
		variantAutoplay = [...variantRunning];
		sampleAutoplay = [...sampleRunning];
		kind = next;
	}
	const variants: Robot[] = [];
	const samples: Robot[] = [];
	let previewRunning = true;
	let previewAutoplay = true;
	let variantRunning = Array<boolean>(10).fill(true);
	let sampleRunning = Array<boolean>(100).fill(false);
	$: allRunning = previewRunning && variantRunning.every(Boolean) && sampleRunning.every(Boolean);

	let more: HTMLDetailsElement;
	let showSamples = false;
	let grid: HTMLElement;
	let batch: ReturnType<typeof echoGallery> | undefined;
	let preparing = false;
	let batchSupported = false;
	function useBatch(active: boolean) {
		if (active) batch ??= echoGallery(grid, sampleRunning, () => panel, preparing);
		else {
			batch?.destroy();
			batch = undefined;
		}
	}
	$: useBatch(
		batchSupported &&
			kind === 'echo-stack' &&
			grid?.isConnected &&
			(preparing || sampleRunning.filter(Boolean).length >= 16)
	);
	onDestroy(() => batch?.destroy());
	async function toggleAll() {
		// In Firefox, prepare the first sheet before starting the SVG clocks.
		preparing = !allRunning && batchSupported && kind === 'echo-stack';
		const autoplaySamples = !showSamples && formNames !== undefined && !preparing;
		if (!allRunning) {
			// WebKit can miss start events dispatched before a new SVG's first frame.
			// Start lazy samples on their own timeline and signal only mounted avatars.
			if (autoplaySamples) sampleAutoplay = Array<boolean>(sampleRunning.length).fill(true);
			more.open = true;
			showSamples = true;
			if (preparing) {
				await tick();
				useBatch(true);
				const current = batch;
				await current?.ready;
				if (current !== batch || kind !== 'echo-stack') {
					preparing = false;
					return;
				}
			}
		}
		const action = allRunning ? 'stop' : 'start';
		for (const avatar of [robot, ...variants]) avatar[action]();
		if (!autoplaySamples) {
			for (const avatar of samples) avatar[action]();
		}
	}
	$: if (allRunning || kind !== 'echo-stack') preparing = false;
	const repo = 'https://github.com/mbracher/robohash-animated-svg-svelte';

	onMount(() => {
		automatic = localSeason();
		const requested = new URLSearchParams(window.location.search).get('kind');
		const initial = kinds.find((option) => option === requested);
		if (initial) selectKind(initial);
		// The SVG fast path is quicker in Chromium and WebKit. Gecko spends
		// most of the gallery's frame time computing bounds for changing paths.
		batchSupported =
			navigator.userAgent.includes('Gecko/') &&
			typeof OffscreenCanvas !== 'undefined' &&
			typeof Worker !== 'undefined' &&
			!!OffscreenCanvas.prototype.transferToImageBitmap;
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
			previewAutoplay = false;
			if (kind === 'echo-stack') variantAutoplay = Array<boolean>(10).fill(false);
			for (const avatar of [robot, ...variants]) avatar.stop();
		}
		return watchScheme(generator, (next) => (scheme = next));
	});

	function shuffle() {
		previewAutoplay = previewRunning;
		seed = kind + '-' + Math.random().toString(36).slice(2, 8);
	}
</script>

<svelte:head>
	<link rel="stylesheet" href={asset('season.css')} />
	<title>Robohash | Animated SVG avatars</title>
	<meta
		name="description"
		content="Turn text into an animated character, molecule, machine, dataflow or sand sculpture in your browser. Try the generator and learn how to use Robohash in Svelte, JavaScript or TypeScript."
	/>
</svelte:head>

<header>
	<a class="brand" href="#generator">
		<svg
			width="40"
			height="40"
			viewBox="0 0 40 40"
			fill="#ad99ff"
			stroke="currentColor"
			stroke-width="2.4"
			aria-hidden="true"
		>
			<path d="M20 6v8M2 21v7m36-7v7" /><circle cx="20" cy="5" r="3" />
			<rect x="5" y="12" width="30" height="23" rx="7" /><path
				d="M14 20v6m12-6v6"
				stroke-width="4"
				stroke-linecap="round"
			/>
		</svg>Robohash
	</a>
	<nav>
		<a href="#gallery">Gallery</a><a href="#how">How it works</a><a href="#usage">Usage</a><a
			href="#origins"
		>
			Origins
		</a>
	</nav>
	<a class="outline" href={repo}>GitHub <span aria-hidden="true">↗</span></a>
</header>
<main data-season={season}>
	<section id="generator" bind:this={generator}>
		<div class="intro">
			<h1 class:long={kind === 'market-maker' || kind === 'pigment-drift' || isSciFi(kind)}>
				Turn text into<br />{article} <em>{singular}.</em>
			</h1>
			<p>
				Choose a style and type any text. Your browser creates the same animated SVG avatar for the
				same style and text. No backend required.
			</p>
			<p class="versions">
				<a href="#usage">Use with Svelte</a> or
				<a href={asset('vanilla.html')} data-sveltekit-reload>
					try vanilla JavaScript / TypeScript
				</a>.
			</p>
			<div class="kinds" role="group" aria-label="Avatar style">
				{#each kinds as option (option)}
					<button
						class:wide={isAbstract(option)}
						aria-pressed={kind === option}
						on:click={() => selectKind(option)}
					>
						{names[option]}{isAbstract(option) ? '' : 's'}
					</button>
				{/each}
			</div>
			<div class="appearance">
				<div class="season">
					<label for="season">Season</label>
					<select id="season" bind:value={choice}>
						<option value="auto">Auto ({labels[automatic]})</option>
						{#each seasons as option (option)}
							<option value={option}>{labels[option]}</option>
						{/each}
					</select>
				</div>
				<div class="season">
					<label for="background">Background</label>
					<select id="background" autocomplete="off" bind:value={background}>
						{#each modes as mode (mode)}<option value={mode}>
								{mode === 'auto' ? `Auto (${scheme})` : mode[0].toUpperCase() + mode.slice(1)}
							</option>{/each}
					</select>
				</div>
			</div>
			<label for="seed">Your text</label>
			<div class="field">
				<textarea
					id="seed"
					rows="1"
					maxlength="4096"
					placeholder="Type anything…"
					bind:value={seed}
					on:input={() => (previewAutoplay = previewRunning)}></textarea>
				<button on:click={shuffle}>
					<svg
						width="19"
						height="19"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
						aria-hidden="true"
					>
						<path
							d="M3 6h2c6 0 8 12 14 12h3m-4-4 4 4-4 4M3 18h2q2 0 5-4m4-4q3-4 5-4h3m-4-4 4 4-4 4"
						/>
					</svg>Shuffle
				</button>
			</div>
			<div class="controls">
				<button class:primary={!previewRunning} on:click={() => robot.start()}>
					▶ Start animation
				</button>
				<button class:primary={previewRunning} on:click={() => robot.stop()}>
					■ Stop animation
				</button>
			</div>
		</div>
		<div class="stage">
			<div class="status" class:live={previewRunning}>
				{previewRunning ? 'Animating' : 'Stopped'}
			</div>
			<button
				class="portrait"
				aria-label="Toggle preview animation"
				aria-pressed={previewRunning}
				on:click|self={() => robot.toggle()}
			>
				<RobohashAnimatedSvg
					{kind}
					{autoSeason}
					season={override}
					{background}
					width={500}
					height={500}
					value={seed}
					controlId="preview"
					clickable
					startOnLoad={previewAutoplay}
					bind:this={robot}
					on:beginEvent={() => (previewRunning = true)}
					on:endEvent={() => (previewRunning = false)}
				/>
			</button>
		</div>
	</section>
	<section id="gallery" class:framed={panel !== 'transparent'} class:pale={panel === 'light'}>
		<div class="row">
			<div>
				<h2>{names[kind]} gallery</h2>
				<p>
					Click {article}
					{singular} to start or stop it. To use preset #01, omit <code>value</code> and set
					<code>index</code> to 0.
				</p>
			</div>
			<button class="outline" disabled={preparing} on:click={toggleAll}>
				{allRunning ? 'Stop all' : 'Start all'}
				{singular}s
			</button>
		</div>
		<div class="background-switch" role="group" aria-label="Gallery background">
			<span>Background</span>
			{#each modes as mode (mode)}
				<button aria-pressed={background === mode} on:click={() => (background = mode)}>
					<span aria-hidden="true" class="swatch {mode}"></span>
					{mode[0].toUpperCase() + mode.slice(1)}
				</button>
			{/each}
		</div>
		<div class="presets">
			{#each variantRunning.keys() as i (i)}
				<button
					class="tile"
					aria-label="Toggle preset {i + 1}"
					class:abstract={formNames}
					aria-pressed={variantRunning[i]}
					on:click|self={() => variants[i].toggle()}
				>
					<span>#{String(i + 1).padStart(2, '0')}</span><RobohashAnimatedSvg
						{kind}
						{autoSeason}
						season={override}
						{background}
						width={200}
						height={200}
						index={i}
						controlId="variant_{i}"
						clickable
						startOnLoad={variantAutoplay[i]}
						bind:this={variants[i]}
						on:beginEvent={() => (variantRunning[i] = true)}
						on:endEvent={() => (variantRunning[i] = false)}
					/>
					{#if formNames}<small>{formNames[i]}</small>{/if}
				</button>
			{/each}
		</div>
		<details
			bind:this={more}
			on:toggle={() => {
				if (more.open) showSamples = true;
			}}
		>
			<summary>Explore 100 more {singular}s</summary>
			<p>These {singular}s use the numbers 0 through 99 as text. Try one in the generator above.</p>
			{#if kind === 'echo-stack' && batchSupported}
				<p>
					For large groups, this gallery draws the moving layers in background workers using the
					same keyframes as the SVG.
				</p>
			{/if}
			{#if showSamples || !formNames}
				<div class="samples" bind:this={grid} class:grains={kind === 'grain-flow'}>
					{#each sampleRunning.keys() as i (i)}
						<button
							class="tile"
							aria-label="Toggle {singular} {i}"
							aria-pressed={sampleRunning[i]}
							on:click|self={() => samples[i].toggle()}
						>
							<span>{i}</span><RobohashAnimatedSvg
								{kind}
								{autoSeason}
								season={override}
								{background}
								width={100}
								height={100}
								value={i.toString()}
								clickable
								controlId="sample_{i}"
								startOnLoad={sampleAutoplay[i]}
								bind:this={samples[i]}
								on:beginEvent={() => (sampleRunning[i] = true)}
								on:endEvent={() => (sampleRunning[i] = false)}
							/>
						</button>
					{/each}
				</div>
			{/if}
		</details>
	</section>
	<section id="how">
		<h2>How it works</h2>
		<div class="steps">
			<article>
				<b>01</b>
				<h3>Hash the text</h3>
				<p>
					Your browser turns the text into a string of digits and letters using SHA-512. Try
					changing “hello” to “Hello”, then change it back.
				</p>
			</article>
			<article>
				<b>02</b>
				<h3>Assemble the {singular}</h3>
				<p>
					Different sections of the hash pick {parts[kind]}. Your browser assembles and renders the {singular}
					from bundled SVG parts without contacting robohash.org.
				</p>
			</article>
			<article>
				<b>03</b>
				<h3>Pure SVG animation (SMIL)</h3>
				<p>
					The SVG defines every movement, from {movements[kind]}. SMIL handles timing and repetition
					without a JavaScript animation loop or CSS animations. Click the {singular} to toggle playback.
				</p>
			</article>
		</div>
	</section>
	<section id="usage">
		<h2>Use it in your project</h2>
		<h3>Svelte 5</h3>
		<p>
			Robots are the default. Change the style above to update both code examples. Pass a stable
			user ID as <code>value</code> for a profile avatar. Give each avatar a unique
			<code>controlId</code> when rendering on the server.
		</p>
		<pre><code>npm install robohash-animated-svg-svelte</code></pre>
		<pre><code
				>{`\x3cscript>
  import { RobohashAnimatedSvg } from 'robohash-animated-svg-svelte';
\x3c/script>

<RobohashAnimatedSvg ${kind === 'robot' ? '' : `kind="${kind}" `}background="${background}" ${choice === 'auto' ? '' : !autoSeason ? 'autoSeason={false} ' : `season="${season}" `}value="hello" controlId="profile" startOnLoad clickable />`}</code
			></pre>
		<p>
			For a busy indicator, omit <code>startOnLoad</code> and use <code>bind:this</code> to call
			<code>start()</code>
			when a job begins and <code>stop()</code> when it finishes.
			<a href="https://github.com/mbracher/robohash-animated-svg-svelte#show-when-a-job-is-running">
				See the event stream example ↗
			</a>
		</p>
		<h3>One avatar, any size</h3>
		<p>
			Resize this window to see the preview scale. The browser draws the same SVG at any size, from
			a small chat avatar to a full-page illustration. It stays sharp without fetching a new image.
		</p>
		<p>
			Wrap the component in a div with the class <code>avatar</code> and add this rule to your Svelte
			styles.
		</p>
		<pre><code
				>.avatar &gt; :global(svg) &#123; display: block; width: 100%; height: auto; &#125;</code
			></pre>
		<h3>Vanilla JavaScript and TypeScript</h3>
		<p>
			Import <code>createRobot</code> from <code>/vanilla</code> for the same generator with
			TypeScript types. No Svelte installation is required.
			<a href={asset('vanilla.html')} data-sveltekit-reload>Try the standalone demo</a> or
			<a
				href="https://github.com/mbracher/robohash-animated-svg-svelte#vanilla-javascript-and-typescript"
			>
				read the JavaScript and TypeScript guide ↗
			</a>.
		</p>
		<pre><code
				>{`import { createRobot } from 'robohash-animated-svg-svelte/vanilla';

const avatar = createRobot(document.body, {
  ${kind === 'robot' ? '' : `kind: '${kind}',\n  `}background: '${background}',\n  ${choice === 'auto' ? '' : !autoSeason ? 'autoSeason: false,\n  ' : `season: '${season}',\n  `}value: 'hello',
  startOnLoad: true,
  clickable: true
});`}</code
			></pre>
		<p>
			Call <code>avatar.setValue(name)</code> to change the {singular} as someone types. The style and
			playback state stay the same.
			<a
				href="https://github.com/mbracher/robohash-animated-svg-svelte#plain-html-with-a-browser-module"
			>
				See the plain HTML example ↗
			</a>
		</p>
		<h3>Standalone robot SVGs</h3>
		<p>
			Download <a href={asset('robot_01.svg')} download>robot_01.svg</a> for an animated robot without
			JavaScript. The ten standalone files are robot presets. For the other styles, use either generator
			above.
		</p>
		<pre><code>&lt;img src="robot_01.svg" width="120" height="120" alt="Robot avatar"&gt;</code
			></pre>
		<a href="https://github.com/mbracher/robohash-animated-svg-svelte/tree/HEAD/static">
			Browse all ten robot SVGs ↗
		</a>
	</section>
	<section id="origins">
		<h2>Artwork and origins</h2>
		<p>
			Zikri Kader created the robot artwork for <a href="https://github.com/e1ven/Robohash">
				Robohash
			</a>. <a href="https://github.com/nimiq/robohash">Nimiq</a> adapted the robots to SVG and
			documented the process in
			<a href="https://medium.com/nimiq/devblog-2-identicons-be50dca91d55">
				a design post about identicons
			</a>.
		</p>
		<p>
			Both generators use robot parts from <a
				href="https://github.com/elapouya/django-robohash-svg"
			>
				django-robohash-svg
			</a> and add animation and playback controls. Knights, Market Makers and Ninjas have their own SVG
			artwork and use the same playback controls.
		</p>
		<a href="#generator">Back to the generator ↑</a>
	</section>
</main>

<style>
	:global(body) {
		margin: 0;
		background: #faf9f4;
		color: #19191c;
		font:
			16px/1.5 'Helvetica Neue',
			Arial,
			sans-serif;
	}
	* {
		box-sizing: border-box;
	}
	header,
	main {
		width: min(1120px, 90%);
		margin: auto;
	}
	header,
	nav,
	.row,
	.field,
	.controls,
	.brand,
	button,
	.outline,
	.status {
		display: flex;
		align-items: center;
		gap: 10px;
	}
	header,
	.row {
		justify-content: space-between;
	}
	header {
		height: 88px;
		border-bottom: 1px solid;
	}
	nav {
		gap: 32px;
		font-size: 15px;
		font-weight: 500;
	}
	a {
		color: inherit;
		text-underline-offset: 4px;
	}
	header a {
		text-decoration: none;
	}
	a:hover,
	summary:hover {
		color: #6341c7;
	}
	.brand {
		font-size: 26px;
		font-weight: 750;
		letter-spacing: -1.3px;
	}
	button,
	.outline {
		cursor: pointer;
		justify-content: center;
		color: inherit;
		background: transparent;
		font-family: inherit;
		font-weight: 600;
		font-size: 15px;
		border: 1.5px solid;
		border-radius: 10px;
		padding: 0 18px;
		min-height: 44px;
	}
	button:hover,
	.outline:hover {
		background: #e5ddff;
		color: #19191c;
	}
	section {
		padding: 52px 0;
		border-bottom: 1px solid;
	}
	#generator {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 6%;
		align-items: center;
		padding: 64px 0;
	}
	h1,
	h2,
	h3,
	p {
		margin: 0;
	}
	h1 {
		font-size: clamp(54px, 6.45vw, 82px);
		letter-spacing: -0.045em;
		line-height: 0.98;
		font-weight: 750;
	}
	em {
		font-style: normal;
		color: var(--ink, #7051cf);
	}
	p {
		color: #515155;
		max-width: 74ch;
		margin: 12px 0 20px;
		font-size: 17px;
		line-height: 1.6;
	}
	.intro p {
		max-width: 445px;
		margin: 22px 0 30px;
		font-size: 19px;
	}
	.intro p.versions {
		margin: -14px 0 24px;
		font-size: 16px;
	}
	.versions a:first-child {
		font-weight: 650;
	}
	label {
		font-weight: 600;
		font-size: 15px;
	}
	.field {
		background: white;
		border: 1.5px solid;
		border-radius: 13px;
		padding: 6px;
		margin: 8px 0 16px;
		max-width: 470px;
	}
	.field button,
	pre {
		background: #1b1b20;
		color: white;
		border: 0;
	}
	.field button:hover {
		background: #6442bf;
	}
	textarea {
		width: 100%;
		min-width: 0;
		resize: none;
		font: 18px/26px monospace;
		border: none;
		padding: 6px 10px;
	}
	h1.long {
		font-size: clamp(34px, 5.25vw, 66px);
	}
	@media (max-width: 760px) {
		h1.long {
			font-size: min(10.6vw, 66px);
		}
	}
	.kinds {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		max-width: 470px;
		margin-bottom: 16px;
		padding: 3px;
		border: 1.5px solid;
		border-radius: 13px;
	}
	.kinds button {
		padding: 4px;
		font-size: clamp(13px, 1.5vw, 15px);
		border: none;
		min-height: 36px;
		overflow-wrap: anywhere;
	}
	@media (min-width: 456px) and (max-width: 760px), (min-width: 981px) {
		.kinds {
			grid-template-columns: 1fr 1fr 1.25fr 0.75fr;
		}
		.kinds button.wide {
			grid-column: span 2;
		}
	}
	.appearance,
	.background-switch {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		column-gap: 18px;
	}
	.appearance {
		max-width: 470px;
		column-gap: 12px;
	}
	.appearance .season {
		flex: 1;
		min-width: 0;
		flex-direction: column;
		align-items: stretch;
		gap: 6px;
	}
	.appearance select {
		width: 100%;
	}
	@media (max-width: 390px) {
		.appearance select {
			padding: 0 4px;
			font-size: 14px;
		}
	}
	.background-switch {
		gap: 6px;
		margin: 0 0 20px;
		font-size: 15px;
		font-weight: 600;
	}
	.background-switch > span {
		margin-right: 6px;
	}
	.background-switch button {
		gap: 7px;
		min-height: 38px;
		padding: 5px 12px;
		border: 1.5px solid transparent;
	}
	.background-switch button[aria-pressed='true'] {
		background: white;
		border-color: currentColor;
	}
	.swatch {
		width: 16px;
		height: 16px;
		border-radius: 4px;
		background: #081427;
		border: 1px solid #19191c66;
	}
	.swatch.light {
		background: #eff6ff;
	}
	.swatch.auto {
		background: linear-gradient(135deg, #081427 50%, #eff6ff 50%);
	}
	.swatch.transparent {
		background: repeating-conic-gradient(#bcbcc5 0 25%, white 0 50%) 0 0/8px 8px;
	}
	@media (max-width: 620px) {
		.background-switch > span {
			width: 100%;
		}
		.background-switch {
			gap: 2px;
		}
		.background-switch button {
			font-size: 13px;
			padding: 5px 6px;
			gap: 4px;
		}
	}
	@media (max-width: 365px) {
		.background-switch .swatch {
			display: none;
		}
	}
	.framed .tile span {
		color: white;
		background: #091425d9;
		border-radius: 4px;
		padding: 2px 4px;
		z-index: 1;
	}
	.framed.pale .tile span {
		color: #19191c;
		background: #ffffffd9;
	}
	.framed .tile.abstract {
		padding: 0 0 8px;
		gap: 6px;
	}
	.kinds button[aria-pressed='true'] {
		background: #19191c;
		color: white;
	}
	label {
		display: block;
	}
	.controls {
		flex-wrap: wrap;
	}
	.controls button {
		border-color: transparent;
		color: #57575e;
	}
	.controls .primary {
		background: var(--wash, #c2b1ff);
		border-color: #19191c;
		color: #19191c;
	}
	.stage,
	.tile {
		position: relative;
		overflow: hidden;
		border: 1.5px solid;
		border-radius: 20px;
	}
	.stage {
		background:
			radial-gradient(#ac9dd5 1px, transparent 1.2px) center/18px 18px,
			var(--wash, #dcd4fa);
		box-shadow: 4px 5px;
	}
	.portrait,
	.tile {
		padding: 0;
		width: 100%;
	}
	.portrait,
	.portrait:hover {
		border: none;
		background: none;
	}
	.portrait:focus-visible {
		outline-offset: -6px;
	}
	.status,
	.tile span {
		position: absolute;
		top: 16px;
		left: 16px;
		font: 600 12px monospace;
		pointer-events: none;
	}
	.status {
		background: #faf9f4;
		border: 1px solid;
		padding: 7px 11px;
		border-radius: 24px;
		text-transform: uppercase;
		letter-spacing: 0.06em;
		gap: 7px;
	}
	.status:before {
		content: '';
		background: #ccc;
		border: 1px solid;
		width: 8px;
		height: 8px;
		border-radius: 50%;
	}
	.live:before {
		background: #63dd87;
	}
	button :global(svg[id]) {
		display: block;
		width: 100%;
		height: auto;
	}
	h2 {
		font-size: clamp(32px, 3.8vw, 46px);
		letter-spacing: -0.055em;
		line-height: 1.1;
	}
	h3 {
		font-size: 24px;
		letter-spacing: -0.04em;
		margin-top: 30px;
	}
	.row {
		margin-bottom: 26px;
	}
	.row p {
		margin: 8px 0 0;
	}
	.presets,
	.samples,
	.steps {
		display: grid;
		grid-template-columns: repeat(5, 1fr);
		gap: 16px;
	}
	.tile {
		border-radius: 14px;
		background: #d7e9ff;
	}
	.tile.abstract {
		flex-direction: column;
		gap: 0;
		padding: 8px 0 10px;
	}
	.tile.abstract small {
		pointer-events: none;
		font-size: clamp(12px, 1.25vw, 14px);
	}
	.tile:nth-child(5n + 2) {
		background: #ffdfbd;
	}
	.tile:nth-child(5n + 3) {
		background: #d6eed9;
	}
	.tile:nth-child(5n + 4) {
		background: #fcdae6;
	}
	.tile:nth-child(5n) {
		background: #faedac;
	}
	.tile:hover {
		box-shadow: 3px 4px;
	}
	.tile span {
		top: 10px;
		left: 10px;
	}
	.samples {
		grid-template-columns: repeat(10, 1fr);
		gap: 8px;
	}
	/* Reserve the tile while the browser skips painting distant rows. */
	.samples.grains .tile {
		aspect-ratio: 1;
		content-visibility: auto;
	}
	.samples :global(canvas) {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		pointer-events: none;
	}
	.samples :global(canvas + svg) {
		z-index: 0;
	}
	/* The worker paints the backdrop under the surfaces. The SVG keeps
	   its native marker, scale and seasonal overlays above the canvas. */
	.samples :global(canvas + svg .echo-stack) {
		--rh-frame: none;
	}
	.samples :global(canvas + svg .echo-surfaces) {
		display: none;
	}
	.samples span {
		font-size: 10px;
		top: 5px;
		left: 5px;
	}
	summary {
		cursor: pointer;
		padding: 24px 0 4px;
		font-weight: bold;
	}
	.steps {
		grid-template-columns: repeat(3, 1fr);
		gap: 4%;
		margin-top: 32px;
	}
	b {
		font: bold 18px monospace;
		color: #6341c7;
	}
	article h3 {
		margin-top: 8px;
	}
	pre {
		padding: 18px;
		border-radius: 10px;
		overflow: auto;
	}
	code {
		font-size: 15px;
	}
	#origins {
		border: 0;
	}
	@media (max-width: 900px) {
		#generator {
			gap: 24px;
		}
		.controls button {
			padding: 0 8px;
			font-size: 14px;
		}
		nav {
			gap: 16px;
		}
		.samples {
			grid-template-columns: repeat(5, 1fr);
		}
	}
	@media (max-width: 760px) {
		header {
			height: auto;
			flex-wrap: wrap;
			padding: 16px 0;
		}
		nav {
			order: 3;
			justify-content: space-between;
			width: 100%;
			font-size: 14px;
			gap: 4px;
		}
		#generator,
		.steps {
			grid-template-columns: 1fr;
			gap: 24px;
		}
		section,
		#generator {
			padding: 32px 0;
		}
		.intro p {
			font-size: 17px;
			margin: 14px 0;
		}
		.stage,
		.field {
			max-width: 470px;
			width: 100%;
		}
		.row {
			align-items: flex-start;
			flex-direction: column;
		}
		.presets {
			grid-template-columns: repeat(2, 1fr);
			gap: 10px;
		}
		.samples {
			grid-template-columns: repeat(3, 1fr);
		}
		.controls {
			gap: 2px;
		}
		.controls button {
			font-size: 13px;
		}
	}
</style>
