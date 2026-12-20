# ARCHITECTURE TO BE · WORLDZERO 01

19 diciembre 2026 · [Agentopia a4c7004](https://github.com/coki101/Agentopia/tree/a4c700458e2aaf73e7073aa86e19b89a7458923e) · Horas UTC

## Decisión propuesta, sin implantación

Mantener Fastify y PostgreSQL como monolito modular, React para gestión y Three para mundo abierto. Separar protocolos y dominios antes de distribuir servicios. Un esquema por país multiplicaría migraciones. Una fila JSON global impediría repartir trabajo y verificar saldos. Proponer tablas compartidas con claves nacionales compuestas, RLS de defensa adicional y pruebas de aislamiento. Reservar bases dedicadas para requisitos de residencia o carga demostrados.

### WORLDZERO Core

|Responsable|Contrato|
|---|---|
|World Engine|Calendario, versiones de reglas y orquestación de ticks nacionales con secuencia única|
|Nation Registry y Nation Builder|ID estable, fundador, estado y plantilla inicial. Alta idempotente y reversible antes de apertura|
|Global Economy Engine y Global Currency Registry|Identificador independiente del ticker, emisor, precisión, alcance y vigencia. WZERO provisional para servicios globales, infraestructura, licencias y comercio internacional|
|Global Exchange y Global Trade|Cotizaciones virtuales con expiración, rutas por par, reservas y liquidación coordinada entre naciones|
|Global Treasury y Revenue Clearing House|WORLDZERO Treasury recibe liquidaciones aprobadas, concilia lotes y registra diferencias sin mezclar beneficiarios|
|Supreme Authority y License Management|WORLDZERO Supreme Authority aprueba reglas versionadas y derechos. Licencias por territorio y vigencia|
|Global Audit|Eventos de solo adición con actor, decisión, versión, importe, correlación y referencia de reversión. Lectura limitada por rol|

### AUREON National Core

|Dominio|Responsabilidad|
|---|---|
|Citizen System y National Government|Ciudadanía, roles y mandatos de Government of Aureon. El fundador actúa únicamente en su jurisdicción|
|National Economy, National Treasury y National Currency|Mercado interno, tesorería pública y moneda nacional AUR. Otras naciones definen su propia moneda|
|National Tax Authority|Aureon Revenue Authority calcula obligaciones por base imponible y periodo, con ajustes trazables|
|Labor Market, Corporate System y AI Workforce|Empleos, empresas y agentes identificados. Presupuestos virtuales independientes|
|Production System, Consumption System y Utilities|Entradas, inventario, demanda y capacidad de suministros por tick|
|Real Estate y National Marketplace|Parcelas, titularidad, pedidos, depósito, entrega y devolución|
|Open World Engine|Aureon City consume instantáneas y cambios de zona. La cámara no decide titularidad ni pagos|

### Integridad y escala

- Resolver identidad en servidor. Validar membresía para cada nation_id y recurso. Usar permisos separados para ciudadano, empresa, gestor nacional, recaudador y autoridad global. Establecer ámbito solo dentro de la transacción y probar reutilización de conexiones. Prohibir acceso por defecto.
- Cada operación tiene clave única por nación, actor y tipo, huella de entrada y resultado. Ante repetición devolver el resultado original y rechazar un contenido distinto. Bloqueo de cuentas en orden estable, comprobación de fondos y asientos dentro de una transacción. Emitir eventos por outbox al confirmar.
- Importes enteros en unidades mínimas y doble partida equilibrada por currency_id. Una conversión requiere dos pares de asientos ligados a la misma cotización. Nunca sumar unidades de distintas monedas. Corregir con contrapartidas. Mantener proyecciones reconstruibles.
- Separar fondos corporativos WORLDZERO, tesorerías públicas nacionales, beneficios de fundadores, ciudadanos, empresas y reservas monetarias mediante clases de cuenta y titular obligatorio. Ninguna cuenta colectiva de terceros. Los CR heredados quedan en ámbito histórico sin conversión automática.
- Comisión mundial inicial propuesta del 15 % (1500 puntos básicos) solo sobre ingresos elegibles, excluyendo traspasos internos y reversiones según política aprobada. Definir redondeo, periodo y ajustes antes de activar. Una base elegible de 10000 unidades mínimas daría 1500 de comisión y 8500 restantes bajo esa política. Ejemplo aritmético sin cobro. Lote único por nación, moneda, periodo y versión. Reconciliar cada ingreso una sola vez.
- Catálogo versionado para fundación, mantenimiento mensual, ampliación territorial, creación de monedas, comisiones comerciales, tecnología, intercambio y transmisión de derechos comerciales. Precio, porcentaje, moneda y vigencia requieren propuesta, aprobación independiente y auditoría.
- Procesar trabajo por nación y zona con arrendamientos y tick único. Medir bloqueos antes de separar workers o adoptar streaming. Mantener el contrato antiguo tras adaptador de lectura durante la transición.

La economía virtual debe funcionar sin claves de firma. Una futura integración de valor real requiere perímetro independiente y validaciones técnicas, financieras y regulatorias previas a custodia, intercambio, emisión o reparto. Esta propuesta no concede esas autorizaciones.
