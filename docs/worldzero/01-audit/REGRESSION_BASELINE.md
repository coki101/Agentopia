# REGRESSION BASELINE · WORLDZERO 01

19 diciembre 2026 · [Agentopia a4c7004](https://github.com/coki101/Agentopia/tree/a4c700458e2aaf73e7073aa86e19b89a7458923e) · Horas UTC

## Ejecución repetible

En una copia aislada de la rama de auditoría con las dependencias de package.json ya instaladas, ejecutar desde raíz

```sh
npm test
node --test docs/worldzero/01-audit/legacy.test.mjs
npm run build
```

Las pruebas nuevas son independientes del arranque y no modifican npm test. Comparar [resultados](TEST_RESULTS.md) antes de aceptar cada fase. No iniciar server.ts contra producción para repetir pruebas, pues ejecuta schema.sql.

|Área|Invariante y criterio de regresión|Cobertura|
|---|---|---|
|Unidad y simulación|Avance determinista, descanso forzado, memoria limitada, política y planes de un ciclo|Local|
|Persistencia|Serialización mantiene progreso. SQL debe conservar propietarios y saldo tras reinicio|JSON local y restauración agregada, falta reinicio|
|Integración y API|Semilla privada, alta, pedido y revisión. Un solo abono al repetir. Comprobar error sin mutación|Motor local, pendiente HTTP y concurrencia|
|Autenticación y autorización|Rechazar firma incorrecta, revisión ajena y prematura. Rechazar reto expirado, repetido y sesión revocada|Criptografía y revisión locales, pendiente sesión completa|
|Seguridad|Comprobar límites de cuerpo, origen, cuotas, salida sin datos privados y aislamiento nacional con fixtures|Revisión, falta ejecución aislada|
|E2E y navegación|Inicio, hash, directorio, seis distritos, memoria y vuelta conservando selección|Histórico parcial|
|3D y responsive|Alternar Vista, Orbit, Aerial, Street, Follow y Core. Redimensionar sin perder controles, liberar recursos al salir|Histórico parcial, ver matriz visual|
|Rendimiento|Comparar día de 12, 15 y 100 agentes tras calentamiento, 30 muestras por tamaño y trazas de GPU|Una muestra por tamaño|
|Wallet|Aritmética, red, receptor, CA y transacción sin firma. Simular denegación, caducidad y confirmación con transporte falso|Unidad local. Sin envíos reales|
|Recuperación|Restaurar a rama nueva, validar esquema y recuentos, reconciliar operaciones antes de habilitar tráfico|Copia legible, falta ensayo de aplicación|

Archivo de evidencias futuro por commit, entorno y semilla. Detener promoción si se pierde una función verificada, divergen saldos o no se puede volver al estado anterior. No usar credenciales reales en fixtures.
