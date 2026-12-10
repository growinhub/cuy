/* PonGG · ui.js — menús, ajustes, pausa, FPS y persistencia */
(function (P) {
	var S = P.scene, st = P.state, pr = P.prefs, G = P.game;
	var $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return [].slice.call(document.querySelectorAll(s)); };
	var ui = P.ui = {}, toastTimer = null, backTo = null, resumeAfter = false;

	function show(id) { $(id).classList.remove('hidden'); }
	function hide(id) { $(id).classList.add('hidden'); }
	function visible(id) { return !$(id).classList.contains('hidden'); }
	function seg(el, val) { $$(el + ' button').forEach(function (b) { var on = b.getAttribute('data-v') === val; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); }
	function flash(msg) { ui.toast(msg); }

	ui.toast = function (msg) {
		var t = $('#toast'); t.textContent = msg; t.classList.add('on');
		clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.classList.remove('on'); }, 1400);
	};
	function hud(on) { $('#topbar').classList.toggle('hidden', !on); $('#scores').classList.toggle('hidden', !on); }

	/* ---- flujo de pantallas ---- */
	function toMenu() { G.toMenu(); hide('#pauseMenu'); hud(false); show('#menu'); }
	function play() { P.audio.unlock(); hide('#menu'); hide('#controls'); hide('#pauseMenu'); hud(true); G.start(); }
	function pause() { if (st.phase !== 'playing') return; G.setPhase('paused'); $('#pauseTitle').innerHTML = P.t('pause'); show('#btnResume'); show('#pauseMenu'); }
	function resume() { if (st.phase !== 'paused') return; hide('#pauseMenu'); G.setPhase('playing'); }
	ui.gameOver = function (side, who) {
		$('#pauseTitle').innerHTML = P.t('gameOver') + '<small>' + P.t('wins', who) + '</small>';
		hide('#btnResume'); show('#pauseMenu');
	};
	function restart() { hide('#pauseMenu'); G.start(); }

	function openSettings() {
		if (visible('#settings')) return;
		backTo = visible('#menu') ? '#menu' : (visible('#pauseMenu') ? '#pauseMenu' : null);
		if (backTo) hide(backTo);
		resumeAfter = st.phase === 'playing';
		if (resumeAfter) G.setPhase('paused');
		show('#settings');
	}
	function closeSettings() {
		hide('#settings');
		if (backTo) show(backTo);
		if (resumeAfter && st.phase === 'paused') G.setPhase('playing');
		backTo = null; resumeAfter = false;
	}

	function escAction() {
		if (visible('#settings')) closeSettings();
		else if (visible('#controls')) { hide('#controls'); show('#menu'); }
		else if (st.phase === 'playing') pause();
		else if (st.phase === 'paused') resume();
	}
	ui.escAction = escAction; ui.pause = pause;
	window.addEventListener('keydown', function (e) {
		if (e.code === 'Escape' && !e.repeat && !(P.device && P.device.escLocked)) escAction();
	});

	/* ---- menú principal ---- */
	$('#btnPlay').onclick = play;
	$('#btnControls').onclick = function () { hide('#menu'); show('#controls'); };
	$('#btnControlsBack').onclick = function () { hide('#controls'); show('#menu'); };
	$('#btnMenuSettings').onclick = openSettings;
	$$('#modeSeg button').forEach(function (b) { b.onclick = function () {
		st.mode = b.getAttribute('data-v'); seg('#modeSeg', st.mode);
		$('#diffBox').classList.toggle('hidden', st.mode !== 'ai'); $('#aiKeys').classList.toggle('hidden', st.mode !== 'ai');
		$('#twoKeys').classList.toggle('hidden', st.mode === 'ai');
	}; });
	$$('#diffSeg button').forEach(function (b) { b.onclick = function () { st.difficulty = b.getAttribute('data-v'); seg('#diffSeg', st.difficulty); }; });
	$$('#speedSeg button').forEach(function (b) { b.onclick = function () { st.speedMode = b.getAttribute('data-v'); seg('#speedSeg', st.speedMode); }; });
	function speedLabel() { $('#spVal').textContent = Math.round(st.speed / 0.03 * 100) + '%'; }
	$('#speed').oninput = function () { st.speed = parseFloat(this.value); speedLabel(); };

	/* ---- barra superior y pausa ---- */
	$('#btnPause').onclick = function () { st.phase === 'paused' && visible('#pauseMenu') ? resume() : pause(); };
	$('#btnSettings').onclick = openSettings;
	$('#btnResume').onclick = resume;
	$('#btnRestart').onclick = restart;
	$('#btnToMenu').onclick = toMenu;
	$('#btnSettingsClose').onclick = closeSettings;

	/* ---- volumen, brillo, FPS ---- */
	$('#volume').oninput = function () { P.audio.setVolume(parseFloat(this.value)); };
	$('#brightness').oninput = function () { P.setPref('brightness', parseInt(this.value, 10)); S.setBrightness(); };
	$('#showFps').onchange = function () { P.setPref('showFps', this.checked); $('#fps').classList.toggle('hidden', !this.checked); };
	var frames = 0, last = performance.now();
	S.world.loop().hook(function () {
		frames++; var now = performance.now();
		if (now - last >= 500) { $('#fps').textContent = Math.round(frames * 1000 / (now - last)) + ' FPS'; frames = 0; last = now; }
	});

	/* ---- ajustes: fondo ---- */
	function syncSubs() {
		$$('.sub').forEach(function (s) { s.classList.toggle('hidden', s.getAttribute('data-for') !== pr[s.getAttribute('data-key')]); });
	}
	function radios(name, key, after) {
		$$('input[name=' + name + ']').forEach(function (r) {
			r.checked = r.value === pr[key];
			r.onchange = function () { P.setPref(key, r.value); syncSubs(); after(); };
		});
	}
	radios('bgMode', 'bgMode', S.setBackground);
	radios('skinMode', 'skinMode', function () { S.setSkin(); });
	$('#bgColor').value = pr.bgColor; $('#bgColor').oninput = function () { P.setPref('bgColor', this.value); S.setBackground(); };
	$('#bgNature').value = pr.bgNature; $('#bgNature').onchange = function () { P.setPref('bgNature', this.value); S.setBackground(); };

	/* ---- ajustes: terreno de juego (deporte · material · color liso) ---- */
	var swatchBtns = $$('#courtSwatches .sw'), customColor = $('#courtColor'), courtRaf = 0;
	function courtSync() {                                    // marca qué opción está activa; material y color liso son excluyentes
		var solid = pr.courtMode === 'color', col = (pr.courtColor || '').toLowerCase(), isSwatch = false;
		seg('#courtSportSeg', pr.courtSport);
		$$('#courtMatSeg button').forEach(function (b) { var on = !solid && b.getAttribute('data-v') === pr.courtMaterial; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
		swatchBtns.forEach(function (b) { var on = solid && b.getAttribute('data-c') === col; isSwatch = isSwatch || on; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
		customColor.classList.toggle('on', solid && !isSwatch);
		customColor.value = pr.courtColor;
	}
	function courtApply(key, val) { P.setPref(key, val); courtSync(); S.setCourt(); }
	$$('#courtSportSeg button').forEach(function (b) { b.onclick = function () { courtApply('courtSport', b.getAttribute('data-v')); }; });
	$$('#courtMatSeg button').forEach(function (b) { b.onclick = function () { P.setPref('courtMode', 'material'); courtApply('courtMaterial', b.getAttribute('data-v')); }; });
	swatchBtns.forEach(function (b) { b.onclick = function () { P.setPref('courtMode', 'color'); courtApply('courtColor', b.getAttribute('data-c')); }; });
	customColor.oninput = function () {                       // el selector emite muchos eventos al arrastrar: uno por fotograma
		P.setPref('courtMode', 'color'); P.setPref('courtColor', this.value); courtSync();
		if (!courtRaf) courtRaf = requestAnimationFrame(function () { courtRaf = 0; S.setCourt(); });
	};
	// miniaturas generadas con el propio generador procedural (tras el primer pintado para no retrasar el arranque)
	function courtThumbs() {
		$$('.thumb[data-sport]').forEach(function (t) { t.style.backgroundImage = 'url(' + P.court.sportThumb(t.getAttribute('data-sport')) + ')'; });
		$$('.thumb[data-mat]').forEach(function (t) { try { t.style.backgroundImage = 'url(' + P.court.materialThumb(t.getAttribute('data-mat')) + ')'; } catch (e) {} });
	}

	// arrastrar y soltar o subir archivo
	function dropZone(zone, accept, handler) {
		var input = zone.querySelector('input');
		function take(f) { if (f && f.type.indexOf(accept) === 0) handler(f); else flash(P.t(accept === 'image/png' ? 'skinError' : 'imgError')); }
		input.onchange = function () { take(input.files[0]); input.value = ''; };
		['dragenter', 'dragover'].forEach(function (ev) { zone.addEventListener(ev, function (e) { e.preventDefault(); zone.classList.add('over'); }); });
		['dragleave', 'drop'].forEach(function (ev) { zone.addEventListener(ev, function (e) { e.preventDefault(); zone.classList.remove('over'); }); });
		zone.addEventListener('drop', function (e) { take(e.dataTransfer.files[0]); });
	}
	dropZone($('#dropBg'), 'image/', function (file) {
		var fr = new FileReader();
		fr.onload = function () {
			var im = new Image();
			im.onload = function () {   // reducir para que quepa en localStorage
				var s = Math.min(1, 1600 / Math.max(im.width, im.height)), c = document.createElement('canvas');
				c.width = Math.round(im.width * s); c.height = Math.round(im.height * s);
				c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
				P.setPref('bgImage', c.toDataURL('image/jpeg', 0.75)); P.setPref('bgMode', 'image');
				$('input[name=bgMode][value=image]').checked = true; syncSubs(); S.setBackground();
			};
			im.onerror = function () { flash(P.t('imgError')); };
			im.src = fr.result;
		};
		fr.readAsDataURL(file);
	});
	dropZone($('#dropSkin'), 'image/png', function (file) {
		var fr = new FileReader();
		fr.onload = function () {
			S.spectator.loadSkin(fr.result, function (ok) {
				if (!ok) { flash(P.t('skinError')); return; }
				P.setPref('skinData', fr.result); P.setPref('skinMode', 'import');
				$('input[name=skinMode][value=import]').checked = true; syncSubs();
			});
		};
		fr.readAsDataURL(file);
	});
	// evita que soltar un archivo fuera de las zonas abra la imagen en el navegador
	['dragover', 'drop'].forEach(function (ev) { window.addEventListener(ev, function (e) { e.preventDefault(); }); });

	/* ---- sliders: relleno naranja hasta el valor (variable CSS --p) ---- */
	function rangeFill(r) { r.style.setProperty('--p', ((r.value - r.min) / (r.max - r.min) * 100) + '%'); }
	$$('input[type=range]').forEach(function (r) { r.addEventListener('input', function () { rangeFill(r); }); });

	/* ---- inicialización ---- */
	ui.init = function () {
		$('#volume').value = pr.volume; $('#brightness').value = pr.brightness;
		$('#showFps').checked = pr.showFps; $('#fps').classList.toggle('hidden', !pr.showFps);
		seg('#modeSeg', st.mode); seg('#diffSeg', st.difficulty); seg('#speedSeg', st.speedMode);
		$('#speed').value = st.speed;
		syncSubs(); speedLabel(); courtSync(); $$('input[type=range]').forEach(rangeFill);
		S.setBrightness(); S.setBackground(); S.setCourt(); S.setSkin();
		hud(false); show('#menu');
		setTimeout(courtThumbs, 350);
	};
})(PonGG);
