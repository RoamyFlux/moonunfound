# moonunfound · auditoría y resultados locales

La referencia es el commit 38e9e47. Se midieron la portada y la generación de la nebulosa antes de editar. Para las pruebas en Safari se reconstruyó esa misma revisión y se alternó con la versión nueva. La arquitectura sigue siendo Astro estático, TypeScript, CSS, Canvas 2D y Three.js bajo demanda. No se añadieron dependencias. El único acceso nuevo en la portada está dentro de Worlds.

## Carga y dibujo

| Medida | Original | Actual |
| --- | ---: | ---: |
| HTML y recursos directos de _astro en bytes | 285.335 | 280.479 |
| Mismos archivos comprimidos individualmente con gzip | 85.657 | 84.377 |
| Generación de la nebulosa en Node, mediana de 7 en ms | 89,83 | 82,62 |
| Safari local, mediana hasta load en ms | 185 | 117 |
| Mediana del peor intervalo incluido el arranque en ms | 201 | 133 |
| Mediana del peor intervalo tras el primer callback en ms | 60 | 63 |
| Mediana de callbacks del contenedor en 1,5 s | 41 | 43 |

La portada ahorra 4.856 bytes directos y 1.280 comprimidos. El inventario no incluye imágenes, audio, importaciones dinámicas ni cabeceras. El caso de Node crea un búfer RGBA sin GPU, omite un calentamiento y procesa los trabajos en cola sin esperar al refresco. El mayor bloque observado fue 5,91 ms. En la repetición la mediana total fue 85,58 ms y el máximo por bloque 4,94 ms. Los bytes RGBA finales coinciden por SHA-256. En pantalla el resultado aparece al terminar los 28 bloques y puede tardar más tiempo de reloj, especialmente a 30 Hz.

Safari de macOS, servidor local, iframe de 1180 × 650 y usuario que ya vio la intro. Se descartó el primer par de doce cargas alternadas y se usaron cinco por versión. El reloj del contenedor tomó el tiempo desde la inserción hasta load y los intervalos entre callbacks. Load puede llegar antes de que acaben los efectos diferidos. La mediana de carga cayó un 36,8 % en esta prueba. La dispersión es alta. Estos datos no miden LCP, FPS de GPU, consumo energético ni red de Vercel. El intervalo posterior al primer cuadro no mejoró.

Archivos de evidencia en esta carpeta — before.json, after.json, after-repeat.json y safari.csv.

## Auditoría por sistema

| Sistema | Hallazgo y decisión |
| --- | --- |
| Estructura | Astro 5.18.2 genera páginas estáticas. Sharp participa en la generación de imágenes. TypeScript 5.9 y Astro Check validan el código. La ruta Lab tiene su propio script. |
| Estrellas y nebulosa | El ruido en 1.000 × 650 píxeles concentraba trabajo al entrar. Se precalcula la onda por columna y se cede al navegador cada 24 filas. El lienzo de polvo de escritorio limita su superficie a 3,5 millones de píxeles, unos 14 MB de RGBA por copia. El fondo móvil sigue separado. |
| Eventos y clima | El cielo programa cometas y destellos con temporizadores y Web Animations. Al dejar de estar activo cancela efectos. El tinte usa un intervalo de un minuto. El clima de las escenas se mantiene local. No conviene invocar WASM para estos eventos esporádicos. |
| Planetas y navegación | Three.js 0.180.0 domina la descarga opcional de voyage, unos 471 KiB sin comprimir. Conserva el mapa 2D y pausa por visibilidad y Motion. En reposo apunta a 25 dibujos/s. Tras 12 intervalos lentos válidos baja la escala de 0,5 a 0,375 y se recupera tras 180 rápidos. Eso reduce hasta 43,75 % los píxeles del búfer en ese estado. No equivale a una medición de GPU. |
| Pixel art | Studio ya detiene el temporizador fuera de vista, en pausa o tras un diálogo. Pinta cada 90 o 180 ms según la lluvia. El taller se inicializa al entrar a Projects. Pixel mantiene su seguimiento de los planetas en el modo expandido para conservar saltos y regalos. |
| One Day Japan | El módulo de paisaje de unos 5,7 KiB y sus superficies de dibujo se crean al entrar en Horizon. Se conserva el panorama reutilizable de campo, afueras y ciudad. La primera visita puede requerir una petición adicional. Hay reintento si falla. |
| Ferrocarril | La vuelta dura 42 s. El límite nominal es 25 dibujos/s fuera y 20 dentro. Se suspende al ocultar la página o salir de la escena. El control accesible se actualiza solo si cambia la etiqueta. Se conservan el interior, lluvia, billete y controles manuales. |
| Audio | Los dos OGG y sus alternativas WAV suman unos 14 MiB en disco. Se mantienen la activación por gesto, el mezclador y la suspensión en segundo plano. No se incluyeron en el peso inicial ni se recodificaron. No se validó auditivamente la reproducción completa de ambas pistas. |
| Ciclos y memoria | La introducción y los viajes usan animación por cuadro. El laboratorio cancela el ciclo fuera del viewport, en pestaña oculta, en pausa y durante la comparación. El navegador puede conservar superficies, módulos y memoria hasta la recolección. |

