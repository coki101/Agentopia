# WORLDZERO · DATA MODEL

Fase 02 · 19 diciembre 2026 · Base a4c7004

## Modelo aditivo

```mermaid
erDiagram
 worlds ||--o{ nations : registers
 worlds ||--o{ currencies : defines
 nations ||--o{ nation_currencies : supports
 currencies ||--o{ nation_currencies : scopes
 nations ||--o{ cities : contains
 users ||--o{ citizenships : joins
 nations ||--o{ citizenships : hosts
 citizenships ||--o{ nation_founders : designates
 roles ||--o{ role_assignments : grants
 nations ||--o| game_sessions : maps
 nation_currencies ||--o{ accounts : denominates
 ledger_transactions ||--|{ ledger_entries : balances
 accounts ||--o{ ledger_entries : posts
```

db/001-schema.sql añade el esquema wz con versiones, entidades, índices, diario, fee_policies y audit_events. Usuarios con IDs heredados separados de ciudadanía compuesta. Los roles mundiales requieren nation_id nulo y los nacionales requieren pertenencia. Solo una capital por país. Cada moneda tiene un identificador distinto del ticker. db/002-ledger.sql instala la operación virtual. db/003-seed.sql carga las definiciones desde la configuración transaccional y omite duplicados. db/verify.sql devuelve agregados.

game_sessions vincula la fila 1 de public.genesis. residents deriva un identificador nacional de la posición heredada, estable mientras el vector se mantenga en orden de alta. No reordenar ni eliminar perfiles. legacy_profiles conserva los datos originales. No se copian sesiones privadas a tablas públicas de API. Datos históricos conservan su unidad, sin inferir paridad. Cualquier futuro cambio de posición requiere materializar una correspondencia previa.

El control nacional combina predicados de aplicación y claves foráneas. No hay políticas RLS nuevas ni barrera para un operador con privilegios de propietario. Revisar y separar privilegios de migración, escritura y lectura antes de abrir acceso a terceros.
