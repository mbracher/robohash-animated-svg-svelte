/* global crypto, TextEncoder, Path2D */
/* Standalone design study. No change to the package's SVG renderer. */
globalThis.abstractArt = (() => {
	const forms = {
		molecular: [
			'Cluster',
			'Double helix',
			'Cage',
			'Branching chain',
			'Spiral',
			'Crystal lattice',
			'Twin rings',
			'Orbital shell',
			'Folded ribbon',
			'Starburst'
		],
		mechanical: [
			'Planetary gears',
			'Radial press',
			'Cam wave',
			'Gyroscope',
			'Mechanical iris',
			'Kinetic sculpture',
			'Magnetic engine',
			'Belt drive',
			'Scissor lift',
			'Turbine'
		],
		dataflow: [
			'Broadcast',
			'Reduce',
			'Pipeline',
			'Parallel workers',
			'Feedback',
			'Batch',
			'Sort',
			'Filter',
			'Buffer',
			'Shuffle'
		]
	};
	const traits = ['Form', 'Assembly', 'Parts', 'Pose', 'Body color', 'Accent'];
	const radix = 10;
	const capacity = radix ** traits.length;
	// The first digit fixes the form. The last five span all its variants.
	// Coprime strides vary every trait within a row of ten. The higher digits
	// shift the last four columns so no two rows have a common design.
	function variation(original, offset) {
		const code = [original[0]];
		const row = offset % radix;
		const strides = [0, 3, 7, 9, 1, 3];
		for (let j = 1; j < traits.length; j++) {
			const column = j === 1 ? 0 : Math.floor(offset / radix ** (j - 1)) % radix;
			code.push((original[j] + row * strides[j] + column) % radix);
		}
		return code;
	}

	// Match the robot's 44-bit SHA-512 chunks. Keep each choice independent.
	async function fromText(text) {
		const digest = await crypto.subtle.digest('SHA-512', new TextEncoder().encode(text));
		const hex = Array.from(new Uint8Array(digest), (n) => n.toString(16).padStart(2, '0')).join('');
		return traits.map((_, i) => parseInt(hex.slice(i * 11, i * 11 + 11), 16) % radix);
	}
	const { sin, cos, PI, sqrt, floor, min, max, abs } = Math,
		T = 2 * PI;
	const wrap = (x) => x - floor(x),
		lerp = (p, q, t) => p.map((v, i) => v + (q[i] - v) * t);
	const mix = (x, y, n) => 'color-mix(in srgb,' + x + ' ' + n + '%,' + y + ')';
	const ink = '#142034',
		paper = '#ffffff';
	const hues = [214, 157, 273, 10, 190, 333, 246, 92, 37, 310];
	function huesFor(primary, accent) {
		const hue = hues[primary];
		return [hue, (hue + 66 + accent * 25) % 360];
	}
	function colors(primary, accent) {
		const [hue, secondary] = huesFor(primary, accent);
		// Keep the secondary hue away from the primary even for neighboring digits.
		return [`hsl(${hue} 78% ${hue === 92 ? 37 : 48}%)`, `hsl(${secondary} 88% 53%)`];
	}
	function render(canvas, category, digits, seconds = 0) {
		const ctx = canvas.getContext('2d');
		const [form, assembly, parts, pose, primary, accent] = digits;
		const count = assembly % 5,
			heavy = assembly >= 5,
			style = parts % 5,
			collar = parts >= 5;
		const weight = heavy ? 1.22 : 0.81;
		const [a, hot] = colors(primary, accent);
		const b = mix(a, ink, 56),
			edge = mix(ink, a, 85),
			base = mix(ink, a, 60),
			steel = mix(paper, base, 58),
			light = mix(paper, a, 88),
			shade = mix(hot, ink, 65);
		const tilt = ((pose % 5) - 2) * 0.31,
			depth = pose < 5 ? 1 : 0.73;
		const t = (seconds * T) / 8;
		const size = canvas.width;
		ctx.setTransform(size / 260, 0, 0, size / 260, size / 2, size / 2);
		ctx.clearRect(-130, -130, 260, 260);
		ctx.rotate(tilt);
		ctx.scale(1, depth);
		ctx.lineJoin = 'round';
		ctx.lineCap = 'round';
		function path(ps, c, w = 0) {
			ctx.beginPath();
			ps.forEach(([x, y]) => ctx.lineTo(x, y));
			if (w) {
				ctx.lineWidth = w;
				ctx.strokeStyle = c;
				ctx.stroke();
			} else {
				ctx.closePath();
				ctx.fillStyle = c;
				ctx.fill();
			}
		}
		function polygon(x, y, r, n, h = 0) {
			return Array.from({ length: n }, (_, i) => [
				x + r * cos(h + (T * i) / n),
				y + r * sin(h + (T * i) / n)
			]);
		}
		function mark(x, y, r, color, h = 0) {
			if (style === 0) circle(x, y, r, color);
			else if (style === 4)
				path(
					polygon(x, y, r, 12, h).map(([u, v], i) => (i % 2 ? lerp([x, y], [u, v], 0.62) : [u, v])),
					color
				);
			else path(polygon(x, y, r, [0, 4, 6, 3][style], h - 0.5 * PI), color);
		}
		function shape(path, color, stroke, width = 1) {
			ctx.fillStyle = color;
			ctx.fill(path, 'evenodd');
			if (stroke) {
				ctx.lineWidth = width;
				ctx.strokeStyle = stroke;
				ctx.stroke(path);
			}
		}
		function circle(x, y, r, c, s, w) {
			const p = new Path2D();
			p.arc(x, y, r, 0, T);
			shape(p, c, s, w);
		}
		function line(x, y, u, v, width, c) {
			ctx.beginPath();
			ctx.moveTo(x, y);
			ctx.lineTo(u, v);
			ctx.lineWidth = width;
			ctx.strokeStyle = c;
			ctx.stroke();
		}
		function rect(x, y, w, h, r, c, s) {
			const p = new Path2D();
			p.roundRect(x, y, w, h, r);
			shape(p, c, s);
		}
		function at(x, y, h, fn) {
			ctx.save();
			ctx.translate(x, y);
			ctx.rotate(h);
			fn();
			ctx.restore();
		}
		function molecule() {
			const items = [],
				bond = mix(ink, a, 52);
			function point(x, y, z, pitch = 0) {
				return [x, y * cos(pitch) - z * sin(pitch), z * cos(pitch) + y * sin(pitch)];
			}
			function bead(p, r, c) {
				p.radius = r * (heavy ? 1.1 : 0.88);
				items.push({ p, r: p.radius, c, z: p[2] + p.radius * 0.52 });
				return p;
			}
			function rod(p, q, r = 4, c = bond) {
				const length = Math.hypot(...p.map((v, i) => v - q[i])),
					start = min(0.4, (0.72 * p.radius) / length),
					end = 1 - min(0.4, (0.72 * q.radius) / length);
				for (let j = 0; j < 5; j++) {
					const u = lerp(p, q, start + ((end - start) * j) / 5),
						v = lerp(p, q, start + ((end - start) * (j + 1)) / 5);
					items.push({ p: u, q: v, r: r * weight, c, z: (u[2] + v[2]) / 2 });
				}
			}
			function ring(n, r, y, angle, pitch, color, dx = 0, dy = 0) {
				const row = [];
				for (let i = 0; i < n; i++) {
					const h = angle + (T * i) / n;
					const pt = point(r * cos(h), y, r * sin(h), pitch);
					pt[0] += dx;
					pt[1] += dy;
					row.push(bead(pt, 13, i === 0 ? hot : color));
				}
				row.forEach((v, i) => rod(v, row[(i + 1) % n], 5, color));
				return row;
			}
			if (form === 0) {
				const core = bead([0, 0, 0], 30, a),
					n = 3 + count;
				for (let side of [-1, 1])
					for (let i = 0; i < n; i++) {
						const h = t * side + (T * i) / n + (side === 1 ? 0.92 : 0.17),
							radius = 66 + 6 * sin(i * 3);
						const p = bead(
							point(radius * cos(h), side * 41, radius * sin(h), 0.35),
							i === 0 ? 20 : 15,
							i === 0 ? hot : side === 1 ? a : b
						);
						rod(core, p, 6);
						if (i % 2 === 0)
							rod(
								p,
								bead(
									point(
										(radius + 13) * cos(h + 0.31),
										side * 66,
										(radius + 13) * sin(h + 0.31),
										0.35
									),
									9,
									b
								)
							);
					}
			} else if (form === 1 || form === 8) {
				const n = 9 + count * 2,
					prev = [];
				for (let i = 0; i < n; i++) {
					const pair = [],
						f = i / (n - 1) - 0.5;
					for (let j = 0; j < 2; j++) {
						const h = t + f * T * 1.14 + j * PI,
							folded = form === 8;
						const c = j ? hot : a,
							p = bead(
								point(
									folded ? 46 * sin(f * T * 1.6) + 32 * (j - 0.5) : 43 * cos(h),
									(folded ? 162 : 181) * f,
									folded ? 36 * cos(h) : 43 * sin(h),
									folded ? 0.38 : 0
								),
								9,
								c
							);
						if (i) rod(prev[j], p, 6, c);
						prev[j] = p;
						pair.push(p);
					}
					rod(...pair, 3.8, i % 3 === 0 ? hot : bond);
				}
			} else if (form === 2) {
				const n = 4 + count;
				const left = ring(n, 74, -46, t, 0.53, a),
					right = ring(n, 74, 46, t + PI / n + 0.45 * sin(2 * t), 0.53, b);
				left.forEach((v, i) => {
					rod(v, right[i]);
					rod(v, right[(i + n - 1) % n]);
				});
				bead([0, 0, 0], 22, hot);
			} else if (form === 3) {
				const n = 4 + count;
				let prev;
				for (let i = 0; i < n; i++) {
					const side = i % 2 ? 1 : -1,
						y = 142 * (i / (n - 1) - 0.5),
						h = t + i * 1.6;
					const trunk = bead([13 * side, y, 0], 14, a);
					if (i) rod(prev, trunk, 6);
					prev = trunk;
					const branch = bead([side * (49 + 13 * cos(h)), y - 6, 25 * sin(h)], 12, b);
					rod(trunk, branch);
					for (const dir of [-1, 1])
						rod(
							branch,
							bead([side * (67 + 8 * cos(h)), y + dir * 16, dir * 20 * sin(h)], 8, hot),
							3
						);
				}
			} else if (form === 4) {
				let last = bead([0, 0, 0], 15, hot);
				const n = 15 + count * 4;
				for (let i = 1; i <= n; i++) {
					const f = i / n,
						h = 1.84 * T * f + t,
						r = 9 + 89 * f;
					const p = bead(
						[r * cos(h), r * sin(h), 30 * sin(h * 2 + t)],
						7 + 6 * f,
						i % 4 === 0 ? hot : a
					);
					rod(last, p, 5);
					last = p;
				}
			} else if (form === 5) {
				const rows = 2 + count,
					points = [];
				for (let i = 0; i < rows; i++) {
					const height = 131 * (i / (rows - 1) - 0.5);
					const row = ring(4, 67, height, t + 0.48, 0.35, i % 2 ? b : a);
					if (i) row.forEach((p, j) => rod(p, points[i - 1][j]));
					points.push(row);
				}
			} else if (form === 6) {
				const n = 5 + count;
				for (const side of [-1, 1]) {
					ring(n, 53, 0, t * side, 0.93, side > 0 ? a : b, side * 44, side * 17);
				}
			} else if (form === 7) {
				bead([0, 0, 0], 28, hot);
				for (let i = 0; i < count + 2; i++) {
					const angle = (i * PI) / (count + 2),
						n = 18;
					let prev;
					for (let j = 0; j <= n; j++) {
						const h = t + i + (j * T) / n,
							x = 91 * cos(h),
							y = 32 * sin(h);
						const p = bead(
							[x * cos(angle) - y * sin(angle), x * sin(angle) + y * cos(angle), 73 * sin(h)],
							j === 0 ? 17 : 3,
							j === 0 ? hot : a
						);
						if (prev) rod(prev, p, 2.4, b);
						prev = p;
					}
				}
			} else {
				const center = bead([0, 0, 0], 24, hot),
					n = 5 + count;
				for (let i = 0; i < n; i++) {
					const h = t + (T * i) / n;
					const p = bead([55 * cos(h), 55 * sin(h), 22 * sin(t + i)], 13, a);
					rod(center, p, 5);
					for (const j of [-1, 1]) {
						const angle = h + j * (0.14 + 0.09 * sin(t * 3));
						rod(
							p,
							bead([95 * cos(angle), 95 * sin(angle), j * 27 * cos(t + i)], 10, j === 1 ? hot : b)
						);
					}
				}
			}
			const project = ([x, y, z]) => [(x * 540) / (540 - z), (y * 540) / (540 - z)];
			for (const { p, q, r, c, z } of items.sort((x, y) => x.z - y.z)) {
				const [x, y] = project(p),
					s = (r * 540) / (540 - z),
					color = mix(c, paper, 100 - min(42, Math.round(max(0, -z) * 0.42)));
				if (q) line(x, y, ...project(q), 2 * s, color);
				else {
					const g = ctx.createRadialGradient(x - 0.32 * s, y - 0.4 * s, 0, x, y, s);
					g.addColorStop(0, mix(color, paper, 36));
					g.addColorStop(0.52, color);
					g.addColorStop(1, mix(color, ink, 57));
					if (collar) mark(x, y, s * 1.14, edge);
					mark(x, y, s, g);
				}
			}
		}

		function pin(x, y, r, h = 0) {
			circle(x, y, r * 1.1, edge);
			if (collar) circle(x, y, r * 0.92, hot);
			mark(x, y, r * (collar ? 0.71 : 0.93), light, h);
			circle(x, y, r * 0.22, base);
		}
		function gear(x, y, n, r, h, col, internal = false) {
			const p = new Path2D(),
				step = T / n;
			for (let i = 0; i < n; i++)
				for (const [k, d] of [
					[-0.5, -3.3],
					[-0.32, -3.3],
					[-0.16, 3.1],
					[0.16, 3.1],
					[0.32, -3.3]
				]) {
					const angle = h + (i + k) * step,
						R = r + (internal ? -d : d);
					p.lineTo(x + R * cos(angle), y + R * sin(angle));
				}
			p.closePath();
			if (internal) {
				p.moveTo(x + r + 14, y);
				p.arc(x, y, r + 14, 0, T);
			} else {
				const holes = n > 14 ? 4 + style : 2 + style;
				for (let i = 0; i < holes; i++) {
					const u = x + r * 0.55 * cos(h + (T * i) / holes),
						v = y + r * 0.55 * sin(h + (T * i) / holes);
					p.moveTo(u + r * 0.144 * weight, v);
					p.arc(u, v, r * 0.144 * weight, 0, T);
				}
			}
			at(0, 5, 0, () => shape(p, edge, edge, 1.3));
			at(0, 2, 0, () => shape(p, base));
			shape(p, col, edge, 1.1);
			if (!internal) {
				pin(x, y, r * 0.31, h);
				if (n === 18)
					at(x, y, h, () => {
						circle(0, -6, 2, edge);
						circle(5.196, 3, 2, edge);
						circle(-5.196, 3, 2, edge);
						circle(0, 0, 4, light);
					});
			}
		}
		function gears(t) {
			ctx.translate(0, -3);
			ctx.scale(1, 0.86);
			const N = count + 2,
				h = t + 0.33;
			circle(0, 0, 108, edge);
			circle(0, 0, 99, base);
			gear(0, 0, 42, 94.5, 0, steel, true);
			for (let i = 0; i < 12; i++)
				pin(101 * cos((i * T) / 12), 101 * sin((i * T) / 12), 3, (PI * i) / 6);
			for (let i = 0; i < N; i++) {
				const q = h + (i * T) / N;
				line(0, 0, 67.5 * cos(q), 67.5 * sin(q), 15, steel);
			}
			gear(0, 0, 18, 40.5, (h * 60) / 18, hot);
			for (let i = 0; i < N; i++) {
				const q = h + (i * T) / N;
				gear(
					67.5 * cos(q),
					67.5 * sin(q),
					12,
					27,
					(30 * q - 60 * h + PI) / 12,
					i === 0 ? a : light
				);
			}
		}
		function press(t) {
			ctx.scale(1, 0.93);
			const n = count + 3,
				h = 2 * t + 0.38,
				x = 16 * cos(h),
				y = 16 * sin(h);
			circle(0, 4, 47, edge);
			circle(0, 0, 47, b);
			circle(0, 0, 40, edge);
			at(0, 0, h, () => {
				circle(0, 0, 34, steel);
				circle(-15, 0, 13, base);
				for (let j of [-1, 1]) circle(0, j * 24, 5, base);
			});
			for (let i = 0; i < n; i++) {
				const q = (i * T) / n - PI / 2;
				at(0, 0, q, () => {
					const X = 16 * cos(h - q),
						Y = 16 * sin(h - q),
						s = X + sqrt(58 * 58 - Y * Y);
					rect(44, -20, 47, 40, 6, edge);
					rect(44, -17, 47, 34, 4, base);
					for (let j of [-1, 1]) {
						rect(47, j * 15 - 3, 42, 6, 2, steel);
						for (let k = 0; k < 4; k++) rect(51 + k * 10, j * 16 - 4, 4, 8, 1, light);
					}
					rect(50, -11, 48, 22, 3, edge);
					rect(s, -9, 32, 18, 3, a, edge);
					rect(s + 2, -6, 28, 4, 2, light);
					rect(s + 25, -13, 11, 26, 2, hot, edge);
					for (let k = 0; k <= style; k++)
						line(
							s + 27,
							-9 + (18 * (k + 1)) / (style + 2),
							s + 33,
							-9 + (18 * (k + 1)) / (style + 2),
							2,
							edge
						);
					line(X, Y, s, 0, 12 * weight, edge);
					line(X, Y, s, 0, 8 * weight, steel);
					line(X, Y, s, 0, 3, light);
					pin(s, 0, 7, h - q);
				});
			}
			pin(x, y, 11, h);
		}
		function wave(t) {
			const n = 3 + count,
				dx = 150 / (n - 1),
				h = t * 2 + 0.12;
			const axis = (x) => x * 0.81,
				level = (x) => x * 0.33 + 28;
			const disc = (x, y, r, c, stroke) => {
				const p = new Path2D();
				p.ellipse(x, y, r * 0.54, r, 0, 0, T);
				shape(p, c, stroke, 1.3);
			};
			line(axis(-102), level(-102), axis(102), level(102), 13, edge);
			line(axis(-102), level(-102) - 2, axis(102), level(102) - 2, 6, steel);
			for (let i = 0; i < n; i++) {
				const u = i * dx - 75,
					x = axis(u),
					y = level(u),
					q = h + (i * T) / n;
				const cx = x - 8 * cos(q),
					cy = y + 16 * sin(q),
					top = cy - sqrt(26 * 26 - ((x - cx) / 0.54) ** 2);
				for (let j = -7; j <= 0; j++)
					disc(cx + j, cy + j * 0.4, 26, j === 0 ? (i % 2 ? a : b) : edge, j === 0 ? edge : null);
				pin(x, y, 10 * weight, q);
				disc(cx - 9 * cos(q), cy + 16 * sin(q), 3.7, hot);
				line(x, top - 4, x, top - 51, 10 * weight, edge);
				line(x - 1, top - 4, x - 1, top - 51, 5, steel);
				circle(x, top - 4, 6, edge);
				circle(x, top - 4, 3, light);
				rect(x - 10, y - 57, 20, 13, 3, base, edge);
				rect(x - 9, y - 56, 18, 4, 2, light);
				rect(x - 10, top - 59, 20, 10, style, hot, edge);
				rect(x - 8, top - 58, 16, 3, 1, mix(hot, paper, 55));
			}
			line(axis(75), level(75), axis(102), level(102), 12, edge);
			pin(axis(102), level(102), 8, h);
		}
		function gyro(t) {
			const n = count + 2;
			function rim(i, front) {
				const r = 101 - (66 * i) / (n - 1),
					h = i * 0.64 + t * (i % 2 ? 0.63 : -0.47),
					k = 0.22 + 0.72 * abs(cos(t + i * 1.05 + 0.6));
				const start = front ? 0 : PI,
					c = i === 0 ? a : i % 2 ? hot : steel;
				at(0, 0, h, () => {
					const arc = Array.from({ length: 41 }, (_, j) => [
						r * cos(start + (j * PI) / 40),
						r * k * sin(start + (j * PI) / 40)
					]);
					path(arc, edge, 11 * weight);
					path(arc, c, 7 * weight);
					if (front) for (const j of [-1, 1]) pin(j * r, 0, 9, h);
				});
			}
			for (let i = 0; i < n; i++) rim(i, false);
			circle(0, 0, 25, edge);
			circle(0, 0, 21, hot);
			pin(0, 0, 16, t);
			for (let i = n - 1; i >= 0; i--) rim(i, true);
		}
		function iris(t) {
			const n = 5 + count,
				open = 34 + 22 * sin(t * 2),
				phase = t * 0.3;
			circle(0, 0, 105, edge);
			circle(0, 0, 100, steel);
			circle(0, 0, 86, base);
			circle(0, 0, open, light);
			for (let i = 0; i < n; i++) {
				const h = phase + (T * i) / n,
					next = h + T / n,
					twist = 0.16 + style * 0.12 + open * 0.012;
				const blade = new Path2D();
				blade.arc(0, 0, 87, h, next);
				blade.quadraticCurveTo(
					78 * cos(next + twist * 0.8),
					78 * sin(next + twist * 0.8),
					open * cos(next + twist),
					open * sin(next + twist)
				);
				blade.arc(0, 0, open, next + twist, h + twist, true);
				blade.quadraticCurveTo(
					78 * cos(h + twist * 0.8),
					78 * sin(h + twist * 0.8),
					87 * cos(h),
					87 * sin(h)
				);
				shape(blade, i % 2 ? b : a, edge, 2 * weight);
				pin(93 * cos(h), 93 * sin(h), 8, h);
				at(0, 0, h + twist, () => line(open + 6, 0, open + 13, 0, 6 * weight, hot));
			}
		}
		function sculpture(t) {
			const n = 2 + count;
			for (let i = 0; i < n; i++)
				at(0, 0, t + (T * i) / n + 0.25, () => {
					line(0, 0, 68, 0, 17 * weight, edge);
					line(0, 0, 68, 0, 12 * weight, a);
					at(68, 0, -t * 3 + i * 1.83, () => {
						line(-33, 0, 33, 0, 10 * weight, base);
						for (const j of [-1, 1]) {
							circle(33 * j, 0, 14, edge);
							circle(33 * j, 0, 11, j > 0 ? hot : steel);
						}
						pin(0, 0, 15, t);
					});
				});
			circle(0, 0, 26, base);
			pin(0, 0, 20, t);
		}
		function magnetic(t) {
			const n = count + 3;
			for (let i = 0; i < n; i++)
				at(0, 0, (i * T) / n - PI / 2, () => {
					const p = 57 + 16 * sin(t * 3 + (i * T) / n);
					line(22, 0, p, 0, 4, steel);
					rect(83, -15, 21, 30, 4, edge);
					rect(80, -12, 16, 24, 3, a);
					rect(p - 14, -12, 25, 24, 4, base);
					rect(p - 14, -12, 10, 24, 3, hot);
					pin(p, 0, 9, t);
					for (let j = 0; j < 3; j++)
						line(83 + 5 * j, -14 * weight, 83 + 5 * j, 14 * weight, 3, light);
				});
			circle(0, 0, 26, edge);
			circle(0, 0, 22, hot);
			pin(0, 0, 16, -t);
		}
		function belt(t) {
			const n = count + 2,
				r = n === 2 ? 40 : 32;
			const points = polygon(0, 0, 71, n, -0.35);
			// Follow the outside tangent between each pair of pulley rims.
			const perimeter = new Path2D();
			points.forEach(([x, y], i) => {
				const h = (i * T) / n - 0.35;
				perimeter.arc(x, y, r, h - PI / n, h + PI / n);
			});
			perimeter.closePath();
			ctx.strokeStyle = edge;
			ctx.lineWidth = 10 * weight;
			ctx.stroke(perimeter);
			ctx.save();
			ctx.setLineDash([6, 9]);
			ctx.lineDashOffset = 2 * t * r;
			ctx.strokeStyle = steel;
			ctx.lineWidth = 3;
			ctx.stroke(perimeter);
			ctx.restore();
			points.forEach(([x, y], i) => {
				circle(x, y, r, edge);
				circle(x, y, r - 3, i % 2 ? a : hot);
				at(x, y, -t * 2, () => {
					for (const [u, v] of polygon(0, 0, r * 0.64, 3 + style)) mark(u, v, r * 0.19, edge);
					pin(0, 0, r * 0.41, t);
				});
			});
		}
		function lift(t) {
			const n = count + 2,
				length = 150 / n,
				yStep = length * (0.9 + 0.35 * sin(t * 2)),
				x = sqrt((length * 1.48) ** 2 - yStep ** 2) * 0.5;
			for (let i = 0; i < n; i++) {
				const y = (i - n / 2) * yStep;
				for (const sign of [-1, 1]) {
					line(sign * x, y, -sign * x, y + yStep, 12 * weight, edge);
					line(sign * x, y, -sign * x, y + yStep, 8 * weight, sign > 0 ? a : steel);
					pin(sign * x, y, 7, t);
				}
				circle(0, y + yStep / 2, 10, hot);
				pin(0, y + yStep / 2, 8, t);
			}
			for (const sign of [-1, 1]) {
				const y = (sign * n * yStep) / 2;
				rect(-69, y - 9, 138, 18, 5, edge);
				rect(-66, y - 7, 132, 9, 3, a);
				for (const end of [-1, 1]) pin(end * x, y, 9, t);
			}
		}
		function turbine(t) {
			const n = count + 4;
			ctx.scale(1, 0.84);
			circle(0, 6, 109, edge);
			circle(0, 0, 109, steel);
			circle(0, 0, 101, base);
			for (let i = 0; i < n; i++)
				at(0, 0, -t * 2 + (i * T) / n, () => {
					const blade = new Path2D('M9 -8 Q58 -41 97 -12 Q89 17 75 29 Q47 3 12 11Z');
					shape(blade, i === 0 ? hot : a, edge, 3 * weight);
					path(
						[
							[22, 1],
							[85, 1],
							[75, 23]
						],
						i === 0 ? shade : b
					);
					pin(79, -6, 9, -t);
				});
			circle(0, 0, 32 * weight, edge);
			circle(0, 0, 28 * weight, hot);
			pin(0, 0, 19 * weight, t);
		}
		function rail(ps) {
			path(
				ps.map(([x, y]) => [x, y + 3]),
				edge,
				8 * weight
			);
			path(ps, steel, 7 * weight);
			path(ps, light, 2);
		}
		function block([x, y], r, c, h = 1, z = 0.785, n = 4) {
			const H = r * h,
				P = Array.from({ length: n }, (_, i) => [
					x + r * cos(z + (i * T) / n),
					y - H / 2 + 0.54 * r * sin(z + (i * T) / n)
				]);
			const Q = P.map(([u, v]) => [u, v + H]);
			path(Q, edge);
			for (let i = 0; i < n; i++) {
				const j = (i + 1) % n;
				if (P[i][0] > P[j][0]) {
					const s = cos(z + ((i + 0.5) * T) / n);
					path([P[i], P[j], Q[j], Q[i]], mix(c, ink, 68 - 24 * s));
				}
			}
			path(P, mix(c, paper, 79));
			path([...P, P[0]], mix(c, paper, 49), 0.8);
			return [x, y - H / 2];
		}
		function chip(p, r, c, h) {
			const n = [4, 6, 3, 8, 16][style];
			r *= heavy ? 1.06 : 0.92;
			const q = block(p, r, base, 0.46, h, n);
			const u = block(q, r * 0.89, light, 0.33, h, n);
			block(u, r * 0.62, c, 0.46, h, n);
			if (collar) block([p[0], u[1] - r * 0.22], r * 0.32, edge, 0.24, h, n);
		}
		function packet(p, c = hot, r = 9, h = 0) {
			block(p, r * weight, c, 1, 0.23 + h, [4, 6, 3, 8, 12][style]);
			if (collar) block([p[0], p[1] - r * weight * 0.52], r * 0.45, edge, 0.21, 0.23 + h);
		}
		function broadcast(t) {
			const rays = [];
			for (let i = 0; i < 4 + count; i++) {
				const h = (T * i) / (4 + count) - 0.5,
					point = (r) => [r * cos(h), 0.89 * r * sin(h) + 4];
				rays.push([point(0), point(95), h]);
			}
			rays.forEach(([p, q]) => rail([p, q]));
			function draw([p, q, h]) {
				const s = wrap(t + 0.48);
				chip(q, 17, s > 0.84 ? hot : a, h);
				packet(lerp(p, q, s), hot, 9, t * T);
			}
			rays.filter((v) => v[1][1] < 0).forEach(draw);
			chip([0, 5], 40, b, (t * T) / 4);
			packet([0, -19], hot, 14, -t * T);
			rays.filter((v) => v[1][1] >= 0).forEach(draw);
		}
		function reduce(t) {
			const ring = (y, r, h, start, end, c) => {
				const point = (q) => [r * cos(q), y + r * 0.34 * sin(q)];
				const arc = Array.from({ length: 41 }, (_, i) => point(start + ((end - start) * i) / 40));
				path(
					arc.map(([x, y]) => [x, y + 7]),
					edge,
					10 * weight
				);
				path(arc, c, 10 * weight);
				for (let i = 0; i < 8; i++) {
					const q = wrap(i / 8 + h) * T;
					if (q >= start && q < end) path([point(q), point(q + 0.11)], light, 6);
				}
			};
			packet([0, 72 + 26 * wrap(t + 0.45)], hot, 14, t * T);
			for (let i = 2; i >= 0; i--) {
				const y = -52 + i * 53,
					r = 89 - i * 29,
					h = t * (i === 1 ? -1 : 1);
				ring(y, r, h, PI, T, [a, b, shade][i]);
				const s = wrap(t + 0.31);
				for (let j = 0; j < 4 + count - i; j++) {
					const q = T * (j / (4 + count - i) + h),
						R = (r - 16) * (1 - s * 0.53);
					packet(
						[R * cos(q), y - 23 + 53 * s + R * 0.32 * sin(q)],
						i === 2 ? hot : j % 2 ? b : a,
						9 + i * 1.6,
						q
					);
				}
				ring(y, r, h, 0, PI, [a, b, shade][i]);
			}
		}
		function pipeline(t) {
			// Fold the track in runs, leaving clearance for each processor.
			const track = [
				[-87, -40],
				[0, -83],
				[86, -44],
				[-86, 44],
				[0, 83],
				[87, 40]
			];
			const stops = [
				0,
				1,
				2,
				...Array.from({ length: count }, (_, i) => 2 + (i + 1) / (count + 1)),
				3,
				4,
				5
			];
			const stations = stops.map((v) => {
				const k = min(4, floor(v));
				return lerp(track[k], track[k + 1], v - k);
			});
			rail(track);
			stations.forEach((p, i) => {
				const c = i < 2 ? a : i < stations.length - 2 ? b : hot;
				if (i) packet(lerp(stations[i - 1], p, wrap(t + 0.52)), i < 3 ? a : hot, 9, t * T);
				chip(p, i > 2 && i < stations.length - 3 ? 14 : 19, c, (t * PI) / 2);
			});
		}
		function parallel(t) {
			const top = [0, -84],
				bottom = [0, 85],
				s = wrap(t + 0.27),
				n = 2 + count;
			const workers = Array.from({ length: n }, (_, i) => [-76 + (152 * i) / (n - 1), 0]);
			workers.forEach((p) => rail([top, p, bottom]));
			workers.forEach((p, i) => {
				if (s < 0.45) packet(lerp(top, p, s / 0.45), a, 10, t * T);
				if (s > 0.55) packet(lerp(p, bottom, (s - 0.55) / 0.45), hot, 10, t * T);
				chip(
					p,
					min(29, 78 / n),
					s > 0.39 && s < 0.61 ? hot : i % 2 ? b : a,
					((t * PI) / 2) * (i % 2 ? -1 : 1)
				);
			});
			chip(top, 30, a, PI / 6);
			chip(bottom, 30, hot, PI / 6);
		}
		function feedback(t) {
			const point = (h) => [93 * cos(h), 55 * sin(2 * h) + 26 * cos(h)],
				n = count + 2;
			for (const start of [-PI / 2, PI / 2]) {
				const arc = Array.from({ length: 81 }, (_, i) => point(start + (PI * i) / 80));
				rail(arc);
				for (let i = 0; i < n; i++) {
					const q = start + PI * wrap((i + t + 0.32) / n);
					packet(point(q), start < 0 ? a : hot, 10, q * 2);
				}
			}
			chip([0, 0], 32, hot, (-T * t) / 6);
			for (let i of [-1, 1]) chip(point(i < 0 ? PI : 0), 18, i < 0 ? hot : a, (T * t) / 4);
		}
		function batch(t) {
			const axis = [0, 26],
				s = wrap(t + 0.53),
				n = 2 + count;
			rail([
				[0, 25],
				[76, 65]
			]);
			const q = min(1, max(0, (s - 0.72) / 0.28)),
				stack = [];
			for (let j = 0; j < n; j++) {
				const p = [-72, -56 + (108 * j) / (n - 1)],
					dest = [0, 12 - (70 * j) / n];
				rail([p, dest]);
				chip(p, min(20, 73 / n), j % 2 ? hot : a, 0);
				const f = min(1, max(0, (s - (0.43 * j) / (n - 1)) / 0.27));
				stack.push(lerp(p, dest, f));
			}
			chip(axis, 46, base, 0);
			stack.forEach(([x, y], i) =>
				block([x + 72 * q, y + 40 * q], 29 + x * 0.21, i % 2 ? hot : a, 1.9 / n, 0)
			);
		}
		function sort(t) {
			const n = 3 + count;
			for (let i = 0; i < n; i++) {
				const x = -76 + (152 * i) / (n - 1),
					r = 70 / n;
				const h = 32 + 94 * ((1 + cos(T * t)) * 0.5 + (i / (n - 1)) * -cos(T * t));
				rail([
					[x, -76],
					[x, 70]
				]);
				block([x, 70 - h / 2], r, i % 2 ? a : hot, h / r, PI / 4);
				chip([x, 70 - h], r * 0.95, i % 2 ? hot : a, t * T);
			}
		}
		function filter(t) {
			const n = 3 + count;
			for (let i = 0; i < n; i++) {
				const x = -74 + (148 * i) / (n - 1),
					pass = i % 2 === 0,
					gate = [x, 0],
					s = wrap(t + i * 0.14 + 0.25);
				rail([[x, -80], gate, [x, pass ? 86 : 12]]);
				if (pass || s < 0.53) packet([x, -80 + s * 166], pass ? a : hot, 10, t * T);
				chip(gate, min(24, 78 / n), pass ? a : hot, pass ? t * T : 0);
			}
		}
		function buffer(t) {
			const n = count + 3;
			rail([
				[0, -99],
				[0, 99]
			]);
			for (let i = n - 1; i >= 0; i--) {
				const s = wrap((i + t + 0.38) / n),
					p = [0, -90 + s * 180];
				const r = sin(PI * s) * 34 + 17;
				block(p, r, i === 0 ? hot : a, 0.27, t * PI * 0.5, [4, 6, 3, 8, 16][style]);
				if (collar)
					block([0, p[1] - 7], r * 0.63, edge, 0.12, t * PI * 0.5, [4, 6, 3, 8, 16][style]);
			}
			chip([0, -90], 21, hot, 0);
			chip([0, 94], 21, a, 0);
		}
		function shuffle(t) {
			const n = count + 3;
			for (let i = 0; i < n; i++) {
				const x = -67 + (134 * i) / (n - 1),
					from = [x, -67],
					to = [-x, 67],
					f = wrap(t + 0.57 + i / n);
				rail([from, to]);
				chip(from, 63 / n, a, 0);
				chip(to, 63 / n, hot, 0);
				packet(lerp(from, to, f), f < 0.5 ? a : hot, 10, T * t);
			}
			chip([0, 0], 29, hot, (t * T) / 4);
		}
		if (category === 'molecular') molecule();
		else if (category === 'mechanical')
			[gears, press, wave, gyro, iris, sculpture, magnetic, belt, lift, turbine][form](t);
		else
			[broadcast, reduce, pipeline, parallel, feedback, batch, sort, filter, buffer, shuffle][form](
				seconds / 4
			);
	}
	return { render, fromText, variation, huesFor, forms, traits, capacity };
})();
