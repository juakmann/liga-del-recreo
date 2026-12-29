# Liga del Recreo

Jugar: https://juakmann.github.io/liga-del-recreo/

Fútbol arcade 2.5D en patios de colegio. Sin dependencias: HTML, CSS y JavaScript con WebGL 2.

Para probarlo en local: `python3 -m http.server` y abre `http://localhost:8000`.

## El juego
- `js/datos.js`: colegios, jugadores (velocidad, tiro, técnica, defensa), patios (bote, frenada, luz) y niveles de IA.
- `js/partido.js`: física, reglas e IA. No usa el navegador, se puede simular con node.
- `js/graficos.js` y `js/escena.js`: motor 2.5D, cámara, partículas, porterías y repetición.
- `js/torneos.js`: liga y copa. `js/principal.js`: pantallas y flujo. `js/mandos.js`, `js/sonido.js`.

## herramientas/ (sprites)
Los niños y los decorados están esculpidos con código y prerrenderizados.
```
g++ -std=c++17 -Ofast -march=native -pthread kid.cpp -o kid
./kid preview run 4 1 hoja.ppm && python3 ver.py hoja.png hoja.ppm   # animación, dirección (0-8), peinado (0-6)
./kid atlas kids && python3 reempaqueta.py kids ../arte        # todo el atlas, unos 9 minutos
g++ -std=c++17 -Ofast -march=native -pthread props.cpp -o props
mkdir -p raw && ./props raw && python3 decorados.py raw ../arte
```
Para retocar un movimiento, cambia sus poses en `anims()` de `kid.cpp` y mira la hoja con `preview`.

## Pruebas
- `node herramientas/pruebas/persona.js <nivel 0-4> <partidos>`: un jugador con reflejos humanos; mide victorias, tiempo libre al recibir y velocidad de pase. Úsalo al tocar `NIVELES`.
- `node herramientas/pruebas/jugadas.js <nivel 0-4> <partidos>`: saques de banda, porteros y pases al hueco.
- `node herramientas/pruebas/fuzz.js nada|azar|machaca|esquina`: mandos absurdos en los 8 patios y 5 niveles; avisa de atascos, balones sueltos y NaN.

## Versiones
La web se publica sola desde la rama `main` con GitHub Pages. Para sacar una versión:
1. Cambia `VERSION` en `js/datos.js` y apunta lo nuevo en `CAMBIOS.md`.
2. Pasa las pruebas y haz commit en `main` con el número delante: `1.1: qué cambia`.
3. `git push origin main`. La web tarda unos minutos en actualizarse.

Cada versión es un commit con su número. Para volver atrás: `git revert <commit>` y sube.
