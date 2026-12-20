# Recursos

> [Revisión gráfica posterior y mediciones de la escena](REALISM.md). El contenido que sigue corresponde a la versión previa a 24dcaeb.

[Referencia conceptual generada para esta fase](concept.png) con panorama, aérea, calle, noche y vuelo. Se conserva únicamente en documentación. Las capturas son de la escena ejecutada y no forman parte del motor.

* src/capital/architecture.mjs contiene perfiles originales editables en metros, biseles, retranqueos, cubiertas, pórticos, terrazas, hileras de cultivo, paneles, rotor, depósitos, grúas y las dos velas de la capital. 26 identificadores de tipología, con variantes y familias que comparten geometría. No se alcanzaron los objetivos orientativos de modelos únicos.
* src/capital/sectors.mjs agrupa geometría y prepara bolardos instanciados, cartelería y vehículos. El dron comparte una base de carrocería con el coche aéreo. El tráfico estacionado es decorativo.
* src/Model.ts reutiliza el personaje articulado de Agentopia. Vectores nacionales de fase 03. Materiales y relieve generados en src/capital/materials.mjs. No se han importado modelos sin licencia.
* Código y diseños originales bajo las condiciones del repositorio. Referencia raster generada con OpenAI bajo las condiciones del servicio. Three.js y React bajo MIT, Michroma y Manrope bajo SIL OFL. No se concede una licencia adicional sobre marcas.
