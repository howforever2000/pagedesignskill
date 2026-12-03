import { onBeforeUnmount, onMounted, ref, type Ref } from 'vue'

/* ============================================================
   液态玻璃的运行时支持：能力检测 + 指针光斑 + 按压进度
   ------------------------------------------------------------
   设计原则：
   1. 折射是"渐进增强"。检测不到就退回 blur + 边光，界面照样成立。
   2. 指针位置只写 CSS 变量，位移计算交给合成器，不在 JS 里做布局。
   3. 减少动态 / 触屏不跟随指针（CSS 里已屏蔽光斑，这里也不再挂监听）。
   ============================================================ */

let backdropCache: boolean | null = null
let urlCache: boolean | null = null

/** 是否支持 backdrop-filter（Chromium / Safari / WebView2 都支持） */
export function supportsBackdropFilter() {
  if (backdropCache !== null) return backdropCache
  backdropCache = typeof CSS !== 'undefined' && (
    CSS.supports('backdrop-filter', 'blur(1px)') ||
    CSS.supports('-webkit-backdrop-filter', 'blur(1px)')
  )
  return backdropCache
}

/**
 * 是否支持把 SVG 滤镜用于 backdrop-filter（真折射的前提）。
 * 说明：部分浏览器 CSS.supports 会返回 true 但实际静默忽略，
 * 所以组件允许用 refract={false} 手动关掉，或 refract="auto" 走这里判断。
 */
export function supportsBackdropUrlFilter() {
  if (urlCache !== null) return urlCache
  urlCache = typeof CSS !== 'undefined' && (
    CSS.supports('backdrop-filter', 'url(#lg-refract)') ||
    CSS.supports('-webkit-backdrop-filter', 'url(#lg-refract)')
  )
  return urlCache
}

/** 用户是否要求降低透明度（此时玻璃退成实色，折射无意义） */
export function prefersReducedTransparency() {
  return typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-transparency: reduce)').matches
}

export interface LiquidGlassOptions {
  /** true 强制开、false 强制关、'auto' 按能力检测（默认） */
  refract?: boolean | 'auto'
  /** 是否监听指针（默认 true；纯展示型面板可关掉省事件） */
  interactive?: boolean
}

export function useLiquidGlass(el: Ref<HTMLElement | null>, options: LiquidGlassOptions = {}) {
  const wantsRefract = options.refract ?? 'auto'
  const refract = ref(false)
  const pressed = ref(false)

  const canTrackPointer = () => {
    if (typeof window === 'undefined') return false
    return window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  }

  let raf = 0
  let pending: { x: number; y: number } | null = null

  function flush() {
    raf = 0
    const node = el.value
    if (!node || !pending) return
    node.style.setProperty('--lg-px', `${pending.x}%`)
    node.style.setProperty('--lg-py', `${pending.y}%`)
    pending = null
  }

  function onMove(event: PointerEvent) {
    const node = el.value
    if (!node) return
    const rect = node.getBoundingClientRect()
    if (!rect.width || !rect.height) return
    pending = {
      x: ((event.clientX - rect.left) / rect.width) * 100,
      y: ((event.clientY - rect.top) / rect.height) * 100,
    }
    if (!raf) raf = requestAnimationFrame(flush)
  }

  function onEnter() {
    el.value?.style.setProperty('--lg-glow', '.45')
  }
  function onLeave() {
    el.value?.style.setProperty('--lg-glow', '0')
    release()
  }
  function press() {
    pressed.value = true
  }
  function release() {
    pressed.value = false
  }
  function onKeyDown(event: KeyboardEvent) {
    if (event.key === ' ' || event.key === 'Enter') press()
  }
  function onKeyUp(event: KeyboardEvent) {
    if (event.key === ' ' || event.key === 'Enter') release()
  }

  const track = options.interactive !== false
  // 只有真正有指针（鼠标/触控板）且未要求减少动态时才跟指针；触屏靠 CSS 屏蔽光斑
  const trackPointer = track && canTrackPointer()

  onMounted(() => {
    refract.value = wantsRefract === 'auto'
      ? supportsBackdropFilter() && supportsBackdropUrlFilter() && !prefersReducedTransparency()
      : Boolean(wantsRefract)

    const node = el.value
    if (!node || !track) return
    if (trackPointer) {
      node.addEventListener('pointerenter', onEnter)
      node.addEventListener('pointerleave', onLeave)
      node.addEventListener('pointermove', onMove, { passive: true })
    }
    node.addEventListener('pointerdown', press)
    node.addEventListener('pointerup', release)
    node.addEventListener('pointercancel', release)
    node.addEventListener('keydown', onKeyDown)
    node.addEventListener('keyup', onKeyUp)
  })

  onBeforeUnmount(() => {
    if (raf) cancelAnimationFrame(raf)
    const node = el.value
    if (!node) return
    node.removeEventListener('pointerenter', onEnter)
    node.removeEventListener('pointerleave', onLeave)
    node.removeEventListener('pointermove', onMove)
    node.removeEventListener('pointerdown', press)
    node.removeEventListener('pointerup', release)
    node.removeEventListener('pointercancel', release)
    node.removeEventListener('keydown', onKeyDown)
    node.removeEventListener('keyup', onKeyUp)
  })

  return { refract, pressed }
}
