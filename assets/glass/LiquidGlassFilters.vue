<script setup lang="ts">
/* ============================================================
   液态玻璃滤镜宿主：整段内联 SVG。
   在 App.vue / AppShell.vue 里挂一次即可，全站共用 #lg-refract。

   为什么必须内联：backdrop-filter 引用外链 SVG 的滤镜 id
   在多数浏览器里会静默失效（背景不扭折，也不报错）。

   减少动态 / 降低透明度时整块隐藏，避免无谓的滤镜计算。
   ============================================================ */
</script>

<template>
  <svg
    class="liquid-filters"
    xmlns="http://www.w3.org/2000/svg"
    width="0"
    height="0"
    aria-hidden="true"
    focusable="false"
    style="position: absolute; width: 0; height: 0; overflow: hidden; pointer-events: none"
  >
    <defs>
      <filter id="lg-refract" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.008 0.014" numOctaves="2" seed="7" result="noise" />
        <feDisplacementMap in="SourceGraphic" in2="noise" scale="7" xChannelSelector="R" yChannelSelector="G" />
      </filter>

      <filter id="lg-refract-strong" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.005 0.009" numOctaves="2" seed="11" result="noise" />
        <feDisplacementMap in="SourceGraphic" in2="noise" scale="15" xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </defs>
  </svg>
</template>
