import { backgroundProperties, type AvatarBackground } from '../lib/background.js';
import { echoMotion, echoPalette, echoSeed } from '../lib/abstract/echo-stack.js';

// Each worker paints one sheet, with one cell per avatar. The
// gallery copies the cells in a single pass, leaving the SVG beacon,
// decorations and controls in their original places.
function painter(
	g: OffscreenCanvasRenderingContext2D,
	background: OffscreenCanvasRenderingContext2D,
	seed: string,
	size: number,
	i: number
) {
	const d = echoSeed(seed, 0, '');
	const { bands, crest, dots, scale, points, open, seconds } = echoMotion(d);
	const rims = bands.map((path) => ({ ...path, color: '', fill: 'none' }));
	const highlight = { ...crest, color: '', fill: 'none' };
	const paths = [...rims, highlight];
	let hot: string;
	const angle = (d.tilt * Math.PI) / 180;
	const c = (Math.cos(angle) * Number(scale) * size) / 400;
	const s = (Math.sin(angle) * Number(scale) * size) / 400;
	const x = ((i % 5) + 0.5) * size,
		y = (Math.floor(i / 5) + 0.5) * size;

	// Cache the SVG's background and phosphor falloff once, before the
	// rotating sections. Repainting 100 radial gradients is costly in Gecko.
	function recolor(properties: Record<string, string>) {
		const paint = echoPalette(d.hue, d.offset, properties);
		hot = paint.hot;
		highlight.color = paint.crest;
		for (const path of rims) Object.assign(path, paint.band(path));
		if (properties['--rh-frame'] === 'none') return;
		background.fillStyle = properties['--rh-panel'] || d.background;
		background.fillRect(x - size / 2, y - size / 2, size, size);
		const halo = background.createRadialGradient(x, y, 0, x, y, (size * 198) / 400);
		const strength = Number(properties['--rh-halo'] || 0.29);
		const tint = (alpha: number) => `hsl(${d.hue} 94% 67% / ${alpha * strength})`;
		halo.addColorStop(0, tint(0.85));
		halo.addColorStop(0.38, tint(0.23));
		halo.addColorStop(1, tint(0));
		background.fillStyle = halo;
		background.fillRect(x - size / 2, y - size / 2, size, size);
	}

	function trace(frames: number[][], phase: number, stride: number) {
		const t = phase * frames.length;
		const j = Math.floor(t),
			mix = t - j;
		const a = frames[j],
			b = frames[(j + 1) % frames.length];
		g.beginPath();
		for (let k = 0; k < a.length; k += 2) {
			const x = a[k] + mix * (b[k] - a[k]);
			const y = a[k + 1] + mix * (b[k + 1] - a[k + 1]);
			if (k % stride === 0) g.moveTo(x, y);
			else g.lineTo(x, y);
			if (stride === 2) g.lineTo(x + 0.01, y);
			else if (!open && (k + 2) % stride === 0) g.closePath();
		}
	}
	function draw(elapsed: number) {
		if (elapsed < 0) return;
		const phase = (elapsed / seconds) % 1;
		g.setTransform(c, s, -s, c, x, y);
		for (const path of paths) {
			trace(path.frames, phase, points * 2);
			if (path.fill !== 'none') {
				g.fillStyle = path.fill;
				g.fill();
			}
			g.strokeStyle = path.color;
			g.lineWidth = path.width;
			g.globalAlpha = path.opacity;
			g.stroke();
			g.globalAlpha = 1;
		}
		trace(dots, phase, 2);
		g.strokeStyle = hot;
		g.lineWidth = 10;
		g.globalAlpha = 0.22;
		g.stroke();
		g.lineWidth = 4.8;
		g.globalAlpha = 1;
		g.stroke();
	}
	return { recolor, draw };
}

type Setup = { seeds: string[]; size: number };
self.onmessage = ({ data: { seeds, size } }: MessageEvent<Setup>) => {
	const sheet = new OffscreenCanvas(5 * size, Math.ceil(seeds.length / 5) * size);
	const g = sheet.getContext('2d', { willReadFrequently: true })!;
	const background = new OffscreenCanvas(sheet.width, sheet.height).getContext('2d', {
		alpha: false
	})!;
	const paint = seeds.map((seed, i) => painter(g, background, seed, size, i));
	let mode: AvatarBackground | undefined;
	self.onmessage = ({ data }: MessageEvent<{ times: number[]; panel: AvatarBackground }>) => {
		if (mode !== data.panel) {
			mode = data.panel;
			const properties = backgroundProperties('echo-stack', mode);
			for (const tile of paint) tile.recolor(properties);
		}
		g.resetTransform();
		if (mode !== 'transparent') g.drawImage(background.canvas, 0, 0);
		g.lineJoin = g.lineCap = 'round';
		paint.forEach((tile, i) => tile.draw(data.times[i]));
		const frame = sheet.transferToImageBitmap();
		self.postMessage(frame, { transfer: [frame] });
	};
};
