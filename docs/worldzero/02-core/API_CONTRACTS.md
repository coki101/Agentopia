# WORLDZERO · API CONTRACTS

Fase 02 · 19 diciembre 2026 · Base a4c7004

## Contratos de la rama

GET bajo /api/v1. Listas con limit de 1 a 100 y offset de 0 a 999999, predeterminados 20 y 0. La interfaz actual muestra la primera página del registro.

|Ruta|Respuesta correcta|Acceso|
|---|---|---|
|/world|id, name, ticker|Público|
|/nations|Lista de id, name, status|Público|
|/nations/:id|id, name, status, agents, citizens, currencies|Público, agregados|
|/nations/:id/cities|id, name, capital|Público|
|/currencies|id, ticker, scope|Público|
|/me|memberships, roles|Phantom autenticado|
|/nations/:id/accounts|id, kind, units como cadena, ticker, virtual|Solo titular afiliado|
|/authority/overview|nations, active_policies|Rol mundial y firma reciente|

POST /api/v1/nations/aureon/citizenship acepta {} y registra al titular, su pertenencia y una cuenta virtual vacía. No rehabilita afiliaciones desactivadas. POST /api/v1/nations/:id/transfers recibe source, destination y requestId como UUID, amount como cadena entera positiva de hasta 18 dígitos y reversalOf opcional. Devuelve transaction_id y virtual=true. La reversión es una nueva operación inversa firmada por el titular que devuelve los fondos. Ningún parámetro de identidad es aceptado. Ambas escrituras requieren origen coincidente, X-World worldzero, JSON y firma de sesión reciente.

Errores 400 por esquema inválido, 401 por identidad ausente o antigua, 403 para recursos no permitidos, 404 por nación no encontrada, 409 para conflictos o saldo insuficiente, 429 por cuota y 5xx para fallos de servicio. No usar 5xx como confirmación de pago. Consultar nuevamente antes de reintentar con la misma clave.

Se conservan /health, /mint?currency=global o national, /intelligence, /access y /state. GET /authority también exige autorización antes de entregar el HTML. Sin WebSocket ni SSE en la base original.
