# ARCHITECTURE AS IS · WORLDZERO 01

19 diciembre 2026 · [Agentopia a4c7004](https://github.com/coki101/Agentopia/tree/a4c700458e2aaf73e7073aa86e19b89a7458923e) · Horas UTC

React 19.2.4 y Vite 7 en package.json. index.html monta src/main.tsx. / sirve Home y /app enruta por fragmento de 0 a 13. Estado local con hooks, calidad en localStorage, recibo en sessionStorage. Genesis.tsx gestiona mundo, cámaras e inspector. Details.tsx agrupa directorio, memoria, cronología y estadísticas. Access.tsx y Payment.tsx separan login y envío. Formularios React, mensajes de fallo y reintentos por sondeo. Faltan etiquetas persistentes en varios campos y una alternativa de teclado equivalente al canvas.

|Ruta|Uso y dependencia|
|---|---|
|GET / y /app|Fastify, dist e index.html|
|GET /health|SELECT 1. No acredita inferencia ni RPC|
|GET /mint|Consulta un mint de configuración en Mainnet|
|GET /intelligence|Disponibilidad del modelo y proveedores|
|POST /access|Login, perfil, consulta RPC, memoria y planes|
|POST /state|Lectura y comandos bajo bloqueo de la fila mundial|

Fastify 5, postgres 3.4.7 con máximo cuatro conexiones y tsx server.ts. Sondeo cada 10 s, sin canal SSE o WebSocket en esas rutas. Ticks y MiniLM cada minuto, planificador opcional cada 15. Manejo de errores con estados HTTP y avisos al usuario. Render agentopia-genesis usa Node 22.22.0, npm install && npm test && npm run build. Variables presentes por nombre: AI_MODEL, DATABASE_URL, NEON_AI_GATEWAY_BASE_URL, NEON_AI_GATEWAY_TOKEN, NODE_VERSION. SOLANA_RPC y ALLOW_PAID_AI no figuran en la lista. No se leyeron valores privados para el informe. agentopia-visual-qa es un sitio estático separado con datos de prueba. No se detectaron otros servicios por nombre Agentopia.
