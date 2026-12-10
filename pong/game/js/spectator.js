/* PonGG · spectator.js — espectador estilo Minecraft con mapeo UV estándar de skins 64x64 (y 64x32 heredadas) */
(function (P) {
	var U = 1 / 35;           // escala del modelo (píxeles de skin -> unidades de escena)
	var SIZE = 64;

	function Spectator() {
		var self = this;
		this.canvas = document.createElement('canvas');
		this.canvas.width = this.canvas.height = SIZE;
		this.ctx = this.canvas.getContext('2d');
		this.tex = new THREE.Texture(this.canvas);
		this.tex.magFilter = this.tex.minFilter = THREE.NearestFilter;   // pixel art nítido
		this.tex.generateMipmaps = false;
		this.tex.format = THREE.RGBAFormat;                              // respeta la transparencia
		this.matBase = new THREE.MeshBasicMaterial({ map: this.tex, transparent: true });
		this.matOver = new THREE.MeshBasicMaterial({ map: this.tex, transparent: true, depthWrite: false });

		this.root = new THREE.Object3D();
		var upper = new THREE.Object3D();
		this.root.add(upper);
		// w,h,d: tamaño en px · shift: desplazamiento del pivote · pos: posición · skin/over: origen en la textura (capa base / capa exterior)
		this.parts = {
			legR : this._part(this.root, { w: 4, h: 12, d: 4, shift: 6, pos: [-2, -6, 0], skin: [0, 16],  over: [0, 32] }),
			legL : this._part(this.root, { w: 4, h: 12, d: 4, shift: 6, pos: [ 2, -6, 0], skin: [16, 48], over: [0, 48] }),
			body : this._part(upper,     { w: 8, h: 12, d: 4, shift: 0, pos: [0, 0, 0],   skin: [16, 16], over: [16, 32] }),
			armR : this._part(upper,     { w: 4, h: 12, d: 4, shift: 4, pos: [-6, 4, 0],  skin: [40, 16], over: [40, 32] }),
			armL : this._part(upper,     { w: 4, h: 12, d: 4, shift: 4, pos: [ 6, 4, 0],  skin: [32, 48], over: [48, 48] })
		};
		this.head = new THREE.Object3D();
		this.head.position.set(0, 8 * U, 0);
		upper.add(this.head);
		this._part(this.head, { w: 8, h: 8, d: 8, shift: 0, pos: [0, 2, 0], skin: [0, 0], over: [32, 0] });
		this.head.matrixAutoUpdate = false;     // la cabeza se orienta con lookAt()
		this.head.updateMatrix();

		// pose
		this.parts.legL.rotation.z = Math.PI / 16;
		this.parts.legR.rotation.z = -Math.PI / 16;
		this.parts.armL.rotation.x = this.parts.armR.rotation.x = -Math.PI / 8;
		this.parts.armL.rotation.z = Math.PI / 32;
		this.parts.armR.rotation.z = -Math.PI / 32;
	}

	// crea la caja de la capa base + la capa exterior (ligeramente mayor) de una pieza
	Spectator.prototype._part = function (parent, o) {
		var group = new THREE.Object3D();
		group.position.set(o.pos[0] * U, o.pos[1] * U, o.pos[2] * U);
		for (var layer = 0; layer < 2; layer++) {
			var k = layer, g = new THREE.CubeGeometry(o.d, o.h, o.w);
			var sx = (o.d + k) / o.d, sy = (o.h + k) / o.h, sz = (o.w + k) / o.w;
			for (var i = 0; i < g.vertices.length; i++) {
				var v = g.vertices[i], x = v.x * sx, z = v.z * sz;
				v.y = v.y * sy - o.shift;
				v.x = -z; v.z = x;                       // giro Y de -90º (orientación frontal)
				v.multiplyScalar(U);
			}
			var org = layer ? o.over : o.skin;
			this._uvBox(g, org[0], org[1], o.w, o.h, o.d);
			var mesh = new THREE.Mesh(g, layer ? this.matOver : this.matBase);
			mesh.doubleSided = true;
			group.add(mesh);
		}
		parent.add(group);
		return group;
	};

	// disposición estándar de una caja en la skin: derecha | frente | izquierda | espalda (y tapa/base arriba)
	Spectator.prototype._uvBox = function (g, bx, by, w, h, d) {
		this._uv(g, 0, bx + d, by + d, w, h, 0);
		this._uv(g, 1, bx + 2 * d + w, by + d, w, h, 0);
		this._uv(g, 2, bx + d, by, w, d, 1);
		this._uv(g, 3, bx + d + w, by, w, d, 3);
		this._uv(g, 4, bx, by + d, d, h, 0);
		this._uv(g, 5, bx + d + w, by + d, d, h, 0);
	};
	Spectator.prototype._uv = function (g, face, x, y, w, h, rot) {
		var uvs = g.faceVertexUvs[0][face], t = 1 / SIZE;
		uvs[(0 + rot) % 4].u = x * t;         uvs[(0 + rot) % 4].v = y * t;
		uvs[(1 + rot) % 4].u = x * t;         uvs[(1 + rot) % 4].v = (y + h) * t;
		uvs[(2 + rot) % 4].u = (x + w) * t;   uvs[(2 + rot) % 4].v = (y + h) * t;
		uvs[(3 + rot) % 4].u = (x + w) * t;   uvs[(3 + rot) % 4].v = y * t;
	};

	// skins antiguas 64x32: copia espejada de brazo/pierna derechos a los izquierdos
	Spectator.prototype._legacyMirror = function () {
		var c = this.ctx;
		function flip(sx, sy, w, h, dx, dy) {
			c.save(); c.translate(dx + w, dy); c.scale(-1, 1);
			c.drawImage(c.canvas, sx, sy, w, h, 0, 0, w, h);
			c.restore();
		}
		[[0, 16, 16, 48], [40, 16, 32, 48]].forEach(function (b) {
			var sx = b[0], sy = b[1], dx = b[2], dy = b[3];
			flip(sx + 8, sy + 4, 4, 12, dx, dy + 4);       // izquierda -> derecha
			flip(sx + 4, sy + 4, 4, 12, dx + 4, dy + 4);   // frente
			flip(sx, sy + 4, 4, 12, dx + 8, dy + 4);       // derecha -> izquierda
			flip(sx + 12, sy + 4, 4, 12, dx + 12, dy + 4); // espalda
			flip(sx + 4, sy, 4, 4, dx + 4, dy);            // tapa
			flip(sx + 8, sy, 4, 4, dx + 8, dy);            // base
		});
	};

	// carga una skin (data URI o ruta). cb(ok) opcional. Si falla, no toca la skin actual.
	Spectator.prototype.loadSkin = function (url, cb) {
		var self = this, img = new Image();
		img.onload = function () {
			if (img.width !== 64 || (img.height !== 64 && img.height !== 32)) { cb && cb(false); return; }
			self.ctx.clearRect(0, 0, SIZE, SIZE);
			self.ctx.drawImage(img, 0, 0);
			if (img.height === 32) self._legacyMirror();
			self.tex.needsUpdate = true;
			cb && cb(true);
		};
		img.onerror = function () { cb && cb(false); };
		img.src = url;
	};

	// la cabeza sigue la pelota (posición del mundo)
	Spectator.prototype.follow = function (ballPos) {
		this.head.lookAt(ballPos.clone().subSelf(this.root.position));
	};

	P.Spectator = Spectator;
})(PonGG);
