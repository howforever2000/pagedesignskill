# 07 · 图表族（纯 SVG / DOM，无图表库）

> 文件：`assets/styles/instruments.css`（趋势 §183、柱状 §224、刻度环 §268、图例 §289、泳道 §293、热力格 §1020）
> 组件：`assets/components/charts-TrendChart.vue` / `charts-BarChart.vue` / `charts-TickRing.vue` / `charts-HeatGrid.vue` / `charts-Swimlane.vue`
> 依赖：**零图表库**。只有 Vue + GSAP + SVG/DOM。

## 0. 为什么不用 ECharts

这套设计要的图表全部是"少量点 + 强排版"，ECharts 会带来：几千行配置、自己的一套颜色、canvas 里没法用设计令牌、hover 提示与 `.m-float` 材质不统一。手写的代价是每个图 100–300 行，收益是**图表和界面的材质、字距、动效语态完全一致**。

三个共用约束：

1. **刻度与标签用 `--font-mono` + 10px**，数值用 `tabular-nums`。
2. **网格线是虚线低对比**（`stroke-dasharray: 1 5`），不用实线（实线会和表格边框抢）。
3. **常驻动画只动 `transform` / `opacity`**；SVG 的 `stroke-dashoffset` 描绘允许（`导 Conduct`）。

## 1. 趋势图（`TrendChart`）

```css
.trend { position: relative; width: 100%; touch-action: pan-y; }
.trend svg { display: block; overflow: visible; }        /* 溢出可见：节点光环不被裁 */
.trend.tone-blue { --trend-ink: var(--blue); }
.trend.tone-ink  { --trend-ink: var(--ink); }
.trend-grid line { stroke: var(--line-strong); stroke-dasharray: 1 5; stroke-linecap: round; }
.trend-axis text { font-family: var(--font-mono); font-size: 10px; fill: var(--ink-faint); }
.trend-line { fill: none; stroke: var(--trend-ink); stroke-width: 2.2; stroke-linecap: round; stroke-linejoin: round; }
.trend-line-2 { fill: none; stroke: var(--red); stroke-width: 1.6; stroke-dasharray: 4 4; opacity: .8; }
.trend-band { opacity: .9; }                              /* 区间带：内部填 --hatch */
.trend-nodes circle { fill: var(--surface-solid); stroke: var(--trend-ink); stroke-width: 2; }
.trend-nodes .trend-halo { fill: var(--blue-soft); stroke: none; }
.trend-cursor { stroke: var(--tick-strong); stroke-dasharray: 2 3; }
.trend-tip { position:absolute; min-width:128px; padding: 9px 12px; border-radius: var(--r-sm); }  /* 配 .m-float */
```

Props（照抄即可用）：

```ts
withDefaults(defineProps<{
  values: number[]; labels: string[]
  secondary?: number[]; secondaryLabel?: string; primaryLabel?: string
  height?: number; unit?: string
  band?: [number, number] | null      // 区间带（用 --hatch 填充，表示"目标范围"）
  dots?: boolean
  tone?: 'blue' | 'ink'
}>(), { height: 220, unit: '', band: null, dots: true, tone: 'blue',
        primaryLabel: '数值', secondaryLabel: '失败' })
```

四条行为约定（实现里已处理，移植时别丢）：

- **稀疏数据自动改画"茎叶点"**：点 ≤ 6 个时不拉曲线，画竖茎 + 数值标签（点太少时曲线是假信息）。
- 折线用 `stroke-dasharray` 描绘入场（`导 Conduct`），`drawPath(path, area)` 一次性处理折线与面积。
- 悬停出竖虚线 + 高亮节点 + 浮层提示（提示用 `.m-float`），移出即消失；触屏 `touch-action: pan-y` 保证纵向滚动不被劫持。
- `secondary`（第二序列）用红色虚线，不填充，不抢主线。

## 2. 柱状图（`BarChart`）

```css
.bars-plot { display:grid; grid-auto-flow: column; grid-auto-columns: minmax(0,1fr);
  gap:10px; align-items:end; padding-top:22px;
  background: linear-gradient(var(--line) 1px, transparent 1px) 0 100% / 100% 25% repeat-y; }
.bar-col { width: min(100%, 38px); border-radius: 10px 10px 4px 4px; overflow:hidden;
  transform-origin: 50% 100%;
  background: linear-gradient(180deg, rgba(var(--shade),.2), rgba(var(--shade),.12)); }
.bar-col.is-highlight {                       /* 当前柱：青柠渐变 + 斜线叠层 + 绿光 */
  background: var(--hatch), linear-gradient(180deg, var(--lime), #a6e86a);
  box-shadow: 0 6px 18px rgba(130,221,45,.32);
}
.bar-failed { position:absolute; inset: 0 0 auto 0; background: var(--red); opacity:.78; }
.bar-readout { position:absolute; top:0; left:50%; translate:-50% 0;
  font-family: var(--font-mono); font-size:10.5px; font-weight:650; }
.bars-labels span { text-align:center; font-family: var(--font-mono); font-size:10px; color: var(--ink-faint); }
```

