# Rutas y operación

| Ruta | Función |
| --- | --- |
| / | Portada, indicadores y explicación de las unidades virtuales |
| /world | Atlas 3D y mapa alternativo |
| /app | Dashboard mundial |
| /nations | Registro |
| /nations/aureon | Capital, ciudadanía, acceso Phantom y juego |
| /nations/aureon/play | Juego heredado. /app#0 hasta #13 conservan consulta y sección |
| /authority | Control de permisos antes de servir el documento |
| /api/v1/atlas | Instantánea pública de PostgreSQL, sin direcciones de usuarios ni saldos privados |

La consulta cuenta naciones registradas, perfiles distintos con ciudadanía activa excluyendo roles IA, monedas sin CR y movimientos virtuales sin reversiones. Solo las naciones activas con geometría aparecen en el mapa. No son visitantes únicos ni volumen de mercado. La creación de naciones sigue inactiva. La tabla aditiva wz.territories se incorpora en db/004-atlas.sql. Las rutas dinámicas conservan el límite de 100 solicitudes/minuto por IP. Los recursos estáticos tienen cupo separado de 600 y los paquetes versionados de Vite admiten caché.

En src/config/brand.mjs configurar x y tokens.global y tokens.national mediante revisión de GitHub. Completar mint, decimals y buy solo tras confirmar titularidad y dirección oficial. La validación /mint comprueba la cuenta en Mainnet, no acredita titularidad de la marca. Se admite compra únicamente en la ruta exacta https://jup.ag/swap/SOL- seguida del mint configurado. No almacenar claves en el cliente. No se ha configurado X ni contratos.

## Publicación futura con autorización

Mantener el servicio existente. Desde la revisión aprobada ejecutar `npm ci`, `npm run lint`, `npm run typecheck`, `npm test` y `npm run build`. Revalidar snapshot y permisos del rol SQL. Probar primero `npm run rehearse` con WZ_MIGRATION_URL apuntando a una copia aislada de genesis. Ejecutar db/migrate.mjs --apply con Node y la aprobación explícita que exige el script solo tras revisión. No hacerlo en cada arranque. Usar `npm start` con DATABASE_URL del entorno y sin WZ_LOCAL_TEST. Verificar /health, /api/v1/atlas, /world, /app y el juego. El recurso social apunta al dominio de Render y solo se publicará al desplegar.

Si hay regresión, parar escrituras nuevas y restaurar el despliegue anterior a4c7004. Conservar tablas aditivas y public.genesis. Comparar cambios con el respaldo antes de decidir una restauración de datos. No borrar esquemas ni sobrescribir movimientos posteriores automáticamente.
