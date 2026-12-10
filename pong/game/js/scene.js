/* PonGG · scene.js — mundo 3D, pista, palas, pelota, paredes, fondo y espectador */
(function (P) {
	var S = P.scene = {};
	S.fieldW = 4; S.fieldD = 1.8; S.racketW = 0.1; S.racketD = 0.5; S.ballRadius = 1 / 8;

	var world = S.world = tQuery.createWorld().boilerplate({ stats: false, screenshot: false, fullscreen: false }).start();
	world.removeCameraControls();
	world.tCamera().position.set(0, 5.5, 10.2);
	world.tCamera().position.normalize().setLength(3.5);
	world.tCamera().lookAt(world.tScene().position);
	world.tRenderer().setClearColorHex(0, 0);            // transparente: se ve #bg detrás
	world.tRenderer().shadowMapEnabled = true;
	world.tRenderer().shadowMapSoft = true;
	world.enableTweenUpdater();
	var cv = world.tRenderer().domElement;
	cv.style.position = 'fixed'; cv.style.left = cv.style.top = '0'; cv.style.zIndex = '1';

	// partículas (opcionales: si fallan, el juego sigue)
	try {
		if (location.protocol.indexOf('http') !== 0) throw new Error('file://: textura externa bloqueada');
		S.smokepuff = new Fireworks.ComboEmitter.Smokepuff();
		tQuery(S.smokepuff.object3D()).addTo(world).scale(1 / 10);
		S.smokepuff.sound().volume(0.3 * P.prefs.volume);
	} catch (e) { S.smokepuff = null; }

	// luces
	tQuery.createAmbientLight().addTo(world).color(0x444444);
	tQuery.createPointLight().addTo(world).intensity(1).distance(30);
	tQuery.createDirectionalLight().addTo(world).position(2, 4, -1.5).color(0xffffff)
		.castShadow(true).shadowCamera(2, -2, 2, -2, 0.01, 200).shadowDarkness(0.7).shadowBias(.002);

	/* ---------- pista: textura procedural de court.js (sin imágenes externas) ----------
	   Material Phong con mapa de color (color + relieve horneado + líneas del deporte) y specularMap (rugosidad/brillo).
	   Mismas luces y sombras que antes: la losa sigue recibiendo sombra de palas y pelota. */
	var courtTex = new THREE.Texture(P.court.canvas), specTex = new THREE.Texture(P.court.specCanvas);
	var groundMat = new THREE.MeshPhongMaterial({ map: courtTex, specularMap: specTex, ambient: 0x444444, specular: 0x222222, shininess: 20 });
	var ground = new THREE.Mesh(new THREE.CubeGeometry(4.5, 0.2, 2.7), groundMat);
	ground.position.y = -0.3; ground.receiveShadow = true;
	world.tScene().add(ground);

	// aplica las preferencias courtSport / courtMaterial / courtMode / courtColor
	S.setCourt = function () {
		var m = P.court.build(P.prefs);
		groundMat.specular.setHex(m.specular); groundMat.shininess = m.shininess;
		courtTex.needsUpdate = true; specTex.needsUpdate = true;
	};

	/* ---------- palas, pelota y paredes ---------- */
	S.players = { right: { playerId: 'right' }, left: { playerId: 'left' } };
	Object.keys(S.players).forEach(function (id) {
		var color = id === 'right' ? 0xF04040 : 0x1c58e0;
		var o = tQuery.createCube(1, 1, 1, 2, 2, 2).addTo(world)
			.geometry().scaleBy(S.racketW, 0.2, S.racketD).back()
			.setLambertMaterial().color(color).ambient(0xaaaaaa).back()
			.castShadow(true)
			.geometry().computeAll().smooth(2).back();
		o.translateX(1.3 * (id === 'right' ? 1 : -1));
		S.players[id].object3d = o;
		S.players[id].mesh = o.get(0);
	});
	S.ball3d = tQuery.createSphere().addTo(world).scaleBy(S.ballRadius)
		.setLambertMaterial().color(0xFFFF00).ambient(0xFFFFFF).back().castShadow(true);
	S.ball = S.ball3d.get(0);

	S.walls = {};
	[['north', -1], ['south', 1]].forEach(function (w) {
		S.walls[w[0]] = tQuery.createCylinder(0.05, 0.05, S.fieldW, 16, 4).addTo(world)
			.setLambertMaterial().color(0xFFFFFF).ambient(0xFFFFFF).back()
			.geometry().rotateZ(Math.PI / 2).back()
			.translateY(-0.1).translateZ(w[1] * (1.8 / 2 + 0.05 / 2)).castShadow(true);
	});
	S.wallBounce = function (wall) {
		tQuery.createTween({ scale: 1 }).easing(TWEEN.Easing.Elastic.Out).to({ scale: 2 }, 300)
			.onUpdate(function () { wall.scale(1, this.scale, this.scale); })
			.start().thenBounce(200).easing(TWEEN.Easing.Linear.None).back();
	};

	/* ---------- espectador ---------- */
	S.spectator = new P.Spectator();
	S.spectator.root.scale.set(2.5 / 4, 2.5 / 4, 2.5 / 4);
	S.spectator.root.position.set(0, 0.1, -1);
	world.tScene().add(S.spectator.root);
	S.setSkin = function (cb) {
		var useCustom = P.prefs.skinMode === 'import' && P.prefs.skinData;
		S.spectator.loadSkin(useCustom ? P.prefs.skinData : P.DEFAULT_SKIN, function (ok) {
			if (!ok && useCustom) S.spectator.loadSkin(P.DEFAULT_SKIN);     // respaldo: Pacheco
			cb && cb(ok);
		});
	};
	world.loop().hook(function () { S.spectator.follow(S.ball.position); });

	/* ---------- fondo (#bg) con respaldo si falla una imagen ---------- */
	var NATURE = {
		mountains: { url: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1600&q=70',
			css: 'linear-gradient(#1b2a49,#6a8caf 55%,#2d3b2d 56%,#1a241a)' },
		space: { url: 'https://images.unsplash.com/photo-1462331940025-496dfbfc7564?auto=format&fit=crop&w=1600&q=70',
			css: 'radial-gradient(circle at 30% 20%,#3b1f6b,#0a0a1f 60%,#000)' },
		landscape: { url: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1600&q=70',
			css: 'linear-gradient(#7ec8e3,#cfe9c1 55%,#5a9a3a 56%,#2f6b22)' }
	};
	var bgEl = document.getElementById('bg'), randomBg = null, bgToken = 0;
	function randomGradient() {
		var h = Math.random() * 360;
		return 'linear-gradient(160deg,hsl(' + h + ',65%,28%),hsl(' + ((h + 50) % 360) + ',70%,45%))';
	}
	S.setBackground = function () {
		var p = P.prefs, token = ++bgToken;
		bgEl.style.backgroundSize = 'cover'; bgEl.style.backgroundPosition = 'center';
		if (p.bgMode === 'color') { bgEl.style.background = p.bgColor; }
		else if (p.bgMode === 'nature') {
			var n = NATURE[p.bgNature] || NATURE.mountains;
			bgEl.style.background = n.css;                       // respaldo inmediato
			var im = new Image();
			im.onload = function () { if (token === bgToken) { bgEl.style.background = 'url(' + n.url + ') center/cover'; } };
			im.onerror = function () {};                          // si falla, se queda el degradado
			im.src = n.url;
		} else if (p.bgMode === 'image' && p.bgImage) { bgEl.style.background = 'url(' + p.bgImage + ') center/cover'; }
		else { randomBg = randomBg || randomGradient(); bgEl.style.background = randomBg; }
	};
	S.setBrightness = function () { document.documentElement.style.setProperty('--bright', P.prefs.brightness / 100); };

	// efecto visual al golpear con una pala
	S.hitEffect = function (side, fx) {
		var player = S.players[side], right = side === 'right';
		if (S.smokepuff) {
			try {
				var pos = player.mesh.position.clone().multiplyScalar(1 / S.smokepuff.object3D().scale.x);
				S.smokepuff.emitter().effect('position').opts.shape.position.copy(pos);
				S.smokepuff.sound().volume(P.state.phase === 'playing' ? 0.3 * P.prefs.volume : 0);   // mudo en el menú
				S.smokepuff.emitter().intensity(fx); S.smokepuff.shoot();
			} catch (e) {}
		}
		var fwd = 150 + 50 * fx, back = 175 + 75 * fx;
		tQuery.createTween({ scale: 1 }).easing(TWEEN.Easing.Bounce.Out).to({ scale: 1 + fx }, fwd)
			.onUpdate(function () { player.object3d.scale(this.scale, this.scale, this.scale); })
			.start().thenBounce(back).easing(TWEEN.Easing.Elastic.In).back();
		tQuery.createTween({ positionZ: 0, rotationZ: 0 }).easing(TWEEN.Easing.Quintic.Out)
			.to({ positionZ: 0.05 + fx * 0.15, rotationZ: Math.PI / (8 - 5 * fx) }, fwd)
			.onUpdate(function () {
				player.mesh.position.x = (right ? this.positionZ : -this.positionZ) + 1.3 * (right ? 1 : -1);
				player.mesh.rotation.z = right ? -this.rotationZ : this.rotationZ;
			}).start().thenBounce(back).easing(TWEEN.Easing.Sinusoidal.InOut).back();
	};
})(PonGG);
