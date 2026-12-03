# 03 · 材质：四种玻璃 + 槽

> 文件：`assets/styles/materials.css`（全文 2.7KB）
> 一句话：**差别只靠「背景不透明度 + 模糊 + 饱和度 + 白边强度」拉开，不换颜色。**

## 1. 四配方 + 槽（逐字原文，可直接用）

```css
/* 1. 导航轨：几乎实色的浅面，只留一点通透 */
.m-rail {
  background: var(--rail-bg);
  backdrop-filter: blur(22px);
  -webkit-backdrop-filter: blur(22px);
}

/* 2. 高亮玻璃块（导航选中、分段滑块、次级按钮）：白边最亮的一块 */
.m-pill {
  border: 1px solid var(--glass-line);
  background: var(--pill-bg);
  box-shadow: var(--e2), var(--edge-strong), var(--pill-inset);
  backdrop-filter: blur(22px) saturate(1.18);
  -webkit-backdrop-filter: blur(22px) saturate(1.18);
}

/* 3. 浮层（下拉、命令面板、气泡、提示）：模糊最重，压住底下的一切 */
.m-float {
  border: 1px solid var(--glass-line);
  background: var(--float-bg);
  box-shadow: var(--e3), var(--float-inset);
  backdrop-filter: blur(28px) saturate(1.08);
  -webkit-backdrop-filter: blur(28px) saturate(1.08);
}

/* 4. 阅读面（卡片、表格容器、弹窗）：浅色态关掉 backdrop-filter，接近实色 */
.m-surface {
  border: 1px solid var(--line-strong);
  background: var(--surface);
  box-shadow: var(--edge), var(--e1);
}

/* 槽：被滑块滑过的底，几乎无模糊，只有一道内高光，显得凹下去 */
.m-groove {
  border: 1px solid var(--glass-line-soft);
  background: var(--groove-bg);
  box-shadow: var(--groove-inset);
}
```

配套底色（在 `tokens.css`）：

```css
--rail-bg:   rgba(250,251,250,.92);
--pill-bg:   linear-gradient(145deg, rgba(255,255,255,.93), rgba(246,251,249,.62));
--pill-inset: inset 0 -1px 0 rgba(105,122,128,.08);
--float-bg:  rgba(246,248,247,.86);
--float-inset: inset 0 0 0 1px rgba(120,132,135,.13), inset 0 1px 0 rgba(255,255,255,.72);
--surface:   linear-gradient(145deg, rgba(255,255,255,.97), rgba(249,252,251,.93));
--groove-bg: rgba(225,231,229,.5);
--groove-inset: inset 0 1px 0 rgba(255,255,255,.46);
```

## 2. 选材质的决策顺序

```
这块东西是……
├─ 一直在那儿、给人当方向标 ──────────── .m-rail      （无描边、无阴影、22px 模糊）
├─ 被"举起"的选择：当前项、分段滑块 ───── .m-pill      （白边最亮 + e2 + 底部内阴影）
├─ 压住底下一片内容的浮层：下拉、命令面板 ─ .m-float    （28px 模糊 + e3 + 内外双描边）
├─ 给人长时间读的：表格、卡片、弹窗 ────── .m-surface   （无模糊，靠 white 渐变 + e1）
└─ 被滑过/被填的凹槽：分段底座、导入列表 ── .m-groove   （内高光 + 灰底）
```

**关键判断**：`m-pill` 的数量 = 一屏里的"选择焦点"数量，通常 1–3 个（导航当前项、分段当前项、次级主按钮）。一屏出现 8 个玻璃胶囊，层级就死了。

## 3. 容器级指针光（材质，不是可点承诺）

```css
.m-glow { --px: 50%; --py: 50%; position: relative; isolation: isolate; }
.m-glow > .glow-layer {
  position: absolute; inset: 0; z-index: 0; border-radius: inherit;
  pointer-events: none; opacity: 0;
  background: radial-gradient(circle 120px at var(--px) var(--py),
              rgba(255,255,255,.9), rgba(130,221,45,.08) 42%, transparent 72%);
  mix-blend-mode: screen;
  transition: opacity .28s ease;
}
@media (hover: hover) { .m-glow:hover > .glow-layer { opacity: .72; } }
```

三条纪律：

1. **坐标写在叶子容器自身**（`--px/--py` on `.m-glow`），不要在祖先上算坐标再下传——多个 `.m-glow` 嵌套会互相打架。
2. 光斑 `pointer-events: none`，**不改变可点区域**；它表达"这里有材质"，不表达"这里能点"。
3. 只补间 `opacity`，不补间 `--px/--py`（未注册的属性补间会跳）。

## 4. 降级（必须写）

```css
@media (prefers-reduced-transparency: reduce) {
  .m-rail, .m-pill, .m-float { backdrop-filter: none; -webkit-backdrop-filter: none; }
  .m-float { background: var(--surface-solid); }
  .m-rail  { background: var(--surface-solid); }
}
@media (pointer: coarse), (prefers-reduced-motion: reduce) {
  .m-glow > .glow-layer { display: none; }
}
```

再加上全局 `@media (prefers-reduced-motion: reduce)` 的 `.01ms` 全局降级（在 `base.css`）。**玻璃失明测试**：把 `backdrop-filter` 全关掉，界面必须依然层级分明——如果关掉后一片糊，说明你在用模糊掩盖层级问题。

## 5. 由四配方派生的四个标准场景

### 5.1 导航滑动玻璃块（一块材质滑，标签不动）

```css
.nav-thumb {
  position: absolute; left: 12px; right: 12px; top: 0; height: 38px;
  border-radius: var(--r-sm); z-index: 0; pointer-events: none;
  animation: fade-in .24s ease both;
}
.nav-item { position: relative; z-index: 1; height: 38px; ... }
```

