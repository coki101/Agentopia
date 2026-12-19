# WORLDZERO · ROLLBACK

Fase 02 · 19 diciembre 2026 · Base a4c7004

## Recuperación

1. El ensayo ya se revirtió mediante ROLLBACK TO SAVEPOINT. La comprobación de catálogo devolvió esquema ausente. No hay un corte de producción que deshacer en esta fase.
2. Antes de una promoción futura verificar main, backup/agentopia-pre-worldzero, la etiqueta pendiente y una instantánea nueva de Neon. La copia de fase 01 no es un reemplazo de datos actuales. Repetir en entorno aislado con instalación limpia y guardar totales por unidad. No usar la conexión de aplicación como credencial de migración.
3. Obtener autorización explícita, detener escritores y planificadores y registrar instante, versión y saldos. Aplicar los scripts únicamente tras ensayo. Mantener el servicio Render existente, Node 22, npm ci con lock aprobado, npm test, npm run build, npm start y /health. Sin cambio de plan. Comprobar registro, rutas antiguas y arranque antes de aceptar tráfico.
4. Si el fallo ocurre dentro de la transacción, abortar. Si se confirmó el esquema aditivo, detener cambios nuevos y volver al código del corte sobre el estado genesis compatible. Conservar wz para conciliación. No borrar asientos, revertir con contrapartidas autorizadas y no considerar una restauración SQL como reversión de Solana.
5. Para corrupción, restaurar la instantánea a otra rama privada. Invalidar sesiones de la copia antes de servir tráfico, comprobar cambios posteriores, reconciliar órdenes y diario, y solo entonces autorizar un cambio de conexión. Preservar el origen. Nunca forzar referencias Git.
