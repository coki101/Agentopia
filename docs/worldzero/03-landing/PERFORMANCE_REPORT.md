# Rendimiento de laboratorio

Linux x64, Chromium 143.0.7499.0, SwiftShader sin GPU física, Playwright, DPR inicial 1, Fastify en loopback, build Vite 7.3.8, PostgreSQL local. Una navegación por tamaño en el mismo contexto en el orden de la tabla. Muestra corta tras esperar al marcador y 1,7 s adicionales. Tiempo de carga medido con loadEventEnd, que no espera al planeta. LCP y CLS observados con PerformanceObserver. FPS estimados mediante (frames − 1) / tiempo del renderer, intervalos medios de requestAnimationFrame. No son percentiles de campo.

| Pantalla | Carga ms | LCP ms | CLS | FPS | ms por cuadro |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1366×768 | 56 | 1600 | 0,0024 | 17,5 | 57,0 |
| 390×844 | 358 | 472 | 0,0020 | 56,6 | 17,7 |
| 768×1024 | 309 | 436 | 0,0064 | 32,7 | 30,6 |
| 1920×1080 | 274 | 392 | 0,0017 | 18,4 | 54,4 |
| 2560×1440 | 588 | 976 | 0,0008 | 13,2 | 75,6 |
| 3840×2160 | 775 | 1584 | 0,0011 | 6,7 | 148,8 |
| 3440×1440 | 1091 | 1252 | 0,0019 | 9,4 | 106,7 |

La esfera con Aureon requirió tres llamadas de dibujo, tres geometrías, dos texturas y 9.192 o 36.648 triángulos. La interfaz de memoria indicó exactamente 10.000.000 bytes en todos los ensayos, valor redondeado sin fiabilidad para evaluar fugas. No se midió VRAM real. El máximo de Event Timing durante interacción fue 656 ms y 560 ms al repetir el flujo. Es una señal de latencia elevada y no equivale a certificar INP. LCP y CLS cumplen los objetivos locales. No se acredita 60 FPS de escritorio ni INP ≤200 ms. Medir sesiones largas en dispositivos reales antes de aceptar.

Tamaños minificados / gzip en kB según Vite. Landing JS 11,42 / 4,27, CSS 12,93 / 4,23, órbita 7,55 / 3,95, Three.js 551,05 / 139,68. Three.js supera el aviso de 500 kB. El paquete de insignias se pide al abrir su ficha. Superficie y clima suman 1.232.722 bytes en escritorio o 303.210 en móvil. El juego y su inferencia se cargan por otra entrada.
