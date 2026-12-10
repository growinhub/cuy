/* PonGG · court.js — terreno de juego procedural
 *  · Deportes (líneas): football | basketball  → se dibujan en coordenadas del mundo (círculos siempre redondos)
 *  · Materiales (textura): cement | wood | dirt | grass → color + relieve horneado + mapa de brillo (rugosidad)
 *  · Color liso personalizado → superficie plana con las líneas del deporte
 *
 * three.js r49 no tiene bumpMap/normalMap en MeshPhongMaterial, y cámara y luces son fijas, así que el
 * relieve se hornea: un mapa de alturas procedural se convierte en sombreado "emboss" con la dirección de
 * la luz direccional de scene.js y se multiplica sobre el color. El mapa de brillo (specularMap) hace de
 * mapa de rugosidad: zonas pulidas/barnizadas brillan, las rugosas no.
 */
var PonGG = window.PonGG = window.PonGG || {};
(function (P) {
	var C = P.court = {};

	var SLAB_W = 4.5, SLAB_D = 2.7;       // losa completa (igual que la geometría de scene.js)
	var FIELD_W = 4, FIELD_D = 1.8;       // zona de juego (paredes laterales y fondos donde se marca punto)
	var LINE_W = 0.026;                   // grosor de las líneas en unidades del mundo
	var TEX_W = 2048, TEX_H = 1024;       // textura final (potencia de 2 → mipmaps)
	// La textura es 2:1 pero la losa 5:3: un píxel mide un 20 % más en z que en x. ANI lo compensa al dibujar detalles
	// (guijarros, nudos, briznas…) para que no salgan estirados; HC es la altura "canónica" isotrópica (ancho canónico = 2048).
	var ANI = (TEX_H / SLAB_D) / (TEX_W / SLAB_W), HC = TEX_H / ANI;
	var LIGHT_X = 0.42, LIGHT_Z = 0.32 * ANI;   // dirección de la luz en el plano de la textura (desde +x y desde el fondo)
	var TAU = Math.PI * 2;

	/* ---------------------------------------------------------------- utilidades */
	function mulberry(seed) {                       // PRNG determinista: la misma textura en cada carga
		return function () {
			seed |= 0; seed = seed + 0x6D2B79F5 | 0;
			var t = Math.imul(seed ^ seed >>> 15, 1 | seed);
			t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
			return ((t ^ t >>> 14) >>> 0) / 4294967296;
		};
	}
	function newCtx(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c.getContext('2d'); }
	function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
	function mix(a, b, t) { return a + (b - a) * t; }
	function smooth(a, b, v) { var t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
	function rgba(r, g, b, a) { return 'rgba(' + (r | 0) + ',' + (g | 0) + ',' + (b | 0) + ',' + a + ')'; }

	// ruido de valor fractal (fBm) en [0,1]; `cx` = celdas en horizontal de la octava base
	function fbm(w, h, rnd, cx, oct, pers) {
		var out = new Float32Array(w * h), amp = 1, tot = 0, o, x, y, i;
		for (o = 0; o < oct; o++) {
			var gx = Math.max(1, Math.round(cx * Math.pow(2, o))), gy = Math.max(1, Math.round(gx * SLAB_D / SLAB_W));
			var lat = new Float32Array((gx + 1) * (gy + 1));
			for (i = 0; i < lat.length; i++) lat[i] = rnd();
			var ix = new Int32Array(w), fx = new Float32Array(w);
			for (x = 0; x < w; x++) { var u = x / w * gx; ix[x] = u | 0; var f = u - ix[x]; fx[x] = f * f * (3 - 2 * f); }
			for (y = 0; y < h; y++) {
				var v = y / h * gy, iy = v | 0, g = v - iy, fy = g * g * (3 - 2 * g), r0 = iy * (gx + 1), r1 = r0 + gx + 1, row = y * w;
				for (x = 0; x < w; x++) {
					var k = ix[x], t0 = lat[r0 + k] + (lat[r0 + k + 1] - lat[r0 + k]) * fx[x], t1 = lat[r1 + k] + (lat[r1 + k + 1] - lat[r1 + k]) * fx[x];
					out[row + x] += amp * (t0 + (t1 - t0) * fy);
				}
			}
			tot += amp; amp *= pers;
		}
		for (i = 0; i < out.length; i++) out[i] /= tot;
		return out;
	}

	/* ---------------------------------------------------------------- superficie en construcción */
	var SEEDS = { cement: 11, wood: 23, dirt: 37, grass: 41 };
	function Surf(kind, W) {
		var H = W / 2;
		this.kind = kind; this.W = W; this.H = H; this.k = W / 2048;      // k: factor respecto a la resolución "canónica" 2048
		this.nw = W / 2; this.nh = H / 2;                                 // resolución de los campos de ruido
		this.rnd = mulberry(SEEDS[kind] || 1);
		this.col = newCtx(W, H);                                          // color
		this.hgt = newCtx(W, H);                                          // alturas (temporal, solo para el relieve)
		this.spc = newCtx(this.nw, this.nh);                              // brillo / rugosidad
		this.tmp = newCtx(this.nw, this.nh);
	}
	// reserva tres ImageData (color, altura, brillo) a resolución de ruido
	function mk(S) {
		var c = S.tmp.createImageData(S.nw, S.nh), h = S.tmp.createImageData(S.nw, S.nh), s = S.tmp.createImageData(S.nw, S.nh);
		return { ci: c, hi: h, si: s, c: c.data, h: h.data, s: s.data };
	}
	function flush(S, m) {                                                // vuelca las capas por píxel a los canvas finales
		S.col.imageSmoothingEnabled = S.hgt.imageSmoothingEnabled = true;
		S.tmp.putImageData(m.ci, 0, 0); S.col.drawImage(S.tmp.canvas, 0, 0, S.W, S.H);
		S.tmp.putImageData(m.hi, 0, 0); S.hgt.drawImage(S.tmp.canvas, 0, 0, S.W, S.H);
		S.spc.putImageData(m.si, 0, 0);
	}
	function vector(S) {                                                  // a partir de aquí se dibuja en coordenadas canónicas isotrópicas (2048 × HC)
		S.col.setTransform(S.k, 0, 0, S.k * ANI, 0, 0); S.hgt.setTransform(S.k, 0, 0, S.k * ANI, 0, 0); S.spc.setTransform(S.k / 2, 0, 0, S.k / 2 * ANI, 0, 0);
	}
	function count(S, n) { return Math.max(1, Math.round(n * S.k * S.k)); }
	function gray(g, a) { g = clamp(g, 0, 255) | 0; return rgba(g, g, g, a == null ? 1 : a); }
	function setPx(d, o, r, g, b) { d[o] = r; d[o + 1] = g; d[o + 2] = b; d[o + 3] = 255; }

	// relieve horneado: sombreado según la pendiente del mapa de alturas + oclusión en las hendiduras
	function emboss(S, K, cavity, step) {
		var W = S.W, H = S.H, st = step || 1;
		var hd = S.hgt.getImageData(0, 0, W, H).data, id = S.col.getImageData(0, 0, W, H), c = id.data;
		for (var y = st; y < H - st; y++) {
			for (var x = st; x < W - st; x++) {
				var i = (y * W + x) * 4, hx = hd[i + 4 * st] - hd[i - 4 * st], hy = hd[i + 4 * st * W] - hd[i - 4 * st * W];
				var s = (1 + K * (-LIGHT_X * hx + LIGHT_Z * hy) / 255) * (1 - cavity + cavity * hd[i] / 127);
				c[i] *= s; c[i + 1] *= s; c[i + 2] *= s;
			}
		}
		S.col.setTransform(1, 0, 0, 1, 0, 0); S.col.putImageData(id, 0, 0);
		S.hgt = null;
	}
	// desgaste de la pintura: máscara de borrado (destination-out) con grano de ruido
	function makeGrain(S, wear) {
		var rnd = S.rnd, nw = S.nw, nh = S.nh, fe = fbm(nw, nh, rnd, 70, 3, .6), ctx = newCtx(nw, nh), id = ctx.createImageData(nw, nh), d = id.data;
		for (var i = 0, o = 0; i < nw * nh; i++, o += 4) {
			var a = wear * 255 * clamp((fe[i] - .36) * 5, 0, 1); if (rnd() < wear * .10) a = 255 * Math.min(1, wear * 1.6);
			d[o] = d[o + 1] = d[o + 2] = 0; d[o + 3] = a;
		}
		ctx.putImageData(id, 0, 0); return ctx.canvas;
	}

	/* ---------------------------------------------------------------- generadores de material */
	var GEN = {};

	/* CEMENTO: gris con manchas, grano fino, poros, grietas y juntas de dilatación en losas de 3×3 */
	GEN.cement = function (S) {
		var R = S.rnd, nw = S.nw, nh = S.nh, n = nw * nh, i, o, j;
		var f1 = fbm(nw, nh, R, 3, 4, .55), f2 = fbm(nw, nh, R, 20, 4, .5), f3 = fbm(nw, nh, R, 80, 2, .5), m = mk(S);
		for (i = 0, o = 0; i < n; i++, o += 4) {
			var g = R() - .5, v = 146 + 60 * (f1[i] - .5) + 40 * (f2[i] - .5) + 22 * (f3[i] - .5) + 18 * g;
			setPx(m.c, o, v - 2, v, v + 3);
			var h = 128 + 150 * (f2[i] - .5) + 110 * (f3[i] - .5) + 60 * g; setPx(m.h, o, h, h, h);
			var s = 40 + 300 * (f1[i] - .3); setPx(m.s, o, s, s, s);          // zonas más "pulidas" brillan un poco más
		}
		flush(S, m); vector(S);
		var c = S.col, h = S.hgt, W = 2048, H = HC;
		// tono ligeramente distinto por losa
		for (i = 0; i < 3; i++) for (j = 0; j < 3; j++) {
			c.fillStyle = R() < .5 ? rgba(255, 255, 255, R() * .045) : rgba(0, 0, 0, R() * .05); c.fillRect(i * W / 3, j * H / 3, W / 3, H / 3);
		}
		// manchas grandes (humedad, polvo)
		for (i = 0, n = count(S, 16); i < n; i++) {
			var x = R() * W, y = R() * H, r = 110 + R() * 280, gr = c.createRadialGradient(x, y, 0, x, y, r);
			gr.addColorStop(0, rgba(66, 60, 54, .05 + R() * .08)); gr.addColorStop(1, rgba(66, 60, 54, 0)); c.fillStyle = gr; c.fillRect(x - r, y - r, 2 * r, 2 * r);
		}
		// poros y áridos
		for (i = 0, n = count(S, 1500); i < n; i++) {
			var px = R() * W, py = R() * H, pr = .6 + R() * 1.7;
			c.fillStyle = rgba(24, 24, 26, .35 + R() * .3); c.beginPath(); c.arc(px, py, pr, 0, TAU); c.fill();
			h.fillStyle = gray(30, .8); h.beginPath(); h.arc(px, py, pr, 0, TAU); h.fill();
		}
		for (i = 0, n = count(S, 5000); i < n; i++) {
			var sx = R() * W, sy = R() * H; c.fillStyle = R() < .5 ? rgba(255, 255, 255, .16) : rgba(0, 0, 0, .16); c.fillRect(sx, sy, 1.3, 1.3);
		}
		// grietas
		for (i = 0, n = count(S, 7); i < Math.max(2, n); i++) {
			var cx = R() * W, cy = R() * H, a = R() * TAU, pts = [[cx, cy]], steps = 16 + (R() * 22 | 0);
			for (j = 0; j < steps; j++) { a += (R() - .5) * .9; cx += Math.cos(a) * (9 + R() * 9); cy += Math.sin(a) * (9 + R() * 9); pts.push([cx, cy]); }
			[[c, rgba(24, 24, 27, .8), 1.3, 0, 0], [c, rgba(255, 255, 255, .14), 1, 1.2, 1.2], [h, gray(8, 1), 3.2, 0, 0]].forEach(function (L) {
				L[0].strokeStyle = L[1]; L[0].lineWidth = L[2]; L[0].beginPath();
				pts.forEach(function (p, q) { q ? L[0].lineTo(p[0] + L[3], p[1] + L[4]) : L[0].moveTo(p[0] + L[3], p[1] + L[4]); }); L[0].stroke();
			});
		}
		// juntas de dilatación (rejilla de 3×3 losas)
		function joint(x0, y0, x1, y1, dx, dy) {
			[[h, gray(0, 1), 7, 0, 0], [c, rgba(18, 18, 20, .9), 3.4, 0, 0], [c, rgba(255, 255, 255, .13), 1.4, dx, dy]].forEach(function (L) {
				L[0].strokeStyle = L[1]; L[0].lineWidth = L[2]; L[0].beginPath(); L[0].moveTo(x0 + L[3], y0 + L[4]); L[0].lineTo(x1 + L[3], y1 + L[4]); L[0].stroke();
			});
		}
		for (i = 1; i < 3; i++) { joint(i * W / 3, 0, i * W / 3, H, 3, 0); joint(0, i * H / 3, W, i * H / 3, 0, -3); }
		emboss(S, 5.5, .28);
		return { specular: 0x484848, shininess: 22, line: '#f1f0ea', alpha: .93, wear: .12 };
	};

	/* MADERA: parqué de tablas (arce) con vetas, nudos, juntas biseladas y barniz brillante */
	GEN.wood = function (S) {
		var R = S.rnd, c, h, s, i;
		var m = mk(S), nw = S.nw, nh = S.nh, f1 = fbm(nw, nh, R, 3, 3, .5);
		for (i = 0; i < nw * nh; i++) { var o = i * 4, v = 128 + 70 * (f1[i] - .5); setPx(m.c, o, v, v, v); setPx(m.h, o, 150, 150, 150); setPx(m.s, o, 170, 170, 170); }
		flush(S, m); vector(S);
		c = S.col; h = S.hgt; s = S.spc;
		var W = 2048, H = HC, rows = 45, bw = H / rows;
		for (var row = 0; row < rows; row++) {
			var y = row * bw, x = -R() * 520;
			while (x < W) {
				var len = 250 + R() * 330, t = R(), r = mix(198, 230, t) + (R() - .5) * 8, g = mix(139, 184, t) + (R() - .5) * 8, b = mix(80, 124, t) + (R() - .5) * 8;
				c.fillStyle = rgba(r, g, b, 1); c.fillRect(x, y, len, bw);
				var hv = 150 + (R() - .5) * 22; h.fillStyle = gray(hv); h.fillRect(x, y, len, bw);
				s.fillStyle = gray(165 + (R() - .5) * 50); s.fillRect(x, y, len, bw);
				var gr = c.createLinearGradient(0, y, 0, y + bw); gr.addColorStop(0, rgba(0, 0, 0, .10)); gr.addColorStop(.45, rgba(0, 0, 0, 0)); gr.addColorStop(1, rgba(0, 0, 0, .07));
				c.fillStyle = gr; c.fillRect(x, y, len, bw);
				// vetas
				for (var l = 0, nl = 9; l < nl; l++) {
					var ym = y + 1.5 + R() * (bw - 3), ph = R() * TAU, amp = .5 + R() * 1.6, dark = R() < .75, a = dark ? .05 + R() * .16 : .05 + R() * .08, lw = .6 + R() * .9;
					c.strokeStyle = dark ? rgba(112, 62, 22, a) : rgba(255, 228, 175, a); c.lineWidth = lw; c.beginPath();
					for (var xx = x; xx <= x + len + 1; xx += 20) { var yy = ym + Math.sin(xx * .013 + ph) * amp + Math.sin(xx * .041 + ph * 2) * .5; xx === x ? c.moveTo(xx, yy) : c.lineTo(xx, yy); }
					c.stroke();
					if (dark && l < 4) { h.strokeStyle = gray(hv - 14, a * 2); h.lineWidth = lw; h.beginPath(); h.moveTo(x, ym); h.lineTo(x + len, ym); h.stroke(); }
				}
				// nudos
				if (R() < .07) {
					var kx = x + 30 + R() * (len - 60), ky = y + bw * (.3 + R() * .4);
					for (var q = 4; q >= 1; q--) { c.strokeStyle = rgba(92, 48, 16, .12 + q * .06); c.lineWidth = 1.1; c.beginPath(); c.ellipse(kx, ky, 4 + q * 5, 1.6 + q * 1.5, 0, 0, TAU); c.stroke(); }
					c.fillStyle = rgba(86, 44, 14, .55); c.beginPath(); c.ellipse(kx, ky, 3.6, 2, 0, 0, TAU); c.fill();
					h.fillStyle = gray(110, .8); h.beginPath(); h.ellipse(kx, ky, 4, 2.2, 0, 0, TAU); h.fill();
				}
				// juntas: línea oscura abajo + brillo del bisel arriba, y junta de testa
				c.fillStyle = rgba(46, 22, 6, .78); c.fillRect(x, y + bw - 1.7, len, 1.7); c.fillRect(x + len - 1.7, y, 1.7, bw);
				c.fillStyle = rgba(255, 236, 200, .24); c.fillRect(x, y, len, 1); c.fillRect(x, y, 1, bw);
				h.fillStyle = gray(20); h.fillRect(x, y + bw - 2.2, len, 2.2); h.fillRect(x + len - 2.2, y, 2.2, bw);
				s.fillStyle = gray(25); s.fillRect(x, y + bw - 2, len, 2); s.fillRect(x + len - 2, y, 2, bw);
				x += len;
			}
		}
		emboss(S, 3.4, .32);
		return { specular: 0x665d53, shininess: 60, line: '#f7f3ea', alpha: .96, wear: .07 };
	};

	/* TIERRA: suelo compactado con terrones, guijarros con sombra, marcas de rastrillo y pisadas */
	GEN.dirt = function (S) {
		var R = S.rnd, nw = S.nw, nh = S.nh, n = nw * nh, i, o;
		var f1 = fbm(nw, nh, R, 4, 4, .55), f2 = fbm(nw, nh, R, 28, 4, .5), f3 = fbm(nw, nh, R, 120, 2, .5), m = mk(S);
		for (i = 0, o = 0; i < n; i++, o += 4) {
			var g = R() - .5, a = smooth(.3, .7, f1[i]), b = smooth(.52, .72, .5 * f1[i] + .5 * f2[i]) * .55;
			var r = mix(mix(98, 140, a), 178, b), gg = mix(mix(66, 100, a), 140, b), bb = mix(mix(38, 62, a), 96, b), fv = 1 + .34 * (f3[i] - .5) + .2 * g + .22 * (f2[i] - .5);
			setPx(m.c, o, r * fv, gg * fv, bb * fv);
			var h = 128 + 240 * (f2[i] - .5) + 90 * (f3[i] - .5) + 50 * g; setPx(m.h, o, h, h, h);
			setPx(m.s, o, 24, 24, 24);
		}
		flush(S, m); vector(S);
		var c = S.col, hh = S.hgt, W = 2048, H = HC;
		// marcas de rastrillo, muy tenues, a lo largo del campo
		for (i = 0, n = count(S, 190); i < n; i++) {
			var ry = R() * H, rx = R() * W, rl = 180 + R() * 520, dk = R() < .5;
			c.strokeStyle = dk ? rgba(50, 30, 12, .08 + R() * .06) : rgba(224, 186, 140, .07 + R() * .06); c.lineWidth = 1 + R() * 1.4;
			c.beginPath(); c.moveTo(rx, ry); c.lineTo(rx + rl, ry + (R() - .5) * 6); c.stroke();
			hh.strokeStyle = gray(dk ? 95 : 160, .35); hh.lineWidth = 1.6; hh.beginPath(); hh.moveTo(rx, ry); hh.lineTo(rx + rl, ry); hh.stroke();
		}
		// pisadas / rozaduras y polvo suelto
		for (i = 0, n = count(S, 34); i < n; i++) {
			var x = R() * W, y = R() * H, rr = 40 + R() * 150, dust = R() < .4, gr;
			c.save(); c.translate(x, y); c.scale(1.7 + R(), 1); gr = c.createRadialGradient(0, 0, 0, 0, 0, rr);
			gr.addColorStop(0, dust ? rgba(206, 170, 126, .13) : rgba(44, 26, 10, .17)); gr.addColorStop(1, rgba(0, 0, 0, 0)); c.fillStyle = gr; c.fillRect(-rr, -rr, 2 * rr, 2 * rr); c.restore();
		}
		// granulado
		for (i = 0, n = count(S, 11000); i < n; i++) {
			var sx = R() * W, sy = R() * H, light = R() < .45, sz = .8 + R() * 1.4;
			c.fillStyle = light ? rgba(220, 184, 140, .3) : rgba(40, 24, 10, .3); c.fillRect(sx, sy, sz, sz);
			hh.fillStyle = gray(light ? 190 : 80, .7); hh.fillRect(sx, sy, sz, sz);
		}
		// guijarros: sombra (abajo-izq.), cuerpo, brillo (arriba-der.)
		var PEB = [[138, 129, 120], [168, 159, 148], [112, 103, 94], [178, 134, 90], [150, 120, 96]];
		for (i = 0, n = count(S, 1700); i < n; i++) {
			var px = R() * W, py = R() * H, pr = 1.2 + Math.pow(R(), 2.2) * 5, col = PEB[(R() * PEB.length) | 0], rot = R() * TAU, sq = .6 + R() * .4;
			c.fillStyle = rgba(0, 0, 0, .34); c.beginPath(); c.ellipse(px - pr * .35, py + pr * .35, pr, pr * sq, rot, 0, TAU); c.fill();
			c.fillStyle = rgba(col[0], col[1], col[2], .95); c.beginPath(); c.ellipse(px, py, pr, pr * sq, rot, 0, TAU); c.fill();
			c.fillStyle = rgba(255, 245, 230, .24); c.beginPath(); c.ellipse(px + pr * .25, py - pr * .25, pr * .5, pr * .35 * sq, rot, 0, TAU); c.fill();
			hh.fillStyle = gray(190 + pr * 9, .95); hh.beginPath(); hh.ellipse(px, py, pr, pr * sq, rot, 0, TAU); hh.fill();
		}
		emboss(S, 8, .36);
		return { specular: 0x000000, shininess: 4, line: '#efe6d4', alpha: .86, wear: .58 };
	};

	/* CÉSPED: tono variable, franjas de corte alternas y ~135 000 briznas dibujadas una a una */
	GEN.grass = function (S) {
		var R = S.rnd, nw = S.nw, nh = S.nh, n = nw * nh, i, o, W = 2048, H = HC, band = FIELD_W / 12;
		var f1 = fbm(nw, nh, R, 5, 4, .55), f2 = fbm(nw, nh, R, 36, 4, .5), f3 = fbm(nw, nh, R, 9, 3, .5), m = mk(S);
		for (i = 0, o = 0; i < n; i++, o += 4) {
			var xw = ((i % nw) / nw) * SLAB_W - SLAB_W / 2;
			var stripe = 1 + .13 * clamp(Math.sin(Math.PI * (xw + FIELD_W / 2) / band) * 3, -1, 1);   // franjas del cortacésped (el centro del campo cae en un límite)
			var q = clamp((.55 * f1[i] + .45 * f2[i] - .3) * 2.4, 0, 1), g = (R() - .5) * 14;
			setPx(m.c, o, mix(34, 58, q) * stripe + g * .4, mix(92, 134, q) * stripe + g, mix(36, 54, q) * stripe + g * .3);
			var h = 110 + 150 * (f2[i] - .5); setPx(m.h, o, h, h, h);
			var sp = 60 + (stripe - 1) * 160; setPx(m.s, o, sp, sp, sp);
		}
		flush(S, m); vector(S);
		var c = S.col, hh = S.hgt;
		// zonas secas / amarillentas muy sutiles
		var dry = S.tmp.createImageData(nw, nh), dd = dry.data;
		for (i = 0, o = 0; i < n; i++, o += 4) { dd[o] = 152; dd[o + 1] = 138; dd[o + 2] = 64; dd[o + 3] = 90 * smooth(.6, .78, f3[i] * .6 + f2[i] * .4); }
		S.tmp.putImageData(dry, 0, 0); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(S.tmp.canvas, 0, 0, S.W, S.H); c.restore();
		// briznas: 12 cubos de color (franja clara/oscura × 6 tonos) y 6 de altura → pocas llamadas stroke()
		var cp = [], hp = [], b, par, sh;
		for (b = 0; b < 12; b++) cp.push(new Path2D());
		for (b = 0; b < 6; b++) hp.push(new Path2D());
		for (i = 0, n = count(S, 170000); i < n; i++) {
			var x = R() * W, y = R() * H, xw2 = x / W * SLAB_W - SLAB_W / 2, a = R() * TAU, len = 3.5 + R() * 4.5, x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len;
			par = Math.floor((xw2 + FIELD_W / 2) / band) & 1; sh = (R() * 6) | 0;      // par 0 = franja clara (coincide con stripe > 1 de la base)
			cp[par * 6 + sh].moveTo(x, y); cp[par * 6 + sh].lineTo(x2, y2); hp[sh].moveTo(x, y); hp[sh].lineTo(x2, y2);
		}
		c.lineWidth = 1.05; c.lineCap = 'round';
		for (b = 0; b < 12; b++) {
			par = b / 6 | 0; sh = b % 6;
			c.strokeStyle = par ? rgba(32 + sh * 3, 90 + sh * 8, 33 + sh * 3, .5) : rgba(46 + sh * 4, 116 + sh * 9, 44 + sh * 4, .5); c.stroke(cp[b]);
		}
		hh.lineWidth = 1.05; hh.lineCap = 'round';
		for (b = 0; b < 6; b++) { hh.strokeStyle = gray(80 + b * 24, .55); hh.stroke(hp[b]); }
		emboss(S, 5, .3);
		return { specular: 0x0e1a0e, shininess: 6, line: '#f4f4ea', alpha: .92, wear: .4 };
	};

	/* ---------------------------------------------------------------- caché de superficies */
	var cache = {}, thumbCache = {};
	function surface(kind, W) {
		var store = W === TEX_W ? cache : thumbCache;
		if (store[kind]) return store[kind];
		var S = new Surf(kind, W), props = GEN[kind](S);
		props.color = S.col.canvas; props.spec = S.spc.canvas; props.grain = makeGrain(S, props.wear);
		return (store[kind] = props);
	}

	/* ---------------------------------------------------------------- líneas de cada deporte (coordenadas del mundo, origen = centro) */
	function line(c, x0, z0, x1, z1) { c.beginPath(); c.moveTo(x0, z0); c.lineTo(x1, z1); c.stroke(); }
	function arc(c, x, z, r, a0, a1) { c.beginPath(); c.arc(x, z, r, a0, a1); c.stroke(); }
	function disc(c, x, z, r) { c.beginPath(); c.arc(x, z, r, 0, TAU); c.fill(); }

	var SPORT = {};
	/* Fútbol: perímetro, medio campo, círculo y punto central, áreas grande y pequeña, penalti con su arco, córners y porterías con red */
	SPORT.football = function (c, o) {
		var hw = FIELD_W / 2, hd = FIELD_D / 2, side, R9 = .25, pen = { d: .63, w: 1.07 }, goal = { d: .21, w: .485 }, spot = .42;
		c.strokeRect(-hw, -hd, FIELD_W, FIELD_D);
		line(c, 0, -hd, 0, hd); arc(c, 0, 0, R9, 0, TAU); disc(c, 0, 0, .02);
		var a = Math.acos((pen.d - spot) / R9);
		for (side = -1; side <= 1; side += 2) {
			c.save(); c.scale(side, 1);
			c.strokeRect(-hw, -pen.w / 2, pen.d, pen.w);
			c.strokeRect(-hw, -goal.w / 2, goal.d, goal.w);
			disc(c, -hw + spot, 0, .018); arc(c, -hw + spot, 0, R9, -a, a);
			arc(c, -hw, -hd, .05, 0, Math.PI / 2); arc(c, -hw, hd, .05, -Math.PI / 2, 0);
			// portería: marco + red
			var gw = .2, gd = .11; c.lineWidth = LINE_W * 1.1; c.strokeRect(-hw - gd, -gw / 2, gd, gw);
			c.save(); c.lineWidth = LINE_W * .25; c.globalAlpha = (c.globalAlpha || 1) * .55;
			for (var q = 1; q < 5; q++) line(c, -hw - gd, -gw / 2 + q * gw / 5, -hw, -gw / 2 + q * gw / 5);
			for (q = 1; q < 4; q++) line(c, -hw - q * gd / 4, -gw / 2, -hw - q * gd / 4, gw / 2);
			c.restore(); c.lineWidth = o.lw; c.restore();
		}
	};

	/* Básquet: pintura (zona) con tinte, tiros libres con semicírculo discontinuo, arco restringido, tablero y aro, triple, círculo central */
	SPORT.basketball = function (c, o) {
		var hw = FIELD_W / 2, hd = FIELD_D / 2, side, keyL = .76, keyW = .56, ft = .2, bx = .225, r3 = .80, z3 = .78, rr = .14;
		var phi = Math.asin(z3 / r3);
		c.strokeRect(-hw, -hd, FIELD_W, FIELD_D);
		line(c, 0, -hd, 0, hd); arc(c, 0, 0, .216, 0, TAU);
		for (side = -1; side <= 1; side += 2) {
			c.save(); c.scale(side, 1);
			if (o.tint) { c.fillStyle = o.tint; c.fillRect(-hw, -keyW / 2, keyL, keyW); }
			c.strokeRect(-hw, -keyW / 2, keyL, keyW);                                                  // pintura
			arc(c, -hw + keyL, 0, ft, -Math.PI / 2, Math.PI / 2);                                      // semicírculo de tiros libres (exterior)
			c.setLineDash([.034, .03]); arc(c, -hw + keyL, 0, ft, Math.PI / 2, Math.PI * 1.5); c.setLineDash([]);   // interior discontinuo
			[.13, .24, .35, .46].forEach(function (d) { line(c, -hw + d, keyW / 2, -hw + d, keyW / 2 + .035); line(c, -hw + d, -keyW / 2, -hw + d, -keyW / 2 - .035); });
			arc(c, -hw + bx, 0, rr, -Math.PI / 2, Math.PI / 2); line(c, -hw, rr, -hw + bx, rr); line(c, -hw, -rr, -hw + bx, -rr);   // zona restringida
			line(c, -hw, z3, -hw + bx + r3 * Math.cos(phi), z3); line(c, -hw, -z3, -hw + bx + r3 * Math.cos(phi), -z3);              // triple: rectas de córner
			arc(c, -hw + bx, 0, r3, -phi, phi);                                                                                       // triple: arco
			c.lineWidth = LINE_W * 1.35; line(c, -hw + .17, -.11, -hw + .17, .11); c.lineWidth = LINE_W * .6; line(c, -hw + .17, 0, -hw + bx - .03, 0);   // tablero + soporte
			c.strokeStyle = o.ring; c.lineWidth = LINE_W * .5; arc(c, -hw + bx, 0, .03, 0, TAU);                                      // aro
			c.strokeStyle = o.stroke; c.lineWidth = o.lw; c.restore();
		}
	};

	/* ---------------------------------------------------------------- composición final */
	var out = newCtx(TEX_W, TEX_H), specOut = newCtx(TEX_W / 2, TEX_H / 2), lineCtx = newCtx(TEX_W, TEX_H);
	C.canvas = out.canvas; C.specCanvas = specOut.canvas;
	C.sports = ['football', 'basketball']; C.materials = ['cement', 'wood', 'dirt', 'grass'];

	// Dibuja el deporte en coordenadas del mundo. sx/sy = píxeles por unidad del mundo en cada eje: con la textura 2:1 sobre
	// la losa 5:3 son distintos, y esa transformación anisótropa hace que círculos y grosores salgan correctos sobre la pista.
	function drawLines(ctx, sport, color, lw, sx, sy, tx, ty, tint) {
		ctx.save(); ctx.setTransform(sx, 0, 0, sy, tx, ty);
		ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = lw; ctx.lineCap = 'butt'; ctx.lineJoin = 'miter'; ctx.globalAlpha = 1;
		SPORT[sport](ctx, { lw: lw, stroke: color, ring: '#ff6a00', tint: tint === undefined ? 'rgba(255,122,0,.30)' : tint });
		ctx.restore();
	}
	function luminance(hex) {
		var n = parseInt((hex || '#000').slice(1), 16) || 0;
		return (0.2126 * (n >> 16 & 255) + 0.7152 * (n >> 8 & 255) + 0.0722 * (n & 255)) / 255;
	}
	// El color liso reemplaza al material pero mantiene las líneas del deporte (pon false para un color 100 % liso sin líneas)
	var SOLID_SHOWS_LINES = true;

	/* Compone la textura final en C.canvas / C.specCanvas y devuelve los parámetros del material (brillo) */
	C.build = function (p) {
		var sport = SPORT[p.courtSport] ? p.courtSport : 'football', solid = p.courtMode === 'color', props, lineColor, alpha, grain = null, tint;
		out.setTransform(1, 0, 0, 1, 0, 0); out.globalAlpha = 1;
		if (solid) {
			out.fillStyle = p.courtColor || '#2e7d32'; out.fillRect(0, 0, TEX_W, TEX_H);
			specOut.fillStyle = '#808080'; specOut.fillRect(0, 0, TEX_W / 2, TEX_H / 2);
			props = { specular: 0x2a2a2a, shininess: 18 };
			var light = luminance(p.courtColor) > .6; lineColor = light ? '#1b1f2a' : '#ffffff'; alpha = .92;
			tint = light ? 'rgba(0,0,0,.13)' : 'rgba(255,255,255,.16)';    // la pintura del básquet se aclara/oscurece en vez de teñirse de naranja
		} else {
			var kind = GEN[p.courtMaterial] ? p.courtMaterial : 'grass';
			props = surface(kind, TEX_W);
			out.drawImage(props.color, 0, 0); specOut.drawImage(props.spec, 0, 0);
			lineColor = props.line; alpha = props.alpha; grain = props.grain;
		}
		if (!solid || SOLID_SHOWS_LINES) {
			lineCtx.setTransform(1, 0, 0, 1, 0, 0); lineCtx.globalCompositeOperation = 'source-over'; lineCtx.globalAlpha = 1; lineCtx.clearRect(0, 0, TEX_W, TEX_H);
			drawLines(lineCtx, sport, lineColor, LINE_W, TEX_W / SLAB_W, TEX_H / SLAB_D, TEX_W / 2, TEX_H / 2, tint);
			if (grain) { lineCtx.globalCompositeOperation = 'destination-out'; lineCtx.drawImage(grain, 0, 0, TEX_W, TEX_H); lineCtx.globalCompositeOperation = 'source-over'; }
			out.globalAlpha = alpha; out.drawImage(lineCtx.canvas, 0, 0); out.globalAlpha = 1;
		}
		return { specular: props.specular, shininess: props.shininess };
	};

	/* Miniaturas para el menú de ajustes */
	C.materialThumb = function (kind) { return surface(kind, 256).color.toDataURL('image/jpeg', .85); };
	C.sportThumb = function (sport) {
		var w = 192, h = 108, ctx = newCtx(w, h), s = w / (FIELD_W + .5);
		drawLines(ctx, sport, 'rgba(255,255,255,.92)', LINE_W * 2.1, s, s, w / 2, h / 2);
		return ctx.canvas.toDataURL('image/png');
	};
})(PonGG);
