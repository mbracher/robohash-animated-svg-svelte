import { tau, type Point } from './svg.js';

const { sin, cos, PI, abs } = Math;

// Build one projected cross section. u is its depth in the stack and v traces
// the rim. Use the same parameterization on every frame for SVG interpolation.
export function section(
	form: number,
	profile: number,
	u: number,
	side: number,
	phase: number
): (v: number) => Point {
	const z = u - 0.5,
		bulge = sin(PI * u);
	const a = phase + u * 4.5;
	const lobes = 3 + (profile % 5);
	switch (form) {
		case 0: {
			// Chamber. Taper, swell or bend the column between the two scales.
			const width = [
				67 + 13 * bulge,
				46 + 40 * u,
				87 - 42 * u,
				40 + 50 * bulge,
				84 - 37 * bulge,
				69 + 18 * cos(2 * tau * u),
				52 + 30 * abs(sin(tau * u)),
				67 + 18 * sin(a),
				68,
				58 + 16 * cos(3 * tau * u)
			][profile];
			const axis = profile === 8 ? 26 * sin(a) : profile === 9 ? 43 * z : 0;
			return (v) => {
				const h = tau * v,
					r = width * (0.87 + 0.13 * cos(h * lobes + u * 5 + phase));
				return [axis + r * cos(h), 158 * z + r * 0.28 * sin(h) + 4 * sin(h * 2 - phase)];
			};
		}
		case 1: {
			// Sounding. Move the source below a plane, a ridge or paired wells.
			const drift = 18 * sin(phase),
				depth = 152 * z + 9 * cos(phase);
			const slope = profile % 2 ? -1 : 1;
			return (v) => {
				const x = (v - 0.5) * 223;
				let dx = x + drift,
					dy = depth;
				switch (profile) {
					case 1:
						dx = abs(x) - 49 + drift * 0.5;
						break;
					case 2:
						dx *= 0.36;
						dy += x * 0.44;
						break;
					case 3:
						dy = abs(depth) - 34;
						break;
					case 4:
						dx += 36 * sin(4 * PI * u + phase);
						break;
					case 5:
						dx = abs(x) - 52;
						dy += x * 0.48;
						break;
					case 6:
						dx *= 0.44;
						dy *= 1.33;
						break;
					case 7:
						dx = abs(x) - 44;
						dy = abs(depth) - 32;
						break;
					case 8:
						dx += x * 0.4;
						dy *= 0.43;
						break;
					case 9:
						dx += 37;
						dy += abs(x) * 0.63;
						break;
				}
				const r = Math.hypot(dx, dy);
				const wave =
					(33 + 29 * cos((0.087 + 0.006 * profile) * r - phase * 2)) * Math.exp((-r * r) / 4700);
				return [x + slope * 52 * z, u * 110 - 24 - wave - 20 * bulge ** 3];
			};
		}
		case 2: {
			// Accordion. Route the bellows along a bent spine.
			const bend = [
				0,
				48 * (bulge - 0.58),
				-46 * (bulge - 0.58),
				28 * sin(tau * u),
				-26 * sin(tau * u),
				58 * z,
				-54 * z,
				26 * cos(tau * u + phase),
				19 * sin(2 * tau * u),
				0
			][profile];
			const radius = profile === 9 ? 34 + 44 * u : profile === 5 ? 74 - 42 * u : 54;
			const r = radius + (12 + profile) * cos(a);
			return (v) => {
				const h = tau * v;
				return [
					z * 209 + 24 * cos(h) + 21 * sin(h) * sin(a),
					bend + r * sin(h) + 16 * cos(a) + 6 * sin(h * 3 + a)
				];
			};
		}
		case 3: {
			// Conduit. Round, fluted and faceted bores twist around a moving vanishing point.
			const base = 8 + u ** (1.05 + 0.14 * (profile % 4)) * 105;
			const twist = (profile % 2 ? 1 : -1) * u * 5.7 - phase;
			const aspect = [1, 0.84, 1.17, 1, 0.92, 1, 0.68, 1.15, 0.81, 0.59][profile];
			const drift = (profile < 5 ? 28 : 51) * (1 - u);
			return (v) => {
				const h = tau * v;
				const theta = h * lobes + twist;
				const radius =
					profile < 5
						? 0.84 + 0.16 * cos(theta)
						: cos(PI / lobes) / cos(Math.atan2(sin(theta), cos(theta)) / lobes);
				const r = base * radius;
				return [
					1.22 * r * cos(h) + drift * cos(phase),
					aspect * (r * sin(h) + 0.86 * drift * sin(phase))
				];
			};
		}
		case 4: {
			// Shears. Vary the aperture, blade taper and distance between pivots.
			const spread = [1.3, 1.92, 0.76, 1.57, 2.24, 1.04, 1.68, 0.94, 1.4, 1.94][profile];
			const angle = side * (z * spread + 0.21 * cos(phase));
			const length =
				[54, 44, 55, 42 + 25 * u, 42, 69 - 32 * u, 43 + 21 * bulge, 67, 48, 57][profile] +
				12 * sin(u * 3 + phase);
			const pivot = [64, 77, 52, 61, 73, 55, 69, 46, 74, 60][profile];
			return (v) => {
				const h = tau * v;
				const x = side * (pivot + cos(h) * length);
				const y = (9 + profile) * sin(h) + (profile >= 5 ? 17 * cos(2 * h + a) : 0);
				return [x * cos(angle) - y * sin(angle), x * sin(angle) + y * cos(angle)];
			};
		}
		case 5: {
			// Membrane. Both thread families sample the very same height field.
			const kx = [5, 0, 8, 2, 6, 0, 9, 4, 7, 3][profile],
				kz = [0, 5, 0, 7, -4, 9, 3, -7, 7, -2][profile];
			return (v) => {
				const x = side * (v - u),
					depth = v + u - 1;
				const standing =
					profile > 5 ? cos(kx * x + phase) * cos(kz * depth) : cos(phase + kx * x + kz * depth);
				const y =
					(profile === 9 ? 88 : 55) * depth -
					66 * bulge * sin(PI * v) * standing -
					24 * cos(depth * 4 + phase);
				return [x * 135, y + 6];
			};
		}
		case 6: {
			// Hourglass. Shift the neck and change the flare independently of the twist.
			const neck = [0.5, 0.32, 0.68, 0.44, 0.56, 0.4, 0.6, 0.5, 0.5, 0.5][profile];
			const t = u < neck ? 1 - u / neck : (u - neck) / (1 - neck);
			const rim = profile === 3 ? 92 - 44 * u : profile === 4 ? 48 + 44 * u : 89;
			const width = 13 + (rim - 13) * t ** [2, 1.2, 1.2, 0.7, 0.7, 3, 3, 1, 1.6, 2.6][profile];
			const axis =
				profile === 7 ? 48 * (bulge - 0.5) : profile >= 8 ? 32 * sin(tau * u + phase) : 11 * sin(a);
			return (v) => {
				const h = tau * v,
					r = width * (0.9 + 0.1 * cos(lobes * h - a));
				return [axis + r * cos(h), 204 * z + r * 0.24 * sin(h)];
			};
		}
		case 7: {
			// Nautilus. Ribs follow tight coils, open crescents or a second winding.
			const angle = (5.1 + profile * 0.87) * u + phase;
			const r = 10 + 87 * u,
				width = 8 + u * (profile % 2 ? 34 : 22);
			const pitch = profile < 5 ? 14 : 7;
			return (v) => {
				const h = tau * v,
					radial = r + width * cos(h);
				const along = pitch * sin(h) + ((profile % 3) - 1) * width * 0.65 * cos(h);
				return [
					radial * cos(angle) - along * sin(angle),
					radial * sin(angle) + along * cos(angle) + width * 0.4 * sin(h + a)
				];
			};
		}
		case 8: {
			// Crown. Tip the circle of rising petals toward the viewer.
			const angle = u * tau + phase;
			const height = 44 + 21 * cos(lobes * u * tau + phase);
			const tilt = [0.47, 0.24, 0.74, 0.36, 0.61, 0.8, 0.31, 0.52, 0.7, 0.42][profile];
			const flare = profile < 5 ? 0 : 32 * sin(phase + u * tau * 2);
			return (v) => {
				const h = tau * v,
					r = 73 + 27 * cos(h) + flare * sin(h);
				return [
					r * cos(angle) + (11 + profile * 2) * sin(h) * sin(angle),
					tilt * r * sin(angle) + height * sin(h) - height + 44
				];
			};
		}
		default: {
			// Fork. Open into a Y, a lyre, a trident or a pair of curving horns.
			const split = branchDepth(profile, u);
			const reach = [
				77 * split ** 0.8,
				86 * sin(PI * split * 0.84),
				83 * split ** 2,
				81 * sin(PI * split * 0.5),
				96 * split,
				86 * Math.sqrt(split),
				93 * split ** 0.65,
				79 * split,
				89 * split ** 0.6,
				78 * split ** 0.85
			][profile];
			const r = (41 - 17 * split) * (side === 0 ? 0.65 : 1);
			const bend = profile > 6 ? 27 * sin(PI * u * 2) : 0;
			return (v) => {
				const h = tau * v,
					radius = r * (1 + 0.12 * cos(lobes * h + a));
				return [
					bend + side * reach + radius * cos(h),
					99 - 193 * u + 0.43 * radius * sin(h) + 8 * sin(a + side * split)
				];
			};
		}
	}
}

export function branchDepth(profile: number, u: number) {
	const joint = [0.32, 0.19, 0.28, 0.48, 0.54, 0.24, 0.33, 0.41, 0.27, 0.15][profile];
	return Math.max(0, (u - joint) / (1 - joint));
}
