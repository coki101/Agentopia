# AUDIT REPORT · WORLDZERO 01

19 diciembre 2026 · [Agentopia a4c7004](https://github.com/coki101/Agentopia/tree/a4c700458e2aaf73e7073aa86e19b89a7458923e) · Horas UTC

> **Actualización posterior** · [Revisión vigente y evidencias](FOLLOW_UP.md) · 21 capturas de siete tamaños, 22/22 pruebas, compilación visual repetida. Siguen pendientes la etiqueta, Vite limpio y controles de seguridad integrales. Los datos siguientes conservan el corte inicial.

## WORLDZERO GENESIS V1.0 — PHASE 01

**PARTIAL**. Se preservó Agentopia sin migrar la aplicación. La base es el commit desplegado a4c700458e2aaf73e7073aa86e19b89a7458923e de [main](https://github.com/coki101/Agentopia/tree/a4c700458e2aaf73e7073aa86e19b89a7458923e). La [rama de recuperación](https://github.com/coki101/Agentopia/tree/backup/agentopia-pre-worldzero) coincide. La etiqueta de recuperación queda bloqueada. La copia de PostgreSQL 18.7 se restauró y leyó sin conmutar producción. [Procedimiento y límites](BACKUP_AND_RECOVERY.md).

## Alcance e inventario

[Inventario](LEGACY_INVENTORY.md) de 28 archivos de texto y nueve recursos públicos comprobados por ruta. [Arquitectura actual](ARCHITECTURE_AS_IS.md) con React, Vite, Three, Fastify y Neon. [Base de datos](DATABASE_AUDIT.md) con cuatro tablas y mundo compartido en JSONB. Un mundo, 15 agentes, cero tareas y 120 eventos en la copia. La referencia por posición y la fila compartida son los dos mayores obstáculos para separar países.

[48 capacidades](FUNCTIONALITY_MATRIX.md) por estado operativo. 9 FUNCTIONAL, 7 PARTIAL, 0 BROKEN, 7 SIMULATED, 0 UI ONLY, 12 MISSING y 13 UNVERIFIED. Las ausencias incluyen objetivos solicitados y se limitan a la base inspeccionada. No se convierte evidencia de la rama visual en capacidades de producción. [17 decisiones](REUSE_MATRIX.md) de conservación o migración.

## Resultados

- [Economía](ECONOMIC_AUDIT.md) de créditos persistidos con revisión de pedidos. El panel calcula actividad virtual. No hay contabilidad multidivisa ni prueba de ingresos reales.
- [IA](AI_AGENTS_AUDIT.md) combina política adaptativa y MiniLM con reglas y memoria. El chat público usa plantillas. No hay generación externa de pago acreditada.
- [Web3](WEB3_AUDIT.md) incluye Phantom, verificación de reto y preparación de envío SOL. No se ejecutó transferencia. No heredar ATOP como moneda global o nacional.
- [Seguridad](SECURITY_AUDIT.md) sin críticos confirmados en muestra. Revisar 4 alertas altas y 6 moderadas de instalación, identidad, reintentos, sesiones y aislamiento. [14 riesgos](RISK_REGISTER.md) registrados.
- [Calidad 3D](GRAPHICS_AAA_AUDIT.md) procedimental, con cámaras y reflejos. Sin acreditación AAA ni control de jugador en main. [Rendimiento](PERFORMANCE_REPORT.md) de 1395,56 ms para un día de 100 agentes en motor aislado. No extrapolar a GPU o tráfico concurrente.
- [Responsive](RESPONSIVE_AUDIT.md) con evidencia histórica de cinco tamaños exactos de siete. Pendiente el SHA base completo. Exceso vertical móvil de 462 px en portada y 51 px en aplicación en la referencia anterior.
- [Pruebas](TEST_RESULTS.md) de 14 casos aprobados, 0 fallos unitarios. Compilación Render anterior satisfactoria, repetición local bloqueada por dependencias. [Plan de regresión](REGRESSION_BASELINE.md) y [cuatro pruebas adicionales](legacy.test.mjs).

## Decisión pendiente

[Arquitectura futura](ARCHITECTURE_TO_BE.md) modular con aislamiento nacional y contabilidad por moneda. [Plan de migración](MIGRATION_PLAN.md) aditivo en copias con reversión. WZERO, AUR y la comisión propuesta no están activados. [Control de cierre](PHASE_01_COMPLETION.md) y [commits de trabajo](https://github.com/coki101/Agentopia/commits/feature/worldzero-phase-01-audit). No se inició Prompt 02.
