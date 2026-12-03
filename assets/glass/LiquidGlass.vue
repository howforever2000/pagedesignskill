<script setup lang="ts">
import { computed, ref } from 'vue'
import { useLiquidGlass } from './useLiquidGlass'

/* ============================================================
   液态玻璃容器（珍珠玻璃系统的第五配方）
   ------------------------------------------------------------
     <LiquidGlass as="button" radius="var(--r-sm)" :aberration=".6" interactive>
       主操作
     </LiquidGlass>

   四层结构（顺序不可换）：
     __refract  唯一做 backdrop-filter 的层（blur → saturate → 位移折射）
     __edge     边缘透镜环（遮罩成环，只增亮画面边缘）
     __sheen    指针光斑（mix-blend-mode: screen，仅材质语义）
     content    前景，永远不参与滤镜，所以文字永远清晰

   红线：只用于小件（导航胶囊、工具条、弹窗头、图标按钮、浮条）。
        表格 / 正文 / 长列表继续用 .m-surface。
   ============================================================ */
const props = withDefaults(defineProps<{
  as?: string
  /** 圆角，推荐传令牌：var(--r-xs|sm|md|lg|xl) 或 999px */
  radius?: string
  /** 覆盖底色（照片上用 rgba(255,255,255,.16)） */
  tint?: string
  blur?: number
  saturate?: number
  /** 边缘环带厚度 */
  edge?: string
  /** 色散强度 0–1（小件建议 .5–.7，大件保持 0） */
  aberration?: number
  /** true 强制折射 / false 关闭 / 'auto' 按浏览器能力（默认） */
  refract?: boolean | 'auto'
  interactive?: boolean
  /** 放在照片或深色画布上 */
  media?: boolean
  /** 大尺寸面板：用更强的位移滤镜 */
  large?: boolean
}>(), {
  as: 'div',
  radius: 'var(--r-lg)',
  blur: 3,
  saturate: 1.6,
  edge: '12px',
  aberration: 0,
  refract: 'auto',
  interactive: false,
  media: false,
  large: false,
})

const el = ref<HTMLElement | null>(null)
const { refract, pressed } = useLiquidGlass(el, {
  refract: props.refract,
  interactive: props.interactive,
})

const style = computed<Record<string, string>>(() => ({
  '--lg-radius': props.radius,
  '--lg-blur': `${props.blur}px`,
  '--lg-saturate': String(props.saturate),
  '--lg-edge': props.edge,
  '--lg-aberration': String(props.aberration),
  ...(props.tint ? { '--lg-tint': props.tint } : {}),
}))
</script>

<template>
  <component
    :is="as"
    ref="el"
    class="m-liquid"
    :class="{
      'is-refract': refract,
      'is-interactive': interactive,
      'is-pressed': pressed,
      'is-aberrant': aberration > 0,
      'is-large': large,
      'm-liquid--media': media,
    }"
    :style="style"
  >
    <span class="m-liquid__refract" aria-hidden="true" />
    <span class="m-liquid__edge" aria-hidden="true" />
    <span class="m-liquid__sheen" aria-hidden="true" />
    <span class="m-liquid__content"><slot /></span>
  </component>
</template>

