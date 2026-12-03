# 06 · 仪器化语汇（读数 / 铭牌 / 环比 / 刻度）

> 文件：`assets/styles/instruments.css` 前 176 行是纯"仪器"部分，后面是图表与版式（见 07/09）。
> 组件的设计意图写在每个 `.vue` 的注释里，一并抄过来。

## 0. 什么是"仪器化"

普通后台用"大数字 + 灰说明"表达数据；这套设计把数据当成**仪表盘上的读数**：

| 元素 | 表达的东西 | 反面（不要这样做） |
| --- | --- | --- |
| 显示级读数（`Metric` + `Odometer`） | 一个**值**，以及在变化 | 一堆同等大小的数字互相抢 |
| 规格铭牌（`SpecPlate`） | 一组**只读参数**，深色板压住 | 把一个页面的所有统计都塞进铭牌 |
| 环比胶囊（`DeltaPill`） | 与上一周期相比的**方向** | 用绿涨红跌表示好事/坏事（业务可能相反） |
| 刻度尺（`Ruler`） | **区间**与当前位置 | 当装饰花纹放在页面上 |
| 斜线填充（`--hatch`） | **范围 / 目标 / 慢 / 失败占比** | 当背景纹理 |
| 深色浮条（`.float-bar`） | **待提交的变更** | 当第三条导航 |

一句话：**这些元素每一个都回答"值是多少 / 在哪个区间 / 变了多少 / 还没提交什么"。答不出来就不该出现。**

## 1. 显示级读数

```css
.metric { display:flex; flex-direction:column; gap:8px; min-width:0; }
.metric-label { font-size:12px; font-weight:600; color: var(--ink-soft); }
.metric-figure { display:inline-flex; align-items:flex-start; gap:4px;
  font-weight:720; letter-spacing:-.045em; line-height:1; color: var(--ink); }
.metric-xl .metric-figure { font-size: var(--fs-display-xl); }   /* 56 主卡读数 */
.metric-l  .metric-figure { font-size: var(--fs-display-l); }    /* 40 侧块读数 */
.metric-m  .metric-figure { font-size: var(--fs-display-m); letter-spacing:-.035em; } /* 28 概览读数 */
.metric-s  .metric-figure { font-size: 20px; letter-spacing:-.02em; }
.metric-unit { position:relative; top:.12em; font-size:.32em; font-weight:640;
  letter-spacing:0; color: var(--ink-soft); vertical-align: top; }
```

```vue
<!-- ui-Metric.vue：只有"标签 + 读数 + 上标单位"三个槽，多一个都不要 -->
<div :class="['metric', `metric-${size}`]">
  <span v-if="label" class="metric-label">{{ label }}</span>
  <span class="metric-figure">
    <Odometer :value="value" :decimals="decimals" />
    <sup v-if="unit" class="metric-unit">{{ unit }}</sup>
  </span>
  <slot />
</div>
```

三条纪律：

1. **单位是上标、字重 640、字距归零**（`letter-spacing: 0`）——大字号下的负字距不能传染给单位。
2. **字距随字号收紧**：56px 用 `-.045em`，28px 用 `-.035em`。不收紧的 56px 数字看起来是"等宽表格"，不是读数。
3. 一屏内 `xl` **只有一个**；`l` ≤ 2；其余用 `m`/`s`。

## 2. 逐位滚动（`Odometer`）

```css
.odometer { display:inline-flex; align-items:baseline; line-height:1; }
.odo-cell { position:relative; display:inline-block; height:1em; overflow:hidden; }
.odo-cell.is-sep { overflow: visible; }              /* 千分位逗号、小数点不裁切 */
.odo-cell.is-fraction { color: var(--ink-faint); }   /* 小数部分退一档，主数字更清楚 */
.odo-strip { display:flex; flex-direction:column; transition: transform .9s var(--ease-premium); }
.odo-strip > span { display:block; height:1em; line-height:1; text-align:center; }
```

```vue
<!-- 每一位是一条 0–9 的竖带，只有变化的位会滚；key 按"从右往左"编号，位数变化时不会错位 -->
<span class="odo-strip"
      :style="{ transform: `translateY(${-(mounted ? c.digit : 0) * 10}%)`,
                transitionDelay: `${(c.key % 6) * 40}ms` }">
  <span v-for="n in 10" :key="n">{{ n - 1 }}</span>
</span>
```

实现细节（都是踩过的坑）：

