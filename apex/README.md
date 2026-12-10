# COSTA APEX 3.2 · Mediterranean Motorsport

Simcade de carreras WebGL. Proyecto HTML/CSS/JavaScript modular con Three.js r169 y cannon-es 0.20.0 fijados en el import map. No se requiere compilación. Los seis GLB originales están incluidos, sin modificar sus bytes.

## Inicio en 3 pasos
1. Descomprime `Cursa-de-Cotxes.zip` y abre la carpeta `costa-apex-v3.1` en VS Code.
2. Comprueba que `models/` contiene los seis GLB indicados abajo. No hay que descargarlos por separado.
3. Abre `index.html` con **Live Server** (clic derecho → Open with Live Server), o desde la carpeta ejecuta `npx serve .` y abre la URL que indique la terminal. También sirve `python -m http.server 8000` y `http://localhost:8000`. No abras `index.html` mediante `file://`. Se necesita conexión a internet para los módulos CDN y, si fuese necesario, Draco; WebGL 2 y un navegador moderno.

## Controles
- W/S o flechas arriba/abajo: aceleración y frenada/marcha atrás (según esquema elegido).
- A / flecha izquierda: izquierda; D / flecha derecha: derecha. Ambos pares se aceptan para la dirección.
- Espacio: freno de mano. Shift: nitro. Q/E: bajar/subir marcha manual.
- C: cámaras. R: recolocar; invalida la vuelta de contrarreloj. Esc: pausa.
- El garaje permite órbita con ratón, zoom, seis coches, pintura, acabado, modo y horario.
- **Táctil (móvil/tablet):** botones en pantalla para izquierda/derecha, acelerar, frenar, freno de mano y nitro, con multitoque (se puede deslizar el dedo entre izquierda y derecha). Arriba a la derecha: pausa, cámara, recolocar y, con cambio manual, subir/bajar marcha.

## Catálogo (estadísticas ficticias de juego)
| ID | Archivo en models/ | Tracción | Masa | Potencia | Velocidad |
|---|---|---|---:|---:|---:|
| rx7 | Mazda RX-7 by IvOfficial - SnIoWlh7S2.glb | RWD | 1270 kg | 280 hp | 240 km/h |
| zl1 | Camaro ZL1 2017 by Kris Tong - 7bF7UVAoYRG.glb | RWD | 1630 kg | 650 hp | 265 km/h |
| aventador | CAR Model by Ignition Labs - 5zUWP5UsLg-.glb | AWD | 1510 kg | 700 hp | 280 km/h |
| custom | Car by theking1322 - t8njpnyrxg.glb | FWD | 1050 kg | 220 hp | 215 km/h |
| buggy | Buggy by Nick Slough - eZ_13w7qZh7.glb | AWD | 980 kg | 250 hp | 205 km/h |
| camaro | Chevrolet Camaro by PuKkBuMXDD - kVcKsd2dEk.glb | RWD | 1550 kg | 455 hp | 255 km/h |

## Cambios de la versión 3.2

- **Modo táctil automático:** el juego detecta si el dispositivo es táctil (puntero principal grueso) o PC y activa los controles correspondientes. En *Ajustes → Pantalla → Dispositivo de control* se puede cambiar en cualquier momento entre Automático, PC (teclado) y Táctil. Un portátil con pantalla táctil y trackpad se considera PC en modo automático. Si cambia el tipo de puntero (p. ej. se conecta un ratón a una tablet) y el ajuste es automático, se reajusta solo.
- **Pantalla completa:** se activa y desactiva en *Ajustes → Pantalla → Pantalla completa*, también durante una carrera pausada. En PC, para salir con el teclado hay que **mantener pulsada Esc** (se usa la API Keyboard Lock; una pulsación corta de Esc solo pausa el juego). Limitación: Keyboard Lock solo existe en navegadores Chromium (Chrome, Edge, Opera…). En Firefox y Safari el navegador gestiona Esc por su cuenta y una pulsación corta sale de la pantalla completa. En iPhone, Safari no ofrece pantalla completa a páginas web: la opción aparece desactivada y se indica usar «Añadir a pantalla de inicio».
- **Solo español:** se eliminan el selector de idioma y los textos en catalán, inglés y portugués. La interfaz está en español por defecto y sin opciones de traducción. Los ajustes guardados previamente siguen siendo compatibles (el campo `language` antiguo se ignora).
- Interfaz táctil: sin zoom por pellizco ni menú contextual, respeto de las zonas seguras (notch), HUD compacto en móviles en horizontal y controles de ajustes más grandes.
- Nuevos `device.js` (detección y pantalla completa) y `device-tests.mjs`.

