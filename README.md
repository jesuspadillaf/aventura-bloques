# Aventura en Bloques (v1 en construcción)

## Probar
1. En esta carpeta: `node servidor.mjs`
2. Computadora: http://localhost:8080 (WASD/flechas, espacio = saltar, arrastrar ratón = girar cámara)
3. iPad (misma WiFi): escribe en Safari la dirección que imprime el servidor.

Etapa actual: 1 de 5 (base, casa, jugadora que camina).

## Etapa 2: motor de aprendizaje
- Pantalla de prueba: http://localhost:8080/pruebas.html (elige jugadora, nivel A/B e idioma; cada habilidad tiene su botón).
- Contenido editable (palabras, frases, adivinanzas, vocabulario, ortografía): `src/content/es.js` y `src/content/en.js`.
- Motor y reglas de dificultad: `src/learning/engine.js` (3 aciertos seguidos suben un grado, 2 errores seguidos bajan uno).
- Tipos de reto y sus fórmulas: `src/learning/generators.js`. Pantalla del reto: `src/learning/challenges.js`.

## Etapa 3: mundo San Antonio, personajes, perro y personalización
- Mapa de 124×124: casa con interior, paseo del río (3 puentes de arco, muelles y barca), misión antigua con plaza, plaza de la Fiesta con puesto de raspas, parque (columpios, tobogán, fuente) y la torre.
- Todo lo estático del mapa se agrupa en pocas mallas (`src/world/batch.js`) para mantener los 60 cuadros por segundo en iPad.
- Zonas del mapa en `src/world/zones.js`; el mundo en `src/world/sanantonio.js` (para otro mundo: crear otro archivo en `src/world/` con la misma forma `{ meta, build }`).
- Personalización: botón 👗. Los artículos con 🔒 se desbloquean en la tienda (etapa 4). Para probarlos todos: añadir `?todo=1` a la dirección.
- Botón ⇄ cambia entre las dos jugadoras. ✋ habla, recoge y usa; 🐶 acaricia al perrito (o lo llama si está lejos).

## Etapa 4: misiones, tienda, álbum, panel de padres
- 6 misiones en orden (`src/missions.js`): huellas del perrito, cascarones, paseo en barca, mochila perdida, campanas de la misión y la gran Fiesta con fuegos artificiales y foto de familia.
- Cada jugadora tiene su propio avance, monedas, estrellas, calcomanías y compras (se guarda solo en el dispositivo).
- Puesto de raspas (`src/menus.js`): se paga calculando. Vende ropa, accesorios, cosas para el perrito y adornos para la casa.
- Menú de pausa ⏸: ajustes (nombres y título), álbum, sonido, panel de padres (pregunta de adulto) y reinicio con doble confirmación.
- Primera vez: pantalla de nombres. Nada de nombres reales va en el código.
- Todo el contenido de los retos sigue en `src/content/`; las calcomanías en `src/content/stickers.js`.

## Etapa 5: app instalable y publicación
- `manifest.webmanifest` + iconos propios en `icons/` (se regeneran con `node tools/make-icons.mjs`).
- `sw.js` guarda todo la primera vez: después se juega **sin internet**. Si cambias archivos, sube `VERSION` en `sw.js` y vuelve a generar la lista de archivos.
- Instalar en iPad: abrir la dirección en Safari → botón Compartir → «Añadir a pantalla de inicio». Se abre a pantalla completa.
- Privacidad: el juego no hace ninguna petición a otros dominios (sin analítica, anuncios, chat ni cuentas). Los nombres y el avance viven solo en el `localStorage` del dispositivo.
- Para publicar en GitHub Pages: repositorio **público**, rama `main`, Settings → Pages → «Deploy from a branch» → `main` / `(root)`.

## Mundos "de ficha" (Caracas, Madrid, Río, París, China, Egipto, India, Australia)
- Cada mundo es un archivo en `src/worlds/` (lugares, misiones y preguntas). El motor común es `engine.js`, las misiones `missions.js` y el registro `index.js`.
- Para agregar otro: crear su ficha, sumarla en `index.js` (con latitud y longitud, para el mapamundi) y en `sw.js`.
- El mapa del mundo para elegir destino está en `src/worldmap.js`.
- Niveles de edad: A (0 a 7 años) y B (8 años o más).

## Mundos "propios" (los 8 países)

Una ficha con `own: true` dibuja su propio mapa (con terreno en `heightAt`) y define sus 6 misiones en `missions`.
El motor está en `src/worlds/kit.js` y los juegos de tocar en `src/worlds/juegos.js`. El avance usa `v: 2`; el de la versión anterior del mundo se guarda aparte.

Las piezas comunes (montar, recorridos, moldes de misión) están en `src/worlds/comun.js`.
