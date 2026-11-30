# Proyecto «mejorate»: briefing

Contexto del proyecto para retomarlo en cualquier sesión. Mantener actualizado cuando cambien decisiones.

## Quién
- **Jano Arribas Díaz**, conocido en redes como **jjn.dzz** (TikTok e Instagram, ya con cierta fama).
- Experto en estética masculina: corte de pelo, barba, ropa, colores y estilo. Sabe adaptarse a cualquier altura, peso, estilo y tono de piel.

## Qué
Web de **asesoría de imagen** donde los clientes se informan, confían en Jano y contratan.
- Objetivo a futuro: también un vídeo promocional y, quizá, un curso.

## Público
Hombres de **16 a 40 años**, usuarios de redes sociales, que no saben vestirse o sacarse partido.

## Servicio (lo que vende Jano: su tiempo)
- Especialidad principal: **vestimenta**. También: colorimetría y barbería (corte, barba y cejas). Jano quitó «facciones».
- Enfoque: sacar el máximo partido a la forma de cuerpo y la cara de cada cliente. «La moda no tiene reglas». Jano rechazó la frase «vestir como el hombre que quieres ser» por sonar sexista: evitar mensajes de ese tipo.
- **Primera consulta gratis** (20 min). Es el CTA principal.
- Modalidades: **online** (videollamada + WhatsApp) y **en persona solo en Cádiz** (ir de compras juntos, revisar armario).
- Objetivo de la web: **portal para reservar cita o llamar**, sencillo, claro y sin distracciones. Él hace el trabajo después.
- Sin precios públicos por ahora.

## Reservas
- Calendario propio en la web (sección `#reservar`): día → hora → datos → confirmación por WhatsApp. La sección de reservar va justo después de «Cómo funciona» (alta jerarquía, a petición de Jano). Guía de 3 pasos bajo el botón de portada (`.how-mini`), pestañas numeradas 1-2-3 en el reservador, pistas «Toca un día con punto» / «Toca una hora y sigues» (`.step-hint`) y botón de reservar al final de «Sobre mí».
- La primera cita es una **videollamada** de 20 min (gratis).
- Datos que se piden (formulario corto, a petición de Jano): nombre, edad, sexo, teléfono (con selector de prefijo de país, por defecto 🇪🇸 +34; en la hoja se guarda como «(+34) 647 631 013» para que Sheets no lo tome por fórmula; en WhatsApp y el mensaje final va como «+34 …»), **correo electrónico** (columna «Email» en la hoja), con qué te ayudo, **qué estilo quiere transmitir**, **presupuesto** (de 100–200 € a «10 000 € o más»; sin «no lo sé», a petición de Jano) y cómo prefiere la asesoría después (online o en persona en Cádiz). **No** se pide el problema (lo cuentan en la cita). Formulario sin desplegables: todo se elige tocando botones (`.chips`), cada dato marca un ✓ al completarse y el botón fijo abajo dice «Te faltan N datos» hasta que está todo. Sin casilla de consentimiento: nota «Al reservar aceptas…». Jano rechazó el formulario de una pregunta por pantalla.
- Validación en vivo (`PAISES`, `phoneInfo`, `emailInfo` en `js/main.js`): el país es obligatorio (selector, por defecto España; «Otro país» exige número con +), se comprueba que sea un móvil válido de ese país (en España, 6/7 y 9 cifras; avisa si es un fijo) y el correo con detección de errores típicos («gmial.com», «gmail.es»… con botón «Sí, corregir»); no se puede reservar hasta que ambos son válidos. Apps Script (`revisarDatos_`) deja el teléfono como «+34 …» y marca Estado «Revisar teléfono/correo» si algo no cuadra.
- **Solo se puede contactar reservando** (a petición de Jano): no hay botones de llamar ni de WhatsApp directo; la barra flotante `.quick` solo tiene «Reservar cita». El único WhatsApp es el de confirmación al terminar la reserva.
- Horario real: **lunes a jueves de 15:30 a 19:30, huecos cada 30 min, última cita a las 19:00** (antes hasta las 20:00; cambiado a petición de Jano) (la videollamada dura 20 min) (`CONFIG.horario` en `js/main.js`). Calendario de mes completo, grande, con las horas al lado. Para cerrar días o bloquear horas a mano: `CONFIG.diasCerrados` ("AAAA-MM-DD") y `CONFIG.horasBloqueadas` ("AAAA-MM-DD HH:MM"). Lunes 23/11/2026 cerrado; Dani y Montserrat movidos en la hoja al martes 24 a las 16:30 y 17:00 , Enrique al miércoles 25 a las 16:30 y Luis Sánchez Ortega al miércoles 25 a las 19:00 (también en `horasBloqueadas`). La hoja (pestaña «Untitled», zona horaria de la hoja America/Los_Angeles) se puede editar con el conector Google Sheets; tras editar Día/Hora, actualizar la columna «Cita» y reordenar.
- Los datos van a la hoja de Google Sheets **«Mejórate · Reservas»** en el Drive de Jano (id `1kKABuW8hjRFgCoUOWmjXPUu_2R7xNDAmTNMcLpCB0Oc`) vía Apps Script (`CONFIG.sheetsEndpoint`, pasos en `RESERVAS.md`), con columna Estado. El código de Apps Script está en `apps-script/Codigo.gs`: añade la fila, ordena la hoja por la columna «Cita» (día + hora, la más próxima arriba) y crea un evento en el Google Calendar de Jano con avisos 1 h y 10 min antes. Además `doGet` devuelve (JSONP, `?accion=ocupadas&callback=`) las horas futuras ya reservadas (sin «Cancelada»), y la web las oculta (`busy`, `loadBusy` en `js/main.js`); antes de enviar vuelve a comprobar la hora. Lee Día y Hora con `getDisplayValues` (la hoja guardaba fechas en otra zona horaria y salían desplazadas) y la columna «Cita» es texto «2026-11-23 16:00 · lun». Implementación actual (20/11/2026): `https://script.google.com/macros/s/AKfycbxP-aPJ9tWCnK26-9sGZwF6e7TLsZ-HE3KDMSXBUYFHvk0GDauEturazmL2S2mpQqqo0g/exec` (la antigua AKfycbyNL… ya no se usa: no tenía doGet). Bloqueo comprobado por Jano en la web. Para actualizar el código: pegar, ejecutar `prepararHoja` y `rehacerCalendario` y «Gestionar implementaciones → ✏️ → Nueva versión» (misma URL /exec); comprobar con `/exec?accion=ocupadas`. Además van a **Formspree** (`CONFIG.formEndpoint` = `https://formspree.io/f/mjyyzqkr`): cada reserva llega por email y queda en el panel. Plan gratis: 50 envíos/mes. Ver `RESERVAS.md`.
- Botones de WhatsApp con `wa.me` y mensaje prellenado.

