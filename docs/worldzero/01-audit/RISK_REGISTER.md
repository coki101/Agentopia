# RISK REGISTER · WORLDZERO 01

19 diciembre 2026 · [Agentopia a4c7004](https://github.com/coki101/Agentopia/tree/a4c700458e2aaf73e7073aa86e19b89a7458923e) · Horas UTC

Evaluación cualitativa. Prioridad para migración, sin atribuir explotación a escenarios potenciales. Responsables por función propuestos.

|ID|Riesgo y componente|Probabilidad|Impacto|Severidad|Evidencia|Acción|Fase y responsable|Estado|
|---|---|---|---|---|---|---|---|---|
|R01|Perder referencia de código|Baja|Alto|Media|Rama verificada, falta etiqueta|Crear y comprobar etiqueta anotada|01 Git|Bloqueado|
|R02|Pérdida o exposición de datos Neon|Media|Alto|Alta|Restauración legible con sesiones, ventana histórica 6 h|Restringir copia, fijar retención, ensayar arranque|01 Datos|Mitigado parcialmente|
|R03|Dependencia insegura|Media|Alto|Alta|Instalación Render con cuatro avisos altos y seis moderados|Identificar paquetes y alcance, actualizar en aislamiento|Antes de integración, Seguridad|Abierto|
|R04|Inflación y repetición de pedidos|Alta|Alto|Alta|Invitados con 30 CR y order sin clave|Aislar créditos, identidad y reserva idempotente|Economía, Backend|Abierto|
|R05|Acceso entre naciones|Alta al compartir sin cambios|Alto|Alta|Sin nation_id ni RLS|Ámbito obligatorio, FK compuestas y pruebas negativas|02 Arquitectura|Abierto|
|R06|Asignación al agente equivocado|Media|Alto|Alta|task.id y friends posicionales|Mapear antes de reordenar y reconciliar|Migración, Datos|Abierto|
|R07|Saturación del mundo|Alta al crecer|Alto|Alta|Bloqueo de una fila, sondeo 10 s|Separar lecturas y ticks, probar concurrencia|Escala, Backend|Abierto|
|R08|Caída de FPS o memoria|Media|Medio|Media|Reflejo, sombras, DPR hasta 2, sin GPU medida|Perfil por dispositivo y calidad adaptativa|Gráficos, QA|Abierto|
|R09|Interrupción o gasto externo|Media|Medio|Media|Modelos externos, posible suspensión, copia de Neon|Presupuesto, cuota, modo local y revisión de retención|Operaciones, Infra|Abierto|
|R10|Derechos gráficos y de modelos|Desconocida|Alto|Alta|Sin licencias individuales en muestra|Registro de procedencia antes de redistribuir|Arte, Legal|Pendiente|
|R11|Reenvío SOL ante incertidumbre|Media|Alto|Alta|RPC 429 previo y recibo de pestaña|Conciliar firma y red, bloquear repetición ambigua|Web3, Wallet|Abierto|
|R12|Activar valor real sin marco aprobado|Condicional|Alto|Alta|Propuesta de monedas, licencias y reparto|Mantener desactivado, revisión legal, financiera y técnica|Antes de activación, Dirección|Contenido|
|R13|Regresión visual inadvertida|Media|Medio|Media|QA de otro SHA y exceso móvil|Recrear fixtures y capturas exactas antes de rediseño|01 QA|Bloqueado|
|R14|Compilación no reproducible|Media|Alto|Alta|Vite ausente y ENOTCACHED|Recuperar dependencias verificadas y fijar árbol|01 Infra|Bloqueado|
