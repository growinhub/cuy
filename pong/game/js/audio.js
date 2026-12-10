/* PonGG · audio.js — efectos sintetizados con WebAudio (sin archivos externos) */
(function (P) {
	var ctx = null, master = null;
	function ensure() {
		if (ctx) return true;
		var AC = window.AudioContext || window.webkitAudioContext;
		if (!AC) return false;
		try { ctx = new AC(); master = ctx.createGain(); master.gain.value = P.prefs.volume; master.connect(ctx.destination); } catch (e) { ctx = null; return false; }
		return true;
	}
	function beep(freq, dur, type, slideTo) {
		if (P.state.phase !== 'playing' || !ensure()) return;
		try {
			if (ctx.state === 'suspended') ctx.resume();
			var o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
			o.type = type || 'square';
			o.frequency.setValueAtTime(freq, t);
			if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
			g.gain.setValueAtTime(0.25, t);
			g.gain.exponentialRampToValueAtTime(0.001, t + dur);
			o.connect(g); g.connect(master);
			o.start(t); o.stop(t + dur + 0.02);
		} catch (e) {}
	}
	P.audio = {
		unlock: function () { if (ensure() && ctx.state === 'suspended') ctx.resume(); },
		hit: function (intensity) { beep(520 + 300 * (intensity || 0), 0.09, 'square'); },
		wall: function () { beep(300, 0.07, 'triangle'); },
		point: function () { beep(440, 0.35, 'sawtooth', 110); },
		setVolume: function (v) {
			P.setPref('volume', v);
			if (master) master.gain.value = v;
			try { if (P.scene && P.scene.smokepuff) P.scene.smokepuff.sound().volume(0.3 * v); } catch (e) {}
		}
	};
})(PonGG);
