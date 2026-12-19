# WORLDZERO · TEST RESULTS

Fase 02 · 19 diciembre 2026 · Base a4c7004

## Ejecución del 19 de diciembre de 2026

Windows, Node 22.13.1. Dependencias disponibles en el directorio superior, sin instalación limpia. Los scripts de proyecto están en package.json.

|Comando o control|Resultado|
|---|---|
|npm ci --offline --ignore-scripts --no-audit|EUSAGE, no existe lock válido|
|npm install --package-lock-only --ignore-scripts --no-audit --fetch-retries=0|ENOTFOUND en registry.npmjs.org para @fastify/rate-limit|
|npm run lint|30 archivos correctos. Control específico de sintaxis, importaciones internas, ciclos y fronteras de módulos, no ESLint|
|npm run typecheck|Bloqueado por TS2688 para vite/client. La ejecución directa también encontró módulos ausentes y errores JSX key y children pendientes de repetir con tipos completos|
|npm run build|No se encontró Vite. El build anterior de Render no valida esta rama|
|npm test|33/33 casos en 3528,6515 ms. Diez originales, cuatro de regresión, ocho de sesión y once de fase 02|
|PostgreSQL 18.7 aislado|Dos pasadas, igualdad de perfiles, restricciones, duplicado, saldo, propiedad, moneda, nación, rol, diario inmutable y reversión. [Agregados](rehearsal.json)|
|Dos conexiones|Ambas pudieron tomar el bloqueo en la prueba del conector, sin evidencia de solapamiento. Pendiente prueba competitiva real|
|node docs/worldzero/02-core/visual.mjs|24 capturas, 0 errores registrados, navegación de ida y vuelta y enlace heredado con query y #2 en los cuatro tamaños|

La prueba de los controladores en Node usa dobles de almacenamiento y respuesta, sin iniciar Fastify. Neon ejecutó el SQL de forma separada. No se verificó todo el transporte HTTP, el controlador postgres.js, la extensión Phantom real ni el proveedor externo de IA. El arnés de seguridad de fase 01 recibió la nueva configuración de marca sin retirar aserciones.

## Evidencias de interfaz

|Ancho|Portada|Panel|Atlas|Registro|AUREON|Juego|
|---|---|---|---|---|---|---|
|390|[home](visual/390-home.jpg)|[dashboard](visual/390-dashboard.jpg)|[map](visual/390-map.jpg)|[registry](visual/390-registry.jpg)|[aureon](visual/390-aureon.jpg)|[play](visual/390-play.jpg)|
|768|[home](visual/768-home.jpg)|[dashboard](visual/768-dashboard.jpg)|[map](visual/768-map.jpg)|[registry](visual/768-registry.jpg)|[aureon](visual/768-aureon.jpg)|[play](visual/768-play.jpg)|
|1920|[home](visual/1920-home.jpg)|[dashboard](visual/1920-dashboard.jpg)|[map](visual/1920-map.jpg)|[registry](visual/1920-registry.jpg)|[aureon](visual/1920-aureon.jpg)|[play](visual/1920-play.jpg)|
|3840|[home](visual/3840-home.jpg)|[dashboard](visual/3840-dashboard.jpg)|[map](visual/3840-map.jpg)|[registry](visual/3840-registry.jpg)|[aureon](visual/3840-aureon.jpg)|[play](visual/3840-play.jpg)|

Chrome 143.0.7499.41, software SwiftShader, escala 1 y calidad PERFORMANCE. Datos públicos de registro tomados del ensayo SQL. Juego aislado de 12 agentes iniciales y siete ticks, no población en vivo. El contraste con los 15 agentes del ensayo se debe a las fuentes de prueba separadas. [Mediciones](visual/results.json). Los primeros intentos detectaron un conflicto del nombre paths con los iconos y 8 px de exceso horizontal en el título. Corregidos. La última pasada registró cero exceso horizontal. La portada móvil y de tableta conserva desplazamiento vertical de 474 y 729 px. La app móvil pasó de 51 a 0 px adicionales.

Para repetir en una copia limpia de QA con Chrome, instalar las dependencias del README, ejecutar node docs/worldzero/01-audit/prepare-visual.mjs y npm run test:visual. No mezclar los insumos descargados de esta prueba con el build de publicación. El manifiesto de módulos de QA de esta ejecución dio 655ac2ad9c1d7b4d3a690228624ac92fd30b43d8bb671ab628a9ff6b6acc515f. El arnés usa transpilación TS y sirve módulos mediante interceptación local, no es un build Vite.

Para concurrencia utilizar otra base desechable ya migrada de prueba con los datos de db/fixtures.sql exclusivamente. El script tests/concurrency.mjs requiere WZ_FIXTURE_URL separada y WZ_FIXTURE_ACK=disposable-test-only, conserva operaciones sintéticas y no se ejecutó aquí. Nunca usar conexión de producción.
