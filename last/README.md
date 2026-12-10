# LAST STANDING 3D · 1.2

Un torneo arcade para un jugador contra hasta 31 rivales locales. El juego incluye diez escenarios, efectos de sonido y música generada en el navegador. No requiere cuentas, claves, compras ni servicios de pago.

## 1. Descomprimir y jugar

1. Guarda Last-Standing.zip. En Windows, haz clic derecho y elige **Extraer todo**. En macOS, haz doble clic en el ZIP.
2. En la carpeta last-standing abre **dist** y haz doble clic en **index.html**. Es la versión compilada, con el motor, los estilos y las fuentes incorporados. Funciona sin conexión en navegadores compatibles con WebGL 2.
3. Pulsa **Cómo jugar → Tutorial interactivo** para aprender los movimientos. El primer clic habilita el audio.
4. Si el navegador bloquea los archivos locales, sigue los apartados 2 a 4. El archivo index.html de la raíz es la entrada de desarrollo y necesita Vite.

El progreso se guarda por origen en el navegador. Antes de cambiar de dirección, perfil, dispositivo o versión, entra en **Estadísticas → Exportar JSON**. En el nuevo entorno usa **Importar JSON**. El almacenamiento de archivos locales puede variar entre navegadores. No se guarda una partida a medias.

## 2. Abrir en Visual Studio Code

Instala Node.js 22.12 o posterior de la rama 22, o Node.js 24 LTS, desde https://nodejs.org/. Vuelve a abrir VS Code. Elige **Archivo → Abrir carpeta** y selecciona la carpeta que contiene package.json, src y vite.config.js. No abras solo dist. En **Terminal → Nuevo terminal** comprueba la ubicación con el comando dir en Windows o ls en macOS y Linux.

## 3. Instalar las dependencias

Requiere internet durante la instalación.

```bash
npm install
```

Para reproducir exactamente las versiones del archivo package-lock.json en un entorno limpio también puedes usar npm ci.

## 4. Ejecutar el juego

```bash
npm run dev
```

Abre la dirección local que aparece en la terminal, normalmente http://localhost:5173/. Guarda los cambios en src para verlos en el navegador. Con Ctrl+C detienes el servidor. Para probar en un móvil de tu misma red privada puedes usar npm run dev -- --host y abrir la dirección de red que muestre Vite.

### Elegir dispositivo y pantalla completa

- **Automático** detecta al entrar si el dispositivo está orientado al uso táctil. El botón junto a Personalizar indica el modo activo. Tócalo para seleccionar **PC**, **Móvil** o **Automático**. El selector también aparece en Ajustes y en la pausa. El cambio se conserva y no reinicia la ronda.
- **PC**. Usa el botón de las cuatro esquinas o F para entrar en pantalla completa. Un toque de Esc pausa y libera el cursor. Mantén Esc un segundo para salir de pantalla completa. El botón del menú y el de pausa permiten alternar entre entrar y salir.
- **Móvil**. En el menú principal, usa el mismo icono para entrar y salir. Si ya juegas, pulsa pausa y después **Salir de pantalla completa** o **Entrar en pantalla completa**. Continúa cuando quieras. Puedes girar el dispositivo sin perder la partida.
- El comportamiento de Esc depende del permiso de Keyboard Lock del navegador. Si no está disponible, el navegador puede salir con un toque. Usa la pantalla completa del juego, distinta de F11. Si el dispositivo no admite la API de pantalla completa, el juego sigue funcionando dentro de la pestaña. Los gestos y atajos propios del sistema operativo pueden cerrar la pantalla completa.
- En teléfono, usa el joystick izquierdo, toca ↑ para saltar y ➤ para impulsarte. Desliza un dedo por el escenario para girar la cámara.

### Controles

| Acción | Teclado y ratón | Móvil | Mando con asignación estándar |
|---|---|---|---|
| Correr | WASD o flechas | Joystick izquierdo | Palanca izquierda |
| Cámara | Mover el ratón sin pulsar botones | Arrastrar fuera de los botones | Palanca derecha |
| Saltar | Espacio | ↑ | ✕ o A |
| Impulso | Mayús | ➤ | ○ o B |
| Pausa | Esc | Botón de pausa | Opciones o Menú |
| Clasificación | Mantener Tab | Marcador resumido | Botón 8 |
| Reaparecer en entrenamiento | R | Botón de reaparición o pausa | Menú de pausa con puntero |
| Pantalla completa | F, menú principal o pausa | Botón del menú principal o pausa | Menú con puntero |

Puedes reasignar teclas en **Ajustes → Teclas**. El mando controla la acción en partida. Para los menús usa el ratón o la pantalla táctil. Pulsa Esc para pausar y liberar el cursor. Al continuar, el juego vuelve a solicitar la captura del ratón. Si el navegador bloquea la solicitud, haz clic en el escenario. Mientras no haya captura, el ratón mueve la cámara dentro del lienzo. Los avisos de permiso del navegador dependen del navegador. La sensibilidad, la inversión vertical opcional y el recentrado se configuran en Ajustes. El recentrado automático se suspende mientras el ratón está capturado.

