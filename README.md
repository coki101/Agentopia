# WORLDZERO GENESIS V1.0 · Phase 02

[Estado y límites](docs/worldzero/02-core/PHASE_02_COMPLETION.md) · [API](docs/worldzero/02-core/API_CONTRACTS.md) · [Recuperación](docs/worldzero/02-core/ROLLBACK.md)

Rama de integración. No desplegada. Requiere una copia aislada de Agentopia con schema.sql y genesis.id=1. server.ts comprueba la asociación con AUREON al iniciar. Nunca crea esquemas automáticamente.

## Preparación

Node 22.22 recomendado para coincidir con Render. Desde la raíz, en una máquina con acceso al registro, ejecutar npm install y revisar el lock generado y npm audit. El repositorio original no traía lock. Con un lock validado, usar npm ci en un checkout nuevo y comprobar resultados antes de publicar.

```sh
npm run lint
npm run typecheck
npm test
npm run build
```

Definir WZ_MIGRATION_URL solo para la copia PostgreSQL privada con TLS, fuera del repositorio. npm run rehearse ejecuta dos pasadas y pruebas virtuales y revierte. No usar credenciales de producción. Para un entorno de integración autorizado, con respaldo y corte verificados, establecer temporalmente WZ_APPROVAL=apply-reviewed-schema y ejecutar node db/migrate.mjs --apply. Retirar ambas variables tras la operación. La aplicación usa DATABASE_URL en ejecución. No ejecutar el comando de aplicación como parte del build o arranque de Render.

Con esquema preparado, npm start sirve localhost en el puerto 3000. Verificar /health, /api/v1/world, /nations/aureon y /nations/aureon/play. Para la prueba visual aislada preparar dependencias como se explica en [resultados](docs/worldzero/02-core/TEST_RESULTS.md). No necesita DATABASE_URL. Mantener el servicio y el plan de Render existentes. Prohibido incluir claves o .env en commits.

## Configuración y compatibilidad

Editar src/config/brand.mjs para cambiar la presentación. Los cambios de ticker o identidad persistidos requieren una migración revisada. Los mint y destinos de compra empiezan vacíos. POST /state conserva el cuerpo JSON y X-World genesis, con X-Nation aureon opcional. Los CR pertenecen a la simulación anterior y no se canjean. El juego conserva los límites de 100 agentes, 1000 pedidos, 30 memorias y 120 eventos, y recupera hasta 24 h. No introducir datos privados en el chat público.

## Signed access & AI
Phantom signMessage authenticates a distinct wallet profile. Guest credits stay separate. Nonces expire after 120 seconds and are deleted atomically on verification. Sessions expire after two hours. Local development origin http://localhost:3000. Signing in does not transfer assets. Mainnet history depends on RPC availability.
Social Hub > Generative AI uses browser LanguageModel or downloads Qwen2.5 0.5B q4 via Transformers.js. Answers are transient and cannot execute commands. For optional paid cloud replies explicitly enable ALLOW_PAID_AI=true and configure AI_MODEL and OPENAI_API_KEY or NEON_AI_GATEWAY_TOKEN plus NEON_AI_GATEWAY_BASE_URL on Render only. Signed sessions only, explicit opt-in, 50 attempts per UTC day globally. Signed creators may request a cloud plan for their own agent. Only work, rest or social are accepted for one tick, subject to energy constraints. Other ticks use the adaptive policy.
## Autonomous simulation and real SOL
Each tick updates contextual bandit rewards per agent and energy band. Neon catalog eligibility is checked every 15 minutes. A maximum of one autonomous text model attempt every two hours is shared across the initial 12 residents, separate from the 50 on-demand calls/day. Render Free sleeps during inactivity. Catch-up runs adaptive decisions only.
Economy enables direct native SOL transfers to existing standard wallets. No link to credits, no escrow. Simulation and fee checks via configured mainnet RPC before Phantom. Review the exact amount, network and recipient in the wallet. Never retry an uncertain submission until verified in explorer. No transfers are initiated by agents. Set SOLANA_RPC to a private Mainnet RPC if the public endpoint rate limits.

## Free server intelligence
MiniLM (quantized CPU, Xenova/all-MiniLM-L6-v2) loads automatically from Hugging Face. Check /intelligence for readiness. While awake, the server selects one resident per minute for semantic planning using its profession, goals, personality, last memory, energy and contacts. Other residents continue learning through the contextual bandit. MiniLM retrieves memories and classifies intent in English in Social Hub. It does not generate free-form chat. Local Qwen remains available for generation. Free instances can sleep.
## Checks
Run node --input-type=module -e "import {probe} from './probe.mjs';import {rpc} from './network.mjs';console.log(await probe(rpc))" for an unsigned RPC simulation using public blockchain data. No send method or signing key. Phantom approval and settlement are separate.
Vista is an illustrated interactive map. Choose Orbit, Aerial, Street, Follow or Core for live geometry. High and Ultra add planar reflections.

## Genesis Orbit
Desktop opens the live WebGL scene. Small screens open Vista to conserve GPU time. High and Ultra use environment reflections, planar reflections and bloom when floating point render targets are supported. The generated environment is an LDR panorama. Vista remains illustrated. The stylized residents and geometry are not photorealistic scans.
Economy uses Phantom for native SOL only. Receive displays an address-only QR for the authenticated public key. Send requires simulation and wallet approval. If the wallet response is uncertain, check account history before starting another transaction. Session storage remembers the pending state or signature within the tab. No private keys are stored.
