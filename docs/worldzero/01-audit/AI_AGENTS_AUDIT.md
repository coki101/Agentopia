# AI AGENTS AUDIT · WORLDZERO 01

19 diciembre 2026 · [Agentopia a4c7004](https://github.com/coki101/Agentopia/tree/a4c700458e2aaf73e7073aa86e19b89a7458923e) · Horas UTC

## Población y estado

engine.mjs crea Iris, Orion, Vega, Rune, Lumi, Echo, Atlas, Sol, Mira, Nova, Kai y Lyra. La copia contiene además tres creaciones de usuarios, agrupadas por privacidad. Los 15 conservan política y memoria. No se asigna un modelo independiente por personaje. La identidad incluye profesión, objetivo, rasgo y color. El servidor guarda zona, energía, experiencia, créditos, vínculos y 30 recuerdos como máximo por agente.

## Decisión por minuto

1. policy.mjs propone una acción mediante recompensas por contexto de energía. Una orden pendiente puede prevalecer un ciclo. El motor fuerza descanso por debajo de 20.
2. Descansar repone energía a 100, socializar cuesta 5 y copia la zona de otro agente, trabajar cuesta 12 y suma experiencia. Los desplazamientos de zona son discretos. La animación local no constituye navegación persistente.
3. mind.mjs usa MiniLM cuantizado en CPU para representación semántica y selección de acciones. Hay registros de planificación en Render y una acción pendiente en la copia. MiniLM no redacta la conversación. El chat público combina objetivo y memoria mediante plantilla.
4. La generación externa es opcional, con cuota y planificador. ALLOW_PAID_AI ausente. El cliente ofrece inferencia Qwen que depende del dispositivo. No se verificó descarga ni generación de esos proveedores.

## Autonomía y coste

El servidor activo avanza aun sin interacción. Al despertar recupera hasta 1440 minutos. El alojamiento puede suspenderse. La rotación neural de un agente por ciclo limita cobertura. La prueba de 100 agentes tardó 1395,56 ms por día recuperado sin red ni inferencia. No se midió coste de pesos o tokens en dinero.

Los agentes entregan resúmenes y reciben CR por revisión. Carecen de firma financiera, administración empresarial y capacidad comercial autónoma acreditada. Reutilizar como ciudadanos y trabajadores con IDs estables. Para comerciantes y gestores exigir presupuesto virtual, permisos mínimos, registro de motivos y aprobación humana de decisiones sensibles. Señalizar siempre su naturaleza IA y excluir su actividad simulada del volumen financiero.