## Cambios de la versión 3.1

- Interpolación de las posiciones y orientaciones de los coches entre los pasos de física de 60 Hz. La cámara sigue la posición renderizada, no los saltos discretos del motor físico.
- Cámara de seguimiento, capó, órbita y retrovisor estabilizados: filtrado temporal de altura y rumbo, sin trasladar el cabeceo ni balanceo del chasis a la cámara. Distancia y FOV suavizados según velocidad. La recolocación reinicia la interpolación para evitar desplazamientos desde la posición antigua.
- Rivales más rápidos en los tres niveles: objetivos de velocidad de aproximadamente +18%, +17% y +13% en curvas (antes del límite de cada coche); en rectas sin tráfico pueden llegar a +33%, +31% y +28% respectivamente. Multiplicadores de fuerza del motor 1.10, 1.20 y 1.30, ligeras mejoras de agarre y frenos, y uso de nitro en rectas para Profesional y Leyenda. Se conserva el frenado anticipado y el control de tráfico; los tiempos de vuelta reales dependen del circuito y la conducción.
- No se modifican la física del jugador, las hitboxes, los modelos, el circuito ni las claves de récords. Los nuevos tests numéricos comprueban interpolación, estabilidad del filtro y objetivos de velocidad de IA. No se ha ejecutado una carrera real en el navegador.

## Cambios de la versión 3.0

### Colisiones y circuito
- Redondeadas dos curvas cuya geometría desplazada producía triángulos invertidos; longitud aproximada de 1,013.5 m. No se ha estrechado la pista.
- Asfalto, arcenes y pianos utilizan una sección continua compartida por la geometría visible y los 28 tramos físicos. Los pianos tienen rampas y elevación física; se eliminan las dos capas de colisión superpuestas del asfalto anterior.
- Barreras con segmentos de menor longitud, solapamiento en las uniones y cuerpos compuestos por zonas. Una protección continua adicional limita la caja orientada de cada coche y elimina la velocidad hacia el exterior si la física permite atravesar una barrera. Los apoyos de la carrocería usan contactos esfera-malla además de la caja del chasis.
- Las columnas de la pancarta se sitúan fuera del espacio protegido por las barreras. Los objetos decorativos fuera de ese espacio no son obstáculos jugables independientes.
- El trazado ha cambiado ligeramente. Los récords y fantasmas nuevos usan el identificador `costa-coast-v3`; los de v2 permanecen en localStorage pero no se mezclan con el trazado nuevo.

### Rendimiento y gráficos
- Localización del coche mediante índice espacial de segmentos y reutilización del resultado por la IA, el progreso y el límite de pista. Decisiones de IA a 15 Hz, simulación y controles del jugador a 60 Hz.
- Se agrupan las mallas estáticas compatibles de los coches por material y por pivote de rueda, sin modificar los seis GLB originales; también se instancian la guía de trazada, farolas, barreras y línea de salida. Se cachea el fondo del minimapa.
- Resolución adaptativa durante la carrera: si los FPS permanecen por debajo de 48, disminuye gradualmente el escalado hasta el 65% de la resolución seleccionada; vuelve a subir si hay margen estable. No modifica la física. Calidad media por defecto para nuevas preferencias, indicador FPS visible por defecto.
- Se limitan las luces nocturnas a 2/4/6 según calidad, con faros físicos del jugador y emisores visibles de los rivales. Se reducen las sombras de vegetación, partículas lejanas, frecuencia del retrovisor y coste del mar; el Bloom de carrera se reserva a Ultra.
- Texturas de asfalto y césped generadas localmente, con mipmaps y filtrado anisotrópico, pianos continuos, barreras dobles y sombras dinámicas de los vehículos en calidad media o superior.

