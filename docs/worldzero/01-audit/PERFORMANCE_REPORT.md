# PERFORMANCE REPORT · WORLDZERO 01

19 diciembre 2026 · [Agentopia a4c7004](https://github.com/coki101/Agentopia/tree/a4c700458e2aaf73e7073aa86e19b89a7458923e) · Horas UTC

## Evidencia del despliegue existente

Render agentopia-genesis, dep-dcj77um1egvs739csv2g. Vite completó en 7,13 s. Tallas de salida redondeadas en kB.

|Activo|Bruto|gzip disponible|
|---|---:|---:|
|JS principal|804,69|221,83|
|CSS|24,94|9,57|
|Payment|51,08|—|
|web3|189,35|—|
|Transformers|866,75|—|
|WASM|21596,02|5087,10|

Los fragmentos opcionales no se deben sumar como descarga inicial. Medir cascada fría, separar dependencias por ruta y conservar carga diferida de inferencia. No se midieron LCP, INP, CLS, memoria del navegador, navegación, consola ni tiempos individuales de texturas o pesos en este SHA.

Render 12:12–12:20, nueve muestras por serie a un minuto. CPU 0,003838–0,018316 unidades CPU y memoria 201986050–208027650 bytes. Sin muestras de latencia. La ventana no representa una carga controlada. Sin tasa de errores, percentiles SQL ni concurrencia medidos. Cuatro conexiones máximas y bloqueo de la misma fila para sondeo cada diez segundos condicionan la escala.

## Motor aislado

Windows, AMD Ryzen 5 5500U, Node 22.13.1. Una muestra por tamaño en orden ascendente, sin navegador, SQL, red o inferencia. Medición de advance con performance.now. Heap del proceso en el punto de muestreo, no máximo. La diferencia entre 12 y 15 no permite inferir una mejora.

|Agentes|1440 ticks en ms|Caracteres JSON|Heap bytes|
|---:|---:|---:|---:|
|12|310,52|42976|7038176|
|15|149,99|51234|9034096|
|100|1395,56|353442|18627984|

Reproducción desde la raíz con Node en modo módulo

```js
import {genesis,agent,advance} from './engine.mjs'
for (const n of [12,15,100]) {
  const w=genesis(0)
  while(w.agents.length<n) w.agents.push(agent('X'+w.agents.length,0))
  const start=performance.now()
  advance(w,1440)
  console.log(n,performance.now()-start,JSON.stringify(w).length,process.memoryUsage().heapUsed)
}
```

## WebGL

City limita DPR por calidad a 2, 1,45, 1 o 0,72 y aplica escala adaptativa. Hay instancias de troncos, hojas y postes. El reflejo planar y el postprocesado añaden pasadas. El indicador estático de 0,45 en Vista del ensayo anterior no mide FPS de la escena. Pendientes draw calls, triángulos, memoria de texturas, latencia de animación y tiempos GPU. Registrar renderer.info por cuadro y percentiles en equipo identificado con calidad fija. Sin motor de conducción en base para medir físicas.