## Diseño
- Experiencia **inusual, inmersiva y «dopamínica» pero intuitiva**, minimalista, sin saturar. Nivel de estudio de animación.
- Jano rechazó: fondo de fotos que cambiaban, anillo 3D, burbujas, carrusel de fotos repetidas.
- Entrada breve con la marca (1,6 s, solo la primera vez por sesión) y titular que entra palabra a palabra.
- **Pensada primero para móvil** (la mayoría entra desde el móvil). Sin huecos grandes entre secciones.
- Portada **sin fotos** (decisión final de Jano tras probar varias versiones): titular, frase de dolor rotatoria («¿Te suena?» + `DOLORES`), gancho y botones. En ordenador, a la derecha, tarjeta «Tu consulta gratis» (`#consult`) con las 3 próximas horas libres. Los looks arreglados (`FORMALES`) abren la rotación de «Sobre mí».
- Estilos: 4 tarjetas (una por estilo, 2×2 en móvil) con fotos que rotan; al tocar se abre ese estilo a pantalla completa (deslizar con el dedo) con botón «Quiero un look así · Reservar». Jano rechazó la galería horizontal que solo mostraba un estilo.
- Frases de dolor: muy grandes, encajadas en zigzag sin huecos, con el final en cursiva cromada; cada una entra desde un lado (alternando) con un ligero zoom al hacer scroll, estilo Apple.
- CTA de portada muy visible: botón grande «Reserva tu cita gratis» con brillo y pulso, y atajo «Próximo hueco libre» que abre el formulario con esa hora. Debajo del gancho: «Y además te enseño dónde comprar la ropa y trucos para que todo te quede bien cuando pidas online». Gancho: «¿Sabes que puedes verte mejor pero no sabes por dónde empezar? Te regalo 20 minutos: me cuentas tu problema y te propongo cómo solucionarlo.» La consulta gratis es para escuchar el problema y proponer solución, **no** para dar la asesoría entera (que no se aprovechen solo de esa cita).
- Retrato: recortes propios en `img/fotos/retrato/` (proporción 0,55, Jano centrado y grande, pies siempre dentro), generados desde la caja YOLO.
- Frases de puntos de dolor **nunca sexistas**: «la moda no tiene reglas», cualquier altura, cuerpo, piel o estilo.
- **Ninguna foto parada ni repetida** en la página: cada foto aparece una vez (portada, tarjetas de estilo, «Sobre mí»); el visor a pantalla completa de cada estilo muestra todas las de ese estilo.
- Cursor propio con etiqueta («Ver looks», «Ampliar») y botones magnéticos en ordenador.
- Oscuro, paneles de cristal ahumado, acento degradado cromado en los titulares en cursiva.
- Tipografías: Instrument Serif (titulares) + Inter (texto) + JetBrains Mono (etiquetas).
- Tono cercano (tuteo, «Hola, soy Jano»). Textos claros sobre qué hace, sin información que despiste.
- Marca: se reconoce por **jjn.dzz** y aparece el nombre **Jano Arribas Díaz**.

