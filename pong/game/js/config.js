/* PonGG · config.js — estado de la partida y preferencias persistentes (localStorage) */
var PonGG = window.PonGG = window.PonGG || {};
(function (P) {
	var KEY = 'pongg.prefs.v1';
	var defaults = {
		controlMode: 'auto', volume: 0.7, brightness: 100, showFps: false,
		bgMode: 'random', bgColor: '#1e4877', bgNature: 'mountains', bgImage: null,
		courtSport: 'football', courtMaterial: 'grass', courtMode: 'material', courtColor: '#2e7d32',   // courtMode: material | color
		skinMode: 'default', skinData: null
	};
	function load() {
		var saved = {};
		try { saved = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) {}
		var out = {};
		for (var k in defaults) out[k] = saved.hasOwnProperty(k) ? saved[k] : defaults[k];
		if (out.courtMode !== 'color') out.courtMode = 'material';        // preferencias antiguas: 'default' → material (césped de fútbol)
		return out;
	}
	P.prefs = load();
	P.savePrefs = function () { try { localStorage.setItem(KEY, JSON.stringify(P.prefs)); } catch (e) {} };
	P.setPref = function (k, v) { P.prefs[k] = v; P.savePrefs(); };
	// phase: menu (demo en vivo) | playing | paused | over
	P.state = { phase: 'menu', mode: '2p', difficulty: 'normal', speed: 0.03, speedMode: 'constant' };
})(PonGG);