## MoonCore

Node 26.15.1 en darwin arm64. En cada ronda se restableció la semilla 17. Los tres métodos usan Float64, gravedad 0,32, giro 0,001 y paso de 1/120 s. Tras 60 pasos de calentamiento, nueve rondas con orden rotativo procesan dos millones de actualizaciones cada una por motor. Son 2.000, 200 o 20 pasos según la cantidad. Se comprueba la igualdad byte a byte tras cada ronda. Las medianas incluyen la llamada al motor y excluyen siembra y dibujo.

| Partículas | TypeScript ms/paso | Rust ms/paso | Blood ms/paso | Estado TS en bytes | Memoria lineal por motor WASM en bytes |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 1.000 | 0,00265 | 0,00169 | 0,00122 | 32.000 | 1.114.112 |
| 10.000 | 0,02658 | 0,01583 | 0,01304 | 320.000 | 1.376.256 |
| 100.000 | 0,26003 | 0,16039 | 0,12318 | 3.200.000 | 4.259.840 |

| Motor | Bytes / gzip | Compilar módulo en ms | Crear motor en µs para 1k / 10k / 100k | Llamada ping en ns |
| --- | ---: | ---: | ---: | ---: |
| TypeScript | 376 / 197 | JS ya importado | 4,29 / 5,63 / 8,12 | 9,12 |
| Rust | 279 / 253 | 0,088 | 16,92 / 12,04 / 13,71 | 7,36 |
| Blood | 4.673 / 2.144 | 0,097 | 19,71 / 17,08 / 19,54 | 6,96 |

El tamaño JS corresponde al núcleo emitido en ES2022 sin comentarios, antes de minificar. Los binarios incluyen sus exportaciones. No se cuenta la interfaz compartida. La memoria mide la capacidad del búfer accesible, excluye heap de JS, memoria residente, GPU y código JIT. La creación incluye reserva e instancia y excluye la inicialización de coordenadas. La compilación WASM fue una observación por módulo. Ping es la mediana de nueve lotes de un millón de llamadas identidad con suma verificada. Incluye bucle y optimizaciones del JIT. No se puede aislar el coste puro de cruzar la frontera restando estos resultados.

En la segunda ejecución con 100.000 partículas se obtuvieron 0,280 / 0,174 / 0,129 ms respectivamente. Los JSON bench.json y bench-repeat.json contienen las muestras. En Safari, Compare engines con 1.000 dio 0,0035 / 0,0020 / 0,0015 ms en una ejecución. El botón usa cinco lotes y un calentamiento de 30 pasos con parámetros fijos independientemente de los controles. No mezcles sus resultados con Node.

**Decisión.** Blood ahorró unos 0,137 ms de física por paso a 100.000 partículas en Node. La portada no ejecuta esa simulación. Se mantienen los dos módulos exclusivamente en el laboratorio. Antes de migrar otra función, medir su coste completo con dibujo, dispositivos de gama baja y ahorro activo. Priorizar perfiles de Three.js y composición del cielo en Safari Web Inspector. Para evaluar batería repetir el mismo recorrido con brillo y condiciones térmicas estables y registrar energía con Instruments.

## Reproducción

Desde la raíz del proyecto con las dependencias instaladas y Node 26, ejecuta lo siguiente.

```sh
npm run check
npm test
npm run build
npm run audit:home
npm run bench
npm run test:browser
```

El último comando necesita Python 3, Git y el commit de referencia local. Compila ambas versiones, sirve una copia temporal en 127.0.0.1 puerto 4323 y permite abrir /frames.html y /phone-proof.html por separado. Mantén la pestaña en primer plano hasta finished. Para la primera ruta visita la portada antes y completa la intro. Para recalcular el JSON inicial ejecuta scripts/audit.mjs desde la raíz de una copia compilada de 38e9e47 mediante la ruta absoluta del script actual. El script importa cosmos.ts del directorio de trabajo.

La validación final pasó Astro Check, build, vista offline y diez pruebas Node. Safari completó 92 comprobaciones en primer plano en 12 tamaños de 320 × 568 a 1440 × 900. El arnés de disposición usa una copia con almacenamiento aislado y preferencias controladas. Una primera pasada con cambios de pestaña falló en el saludo tras recarga. La repetición en primer plano pasó. Se revisaron visualmente la portada y Lab en escritorio y a 375 × 812 en Safari. Quedan pendientes Chrome, Firefox, un teléfono físico, el consumo real y Vercel. No hubo publicación.

[Guía para estudiar y modificar MoonCore](MoonCore.md)
