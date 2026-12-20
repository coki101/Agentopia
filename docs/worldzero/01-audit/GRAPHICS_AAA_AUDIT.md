# GRAPHICS AAA AUDIT · WORLDZERO 01

19 diciembre 2026 · [Agentopia a4c7004](https://github.com/coki101/Agentopia/tree/a4c700458e2aaf73e7073aa86e19b89a7458923e) · Horas UTC

## Dictamen

Existe un mundo Three.js 0.180 con geometría generada y un modo Vista ilustrado. La composición de Vista no permite atribuir su detalle al render interactivo. El estilo metálico con acentos cian y dorados y el punto focal de la torre se conservan. Falta demostrar continuidad visual a nivel de calle, escala humana, física y rendimiento sostenido.

|Recurso o sistema|Clasificación|Evidencia y siguiente intervención|
|---|---|---|
|Cámaras orbital y aérea|Reutilizable directamente|City.tsx, OrbitControls y transiciones. Mantener como modos de gestión|
|Vista, hero, paneles, retrato y atlas|Reutilizable con mejoras|[Dimensiones y blobs](LEGACY_INVENTORY.md). Conservar composición y comprobar nitidez en pantallas densas. Evitar ampliar el atlas para primeros planos|
|Manrope y Cinzel, iconos, emblemas|Reutilizable con mejoras|Jerarquía de título y paneles diferenciada. Revisar cuerpo pequeño, foco, contraste y consistencia a 16 px. Revisar identidad antes de renombrar|
|Torre, edificios, barrios y vegetación|Reutilizable con mejoras|City genera superficies y repite elementos con instancias. Medir escala en metros, densidad peatonal, oclusión y LOD por manzana|
|Materiales y entorno|Reutilizable con mejoras|Materiales con respuesta a luz, panorama harbour y vegetación con recorte alpha. Faltan evidencias de mapas PBR completos por superficie y desgaste a corta distancia|
|Luz, profundidad y efectos|Reutilizable con mejoras|Sombras PCF suaves de 1024 o 2048 en calidad alta, reflejo planar, bloom condicional y partículas de fuente. Ajustar coste de segunda cámara, exposición y estabilidad temporal|
|Personajes en primer plano|Requiere reconstrucción|Model.ts articula figuras procedimentales. Mantener lógica de pose y sustituir malla de primer plano con rig facial, manos, ropa, contacto del pie y transiciones|
|Vehículos de primer plano|Requiere reconstrucción|Tráfico decorativo. Para conducción faltan detalle de cabina, chasis físico y respuesta a impactos. Conservar tráfico de fondo|
|Sonido|Reutilizable con mejoras|Síntesis en Details. Comprobar mezcla, control de volumen y espacialización|
|Clima, día dinámico, interiores, cuerpo jugable y guardado de posición|No existe|Sin sistema demostrado en base. Street coloca la cámara a 1,65 y Follow sigue un agente. No acreditan primera o tercera persona controlable|
|Rendimiento GPU, derechos de redistribución|No verificable|Faltan perfilador en dispositivo y licencias individuales|

La rama visual cdc4f6e aporta evidencia separada de paseo, coche aéreo y dron. No se transfirió al diagnóstico de main. Probar aceleración, frenada, colisiones y retorno de cámara antes de adoptar código. No se añadieron recursos ni capturas como fondos.

## Criterio propuesto de mejora

Fijar un recorrido de 60 s de plaza a calle y vuelo, mismas semillas y cámaras, comparar tiempos de cuadro p50/p95 y memoria en móvil y escritorio. Validar escala contra puertas y una figura de referencia, transiciones sin saltos, profundidad atmosférica y continuidad de sombras. Aceptar cambios de arte solo con procedencia registrada y revisión a distancia de juego.
