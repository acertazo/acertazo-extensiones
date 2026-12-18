# Extensiones de Acertazo para el aula

<a href="https://opensourcealternatives.to/" target="_blank" rel="noopener"><img src="https://opensourcealternatives.to/badge-osa.svg" alt="As seen on Open Source Alternatives"></a>

Tres extensiones gratuitas para Chrome, Edge y Firefox, pensadas para docentes. Funcionan sin conexión, no piden permisos y no recopilan datos.

Son versiones para el navegador de herramientas de [acertazo.com](https://acertazo.com/juegos-educativos/), un sitio de juegos educativos y herramientas para el aula, gratis y sin registro.

| Extensión | Qué hace | Versión web |
|---|---|---|
| **Temporizador para el aula** | Cuenta regresiva grande con un anillo de colores, tiempos rápidos, +1 minuto, campana al terminar y pantalla completa. | [Temporizador para el aula online](https://acertazo.com/herramientas/temporizador-para-el-aula/) |
| **Sorteo de nombres y equipos** | Elige un nombre al azar, saca sin repetir o arma equipos. Guarda varias listas, por ejemplo una por curso. | [Sorteo de nombres online](https://acertazo.com/sorteos/sorteo-de-nombres/) |
| **Medidor de ruido para el aula** | Usa el micrófono para mostrar cuánto ruido hay en la clase, con carita, barra de colores, límite y alarma. El audio no se graba ni se envía. | [Medidor de ruido online](https://acertazo.com/herramientas/medidor-de-ruido/) |

![Temporizador para el aula](capturas/captura-temporizador-1280x800.png)

## Instalar desde el código

1. Descargá este repositorio (botón **Code → Download ZIP**) y descomprimilo.
2. En Chrome o Edge abrí `chrome://extensions` (o `edge://extensions`) y activá el **Modo de desarrollador**.
3. Tocá **Cargar descomprimida** y elegí la carpeta `temporizador`, `sorteo` o `ruido`.

En Firefox: `about:debugging` → **Este Firefox** → **Cargar complemento temporal** → elegí el `manifest.json` de la carpeta.

## Cómo están hechas

- Manifest V3, sin permisos. El ícono abre `app.html` en una pestaña nueva.
- HTML, CSS y JavaScript sin dependencias ni compilación.
- Los datos (último tiempo, listas de nombres, ajustes) se guardan solo en el navegador, con `localStorage`.
- El sonido se genera con Web Audio; no hay archivos de audio.
- El medidor de ruido analiza el volumen en el momento con un `AnalyserNode`. No graba ni transmite el audio.

## Más herramientas para el aula

En [acertazo.com](https://acertazo.com/para-docentes/) hay más herramientas gratis para docentes: [horario visual](https://acertazo.com/herramientas/horario-visual/), [semáforo de ruido](https://acertazo.com/herramientas/medidor-de-ruido/semaforo-de-ruido/), [ruleta de nombres](https://acertazo.com/crear/ruleta-de-nombres/), [sopas de letras para imprimir](https://acertazo.com/sopa-de-letras/para-imprimir/) y [juegos de matemáticas](https://acertazo.com/juegos-de-matematicas/).

## Privacidad

Política de privacidad: [acertazo.com/politica-de-privacidad/#extensiones](https://acertazo.com/politica-de-privacidad/#extensiones)

## Licencia

MIT. Podés usar, copiar y modificar el código libremente.
