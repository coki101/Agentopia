# Fase 04 · PARTIAL

> [Revisión gráfica posterior y mediciones de la escena](REALISM.md). El contenido que sigue corresponde a la versión previa a 24dcaeb.

Rama feature/worldzero-phase-04-aureon-city, base 974ab4a43bc0162f02e8372453703b475208eda0. [Historial de commits](https://github.com/coki101/Agentopia/commits/feature/worldzero-phase-04-aureon-city). Plan 1d85539, distritos 16c6248, arquitectura bc66ea3, sectores 4ddd472, registro a04a721, integración ab9208b, rendimiento 3e4647d, validación 549dd25 y documentación en el commit de este informe.

Ruta /nations/aureon/city. Desde /world seleccionar Aureon, Enter Aureon y Explore City. Play abre la simulación anterior y el enlace Aureon City devuelve al explorador. La ruta #ac-d06-b5 corresponde a Genesis Crown. El visor no altera las cuentas, el progreso del personaje ni el inventario. No hay sincronización de posición con el distrito anterior.

La capital navegable cubre 1.016.064 m², con 16 distritos, 144 parcelas, 48 enlaces de infraestructura y 175 trazados de navegación. La movilidad básica y los límites espaciales permiten preparar la fase 05. No se inició esa fase. Faltan física completa, maniobras de aterrizaje, colisiones finas, diversidad visual y social, densidad y calidad fotorrealista. No se ha alcanzado la meta de 60 FPS sostenidos en escritorio. El modo sin WebGL permite selección y consulta.

## Comprobaciones y operación
Consultar [pruebas](TEST_RESULTS.md), [rendimiento](PERFORMANCE_REPORT.md), [capturas](VISUAL_QA.md), [registro](BACKEND_INTEGRATION.md) y [navegación](NAVIGATION_NETWORK.md). Trabajo limitado a la rama y pruebas locales. Render permanece en a4c700458e2aaf73e7073aa86e19b89a7458923e, despliegue dep-dcj77um1egvs739csv2g. La rama remota backup/agentopia-pre-worldzero, la etiqueta local agentopia-legacy-baseline y el bundle verificado respaldan la versión de producción. No se publicó la etiqueta remota.

Antes de promoción autorizada revisar privilegios, respaldo de datos y migraciones de todas las fases desde la versión que se vaya a sustituir. Reproducir el ensayo con WZ_MIGRATION_URL de una copia aislada y npm run rehearse. Solo tras aprobación ejecutar node db/migrate.mjs --apply con el control de aprobación del migrador. Usar npm ci, npm run build y npm start sin WZ_LOCAL_TEST. Verificar /health, registros nacionales y de capital, juego y regreso al atlas. Ante regresión recuperar la revisión anterior y mantener las tablas aditivas hasta comparar datos. No revertir una base compartida automáticamente. No se ejecutaron Actions, fusión, publicación en Render ni cambios de datos reales.
