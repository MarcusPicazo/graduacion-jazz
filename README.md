# ¡Felicidades, Jazz! 🎓

Experiencia web breve y emotiva para felicitar a **Jazmín (Jazz, mi Rapi Jazz)** por su
graduación, el **10 de diciembre de 2026**. La protagoniza únicamente **Mapache Mapachoso**,
vestido con toga y birrete azules.

Está pensada primero para iPhone (en vertical) y también se ve bien en escritorio.

## La experiencia

| # | Escena | Qué pasa |
|---|--------|----------|
| 0 | **Portada** | Fondo azul noche con destellos dorados, «Para Jazz 🎓» y el botón **Abrir**. Ese toque también activa el audio (iOS no deja sonar nada sin una interacción). |
| 1 | **Gran entrada** | Se abre el telón azul, se encienden los reflectores y entra Mapache Mapachoso con toga y birrete. Hace una reverencia, suben los aplausos, cae confeti dorado, azul y blanco y dice: «¡Señorita Jazz! Hoy es un día muy, muy importante…». |
| 2 | **Las flores** | El ramo aparece en sus patitas y crece mientras se lo entrega. Lleva rosas, jazmines blancos (por su nombre), tulipanes, follaje, papel kraft y moño azul. Caen pétalos flotando: «Estas flores son para ti, por todo tu esfuerzo». |
| 3 | **El reconocimiento** | Un pergamino marfil con orla dorada se desenrolla y el texto aparece línea por línea. Al final la medalla se mece y se estampa el sello de lacre azul. |
| 4 | **Celebración** | El mapache lanza el birrete al aire (sube en arco, gira y vuelve a caer en su cabeza), suena la ovación más fuerte con cañones de confeti y se escribe con letras doradas «¡Felicidades, Jazz! Te quiero mucho. — Marcus 💙». Abajo queda un botón discreto, **Volver a ver**. |

### Aplausos (sin archivos de audio)

Los aplausos se generan en tiempo real con la **Web Audio API** (`js/script.js`, módulo `Applause`):

- Cada palmada es una ráfaga corta de ruido blanco con **filtro paso banda entre ~1 y 3 kHz**, con
  ataque de ~2.5 ms y una caída exponencial de 35 a 85 ms.
- Hay hasta 46 «personas», cada una con su propio ritmo, timbre, volumen y **paneo estéreo aleatorio**.
- Un **GainNode maestro** hace los fade in/out y el silencio. Un compresor evita la saturación.
- De fondo siempre suena un aplauso suave, que **sube a ovación** en la entrada, las flores, el
  reconocimiento y el final. En el final se suman un par de silbidos discretos.
- El botón flotante 🔊/🔇 está siempre visible y recuerda la preferencia (`localStorage`).

## Estructura

```
index.html        → escenas, SVG del mapache y SVG del ramo
css/styles.css    → estilos, animaciones del personaje y de las escenas
js/script.js      → aplausos (Web Audio), partículas (canvas), posicionamiento y flujo de escenas
netlify.toml      → configuración de Netlify (publish = ".")
```

Todo es HTML, CSS y JavaScript puros: no usa frameworks, dependencias ni compilación. Lo único
externo son las fuentes de Google Fonts (Cormorant Garamond, Jost y Dancing Script).

## Verla localmente

```bash
npx serve .
```

Después abre la URL que te indique (normalmente `http://localhost:3000`). También funciona si
abres `index.html` directamente en el navegador.

Para revisar una escena sin pasar por las anteriores, añade `?escena=N` (del 1 al 4) a la URL; por
ejemplo, `http://localhost:3000/?escena=3`. Al saltar así no suena audio, porque falta el toque
en «Abrir».

## Desplegar en Netlify

1. Sube este repositorio a GitHub (ya está en la rama `main`).
2. En Netlify, elige **Add new site → Import an existing project** y selecciona el repositorio.
3. No pongas comando de build. El directorio de publicación es `.` (ya viene en `netlify.toml`).
4. Despliega. También puedes arrastrar la carpeta completa a <https://app.netlify.com/drop>.

