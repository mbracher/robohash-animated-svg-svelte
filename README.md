# Robohash animated SVG avatars for Svelte and JavaScript

Turn a username, account ID, or any text into an animated SVG avatar. **Robots are the default.** Use `kind` to choose a character, molecular structure, machine, dataflow, [Pigment Drift](#pigment-drift), [light lattice](#light-lattice), [echo stack](#echo-stack), [heat field](#heat-field) or [Grain Flow](#grain-flow) sand sculpture. The same text and style produce the same avatar in [Svelte](#svelte) and [vanilla JavaScript or TypeScript](#vanilla-javascript-and-typescript).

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

Omit `kind` for the default robot. Both APIs support the same sixteen styles and playback controls.

| `kind`                | What changes with the text                                                                        | Animation                                            |
| --------------------- | ------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| `robot` (default)     | Color, body, face, eyes, mouth and accessory                                                      | Head, eyes, mouth and accessories move               |
| `knight`              | Armor, helmet with a matching visor, crest, badge and colors                                      | Plume sways, eyes blink and visor moves              |
| `market-maker`        | Jacket pattern, contrasting sleeves, hairstyle, facial hair, glasses, hand signal and floor badge | Trader raises a hand, nods, blinks and talks         |
| [`ninja`](#ninjas)    | Hood, headband, crest, eyes, face wrap, jacket, weapon and colors                                 | Eyes blink, ties flutter and a hand rises and falls  |
| `molecular`           | Structure, atom count, thickness, atom shape, viewing angle and colors                            | Atoms orbit, strands twist and bonds turn            |
| `mechanical`          | Mechanism, component count, build, details, viewing angle and colors                              | Gears mesh, pistons slide and blades open            |
| `dataflow`            | Layout, component count, track width, processor shape, viewing angle and colors                   | Packets split, combine and move between processors   |
| `holographic-core`    | Projection, density, channels, center shape and two colors                                        | Rings turn, crystals rotate and apertures open       |
| `bioluminescence`     | Growth pattern, density, channels, center shape and two colors                                    | Filaments ripple, cells orbit and spores spiral      |
| `signal-scope`        | Display, density, channels, center shape and two colors                                           | Traces sweep, signals pulse and spectra rise         |
| `light-lattice`       | Form, density, layout, node design and two colors                                                 | Towers rise, signals converge and surfaces turn      |
| `pigment-drift`       | Form, structure, brush pattern and weight, pose and two ink colors                                | Strokes curl, branch, separate and gather            |
| `kinetic-instruments` | Instrument, frame, moving parts, pose, metal finishes and light color                             | Arms pivot, drums rotate and scanners traverse rails |
| `echo-stack`          | Surface, layer count and spacing, profile, tilt, palette and shade                                | Layers turn as a pulse sweeps through                |
| `heat-field`          | Surface, structure, heat distribution, viewing angle and two color ranges                         | Heat moves across a turning surface                  |
| `grain-flow`          | Sand form, construction, layers, proportions, tilt and two colors                                 | Grains drift, spiral and form a turning pyramid      |

```svelte
<RobohashAnimatedSvg value="hello" controlId="profile" startOnLoad />
<RobohashAnimatedSvg kind="knight" value="hello" controlId="guard" startOnLoad />
<RobohashAnimatedSvg kind="market-maker" value="hello" controlId="trader" startOnLoad />
<RobohashAnimatedSvg kind="ninja" value="hello" controlId="scout" startOnLoad />
<RobohashAnimatedSvg kind="molecular" value="hello" controlId="molecule" startOnLoad />
<RobohashAnimatedSvg kind="mechanical" value="hello" controlId="machine" startOnLoad />
<RobohashAnimatedSvg kind="dataflow" value="hello" controlId="flow" startOnLoad />
<RobohashAnimatedSvg kind="holographic-core" value="Core" controlId="core" startOnLoad />
<RobohashAnimatedSvg kind="bioluminescence" value="Hotel" controlId="bloom" startOnLoad />
<RobohashAnimatedSvg kind="signal-scope" value="Pulse" controlId="scope" startOnLoad />
<RobohashAnimatedSvg
	kind="pigment-drift"
	value="Sumi"
	background="auto"
	controlId="pigment"
	startOnLoad
/>
<RobohashAnimatedSvg
	kind="kinetic-instruments"
	value="Axis"
	background="auto"
	controlId="instrument"
	startOnLoad
/>
<RobohashAnimatedSvg
	kind="echo-stack"
	value="Reverb"
	background="auto"
	controlId="echo"
	startOnLoad
/>
<RobohashAnimatedSvg kind="light-lattice" value="Lumen" controlId="lattice" startOnLoad />
<RobohashAnimatedSvg
	kind="grain-flow"
	value="Sirocco"
	controlId="grains"
	background="auto"
	startOnLoad
/>
```

To reproduce a gallery preset, omit `value` and set `index` from 0 to 9. For example, preset #01 is `index={0}` in Svelte or `{ index: 0 }` in JavaScript. A nonempty `value` overrides `index`.

To match the images at the top of this README, use `startOnLoad` and `season="none"`. Knight and Market Maker use `value="hello"`. Dataflow uses `index={4}`, Grain Flow uses `index={5}` and Light lattice uses `index={2}`. All other images use `index={0}`. The last eight images use `background="dark"`.

Market Maker badges pair a three-letter code with a number. The five bid and offer poses draw on [Chicago trading pit signals](https://futures.stonex.com/futures-options-101/hand-signals). The ten Market Maker presets show nine frame styles and one trader without glasses.

### Ninjas

Choose **Ninjas** in the gallery or pass `kind="ninja"`. With no `value`, try `index={0}` for a crescent headband and four-point star, `index={3}` for a woven hat and folding fan, or `index={5}` for the fox mask and crescent sickle.

A nonempty `value` mixes the parts independently. The ten presets show all ten hoods, headbands, crests, expressions, masks, jackets, fabric patterns and weapon designs. Other bytes of the SHA-512 hash select the scarf, ties, cloth and accent colors, skin tone and animation timing.

The ninja raises a gloved hand, holds the pose, then lowers the hand and weapon out of view. The cycle repeats every 4.8 to 7.5 seconds, depending on the text or preset. Stopping playback hides both immediately.

The original illustrations draw on [the National Diet Library of Japan’s account of ninja costumes](https://www.ndl.go.jp/kaleido/e/entry/33/3.html) and the [Iga-ryu Ninja Museum’s description of indigo clothing](https://www.iganinja.jp/en/about/igaryu.html). The wave and check patterns take inspiration from [Japanese textiles](https://www.gov-online.go.jp/pdf/hlj/20221201/hlj202212_07-09_History_and_Characteristics_of_Japanese_Patterns.pdf).

### Abstract presets

For `molecular`, `mechanical` and `dataflow`, six ten-way choices from SHA-512 select form, assembly, part style, pose, body color and accent. These give one million possible combinations per style. Different combinations can look similar. Seasons change the corner decorations independently.

| `index` | Molecular       | Mechanical        | Dataflow         |
| ------- | --------------- | ----------------- | ---------------- |
| 0       | Cluster         | Planetary gears   | Broadcast        |
| 1       | Double helix    | Radial press      | Reduce           |
| 2       | Cage            | Cam wave          | Pipeline         |
| 3       | Branching chain | Gyroscope         | Parallel workers |
| 4       | Spiral          | Mechanical iris   | Feedback         |
| 5       | Crystal lattice | Kinetic sculpture | Batch            |
| 6       | Twin rings      | Magnetic engine   | Sort             |
| 7       | Orbital shell   | Belt drive        | Filter           |
| 8       | Folded ribbon   | Scissor lift      | Buffer           |
| 9       | Starburst       | Turbine           | Shuffle          |

### Avatar backgrounds

All sixteen styles default to `transparent`. The page shows through the SVG, and the avatar hides its panel and any grid, stars or halo. Choose `light` or `dark` for a fixed panel, or `auto` to follow the host app.

In `auto` mode, the avatar first checks for a fixed CSS `color-scheme` of `light` or `dark`. Otherwise it looks for the nearest ancestor with `data-theme="light"`, `data-theme="dark"`, the equivalent `data-bs-theme`, or a `.light` or `.dark` class. With no app setting, it follows the device’s `prefers-color-scheme`. Only `auto` uses a temporary dark panel during server rendering until the avatar mounts in the browser.

```svelte
<RobohashAnimatedSvg kind="robot" background="auto" value="Ember" startOnLoad />
```

Change the Svelte `background` prop or call `avatar.setBackground('auto')` in vanilla JavaScript to switch without restarting playback. Both entry points export the `AvatarBackground` type.

### Pigment Drift

Pigment Drift starts with Tributaries, an open brushstroke that divides into swaying branches. Six digits select form, structure, brush pattern and weight, pose, primary ink and secondary ink. The secondary ink also sets the signal color and shifts the starting pose. Each of the ten forms has five stroke patterns.

The default transparent mode leaves the host surface visible. Dark panels brighten the strokes, grain and signal points while preserving the original seed and motion. Choose `background="auto"` to follow the host theme.

### Kinetic Instruments

Use `kind="kinetic-instruments"` for a precision instrument with articulated joints and moving optical components. Each instrument has five layouts in light or reinforced builds. The seed also selects the mounting frame and moving parts independently. For example, two survey arms with the same reach can have different bases, probes and joint housings.

Leave the background transparent to show the page behind the moving parts. Set `background="dark"` for a dark panel with a glow tinted by the alloy, `background="light"` for a pale panel or `background="auto"` to follow the host theme. Changing the background preserves the instrument and its position in the animation.

Ten alloys and ten light colors pair with a choice of tint, sheen and placement of the metal finishes. A moving part can be anodized on one instrument and polished chrome on another. Try `unit-765` and `unit-6574` to compare two magenta calipers at rest.

The first six SHA-512 choices select instrument, assembly, edge profile, pose, base alloy and light color. Four more select the frame, tooling, alloy treatment and distribution of finishes. This gives ten billion theoretical design codes across all ten instruments. Some combinations can look similar.

| `index` | Instrument       | Parts that vary                     |
| ------- | ---------------- | ----------------------------------- |
| 0       | Phase caliper    | Guides, jaws and contact tips       |
| 1       | Inertial stack   | Axles, platters and balance weights |
| 2       | Arc encoder      | Braces, sweep arms and readers      |
| 3       | Survey arm       | Bases, links and probes             |
| 4       | Gyroscope        | Cages, yokes and rotor spokes       |
| 5       | Folding array    | Spines, hinges and slatted panels   |
| 6       | Optical carousel | Platforms, sockets and lenses       |
| 7       | Micro press      | Columns, rams and press shoes       |
| 8       | Index drum       | End supports, spools and inserts    |
| 9       | Surface scanner  | Beds, rails and optical heads       |

### Light lattice

Use `kind="light-lattice"` for glowing structures. The default transparent background hides the grid. Set `background="auto"` to show the grid and follow the host theme. Wires and signals darken on a light panel, while edges on dark surfaces stay bright.

To reproduce [Facet relay](docs/light-lattice.svg), use `index={2} background="dark"` in Svelte or `{ index: 2, background: 'dark' }` in JavaScript and omit `value`. For a variation, pass one of the case-sensitive examples below as `value`. The text selects all six design choices, including the form.

| `index` | Form              | Example `value` | Motion                                              |
| ------- | ----------------- | --------------- | --------------------------------------------------- |
| 0       | Wire cube         | `Arlo`          | Wire frames turn in perspective                     |
| 1       | Pulse city        | `Iris`          | A wave lifts towers and lights their roofs          |
| 2       | Facet relay       | `Jade`          | Colored signals curve into a rotating faceted shell |
| 3       | Folded tape       | `Stella`        | A pulse travels along a twisting strip              |
| 4       | Lightway          | `hello`         | Lights follow the bends of a track                  |
| 5       | Circuit tree      | `Nova`          | Pulses climb branching paths                        |
| 6       | Spiral stair      | `Orion`         | Steps turn around a vertical axis                   |
| 7       | Sail fan          | `Lumen`         | Blades spread and fold around a pivot               |
| 8       | Wave terrain      | `Vega`          | Ridges rise and fall across a grid                  |
| 9       | Suspension bridge | `Atlas`         | Cables sway above two lit tracks                    |

Each form has **five shapes**, each with two starting poses. For example, try Lightway with `value="219"` for a fork, `"194"` for a single road, `"42"` for a braid, `"6"` for a hairpin and `"2"` for a closed circuit.

The ten layouts combine shape and pose. Ten choices each for form, density, layout, node design, primary color and accent give **1,000,000 theoretical combinations**. The primary color sets the lit edges and shadows. The accent changes the signals, reflections and dark background. Animation speed and seasonal artwork do not add to that count.

### Heat field

Use `kind="heat-field"` to scan a turning surface. Each of the ten forms has ten structures. For example, Vent can have a continuous rim, a second inner ring or separate rotating sections. Wake can split into parallel trails or a series of pulses.

The other four digits select the heat distribution, viewing angle and two sets of colors. Ten cool and ten hot color ranges combine into 100 palettes. Together the six digits give one million possible designs before animation and seasonal details. Different seeds can share a design.

Presets 0–9 are Thermal mass, Twin chambers, Vent, Updraft, Fault line, Wake, Spiral, Fin stack, Flare crown and Twisted ladder.

### Grain Flow

Use `kind="grain-flow"` in Svelte or `{ kind: 'grain-flow' }` in vanilla JavaScript. Try `value="Sirocco"` for a turning pyramid or `value="hello"` for a vortex. To reproduce the [pyramid shown above](docs/grain-flow.svg), omit `value` and set `index` to 5.

Each form has five constructions that can face either way. For example, a pyramid can be pointed, double, flat-topped, stepped or inverted. The seed chooses the form, construction and direction, grain layers and weight, proportions, tilt, pigment and accent. These seven ten-way choices give ten million possible design codes. Some codes can look similar. The seed also sets the pace of the animation.

The default transparent SVG inherits the host’s CSS `color-scheme`. Set `color-scheme: dark` on a dark surface to brighten the outlines and midtones without adding a panel. For a panel, choose `background="light"`, `background="dark"` or `background="auto"`. The pigments follow the panel even when the surrounding app uses a different scheme. Switching backgrounds preserves the shape and animation position. Viewers without CSS `light-dark()` support keep the original pigments.

| `index` | Form         | Motion                                                         |
| ------- | ------------ | -------------------------------------------------------------- |
| 0       | Hourglass    | Grains pass through a narrow waist between rotating ribs.      |
| 1       | Wind ridges  | Wind carries grains along layered ridges beneath a moving sun. |
| 2       | Eclipse      | Rings of grains pass behind and in front of a disc.            |
| 3       | Sandfall     | Streams cascade over staggered ledges.                         |
| 4       | Vortex       | Spirals converge on a point.                                   |
| 5       | Pyramid      | Grains sweep over the faces of a turning pyramid.              |
| 6       | Sunburst     | Curved rays rotate around a luminous center.                   |
| 7       | Arch         | Grains flow over curved, pointed, square or twin arches.       |
| 8       | Fountain     | Jets fan out or cross above a basin.                           |
| 9       | Double helix | Two strands twist around a shared axis.                        |

### Echo stack

Use `kind="echo-stack"` for turning cross sections with a pulse that lights successive layers. In index order the forms are Chamber, Sounding, Accordion, Conduit, Shears, Membrane, Hourglass, Nautilus, Crown and Fork. Try the text values `84` and `97` to compare two Nautilus spirals.

Use `background="dark"` for luminous rims on the original seed-colored panel, `light` for darker outlines on a pale panel, or `auto` to follow the host. The default `transparent` leaves the page visible between the layers. Changing the background keeps the same pose and playback phase.

Each form has ten profiles, ten layer counts, ten spacing patterns and ten tilts. The profile and spacing also control the motion. Three more hash digits select a color family, shade and accent, giving 100 primary shades and 1,000 color pairs. Together, the eight digits allow **100 million possible combinations**. Some combinations can look similar.

The library renders Echo stack as SVG with native SMIL playback. In the demo, Firefox uses background workers to draw the 100-sample gallery when many Echo stacks are playing. Those thumbnails share the SVG's projected layers, keyframes and clock. The preview, presets and embedded library avatars stay fully vector. Browsers without worker canvas support use the SVGs throughout.

### Dataflow on dark backgrounds

Choose `holographic-core`, `bioluminescence` or `signal-scope` to show a repeating six-second cycle. Packets arrive from the left, the center pulses and packets leave on the right. Use the same playback controls as the other kinds to indicate activity. The animation illustrates a transfer and uses no live telemetry.

Each kind has **1,000,000 design combinations**. Ten forms × ten detail densities × ten channel layouts × ten center shapes × ten main colors × ten accents. The ten layouts cover one to one, many to one, one to many and parallel channels. The count excludes motion and seasonal decorations. Different seeds can select the same design.

| `index` | Holographic core | Bioluminescence   | Signal scope   |
| ------- | ---------------- | ----------------- | -------------- |
| 0       | Orbital lock     | Anemone           | Phase portrait |
| 1       | Reactor stack    | Comb jelly        | Waterfall      |
| 2       | Crystal lattice  | Synapse           | Radial scan    |
| 3       | Iris             | Silk knot         | Pulse train    |
| 4       | Triangulator     | Spore spiral      | Spectrum       |
| 5       | Gyro tunnel      | Kelp forest       | Echo chamber   |
| 6       | Beacon           | Moon colony       | Pulse matrix   |
| 7       | Honeycomb        | Butterfly current | Oscillator     |
| 8       | Meridian         | Sea fan           | Sweep trace    |
| 9       | Prism            | Vortex            | Standing wave  |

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

**Optional server-side rendering:** Give each avatar a unique, stable `controlId`, even when two avatars share the same `value`. Start with a letter or underscore and use only letters, digits and underscores. For example, `profile` reserves `profile_play` and `profile_stop` for playback controls, `profile_fabric` for the Market Maker jacket, `profile_weave` for the ninja jacket, `profile_atom0` through `profile_atom2` for molecular gradients and `profile_light0` and `profile_light1` for glow gradients. Client-only instances can use the generated ID.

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
	createRobot(team, { ...options, kind: 'market-maker' });
	createRobot(team, { ...options, kind: 'ninja' });
	createRobot(team, { ...options, kind: 'molecular' });
	createRobot(team, { ...options, kind: 'mechanical' });
	createRobot(team, { ...options, kind: 'dataflow' });
	createRobot(team, { ...options, kind: 'holographic-core' });
	createRobot(team, { ...options, kind: 'bioluminescence' });
	createRobot(team, { ...options, kind: 'signal-scope' });
	createRobot(team, { ...options, kind: 'light-lattice', background: 'auto' });
	createRobot(team, { ...options, kind: 'pigment-drift', background: 'auto' });
	createRobot(team, { ...options, kind: 'kinetic-instruments', background: 'auto' });
	createRobot(team, { ...options, kind: 'echo-stack', background: 'auto' });
	createRobot(team, { ...options, kind: 'heat-field', background: 'transparent' });
	createRobot(team, { ...options, kind: 'grain-flow', background: 'auto' });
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

### Abstract avatar design study

Open [the gallery](docs/abstract-gallery.html) locally in a browser with [abstract-art.js](docs/abstract-art.js) beside it. Select a molecular, mechanical or dataflow design to compare variations. The original canvas study and the SVG library share the same six hash choices. The SVGs use SMIL for movement, so their shading, layering and timing can differ from the study.

Run `node tests/abstract-gallery.js` with Playwright Chromium installed. For each category, the test enumerates one million design codes, compares 10,000 renders at one palette, checks 100 color pairs on one example of each form and samples animation frames for clipping.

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