En la presentación puedes hacer clic o pulsar Espacio para saltar a la cuenta atrás. El espectador puede alternar entre rivales con Q y E y activar o desactivar la cámara libre con C. Las acciones de compra, reinicio, abandono, importación y borrado tienen cuadros de confirmación dentro del juego.

### Actualizar desde la versión anterior

Si vas a sustituir una copia local o cambiar de dirección, exporta antes el JSON desde Estadísticas. Conserva la dirección del sitio cuando publiques la actualización para reutilizar los datos del mismo navegador. Se mantiene la clave de guardado de las versiones 1.0 y 1.1.

### Privacidad al publicar

La pantalla de privacidad describe el funcionamiento local de este juego. Antes de publicarlo, revisa el tratamiento de datos del alojamiento y añade la identidad y el contacto del responsable del sitio y la información aplicable a ese despliegue. Los textos se encuentran en la función legal de src/ui.js. Si añades publicidad, cuentas o estadísticas de visitantes, actualiza el texto y las opciones de privacidad. Guía de referencia de la AEPD en https://www.aepd.es/preguntas-frecuentes/17-internet-y-redes-sociales/FAQ-1703-donde-me-debo-dirigir-para-poder-ejercer-un-derecho-en-proteccion-de-datos .

### Modos y reglas

- **Jugar → Competir** ofrece cinco rondas con 32, 24, 16, 8 y 4 participantes. Se alternan carreras y supervivencia. La última prueba es La corona final.
- **Partida rápida** decide un ganador en una sola prueba. La corona final empieza con cuatro participantes.
- **Entrenamiento** deja probar los diez escenarios. Al caer vuelves a la pista. Llegar a la meta de una carrera permite repetirla.
- **Contrarreloj** guarda el mejor tiempo de cada una de las seis carreras. La distribución y la velocidad base son constantes para comparar intentos. El fantasma interpola muestras cada 100 ms y guarda como máximo 15 minutos por circuito.
- **Supervivencia** permite elegir entre cuatro arenas. Aguanta hasta caer. La velocidad, el terreno disponible o el tiempo de decisión cambian según el mapa.
- **Jugar → Competición personalizada** admite entre una y ocho rondas. Para ordenar los mapas, desmarca y vuelve a marcar las pruebas en el orden deseado. Los números indican la secuencia. Si faltan pruebas se repite la lista.

Al agotarse el tiempo, se respeta el orden de llegada y después se usa el avance. En supervivencia se priorizan los participantes activos por altura y cercanía al centro. Hay un desempate determinista por identificador para igualdades exactas entre participantes activos. Las eliminaciones simultáneas se resuelven en el orden del paso de simulación. El espectador puede seguir la acción que quede. Si la prueba ya terminó pasa al cuadro de clasificación o al podio.

Los logros conceden XP y Stars. Cada 300 XP se sube de nivel. Los artículos bloqueados cuestan 60 Stars y solo cambian la apariencia. En estadísticas se distinguen los tiempos de contrarreloj y las marcas generales. El porcentaje de victorias cuenta competiciones decididas, excluye las prácticas en solitario.

## 5. Generar y probar la versión de producción

```bash
npm test
npm run build
npm run preview
```

El segundo comando vuelve a crear dist/index.html. Vite incorpora todos los recursos en ese HTML. Conserva los archivos de licencias al redistribuir el proyecto. El archivo compilado incluido en el ZIP permite jugar sin instalar paquetes.

## 6. Publicar el código en GitHub

Crea un repositorio vacío en GitHub. Si usas la interfaz web, selecciona **Add file → Upload files** y arrastra src, tests, licencias y los archivos de la raíz. Evita subir node_modules. El directorio dist se puede regenerar. Con Git instalado puedes usar estos comandos desde la carpeta que contiene package.json, sustituyendo TU_USUARIO y el nombre del repositorio.

```bash
git init
git add .
git commit -m "Primera versión de Last Standing"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/last-standing.git
git push -u origin main
```

El archivo .gitignore excluye las dependencias y el resultado de compilación. Si eliges subir la carpeta envolvente, indica last-standing como directorio raíz en el alojamiento.

## 7. Desplegar en Vercel o Netlify

- **Vercel**. Importa el repositorio como proyecto, selecciona Vite, usa npm run build como comando de compilación y dist como directorio de salida. Pulsa Deploy.
- **Netlify**. Importa el repositorio, indica el mismo comando y directorio de publicación. Para una publicación manual arrastra la carpeta dist al área de despliegue. Tras cada modificación local debes volver a compilar y subir dist.

No hay variables de entorno. Los datos del jugador permanecen en su navegador. Publicar el proyecto no sincroniza el progreso entre dispositivos.

## 8. Añadir mapas

