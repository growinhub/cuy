/* PonGG · textos.js — textos que cambian durante la partida */
(function (P) {
	var T = { pause: 'Pausa', gameOver: 'Fin de la partida', wins: '¡Gana {0}!', point: '¡Punto para {0}!',
		p1Name: 'Jugador 1', p2Name: 'Jugador 2', aiName: 'IA',
		skinError: 'La skin debe ser un PNG de 64×64 o 64×32.', imgError: 'No se pudo cargar la imagen.' };
	P.t = function (key, value) { return T[key].replace('{0}', value); };
})(PonGG);
