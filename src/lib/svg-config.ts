/** A selected file supplies a colour or a number to matching SVG attributes. */
export interface SvgBinding {
	from: string;
	attribute: 'fill' | 'stroke' | 'transform';
	match: string;
	/** Numeric transform template, e.g. rotate({value} 50 50). */
	value?: string;
}

export interface SvgSetConfig {
	version: 1;
	/** Shared filenames in selection order. A layer may supply its own list. */
	files?: readonly string[];
	defaultValue?: string;
	layers: readonly {
		name: string;
		folder?: string;
		files?: readonly string[];
		/** Reuse the same SHA-512 byte (0–63) to link alternatives. */
		hashByte?: number;
		bindings?: readonly SvgBinding[];
	}[];
}

export interface Binding extends SvgBinding {
	layer: number;
	values: string[];
}

// Only relative filenames are allowed. A manifest cannot point the loader at a
// different origin, query, parent directory or URL scheme.
function relativePath(folder: string, file: string) {
	const path = folder ? folder + '/' + file : file;
	if (
		typeof file !== 'string' ||
		!path.endsWith('.svg') ||
		/[:\\%?#\s]/.test(path) ||
		path.split('/').some((part) => !part || part === '.' || part === '..')
	) {
		throw new Error(`Invalid relative SVG path: ${path}`);
	}
	return path;
}

function checkBinding(rule: SvgBinding, layer: number): Binding {
	if (
		typeof rule?.from !== 'string' ||
		!/^data-[a-z][a-z0-9_-]*$/.test(rule.from) ||
		typeof rule.match !== 'string' ||
		!rule.match
	) {
		throw new Error(`Layer ${layer + 1} needs a data-* source and an attribute match.`);
	}
	if (rule.attribute === 'transform') {
		if (
			typeof rule.value !== 'string' ||
			!/^(?:rotate|translate|scale|skewX|skewY|matrix)\([\d., +-]*\{value\}[\d., +-]*\)$/.test(
				rule.value
			)
		) {
			throw new Error('Use a numeric transform with one {value} placeholder.');
		}
	} else if (!['fill', 'stroke'].includes(rule.attribute) || rule.value !== undefined) {
		throw new Error('Bind a hex colour to fill or stroke, or a number to transform.');
	}
	return { ...rule, layer, values: [] };
}

export function planSet(config: SvgSetConfig) {
	if (config?.version !== 1 || !Array.isArray(config.layers) || !config.layers.length)
		throw new Error('Expected an SVG set with version 1 and at least one layer.');
	if (config.defaultValue !== undefined && typeof config.defaultValue !== 'string')
		throw new Error('defaultValue must be a string.');

	const bindings: Binding[] = [];
	const counts = new Map<number, number>();
	const layers = config.layers.map((spec: SvgSetConfig['layers'][number], i) => {
		if (typeof spec?.name !== 'string' || !spec.name.trim())
			throw new Error(`Layer ${i + 1} needs a name.`);
		const { name, folder = '', files = config.files, hashByte } = spec;
		if (typeof folder !== 'string' || !Array.isArray(files) || !files.length)
			throw new Error(`${name}: expected an array of SVG filenames.`);
		if (hashByte !== undefined) {
			if (!Number.isInteger(hashByte) || hashByte < 0 || hashByte > 63 || files.length > 256)
				throw new Error(`${name}: use hashByte 0–63 with at most 256 choices.`);
			if (counts.has(hashByte) && counts.get(hashByte) !== files.length)
				throw new Error(`Layers using hashByte ${hashByte} must have equal file counts.`);
			counts.set(hashByte, files.length);
		}
		if (spec.bindings !== undefined && !Array.isArray(spec.bindings))
			throw new Error(`${name}: expected an array of bindings.`);
		for (const rule of spec.bindings ?? []) {
			const binding = checkBinding(rule, i);
			if (bindings.some((b) => b.attribute === binding.attribute && b.match === binding.match))
				throw new Error(`${name}: duplicate binding for ${binding.attribute}.`);
			bindings.push(binding);
		}
		return { name, paths: files.map((file) => relativePath(folder, file)), hashByte };
	});
	return { layers, defaultValue: config.defaultValue, bindings };
}

/** Values come only from the source SVG root, never from the avatar seed. */
export function readValues(rules: Binding[], attributes: Record<string, string>, file: string) {
	for (const rule of rules) {
		const value = attributes[rule.from];
		const pattern =
			rule.attribute === 'transform'
				? /^-?(?:\d+|\d*\.\d+)$/
				: /^#(?:[\da-f]{3}|[\da-f]{6}|[\da-f]{8})$/i;
		if (!value || !pattern.test(value))
			throw new Error(`${file}: invalid or missing ${rule.from}.`);
		rule.values.push(rule.value ? rule.value.replace('{value}', value) : value);
	}
	for (const rule of rules) delete attributes[rule.from];
}
