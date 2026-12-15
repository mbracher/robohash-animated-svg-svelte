<script lang="ts" context="module">
	let nextId = 0;
	function nextControlId() {
		return `robot_${++nextId}`;
	}
</script>

<script lang="ts">
	import { onMount } from 'svelte';
	import { localSeason, seasonalOverlay, type Season } from './season.js';
	import {
		backgroundStyle,
		defaultBackground,
		watchScheme,
		type AvatarBackground
	} from './background.js';
	import { avatarTiming } from './timing.js';
	import { avatarArtwork, type AvatarStyle } from './avatar.js';

	export let avatarStyle: AvatarStyle = 'robot';
	export let kind: AvatarStyle | undefined = undefined;
	export let background: AvatarBackground = defaultBackground;
	export let autoSeason = true;
	export let season: Season | undefined = undefined;
	export let width = 300;
	export let height = 300;
	export let value = '';
	export let index = -1;
	export let startOnLoad = false;
	export let controlId = nextControlId();
	export let clickable = false;

	let mounted = false;
	let scheme: AvatarBackground = 'dark';
	let stopWatching: (() => void) | undefined;
	onMount(() => {
		mounted = true;
		return () => stopWatching?.();
	});
	$: activeSeason =
		season === undefined && mounted && autoSeason ? localSeason() : (season ?? 'none');

	let svg: SVGSVGElement;
	let running: SVGRectElement;

	function followTheme(enabled: boolean) {
		stopWatching?.();
		stopWatching = enabled ? watchScheme(svg, (next) => (scheme = next)) : undefined;
	}
	$: if (mounted) followTheme(background === 'auto');
	$: panel = background === 'auto' ? scheme : background;

	// The host only signals activity. SVG owns the timeline, including click controls.
	export function start() {
		svg.dispatchEvent(new Event('robotstart'));
	}

	export function stop() {
		svg.dispatchEvent(new Event('robotstop'));
	}

	export function toggle() {
		if (isRunning()) stop();
		else start();
	}

	// A newly inserted decoration joins the current playback state.
	function isRunning() {
		return getComputedStyle(running).visibility === 'visible';
	}
	$: decoration =
		activeSeason === 'none'
			? ''
			: seasonalOverlay(
					activeSeason,
					kind ?? avatarStyle,
					value,
					index,
					avatarTiming(controlId, mounted && running ? isRunning() : startOnLoad, clickable)
				);
	$: timing = avatarTiming(controlId, startOnLoad, clickable);
	$: artwork = avatarArtwork(
		kind ?? avatarStyle,
		value,
		index,
		timing.begin,
		timing.end,
		controlId
	);
</script>

<svg
	bind:this={svg}
	id={controlId}
	xmlns="http://www.w3.org/2000/svg"
	viewBox="0 0 300 300"
	{width}
	{height}
	color={artwork.color}
	style={backgroundStyle(kind ?? avatarStyle, panel)}
>
	<!-- Artwork comes from built-ins or trusted SVG sets. The seed is never interpolated. -->
	<!-- eslint-disable svelte/no-at-html-tags -->
	{@html artwork.markup}
	{@html decoration}
	<!-- eslint-enable svelte/no-at-html-tags -->
	<!-- The stop target covers play only while the SVG timeline is running. -->
	<g fill="transparent" cursor="pointer" pointer-events={clickable ? 'visiblePainted' : 'none'}>
		{#if clickable}
			<rect id="{controlId}_play" width="300" height="300"><title>Start animation</title></rect>
		{/if}
		<rect bind:this={running} id="{controlId}_stop" width="300" height="300" visibility="hidden">
			<title>Stop animation</title>
			<set
				begin={timing.begin}
				end={timing.end}
				attributeName="visibility"
				to="visible"
				restart="whenNotActive"
				dur="indefinite"
				on:beginEvent
				on:endEvent
			/>
		</rect>
	</g>
</svg>
