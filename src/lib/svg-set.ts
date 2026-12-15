import { SaxesParser } from 'saxes';
import { planSet, readValues, type Binding, type SvgSetConfig } from './svg-config.js';
export type { SvgBinding, SvgSetConfig } from './svg-config.js';

type Part = (prefix: string, choices: readonly number[]) => string;

/** Reusable artwork prepared from trusted, app-owned SVG files. */
export interface SvgSet {
	readonly layers: readonly (readonly Part[])[];
	readonly defaultValue?: string;
	readonly sources?: readonly {
		readonly name: string;
		readonly paths: readonly string[];
		readonly hashByte?: number;
	}[];
}

// XML cannot contain a NUL. Substitute the instance and layer prefix only
// after selection, so one parsed file can serve many independent avatars.
const prefix = '\0';
const animations = new Set(['animate', 'animateMotion', 'animateTransform', 'set']);

function escapeXml(text: string) {
	return text
		.replaceAll('&', '&amp;')
		.replaceAll('<', '&lt;')
		.replaceAll('>', '&gt;')
		.replaceAll('"', '&quot;');
}

function scope(name: string, value: string, fileName: string) {
	if (name === 'id') return prefix + value;
	if (name === 'href' || name === 'xlink:href') {
		if (!value.startsWith('#'))
			throw new Error(`${fileName}: use local references such as href="#shape".`);
		return '#' + prefix + value.slice(1);
	}
	if (name === 'aria-labelledby' || name === 'aria-describedby') {
		return value.replace(/\S+/g, (id) => prefix + id);
	}
	return value.replace(/url\(\s*(['"]?)#([^'"\s)]+)\1\s*\)/gi, `url(#${prefix}$2)`);
}

function compile(source: string, fileName: string, bindings: Binding[] = [], layer = -1): Part {
	if (typeof source !== 'string' || !source.trim()) {
		throw new Error(`${fileName}: expected SVG markup. Import the file as raw text.`);
	}
	const parser = new SaxesParser({ fileName, xmlns: false });
	// Split only at bound attributes. The chosen values are available after
	// selection, even when their source is drawn later than the target.
	const pieces: { before: string; binding: Binding }[] = [];
	let markup = '';
	let root = true;
	parser.on('opentag', ({ name, attributes, isSelfClosing }) => {
		if (root) {
			if (name !== 'svg') throw new Error(`${fileName}: expected an <svg> root.`);
			root = false;
			readValues(
				bindings.filter((b) => b.layer === layer),
				attributes,
				fileName
			);
			// A nested SVG preserves the file's own coordinate system and aspect ratio.
			const { width, height } = attributes;
			if (
				!attributes.viewBox &&
				width &&
				height &&
				[width, height].every((v) => /^\d+(?:\.\d+)?(?:px)?$/.test(v))
			) {
				attributes.viewBox = `0 0 ${parseFloat(width)} ${parseFloat(height)}`;
			}
			attributes.width = attributes.height = '300';
		}
		if (/^(script|foreignObject|style)$/i.test(name)) {
			throw new Error(
				`${fileName}: unsupported <${name}>. Use self-contained SVG with inline attributes.`
			);
		}
		if (animations.has(name)) {
			// The host supplies these attributes via withTiming at render time.
			delete attributes.begin;
			delete attributes.end;
			delete attributes.restart;
		}
		markup += '<' + name;
		for (const [key, value] of Object.entries(attributes)) {
			if (/^on/i.test(key)) throw new Error(`${fileName}: unsupported event attribute ${key}.`);
			const binding = bindings.find((b) => b.attribute === key && b.match === value);
			if (binding) {
				pieces.push({ before: markup + ` ${key}="`, binding });
				markup = '"';
			} else {
				markup += ` ${key}="${escapeXml(scope(key, value, fileName))}"`;
			}
		}
		markup += isSelfClosing ? '/>' : '>';
	});
	parser.on('closetag', ({ name, isSelfClosing }) => {
		if (!isSelfClosing) markup += `</${name}>`;
	});
	const text = (value: string) => (markup += escapeXml(value));
	parser.on('text', text);
	parser.on('cdata', text);
	parser.write(source).close();
	if (!pieces.length) return (id) => markup.replaceAll(prefix, id);
	return (id, choices) => {
		let result = '';
		for (const { before, binding } of pieces)
			result += before + binding.values[choices[binding.layer]];
		return (result + markup).replaceAll(prefix, id);
	};
}

type Files = Readonly<Record<string, string>>;
type Layers = readonly (readonly string[])[];

function fromFiles(files: Files) {
	const folders = new Map<string, Part[]>();
	// Sort by path, independent of the host locale or bundler's glob order.
	for (const path of Object.keys(files).sort()) {
		const folder = path.slice(0, path.lastIndexOf('/') + 1);
		const layer = folders.get(folder) ?? [];
		layer.push(compile(files[path], path));
		folders.set(folder, layer);
	}
	return Array.from(folders.values());
}

/**
 * Prepare trusted SVG documents as layers, back to front. Pass ordered arrays
 * of alternatives or a path-to-markup map (one layer per folder, sorted by path).
 * Files are inlined in the page. This is not a sanitizer.
 */
export function createSvgSet(input: Layers | Files): SvgSet;
export function createSvgSet(input: Files, config: SvgSetConfig): SvgSet;
export function createSvgSet(input: Layers | Files, config?: SvgSetConfig): SvgSet {
	if (config !== undefined) return configuredSet(input as Files, planSet(config));
	const layers = Array.isArray(input)
		? Array.from(input, (layer, i) => {
				if (!Array.isArray(layer) || !layer.length) {
					throw new Error(`SVG layer ${i + 1} needs at least one file.`);
				}
				return Array.from(layer, (source, j) =>
					compile(source, `SVG layer ${i + 1}, file ${j + 1}`)
				);
			})
		: fromFiles(input as Files);
	if (!layers.length) throw new Error('Provide at least one SVG layer.');
	return { layers };
}

function configuredSet(files: Files, plan: ReturnType<typeof planSet>): SvgSet {
	const layers = plan.layers.map(({ paths }, i) =>
		paths.map((path) => compile(files[path], path, plan.bindings, i))
	);
	return { layers, defaultValue: plan.defaultValue, sources: plan.layers };
}

export interface LoadSvgSetOptions {
	signal?: AbortSignal;
	onProgress?: (loaded: number, total: number) => void;
}

/** Fetch a trusted JSON configuration and its SVGs once, relative to the configuration URL. */
export async function loadSvgSet(
	url: string | URL,
	{ signal, onProgress }: LoadSvgSetOptions = {}
): Promise<SvgSet> {
	const base = new URL(url, globalThis.document?.baseURI);
	const controller = new AbortController();
	const cancel = () => controller.abort();
	signal?.throwIfAborted();
	signal?.addEventListener('abort', cancel, { once: true });

	async function get(location: URL) {
		const response = await fetch(location, {
			signal: controller.signal,
			credentials: 'same-origin'
		});
		if (!response.ok) throw new Error(`${location.pathname}: HTTP ${response.status}`);
		return response;
	}

	try {
		const response = await get(base);
		const plan = planSet(await response.json());
		const paths = [...new Set(plan.layers.flatMap((layer) => layer.paths))];
		const files: Record<string, string> = {};
		let next = 0;
		let loaded = 0;
		onProgress?.(0, paths.length);
		async function worker() {
			while (next < paths.length) {
				const path = paths[next++];
				const svg = await get(new URL(path, response.url || base));
				files[path] = await svg.text();
				onProgress?.(++loaded, paths.length);
			}
		}
		await Promise.all(Array.from({ length: Math.min(8, paths.length) }, worker));
		signal?.throwIfAborted();
		return configuredSet(files, plan);
	} finally {
		cancel();
		signal?.removeEventListener('abort', cancel);
	}
}
