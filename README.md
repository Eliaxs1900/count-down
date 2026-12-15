# Pleno · temporizador a todo color

Un temporizador que llena la pantalla de color, para verlo desde el otro lado de la sala: en clase, en una charla, en la cocina o en el gimnasio.

> **Código visible, todos los derechos reservados.** Puedes leer este repositorio, pero no copiarlo, modificarlo, redistribuirlo ni desplegarlo. Las condiciones están en [LICENSE](LICENSE).

## Qué hay aquí

La web de Pleno tal como se publica: ficheros estáticos (HTML, CSS y módulos ES de JavaScript), sin servidor de aplicación.

- **Minificada.** El JavaScript y el CSS van comprimidos para que carguen rápido.
- **Con mapas de código.** Cada `.js` y `.css` tiene su `.map`, que lleva dentro el código original en TypeScript y CSS. Las herramientas de desarrollo del navegador lo muestran legible, con sus nombres y comentarios. Para leerlo aquí, abre cualquier `.map`: el texto está en `sourcesContent`.

El desarrollo (pruebas, scripts, diseño y las futuras apps nativas) vive en un repositorio privado. Este solo recibe copias de lo que se despliega.

## Privacidad

No hay servidor de aplicación ni cuentas. Los ajustes, colores propios y temporizadores se guardan en `localStorage` de tu navegador. Una cookie de identidad (`pleno_id`, un identificador aleatorio, un año) identifica el dispositivo y se puede borrar desde *Ajustes → Privacidad*. Nada sale del navegador.

© 2026 Elías Martín.
