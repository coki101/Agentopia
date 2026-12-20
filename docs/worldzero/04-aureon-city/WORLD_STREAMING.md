# Carga espacial

El cliente pagina una única vez los datos de las cuatro colecciones y construye un Map por sector. La geometría cercana se reconstruye con fachadas, recursos de calle, señalización y vegetación. La lejana conserva los volúmenes principales. La vista global mantiene los 16 sectores. En desplazamiento a baja altura se liberan las celdas que exceden el radio configurado. No se descargan lotes de red en cada desplazamiento.

| Perfil | DPR máximo | Sombra | Textura | Detalle m | Radio m |
| --- | ---: | ---: | ---: | ---: | ---: |
| Ultra | 1,6 | 2048 | 1024 | 490 | 930 |
| High | 1,25 | 1024 | 512 | 350 | 770 |
| Medium | 1 | 512 | 512 | 275 | 620 |
| Low | 0,85 | 0 | 256 | 180 | 505 |
| Mobile | 1 | 0 | 256 | 158 | 440 |

El límite adicional de píxeles internos se ajusta al tamaño. Se procesa un sector por cuadro, primero el más próximo. Los materiales son compartidos. Cada descarga dispone geometrías y atlas propios. Three.js aplica descarte por frustum a los lotes agrupados. En reposo se evita redibujar excepto al animar el personaje. La prueba activa data-benchmark para forzar renderizado continuo. Sin WebGL o al perder contexto se mantiene la carta interactiva.
