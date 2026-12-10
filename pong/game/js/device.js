/* PonGG · device.js — modo táctil/PC, encuadre de la cámara y pantalla completa */
(function (P) {
	var D = P.device = { escLocked: false }, S = P.scene, st = P.state, G = P.game;
	var $ = function (s) { return document.querySelector(s); };
	var camera = S.world.tCamera(), canvas = S.world.tRenderer().domElement, root = document.documentElement;
	var coarse = window.matchMedia('(pointer: coarse)'), fingers = {};

	/* ---- modo de control ---- */
	function isTouch() { var m = P.prefs.controlMode; return m === 'touch' || (m !== 'pc' && coarse.matches); }
	function release() { fingers = {}; G.touch.left = G.touch.right = null; }
	function applyMode() {
		var t = isTouch(), auto = P.prefs.controlMode === 'auto';
		document.body.classList.toggle('touch', t);
		[].forEach.call(document.querySelectorAll('#ctrlSeg button'), function (b) {
			var on = b.getAttribute('data-v') === P.prefs.controlMode;
			b.classList.toggle('on', on); b.setAttribute('aria-pressed', on);
		});
		$('#ctrlHint').textContent = auto ? 'Detectado: ' + (t ? 'dispositivo táctil.' : 'PC (teclado).') : '';
		release();
	}
	[].forEach.call(document.querySelectorAll('#ctrlSeg button'), function (b) {
		b.onclick = function () { P.setPref('controlMode', b.getAttribute('data-v')); applyMode(); };
	});
	if (coarse.addEventListener) coarse.addEventListener('change', applyMode);

	/* ---- dedos: altura en pantalla → posición z sobre la pista ---- */
	function screenToZ(y) {
		var c = camera.position, len = Math.sqrt(c.y * c.y + c.z * c.z);
		var k = (1 - 2 * y / window.innerHeight) * Math.tan(camera.fov * Math.PI / 360);
		var dy = (-c.y + c.z * k) / len, dz = (-c.z - c.y * k) / len;
		return c.z - c.y / dy * dz;
	}
	canvas.addEventListener('pointerdown', function (e) {
		if (!isTouch() || st.phase !== 'playing') return;
		e.preventDefault();
		var side = st.mode === 'ai' || e.clientX < window.innerWidth / 2 ? 'left' : 'right';
		fingers[e.pointerId] = side; G.touch[side] = screenToZ(e.clientY);
		try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
	});
	canvas.addEventListener('pointermove', function (e) {
		if (fingers[e.pointerId]) G.touch[fingers[e.pointerId]] = screenToZ(e.clientY);
	});
	['pointerup', 'pointercancel'].forEach(function (ev) {
		canvas.addEventListener(ev, function (e) {
			var side = fingers[e.pointerId]; delete fingers[e.pointerId];
			if (side) G.touch[side] = null;
		});
	});
	document.addEventListener('visibilitychange', function () { if (document.hidden) { release(); P.ui.pause(); } });

	/* ---- encuadre: aleja la cámara en pantallas estrechas para que se vea toda la pista ---- */
	function fit() {
		var aspect = window.innerWidth / window.innerHeight;
		var need = 2.35 / (Math.tan(camera.fov * Math.PI / 360) * aspect) + 0.6;
		camera.position.setLength(Math.max(3.5, need));
		release();
	}
	window.addEventListener('resize', fit);

	/* ---- pantalla completa ---- */
	var request = root.requestFullscreen || root.webkitRequestFullscreen;
	var exit = document.exitFullscreen || document.webkitExitFullscreen;
	var box = $('#fullscreen'), hint = $('#fsHint'), holdTimer = null;
	function isFull() { return !!(document.fullscreenElement || document.webkitFullscreenElement); }
	function endHold() { clearTimeout(holdTimer); holdTimer = null; $('#escHold').classList.add('hidden'); }
	function lockEsc() {
		if (!navigator.keyboard || !navigator.keyboard.lock) return;
		navigator.keyboard.lock(['Escape']).then(function () { D.escLocked = isFull(); fsSync(); }, function () {});
	}
	function fsSync() {
		var full = isFull(); box.checked = full;
		if (!full) { D.escLocked = false; endHold(); if (navigator.keyboard && navigator.keyboard.unlock) navigator.keyboard.unlock(); }
		hint.textContent = !request ? 'Este navegador no permite pantalla completa. Añade el juego a la pantalla de inicio para jugar sin barras.'
			: isTouch() ? '' : D.escLocked ? 'Para salir, mantén pulsada la tecla Esc o desmarca esta opción.'
			: full ? 'Para salir, pulsa Esc o desmarca esta opción.' : '';
	}
	box.disabled = !request;
	box.onchange = function () {
		try {
			var r = box.checked ? request.call(root) : exit.call(document);
			if (r && r.catch) r.catch(fsSync);
		} catch (e) { fsSync(); }
	};
	['fullscreenchange', 'webkitfullscreenchange'].forEach(function (ev) {
		document.addEventListener(ev, function () { fsSync(); if (isFull()) lockEsc(); });
	});
	// Esc bloqueado: toque corto = pausa/cerrar; mantenido 1,5 s = salir
	window.addEventListener('keydown', function (e) {
		if (e.code !== 'Escape' || !D.escLocked || e.repeat) return;
		e.preventDefault();
		$('#escHold').classList.remove('hidden');
		holdTimer = setTimeout(function () { endHold(); exit.call(document); }, 1500);
	});
	window.addEventListener('keyup', function (e) {
		if (e.code !== 'Escape' || !holdTimer) return;
		endHold(); P.ui.escAction();
	});
	window.addEventListener('blur', function () { endHold(); release(); });

	$('#ctrlSeg').addEventListener('click', fsSync);
	applyMode(); fit(); fsSync();
})(PonGG);
