# FUNCTIONALITY MATRIX · WORLDZERO 01

19 diciembre 2026 · [Agentopia a4c7004](https://github.com/coki101/Agentopia/tree/a4c700458e2aaf73e7073aa86e19b89a7458923e) · Horas UTC

Unidad de recuento por capacidad delimitada, incluidos controles ausentes solicitados. Estado operativo para el total de 48. FUNCTIONAL 9 · PARTIAL 7 · UNVERIFIED 13 · MISSING 12 · SIMULATED 7 · BROKEN 0 · UI ONLY 0. Las pruebas de primitivas no acreditan el flujo completo. PARTIAL en código señala cobertura incompleta del objetivo o integración pendiente. MISSING se limita a las rutas inspeccionadas de main. QA previa corresponde a cc4c721, ver [alcance](RESPONSIVE_AUDIT.md). P1 integridad, P2 producto, P3 extensiones. JSON corresponde a genesis.state en PostgreSQL. Nombres de archivo abreviados según [inventario](LEGACY_INVENTORY.md).

|Capacidad y comportamiento|Módulo/dependencia|Implementación|Operación|Persistencia|Prueba y resultado|Reutilización|Destino|P|
|---|---|---|---|---|---|---|---|---|
|Inicio y entrada a la app|main.tsx/React|PARTIAL|UNVERIFIED|—|QA previa, falta repetir CA|Mejorar|Landing|2|
|Navegación por sección|main.tsx/hash|PARTIAL|UNVERIFIED|URL|QA previa, 12 vistas|Mejorar|Dashboard|2|
|Perfil invitado y crédito inicial|server.ts/SQL|PARTIAL|PARTIAL|cookie y JSON|inspección, identidad renovable|Revisar|Citizen|1|
|Crear agentes con rasgos|server.ts/engine|PARTIAL|PARTIAL|JSON|3 personalizados en copia, falta E2E|Adaptar|Workforce|2|
|Directorio e inspector|Details y Genesis/React|PARTIAL|UNVERIFIED|JSON|QA previa, sin repetición|Conservar|Citizen|2|
|Chat y respuesta de estado|server.ts/engine|SIMULATED|SIMULATED|JSON|lectura, respuesta programada|Adaptar|Social|2|
|Avance por minuto y recuperación|engine/Node|FUNCTIONAL|FUNCTIONAL|JSON|test y legacy pasan|Conservar|World|1|
|Energía y descanso|engine/policy|FUNCTIONAL|FUNCTIONAL|JSON|test y legacy pasan|Conservar|Workforce|2|
|Memoria acotada y eventos|engine/Node|FUNCTIONAL|FUNCTIONAL|JSON|legacy, 100 residentes|Conservar|History|1|
|Relaciones por índices y distritos|engine/policy|SIMULATED|SIMULATED|JSON|avance local, sin trayectoria real|Adaptar|Social|2|
|Aprendizaje de recompensa|policy/engine|FUNCTIONAL|FUNCTIONAL|JSON|test de persistencia pasa|Adaptar|Workforce|2|
|Caducidad del plan neuronal|engine/Node|FUNCTIONAL|FUNCTIONAL|JSON|test de un ciclo pasa|Conservar|Workforce|2|
|Planificación MiniLM|mind/Transformers|PARTIAL|PARTIAL|JSON|logs positivos, cobertura rotativa|Adaptar|Workforce|2|
|Generación externa opcional|server/gateway|PARTIAL|UNVERIFIED|slots SQL|sin activación de pago|Verificar|Workforce|3|
|Inferencia local|inference/navegador|PARTIAL|UNVERIFIED|cliente|sin descarga de pesos|Verificar|Assistant|3|
|Pedido de informe|server/engine|SIMULATED|SIMULATED|JSON|revisión estática, cuesta 5 CR|Adaptar|Market|1|
|Generación del informe|engine/tick|SIMULATED|SIMULATED|JSON|test, resumen al tercer ciclo|Adaptar|Market|2|
|Autorización y abono único de revisión|engine/Node|FUNCTIONAL|FUNCTIONAL|JSON|test y legacy pasan|Conservar|Market|1|
|Indicador económico|main/React|SIMULATED|SIMULATED|derivado|lectura, completados por tarifa|Rehacer|Economy|1|
|Libro mayor multidivisa|sin módulo|MISSING|MISSING|—|sin entidades SQL|Crear|Treasury|1|
|Empresas e inventario|sin módulo|MISSING|MISSING|—|sin entidades|Crear|Production|2|
|Países y gobierno|sin módulo|MISSING|MISSING|—|sin ámbito nacional|Crear|Registry|1|
|Validar firma de desafío|identity/Ed25519|FUNCTIONAL|FUNCTIONAL|—|test positivo y negativo|Conservar|Auth|1|
|Sesión Phantom y cierre|Access/server|PARTIAL|UNVERIFIED|cookie y SQL|sin extensión real|Verificar|Wallet|1|
|Decimales y rechazo de importes|amount/Node|FUNCTIONAL|FUNCTIONAL|—|test exactitud pasa|Conservar|Wallet|1|
|Serialización SOL sin firma|test/web3.js|FUNCTIONAL|FUNCTIONAL|—|decodificación local, solo arnés|Conservar|Pruebas wallet|1|
|Saldo y recepción QR|Payment y Access/RPC|PARTIAL|UNVERIFIED|RPC|QA previa, falta dispositivo|Verificar|Wallet|1|
|Envío y confirmación SOL|Payment/Phantom|PARTIAL|UNVERIFIED|pestaña y red|sin emisión autorizada|Verificar|Wallet|1|
|Comprobar mint y copiar CA|project y main/RPC|PARTIAL|UNVERIFIED|Git|configurado, sin E2E|Adaptar|Token|1|
|Comprar mediante enlace|main/Jupiter|PARTIAL|UNVERIFIED|Git|sin compra ni validación de mercado|Adaptar|Token|1|
|Enlace a X|project/main|PARTIAL|PARTIAL|Git|cadena vacía|Configurar|Landing|3|
|Programa Solana propio|sin módulo|MISSING|MISSING|—|sin artefacto identificado|Evaluar|Web3|3|
|Vista ilustrada y distritos|Genesis/PNG|PARTIAL|UNVERIFIED|cliente|QA previa, no es geometría|Adaptar|City|2|
|Ciudad WebGL y edificios|City/Three|PARTIAL|PARTIAL|cliente|canvas previo, sin interiores|Adaptar|City|2|
|Cámara orbital, aérea, calle y seguimiento|City/Three|PARTIAL|UNVERIFIED|cliente|presets, falta repetir controles|Conservar|Camera|2|
|Peatones articulados|Model/Three|SIMULATED|SIMULATED|cliente|animación programada|Mejorar|Citizens|2|
|Tráfico y vuelos ambientales|City/Three|SIMULATED|SIMULATED|cliente|rutas programadas|Adaptar|Mobility|2|
|Caminar y correr como jugador|City|MISSING|MISSING|—|sin controlador en base|Revisar QA|Citizens|2|
|Conducir coche terrestre|City|MISSING|MISSING|—|sin física de conducción|Crear|Mobility|2|
|Pilotar coche volador|City|MISSING|MISSING|—|ausente en base|Revisar QA|Mobility|2|
|Pilotar dron|City|MISSING|MISSING|—|ausente en base|Revisar QA|Drone|2|
|Colisión y gravedad de jugador|City|MISSING|MISSING|—|sin cuerpo jugable|Crear|Physics|2|
|Interiores accesibles|City|MISSING|MISSING|—|sin transición interior|Crear|Buildings|3|
|Clima y horario dinámicos|Dusk|MISSING|MISSING|—|atardecer fijo|Crear|World|3|
|Audio ambiental|Details/Web Audio|PARTIAL|UNVERIFIED|cliente|sin escucha controlada|Mejorar|Audio|3|
|Guardar posición del jugador|schema/engine|MISSING|MISSING|—|solo zona de agente|Crear|Citizen|2|
|Persistencia compartida del mundo|server/Postgres|PARTIAL|PARTIAL|SQL|copia legible, falta ciclo HTTP|Adaptar|Storage|1|
|Moderación mediante reportes|server/SQL|PARTIAL|PARTIAL|JSON|sin flujo administrativo integral|Adaptar|Authority|2|
