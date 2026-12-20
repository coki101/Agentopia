# Aureon City · Revisión de materiales y detalle urbano

Ruta `/nations/aureon/city#ac-d06-b5`. Cambios en 24dcaeb y 5972205 sobre ef19d27. El visor de la capital es independiente del juego anterior. La rama de fase 04 no está publicada en Render.

## Biblioteca y reconstrucción

Cuatro imágenes originales generadas con OpenAI para la capital en [art/capital](../../../art/capital). El entorno costero ilumina y refleja el cielo en los materiales. Los otros tres mapas cubren vidrio, escaparates y arbolado. No se usaron recortes del concepto. Con Node 22.13.1 y las dependencias del lock instaladas, ejecutar `node tools/capital-textures.mjs` para regenerar los 13 WebP de public/capital. Los binarios ya están incluidos. El script usa sharp. Los nueve mapas de cada perfil incluyen cuatro imágenes en resolución completa (High y Ultra) o reducida, dos superficies con intensidad, rugosidad y oclusión empaquetadas en RGB, dos normales de suelo y una de agua.

Las fachadas tienen coordenadas UV adaptadas a sus dimensiones. Se añadieron coronas, pórticos, ventilación, mobiliario, detalles del atrio y espinas de Genesis Crown. El relieve exterior tiene normales suavizadas. La iluminación incluye reflejos del entorno, emisión nocturna, áreas de luz aditiva en las aceras y sombras de contacto aproximadas. El arbolado usa planos cruzados con transparencia recortada. Los grupos de personas son mallas estáticas instanciadas sin identidad ni actividad económica. Los sectores descargan la geometría y los buffers de instancias al salir de rango.

## Pruebas y alcance

En Windows, npm run build, npm run lint (51 archivos), npm run typecheck y npm test (44 de 44) completados. npm audit indicó cero alertas en esa ejecución. Chrome con AMD Radeon y ANGLE D3D11. Se revisaron visualmente panorámica, calle diurna y calle nocturna. Muestras parciales de la panorámica en High, con indicador de benchmark activo y resolución interna adaptativa.

| Ventana | FPS medios de la muestra | Relación de píxeles interna |
| --- | ---: | ---: |
| 1366 × 768 | 54,3 | 0,82 |
| 3840 × 2160 | 53,9 | 0,443 |
| 3440 × 1440 | 54,5 | 0,580 |
| 768 × 1024 | 60,1 | 1,00 |

El tamaño 4K corresponde a la ventana. La GPU dibujó aproximadamente 1701 × 957 píxeles internos. Las mediciones no garantizan la misma frecuencia en desplazamiento ni en móviles físicos.

Con PostgreSQL de pruebas y el servidor local de la fase 04 en 127.0.0.1:3000, ejecutar `npm run test:city` para generar las vistas en tmp/city. La prueba espera nueve mapas, comprueba los errores WebGL y captura también night-street. El entorno de ejecución se sustituyó durante la última validación. Se reconstruyeron los cambios de las pruebas y se verificó su sintaxis. No se recuperó la confirmación final del recorrido completo ni sus JPEG. Las imágenes de evidence corresponden al estado previo.

## Límites visuales

Siguen siendo visibles las repeticiones de las fachadas, las siluetas simplificadas del relieve y los peatones sin animación. Los reflejos usan el entorno y los escaparates no tienen interiores transitables. El nivel cinematográfico de la referencia queda pendiente. No se han modificado main, las cuentas, los pagos ni los servicios de producción.
