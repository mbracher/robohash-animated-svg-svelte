import type { AvatarBackground } from '../lib/background.js';
// SVG still owns play/stop and the clock. Only the changing surface paths
// need an alternative paint pass at gallery scale. Swap them after the first
// frame arrives so an unavailable worker always leaves a complete SVG.
function thumbnail(svg: SVGSVGElement, size: number, running: () => boolean) {
	const clock = svg.querySelector('set')!;
	let start: number | null = null;
	const canvas = document.createElement('canvas');
	canvas.width = canvas.height = size;
	canvas.setAttribute('aria-hidden', 'true');
	const g = canvas.getContext('2d')!;
	// Copy transparent pixels too, so no trace of the previous frame remains.
	g.globalCompositeOperation = 'copy';
	function reset() {
		start = null;
		canvas.remove();
	}
	clock.addEventListener('endEvent', reset);
	return {
		dispose() {
			clock.removeEventListener('endEvent', reset);
			reset();
		},
		elapsed() {
			if (!running()) return -1;
			if (!canvas.isConnected) return 0;
			if (start === null) {
				try {
					start = clock.getStartTime();
				} catch {
					// The stop event can arrive between queuing and painting a sheet.
					return -1;
				}
			}
			return Math.max(0, svg.getCurrentTime() - start);
		},
		draw(frame: ImageBitmap, i: number, initial: boolean) {
			if (!initial && !running()) return;
			g.drawImage(frame, (i % 5) * size, Math.floor(i / 5) * size, size, size, 0, 0, size, size);
			if (!canvas.isConnected) {
				svg.before(canvas);
			}
		}
	};
}

// Only used for a large group of playing Echo stack samples in the demo.
// Wait for one complete sheet from every worker before starting the SMIL
// clocks. Otherwise Firefox first has to reflow all the moving SVG paths.
export function echoGallery(
	grid: HTMLElement,
	running: boolean[],
	panel: () => AvatarBackground,
	starting: boolean
) {
	const svgs = Array.from(grid.querySelectorAll<SVGSVGElement>('svg'));
	// Match the layout to avoid resampling hairlines. Bound the total size
	// of each transfer on high-density screens and after responsive reflow.
	const pixels = svgs[0].getBoundingClientRect().width * window.devicePixelRatio;
	const size = Math.min(130, Math.round(pixels) || 104);
	const tiles = svgs.map((svg, i) => thumbnail(svg, size, () => running[i]));
	const workers: Worker[] = [];
	const draws: (() => void)[] = [];
	let raf = 0;
	let disposed = false;
	let complete: () => void;
	const ready = new Promise<void>((resolve) => {
		complete = resolve;
	});
	function render() {
		for (const draw of draws) draw();
		raf = requestAnimationFrame(render);
	}

	// Keep SMIL clocks running but skip layout of the large illustrations
	// when the page is scrolled down to the grid.
	const large = document.querySelectorAll<SVGSVGElement>('.portrait svg,.presets svg');
	const observer = new IntersectionObserver((entries) => {
		for (const entry of entries) {
			if (disposed) return;
			if (entry.target === grid) {
				cancelAnimationFrame(raf);
				if (entry.isIntersecting) render();
			} else {
				const art = entry.target.querySelector<SVGGElement>('.echo-stack');
				if (art) art.style.display = entry.isIntersecting ? '' : 'none';
			}
		}
	});
	function destroy() {
		disposed = true;
		cancelAnimationFrame(raf);
		observer.disconnect();
		for (const worker of workers) worker.terminate();
		for (const tile of tiles) tile.dispose();
		for (const svg of large) {
			const art = svg.querySelector<SVGGElement>('.echo-stack');
			if (art) art.style.display = '';
		}
		complete();
	}

	const count = Math.min(4, Math.max(1, (navigator.hardwareConcurrency || 2) - 1));
	let loaded = 0;
	function launch(j: number) {
		const worker = new Worker(new URL('./echo-worker.ts', import.meta.url), { type: 'module' });
		workers.push(worker);
		const batch = tiles.filter((_, i) => i % count === j);
		const seeds = batch.map((_, i) => String(j + i * count));
		let initial = true,
			pending = true,
			queued = false;
		let times = batch.map(() => 0);
		// Keep at most one frame in flight per worker. If a refresh arrives
		// while painting, send the latest time as soon as the sheet returns.
		function draw() {
			queued = pending;
			if (pending) return;
			times = batch.map((tile) => tile.elapsed());
			if (times.some((t) => t >= 0)) {
				pending = true;
				worker.postMessage({ times, panel: panel() });
			}
		}
		worker.onerror = destroy;
		worker.onmessage = ({ data }: MessageEvent<ImageBitmap>) => {
			if (!disposed)
				batch.forEach((tile, i) => {
					if (times[i] >= 0) tile.draw(data, i, initial && starting);
				});
			data.close();
			if (disposed) return;
			if (initial && ++loaded === count) {
				for (const svg of large) observer.observe(svg);
				observer.observe(grid);
				complete();
			}
			initial = false;
			pending = false;
			if (queued) draw();
		};
		worker.postMessage({ seeds, size });
		worker.postMessage({ times, panel: panel() });
		draws.push(draw);
	}

	try {
		for (let j = 0; j < count; j++) launch(j);
	} catch {
		destroy();
	}
	return { ready, destroy };
}
