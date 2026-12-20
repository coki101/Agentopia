# ECONOMIC AUDIT · WORLDZERO 01

19 diciembre 2026 · [Agentopia a4c7004](https://github.com/coki101/Agentopia/tree/a4c700458e2aaf73e7073aa86e19b89a7458923e) · Horas UTC

## Crédito interno

server.ts identifica al invitado por cookie y al perfil firmado por wallet. El valor inicial de 30 CR corresponde al perfil. La mutación se efectúa en servidor, bajo bloqueo de genesis, y se almacena en users dentro de JSONB. Un nuevo perfil puede recibir otra asignación. No hay conversión documentada a SOL o ATOP.

|Paso|Cambio verificable|Límite|
|---|---|---|
|order|Descuenta 5 CR y agrega tarea de fase 0|Saldo suficiente y menos de 1000 tareas. Sin clave de reintento|
|advance|Tras tres ticks genera un resumen de actividad|No acredita trabajo externo|
|review|Solo propietario en fase 3. Abona 5 al agente y termina en fase 5|Segunda revisión rechazada por prueba. Sin devolución observada|
|Panel|Actividad calculada por tarifa y finalizaciones|No es facturación ni balance bancario|

Durante la espera el importe no figura en una cuenta de depósito separada. No hay evidencia de conciliación automática de tareas abandonadas. La restauración tenía cero tareas. La prueba local de abono comprueba el motor, no el débito HTTP simultáneo.

## Límites de la economía

Profesión, XP, energía y contactos modifican el comportamiento. No hay inventario de bienes, recursos naturales extraíbles, empresas, títulos de propiedad, nómina, contrato laboral, cadenas de producción y consumo, mercado de oferta y demanda, fiscalidad, comisión de plataforma, banca ni tesorerías en las entidades inspeccionadas. El precio es fijo. Conservar la cola y la validación del propietario. Añadir referencias estables, reserva, vencimiento, cancelación y asientos compensatorios.

## Valor externo

Phantom permite preparar envíos nativos. El saldo y firmas consultados por RPC son externos. El CA identifica un mint configurado y el enlace dirige a un tercero. No hay verificación de una transferencia efectuada en esta fase ni evidencia de que una firma financie un pedido. No computar los eventos simulados como transacciones o ingresos. Ver [Web3](WEB3_AUDIT.md).
