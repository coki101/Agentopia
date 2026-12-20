# Control de la fase 03 · 20 de diciembre de 2026

Revisión de código 9ecfac5ccf6ad09caeb655090318bb6a6c412d1f. Este registro actualiza los resultados del 19 de diciembre. La rama continúa separada de main.

## Dependencias y aplicación

La auditoría inicial de npm registró cuatro alertas altas y seis moderadas. @fastify/static 11.0.0, glob 14.0.9 y minimatch 11.0.19 sustituyen la cadena anterior. Las resoluciones fijadas de sharp 0.35.6, tar 8.1.10 y jayson 5.1.0 eliminan los demás avisos, incluidos los de stream-json y uuid en esa cadena. Eliminar las sustituciones cuando las dependencias ascendentes ya incorporen las correcciones. Volver a probar tras cada cambio de versión. npm audit --json devolvió cero en todas las categorías. Esto cubre las dependencias del lockfile, sin certificar la ausencia de otras vulnerabilidades. No se firmaron transacciones ni se probó la descarga completa del modelo de inferencia.

Windows x64, Node 22.13.1 y npm 10.9.2. La caché sin conexión carecía de ws. Se completó npm ci --ignore-scripts --no-audit --no-fund con acceso al registro. Lint de 39 archivos, typecheck, 38 pruebas Node aprobadas y build Vite. Con PostgreSQL 19 local desechable y WZ_LOCAL_TEST=1 se ensayó la migración con rollback y se aplicó en la instancia local. QA_CHANNEL=chrome selecciona el navegador instalado para npm run test:landing y npm run test:contracts. No habilitar WZ_LOCAL_TEST en producción.

## Rendimiento del planeta

Chrome 143.0.7499.41, AMD Radeon integrada, ANGLE D3D11. Para comparar se sirvió dist con Playwright, datos locales de un país y la misma geometría. Una muestra por tamaño, tras un segundo inicial y una ventana de 3,5 segundos. FPS calculados con las diferencias de frames y elapsed expuestas por el canvas. Las mediciones se refieren a la portada en rotación y no al rendimiento del juego.

| Viewport | Antes | Después |
| --- | ---: | ---: |
| 1366×768 | 60,05 | 60,05 |
| 3840×2160 | 51,72 | 60,05 |
| 390×844 | 60,06 | 59,77 |
| 1920×1080 | 60,05 | 60,05 |

El lienzo reserva hasta 1,5 millones de píxeles internos y reajusta la resolución ante presión sostenida. A 3840×2160 el multiplicador del canvas fue 0,79. La interfaz mantiene resolución CSS y el planeta no se dibuja a 4K nativo. Se evita repetir la proyección sin cambio de radio, se reutiliza el vector de marcadores y se mueven mediante transform. Sin multisampling a alta densidad. Tres llamadas de dibujo con un territorio.

En el recorrido separado con servidor y SQL pasaron siete tamaños, controles de cámara y táctiles, selección, alternativa 2D, permisos de invitado y navegación anterior. El LCP observado fue de 184 a 2724 ms, superando 2500 en la primera navegación a 1366. CLS máximo 0,0064. Event Timing máximo observado en la interacción del atlas 96 ms. No son percentiles de campo ni datos de teléfonos físicos.

## Recuperación

La etiqueta local agentopia-legacy-baseline apunta a a4c700458e2aaf73e7073aa86e19b89a7458923e, igual que origin/backup/agentopia-pre-worldzero y main durante la revisión. Se creó work/agentopia-legacy.bundle fuera del repositorio y se validó con git bundle verify. Se clonó la etiqueta en una carpeta nueva, se comprobó el SHA exacto y se ejecutó git fsck --full. El respaldo es de código y no incluye la base de datos. SHA-256 del bundle 9df0b5ea5cf0bdf78013b86f73b235d5aa97a2b164a166f40887b840bce8c5e9.

La publicación de la etiqueta requiere un cliente Git autenticado. La subida falló al invocar el gestor de credenciales local y el conector solo escribe ramas. No forzar ni sustituir etiquetas. En la copia local autenticada, publicar con `git push origin refs/tags/agentopia-legacy-baseline` y confirmar el SHA con `git ls-remote --tags origin refs/tags/agentopia-legacy-baseline`.

## Configuración de contratos

En src/config/brand.mjs editar tokens.global para WZERO y tokens.national para AUR de forma independiente. Asignar mint oficial completo, decimals entero confirmado y network mainnet-beta. Dejar buy vacío salvo autorización, o poner el literal jupiter para construir automáticamente el destino SOL contra ese mint. Se admite también la URL exacta de Jupiter. Revisar la titularidad antes de modificar la configuración. Tener una cuenta de token válida no prueba la identidad del emisor.

La portada y la ficha nacional comparten useMint. Solo habilitan acciones si el servidor verifica el mismo mint y los decimales en Mainnet. La compra exige además el mismo destino autorizado en cliente y servidor. Los controles se invalidan ante errores o discrepancias. tests/contracts.browser.mjs inyecta dos direcciones de ensayo aisladas, intercepta la API y el portapapeles, verifica la dirección completa y el href y comprueba el rechazo de una respuesta obsoleta. No visita Jupiter ni escribe en el portapapeles del usuario. Mantener ambos contratos vacíos hasta confirmación oficial.
