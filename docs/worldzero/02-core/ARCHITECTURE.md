# WORLDZERO · ARCHITECTURE

Fase 02 · 19 diciembre 2026 · Base a4c7004

## Dependencias

```mermaid
flowchart TD
 Browser[React Portal y juego] --> Server[Fastify]
 Server --> World[World Core]
 Server --> National[National Core]
 Server --> Game[Game Core]
 World --> Shared[Shared Core]
 National --> Shared
 World --> DB[(PostgreSQL)]
 National --> DB
 Game --> Genesis[genesis JSONB]
 Genesis --> DB
```

core/install.mjs compone controladores y errores. world.mjs expone registro público, monedas y lectura de autoridad. national.mjs resuelve la identidad firmada, afiliación y órdenes de cuentas. game.mjs restringe la sesión de juego al vínculo verificado. shared.mjs contiene validadores, alcance de roles y elegibilidad. Los errores internos registran id y ruta sin incluir cuerpo o credenciales.

src/Portal.tsx utiliza el registro y las coordenadas reales de los 12 sitios del modelo. El atlas muestra los puntos locales de la ciudad y la entrada a la nación. No asigna fronteras geográficas inventadas. src/main.tsx conserva la aplicación de juego. El perfil de usuario se resuelve en servidor y nunca desde un ID de la interfaz.

Licencias, mercados internacionales, cambio de moneda, recursos, empresas operativas, empleo, impuestos, gobierno electivo y consumo quedan como dominios posteriores. El esquema reserva clases y políticas. No hay API de emisión ni cobrador activo. Escalar por país tras desacoplar el bloqueo de la fila genesis y medir el coste de lectura.
