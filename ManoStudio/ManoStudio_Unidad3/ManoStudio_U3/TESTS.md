# Plan de pruebas — ManoStudio

| ID | Prueba | Resultado esperado |
|---|---|---|
| T01 | Abrir la aplicación en localhost | Se muestra el tema espacial y la constelación inicial sin errores |
| T02 | Activar cámara y aceptar permiso | La vista y el cursor muestran la orientación horizontal corregida |
| T03 | Desactivar «Corregir imagen espejada» | La vista y el cursor cambian juntos de orientación |
| T04 | Denegar permiso de cámara | Se informa del error sin bloquear la interfaz |
| T05 | Mostrar una mano y mover el índice | El cursor sigue la mano y el contador muestra una mano |
| T06 | Cambiar entre las ocho constelaciones | Cambian el patrón, el título y el total de conexiones; el progreso se reinicia |
| T07 | Pasar el cursor sobre una estrella | Se resalta y aparece su nombre |
| T08 | Iniciar la pinza sobre una estrella | Aparecen anillos discontinuos en las estrellas conectadas |
| T09 | Mantener la pinza hasta una estrella vecina | Se dibuja un hilo del color elegido y aumenta el progreso |
| T10 | Intentar unir dos estrellas no conectadas | No se añade una conexión y aparece una indicación para seguir el patrón |
| T11 | Cambiar el hilo a blanco | Las conexiones visibles usan blanco |
| T12 | Completar todas las conexiones | El progreso llega al total y aparece la ilustración con el nombre de la figura |
| T13 | Empezar de nuevo | Se limpian las conexiones y se oculta la ilustración |
| T14 | Guardar el mapa | Se descarga un PNG del cielo y de las conexiones realizadas |
| T15 | Detener la cámara | Se liberan las pistas de vídeo y el estado vuelve a desconectado |
| T16 | Cambiar constelación mientras se mantiene la pinza | No empieza una conexión nueva hasta soltar y volver a juntar los dedos |
| T17 | En Tauro, soltar la pinza y conectar el otro grupo estelar | El progreso del primer grupo se conserva y se puede completar el patrón |
| T18 | Seleccionar Leo y completar su patrón | Se muestran 9 estrellas y 8 conexiones; el progreso llega a 8/8 y aparece la ilustración |
| T19 | Arrastrar la vista de cámara por el lienzo | La vista se puede colocar sin salir de los límites del lienzo |

## Comprobación de integración

- Cámara → detector: el detector recibe los fotogramas de vídeo.
- Detector → lienzo: las coordenadas del índice se usan sin invertir el movimiento.
- Cámara → lienzo: la vista previa se puede mover con su control y permanece dentro del área de dibujo.
- Pinza → estrellas: se selecciona una estrella inicial y se registra una conexión solo al alcanzar una vecina válida.
- Progreso → revelación: la ilustración aparece cuando se han conectado todas las aristas de la constelación.
- Selector → lienzo: cambiar el patrón reinicia las conexiones sin cambiar el color de hilo.
- Lienzo → PNG: se exportan el fondo espacial, las estrellas y los hilos completados.