```ts
// Sidebar.vue：glass 块用 GSAP 追随当前项，容器尺寸变化用 ResizeObserver 立即归位
function sync(instant = false) {
  const target = nav.value?.querySelector<HTMLElement>('.nav-item.is-active') ?? null
  slideThumb(thumb.value, target, 'y', instant)
}
```

要点：**滑块是独立 DOM 节点**（`.nav-thumb.m-pill`），不是给 `.nav-item` 加背景。这样"材质在动、文字不动"，是这套导航高级感的来源。

### 5.2 顶栏凝结层（滚动后出现，不补间 backdrop-filter）

```css
.topbar::before {
  content: ""; position: absolute; inset: 0; z-index: -1; pointer-events: none;
  opacity: 0; background: var(--rail-bg);
  box-shadow: 0 1px 0 var(--line-strong), 0 10px 26px rgba(var(--shade), .07);
  transition: opacity .3s ease;
}
.workspace.is-scrolled .topbar::before { opacity: 1; }
```

```ts
function onContentScroll() {
  const next = (content.value?.scrollTop ?? 0) > 8
  if (next !== scrolled.value) scrolled.value = next
}
```

**只补间 opacity**。补间 `backdrop-filter` 会每帧重算模糊，滚动直接掉帧。

### 5.3 全幅画布（图谱舞台 / 组织画布 / 看板底）

```css
.canvas-surface {
  background:
    radial-gradient(60% 50% at 18% 12%, var(--ambient-a), transparent 70%),
    radial-gradient(50% 45% at 85% 90%, var(--ambient-b), transparent 70%),
    var(--surface-solid);
  box-shadow: var(--edge), var(--e1);
}
.canvas-dots {
  position: absolute; inset: 0; pointer-events: none;
  background-image: radial-gradient(rgba(var(--shade), .14) 1px, transparent 1.2px);
  background-size: 22px 22px;
  mask-image: radial-gradient(80% 80% at 50% 50%, #000 40%, transparent 100%);
}
:root[data-theme="dark"] .canvas-dots {
  background-image: radial-gradient(rgba(255,255,255,.09) 1px, transparent 1.2px);
}
```

三件套：**两团静态漫射光（青柠 + 蓝，极淡）+ 22px 点阵（径向遮罩淡出边缘）+ 内高光**。光不参与动画，点阵不接指针。

### 5.4 深色玻璃浮条（批量操作 / 未保存变更共用）

```css
.float-bar {
  position: fixed; left: 50%; bottom: 28px; z-index: 140;
  display: flex; align-items: center; gap: 8px;
  max-width: calc(100vw - 32px);
  padding: 8px 8px 8px 18px; border-radius: 999px;
  translate: -50% 0;
  color: var(--plate-ink);
  border: 1px solid var(--plate-line);
  background: var(--plate-bg);
  box-shadow: var(--e3), inset 0 1px 0 rgba(255,255,255,.12);
  backdrop-filter: blur(20px) saturate(1.1);
  -webkit-backdrop-filter: blur(20px) saturate(1.1);
  font-size: 13px; white-space: nowrap;
}
```

它是**第五个配方**，但只在"悬浮于整页之上"这一件事上使用，且两态都深色——所以不破坏"四配方"秩序。同屏最多一条，`bottom: 28px`，`border-radius: 999px`，内容用 `--plate-*` 一族。

## 6. 液态玻璃（第五配方，可选）

上面四配方都是**磨砂玻璃**：靠大模糊把背景抹掉。如果确实需要"透镜"（背景被轻微扭曲、边缘有厚度、光斑跟手），
用第五配方 `.m-liquid` —— 代码与完整原理在 `assets/glass/` 与 `13-liquid-glass.md`。

```css
/* 与静态四配方的差异，看三个数就够 */
.m-pill   { backdrop-filter: blur(22px) saturate(1.18); }                 /* 磨砂：大模糊 */
.m-liquid { --lg-blur: 3px; --lg-saturate: 1.6; }                        /* 透镜：低模糊 */
.m-liquid.is-refract .m-liquid__refract {
  backdrop-filter: blur(var(--lg-blur)) saturate(var(--lg-saturate)) url(#lg-refract);  /* + 真位移 */
}
```

边界（写错就会“脏”）：

| 能用 | 不能用 |
| --- | --- |
| 导航当前项滑块、工具条、图标按钮、弹窗头、底部浮条 | 表格、正文、长列表、大面积容器（> 视口 25%） |
| 一屏 ≤ 3 块 | 液态叠液态 / 液态套 `.m-pill` |
| 照片上用 `.m-liquid--media`（tint .16） | 浅色画布上也用 .16（会脏）、彩色底上用 .52（会奶） |

## 7. 反模式

| 反模式 | 症状 | 改法 |
| --- | --- | --- |
| 表格 / 正文放在 `.m-float` 上 | 文字发虚、滚动掉帧、读不下去 | 换 `.m-surface` |
| 玻璃叠玻璃（浮层里再放 pill） | 模糊套模糊，边缘发亮一整片 | 内层用 `--hover-bg` / `--input-bg` 实色 |
| 用玻璃做 hover 背景 | 鼠标滑过时整片重算模糊，发烫 | hover 用 `var(--hover-bg)` |
| `backdrop-filter` 出现在动画属性里 | 滚动卡顿 | 只动 `opacity` / `transform` |
| 给 `m-pill` 再叠 `e3` | 阴影两层，像贴纸 | 材质自带阴影，不再加 |
| 忘写 `-webkit-` 前缀 | Safari / WebView 无玻璃 | 每条都成对写 |
