# WORLDZERO · LEDGER DESIGN

Fase 02 · 19 diciembre 2026 · Base a4c7004

## Diario virtual

wz.post agrupa por actor, país y UUID de petición usando un bloqueo transaccional y clave única. Si cambia el contenido, se rechaza la repetición. Bloqueo de cuentas en orden de UUID, saldos bigint no negativos, origen y destino personales de la misma nación y moneda, dos entradas opuestas y verificación diferida antes de confirmar. Las reversiones son apuntes compensatorios completos, con vínculo único a la operación original. No se modifica el diario anterior.

Se distinguen citizen, company, national_treasury, founder_profit, world_corporate y reserve. Solo citizen puede operar por esta API. No hay aprovisionamiento empresarial ni cuenta ómnibus habilitada. CR continúa en JSONB. Ninguna operación de juego publica una firma, crea volumen real o convierte créditos. Los únicos saldos de prueba fueron sintéticos y se revirtieron.

|Propuesta inactiva|Puntos básicos|
|---|---:|
|Ingresos nacionales elegibles|1500|
|Comercio ciudadano|50|
|Mercado internacional y propiedades, cada uno|100|
|Cambio|30|
|Exportación de servicios y derechos, cada uno|500|
|Tarifa propia de licencia|10000|

Solo una versión activa por concepto. Todas inactivas. Movimientos internos, personales, depósitos y emisión quedan fuera. No se calculan comisiones ni se asignan derechos financieros en esta fase. Antes de cobrar se requiere aprobación independiente y política de elegibilidad, prioridad y redondeo. La integridad actual presupone que los operadores no alteran directamente el saldo. No dar acceso directo de escritura al cliente.
