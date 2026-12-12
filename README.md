# Robohash animated SVG for Svelte

Generate a robot avatar from any text. The same text selects the same parts and color. All ten eye, mouth and accessory designs animate using SVG SMIL. The SVG handles movement, timing, repetition and optional click controls without scripts or CSS animations.

![Animated gray robot](robot.svg)

[Demo](https://robohash-animated-svg-svelte.vercel.app/) · [Standalone SVG examples](static/)

## Svelte

Version 0.1.0 requires Svelte 5.60.2 or later in the 5.x series. When migrating from 0.0.x, update the `value` prop instead of calling `change()`. The `start()`, `stop()` and `toggle()` methods remain available through `bind:this`.

```bash
npm install robohash-animated-svg-svelte
```

This example connects a robot to a server-sent event stream. Replace `/events` and the event names with your application's endpoint and events.

```svelte
<script lang="ts">
	import { onMount } from 'svelte';
	import { RobohashAnimatedSvg } from 'robohash-animated-svg-svelte';

	let robot: ReturnType<typeof RobohashAnimatedSvg>;

	onMount(() => {
		const events = new EventSource('/events');
		events.addEventListener('busy', () => robot.start());
		events.addEventListener('idle', () => robot.stop());
		return () => events.close();
	});
</script>

<RobohashAnimatedSvg bind:this={robot} controlId="worker" value="worker-01" />
<button on:click={() => robot.toggle()}>Toggle animation</button>
```

The component starts idle. Set `startOnLoad` to play immediately or `clickable` to let a click on the robot toggle playback. Repeated starts leave a running animation alone. Stopping returns the robot to its resting pose.

Use a unique, stable `controlId` for each server-rendered robot. Use letters, digits and underscores, starting with a letter or underscore. Reserve the corresponding `_play` and `_stop` IDs for the SVG controls. Client-only instances can use the generated ID. To preview a specific set of parts, omit `value` and set `index` from 0 to 9.

## Plain HTML

Copy [robot_01.svg](static/robot_01.svg) or another numbered file into your page as inline SVG. The files autoplay and support click controls using SVG alone. Firefox freezes the SVG timeline when JavaScript is disabled globally. A page policy of `script-src 'none'` still allows SVG playback in Firefox. To start idle, remove the `0s;` prefix from every `begin` attribute. If you reuse a file on the same page, replace every occurrence of its ID prefix (such as `robot_01`) in each copy with a unique prefix.

The host can dispatch events directly on the inline SVG from any backend event handler.

```js
const robot = document.getElementById('robot_01');
robot.dispatchEvent(new Event('robotstart'));

// When the work finishes
robot.dispatchEvent(new Event('robotstop'));
```

For autoplay alone, use `<img src="/robot_01.svg" alt="Robot">`. An image element isolates its SVG, so the page cannot send events to the robot inside it.

## References

[Robohash](https://robohash.org/) robots created by Zikri Kader

Svg version of robots came from [elapouya django-robohash-svg](https://github.com/elapouya/django-robohash-svg).

Origin of the svg robots is [nimiq](https://github.com/nimiq/robohash) who also wrote this [design blog post](https://medium.com/nimiq/devblog-2-identicons-be50dca91d55).

## Development

Use Node 24 LTS (minimum 22.17 on the Node 22 line). Run `npm ci`, then `npm run check`, `npm run lint` and `npm test`. For the browser suite, install the test browsers with `npx playwright install chromium firefox webkit` and run `npm run test:browser`. This builds the static demo and tests playback in all three engines.

Run `npm pack --dry-run` from the repository root to inspect the package. The prepack script rebuilds `dist/`. The legacy `package/` directory is no longer used.

## Contribute

If you have suggestions for how this app could be improved, or want to report a bug, open an issue! We'd love all and any contributions.

## License

Licensed under either of

- Apache License, Version 2.0 ([LICENSE-APACHE](LICENSE-APACHE) or
  http://www.apache.org/licenses/LICENSE-2.0)
- MIT license ([LICENSE-MIT](LICENSE-MIT) or http://opensource.org/licenses/MIT)

at your option.

### Contribution

Unless you explicitly state otherwise, any contribution intentionally submitted for inclusion in the
work by you, as defined in the Apache-2.0 license, shall be dual licensed as above, without any
additional terms or conditions.
