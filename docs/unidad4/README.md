# Rally Court — Proyecto Unidad 4

Rally Court es un minijuego de tenis local para dos personas. La pista se divide en el lado izquierdo y el derecho; cada jugador mueve su raqueta con la mano y devuelve una pelota que cruza la red. También se puede jugar sin cámara con teclado o controles táctiles.

## Preparar el partido

1. Escribe los nombres de los dos jugadores en el menú.
2. Si quieres jugar con movimiento, activa la cámara y concede permiso. La aplicación solicita 640 × 480 para reducir el trabajo del detector; se requiere Internet para descargar MediaPipe y su modelo.
3. Coloca a cada persona frente a su mitad de la imagen: la mano situada a la izquierda controla el lado izquierdo, y la de la derecha controla el lado derecho. Mover la mano hacia arriba o abajo posiciona la raqueta.
4. Pulsa **Empezar partido**. La pelota espera el saque manual y el juego indica quién saca. Con la cámara activa, el servidor puede cerrar el puño durante unos instantes para sacar; también está disponible el botón **Sacar** como alternativa. Sin cámara, usa el botón. Después de cada punto, quien lo ganó saca el siguiente.
5. Si no activas la cámara, la partida funciona igualmente con:
   - Jugador del lado izquierdo: `W` / `S`.
   - Jugador del lado derecho: flechas `↑` / `↓`.
   - En pantallas táctiles, mantén pulsadas las flechas de cada jugador.

La detección admite hasta dos manos. Si solo se detecta una, controla el lado en el que aparece dentro de la imagen. Puedes detener la cámara y continuar con los controles alternativos.

## Superficies y bote

Antes de empezar, elige tierra batida, pista dura o césped. Cada vez que la pelota toca el suelo, la superficie cambia cuánto pierde de velocidad y cuánto rebota: la tierra la frena más y produce un bote alto; el césped conserva más velocidad y produce un bote bajo; la pista dura queda entre ambas. El bote también dibuja una sombra y una trayectoria para dar sensación de altura al pasar la red.

El movimiento usa pasos de simulación estables aunque el navegador pierda algún fotograma, y el detector limita las inferencias a 20 por segundo para dejar tiempo al dibujo de la pista.

## Ritmo y efectos de rally

La velocidad normal de la pelota se ha reducido ligeramente para que haya más tiempo para reaccionar. La superficie seleccionada se muestra también como una vista previa de la pista en el menú.

Cada cuatro devoluciones seguidas se activa un efecto aleatorio durante tres toques más: cambio de ritmo o parpadeo con intervalos breves de invisibilidad. Con el cambio de ritmo, la pelota acelera al siguiente golpe afectado y reduce su velocidad al cruzar media pista, dando al rival más tiempo para reaccionar; el patrón se repite en los golpes afectados restantes. El parpadeo se detiene al terminar el efecto. Si el marcador está exactamente 9–9, aparece un aviso destacado y, tras cuatro devoluciones seguidas, se activa el efecto de fuego; la pelota gana un 12 % de velocidad. En otros marcadores no aparece el efecto de fuego. El indicador sobre la pista muestra el efecto y los toques que quedan. Perder el punto reinicia la cuenta.

## Puntuación

Gana quien alcance al menos 10 puntos y tenga dos puntos de ventaja. Con 10–9 se continúa; 11–9 termina el partido. Si se llega a 10–10, hace falta llegar a 12–10. La partida no tiene límite de puntos mientras nadie gane por dos.

## Ejecutar en local

La cámara requiere `localhost` o HTTPS; abrir el archivo HTML directamente no es suficiente.

1. Abre `docs/unidad4/index.html` con Live Server en Visual Studio Code, o inicia un servidor desde la raíz del repositorio:

   ```powershell
   python -m http.server 8000
   ```

2. Abre `http://localhost:8000/docs/unidad4/` en Chrome o Edge actualizado.
3. Usa **Activar cámara** y selecciona el dispositivo si es necesario. Puedes jugar sin conceder permiso si prefieres teclado o tacto.

## Probar con iPhone e Iriun Webcam

1. Instala Iriun Webcam en el iPhone y el programa/controlador de escritorio desde [iriun.com](https://iriun.com/).
2. Abre Iriun en ambos dispositivos y conéctalos siguiendo las instrucciones de Iriun; normalmente deben usar la misma red Wi-Fi.
3. Comprueba en Windows que **Iriun Webcam** aparece como dispositivo de vídeo.
4. Abre Rally Court desde `localhost` o HTTPS. Elige **Iriun Webcam**, activa la cámara y comprueba que las dos personas aparecen en mitades distintas de la vista.
5. Si la cámara no aparece, reinicia el navegador y revisa los permisos de cámara del sistema y del navegador.

Para publicar los dos proyectos en GitHub Pages, usa la carpeta `docs/` como origen. Rally Court estará disponible en la ruta `/unidad4/`; la cámara funcionará desde la URL HTTPS.

## Diseño de interfaz y privacidad

- Los nombres se introducen antes de jugar; marcador, lados y controles permanecen identificados durante la partida.
- Los mensajes de cámara, detección, puntos y resultado proporcionan feedback; los errores de permiso se explican sin impedir jugar con teclado.
- El marcador y los estados se comunican también con tecnologías de asistencia. Los controles tienen etiquetas, foco visible y alternativas no gestuales.
- La cámara se procesa en el navegador; las imágenes no se graban ni se envían a un servidor.
- La interfaz utiliza una paleta deportiva, jerarquía clara, diseño adaptable y animación respetuosa con `prefers-reduced-motion`.

## Pruebas manuales

Consulta [TESTS.md](./TESTS.md) para probar la preparación, los gestos, los controles, los efectos y las reglas de puntuación.
