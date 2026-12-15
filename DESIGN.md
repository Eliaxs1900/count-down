# Pleno · núcleo de diseño

Este documento describe el diseño de Pleno de forma independiente de la plataforma, para que la web, iOS y Android se comporten igual. La fuente de verdad de los valores es `design/tokens.json`; la de la lógica, `src/core/`.

## Principios

1. **El número es la interfaz.** En marcha, la pantalla es el color y la cifra. Todo lo demás (controles, etiquetas) se aparta.
2. **Se lee de lejos.** El tamaño se ajusta al espacio disponible, no a un tamaño fijo de letra.
3. **Dos modos, la misma regla.** Fondo de color con cifras negras, o fondo negro con cifras de color. Ningún color de la paleta puede fallar en ninguno de los dos.
4. **Pedir permiso en el momento.** La alarma y los avisos del sistema se piden la primera vez que hacen falta, con una explicación, nunca al abrir la app.
5. **Nada se pierde.** Cerrar, borrar o salir siempre se puede deshacer durante unos segundos, y una cuenta en marcha sobrevive a una recarga.

## Tokens

`design/tokens.json` sigue el formato del W3C Design Tokens Community Group (DTCG 2025.10). `npm run tokens` genera:

| Salida | Uso |
|---|---|
| `src/styles/tokens.css`, `design/build/tokens.css` | Propiedades CSS; los colores de la interfaz con `light-dark()` |
| `src/core/tokens.gen.ts` | Paleta, reglas y tiempos para el código |
| `design/build/ios/PlenoTokens.swift` | SwiftUI: `Color`, tamaños y tiempos |
| `design/build/android/PlenoTokens.kt` | Jetpack Compose: `Color`, `dp`, `sp` y tiempos |

Grupos: `color.light` / `color.dark` (interfaz), `color.timer` (tinta de las cifras y negro), `palette` (18 colores con nombre en español e inglés), `rules` (las reglas de abajo), `font`, `radius`, `space`, `size` y `motion`.

## La regla del color

Un color del temporizador es válido si su **contraste con el negro es de al menos 4,5:1** (WCAG 2.2, nivel AA para texto). Como el contraste es simétrico, la misma cifra sirve para los dos modos: cifras negras sobre el color y cifras del color sobre negro.

- La paleta de serie se comprueba al generar los tokens: si un color no cumple, la generación falla.
- Los colores propios se eligen en un **espectro OKLCH** que solo contiene colores válidos (abajo).
- Lo que se lee de `localStorage` se vuelve a comprobar; un color que no cumple se descarta.

## El espectro de colores propios

El editor tiene tres deslizadores, todos de 0 a 1 salvo el tono:

- **Tono** `h` ∈ [0, 360).
- **Luz** `light` ∈ [0, 1] → `L = Lmin + light · (Lmax − Lmin)`, con `Lmax = 0,97` y `Lmin` la luminosidad OKLCH más baja (≥ 0,60) a la que el gris ya cumple la regla.
- **Intensidad** `intensity` ∈ [0, 1] → `C = intensity · Cmax(L, h)`, donde `Cmax` es el croma más alto (≤ 0,37) que, para esa luz y ese tono, cabe en sRGB y cumple la regla. Se halla con búsqueda binaria.

Así **cualquier posición de los deslizadores da un color válido**. La comprobación se hace sobre el color ya redondeado a hexadecimal, que es lo que se guarda. Como el contraste no siempre crece o decrece con el croma, si un valor intermedio fallara, el croma se acerca al gris hasta que vuelve a cumplir. Las pruebas recorren más de 20 000 combinaciones.

`toSpectrum` hace el camino contrario para editar un color guardado.

## Ajuste de las cifras

Las cifras usan cifras tabulares (todas del mismo ancho) para que no bailen.

1. Se mide la fuente real una vez: ancho de una cifra, ancho de los dos puntos y alto de la tinta, en `em`.
2. Para el texto actual se calcula su caja en `em` (con un 6 % de respiro):
   - en una línea: `ancho = (cifras · cifra + separadores · dos puntos) · 1,06`, `alto = línea · 1,06`;
   - apilado: `ancho = cifras del grupo más largo · cifra · 1,06`, `alto = (grupos · línea + huecos) · 1,06`.
3. El tamaño de letra es `escala · min(ancho disponible / ancho, alto disponible / alto)`. Con escala 1, el texto llena el lado que limita.
4. Se apila (minutos encima de segundos) solo si la zona es claramente vertical (alto ≥ 1,15 · ancho) y apilando la cifra crece más de un 25 %.

En la web, el paso 3 lo resuelve el CSS con unidades de contenedor (`cqi`, `cqb`); en iOS y Android, con el tamaño del contenedor en el diseño.

La escala va de 0,25 a 1 (por defecto 0,6) y se cambia en pasos de 0,1 o de forma continua con el deslizador o el pellizco.

## Máquina de estados del temporizador

El estado es un objeto serializable; el tiempo restante se deriva de la hora de fin, así que no hay deriva aunque el sistema suspenda la app.

| Estado | Datos | Paso |
|---|---|---|
| `idle` | `total`, `remaining = total` | `start` → `running` |
| `running` | `endsAt` | `pause` → `paused`; al llegar la hora, `settle` → `done` |
| `paused` | `remaining` | `start` → `running` con `endsAt = ahora + remaining` |
| `done` | `doneAt` | `start` reinicia con `total`; `addTime(ms)` abre una prórroga de `ms` |

- `addTime` suma a `total` y a la hora de fin (en marcha) o al restante (en pausa).
- **Recta final**: cuando quedan menos de `clamp(10 % del total, 5 s, 60 s)`, los modos se invierten.
- **Alarma**: suena hasta 15 s o hasta que se toca la pantalla.

## Movimiento

| Token | Duración | Uso |
|---|---|---|
| `motion.fast` | 140 ms | Pulsaciones, cambios de estado pequeños |
| `motion.base` | 240 ms | Ventanas emergentes, avisos |
| `motion.slow` | 420 ms | Hojas, cambios de color |
| `motion.expand` | 520 ms | Del panel a pantalla completa |

Curvas: `easeOut` (0,16, 1, 0,3, 1) para entradas, `easeInOut` (0,65, 0, 0,35, 1) para cambios simétricos y `easeStandard` (0,2, 0, 0, 1) para el color. Con «reducir movimiento» activado, se quitan las animaciones y las transiciones: los cambios son inmediatos.

El panel de la pantalla principal y la pantalla del temporizador son **el mismo objeto**: al empezar, el panel crece hasta llenar la pantalla (View Transitions en la web, transición compartida en iOS y Android).

## Accesibilidad

- Zonas táctiles de 44 × 44 px como mínimo.
- Los colores llevan siempre su nombre (nunca solo el color).
- Los botones de icono tienen nombre accesible y la tecla de cada atajo está documentada en Ajustes.
- La cuenta atrás se anuncia a los lectores de pantalla solo en momentos clave (al empezar, en la recta final, al terminar), no cada segundo.
- Foco visible en todos los controles y orden de lectura igual al visual.

---

© 2026 Elías Martín. Todos los derechos reservados (ver [LICENSE](LICENSE)).
