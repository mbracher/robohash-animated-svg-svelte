import { isAbstract, isSciFi, type SciFiKind } from './abstract/design.js';
import type { SvgSet } from './svg-set.js';

type Scheme = 'dark' | 'light';
export type AvatarBackground = Scheme | 'transparent' | 'auto';

const lightPanels = {
	'holographic-core': '#eff6ff',
	bioluminescence: '#f6f1ff',
	'signal-scope': '#edf9f2',
	'light-lattice': '#f0f7fc',
	'heat-field': '#f3f5fc',
	'echo-stack': '#eff8f8',
	'kinetic-instruments': '#f2f5fa',
	'grain-flow': '#f8faff'
} satisfies Record<SciFiKind, string>;

export const defaultBackground = 'transparent';

// A fixed CSS color-scheme is inherited, including from a themed section of
// the app. A page that permits both schemes can still have a manual switch.
export function watchScheme(element: Element, apply: (scheme: Scheme) => void) {
	const view = element.ownerDocument.defaultView!;
	const preference = view.matchMedia('(prefers-color-scheme: dark)');
	const parents: Element[] = [];
	function resolve(): Scheme {
		const schemes = view.getComputedStyle(element).colorScheme.split(/\s+/);
		if (schemes.includes('dark') !== schemes.includes('light')) {
			return schemes.includes('dark') ? 'dark' : 'light';
		}
		for (const parent of parents) {
			const theme = parent.getAttribute('data-theme') ?? parent.getAttribute('data-bs-theme');
			if (theme === 'dark' || theme === 'light') return theme;
			if (parent.classList.contains('dark')) return 'dark';
			if (parent.classList.contains('light')) return 'light';
		}
		return preference.matches ? 'dark' : 'light';
	}

	const update = () => apply(resolve());
	const observer = new view.MutationObserver(update);
	// Observe only the host chain. SVG animation and paint updates stay local.
	for (let parent = element.parentElement; parent; parent = parent.parentElement) {
		parents.push(parent);
		observer.observe(parent, {
			attributeFilter: ['class', 'style', 'data-theme', 'data-bs-theme']
		});
	}
	preference.addEventListener('change', update);
	update();
	return () => {
		observer.disconnect();
		preference.removeEventListener('change', update);
	};
}

// Only paint changes when switching modes. Keep the SVG animation nodes
// mounted so a running avatar keeps its phase and a stopped one stays still.
export function backgroundProperties(
	kind: string | SvgSet,
	mode: AvatarBackground
): Record<string, string> {
	if (typeof kind !== 'string') kind = 'custom';
	const light = mode === 'light';
	const dark = mode === 'dark';
	if (!isSciFi(kind)) {
		// Dark ink outlines need a lighter panel than the abstract shapes.
		const abstract = isAbstract(kind);
		const darkPanel = abstract ? '#10192c' : '#34415a';
		return {
			'--rh-frame': light || dark ? 'inline' : '',
			'--rh-panel': light ? '#f8faff' : dark ? darkPanel : '',
			'--rh-edge': dark && abstract ? '#95a9c5' : '',
			'--rh-pigment-lift': dark && kind === 'pigment-drift' ? '51%' : ''
		};
	}
	const transparent = !light && !dark;
	const frame = {
		'--rh-frame': transparent ? 'none' : '',
		'--rh-panel': light ? lightPanels[kind] : ''
	};
	// Scope the panel scheme to the artwork. Auto must still read the host
	// scheme on the SVG, including after switching away from a fixed panel.
	if (kind === 'grain-flow') return { ...frame, '--rh-scheme': transparent ? '' : mode };
	return {
		...frame,
		...(kind === 'echo-stack'
			? {
					// Echo's fine, translucent lines need stronger ink than opaque marks.
					'--rh-echo-ink': light ? '23%' : transparent ? '22%' : '',
					'--rh-echo-face': light ? '95%' : transparent ? '91%' : ''
				}
			: {}),
		'--rh-halo': light ? '0.2' : '',
		'--rh-body': light ? '27%' : transparent ? '32%' : '',
		'--rh-accent': light ? '34%' : transparent ? '39%' : '',
		'--rh-violet': light || transparent ? '#7141ca' : ''
	};
}

export function backgroundStyle(kind: string | SvgSet, mode: AvatarBackground) {
	return (
		Object.entries(backgroundProperties(kind, mode))
			.filter(([, value]) => value)
			.map(([key, value]) => key + ':' + value)
			.join(';') || undefined
	);
}

export function backdrop(color: string, details: string) {
	return `<g class="avatar-backdrop" style="display:var(--rh-frame,inline)"><rect x="-200" y="-200" width="400" height="400" rx="26" fill="var(--rh-panel,${color})"/>${details}</g>`;
}

// Tint the plain panel with the seed's own color. Keep it outside any
// artwork transforms so it never turns, tilts or moves with the avatar.
export const plainBackdrop = `<g class="avatar-backdrop" style="display:var(--rh-frame,none)">
 <rect width="300" height="300" rx="19.5" fill="var(--rh-panel)" style="fill:color-mix(in srgb,currentColor 10%,var(--rh-panel))"/>
</g>`;
