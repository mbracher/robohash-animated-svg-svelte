# Robohash animated SVG avatars for Svelte and JavaScript

Turn a username, account ID, or any text into an animated SVG avatar. Choose from [sixteen styles](#choose-a-style), with robots as the default. The same text and style produce the same avatar in [Svelte](#svelte) and [vanilla JavaScript or TypeScript](#vanilla-javascript-and-typescript).

![Blue robot](static/robot_01.svg) ![Knight](docs/knight.svg) ![Market Maker](docs/market-maker.svg) ![Ninja with a crescent headband](docs/ninja.svg)

![Molecular cluster](docs/molecular.svg) ![Planetary gears](docs/mechanical.svg) ![Dataflow feedback loop](docs/dataflow.svg) ![Grain Flow pyramid](docs/grain-flow.svg)

![Holographic core](docs/holographic-core.svg) ![Bioluminescence](docs/bioluminescence.svg) ![Signal scope](docs/signal-scope.svg) ![Light lattice, Facet relay](docs/light-lattice.svg)

![Pigment Drift, Tributaries](docs/pigment-drift.svg) ![Kinetic Instruments, Phase caliper](docs/kinetic-instruments.svg) ![Echo stack](docs/echo-stack.svg) ![Heat field, Thermal mass](docs/heat-field.svg)

[Try the Svelte demo](https://robohash-animated-svg-svelte.vercel.app/) · [Compare styles in vanilla JavaScript](https://robohash-animated-svg-svelte.vercel.app/vanilla.html) · [Browse the ten standalone robot SVGs](static/)

**Pure SVG animation (SMIL).** JavaScript builds the avatar from your text. The SVG defines every movement, its timing and repetition using SMIL (Synchronized Multimedia Integration Language). No JavaScript animation loop, CSS animations or additional animation libraries are required. Inline SVG handles autoplay and clicks directly. Your app can also start and stop playback.

**One avatar, any size.** The same SVG stays sharp from a 32 px chat avatar to a full-page illustration. Resizing it requires no new image request.

**No backend required.** The browser hashes the text, assembles the SVG from bundled parts and renders it locally. Both demos work on a static site without sending your text to an image service.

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

### Choose a style

Set `kind` in either API or omit it for the default robot. The values below follow the order of the images above.

- `robot`, `knight`, `market-maker`, `ninja`
- `molecular`, `mechanical`, `dataflow`, `grain-flow`
- `holographic-core`, `bioluminescence`, `signal-scope`, `light-lattice`
- `pigment-drift`, `kinetic-instruments`, `echo-stack`, `heat-field`

Use `value` to generate an avatar from text. To select a preset, omit `value` and set `index` from `0` to `9`. A nonempty `value` overrides `index`.

```svelte
<RobohashAnimatedSvg kind="knight" value="hello" controlId="guard" startOnLoad />
<RobohashAnimatedSvg
	kind="light-lattice"
	index={2}
	background="dark"
	controlId="lattice"
	startOnLoad
/>
```

### Avatar backgrounds

All sixteen styles default to `transparent`. The page shows through the SVG, and the avatar hides its panel and any grid, stars or halo. Choose `light` or `dark` for a fixed panel, or `auto` to follow the host app.

In `auto` mode, the avatar first checks for a fixed CSS `color-scheme` of `light` or `dark`. Otherwise it looks for the nearest ancestor with `data-theme="light"`, `data-theme="dark"`, the equivalent `data-bs-theme`, or a `.light` or `.dark` class. With no app setting, it follows the device’s `prefers-color-scheme`. Only `auto` uses a temporary dark panel during server rendering until the avatar mounts in the browser.

```svelte
<RobohashAnimatedSvg kind="robot" background="auto" value="Ember" startOnLoad />
```

Change the Svelte `background` prop or call `avatar.setBackground('auto')` in vanilla JavaScript to switch without restarting playback. Both entry points export the `AvatarBackground` type.

### Seasonal artwork

Both libraries enable `autoSeason` by default. Svelte checks the visitor’s local date after mounting, and vanilla JavaScript checks it when you create the avatar. Automatic artwork is omitted during server rendering. An explicit `season` always takes precedence, even if `autoSeason` is false. Choose `christmas`, `new-year`, `spring`, `easter` or `none`. Unknown values leave the avatar undecorated. Each style has its own SVG decorations. The text or preset also picks an animated detail, such as a bee, butterfly or ladybug in spring. These details follow the avatar’s play and stop controls. Changing the season preserves the underlying avatar and its animation timeline.

```svelte
<RobohashAnimatedSvg value="hello" autoSeason={false} />
<RobohashAnimatedSvg value="hello" kind="knight" season="spring" clickable />
```

```js
const avatar = createRobot(document.body, { value: 'hello', autoSeason: false });
avatar.setSeason('new-year');
avatar.setSeason('none');
```

Both demos start in **Auto** and use the browser’s local date at page load. Christmas runs December 1–26 and New Year runs December 27–January 5. Spring runs March through May, with Western Easter taking priority from Good Friday through Easter Monday (March 26–29 in 2027). Other dates show no decorations. Choose **None** or a specific season to override Auto. Both entry points export the `Season` type and `localSeason(date)` helper. To refresh a long-lived vanilla avatar, call `avatar.setSeason(localSeason())`.

### Resize with the layout

The default 300 × 300 pixels are just a starting size. To make the avatar fill the available width, wrap it in a container and let CSS preserve its square proportions. Try resizing the browser window in the [live demo](https://robohash-animated-svg-svelte.vercel.app/).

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

These props also work as options for `createRobot()`. Both entry points export the `AvatarKind` type. Both APIs accept `avatarStyle` as an alias for `kind`. If you supply both, `kind` wins.

| Prop          | Default       | What it does                                                                                                           |
| ------------- | ------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `value`       | `''`          | Selects the avatar from text. Case and whitespace matter.                                                              |
| `kind`        | `robot`       | Selects one of the [sixteen styles](#choose-a-style).                                                                  |
| `background`  | `transparent` | Sets the [avatar background](#avatar-backgrounds) to `auto`, `dark`, `light` or `transparent`.                         |
| `autoSeason`  | `true`        | Selects artwork by local date when no season is supplied.                                                              |
| `season`      | Unset         | Adds [seasonal artwork](#seasonal-artwork) to any style.                                                               |
| `index`       | `-1`          | Selects a preset from `0` to `9` when `value` is empty. Defaults to a gray robot or the first preset for other styles. |
| `width`       | `300`         | Sets the SVG width in pixels.                                                                                          |
| `height`      | `300`         | Sets the SVG height in pixels.                                                                                         |
| `startOnLoad` | `false`       | Starts the animation as soon as the avatar loads.                                                                      |
| `clickable`   | `false`       | Lets a click on the avatar toggle playback.                                                                            |
| `controlId`   | Generated     | Sets the SVG element ID used by the animation controls.                                                                |

For **server-side rendering**, give each avatar a unique, stable `controlId`, even when two avatars share the same `value`. Start with a letter or underscore and use only letters, digits and underscores. For example, `controlId="profile"` reserves `profile_play` and `profile_stop` for playback controls. Client-only instances can use the generated ID.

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

[Try the standalone demo](https://robohash-animated-svg-svelte.vercel.app/vanilla.html) or [view its HTML and JavaScript](static/vanilla.html). Change any of the sixteen names and control each avatar independently.

Install the same package with `npm install robohash-animated-svg-svelte`. The `/vanilla` entry includes TypeScript declarations and works without Svelte. The function is named `createRobot` for all sixteen styles.

Add `<div id="team"></div>` to your page. Run this module after the container exists.

```js
import { createRobot } from 'robohash-animated-svg-svelte/vanilla';

const team = document.querySelector('#team');
if (team) {
	const options = { value: 'hello', width: 96, height: 96, clickable: true };
	createRobot(team, options);
	createRobot(team, { ...options, kind: 'knight' });
}
```

Each call appends an avatar with independent controls. Options match the [Svelte props](#props). TypeScript users can import the `RobotOptions` type from the same entry.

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

Call `robot.setValue(text)` to update the artwork while keeping the style and playback state. Use `robot.start()` and `robot.stop()` for explicit playback control. `robot.svg` is the inline SVG element. Call `robot.destroy()` to remove it.

### Standalone robot SVGs without JavaScript

If you only need one of the [ten preset images](static/), save [robot_01.svg](static/robot_01.svg) beside your page. These files contain animated robots only. An `<img>` autoplays the animation. Paste the SVG markup directly into the page for click controls.

```html
<img src="robot_01.svg" width="120" height="120" alt="Blue robot avatar" />
```

## How it works

1. **Hash the text.** The generator computes a SHA-512 hash of each nonempty `value`. Try changing `hello` to `Hello` in the demo, then change it back.
2. **Choose the parts.** The selected [style](#choose-a-style) determines which parts are available. Sections of the hash pick the parts and colors. Different inputs can sometimes produce the same avatar.
3. **Animate the layers.** SMIL elements such as `<animate>` and `<animateTransform>` describe the motion. Their `begin` and `end` attributes connect playback to clicks and app events.

## Artwork and origins

Zikri Kader created the robots for [Robohash](https://github.com/e1ven/Robohash), the project behind [robohash.org](https://robohash.org/).

[Nimiq](https://github.com/nimiq/robohash) adapted the artwork to SVG and described the process in [a design post about identicons](https://medium.com/nimiq/devblog-2-identicons-be50dca91d55). The robot style uses SVG parts from [elapouya’s django-robohash-svg](https://github.com/elapouya/django-robohash-svg) and adds animation and playback controls.

The first robot animation was created by hand. The remaining robot animations were created with ChatGPT Codex using the GPT-6.3 Astra Medium model.

## Development

Use Node 24 LTS or Node 22.17+ on the 22.x line. From the repository root, install dependencies and start the demo.

```bash
npm ci
npm run dev
```

Open the local URL printed by Vite for the Svelte demo. Append `?kind=grain-flow` to start with Grain Flow, or `/vanilla.html#grain-flow` to jump to its card in the vanilla demo.

For offline use, run `npm run build` and open `build/vanilla.html` directly. This file includes the browser module and styles. Opening `static/vanilla.html` from disk redirects to the last build.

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
