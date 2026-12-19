# REUSE MATRIX · WORLDZERO 01

19 diciembre 2026 · [Agentopia a4c7004](https://github.com/coki101/Agentopia/tree/a4c700458e2aaf73e7073aa86e19b89a7458923e) · Horas UTC

Decisión sobre el componente completo. Conservar sus fuentes incluso cuando se sustituya una parte. Priorizar compatibilidad de datos sobre el cambio de marca.

|Origen|Decisión|Destino|Motivo y condición|
|---|---|---|---|
|Landing main|IMPROVE|Landing WORLDZERO|Separar identidad global y enlaces por configuración|
|City, Genesis y Dusk|IMPROVE|Aureon City|Mantener distribución y cámaras, medir GPU|
|Dashboard y Details|REFACTOR|Aureon National Dashboard|Filtrar por país antes de renderizar|
|engine, policy y mind|REFACTOR|Aureon AI Workforce|Asignar identidad estable y presupuesto|
|Personajes Model|IMPROVE|Aureon Citizens|Mantener animación, mejorar anatomía y LOD|
|Vehículos de escena|VERIFY|Aureon Mobility System|Comparar control de la rama visual en aislamiento|
|Drones de escena|VERIFY|Aureon Drone System|Validar control, altura y colisiones en QA|
|Edificios City|IMPROVE|Aureon Infrastructure|Añadir escala, entradas y parcelas|
|Pedidos server y review|REFACTOR|Aureon National Market|Preservar autorización, añadir ID único y cancelación|
|Saldos CR y métricas|REBUILD|Aureon Economic Engine|El saldo mutable no reconstruye asientos. Conservar CR históricos por separado|
|Fastify|REFACTOR|WORLDZERO Platform Backend|Dividir rutas por responsabilidad|
|PostgreSQL|REFACTOR|WORLDZERO Multi-Nation Database|Mantener motor, añadir aislamiento y migraciones|
|Access y Payment|REFACTOR|WORLDZERO Wallet System|Separar sesión, red y activo, probar confirmaciones|
|Gobierno global ausente|CREATE|WORLDZERO Supreme Authority|Mandatos explícitos, aprobaciones y auditoría|
|identity y amount|KEEP|Primitivas compartidas|Mantener pruebas y precisión|
|Registro nacional y monetario ausente|CREATE|World Core|Claves estables y vigencia|
|Pruebas de motor|KEEP|Regresión|Ejecutar en cada cambio|

17 decisiones, 2 KEEP, 4 IMPROVE, 6 REFACTOR, 1 REBUILD, 2 CREATE y 2 VERIFY. La rama visual no queda fusionada.
