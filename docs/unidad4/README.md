# Rally Court: tenis para dos

Rally Court es un minijuego de tenis para dos personas que comparten una pantalla y una pista. El objetivo es devolver la pelota con la raqueta antes de que se escape. Se puede jugar moviendo las manos delante de una cámara, con el teclado o con los botones de la pantalla táctil.

## Cómo se juega

1. Escribe el nombre de cada jugador y elige una superficie: tierra batida, pista dura o césped.
2. Si quieres jugar con movimiento, activa la cámara y acepta el permiso del navegador. La cámara es opcional.
3. Pulsa **Empezar partido**. Cada jugador controla la raqueta de su lado y debe interceptar la pelota cuando llegue.
4. El primer jugador que llegue a 10 puntos gana, siempre que tenga al menos dos puntos de ventaja. Con 9 puntos para cada uno, el partido continúa hasta que alguien consiga esa diferencia.

Los controles disponibles son:

- **Cámara:** colocaos en las dos mitades de la imagen; las raquetas siguen la posición de las manos. El jugador que saca puede cerrar el puño o pulsar el botón **Sacar**.
- **Teclado:** el jugador de la izquierda usa **W** y **S**; el de la derecha, las flechas **↑** y **↓**.
- **Pantalla táctil o ratón:** mantén pulsadas las flechas que aparecen bajo la pista para mover cada raqueta.

Durante los intercambios pueden aparecer efectos especiales, como un aumento de velocidad o una pelota intermitente. Al llegar al 9-9, la pelota permanece envuelta en llamas durante el resto del partido y cada cuatro devoluciones se activa otro efecto. La superficie seleccionada también cambia cómo se comporta la pelota al botar.

## Cómo abrirlo

El navegador necesita ejecutar la página desde `localhost` o desde una dirección HTTPS para permitir el uso de la cámara. Desde PowerShell, inicia un servidor local en la carpeta `docs`:

```powershell
Set-Location docs
python -m http.server 8000
```

Abre <http://localhost:8000/unidad4/>. Para el control por movimiento hace falta conexión a Internet, ya que el detector de manos y su modelo se cargan desde MediaPipe. Si no activas la cámara, puedes jugar igualmente con el teclado o los controles táctiles.

La aplicación procesa la imagen en el navegador; no la graba ni la envía a un servidor.

## Partes principales del código

Los archivos del juego están en `docs/unidad4/`:

- `index.html`: contiene la pantalla de preparación, el marcador, la pista, las instrucciones y los controles.
- `css/estilos.css`: define los colores, la distribución de los elementos y su adaptación a pantallas pequeñas.
- `js/app.js`: conecta los controles de la página con la cámara y el juego. También actualiza los nombres, el marcador, los avisos y el resultado.
- `js/juego tenis.js`: lleva la partida: mueve la pelota y las raquetas, comprueba los rebotes, suma puntos y determina el ganador.
- `js/seguimiento mano.js`: usa MediaPipe para detectar hasta dos manos y comunicar sus posiciones al juego.

La gestión de la cámara se comparte con la aplicación de la U3 y está en `docs/js/gestion camara.js`.

## Relación con lo trabajado en la unidad

El proyecto aplica ideas de diseño de interfaces vistas en la U4. La pantalla inicial separa la preparación (nombres, superficie y cámara) de la pantalla de partido, para que las opciones necesarias aparezcan antes de empezar. Durante el juego, el marcador, los mensajes de estado y el aviso de saque muestran qué está ocurriendo y qué puede hacer cada jugador. Esto se relaciona con la importancia de una navegación comprensible y de ofrecer respuesta a las acciones del usuario.

También se ve la jerarquía visual: el marcador y la pista ocupan un lugar destacado, mientras que los controles y la información complementaria se mantienen accesibles sin competir con la partida. Los botones tienen etiquetas claras y estados desactivados cuando una acción aún no está disponible; por ejemplo, **Sacar** se habilita cuando corresponde. Los avisos de cámara y de resultado ayudan a entender tanto los cambios normales como los errores.

La accesibilidad y la variedad de interacción también están presentes. Los campos tienen etiquetas, los botones incluyen nombres comprensibles para lectores de pantalla y los mensajes importantes se anuncian al cambiar. Además, el teclado y los controles táctiles permiten jugar sin cámara, y el diseño adapta la pista y la disposición de los controles a pantallas más pequeñas. Son ejemplos prácticos de los contenidos de la unidad sobre controles, feedback, accesibilidad y adaptación de la interfaz a las personas que la utilizan.
