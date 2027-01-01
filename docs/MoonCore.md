# MoonCore · laboratorio de órbitas

En la portada abre **Worlds → Lab / MoonCore Playground** o navega a `/lab/`. Empieza con TypeScript. Cambiar de motor conserva el estado y cambiar la cantidad vuelve a sembrar la escena. Reset vuelve a colocar las partículas y conserva los controles. Con movimiento reducido, ahorro de batería o pausa guardada, pulsa Play. El enlace superior regresa a la portada.

## Preparar el entorno

Trabaja en la raíz del sitio. El proyecto MoonCore que ya existía en la Mac es independiente. Aquí los experimentos están en `lab/` y la integración en `src/lab/`. Se verificaron Node 26.15.1, macOS ARM64, rustc 1.100.1 y Blood 0.0.30. Los scripts de pruebas importan TypeScript directamente con Node. Los dos binarios ya están en `public/lab/`. Astro los copia sin ejecutar compiladores en Vercel.

```sh
npm ci
npm run dev
```

Usa la dirección HTTP que imprima Astro. La vista offline abierta como archivo puede bloquear fetch. TypeScript sigue disponible. Para regenerar los módulos, instala [Rust](https://www.rust-lang.org/) mediante rustup y coloca el ejecutable de [Blood 0.0.30 para macOS ARM64](https://github.com/anomalyco/blood/releases/tag/v0.0.30) en tu PATH tras verificar SHA256SUMS. Mantén su distribución completa. Para esta prueba usé un directorio temporal para Blood y una copia temporal de Rust con el destino añadido. Las herramientas adicionales no quedaron configuradas globalmente.

```sh
rustc -V
rustup target add wasm32-unknown-unknown
npm run wasm:rust
blood --version
blood guide ffi
BLOOD_WASM_LD="$PWD/scripts/wasm-ld.sh" npm run wasm:blood
npm test
npm run bench
npm run check
npm run build
```

En esta Mac faltaba wasm-ld. El script selecciona rust-lld de la distribución de Rust en modo wasm. Si ya tienes wasm-ld en PATH, basta con `npm run wasm:blood`. El script hace `blood load .` en el paquete de partículas y compila como cdylib. Si actualizas Blood, revisa su guía de FFI y vuelve a ejecutar las pruebas antes de sustituir el binario. La interfaz puede cambiar. [blood-web](https://github.com/anomalyco/blood-web) sirve de referencia, aquí solo se necesita una función matemática exportada. El DOM sigue a cargo de Astro y TypeScript.

## Sigue una partícula

1. En `src/lab/engine.ts`, seed arranca con 17. Para cada partícula elige un radio y ángulo, calcula una velocidad tangencial inicial y escribe cuatro números de 64 bits contiguos. Las posiciones de la segunda partícula están en los índices 4 y 5. Las velocidades están en 6 y 7.
2. En `src/lab/kernel.ts`, advance calcula la fuerza radial con un denominador que incluye 0,12 para evitar dividir entre cero. El giro agrega aceleración perpendicular. Es un modelo artístico. Con gravedad cero y giro cero la velocidad persiste y las partículas salen del encuadre. Reset las recupera.
3. Se aplica Euler semiimplícito. Primero actualizas la velocidad con aceleración por tiempo y luego la posición con la nueva velocidad por tiempo. Con x=1, y=0, velocidad cero, gravedad 0,32, giro cero y dt=0,01, la nueva velocidad horizontal es aproximadamente −0,002857 y x queda en 0,9999714.
4. En `src/lab/playground.ts`, tick convierte milisegundos a segundos, limita los saltos largos y multiplica por velocidad. draw inclina la proyección. Modificar esa inclinación solo altera la vista. La simulación procesa todos los registros y dibuja una muestra de hasta 10.000. Los FPS cuentan callbacks de la animación mientras está activa. El tiempo de física excluye draw y puede quedar por debajo de la resolución del reloj.

## Tres maneras de escribir el mismo paso

| Lenguaje | Qué aprender aquí | Dónde mirar |
| --- | --- | --- |
| TypeScript | El compilador comprueba tipos. El navegador ejecuta JavaScript y Float64Array da una vista de números sin un objeto por partícula. | src/lab/kernel.ts |
| Rust | Cada valor tiene dueño. Un préstamo mutable da acceso exclusivo temporal. El compilador comprueba los préstamos seguros sin recolector de basura. | lab/particles.rs |
| Blood | Los parámetros se prestan por defecto. mut permite escribir, el bucle lleva el índice como estado y continue entrega su valor siguiente. | lab/blood/src/particles.blood |

En Rust, `#![no_std]` permite usar core sin sistema operativo. `extern "C"` fija la interfaz externa y `#[unsafe(no_mangle)]` conserva el nombre exportado. El puntero que cruza la frontera carece de longitud. Antes de construir el slice mutable, el anfitrión debe garantizar alineación, espacio, validez y exclusividad. Ese es el contrato de la sección unsafe. Después, chunks_exact_mut(4) entrega un registro a la vez. No cambies el puntero desde JavaScript sin revisar estas condiciones.

En Blood, `namespace particles` agrupa el paquete. El manifiesto permite los símbolos step y ping. `@export("step")` expone la función y `mut p: [f64]` recibe un segmento mutable. El primer parámetro se representa con un puntero y la longitud en **números**, cuatro veces la cantidad de partículas. El índice avanza de cuatro en cuatro. El límite i + 3 evita registros incompletos.

## La frontera con WebAssembly

[WebAssembly](https://doc.rust-lang.org/rustc/platform-support/wasm32-unknown-unknown.html) es el formato binario que ambos compiladores generan para este destino. El navegador valida y compila cada módulo a demanda. Se guarda el módulo compilado y se crea una instancia con memoria propia por simulación. No hay imports del sistema ni acceso directo al documento.

Rust expone __heap_base. El anfitrión amplía la memoria en páginas de 65.536 bytes antes de crear la vista. Esto funciona porque este módulo no reserva memoria dinámica. Blood inicializa sus constructores y reserva con blood_alloc. Cada instancia de Blood realiza una reserva y se descarta completa al cambiar de simulación. Si reutilizas una instancia para más reservas, gestiona también blood_free y recrea las vistas tras memory.grow.

TypeScript usa Float64Array sobre memory.buffer. Hay una llamada a step por paso y ninguna copia del estado por cuadro. Cambiar de motor sí copia una vez. Si falla la descarga, compilación o creación de instancia, el selector regresa a TypeScript. El laboratorio se carga en su propia ruta para mantener la portada libre de estos costes.

## Ejercicios

1. Cambia la semilla a 42. Comprueba que Reset repite la nueva disposición y que los tres motores coinciden.
2. Escribe un caso de prueba con la partícula del ejemplo. Comprueba el resultado con tolerancia de 0,000001.
3. Cambia el término 0,12 a 0,2 en los tres pasos y en la velocidad inicial. Recompila y ejecuta las pruebas. Explica por qué cambia la órbita interior.
4. Agrega fricción proporcional a dt antes de actualizar la posición en los tres motores. Prueba primero con coeficiente cero. Conserva el orden de operaciones para comprobar igualdad exacta.
5. Compara con 100.000 partículas, reduce solo la cantidad dibujada a 2.000 y compara otra vez. Separa el cambio de FPS del tiempo de cálculo. Registra navegador, energía y resolución.

Consulta [el informe de rendimiento](Rendimiento.md) para interpretar los resultados y repetir las pruebas.
