# WORLDZERO · MIGRATION REPORT

Fase 02 · 19 diciembre 2026 · Base a4c7004

## Alcance del ensayo

Base desplegada a4c700458e2aaf73e7073aa86e19b89a7458923e. La rama feature/worldzero-phase-02-core parte de ff11c4b4bdf9ec2734a29253d599d4faac48d938, con evidencias de fase 01 y sin cambios previos de aplicación. Se consultaron los informes, el código, la rama de respaldo y el historial de Render. GitHub devolvió la misma referencia para main y backup/agentopia-pre-worldzero. La etiqueta agentopia-legacy-baseline sigue sin resolverse. No se promovió la migración.

En la restauración privada de la instantánea agentopia-pre-worldzero-20261219 se ensayaron 001, 002 y 003 con un punto de guardado y reversión. Se repitieron los tres scripts dentro de la misma transacción. [Resultados agregados](rehearsal.json). Ambas pasadas conservaron la única identidad heredada, sus 30 CR, 15 agentes con cero CR agregados, cero tareas y 120 eventos. Se contrastaron documentos completos de agentes y usuarios mediante igualdad JSONB. Una ciudadanía, tres definiciones de unidad, ninguna cuenta nueva para AUREON y ninguna comisión activa. El ensayo mantuvo el registro genesis sin escribir en él. No había órdenes pendientes para verificar con datos históricos.

Dos naciones de prueba recibieron únicamente datos sintéticos en la transacción. Se comprobaron restricciones, reversión y conciliación. Al volver al punto inicial, to_regnamespace devolvió NULL para wz. El ensayo se ejecutó mediante el conector de Neon, no mediante el controlador Node. Ninguna prueba escribió en main de Neon.

Archivos de código, configuración y pruebas de la rama

- src/config/brand.mjs
- db/001-schema.sql
- db/002-ledger.sql
- db/003-seed.sql
- db/fixtures.sql
- db/verify.sql
- db/migrate.mjs
- core/shared.mjs
- core/world.mjs
- core/national.mjs
- core/game.mjs
- core/install.mjs
- server.ts
- identity.mjs
- network.mjs
- src/config/project.ts
- docs/worldzero/01-audit/security.test.mjs
- src/main.tsx
- src/Portal.tsx
- src/style.css
- src/Genesis.tsx
- src/Access.tsx
- index.html
- vite.config.mjs
- tests/core.test.mjs
- tests/lint.mjs
- tsconfig.json
- package.json
- docs/worldzero/02-core/visual.mjs
- tests/concurrency.mjs

También se actualizaron README.md, docs/worldzero/02-core y sus evidencias. No se sustituyeron texturas ni modelos.
