# Robohash animated SVG for Svelte

Turn a username, account ID, or any text into an animated robot, knight or Market Maker avatar. The same text and avatar style always produce the same result. Use the [Svelte component](#svelte) or generate the same avatars with [vanilla JavaScript or TypeScript](#vanilla-javascript-and-typescript) without installing Svelte.

**One robot, any size.** The browser draws the robot as a vector graphic. The same SVG stays sharp from a 32 px chat avatar to a full-page illustration. Resizing it requires no new image request.

**No backend required.** The browser can generate and animate the entire robot on a static site. It hashes the text, assembles the SVG from parts bundled with the generator, and renders the avatar locally. The generator never sends the text to an image service.

![Blue robot](static/robot_01.svg) ![Orange robot](static/robot_05.svg) ![Purple robot](static/robot_07.svg)

[Try the Svelte demo](https://robohash-animated-svg-svelte.vercel.app/) · [Try the vanilla demo](https://robohash-animated-svg-svelte.vercel.app/vanilla.html) · [Browse all ten SVGs](static/)

## Svelte

Requires Svelte 5.60.2 or later in the 5.x series.

```bash
npm install robohash-animated-svg-svelte
```

Paste this into a Svelte component. Type in the field to change the robot, then click the robot to stop or restart its animation.

```svelte
<script>
	import { RobohashAnimatedSvg } from 'robohash-animated-svg-svelte';

	let name = $state('hello');
</script>

<label>Robot name <input bind:value={name} /></label>
<RobohashAnimatedSvg value={name} controlId="profile" startOnLoad clickable />
```

For a profile avatar, use a stable account ID as `value` so the robot stays the same when the user changes their display name.

### Market Makers

Use `kind="market-maker"` in Svelte or `createRobot(target, { kind: 'market-maker', value: 'hello' })` in JavaScript. The text determines the jacket pattern, contrasting sleeves, three-letter badge code and number, hairstyle, facial hair and accessories. Each trader raises a hand to signal a bid or offer while nodding, blinking and talking. The five poses are inspired by [Chicago trading pit signals](https://futures.stonex.com/futures-options-101/hand-signals). The ten presets show nine frame styles and one trader without glasses.

Both APIs also accept `avatarStyle` as an alias. When both are provided, `kind` takes precedence.

### Animated knights

Set `kind="knight"` for a knight with a swaying plume, blinking eyes and a moving visor. The same playback controls work for all three styles. Leave `value` empty and choose an `index` from 0 to 9 to preview the ten armor sets. With text, the generator mixes helmets, shoulder pieces, breastplates, crests, badges, metals and colors. Each helmet keeps its matching visor.

```svelte
<RobohashAnimatedSvg kind="knight" value="hello" controlId="knight" startOnLoad clickable />
```

With the vanilla JavaScript import, use `createRobot(target, { kind: 'knight', value: 'hello', startOnLoad: true })`.

### Resize with the layout

The default 300 × 300 pixels are just a starting size. To make the robot fill the available width, wrap it in a container and let CSS preserve its square proportions. Try resizing the browser window in the [live demo](https://robohash-animated-svg-svelte.vercel.app/).

```svelte
<div class="avatar">
	<RobohashAnimatedSvg value="hello" controlId="responsive" startOnLoad />
</div>

<style>
	.avatar > :global(svg) {
		display: block;
		width: 100%;
		height: auto;
	}
</style>
```

For a specific size, pass matching props such as `width={48} height={48}`.

### Props

| Prop          | Default   | What it does                                                                                                           |
| ------------- | --------- | ---------------------------------------------------------------------------------------------------------------------- |
| `value`       | `''`      | Selects the avatar from text. Case and whitespace matter.                                                              |
| `kind`        | `robot`   | Selects `robot`, `knight` or `market-maker`.                                                                           |
| `index`       | `-1`      | Selects a preset from `0` to `9` when `value` is empty. Defaults to a gray robot or the first preset for other styles. |
| `width`       | `300`     | Sets the SVG width in pixels.                                                                                          |
| `height`      | `300`     | Sets the SVG height in pixels.                                                                                         |
| `startOnLoad` | `false`   | Starts the animation as soon as the robot loads.                                                                       |
| `clickable`   | `false`   | Lets a click on the robot toggle playback.                                                                             |
| `controlId`   | Generated | Sets the SVG element ID used by the animation controls.                                                                |

**Optional server-side rendering:** Give each robot a unique, stable `controlId`, even when two robots share the same `value`. Start with a letter or underscore and use only letters, digits and underscores. For example, `profile` reserves `profile_play` and `profile_stop` for playback controls and `profile_fabric` for the jacket pattern. Client-only instances can use the generated ID.

### Show when a job is running

Use `bind:this` to control playback from your app. In this example, a server sends only `busy` and `idle` events to tell the robot when to move. The browser renders the robot. Replace `/events` and the event names with your own. The button also lets keyboard users toggle playback.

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

Calling `start()` again leaves the animation running uninterrupted. Calling `stop()` returns the robot to its resting pose. Use `toggle()` to switch between the two states.

**Upgrading from 0.0.x:** In 0.1.0, update the `value` prop instead of calling `change()`.

## Vanilla JavaScript and TypeScript

[Try the standalone demo](https://robohash-animated-svg-svelte.vercel.app/vanilla.html) or [view its HTML and JavaScript](static/vanilla.html). Change any of the three names and control each robot independently.

Install the same package with `npm install robohash-animated-svg-svelte`. The `/vanilla` entry includes TypeScript declarations and works without Svelte. Both APIs generate the same robot for the same text.

Add `<div id="team"></div>` to your page. Run this module after the container exists.

```js
import { createRobot } from 'robohash-animated-svg-svelte/vanilla';

const team = document.querySelector('#team');
if (team) {
	for (const value of ['Ada', 'Lin', 'Sam']) {
		createRobot(team, { value, width: 96, height: 96, clickable: true });
	}
}
```

Each call appends a robot with its own controls. Options match the [Svelte props](#props). TypeScript users can import the `RobotOptions` type from the same entry.

### Plain HTML with a browser module

Copy `node_modules/robohash-animated-svg-svelte/dist/vanilla.js` beside your HTML file and serve both files over HTTP. The module includes the artwork and hashing code. Type a name to change the avatar.

```html
<label>Robot name <input id="name" value="hello" /></label>
<div id="avatar"></div>
<button id="toggle">Toggle animation</button>

<script type="module">
	import { createRobot } from './vanilla.js';

	const input = document.querySelector('#name');
	const robot = createRobot(document.querySelector('#avatar'), {
		value: input.value,
		startOnLoad: true,
		clickable: true
	});
	input.addEventListener('input', () => robot.setValue(input.value));
	document.querySelector('#toggle').addEventListener('click', robot.toggle);
</script>
```

Use `robot.start()` and `robot.stop()` for explicit playback control. `robot.svg` is the inline SVG element. Call `robot.destroy()` to remove it.

### Fixed images without JavaScript

If you only need one of the [ten preset images](static/), save [robot_01.svg](static/robot_01.svg) beside your page. An image file always displays the same robot.

```html
<img src="robot_01.svg" width="120" height="120" alt="Blue robot avatar" />
```

## How it works

1. **Hash the text.** The generator computes a SHA-512 hash of each nonempty `value`. Try changing `hello` to `Hello` in the demo, then change it back.
2. **Choose the parts.** Separate sections of the hash select a color, body, face, eyes, mouth and accessory. Each has ten options, so different inputs can sometimes produce the same robot.
3. **Animate the layers.** SVG’s built-in animation system (SMIL) moves the head, eyes, mouth and accessories. The SVG handles timing and repetition without a JavaScript animation loop or CSS animations.

## Artwork and origins

Zikri Kader created the robots for [Robohash](https://github.com/e1ven/Robohash), the project behind [robohash.org](https://robohash.org/).

[Nimiq](https://github.com/nimiq/robohash) adapted the artwork to SVG and described the process in [a design post about identicons](https://medium.com/nimiq/devblog-2-identicons-be50dca91d55). This component uses SVG parts from [elapouya’s django-robohash-svg](https://github.com/elapouya/django-robohash-svg) and adds animation and playback controls.

The first robot animation was created by hand. The remaining animations were created with ChatGPT Codex using the GPT-6.3 Astra Medium model.

## Development

Use Node 24 LTS or Node 22.17+ on the 22.x line. From the repository root, install dependencies and start the demo.

```bash
npm ci
npm run dev
```

Run the checks and unit tests in a separate terminal.

```bash
npm run check
npm run lint
npm test
```

The browser suite builds the static demo and tests playback in Chromium, Firefox and WebKit.

```bash
npx playwright install chromium firefox webkit
npm run test:browser
```

Run `npm pack --dry-run` to inspect the package. The prepack script rebuilds `dist/`.

## Contribute

[Open an issue](https://github.com/mbracher/robohash-animated-svg-svelte/issues) to report a bug or suggest an improvement. For animation bugs, include your browser version and the steps to reproduce the problem.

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
