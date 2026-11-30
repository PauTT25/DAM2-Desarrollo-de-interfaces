# Plan de pruebas — Rally Court

| ID | Prueba | Resultado esperado |
|---|---|---|
| R01 | Abrir la aplicación en `localhost` | Aparece el menú, los nombres de ambos jugadores, la cámara opcional y las reglas. |
| R02 | Cambiar los nombres y empezar | La partida muestra ambos nombres, el marcador empieza en 0–0 y espera el saque manual. |
| R03 | Dejar vacío un nombre | El navegador solicita un nombre y no inicia la partida. |
| R04 | Empezar sin activar la cámara | La partida indica quién saca y no mueve la pelota hasta pulsar **Sacar**; se muestran controles alternativos. |
| R05 | Mover Jugador 1 con `W` / `S` | Se mueve la raqueta del lado izquierdo. |
| R06 | Mover Jugador 2 con `↑` / `↓` | Se mueve la raqueta del lado derecho sin desplazar la página. |
| R07 | Mantener pulsadas las flechas táctiles | Se mueve la raqueta del jugador correspondiente y se detiene al soltar. |
| R08 | Denegar el permiso de cámara | Se muestra un error comprensible; sigue siendo posible iniciar una partida sin cámara. |
| R09 | Activar una cámara disponible | Se ve la vista previa y el estado indica conexión. |
| R10 | Detectar dos manos, una en cada mitad de la cámara | Cada mano mueve la raqueta de su lado y el estado confirma dos manos. |
| R11 | Detectar una sola mano a cada lado | La raqueta del lado donde aparece la mano responde a sus movimientos. |
| R12 | Dejar pasar la pelota por una raqueta | El rival suma un punto y el marcador se actualiza. |
| R13 | Devolver la pelota con una raqueta | La pelota rebota hacia el otro lado y la partida continúa. |
| R14 | Llegar a 10–9 | La partida continúa porque todavía no hay dos puntos de ventaja. |
| R15 | Llegar a 11–9 | El jugador con 11 puntos gana y aparece el resultado final. |
| R16 | Llegar a 10–10 y luego 12–10 | El juego continúa en 10–10 y termina al alcanzar 12–10. |
| R17 | Desconectar la cámara durante el partido | La cámara se libera y el partido puede continuar con teclado o controles táctiles. |
| R18 | Volver al menú y jugar otra vez | Los nombres se pueden editar y el nuevo partido reinicia el marcador. |
| R19 | Navegar el menú con teclado | Los campos y botones reciben foco visible y se pueden activar sin ratón. |
| R20 | Reducir el ancho de la ventana | El menú y la pista se adaptan sin recortar los controles. |
| R21 | Elegir tierra batida, pista dura y césped | La descripción, el color de la pista y el identificador de superficie del partido coinciden con la opción seleccionada. |
| R22 | Observar el mismo golpe en cada superficie | Tras tocar el suelo, la tierra reduce más la velocidad, el césped conserva más velocidad y cada una produce una altura de bote distinta. |
| R23 | Golpear una pelota en un rally | La pelota describe un arco visible con sombra y trayectoria, y solo cruza la red si alcanza altura suficiente. |
| R24 | Jugar con la cámara a resolución reducida | El detector mantiene el seguimiento de hasta dos manos y el movimiento de pelota/raquetas no pierde tiempo de simulación cuando baja la frecuencia de fotogramas. |
| R25 | Seleccionar cada superficie en el menú | La vista previa muestra los colores y las líneas de la pista seleccionada antes de empezar. |
| R26 | Jugar varios rallies normales | La pelota mantiene una velocidad algo menor que antes y resulta más fácil reaccionar a sus devoluciones. |
| R27 | Devolver la pelota cuatro veces seguidas | Se activa un efecto aleatorio de cambio de ritmo o invisibilidad; el indicador anuncia el efecto y cuenta tres toques adicionales. |
| R28 | Jugar en 9–9 y alcanzar cuatro devoluciones seguidas | Se activa el efecto de fuego con aumento de velocidad; fuera del empate 9–9 no debe aparecer. |
| R29 | Activar invisibilidad y observar los tres toques | La pelota y su rastro parpadean con intervalos visibles; al terminar el efecto, permanecen visibles. |
| R30 | Perder un punto mientras se cuenta el rally | La cuenta y el efecto se reinician para el siguiente saque. |
| R31 | Devolver un saque en pista dura y tierra batida, centrando la raqueta y cerca del borde de impacto | La pelota supera la red y llega al rival; el servidor no suma el punto por una devolución válida. |
| R32 | Activar el efecto de cambio de ritmo y devolver la pelota durante sus tres toques | En cada golpe afectado la pelota acelera al salir y reduce su velocidad al cruzar media pista; tras el tercer toque, los golpes vuelven a su ritmo normal. |
| R33 | Llegar a 9–9 y después cambiar el marcador | Aparece un aviso destacado de empate y desaparece cuando el marcador deja de ser 9–9. |
| R34 | Interceptar la pelota en distintos puntos de la raqueta, incluida su parte alta y baja | La colisión coincide con la raqueta visible y la parte elevada de la pelota. |
| R35 | Empezar un partido sin cámara y anotar un punto | El primer saque y los siguientes esperan el botón **Sacar**; quien ganó el punto aparece como siguiente servidor. |
| R36 | Activar la cámara, esperar el saque y cerrar el puño en el lado del servidor durante tres detecciones | Se inicia el saque una sola vez; una mano abierta o un puño del jugador que no saca no inicia el punto. |
