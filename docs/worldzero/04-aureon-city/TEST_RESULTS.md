# Pruebas del 20 de diciembre de 2026

> [Revisión gráfica posterior y mediciones de la escena](REALISM.md). El contenido que sigue corresponde a la versión previa a 24dcaeb.

Entorno Windows x64, Node 22.13.1, npm 10.9.2, PostgreSQL 19 local desechable y Chrome 143.0.7499.41. Instalación con npm ci --no-fund --ignore-scripts --no-audit, sin cambios de dependencias. Se conservó el lockfile. npm run lint comprobó 50 archivos, npm run typecheck terminó sin errores, npm test pasó 42 de 42 y npm run build terminó en 7,05 s en la última ejecución. npm audit --json devolvió cero avisos. Estos controles no certifican la seguridad completa.

La base local con genesis se volvió a abrir en ejecuciones sucesivas. El ensayo 001 a 005 se repitió dos veces por transacción y se revirtió, seguido de aplicación local. Se conservaron los 12 agentes, las identidades y el estado anterior. El juego local no contenía perfiles reales. El ensayo de regresión de la portada y rutas históricas pasó con la migración incorporada. La prueba final del cliente cubre el enlace desde el planeta hasta el panel nacional y la capital y el regreso al mundo. Para reproducir, usar WZ_LOCAL_TEST=1 PORT=3000 con DATABASE_URL exclusivo de QA, esquema aplicado, npm start y QA_CHANNEL=chrome.

* npm test valida geometrías, coordenadas, colisiones de solares, acceso peatonal, IDs, límites, referencias, descarga y retorno de sectores y las pruebas heredadas.
* npm run test:city cubre las API de lista y detalle, rechazos por ámbito, límites, ID ausente, movimiento, cambio de cámaras, selección, temas, siete viewport y pérdida de WebGL. Se guardaron 23 vistas de Chromium. La medición precede al último ajuste de foco y a la guarda de compatibilidad sin DOM en la generación de carteles.
* node tests/city.controls.mjs comprueba en el build final preferencias de movimiento reducido, pantalla completa, perfiles Low/Medium/Ultra, descarga de sectores, vuelo, búsqueda, URL tras recarga y retorno al juego. En esa sesión el dron pasó de 90 a 102,38 m y el coche avanzó de X −294 a −271,69.

Fallos corregidos durante QA. El primer selector de la prueba del atlas activaba el mapa alternativo antes de que cargase el país. Los carteles necesitaban document en el test de Node y ahora se generan solo en navegador. Tras cambiar la calidad, el foco podía quedarse en los controles y bloquear el teclado. Se transfirió al canvas al entrar en movilidad.

Quedan sin ensayar lectores de pantalla, Safari, Firefox, dispositivos móviles físicos, sesiones prolongadas de memoria, partidas completas con perfiles reales, firma real de Phantom y carga de producción. No se ejecutó ninguna transferencia, compra o emisión.
