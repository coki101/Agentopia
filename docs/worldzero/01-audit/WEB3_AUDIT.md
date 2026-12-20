# WEB3 AUDIT · WORLDZERO 01

19 diciembre 2026 · [Agentopia a4c7004](https://github.com/coki101/Agentopia/tree/a4c700458e2aaf73e7073aa86e19b89a7458923e) · Horas UTC

## Recorrido inspeccionado

|Capa|Evidencia|Pendiente|
|---|---|---|
|Access.tsx, identity.mjs|Conexión Phantom, firma de reto, verificación Ed25519 y cierre de sesión|Extensión real, cambio de cuenta, cancelación y revocación en dos pestañas|
|server.ts y network.mjs|Lista de métodos RPC, control del hash completo de Mainnet, saldo y cinco firmas recientes|La prueba comprueba longitud de constante. No demuestra disponibilidad continua. Se observó 429 previo|
|Payment.tsx y amount.mjs|SOL nativo, receptor distinto, curva y cuenta de sistema, hasta nueve decimales, comisión, simulación y revisión de 35 s|La restricción excluye cuentas nuevas. Verificar caducidad de bloque y reintentos|
|Phantom|Solicitud de aprobación al titular, recibo en sessionStorage y sondeos limitados de estado|Cerrar pestaña puede perder seguimiento. Reconciliar firma antes de repetir|
|Mint|src/config/project.ts tiene ticker ATOP y dirección pública de 44 caracteres. X vacío|No se acredita titularidad del proyecto, liquidez o autenticidad comercial|
|Copy CA y compra|Validación base58 de 32 bytes y consulta de mint inicializado en /mint. Enlace a Jupiter|Verificar portapapeles y URL con dobles. No se compró|

La prueba local serializa una instrucción de transferencia sin firmar con claves de prueba. Verifica destinatario, origen e importe tras decodificar. No ejecuta Payment.tsx. La simulación anterior de comisión de 5000 lamports no acredita envío. Ninguna transacción real, token, autoridad o contrato se creó ni modificó. No se identificaron red Devnet configurada ni programa Solana propio en los ficheros revisados.

## Migración

Usar [índice de referencias](LEGACY_INVENTORY.md). Separar identidad WORLDZERO de AUREON y conservar versión del texto firmado. Mantener el mint heredado exclusivamente bajo ATOP. Reservar configuraciones Git independientes, inicialmente vacías, para WZERO provisional y AUR. Bloquear compra y copia si falta validación, restringir X a perfil HTTPS oficial. Probar identidad de red, destino, importes, comisiones y confirmación con transportes aislados antes de activar cualquier operación.
