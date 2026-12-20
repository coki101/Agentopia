# BACKUP AND RECOVERY · WORLDZERO 01

19 diciembre 2026 · [Agentopia a4c7004](https://github.com/coki101/Agentopia/tree/a4c700458e2aaf73e7073aa86e19b89a7458923e) · Horas UTC

> **Actualización posterior** · [Revisión vigente y evidencias](FOLLOW_UP.md) · 21 capturas de siete tamaños, 22/22 pruebas, compilación visual repetida. Siguen pendientes la etiqueta, Vite limpio y controles de seguridad integrales. Los datos siguientes conservan el corte inicial.

## Punto de recuperación

La rama backup/agentopia-pre-worldzero resuelve al SHA completo a4c700458e2aaf73e7073aa86e19b89a7458923e, igual que main al inicio. Conserva el árbol, los binarios y la ascendencia. La rama feature/worldzero-phase-01-audit nació de ese mismo SHA. No se forzó ninguna referencia. Falta agentopia-legacy-baseline. No se resolvió la etiqueta, el conector solo escribe ramas, Git local no resolvió github.com y el navegador denegó ese origen. Con acceso autorizado, verificar primero la ausencia del nombre y crear una etiqueta anotada sobre el SHA exacto. Comparar después su commit desreferenciado. No sustituir etiquetas.

Neon creó agentopia-pre-worldzero-20261219 a las 12:23:04 y restauró worldzero-phase01-restore-check a las 12:23:12 mediante finalize=false. La copia es privada dentro del proyecto, no sustituye main. La consulta en ambas ramas devolvió un mundo, 15 agentes, 0 tareas y 120 eventos. El tamaño comprimido varió entre 7865 y 7821 bytes. El mundo avanza y los recuentos no garantizan igualdad binaria. No se exportaron registros. No hubo prueba de conmutación ni de arranque de la aplicación contra la copia. La rama restaurada contiene sesiones y datos privados, restringir acceso y acordar retención. La ventana histórica anunciada era de 21600 segundos, distinta de la instantánea manual.

## Recuperación posterior autorizada

1. Congelar escrituras y registrar SHA y corte temporal antes de cualquier reversión. Exportar evidencia sin valores de sesión.
2. Restaurar siempre a una rama nueva. Comparar esquema, índices, claves, saldos, eventos y tareas pendientes. Invalidar sesiones de la copia antes de servir tráfico.
3. Probar el código respaldado contra la copia con proveedores externos desactivados. Verificar identidad, reintentos y créditos. Reconciliar transacciones de wallet aparte, pues restaurar SQL no revierte Solana.
4. Con autorización, cambiar la conexión de forma controlada y comprobar /health. Conservar la rama previa para reversión. Una reversión solo de código se realiza por cambios revisados sin reescribir main.
