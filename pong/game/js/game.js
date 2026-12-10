/* PonGG · game.js — física, IA, puntuación y estados de la partida */
(function (P) {
	var S = P.scene, st = P.state, G = P.game = {};
	var WIN = 7, HUMAN_SPEED = 2.2, MAX_MULT = 3.2;
	var AI = {
		easy:   { speed: 1.2, err: 0.45, predict: false },
		normal: { speed: 1.8, err: 0.2,  predict: false },
		hard:   { speed: 2.4, err: 0.05, predict: true }
	};
	var keys = {}, velX = 0, velZ = 0, wait = 0, aiErr = { left: 0, right: 0 };
	var score = { left: 0, right: 0 };
	var touch = G.touch = { left: null, right: null };   // destino (z) marcado con el dedo
	var half = { w: S.fieldW / 2, d: S.fieldD / 2 }, r = S.ballRadius, rw = S.racketW, rd = S.racketD;

	window.addEventListener('keydown', function (e) {
		if (e.code === 'ArrowUp' || e.code === 'ArrowDown') e.preventDefault();
		keys[e.code] = true;
	});
	window.addEventListener('keyup', function (e) { keys[e.code] = false; });
	window.addEventListener('blur', function () { keys = {}; });

	function isAI(side) { return st.phase === 'menu' || (st.mode === 'ai' && side === 'right'); }
	function speedNow() { return Math.sqrt(velX * velX + velZ * velZ); }
	function fxIntensity() { return Math.max(0, Math.min(1, (speedNow() - 0.033) / (0.1 - 0.033))); }

	function serve(towardRight) {
		var a = 0.1 * (Math.random() * 2 - 1) * Math.PI * 2 + (towardRight ? 0 : Math.PI);
		var sp = st.phase === 'menu' ? 0.03 : st.speed;
		velX = Math.cos(a) * sp; velZ = Math.sin(a) * sp;
		S.ball.position.set(0, 0, 0);
		wait = st.phase === 'menu' ? 0.3 : 0.9;
	}

	function updateScoreUI() {
		document.getElementById('scoreLeft').textContent = score.left;
		document.getElementById('scoreRight').textContent = score.right;
	}
	function name(side) { return P.t(side === 'left' ? 'p1Name' : (st.mode === 'ai' ? 'aiName' : 'p2Name')); }

	function point(side) {
		if (st.phase === 'playing') {
			score[side]++; updateScoreUI(); P.audio.point();
			if (score[side] >= WIN) { G.setPhase('over'); P.ui.gameOver(side, name(side)); }
			else P.ui.toast(P.t('point', name(side)));
		}
		aiErr.left = aiErr.right = 0;
		serve(side === 'right');
	}

	function predictZ(side) {
		var p = S.ball.position, rx = S.players[side].mesh.position.x;
		var t = (rx - p.x) / velX, h = half.d - r / 2, z = p.z + velZ * t;
		var u = ((z + h) % (4 * h) + 4 * h) % (4 * h);
		return u <= 2 * h ? u - h : 3 * h - u;
	}

	function moveRacket(side, delta) {
		var m = S.players[side].mesh, dir = 0, speed = HUMAN_SPEED;
		if (isAI(side)) {
			var cfg = AI[st.phase === 'menu' ? 'normal' : st.difficulty], toward = side === 'right' ? velX > 0 : velX < 0;
			var target = 0;
			if (toward && wait <= 0) {
				target = (cfg.predict ? predictZ(side) : S.ball.position.z) + aiErr[side];
			}
			var diff = target - m.position.z;
			if (Math.abs(diff) > 0.04) dir = diff > 0 ? 1 : -1;
			speed = cfg.speed;
		} else {
			var up = side === 'left' ? (keys.KeyW || (st.mode === 'ai' && keys.ArrowUp)) : keys.ArrowUp;
			var down = side === 'left' ? (keys.KeyS || (st.mode === 'ai' && keys.ArrowDown)) : keys.ArrowDown;
			dir = (down ? 1 : 0) - (up ? 1 : 0);
			if (!dir && touch[side] !== null) {   // la pala sigue el dedo, con velocidad limitada
				var gap = touch[side] - m.position.z;
				speed = Math.min(HUMAN_SPEED * 1.4, Math.abs(gap) / delta);
				dir = gap > 0 ? 1 : -1;
			}
		}
		m.position.z = Math.max(-half.d + rd / 2, Math.min(half.d - rd / 2, m.position.z + dir * speed * delta));
	}

	function onContact(side) {
		var player = S.players[side];
		if (st.speedMode === 'progressive' && st.phase !== 'menu') {
			var cap = st.speed * MAX_MULT;
			if (speedNow() < cap) { velX *= 1.06; velZ *= 1.06; }
		}
		var fx = fxIntensity();
		S.hitEffect(side, fx); P.audio.hit(fx);
		aiErr[side] = (Math.random() * 2 - 1) * AI[st.difficulty].err;
		var sp = speedNow(), ang = Math.atan2(velZ, velX);
		var d = (player.mesh.position.z - S.ball.position.z) / (rd + r * 2) * 2;
		ang += d * (30 * Math.PI / 180) * (side === 'right' ? 1 : -1);
		velX = Math.cos(ang) * sp; velZ = Math.sin(ang) * sp;
		if (side === 'left' && st.mode === 'ai') aiErr.right = (Math.random() * 2 - 1) * AI[st.difficulty].err;
	}

	function step(delta) {
		if (st.phase === 'paused' || st.phase === 'over' || !delta) return;
		delta = Math.min(delta, 0.05);
		moveRacket('left', delta); moveRacket('right', delta);
		if (wait > 0) { wait -= delta; return; }
		var p = S.ball.position, k = 60 * delta;
		p.x += velX * k; p.z += velZ * k;
		if (p.z < -half.d + r / 2) { S.wallBounce(S.walls.north); P.audio.wall(); velZ *= -1; }
		if (p.z > half.d - r / 2) { S.wallBounce(S.walls.south); P.audio.wall(); velZ *= -1; }
		p.z = Math.max(-half.d + r / 2, Math.min(half.d - r / 2, p.z));
		if (p.x < -half.w + r / 2) return point('right');
		if (p.x > half.w - r / 2) return point('left');
		['right', 'left'].forEach(function (side) {
			var m = S.players[side].mesh, x = m.position.x, z = m.position.z;
			if (p.x + r / 2 >= x - rw / 2 && p.x - r / 2 <= x + rw / 2 && p.z + r / 2 >= z - rd / 2 && p.z - r / 2 <= z + rd / 2) {
				if ((side === 'right') === (velX > 0)) {          // solo si la pelota se dirige a la pala
					velX *= -1;
					p.x = x + (side === 'right' ? -1 : 1) * (rw / 2 + r / 2);
					onContact(side);
				}
			}
		});
	}
	S.world.loop().hook(function (delta) { step(delta); });

	G.setPhase = function (ph) { st.phase = ph; };
	G.resetRound = function () { score.left = score.right = 0; updateScoreUI(); serve(Math.random() < 0.5); };
	G.start = function () { G.setPhase('playing'); G.resetRound(); };
	G.toMenu = function () { G.setPhase('menu'); G.resetRound(); };
	serve(true);
})(PonGG);
