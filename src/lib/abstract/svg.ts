export type Point = [number, number];
export const tau = Math.PI * 2;
export const round = (n: number) => Math.round(n * 10) / 10;
export const xy = (x: number, y: number) => `${round(x)} ${round(y)}`;
export const polar = (r: number, h: number): Point => [r * Math.cos(h), r * Math.sin(h)];
export const repeat = (n: number, make: (index: number) => string) =>
	Array.from({ length: n }, (_, i) => make(i)).join('');
export function polygon(n: number, r: number, angle = 0, star = false) {
	return (
		'M' +
		repeat(n, (i) => xy(...polar(star && i % 2 ? r * 0.62 : r, angle + (i * tau) / n)) + ' ') +
		'Z'
	);
}
export function mark(style: number, r: number, fill: string) {
	return style === 0
		? circle(r, fill)
		: `<path fill="${fill}" d="${polygon([0, 4, 6, 3, 12][style], r, -Math.PI / 2, style === 4)}"/>`;
}
export function circle(r: number, fill: string, x = 0, y = 0) {
	return `<circle cx="${round(x)}" cy="${round(y)}" r="${round(r)}" fill="${fill}"/>`;
}
export function path(d: string, stroke: string, width: number, content = '') {
	return `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${round(width)}">${content}</path>`;
}
export const group = (transform: string, art: string) => `<g transform="${transform}">${art}</g>`;
export const at = (x: number, y: number, art: string) => group(`translate(${xy(x, y)})`, art);
export const turn = (angle: number, art: string) => group(`rotate(${round(angle)})`, art);

// SMIL interpolates between these samples. The first value also defines the stopped pose.
export function frames(sample: (angle: number) => string, steps = 16) {
	const values = Array.from({ length: steps }, (_, i) => sample((i * tau) / steps));
	values.push(values[0]);
	return values;
}
export function animate(name: string, values: string[], duration: number, discrete = false) {
	return `<animate attributeName="${name}"${discrete ? ' calcMode="discrete"' : ''} values="${values.join(';')}" dur="${duration}s" repeatCount="indefinite"/>`;
}
export function transform(
	type: 'translate' | 'scale' | 'rotate',
	values: string[],
	duration: number,
	art: string
) {
	const initial = values[0];
	const identity = { rotate: '0', scale: '1', translate: '0 0' };
	const motion = values.every((v) => v === initial)
		? ''
		: `<animateTransform attributeName="transform" type="${type}" values="${values.join(';')}" dur="${duration}s" repeatCount="indefinite"/>`;
	if (identity[type] === initial) return motion ? `<g>${motion}${art}</g>` : art;
	return group(`${type}(${initial})`, motion + art);
}
export const spin = (seconds: number, art: string) =>
	transform('rotate', ['0', seconds > 0 ? '360' : '-360'], Math.abs(seconds), art);
export function movingPath(values: string[], stroke: string, width: number, seconds: number) {
	return path(
		values[0],
		stroke,
		width,
		values.every((v) => v === values[0]) ? '' : animate('d', values, seconds)
	);
}
