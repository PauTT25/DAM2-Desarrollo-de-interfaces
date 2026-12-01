# ManoStudio: Hilos de estrellas

ManoStudio es una aplicación web interactiva para explorar constelaciones usando la cámara y los movimientos de la mano. El usuario elige un mapa del cielo y une sus estrellas con un gesto de pinza: acercando el pulgar y el índice. Al completar las conexiones, aparece una ilustración de la figura representada.

## ¿Qué se puede hacer?

- Escoger entre Orión, Osa Mayor, Osa Menor, Casiopea, Can Mayor, Tauro, Leo y Escorpio.
- Unir las estrellas siguiendo las conexiones de cada constelación.
- Cambiar el color del hilo entre dorado y blanco.
- Ver el progreso, las indicaciones y el estado de la detección de la mano.
- Mover la pequeña ventana de cámara para que no tape el mapa.
- Reiniciar el mapa o guardar el resultado como imagen PNG.
- Elegir una cámara y ajustar la corrección de espejo.

## Cómo probarla

La cámara debe abrirse desde `localhost` o desde una página HTTPS; no basta con abrir el archivo HTML directamente. Desde PowerShell, en la carpeta principal del proyecto:

```powershell
Set-Location docs
python -m http.server 8000
```

Después, abre <http://localhost:8000> en el navegador y acepta el permiso para usar la cámara. También se puede seleccionar una webcam conectada al ordenador, incluida una cámara de móvil configurada como webcam.

La detección de manos se carga desde MediaPipe a través de Internet, por lo que hace falta conexión. La imagen de la cámara se procesa en el navegador; la aplicación no la graba ni la envía a un servidor.

## Cómo funciona, explicado de forma sencilla

1. La página muestra el mapa, los controles y la zona de cámara.
2. Al activar la cámara, la aplicación prepara el detector de manos.
3. El detector localiza la mano y el programa usa la posición del índice como cursor. Al juntar pulgar e índice se inicia el gesto de conexión.
4. El mapa comprueba si el movimiento empieza sobre una estrella y llega a otra estrella que esté conectada según el patrón elegido.
5. Cada conexión correcta actualiza el dibujo y el progreso. Al completar el patrón, se muestra la ilustración final.

## Partes principales del proyecto

Los archivos de la aplicación están dentro de `docs/`:

- `index.html`: organiza la pantalla, el lienzo, los botones, los selectores y los mensajes.
- `css/estilos.css`: define la apariencia y la adaptación de la interfaz a distintos tamaños de pantalla.
- `js/app.js`: coordina las acciones de la página: activar la cámara, cambiar de constelación, interpretar el gesto y actualizar el progreso.
- `js/constelaciones.js`: contiene los datos de las constelaciones —nombres, estrellas y conexiones— y prepara la ilustración que aparece al terminar.
- `js/gestion camara.js`: solicita acceso a la cámara, permite enumerar dispositivos y detenerla.
- `js/seguimiento mano.js`: utiliza MediaPipe para detectar la mano y comunicar su posición al resto de la aplicación.
- `js/plantilla dibujo.js`: dibuja el cielo, las estrellas y los hilos; también controla las conexiones válidas y guarda el lienzo como PNG.

## Relación con lo trabajado en la unidad

La aplicación pone en práctica la creación de componentes visuales reutilizables, uno de los temas centrales de la unidad. En lugar de concentrar toda la lógica en un único bloque, cada clase se ocupa de una parte concreta: `gestion camara` gestiona la cámara, `seguimiento mano` detecta la mano y `plantilla dibujo` dibuja el mapa y controla las conexiones.

También se aplica la **encapsulación** que se trabaja en el tema: cada componente guarda los detalles que necesita internamente y ofrece operaciones claras para que el resto de la aplicación lo utilice. Por ejemplo, el tablero expone acciones como `constelaciones()`, `reset()` y `save()`, sin que `app.js` tenga que encargarse de cómo se dibujan las estrellas o cómo se comprueba cada conexión.

La comunicación entre componentes se realiza mediante **eventos**, otro concepto de la unidad. La cámara avisa cuando está lista o se detiene, y el detector comunica las manos encontradas. Así, `app.js` puede reaccionar a esos cambios y actualizar los mensajes y el progreso sin mezclar esas tareas con el código interno de cada componente. Las constelaciones, por su parte, se describen con datos —estrellas y conexiones— que el tablero utiliza para presentar cada mapa.

Por último, la interfaz ofrece **respuesta visual al usuario**: indica si la cámara está activa, qué gesto se está realizando y cuántas conexiones se han completado. El lienzo muestra el dibujo y el avance, mientras que los controles permiten cambiar de constelación, reiniciar y guardar el resultado. Estos ejemplos relacionan la aplicación con la organización, las propiedades y métodos, los eventos y la integración de componentes explicados en la U3.
