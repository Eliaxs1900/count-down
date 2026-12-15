/*!
 * Pleno · contracts/visual.ts
 * © 2026 Elías Martín. Todos los derechos reservados. Código visible solo para consulta (ver LICENSE).
 *
 * El contrato de las visuales («tipos de cuenta atrás»).
 *
 * Una visual es una pieza cerrada: vive en su carpeta, solo conoce este
 * contrato y el SDK visual (visuals/sdk), y no importa nada del núcleo ni de
 * la app. Recibe una caja donde pintar, los dos
 * colores de la pantalla y cuánto tiempo ha pasado; no toca el DOM, no pone
 * temporizadores propios ni guarda nada. Así cada una se puede añadir, quitar
 * o vender por separado sin tocar el resto.
 *
 * Límites para que su coste esté acotado:
 * - step() y draw() hacen un trabajo fijo por fotograma (sin listas que crezcan
 *   sin tope);
 * - con movimiento reducido no se anima nada: el anfitrión llama a settle()
 *   y pinta una vez por segundo;
 * - step() dice si hay movimiento rápido; si no, el anfitrión pinta a 4 fps;
 *   con movimiento, frameRate() dice a qué ritmo (si no, al de la pantalla);
 * - la física no depende de los fps: el anfitrión parte cada fotograma en
 *   pasos que no pasan de maxStep, y lo que pasa en un instante se calcula en
 *   ese instante (ver visuals/sdk/motion.ts);
 * - se pinta con la GPU siempre que se pueda (WebGL2, Baseline): el lienzo 2D
 *   queda solo como respaldo.
 */
//# sourceMappingURL=visual.js.map
