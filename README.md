# Robohash animated SVG for Svelte

Turn a username, account ID, or any text into an animated robot avatar. The same text always produces the same robot.

**One robot, any size.** The browser draws the robot as a vector graphic. The same SVG stays sharp from a 32 px chat avatar to a full-page illustration. Resizing it requires no new image request.

**No backend required.** The browser can generate and animate the entire robot on a static site. It hashes the text, assembles the SVG from parts bundled with the component, and renders the avatar locally. The component never sends the text to an image service.

![Blue robot](static/robot_01.svg) ![Orange robot](static/robot_05.svg) ![Purple robot](static/robot_07.svg)

[Try the live demo](https://robohash-animated-svg-svelte.vercel.app/) · [Use in Svelte](#svelte) · [Use in plain HTML](#plain-html) · [Browse all ten SVGs](static/)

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

| Prop          | Default   | What it does                                                                            |
| ------------- | --------- | --------------------------------------------------------------------------------------- |
| `value`       | `''`      | Selects the robot from text. Case and whitespace matter.                                |
| `index`       | `-1`      | Selects a preset from `0` to `9` when `value` is empty. The default shows a gray robot. |
| `width`       | `300`     | Sets the SVG width in pixels.                                                           |
| `height`      | `300`     | Sets the SVG height in pixels.                                                          |
| `startOnLoad` | `false`   | Starts the animation as soon as the robot loads.                                        |
| `clickable`   | `false`   | Lets a click on the robot toggle playback.                                              |
| `controlId`   | Generated | Sets the SVG element ID used by the animation controls.                                 |

**Optional server-side rendering:** Give each robot a unique, stable `controlId`, even when two robots share the same `value`. Start with a letter or underscore and use only letters, digits and underscores. For example, `profile` reserves `profile_play` and `profile_stop` for playback controls. Client-only instances can use the generated ID.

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

## Plain HTML

For an autoplaying avatar, save [robot_01.svg](static/robot_01.svg) next to your HTML file and include it as an image. Each [numbered SVG](static/) contains a fixed robot.

```html
<img src="robot_01.svg" width="120" height="120" alt="Blue robot avatar" />
```

### Control an inline SVG

For click controls or playback from your app, paste the contents of the SVG file directly into your HTML. An `<img>` isolates the SVG from page events.

- To start idle, remove the `0s;` prefix from every `begin` attribute.
- To reuse a file on the same page, give each copy a unique prefix. Replace every occurrence of `robot_01` in the copy, including references inside animation attributes.

Dispatch events on the inline SVG when work starts and finishes.

```js
const robot = document.getElementById('robot_01');
robot.dispatchEvent(new Event('robotstart'));

// When the work finishes
robot.dispatchEvent(new Event('robotstop'));
```

Firefox freezes the SVG timeline when JavaScript is disabled globally. A page policy of `script-src 'none'` still allows SVG playback in Firefox.

## How it works

1. **Hash the text.** The component computes a SHA-512 hash of each nonempty `value`. Try changing `hello` to `Hello` in the demo, then change it back.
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
