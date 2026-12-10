# Cesta Dulce · 1.3

Extrae todo el ZIP y abre index.html en un navegador con WebGL 2. Para jugar en el móvil puedes publicar la carpeta completa en un alojamiento web estático con HTTPS. Three.js está incluido en game.js.

## Controles

En Ajustes puedes elegir Automático, PC o Táctil. La elección y los récords se guardan en este navegador si permite el almacenamiento local.

- En pantalla táctil toca o arrastra el dedo a cualquier altura. La cesta sigue la posición horizontal del dedo.
- En PC mueve el ratón o usa A/D o las flechas. Pulsa P para pausar y continuar.
- El botón de engranaje abre Ajustes y pausa la partida. Cierra Ajustes y pulsa Continuar para volver.
- En Ajustes puedes activar o desactivar la pantalla completa. El modo táctil solo incluye esta opción. En PC mantén Esc un segundo para salir. Si el navegador no admite el bloqueo de la tecla o deniegas el permiso, una pulsación corta podría bastar. El sistema conserva sus gestos de salida. Algunos navegadores móviles no ofrecen pantalla completa para páginas web.
- Si el juego va lento, selecciona calidad gráfica baja.

## Partidas

Clásico tiene tres vidas. Contrarreloj dura 60 segundos. Zen permite practicar sin límite de tiempo y sin bombas. Atrapa frutas seguidas para multiplicar los puntos. El hielo ralentiza la caída durante cinco segundos. Ajusta la dificultad del 1 al 100 % antes de jugar.

## Desarrollo

El código fuente está en js/. Con Node.js 22, ejecuta `npm install` y después `npm run build` para regenerar game.js tras cambiar el JavaScript. Usa `npm test` para comprobar las reglas. Las modificaciones de CSS y HTML se aplican directamente.
