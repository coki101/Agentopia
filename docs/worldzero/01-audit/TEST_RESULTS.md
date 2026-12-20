# TEST RESULTS · WORLDZERO 01

19 diciembre 2026 · [Agentopia a4c7004](https://github.com/coki101/Agentopia/tree/a4c700458e2aaf73e7073aa86e19b89a7458923e) · Horas UTC

> **Actualización posterior** · [Revisión vigente y evidencias](FOLLOW_UP.md) · 21 capturas de siete tamaños, 22/22 pruebas, compilación visual repetida. Siguen pendientes la etiqueta, Vite limpio y controles de seguridad integrales. Los datos siguientes conservan el corte inicial.

## Ejecución local en Windows con Node 22.13.1

|Comando|Primera ejecución|Repetición|Observación|
|---|---|---|---|
|npm.cmd test|10/10 en 1896,5995 ms|10/10 en 975,1159 ms|Dependencias disponibles en directorio superior, aviso DEP0040 punycode|
|node --test docs/worldzero/01-audit/legacy.test.mjs|4/4 en 1964,9704 ms|4/4 en 1339,6918 ms|Sin servicios externos|
|npm.cmd run build|No completado|—|Vite local ausente, duración no registrada|
|npm.cmd install --offline --ignore-scripts --no-save|No completado|—|ENOTCACHED para @fastify/rate-limit, duración no registrada|

14 casos distintos, 14 aprobados y 0 fallidos. Las repeticiones y ocho controles auxiliares solapados de partial.mjs (336,6966 ms) no incrementan el recuento. Los dos fallos de herramienta son independientes del resultado unitario.

- test.mjs cubre avance y revisión única por propietario, energía y retención, CA de 32 bytes, firma exacta Ed25519, agotamiento, recompensa, precisión SOL, instrucción sin firma, longitud de identidad de red y caducidad neuronal.
- legacy.test.mjs cubre ida y vuelta JSON, límites con 100 residentes, rechazo de revisión anticipada y estabilidad al repetir minuto.
- Render dep-dcj77um1egvs739csv2g, Node 22.22.0, registro previo de 10/10 en 233,476509 ms y Vite en 7,13 s. No se disparó una nueva compilación de producción.
- [Restauración](BACKUP_AND_RECOVERY.md) verificada por lectura. [Responsive](RESPONSIVE_AUDIT.md) histórico parcial. No se encontró regresión en las 14 aserciones de comportamiento agrupadas por caso. No hay evidencia suficiente para excluir regresiones de integración.

Pendientes sin recuento de casos automatizados definido en [plan](REGRESSION_BASELINE.md). No se repitieron E2E, sesiones HTTP, concurrencia, profiling GPU, proveedor de pago o interacción real con Phantom. Restricciones de aislamiento, instalación y alcance financiero.
