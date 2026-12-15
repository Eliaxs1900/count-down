# Pleno · temporizador a todo color

Un temporizador que llena la pantalla de color, para verlo desde el otro lado de la sala: en clase, en una charla, en la cocina o en el gimnasio.

> **Código visible, todos los derechos reservados.** Puedes leer este repositorio, pero no copiarlo, modificarlo, redistribuirlo ni desplegarlo. Las condiciones están en [LICENSE](LICENSE).

## Qué hace

- **Números enormes.** Llegan a ocupar toda la pantalla, se ajustan a cualquier tamaño y orientación, y en un móvil en vertical apilan los minutos encima de los segundos para crecer aún más. El tamaño se cambia con un deslizador, con <kbd>+</kbd> y <kbd>−</kbd> o pellizcando.
- **Fondo de color o fondo negro.** En modo negro, los números van en el color elegido sobre negro, para salas oscuras y pantallas OLED. Se cambia en cualquier momento, también con la cuenta en marcha (<kbd>I</kbd>).
- **Colores propios.** 18 colores de serie y un editor para crear los tuyos. El editor solo deja elegir dentro de un espectro que se lee bien en los dos modos: todo color tiene un contraste de al menos 4,5:1 con el negro (WCAG AA).
- **Alarma al terminar**, con 8 sonidos, vibración y aviso del sistema si la pestaña está en segundo plano. La app pide permiso la primera vez que se va a usar, nunca antes.
- **Recta final.** En los últimos segundos los colores se invierten para avisar sin ruido.
- **Temporizadores guardados y recientes**, con nombre, duración y color.
- **Entrada rápida del tiempo**: se escriben las cifras como en un microondas («130» son 1:30) o se giran las ruedas.
- **Bloqueo de controles**, pantalla completa, pantalla siempre encendida y botón «+1 min».
- **Funciona sin conexión** y se puede instalar como app (PWA). Español e inglés.

## Privacidad

No hay servidor de aplicación ni cuentas. Los ajustes, colores propios y temporizadores se guardan en `localStorage` de tu navegador. Una cookie de identidad (`pleno_id`, un identificador aleatorio, un año) identifica el dispositivo y se puede borrar desde *Ajustes → Privacidad*. Nada sale del navegador.

## Cómo está hecho

- **TypeScript** compilado solo con `tsc` a módulos ES. Sin empaquetador ni framework: el HTML carga `app/main.js`, que se ejecuta al importarse. Lo publicado son ficheros estáticos.
- **HTML y un CSS** con capas (`@layer`), anidamiento, `oklch()`, `light-dark()`, `color-mix()`, consultas y unidades de contenedor, `:has()`, `@property`, `@starting-style` y posicionamiento con ancla.
- **APIs actuales de la plataforma** (Baseline), con alternativa donde aún no llegan a todos: View Transitions, `<dialog>` con `closedby`, Invoker Commands, Popover, Custom Elements, Web Audio, Screen Wake Lock, Fullscreen, Notifications, Vibration, Cookie Store, `Intl.DurationFormat`, `scrollend` y Service Worker.
- **Núcleo sin DOM** (`src/core/`): color, temporizador, formato y ajuste de las cifras. Son funciones puras con pruebas (`node --test`), listas para portarse a iOS y Android.
- **Tokens de diseño** en formato DTCG (`design/tokens.json`), de los que salen el CSS, el TypeScript, Swift (SwiftUI) y Kotlin (Compose). El diseño está explicado en [DESIGN.md](DESIGN.md).

```
design/          tokens.json (fuente) y build/ (CSS, Swift, Kotlin generados)
scripts/         tokens, iconos, compilación, desarrollo y despliegue (Node, sin dependencias)
src/core/        lógica pura: color, timer, format, fit
src/app/         interfaz: vistas, componentes, audio, almacenamiento, plataforma
src/styles/      tokens.css (generado) y app.css
src/sw.ts        service worker
tests/           pruebas del núcleo
```

## Órdenes

Hace falta Node 24 o posterior (ejecuta los scripts `.ts` directamente).

```bash
npm install          # solo instala TypeScript
npm run dev          # compila, vigila y sirve en http://localhost:5173
npm run check        # tipos y pruebas
npm run build        # genera dist/ (estático)
npm run tokens       # regenera los tokens tras editar design/tokens.json
npm run icons        # regenera los iconos
```

---

© 2026 Elías Martín ([Eliaxs1900](https://github.com/Eliaxs1900)). Todos los derechos reservados.
