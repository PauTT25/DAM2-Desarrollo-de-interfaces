# ManoStudio — Proyecto Unidad 3

**ManoStudio** es una aplicación web interactiva para descubrir constelaciones conectando estrellas con la mano. El usuario elige un patrón, junta pulgar e índice sobre una estrella y mantiene la pinza mientras desplaza el cursor hasta una estrella vecina. Al completar todas las conexiones se revela una ilustración de la figura.

## Tecnologías

- HTML5 y CSS3 para la interfaz.
- JavaScript modular (ES Modules).
- MediaPipe Tasks Vision / Hand Landmarker para detectar los puntos de la mano.
- Canvas API para dibujar el cielo, las estrellas, los hilos y exportar el mapa.
- `getUserMedia()` para acceder a la cámara.

## Requisitos

- Google Chrome o Microsoft Edge actualizado.
- Conexión a Internet para cargar MediaPipe y su modelo.
- Webcam física o Iriun Webcam instalada en el ordenador.
- Permiso de cámara concedido al navegador.

## Ejecutar en local

No abras `index.html` directamente con doble clic, porque el navegador puede bloquear los módulos y el acceso a la cámara.

1. Abre la carpeta del proyecto en Visual Studio Code.
2. Instala la extensión **Live Server**.
3. Pulsa con el botón derecho sobre `index.html` y selecciona **Open with Live Server**.
4. Abre la aplicación en Chrome o Edge desde la dirección local que indique Live Server.
5. Pulsa **Activar cámara** y concede el permiso.

También puedes usar cualquier servidor local que sirva archivos por HTTP en `localhost`.

## Usar el iPhone con Iriun Webcam

1. Instala Iriun Webcam en el iPhone desde App Store.
2. Descarga e instala el programa de escritorio desde https://iriun.com/.
3. Abre Iriun en el ordenador y en el iPhone. Conecta ambos a la misma red Wi-Fi; si tu versión y dispositivo lo permiten, también puedes probar USB.
4. En Windows, comprueba que Iriun Webcam aparece como cámara disponible.
5. Abre ManoStudio en Chrome/Edge y selecciona **Iriun Webcam** en el desplegable de dispositivos.
6. Si no aparece, reinicia el navegador después de instalar el controlador y vuelve a comprobar los permisos de cámara.

## Publicar en GitHub Pages

1. Crea un repositorio público llamado `ManoStudio`.
2. Sube todos los archivos manteniendo la estructura de carpetas.
3. En GitHub entra en **Settings → Pages**.
4. En **Build and deployment**, selecciona **Deploy from a branch**.
5. Selecciona la rama `main` y la carpeta `/ (root)`, y guarda.
6. Espera a que GitHub Pages publique la web y abre la URL HTTPS desde el ordenador.

## Componentes desarrollados

| Componente | Responsabilidad | API principal |
|---|---|---|
| `CameraComponent` | Gestiona permisos, selección, inicio y parada de cámara | `start()`, `stop()`, `listDevices()`, `active` |
| `HandTracker` | Inicializa MediaPipe y detecta puntos de la mano | `initialize()`, `start()`, `stop()`, `close()` |
| `constellations.js` | Define estrellas, conexiones y figuras reveladas de las ocho constelaciones | `constellations`, `createConstellationIllustration()` |
| `DrawingBoard` | Dibuja el campo estelar, registra conexiones y exporta el mapa | `setConstellation()`, `setLineColor()`, `updateCursor()`, `reset()`, `save()` |

El catálogo incluye Orión, Osa Mayor, Osa Menor, Casiopea, Can Mayor, Tauro, Leo y Escorpio. Cada estrella muestra su nombre al pasar el cursor; al iniciar un hilo, las estrellas conectadas se señalan con un anillo discontinuo para orientar el siguiente trazo.
El patrón de Leo incluye Eta Leonis entre Regulus y Algieba para completar la hoz: sus nueve estrellas se unen con ocho conexiones, suficientes para recorrer la figura completa. La ventana de cámara se puede arrastrar desde el control de puntos y queda limitada al lienzo.

## Interacción

- La cámara y el cursor no están invertidos: ambos siguen la misma dirección.
- La corrección de espejo horizontal está activada inicialmente y transforma tanto la vista de cámara como el cursor; se puede desactivar para cámaras que ya entregan una imagen sin espejo.
- Mantén pulgar e índice juntos desde una estrella hasta una estrella vecina resaltada.
- Suelta la pinza para iniciar otro hilo cuando quieras cambiar de rama o alcanzar un grupo separado; las conexiones que ya hiciste se conservan.
- Las conexiones ya completadas quedan dibujadas con el color de hilo seleccionado: dorado o blanco.
- Se puede reiniciar el mapa o descargar como PNG el cielo y las conexiones realizadas.
- Al completar el patrón, aparece una ilustración de la figura inspirada en esa constelación.

## Privacidad y limitaciones

La imagen de la cámara se procesa en el navegador. No se graba ni se envía a un servidor. La aplicación necesita Internet para descargar MediaPipe, sus recursos WASM y el modelo. La precisión depende de la iluminación, distancia y calidad de cámara, y la detección se limita a una mano. La cámara requiere `localhost` o HTTPS.

Las posiciones son esquemáticas, para facilitar la actividad y hacer los puntos alcanzables con el cursor. Las ilustraciones de revelación son representaciones originales de las figuras.

## Pruebas manuales

Consulta [TESTS.md](./TESTS.md) para el recorrido de verificación.

## Proyecto de Unidad 4

El minijuego de tenis para dos jugadores, controlado por cámara o teclado, está en [unidad4/](./unidad4/). Su guía de ejecución y pruebas está en [unidad4/README.md](./unidad4/README.md).

## Autoría

Proyecto académico para el módulo **Desarrollo de Interfaces**, Unidad 3: **Creación de componentes visuales**.
