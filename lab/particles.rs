// Sin asignaciones por cuadro. El anfitrión reserva n registros alineados.
#![no_std]
#[panic_handler]
fn panic(_: &core::panic::PanicInfo) -> ! {
    core::arch::wasm32::unreachable()
}
#[unsafe(no_mangle)]
pub extern "C" fn ping(n: u32) -> u32 {
    n
}
#[unsafe(no_mangle)]
pub unsafe extern "C" fn step(ptr: *mut f64, n: usize, g: f64, spin: f64, dt: f64) {
    if n > 100_000 {
        return;
    }
    // Contrato del módulo privado: ptr referencia 4*n doubles exclusivos.
    let particles = unsafe { core::slice::from_raw_parts_mut(ptr, n * 4) };
    for p in particles.chunks_exact_mut(4) {
        let (x, y) = (p[0], p[1]);
        let force = g / (0.12 + x * x + y * y);
        p[2] -= (x * force + y * spin) * dt;
        p[3] += (x * spin - y * force) * dt;
        p[0] += p[2] * dt;
        p[1] += p[3] * dt;
    }
}