- **竖直网格只画 25% 的四条**（`100% / 100% 25% repeat-y`），不画满格。
- 圆角是 `10px 10px 4px 4px`：柱底几乎方，顶上圆——因为柱底"坐"在基线上。
- 失败量是**柱顶的一段红色**（`inset: 0 0 auto 0`，高度按比例），不是第二根柱。
- 生长动画：`transform-origin: 50% 100%` + `scaleY 0→1`（`结 Crystallize`），`stagger` 由左到右 40ms。

Props：`values`、`labels`、`failed?`、`highlight?`（索引）、`height`（默认 168）、`unit`。

## 3. 刻度环（`TickRing`）

```css
.ring-tick { stroke: var(--tick); stroke-width: .012; stroke-linecap: round; }
.ring-tick.is-major { stroke-width: .016; }
.ring-tick.is-on { stroke: var(--lime); }
.ring-cap { fill: var(--lime); filter: drop-shadow(0 0 .02px rgba(130,221,45,.8)); }
.tick-ring-value { font-size:30px; font-weight:740; letter-spacing:-.04em; }
.tick-ring-label { font-family: var(--font-mono); font-size:10px; letter-spacing: var(--track-eyebrow); text-transform: uppercase; }
```

```vue
<!-- 60 根径向刻度，按顺时针逐根点亮；到位后末端一次 back.out 过冲；中心读数逐位滚动 -->
<line v-for="(m,i) in marks" :key="i" :class="['ring-tick', {'is-on': m.on, 'is-major': m.major}]"
      :x1="m.x1" :y1="m.y1" :x2="m.x2" :y2="m.y2" />
<circle v-if="cap" class="ring-cap" :cx="cap.x" :cy="cap.y" r=".022" />
```

- **用 `viewBox="0 0 1 1"`、坐标全在 0–1**，`svg` 尺寸交给外层 px；这样 `stroke-width: .012` 就是一个"相对刻度粗细"，永远协调。
- 每 5 根一根 `is-major`（更粗），形成可读的百分位。
- 播放：`stagger: { each: .014, from: 'start' }` + 末端 `back.out(1.6)`；`motionSkipped()` 时直接终态。
- 中心是 `Odometer` + 可选单位 + 大写小标签。
- Props：`value`、`display?`、`unit`、`label`、`size`（168）、`ticks`（60）、`decimals`（1）。

## 4. 热力格（`HeatGrid`：7 天 × 24 小时）

```css
.heat-hours, .heat-row { display:grid; grid-template-columns: 40px repeat(24, minmax(18px,1fr)); gap:4px; min-width:560px; }
.heat-cell { aspect-ratio: 1.25; min-height:18px; border-radius:5px;
  background: var(--hover-bg); box-shadow: inset 0 0 0 1px var(--line); }
.heat-cell.lv-1 { background: color-mix(in srgb, var(--lime) 18%, var(--surface-solid)); }
.heat-cell.lv-2 { background: color-mix(in srgb, var(--lime) 38%, var(--surface-solid)); }
.heat-cell.lv-3 { background: color-mix(in srgb, var(--lime) 62%, var(--surface-solid)); }
.heat-cell.lv-4 { background: color-mix(in srgb, var(--leaf-text) 88%, var(--surface-solid));
  box-shadow: 0 0 0 1px color-mix(in srgb, var(--leaf-text) 40%, transparent), 0 4px 10px rgba(130,221,45,.25); }
/* 失败占比高：斜线叠层 + 红描边（不换底色，保住"量"的读数） */
.heat-cell.is-risky::after { content:""; position:absolute; inset:0; border-radius: inherit;
  background: repeating-linear-gradient(135deg, color-mix(in srgb, var(--red-text) 70%, transparent) 0 1.5px, transparent 1.5px 4.5px);
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--red-text) 55%, transparent); }
/* 悬停十字高亮：其余格子降饱和降透明 */
.heat:has(.is-hover) .heat-cell:not(.is-cross) { filter: saturate(.4) opacity(.55); }
.heat-cell.is-hover { box-shadow: 0 0 0 2px var(--blue), 0 6px 14px rgba(var(--shade),.18); z-index:1; }
```

