# Perfil de laboratorio

> [Revisión gráfica posterior y mediciones de la escena](REALISM.md). El contenido que sigue corresponde a la versión previa a 24dcaeb.
Windows x64, Chrome 143.0.7499.41, AMD Radeon integrada vía ANGLE Direct3D 11. Fastify en loopback con PostgreSQL 19 local. Una muestra por viewport, en orden de tabla, con la misma sesión de Playwright. No se usó un teléfono físico.

Prueba de vista panorámica con render continuo solicitado por el test durante 2,9 s. Ventana de hasta 240 intervalos por resolución, sin los cuadros con sectores pendientes ni pausas de 500 ms o más. FPS calculados como 1000 dividido por la media de intervalos de requestAnimationFrame. p50 y p95 en ms. La resolución efectiva del canvas se multiplica por el factor indicado. Las cifras de heap JS son instantáneas de la página, no VRAM. Los datos no caracterizan un recorrido largo ni una escena con tráfico o población.

| Viewport | Perfil | Factor | FPS | p50 | p95 | Llamadas | Triángulos | Heap MB |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1366×768 | High | 1.00 | 55.8 | 16.7 | 17.1 | 49 | 99136 | 26.6 |
| 1920×1080 | High | 0.90 | 58.3 | 16.7 | 17.0 | 49 | 99136 | 38.7 |
| 2560×1440 | High | 0.67 | 58.3 | 16.7 | 17.0 | 49 | 99136 | 29.4 |
| 3840×2160 | High | 0.44 | 56.4 | 16.7 | 17.1 | 49 | 99136 | 39.8 |
| 3440×1440 | High | 0.58 | 56.2 | 16.6 | 16.8 | 52 | 99808 | 22.9 |
| 768×1024 | High | 0.82 | 42.5 | 16.7 | 50.0 | 42 | 90154 | 22.8 |
| 390×844 | Mobile | 1.00 | 60.1 | 16.6 | 17.0 | 34 | 64142 | 31.0 |

En la prueba 1366 había 52 geometrías y 10 texturas. En móvil, 34 y 5. Se observaron 60 cargas y 44 descartes acumulados durante el recorrido antes de la medición. La primera lectura tras tener el canvas listo marcó 2745 ms desde el inicio de la navegación local. No es LCP.

Vite produjo 8,98 kB de interfaz y 20,10 kB de escena, 3,83 y 9,66 kB gzip respectivamente. CSS 5,40 kB. Importaciones compartidas aparte. Three.js 552,01 kB minificados sigue por encima del aviso de 500 kB. El perfil High no mantiene 60 FPS en toda la matriz. En 4K el canvas utilizó un factor aproximado de 0,44. El objetivo móvil se superó en emulación de tamaño.
