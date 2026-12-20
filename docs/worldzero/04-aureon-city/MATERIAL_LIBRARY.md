# Luz y superficies

> [Revisión gráfica posterior y mediciones de la escena](REALISM.md). El contenido que sigue corresponde a la versión previa a 24dcaeb.

MeshStandardMaterial combina color de vértice, un mapa de fachada con carpinterías, textura de grano y relieve y un mapa de emisión de ventanas. Las texturas procedurales varían entre 256 y 1024 px según el perfil. El atlas de señales cercano mide 1536 × 768 por sector. La cubierta de vidrio tiene rugosidad 0,22 y metalicidad 0,37. Los sólidos comparten rugosidad 0,68 y metalicidad 0,16. La piedra, el pavimento, la madera y los acabados metálicos se diferencian principalmente por color y geometría. No hay un conjunto independiente de mapas 4K por material.

Reflexión ambiental PMREM, agua con reflejo aproximado, luz hemisférica, sol direccional, cielo por shader, niebla exponencial y mapeo tonal ACES. Las sombras se renuevan al cambiar de sector o de objetivo. La iluminación diurna y nocturna son opciones manuales. Las balizas no generan cientos de luces puntuales. Pendientes AO de pantalla, bloom selectivo, agua dinámica y clima.
