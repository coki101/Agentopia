# RESPONSIVE AUDIT · WORLDZERO 01

19 diciembre 2026 · [Agentopia a4c7004](https://github.com/coki101/Agentopia/tree/a4c700458e2aaf73e7073aa86e19b89a7458923e) · Horas UTC

> **Actualización posterior** · [Revisión vigente y evidencias](FOLLOW_UP.md) · 21 capturas de siete tamaños, 22/22 pruebas, compilación visual repetida. Siguen pendientes la etiqueta, Vite limpio y controles de seguridad integrales. Los datos siguientes conservan el corte inicial.

## Alcance de las comparaciones

Evidencia histórica de visual-qa.mjs, Chromium 131 por software, mundo aislado de siete ciclos, 08:19:09–08:22:42. El commit cc4c721b3808e98958bff3bbe6f62b57dfb6f5cf difiere de la base en src/config/project.ts. La dirección del token puede cambiar el ancho necesario. La tabla no certifica el SHA nuevo.

|Viewport CSS|Inicio, exceso vertical px|App, exceso vertical px|Lectura|
|---|---:|---:|---|
|390 × 844|462|51|Revisar tarjeta, barra del CA y acceso al último control|
|768 × 1024|—|—|Sin prueba exacta|
|820 × 1180|111|0|Referencia auxiliar de tableta|
|1366 × 768|0|0|Sin exceso horizontal medido|
|1920 × 1080|0|0|Sin exceso horizontal medido|
|2560 × 1440|0|0|Sin exceso horizontal medido|
|3840 × 2160|0|0|Verificar nitidez de fondos y tamaño de texto|
|3440 × 1440|—|—|Sin prueba exacta|
|2520 × 1080|0|0|Referencia panorámica auxiliar|

El exceso vertical mide documento frente a viewport. En móvil parte del desplazamiento de inicio puede ser necesario. No demuestra por sí solo recortes. Las capturas anteriores de escritorio mostraban la composición general y canvas, no la legibilidad en todos los dispositivos. Revisar zonas vacías laterales, foco, recortes en tarjetas, etiquetas de distrito, botones de cámara y controles táctiles.

El servicio estático de QA actual corresponde a cdc4f6e. Sus imágenes no pueden conservarse como referencia exacta de a4c7004. No se generaron capturas nuevas de ese commit. Faltó build local y la app remota puede escribir estado al entrar. No se desplegó otra versión. En entorno aislado con dist, interceptar todas las API con datos de prueba, cubrir las siete resoluciones exactas y archivar imágenes de Home, Vista y WebGL por SHA con escala, GPU y consola.
