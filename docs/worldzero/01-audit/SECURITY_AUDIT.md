# SECURITY AUDIT · WORLDZERO 01

19 diciembre 2026 · [Agentopia a4c7004](https://github.com/coki101/Agentopia/tree/a4c700458e2aaf73e7073aa86e19b89a7458923e) · Horas UTC

> **Actualización posterior** · [Revisión vigente y evidencias](FOLLOW_UP.md) · 21 capturas de siete tamaños, 22/22 pruebas, compilación visual repetida. Siguen pendientes la etiqueta, Vite limpio y controles de seguridad integrales. Los datos siguientes conservan el corte inicial.

## Revisión defensiva y alcance

Código recuperado, catálogo, configuración por nombre, resumen de instalación y pruebas locales. Sin tráfico adversarial, explotación, extracción de sesiones ni exploración completa del historial. No se encontraron claves privadas o credenciales publicadas en la muestra. Si se detectan posteriormente, restringir acceso, revocar en origen, rotar en el gestor de secretos, invalidar sesiones afectadas y revisar registros antes de sanear historial con autorización.

|Severidad|Evidencia e impacto|Acción|
|---|---|---|
|CRITICAL|Ningún caso confirmado en la muestra|No equivale a certificación|
|HIGH|El registro de instalación del despliegue base muestra 4 avisos altos y 6 moderados. No identifica aquí la ruta alcanzable en ejecución|Obtener árbol bloqueado y detalle de auditoría en entorno autorizado, distinguir desarrollo de producción, actualizar y repetir pruebas|
|HIGH|Incompatibilidad con valor real. genesis.state carece de diario financiero y los perfiles invitados reciben créditos renovables|Mantener CR aislados, no ofrecer canje. Exigir identidad, límites y doble partida antes de cualquier cambio de valor|
|MEDIUM|order no expresa idempotencia. FOR UPDATE protege la fila pero no distingue reintentos legítimos de pedidos distintos|Clave por actor y operación con resultado persistido, verificar repetición concurrente|
|MEDIUM|Sin RLS ni relaciones entre países. La autorización depende del servidor. Identificador de creador abreviado en planes|Usar ID interno completo, verificar pertenencia por recurso y políticas de fila antes de multitenencia|
|MEDIUM|Estado de envío limitado a pestaña y dependencia de RPC público|Reconciliar por firma y red, conservar estado pendiente mientras haya incertidumbre|
|LOW|Controles de procedencia distintos entre /access y /state|Unificar política de origen exacto bajo proxy y comprobar cliente real|
|INFORMATIONAL|La rama restaurada contiene datos de autenticación|Restringir acceso y fijar fecha de revisión de retención|

## Controles observados

- SQL parametrizado con plantillas postgres para valores. Los datos se muestran principalmente como texto React. Revisar futuros campos HTML, destinos externos y cabeceras CSP. No se certifica ausencia de XSS o inyección.
- /access verifica Origin y X-World. /state exige X-World y rechaza Sec-Fetch-Site cross-site. No se encontró una política CORS permisiva explícita en server.ts. Cookies HttpOnly, SameSite Strict y Secure bajo Render. Reto ligado a origen y cuenta, dos minutos, consumo mediante DELETE RETURNING y digest en servidor. Sesión de dos horas, invitado de 30 días.
- Fastify limita cuerpo a 4 KiB y peticiones a 100 por minuto con 20 en /access. Verificar trustProxy de un salto en cada infraestructura y cuotas compartidas antes de replicar. Autorización de revisión comprobada por unidad. Respuesta pública omite owner pero incluye estado de agentes y tareas. Revisar minimización de contenido privado.
- Límites de memoria, energía y tareas en aplicación. No hay CHECK equivalente en JSON. Firma de autenticación separada de aprobación económica. No se reutiliza el reto para pagos. Revisar [flujo externo](WEB3_AUDIT.md).
