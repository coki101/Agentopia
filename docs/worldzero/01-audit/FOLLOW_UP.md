# WORLDZERO · Revisión de fase 01 · 19 diciembre 2026

## Revisión posterior de los cuatro controles

**PARTIAL**. Esta revisión sustituye los estados anteriores de las pruebas locales y de la cobertura visual. Ningún cambio en el código de ejecución, datos de negocio o despliegue.

### Validación visual de la base

Se realizaron 21 capturas y revisión de composición en Chrome 143.0.7499.41, Windows, DPR 1, SwiftShader, calidad PERFORMANCE. Siete resoluciones exactas sobre los componentes del commit base. Sin errores de consola registrados, sin peticiones externas y sin desbordamiento horizontal del documento. Las imágenes de portada incluyen el documento completo. Las vistas de la ciudad muestran el viewport. Las dos últimas columnas indican exceso vertical en píxeles CSS.

|Tamaño|Inicio|Ilustración|WebGL|Inicio|App|
|---|---|---|---|---:|---:|
|390 × 844|[Portada](visual/390-home.jpg)|[Vista](visual/390-vista.jpg)|[Órbita](visual/390-orbit.jpg)|474|51|
|768 × 1024|[Portada](visual/768-home.jpg)|[Vista](visual/768-vista.jpg)|[Órbita](visual/768-orbit.jpg)|729|0|
|1366 × 768|[Portada](visual/1366-home.jpg)|[Vista](visual/1366-vista.jpg)|[Órbita](visual/1366-orbit.jpg)|0|0|
|1920 × 1080|[Portada](visual/1920-home.jpg)|[Vista](visual/1920-vista.jpg)|[Órbita](visual/1920-orbit.jpg)|0|0|
|2560 × 1440|[Portada](visual/2560-home.jpg)|[Vista](visual/2560-vista.jpg)|[Órbita](visual/2560-orbit.jpg)|0|0|
|3440 × 1440|[Portada](visual/3440-home.jpg)|[Vista](visual/3440-vista.jpg)|[Órbita](visual/3440-orbit.jpg)|0|0|
|3840 × 2160|[Portada](visual/3840-home.jpg)|[Vista](visual/3840-vista.jpg)|[Órbita](visual/3840-orbit.jpg)|0|0|

- A 390 px la navegación lateral pasa a una tira desplazable y la última fila de distritos queda parcialmente fuera del primer viewport. El código de 44 caracteres cabe. El texto secundario es pequeño. La portada apila las tarjetas.
- A 768 px la portada apilada requiere desplazamiento. El panel del mundo cabe en el alto disponible. A partir de 1366 px no se midió desplazamiento general en las tres vistas. El formato panorámico amplía la zona central.
- El modo adaptativo reduce la resolución interna. En 3840 × 2160 el canvas de órbita midió 1277 × 802. No es render 4K nativo. Ver [mediciones y consola](visual/results.json). No se certifican GPU física, fidelidad de todos los niveles ni todos los módulos de la app.
- Se usaron genesis(0) y siete ciclos locales. La respuesta de /mint se fijó a true para probar el diseño del CA completo y los botones. El indicador de verificación de esas capturas es una condición de prueba. No prueba legitimidad del token ni consulta de blockchain. Los nueve recursos se contrastaron con los identificadores Git del inventario. Tipografías variables de Google Fonts en lugar de los subconjuntos de Fontsource.

### Compilación local

El arnés aislado transpila TS y TSX, carga React de producción, Three r180 y recursos originales, y sirve módulos mediante interceptación local del navegador. Se ejecutó dos veces. El SHA-256 del mapa ordenado de 46 entradas sin formato fue `391efd2eecfdd217aa1b86cff9510ac00610f47e98d874be26294955ef4ea9eb`. [Manifiesto por recurso](visual/manifest.json). Se verificaron los hashes de los insumos locales con prepare-visual.mjs. No se verificó la descarga desde una instalación limpia.

No sustituye al empaquetado completo con Vite ni carga pagos o inferencia diferidos. La base no incluye package-lock.json. El script verify-build.mjs crea dos copias temporales, fija el árbol de la primera para la segunda, usa npm ci sin hooks, compara dist y solicita auditoría de dependencias. Se detuvo al intentar resolver @fastify/rate-limit por ENOTFOUND en registry.npmjs.org. No hay lock nuevo verificado. Un lock generado ahora no acreditaría por sí solo el árbol histórico de Render.

### Seguridad

22 casos, 22 aprobados, 0 fallidos en 9177,0656 ms. Ocho casos adicionales sobre los controladores originales de /access y /state con dobles en memoria. Comprueban origen, cabeceras, cookie y privilegios de invitado, reto firmado de un solo uso y cierre, revisión por propietario y pago único, límite de créditos, validación de chat y alta duplicada. No se generan credenciales persistentes ni se envían fondos.

Se evalúan únicamente fragmentos conocidos de server.ts de la base. Revisar de nuevo el código antes de ejecutar sobre otros commits. El doble SQL no acredita expiración en base real, concurrencia, transacciones, cabeceras del proxy ni cuotas de Fastify. Siguen abiertos el análisis detallado de las 4 alertas altas y 6 moderadas, el histórico completo de secretos y el ensayo de integración con SQL aislado. No se corrigió ni se descartó una alerta basándose en pruebas unitarias.

### Recuperación Git

El conector de GitHub no resolvió agentopia-legacy-baseline (422). Git local falló en ls-remote por DNS de github.com. No se modificó ninguna etiqueta. El script restore-tag.mjs comprueba el SHA exacto de la rama de respaldo y el nombre remoto antes de actuar. Con --create prepara una etiqueta anotada en un directorio temporal, publica solo esa referencia sin forzar y comprueba su destino. Requiere acceso Git autorizado e identidad Git configurada.

### Repetición

Usar una copia aislada de la rama de auditoría con Node 22.13.1. El arnés usó TypeScript 6.0.2, Playwright 1.66.0, Chrome, React y React DOM 19.2.4 y scheduler 0.27.0. Instalar las dependencias de proyecto y estas herramientas en el entorno aislado. La prueba visual usa tres módulos de bibliotecas externas obtenidos por versión y archivos auxiliares verificados por hash antes de cargarlos. No iniciar server.ts ni usar DATABASE_URL de producción.

```sh
node docs/worldzero/01-audit/prepare-visual.mjs
node docs/worldzero/01-audit/visual.mjs --compile
node docs/worldzero/01-audit/visual.mjs
node --test test.mjs docs/worldzero/01-audit/legacy.test.mjs docs/worldzero/01-audit/security.test.mjs
node docs/worldzero/01-audit/restore-tag.mjs
```

Para el build completo ejecutar `node docs/worldzero/01-audit/verify-build.mjs` en otra copia limpia sin los ficheros temporales del arnés visual. El control de Git de arriba solo consulta el remoto.