1. En src/maps.js, agrega al final de maps el nombre, cuatro colores hexadecimales sin almohadilla y el objetivo. Mantén los índices previos para respetar los récords.
2. Si el mapa es de supervivencia, inclúyelo en la lista de identificadores de arenas. En createMap define sus baldosas, alturas y reglas. En una carrera, amplía la tabla de longitudes y crea la ruta en orden con los controles cp y la última pieza finish. La coordenada z positiva avanza. La vista invierte este eje al renderizar.
3. Define el movimiento en m.update y la representación en View.course, dentro de src/view.js. El campo active gobierna tanto la visibilidad como el apoyo físico. Actualiza src/physics.js para nuevos tipos de interacción y src/ai.js para que los rivales sepan anticiparlos.
4. Añade el identificador a las listas de competición de src/main.js. Amplía la validación de índices en parseProfile si usas más de una cifra. Ejecuta npm test, prueba manualmente los saltos en entrenamiento y recompila.

## 9. Modificar la dificultad

En Jugar, Partida rápida y Competición personalizada usa el deslizador o introduce un entero del 1 al 100. El valor se recuerda. En src/physics.js, World normaliza el porcentaje y fija el ritmo de cada rival. En src/ai.js, decide controla la anticipación, los errores, las preferencias de ruta y los saltos. El motor propio aplica la misma gravedad, suelo y reglas de contacto a todos a 60 pasos por segundo. En Ajustes puedes cambiar la velocidad base común salvo en contrarreloj.

## 10. Solucionar errores habituales

| Problema | Solución |
|---|---|
| PowerShell impide ejecutar scripts | Usa npm.cmd install, npm.cmd run dev y npm.cmd run build, o el terminal Símbolo del sistema. No hace falta cambiar la política de Windows. |
| ENOENT o falta package.json | Abre la carpeta last-standing y verifica que dir o ls muestre package.json antes de ejecutar npm. |
| npm no se reconoce | Instala Node.js, reinicia VS Code y comprueba node -v y npm -v. |
| Pantalla vacía al hacer doble clic | Abre dist/index.html después de extraer el ZIP. Comprueba WebGL 2 y la aceleración gráfica. Prueba npm run dev. |
| Rendimiento bajo | Prueba Calidad baja, resolución del 60 %, sombras desactivadas y límite de 30 FPS. El suavizado de bordes requiere volver a abrir el juego. |
| No hay sonido | Pulsa un botón, revisa los cuatro volúmenes y el silencio de la pestaña. |
| No se detecta el mando | Conéctalo, pulsa un botón y prueba con localhost o HTTPS. Usa un navegador compatible con Gamepad API. |
| No aparecen los datos | Usa el mismo navegador y la misma dirección, o importa una copia JSON. Evita la navegación privada si quieres conservarlos. |
| GitHub advierte de demasiados archivos | Excluye node_modules y usa el .gitignore incluido o sube solo los archivos de código indicados. |

## Cambios de la versión 1.2

- Se corrigió el error de dibujo que congelaba la cámara cuando faltaba algún dorsal en el grupo de clasificados. Se restablecen el objetivo y la distancia al cargar cada mapa.
- Se revisaron las superficies móviles, las salidas en arenas y los límites de contacto con puertas, barras, pivotes, bolas de nieve y barreras luminosas.
- La selección del dispositivo, la pausa y la pantalla completa están disponibles desde la interfaz del juego.

## Pruebas y alcance

- Para la 1.2 se reprodujo el bloqueo de la segunda ronda en Chromium y se repitió la prueba tras corregirlo. Se probaron los diez mapas con dorsales discontinuos y una competición de cinco rondas con control automatizado y tiempos acelerados. Se comprobaron la pulsación breve y larga de Esc, la pantalla completa y el selector de dispositivo en Chromium, con emulación táctil en vertical y horizontal. En la copia local se probó el joystick junto al salto y el cambio Móvil → PC → Móvil durante una misma partida.

- Hay 32 pruebas reproducibles con node --test. Cubren la cámara al cambiar de ronda con participantes eliminados, el apoyo en hexágonos que se contraen, las colisiones de barras y plataformas que desaparecen, la selección de controles, la compatibilidad con partidas guardadas, temporización y pausa de la presentación, giro, liberación del cursor, saltos, margen de salto, aterrizaje, puertas, reaparición, plataforma móvil, caídas simultáneas, tiempo, memoria, hexágonos, guardado y simulaciones de los diez mapas.
- En Chromium con WebGL por software se revisaron la apertura local del HTML compilado, menús, vistas previas, movimiento, salto, pausa, cambios de teclas, persistencia, una salida con 32 personajes y una vista móvil emulada. Otra prueba acelerada de integración recorrió las rondas como espectador y registró una contrarreloj con control automatizado.
- La física usa superficies y volúmenes simplificados. La IA sigue tramos, evalúa saltos, puertas y vecinos. Puede equivocarse, atascarse o agotar el tiempo. Los personajes se animan por código. Las sombras de contacto, el brillo por halos y los reflejos de materiales son aproximaciones económicas. No hay un motor de cuerpos rígidos general, reflejos de espejo ni posprocesado de bloom de pantalla completa.
- No se ha certificado una tasa de imágenes en hardware real, el funcionamiento de todos los mandos ni la compatibilidad con dispositivos iOS y Android físicos. Tampoco se verificaron durante sesiones largas todas las combinaciones de mapas, intensidad y número de jugadores. Las pruebas no garantizan la ausencia de errores en las colisiones o la cámara.