## Notas para Marcus

### Decisiones que tomé

- **El mapache es el original, copiado literalmente.** Los grupos `#tail` (con su `clipPath`), el
  cuerpo, la panza, `#feet`, `#head` (orejas, antifaz, hocico, `#eyes-group`, nariz,
  `#mouth-smile` y `#mouth-open`) y `#arms` son copia literal de `RaccoonCharacter.jsx`, con el
  mismo viewBox `-40 -30 350 250`. Quité `#custom-armor` por completo. Lo comprobé con Playwright:
  rendericé el original sin armadura y el mío sin ropa, y la diferencia fue de **0 píxeles**.
- **La ropa solo se agrega en capas:**
  - `#toga`: está entre la panza y las patitas, así que los pies quedan por delante de la toga.
    Tiene cuello en V y una estola dorada con ribete.
  - Una manga ancha dentro de cada brazo, para que se mueva con él. El antebrazo y la patita
    quedan a la vista.
  - `#birrete`: está dentro de `#head`, así que se inclina con la reverencia. Va entre las orejas
    sin taparlas y tiene una borla dorada que se mece.
  - Para poder animar cada brazo, envolví el brazo izquierdo en un `<g id="arm-left">` sin cambiar
    sus coordenadas.
- **Animaciones:** todas usan `transform` sobre grupos: respiración (escala uniforme muy sutil),
  parpadeo (el mismo del original), cola, borla, caminata de entrada, reverencia (la cabeza se
  inclina hacia el frente), brazos al entregar las flores y brazos arriba al lanzar el birrete. No
  se modifica ningún `path`.
- **El nombre en el diploma** quedó en dos líneas: «JAZMÍN» grande en dorado y debajo, en letra
  manuscrita, «Jazz Jazz Jazz, mi Rapi Jazz». Me pareció más elegante que una sola línea con raya.
- **No inventé escuela ni carrera.** El diploma no las menciona.
- **Firma:** «Mapache Mapachoso & Marcus», con una medalla dorada de listón azul a la izquierda y un
  sello de lacre azul con «MM» a la derecha, igual que el sello de la invitación de la orquesta.
- **El birrete regresa a su cabeza** después de lanzarlo, para que el mapache termine completo y
  la experiencia se pueda «volver a ver» sin saltos.
- **iPhone en modo silencio:** el audio se crea dentro del toque en «Abrir». Además pido
  `navigator.audioSession.type = 'playback'` (Safari 16.4+), que permite que suene aunque el
  interruptor de silencio esté activado. En versiones anteriores de iOS, el modo silencio sí la
  callaría.
- **Movimiento reducido:** si el teléfono tiene activado «Reducir movimiento», las animaciones se
  vuelven casi instantáneas, el confeti se reduce mucho y los tiempos entre escenas se acortan.
- **Avance:** cada escena muestra un botón «Continuar» cuando termina su animación, para que Jazz
  lea a su ritmo. No avanza sola.

### Qué revisar antes de mandársela

1. **Ábrela en tu iPhone** con el volumen alto: el sonido solo arranca después de tocar «Abrir».
   Escucha el volumen de los aplausos; si los quieres más fuertes o más suaves, cambia `BASE`
   (fondo) o el pico de `ovation(...)` en `js/script.js`.
2. **Lee el diploma.** Si quieres otro orden de los apodos o añadir algo, está en `index.html`,
   en la escena 3.
3. **Vista previa al compartir:** hay etiquetas Open Graph con el título «¡Felicidades, Jazz! 🎓»,
   pero no hay imagen de vista previa (`og:image`), porque necesita una URL absoluta. Cuando
   tengas la URL de Netlify, puedes añadir una captura con
   `<meta property="og:image" content="https://TU-SITIO.netlify.app/preview.png">`.
4. **Fuentes:** vienen de Google Fonts. Con mala señal, la primera carga puede mostrar
   brevemente una fuente de respaldo.
5. Si se la mandas por WhatsApp o iMessage, pruébala antes en el navegador interno de esa app:
   algunos navegadores internos silencian el audio hasta que se abre en Safari.
