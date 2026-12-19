# DATABASE AUDIT · WORLDZERO 01

19 diciembre 2026 · [Agentopia a4c7004](https://github.com/coki101/Agentopia/tree/a4c700458e2aaf73e7073aa86e19b89a7458923e) · Horas UTC

PostgreSQL 18.7 en Neon, proyecto Agentopia, rama main. Verificación mediante catálogo de public y lectura agregada de la restauración. schema.sql se ejecuta al arrancar server.ts. No se observó versionado incremental en el arranque.

|Tabla|Columnas|Clave y uso|
|---|---|---|
|access_tokens|digest text, address text, challenge text, expires timestamp with time zone|digest · reto o sesión, expires_idx|
|ai_usage|day date, calls integer|day · cuota|
|genesis|id integer, state jsonb|id · mundo en state|
|planner_slots|slot bigint|slot · ejecución de planificador|

El catálogo confirmó cuatro claves primarias y expires_idx, sin claves externas ni CHECK de dominio. RLS desactivado en las cuatro tablas. La aplicación vincula tareas y amistades mediante posiciones del vector agents. No reordenar antes de construir una tabla de correspondencias. Los saldos de usuario y agente se guardan en JSONB, sin asiento independiente. El bloqueo FOR UPDATE de genesis.id=1 serializa peticiones, incluido el sondeo. Cambiar a particiones por nación solo tras probar consistencia.

En la restauración, 15 perfiles con política y memoria, tres con creador, máximo 30 recuerdos y una decisión MiniLM en espera. Ningún agente con créditos negativos o energía fuera de 0–100. No se evaluó cada saldo de usuario. Para repetir sin extraer datos personales:

```sql
SELECT id,jsonb_array_length(state->'agents'),jsonb_array_length(state->'tasks'),jsonb_array_length(state->'events') FROM genesis;
SELECT tablename,indexname FROM pg_indexes WHERE schemaname='public';
```
