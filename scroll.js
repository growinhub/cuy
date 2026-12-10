// El navegador sigue siendo el dueño de la posición, el historial y los gestos.
// Solo interpolamos las ráfagas de la rueda que llegan a saltos.
function createWheelMotion(reduced) {
  let target = 0, position = 0, velocity = 0, active = false
  let previousInput = -Infinity, discrete = false, direction = 0
  let limit = 0

  function stop() {
    active = false
    velocity = 0
    previousInput = -Infinity
  }

  function measure(maximum) {
    limit = Math.max(0, maximum)
    if (active) target = Math.min(target, limit)
  }

  function wheel(e) {
    if (e.defaultPrevented || !e.cancelable || reduced.matches ||
        e.ctrlKey || e.metaKey || e.shiftKey || e.altKey ||
        document.querySelector('dialog[open]') ||
        e.target.closest?.('select,textarea,input,[contenteditable],dialog')) {
      stop()
      return
    }

    const mode = e.deltaMode
    const dy = e.deltaY
    if (!dy || Math.abs(e.deltaX) >= Math.abs(dy)) {
      stop()
      return
    }

    // Los paneles táctiles suelen empezar con deltas pequeños de alta frecuencia.
    // Mantener la decisión hasta el final evita cambiar de modo a mitad del gesto.
    const now = performance.now()
    if (now - previousInput > 160) {
      discrete = mode !== 0 || (Math.abs(dy) >= 40 && !e.deltaX)
    }
    previousInput = now
    if (!discrete) {
      active = false
      return
    }

    const y = window.scrollY
    const sign = Math.sign(dy)
    if (!active || sign !== direction || Math.abs(y - position) > 1.5) {
      target = position = y
      velocity = 0
    }
    direction = sign
    const pixels = dy * (mode === 1 ? 18 : mode === 2 ? innerHeight * .9 : 1)
    target = Math.max(0, Math.min(limit, target + pixels))
    if (target === y) {
      stop()
      return
    }
    e.preventDefault()
    active = true
  }

  function advance(dt, y) {
    if (!active) return y
    // Detener la inercia si el navegador o el usuario se han movido por otra vía.
    if (Math.abs(y - position) > 1.5 || reduced.matches) {
      stop()
      return y
    }
    // Solución exacta del amortiguador crítico, independiente de los Hz del monitor.
    const rate = 21
    const delta = position - target
    const slope = velocity + rate * delta
    const decay = Math.exp(-rate * dt)
    position = target + (delta + slope * dt) * decay
    velocity = (velocity - rate * slope * dt) * decay
    if (Math.abs(position - target) < .35) {
      position = target
      active = false
    }
    window.scrollTo({top: position, behavior: 'instant'})
    return position
  }

  window.addEventListener('wheel', wheel, {passive: false})
  for (const type of ['pointerdown','touchstart','keydown','click','hashchange',
                     'popstate','pagehide','blur','focusin']) {
    window.addEventListener(type, stop, {passive: true, capture: true})
  }
  document.addEventListener('visibilitychange', stop)
  reduced.addEventListener('change', stop)
  return {advance, measure}
}
