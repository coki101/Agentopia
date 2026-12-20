# Recursos de la fase 03

Los archivos de ejecución están en public. El [concepto](concept.jpg) fue generado para esta propuesta y queda fuera de la interfaz. Ninguna captura se utiliza como textura.

| Ruta | Procedencia y formato |
| --- | --- |
| wz.svg, aureon.svg, flag.svg | Vectores originales editables. El primero es también el favicon transparente. |
| orbit/worldzero.glb, orbit/aureon.glb | Modelos propios con biseles y materiales metal/roughness. Regenerar con `node tools/emblems.mjs` en Node 24. |
| orbit/surface.webp, orbit/surface-lite.webp | Albedo ficticio generado para el proyecto, 1774×887 y 900×450. Original de Biblioteca «Textura satelital de planeta ficticio.png». |
| orbit/weather-2048.webp, orbit/weather-1024.webp, orbit/stars.svg | Nubes, luces, relieve y estrellas procedurales. `node tools/orbit.mjs` requiere ImageMagick convert. |
| orbit/capital.webp, orbit/frontier.webp | 1200×800 y 1200×600. Derivados de los originales «Aureon City y la aguja dorada.png» y «Amanecer sobre un fiordo glacial.png». |
| orbit/share.jpg, orbit/trade.svg | Arte social 1200×630 y rutas económicas vectoriales ilustrativas. |
| src/landing/Landing.tsx | Pictogramas SVG de línea creados para la aplicación. |

Arte raster original generado con OpenAI para el proyecto, sujeto a las condiciones del servicio. No se asigna una licencia abierta a la obra del propietario. Michroma y Manrope se distribuyen mediante Fontsource bajo SIL OFL. Three.js y GLTFExporter/Loader se usan bajo MIT. Mantener los avisos de licencia de las distribuciones. Se conserva la resolución útil de los originales, sin reescalado publicitario a 4K. Los modelos GLB son independientes de los SVG y se renderizan bajo demanda como insignias estáticas.
