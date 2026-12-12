<script lang="ts">
	import ForkMe from '../component/ForkMe.svelte';
	import RobohashAnimatedSvg from '../lib/RobohashAnimatedSvg.svelte';

	type Robot = ReturnType<typeof RobohashAnimatedSvg>;
	let robot: Robot;
	let any_text = '';
	const variants: Robot[] = [];
	const samples: Robot[] = [];
	let previewRunning = true;
	let previewAutoplay = true;
	let variantRunning = Array<boolean>(10).fill(true);
	let sampleRunning = Array<boolean>(100).fill(false);
	$: allRunning = previewRunning && variantRunning.every(Boolean) && sampleRunning.every(Boolean);

	function toggleAll() {
		const action = allRunning ? 'stop' : 'start';
		for (const avatar of [robot, ...variants, ...samples]) avatar[action]();
	}
</script>

<ForkMe repo="mbracher/robohash-animated-svg-svelte" />

<h1>Robohash animated SVG</h1>
<p>Click the large robot or use the buttons below to control its animation.</p>

<RobohashAnimatedSvg
	width={500}
	height={500}
	value={any_text}
	controlId="preview"
	clickable
	startOnLoad={previewAutoplay}
	bind:this={robot}
	on:beginEvent={() => (previewRunning = true)}
	on:endEvent={() => (previewRunning = false)}
/>

<p>
	<button on:click={() => robot.start()}>Start animation</button>
	<button on:click={() => robot.stop()}>Stop animation</button>
</p>

<p>
	<label>
		Enter any text to change the robot
		<textarea
			maxlength="4096"
			bind:value={any_text}
			on:input={() => (previewAutoplay = previewRunning)}></textarea>
	</label>
</p>

<p>
	<strong>Click any robot</strong> to start or stop its animation. Each robot works independently.
</p>
<button type="button" on:click={toggleAll}>
	{allRunning ? 'Stop all robots' : 'Start all robots'}
</button>
<div>
	{#each variantRunning.keys() as i (i)}
		<RobohashAnimatedSvg
			width={200}
			height={200}
			index={i}
			controlId="variant_{i}"
			clickable
			startOnLoad
			bind:this={variants[i]}
			on:beginEvent={() => (variantRunning[i] = true)}
			on:endEvent={() => (variantRunning[i] = false)}
		/>
	{/each}
</div>
<div>
	{#each sampleRunning.keys() as i (i)}
		<RobohashAnimatedSvg
			width={100}
			height={100}
			value={i.toString()}
			clickable
			controlId="sample_{i}"
			bind:this={samples[i]}
			on:beginEvent={() => (sampleRunning[i] = true)}
			on:endEvent={() => (sampleRunning[i] = false)}
		/>
	{/each}
</div>