- 亮度分 4 档（`lv-1..4`），用 `color-mix` 把青柠混进 `--surface-solid`，公式里 **`--surface-solid` 必须在后面**（深色下自动成立）。
- 入场：`stagger: { grid: [7, 24], from: [0,0], amount: .9 }` —— 从左上角沿对角线波纹级联点亮（`导 Conduct`）。
- 底部要有图例（4 档 + 一个"失败占比高"的斜线样本）与一行读数（"周三 14:00 最高 · 128 次"）。
- 窄屏横向滚动，格子 `min-width: 18px` 保底。

## 5. 时间轴泳道（`Swimlane`）

```css
.swimlane { --swim-label-w: 132px; --lane-h: 46px; }
.swim-lane { display:grid; grid-template-columns: var(--swim-label-w) minmax(0,1fr);
  align-items:center; height: var(--lane-h); }
.swim-lane + .swim-lane { border-top: 1px dashed var(--line); }
.lane-block { position:absolute; top:50%; height: calc(var(--lane-h) - 16px); translate: 0 -50%;
  border-radius: 999px; color: var(--cat-ink); background: var(--cat-bg);
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--cat-ink) 22%, transparent); }
.lane-block.is-slow   { background-image: var(--hatch); }                       /* 慢操作：斜线 */
.lane-block.is-failed { box-shadow: inset 0 0 0 1.5px var(--red), 0 0 0 3px var(--red-soft); }  /* 失败：红描边 */
.swim-now { width:2px; background: var(--lime); box-shadow: 0 0 0 3px var(--lime-soft); }        /* "现在"线 */
```

```ts
export interface SwimlaneLane {
  module: string
  count: number
  blocks: TimelineBlock[]
}
// props: lanes / nowSec? / compact? / maxLanes?(8) / slowMs?(1000)
```

规则（这是"版式级"组件，比图表更接近一个视图）：

- **泳道 = 模块**，按数量降序，`maxLanes` 之后折叠成"另有 N 个模块"一行。
- **默认聚焦**到「首条 −1h ～ 现在 +1h」（至少 6 小时），角上一个按钮切全天；`nowSec` 每分钟推进"现在"线（`导 Conduct`）。
- 块宽 = 持续时间，最小 6px（否则看不见不能点）；块内右侧落一条等宽计数。
- 三种状态共存：正常（分类色底）、慢（叠斜线）、失败（红描边 + 红晕）。**一条时间块可以同时"慢"和"失败"**，所以是叠层不是互斥类。
- 悬停浮出 `.swim-tip`（`.m-float`，`translate: -50% calc(-100% - 8px)`）；窄屏 `--swim-label-w: 76px`。

## 6. 图例

```css
.legend-dot { width:9px; height:9px; border-radius:3px; background: var(--cat-bg);
  box-shadow: inset 0 0 0 1px var(--cat-ink); }
.legend-label { flex:1; min-width:0; color: var(--ink-muted); overflow:hidden; text-overflow: ellipsis; }
```

分类色统一用 `.cat-1`…`.cat-5` 把 `--cat-bg/--cat-ink` 设到元素上，图例、看板列、泳道块、占比条共用同一个类，**不要在每处再写颜色**。

## 7. 图表放进页面时的排版规则

| 位置 | 尺寸 | 说明 |
| --- | --- | --- |
| 工作台主卡内 | 趋势 220px 高，通栏 | 上面是 `Metric xl` + `DeltaPill`，下面是趋势 |
| 侧块 | 柱状 168px 或刻度环 168px | 只放一个，配 `SectionMark` |
| 横带分层的"趋势"层 | 通栏，可切"折线/泳道"（操作日志）/ "折线/热力"（登录日志） | 切换用 `Segmented` |
| 抽屉/弹窗内 | 不超过 160px，且只放一个 | 小空间不放双轴 |

**每个图表必须配一句人话结论**（"峰值在周三下午，比上周高 12%"）。只有一个坐标轴加一堆点，等于把分析工作丢给用户。

## 8. 反模式

| 反模式 | 症状 | 改法 |
| --- | --- | --- |
| 引入图表库只画一条折线 | 颜色/提示/字体与全站不一致 | 手写 SVG（本文件给了全部配方） |
| 折线用实线网格 + 满格网格 | 视觉噪音 | 虚线网格 + 只画 4 条横线 |
| 双 Y 轴 | 读者永远读错 | 两条序列共用一轴，或拆成两张图 |
| 点 < 6 个还拉曲线 | 假精度 | 茎叶点 + 直接标值 |
| 失败量画成第二根柱 | 两组数据没法比 | 柱顶红段（堆叠语义正确） |
| 图表没有结论句 | 用户只看到数字 | 配一行 `page-desc` 级别的结论 |
| 热力格用红色换底色表示失败 | "量"的读数丢失 | 斜线叠层（保住底色） |