## Cambios anteriores (2.0, referencia histórica)
- ZL1: el original tiene normales, materiales opacos y geometría simplificada. La v1 añadía prismas de luz en coordenadas fijas que podían sobresalir. Ahora se quitan esos prismas; se normaliza con caja precisa después de orientar el modelo, con escala uniforme. Luces físicas invisibles y pequeños emisores adheridos a superficies reales donde no hay material de luz identificable. Se conservan las transformaciones locales salvo el traslado intencionado de las ruedas a pivotes mediante `attach`.
- PBR: materiales independientes por instancia, FrontSide por defecto, DoubleSide solo para cristales/alerones identificados, normales si faltan, mapas de color/emisión sRGB y datos PBR sin conversión a sRGB, metalness limitado, neumáticos/plásticos no metálicos y roughness controlada. Exposición ACES 0.92, Bloom umbral 0.92. Los atlas compartidos del Aventador y Custom Racer usan una máscara cromática en shader; no son máscaras UV de fábrica y pueden afectar alguna zona del mismo color. La calidad geométrica original no cambia.
- Dirección: frontal local +Z, izquierda local +X (vista desde atrás). Una rotación Y positiva de +Z produce (sin(theta),0,cos(theta)), por tanto A/izquierda = +1 y D/derecha = -1. El mismo signo llega a ruedas delanteras, ayuda de guiñada e IA. La cámara persigue el vector frontal del chasis.
- Mañana, mediodía, noche: cielo, mar, niebla, luz solar/lunar, entorno PMREM, estrellas y faros. Las 32 farolas se ven encendidas por la noche; se activan las ocho luces físicas más próximas al jugador para limitar coste de shader.
- Carrera rápida: seis coches (jugador y cinco IA), dificultades y vueltas configurables. Contrarreloj: solo jugador físico y fantasma no sólido. La telemetría se muestrea a 10 Hz y se interpola; los cinco mejores registros y el mejor fantasma por coche se guardan en localStorage, incluyendo horario en cada registro. Se invalida una vuelta si se recoloca, sale de la pista o cambia horario durante ella. El límite de grabación por vuelta es aproximadamente siete minutos. Delta interpolado por progreso a lo largo del circuito, no cronometraje de competición certificado. Los sectores son tercios del circuito.
- Guía de trazada por curvatura prevista, partículas de escape al nitro y al cambiar a RPM altas, cámara orbital final con física a velocidad reducida; en nuevos récords intermedios se reproduce el tramo final y se recupera el estado físico antes de seguir.
- Preferencias compatibles con clave `costa-apex-v1`; tiempos y fantasmas en `costa-apex-records-v2`.

## Archivos
`index.html` / `styles.css`: interfaz; `main.js`: estado, render, HUD y controles; `cars.config.js`: catálogo; `cars.js`: GLB, materiales y ruedas; `physics.js`: mundo y conducción; `track.js`: circuito, geometría, materiales y trazada; `track-math.js`: geometría física e índice espacial compartido; `track-tests.mjs`: regresión numérica; `lighting.js`: ciclo horario; `ghost.js`: telemetría, records y reproducción; `effects.js`: partículas y marcas; `audio.js`: Web Audio; `i18n.js`: textos en español y preferencias; `device.js`: detección táctil/PC y pantalla completa.

## Verificación y límites
Ejecuta `npm run check` para comprobar sintaxis de todos los módulos. `npm test` comprueba catálogo, GLB, textos, referencias HTML, configuración, signo de dirección y geometría del circuito. Las pruebas nuevas comprueban 10.080 triángulos orientados hacia arriba, las uniones de 28 tramos físicos, ausencia de intersecciones entre los bordes, 1.000 consultas espaciales y 1.120 correcciones de límites. Estas pruebas son numéricas, no una simulación integral de cannon-es. En el entorno de creación de v3 tampoco se ha podido ejecutar una partida real: el DNS no resuelve cdn.jsdelivr.net y las dependencias externas no están instaladas localmente. No se han medido FPS reales ni certificado la conducción en el navegador. No equivale a certificar física ni shader en GPU. Los modelos son los originales de los autores; los dos coches con ruedas no separadas por nombre (ZL1 y Buggy) usan inclinación dinámica. Los emisores adheridos y máscaras de pintura son aproximaciones; no hay texturas adicionales ni geometría AAA generada. Para equipos modestos, elige calidad baja o media y escala de resolución del 70–85%. Si carga sin avanzar, verifica CDN, conexión y servidor local; abre F12 → Console para diagnosticar errores. Los datos locales pueden perderse al limpiar el sitio o cambiar de navegador/origen.
