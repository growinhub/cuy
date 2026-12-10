# Cuy Games

Descomprime el ZIP completo. Abre la carpeta que contiene este documento en VS Code, instala la extensión Live Server y haz clic derecho en el index.html de esta carpeta → Open with Live Server. También puedes ejecutar `python -m http.server 8000` desde aquí y abrir http://localhost:8000. El portal no necesita npm.

Publica la carpeta completa como sitio estático, sin compilación. Mantén las rutas y las mayúsculas. Usa un navegador moderno con WebGL 2 y conexión a internet para Costa Apex (jsDelivr, Three.js, Cannon y Draco). Pongg solicita Chakra Petch a Google Fonts. Los módulos de varios juegos necesitan HTTP. Usa Atrás del navegador para volver al catálogo.

## Cambios de nombre

- Last Standing en last/index.html, last/src/ui.js y last/dist/index.html. El botón abre la compilación dist.
- Costa Apex en apex/index.html y apex/track.js.
- Sweet Basket en basket/index.html y su prueba en basket/tests/rules.test.js.
- Hidden Treasure en treasure/index.html y el valor fijo ttl en treasure/game.js.
- Pongg en pong/index.html y pong/game/index.html. Se conserva el identificador de JavaScript PonGG.

Los idiomas ES, CAT, EN y PT se aplican al portal. Cada juego conserva su interfaz original en español. Edita languages.json para los textos del portal. Las ilustraciones SVG son promocionales. Las fuentes Russo One y Nunito Sans conservan sus licencias en last/licencias. Antes de publicar adapta los textos legales al responsable, contacto y alojamiento del sitio y revisa las licencias de los recursos de terceros.
La copia de languages.json incrustada en index.html solo se usa con file://. Si editas el diccionario y quieres previsualizarlo con doble clic, actualiza también esa copia.

## Versión espacial

El fondo de flight.js proyecta estrellas y asteroides en perspectiva 3D sobre Canvas 2D y compone planetas con texturas locales WebP. El desplazamiento controla la cámara, la portada y las tarjetas. La preferencia de movimiento reducido desactiva los desplazamientos decorativos.

Cada juego incluye portal.js. Arrastra el mando cian con el dedo o el ratón y suéltalo para fijarlo a la esquina más cercana. También puedes enfocarlo con Tab y moverlo con las flechas. Un clic vuelve a la portada y sale del juego. En Hidden Treasure pulsa Esc para liberar el ratón antes de mover el logo. Cada nueva carga empieza arriba a la izquierda.

## Versión 2.1

La portada utiliza scroll.js junto a flight.js para suavizar los pasos de la rueda y sincronizar la animación con cada fotograma. El desplazamiento táctil sigue a cargo del navegador. La preferencia de movimiento reducido desactiva la interpolación personalizada. Los juegos se ejecutan en sus propias páginas y conservan sus controles originales.