- **`key` 用"从右往左"的位次**（`list.length - i`），否则 99→100 时个位/十位会错位重排。
- **首帧先显示 0 再滚到目标值**：`onMounted` 里 `requestAnimationFrame` + `setTimeout(120)` 双保险（后台标签页 rAF 不触发）。
- **`transitionDelay: (key % 6) * 40ms`**：从个位开始错峰，视觉上是"数字从左往右落定"。
- 值是 `null/undefined/NaN` 时显示 `—`，不要显示 0。
- 容器带 `role="img"` + `aria-label="<完整数字>"`，内部 `aria-hidden`。

## 3. 规格铭牌（深色小板）

```css
.spec-plate {
  min-width: 188px; padding: 10px 14px; border-radius: var(--r-md);
  border: 1px solid var(--plate-line);
  background: var(--plate-bg);                                   /* 浅深两态都是深色 */
  box-shadow: var(--e2), inset 0 1px 0 rgba(255,255,255,.1);
  backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px);
  font-family: var(--font-mono); font-size: 11px; color: var(--plate-soft);
}
.spec-title { font-size:10px; letter-spacing: var(--track-eyebrow); text-transform: uppercase; }
.spec-row { display:flex; align-items:baseline; justify-content:space-between; gap:18px; padding:2px 0; }
.spec-row dt { letter-spacing:.08em; text-transform: uppercase; }
.spec-row dd { margin:0; font-weight:650; color: var(--plate-ink); }
.spec-row dd.is-lime { color: #a6ec62; }
.spec-row dd.is-red  { color: #ff8a82; }
```

```vue
<SpecPlate title="SPEC" :rows="[
  { label: '构建', value: 'v0.4.5' },
  { label: '在册账号', value: 1284 },
  { label: '异常', value: 3, tone: 'red' },
]" />
```

它是**页面头右侧的"铭牌"**：3–5 行键值，深色，等宽，全大写标签。用途是"这台机器此刻的参数"，不是"业务统计"（统计用 `Metric`）。

**禁止重复**：同一屏里 `Metric` 已经显示"在线用户 1284"，铭牌里就不要再写一遍。两者是不同语汇，写同一个数会显得系统没有信息层次。

## 4. 环比胶囊

```css
.delta-pill { display:inline-flex; align-items:center; gap:4px; height:20px; padding: 0 8px 0 6px;
  border-radius:999px; font-size:11px; font-weight:650;
  color: var(--ink-soft); background: rgba(var(--shade), .06); }
.delta-pill.is-up   { color: var(--leaf-text); background: var(--lime-soft); }
.delta-pill.is-down { color: var(--red-text);  background: var(--red-soft); }
.delta-pill.is-new  { color: var(--blue);      background: var(--blue-soft); }
```

```vue
<!-- ui-DeltaPill.vue：图标形状也表意（▲ ▼ · 圆点=新增），不只靠颜色 -->
<svg width="8" height="8" viewBox="0 0 8 8">
  <path v-if="dir==='up'" d="M4 1.2 7 6H1z" fill="currentColor" />
  <path v-else-if="dir==='down'" d="M4 6.8 1 2h6z" fill="currentColor" />
  <circle v-else-if="dir==='new'" cx="4" cy="4" r="2.2" fill="currentColor" />
  <rect v-else x="1" y="3.3" width="6" height="1.4" rx=".7" fill="currentColor" />
</svg>
```

**`fresh` 规则（重要）**：上一周期为 0 时不能算"+100%"或"∞"，传 `fresh` 显示"新增"（蓝色中性态）。这是这套系统里唯一"业务正确性写进组件"的地方，务必保留。

`up` 用于**业务方向与数值方向不一致**的场景（例如"失败率下降"是好事）：`up=false` 时显示下箭头但仍可用绿色？——不，**这套设计不这么做**：箭头跟数值，颜色跟数值，业务好坏由旁边的文字说明承担。别把语义搅进颜色。

## 5. 刻度尺

```css
.ruler { position: relative; height: 26px; }
.ruler-ticks {
  height: 8px;
  background:
    linear-gradient(90deg, var(--tick-strong) 1px, transparent 1px) 0 0 / calc(100% / var(--ruler-major) - .01px) 8px repeat-x,
    linear-gradient(90deg, var(--tick)        1px, transparent 1px) 0 0 / calc(100% / var(--ruler-major) / var(--ruler-minor) - .01px) 4px repeat-x;
}
.ruler-labels span { position:absolute; translate: -50% 0; font-family: var(--font-mono); font-size:10px; }
.ruler-labels span:first-child { translate: 0 0; }
.ruler-labels span:last-child  { translate: -100% 0; }
.ruler-marker { width:2px; height:12px; border-radius:2px; background: var(--lime);
  box-shadow: 0 0 0 3px var(--lime-soft); }
.ruler-marker-label { padding:1px 6px; border-radius:999px; color:#1c2a0c; background: var(--lime); font-family: var(--font-mono); }
```