## Técnica
- HTML/CSS/JS estático sin dependencias: `index.html`, `css/styles.css`, `js/main.js`. Apto para GitHub Pages.
- Repositorio: `jnnddzzz/mejorate` (antes se planeó como «estetica»).
- Configuración editable al principio de `js/main.js` (`CONFIG`): teléfono (WhatsApp de confirmación), `formEndpoint`, horario y días de antelación.
- Fotos en `img/fotos/jano-XXXX.jpg` (1400 px) y `img/fotos/thumb/` (420 px). Salen de Google Drive, carpeta «mis fotos» y su subcarpeta «chandalesç».
- Reglas de fotos (pedidas por Jano): Jano centrado, **nunca cortar cabeza ni zapatos**, y **solo una foto por outfit**. El centrado se hace con detección de persona (YOLO): los recortes solo quitan laterales, centrados en la caja de la persona (máx. 3:5). Nunca usar `object-fit: cover` con fotos de Jano en marcos de otra proporción.
- Fotos repartidas sin repetir en `js/main.js`: `FORMALES` (abren «Sobre mí»), `PORTADA` (fotos de cada tarjeta, todas de 840 px de ancho para que encajen en 3:5 sin recorte), `GALERIA` y `SOBRE_MI` (rotan en «Sobre mí»). Categorías: streetwear, verano, chandal, arreglado. Al añadir fotos clásicas, crear «clásico» en `CATS` y `PORTADA`.
- Descartadas por outfit repetido: 0629, 5327, 9421, 9738, 8057, 2241. Por calidad: 9065. No descargada (8 MB, demasiado grande para el conector): IMG_0870.JPG.
- Efectos: frase de dolor rotatoria en portada (`#pr-text`), tarjeta de próximas horas (`#consult`), frases que entran por los lados (`.lit`), tarjetas de estilo + lightbox (`#style-grid`), fotos de «Sobre mí» con barrido (`#about-frame`), calendario de mes (`#days`, `#slots`), lightbox, títulos palabra a palabra (`.split`) y scroll spy.
- Vista previa privada: https://claude.ai/artifact/2FYycAd2ZJYSmznCAxgCzx

## Pendiente
- [x] Fotos de Jano de Drive (34 looks).
- [ ] Fotos de estilo clásico (Jano las subirá).
- [x] Número de WhatsApp real (+34 659 50 69 79).
- [x] Hoja de Google Sheets conectada (`sheetsEndpoint` con la URL /exec de Apps Script). Pendiente que Jano confirme con una reserva de prueba que entra la fila.
- [x] Guardado de reservas activo con Formspree (`https://formspree.io/f/mjyyzqkr`). Llega al email de Jano y queda en su panel de Formspree.
- [x] Horario real: L–J 15:30–19:30 (última cita 19:00), huecos cada 30 min.
- [x] Zona para el servicio en persona: Cádiz.
- [x] GitHub Pages activo: https://jnnddzzz.github.io/mejorate/
- [ ] Testimonios reales de clientes (no inventarlos).
- [ ] Dominio propio (opcional).
- [ ] Guion del vídeo promocional.