```vue
<Ruler :labels="['0', '6h', '12h', '18h', '24h']" :marker="0.42" marker-label="10:05" :minor="4" />
```

用两层 `repeating-linear-gradient` 画主刻度与次刻度，**不用 SVG 也不用 24 个 div**。`marker` 是 0–1 的位置，一根青柠亮刻度 + 一个胶囊标签。它只表达"当前位置/进度"，放在时间轴、排期、容量条下面。

## 6. 斜线填充的语义

```css
--hatch: repeating-linear-gradient(135deg, var(--hatch-ink) 0 1.5px, transparent 1.5px 6px);
```

只允许这五处使用：**区间**（趋势图的 band）、**目标/计划值**（柱状图的背后柱）、**当前柱**（高亮柱）、**慢操作**（泳道里超过阈值的块）、**失败占比高**（热力格）。用 CSS 的 `background-image: var(--hatch)` 叠在已有底色上，不要替换底色。

## 7. 区块标题与中文小标签

```css
.section-mark { display:flex; flex-direction:column; gap:6px; }
.section-mark-title { font-size:15px; font-weight:680; letter-spacing:-.012em; }
.eyebrow { font-size:11.5px; font-weight:600; letter-spacing:.02em; color: var(--ink-faint); }
```

**中文规范**（这条最容易被违背）：区块标题**只写中文**（`SectionLabel` 只接受 `title`），不加英文眉标、不加 `01 / 02` 编号。位置信息由顶栏面包屑承担。`.eyebrow` 仍然存在，但只用于"中文小标签"（如"近 7 天"），且不得配英文。

全站唯一允许的"发光装饰"是 `base.css` 里 `.section-label::before` 那颗 7px 青柠点（`box-shadow: 0 0 0 5px var(--lime-soft)`）。

## 8. 悬停名片（只读预览）

```css
.hovercard { position: fixed; z-index: 150; padding: 14px; border-radius: var(--r-md);
  font-size: 12.5px; color: var(--ink); pointer-events: auto; }     /* 配 .m-float */
.hc-rows { display:grid; grid-template-columns: auto minmax(0,1fr); gap: 6px 14px;
  margin-top:12px; padding-top:12px; border-top: 1px solid var(--line); }
.hc-rows dt { font-family: var(--font-mono); font-size:10.5px; letter-spacing:.08em;
  text-transform: uppercase; color: var(--ink-faint); }
```

触发条件：**悬停 300ms 或键盘聚焦**（不是立刻弹），`Escape` 关闭，离开后延时消失（给鼠标移进名片的时间）。只用于**只读预览**（头像、用户、编码），不要用它承载操作。

## 9. 涟漪与共享元素

```css
.btn-primary, .btn-danger { position: relative; isolation: isolate; }
.ripple-clip { position:absolute; inset:0; z-index:-1; overflow:hidden; border-radius:inherit; pointer-events:none; }
.ripple-dot  { position:absolute; border-radius:999px;
  background: radial-gradient(circle, rgba(255,255,255,.42), rgba(255,255,255,.12) 55%, transparent 72%); }
.morph-ghost { position: fixed; z-index: calc(var(--layer-overlay) + 1);
  border-radius: var(--r-xl); border:1px solid var(--glass-line);
  background: var(--surface-solid); box-shadow: var(--edge), var(--e3); pointer-events:none; }
@media (prefers-reduced-motion: reduce) { .ripple-clip, .morph-ghost { display:none; } }
```

- **涟漪从点击点化开**（`放 Discharge`），`installRipple()` 用事件委托接管所有 `.btn-primary` / `.btn-danger`，页面不用写任何代码。
- `morph-ghost` 是"列表行生长成抽屉"的中间态：克隆行的矩形，飞到抽屉的位置并变成抽屉圆角。减少动态时直接 `display:none`（抽屉立即出现）。

## 10. 反模式

| 反模式 | 症状 | 改法 |
| --- | --- | --- |
| 一屏 4 个 56px 读数 | 没有主次，像报表截图 | 只留 1 个 `xl`，其余降到 `m`/`s` |
| 铭牌里塞 9 行 | 深色板变成黑匣子 | 3–5 行，超出的移到抽屉 |
| 用 `fresh` 以外的方式处理上期为 0 | 显示 +100% / ∞，业务失真 | 传 `fresh` |
| 刻度尺当页脚花纹 | 读者以为有含义 | 删掉，或给它真实含义 |
| 斜线当背景纹理 | 语义失效 | 只用于区间/目标/慢/失败 |
| 英文眉标 + `01 / 02` 编号 | 像模板，且与面包屑重复 | 中文标题，位置交给面包屑 |
| 铭牌与读数重复同一个数 | 信息层次混乱 | 二者择一 |
