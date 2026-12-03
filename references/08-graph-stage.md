# 08 · 图谱舞台与 Canvas 画布

> 文件：`assets/styles/instruments.css`（关系图 §711 起、舞台 `variant="stage"` §841、InsightPanel §929、AskDock §968）
> 组件：`assets/components/charts-RelationGraph.vue`（22KB）、`composables/neural.ts`（16KB 绘制件）、`composables/viewport.ts`、`NeuralNet.vue`
> 用途：权限溯源、菜单星图、岗位阶梯、组织架构画布、登录页神经网络背景

## 0. 两种材质，别混用

| 变体 | 用在哪 | 长相 |
| --- | --- | --- |
| `variant="light"` | 嵌在浅色面里的关系图（代码生成字段映射） | 节点白底 + 1px 分类色描边 + `--e2`，脉冲是实心点 + 同色光环。**不使用叠加发光** |
| `variant="stage"` | 整块铺满内容区的"舞台"（溯源 / 星图 / 阶梯） | 与外壳同一套珍珠玻璃：浅底点阵 + 环境光，中心珍珠球，类别节点是玻璃刻度表盘，开场三道细环涟漪 |

**硬性**：不用叠加发光、不用粒子、不用生物隐喻、不强制深色底。深色只随外观设置切换。

## 1. 舞台底（一行 CSS 解决"高级感"）

```css
.rg.is-stage {
  background:
    radial-gradient(circle, rgba(var(--shade), .07) 1px, transparent 1.2px) 0 0 / 22px 22px,
    radial-gradient(55% 50% at 50% 46%, var(--ambient-b), transparent 72%),
    radial-gradient(40% 40% at 10% 92%, var(--ambient-a), transparent 70%),
    var(--surface-solid);
}
:root[data-theme="dark"] .rg.is-stage {
  background:
    radial-gradient(circle, rgba(255,255,255,.06) 1px, transparent 1.2px) 0 0 / 22px 22px,
    radial-gradient(55% 50% at 50% 46%, var(--ambient-b), transparent 72%),
    var(--surface-solid);
}
```

顺序即层次：**点阵（最下）→ 中心蓝光 → 左下青柠光 → 纸面底色**。CSS 的 `background` 是后写在下，所以纸色必须放最后。

## 2. 节点的 DOM / Canvas 分工（整套设计的性能命门）

| 部分 | 谁画 | 为什么 |
| --- | --- | --- |
| 珍珠球、刻度表盘、圆点、光柱、连线、脉冲、涟漪 | **Canvas**（`neural.ts`） | 每帧变化的东西不进 DOM，不触发布局 |
| 节点标签、读数、图标、命中区、悬停态 | **DOM** | 要可点、可聚焦、可被读屏软件读到、能用设计令牌 |

节点本身是**零尺寸锚点**：`.rg-node` 宽高为 0，靠 `transform: translate(x,y)` 定位（由帧循环改写），可见主体 `.rg-body` 按 `align` 相对锚点偏移。这样：

- 一个节点移动 = 一次 `transform` 写入（无 layout）。
- 标签永远水平可读（Canvas 里画中文标签要么模糊要么难排版）。
- 命中区最小 18px（`.is-dot .rg-dot { width:18px; height:18px }`），**可点小目标不漂移**。

```css
/* core：珍珠球画在 Canvas，名称落在球下 */
.rg.is-stage .rg-node.is-core .rg-body {
  translate: -50% calc(var(--size, 96px) / 2 + 26px);
  background: none; box-shadow: none; padding: 0;
}
/* hub：玻璃刻度表盘画在 Canvas，图标与读数居中，名称落在表盘下 */
.rg.is-stage .rg-node.is-hub .rg-body {
  width: var(--size, 104px); height: var(--size, 104px);
  border-radius: 50%; background: none; backdrop-filter: none;
}
/* dot：Canvas 画圆点，DOM 只留 18px 命中区 */
.rg.is-stage .rg-node.is-dot .rg-dot { width: 18px; height: 18px; background: none; border: 0; }
```

## 3. 五种节点形态

| `kind` | 视觉 | 用途 |
| --- | --- | --- |
| `core` | 珍珠球（珠光渐变 + 淡青柠/蓝虹彩 + 缓慢扫描的刻度环），名称在球下 | 每屏一个，中心主体 |
| `hub` | 玻璃刻度表盘，`ratio` 决定刻度着色比例（**刻度是真实读数**），中心大字计数 + 图标，名称在盘下 | 类别（用户/角色/菜单、一级菜单、模块） |
| `item` | 胶囊（`.m-pill` 风格） | 具体条目（页面、按钮、成员） |
| `dot` | Canvas 圆点 + 18px 命中区 | 大量小点位（页面点、跨类点位） |
| `slab` | 玻璃台面 + 上沿分类色细带 + 下方淡色光柱垂到地平线 | 岗位阶梯的台阶 |

`slab` 的关键细节：

```css
.rg.is-stage .rg-node.is-slab .rg-body {
  width: var(--size, 140px); padding: 12px 10px; border-radius: var(--r-md);
  background: var(--pill-bg); border: 1px solid var(--glass-line);
  box-shadow: var(--pill-inset), var(--edge), var(--e2);
  backdrop-filter: blur(14px) saturate(1.15);
}
.rg.is-stage .rg-node.is-slab .rg-body::before {      /* 上沿分类色细带 */
  content: ""; position: absolute; left: 16px; right: 16px; top: -1px; height: 3px;
  border-radius: 0 0 3px 3px; background: var(--cat-ink);
}
.rg.is-stage .rg-node.is-slab .rg-count { font-family: var(--font-mono); font-size: 26px; letter-spacing: -.03em; }
.rg.is-stage .rg-node.is-slab .rg-count::after { content: " 人"; font-size: 11px; color: var(--ink-faint); }
```

## 4. 绘制件 API（`neural.ts`，全部是纯函数）

```ts
export type RGB = string                       // "186, 140, 52"，直接拼进 rgba()
export interface StagePalette { cat: RGB[]; ink: RGB; accent: RGB; lime: RGB; danger: RGB; paper: RGB }
export function readStagePalette(el: Element): StagePalette   // 从 CSS 变量读 --graph-*

export function paintOrb(ctx, x, y, r, t, p, opts)             // 珍珠球（t = 时间，慢呼吸）
export function paintDial(ctx, x, y, s, t, cat, p, opts)       // 玻璃刻度表盘（ratio 决定着色比例）
export function paintThread(ctx, curve, cat, alpha, width, dashed)  // 贝塞尔连线
export function paintPulse(ctx, x, y, cat, alpha, r, paper)    // 线上脉冲（实心点 + 同色光环）
export function paintDot(ctx, x, y, r, cat, alpha, p, ring)    // 圆点
export function paintRipple(ctx, x, y, k, R, p)                // 开场涟漪（k = 进度 0–1）
export function paintNetwork(ctx, net, opts)                   // 整套网络（节点 + 连线 + 脉冲）
export function paintOrbit(ctx, cx, cy, rx, ry, t, p, alpha)   // 虚线椭圆轨道
export function paintPillar(ctx, x, top, floor, width, cat, alpha, active)  // 光柱
export function paintHorizon(ctx, y, x0, x1, p)                // 地平线
export const seedOf = (id: string) => ...                      // 稳定随机种子（同一 id 每次同相位）
```

**颜色从 CSS 读**：`readStagePalette(el)` 读 `--graph-1..5` 等三元组，所以 Canvas 里的颜色也随主题切换，无需 JS 里再写一遍色值。

## 5. 三种已定稿的下钻结构

### 5.1 权限溯源（三层）

```
全景  珍珠球 + 用户/角色/菜单三枚玻璃刻度表盘（刻度 = 真实占比）
      条目排成围绕表盘的刻度弧；悬停浮出放射状名称与跨类授权线
  ↓ 点表盘
模块  珍珠球退左、表盘竖排、该类条目胶囊触须逐根长出
  ↓ 点条目
实体  用户 → 角色 → 菜单链路 + 右侧 InsightPanel
```

面包屑 + `Esc` 逐层返回。**每一层只有一个主角**：全景是珍珠球，模块是那排表盘，实体是链路。

### 5.2 菜单星图

```
全景  珍珠球 + 三圈带刻度虚线轨道（paintOrbit）
      一级项 = 内圈玻璃刻度表盘（刻度 = 已授权页面占比）
      页面 / 按钮 = 中圈与外圈的真实点位（dot）
      悬停表盘点亮整条分支（thread 转分类色）
  ↓
分支  页面胶囊触须扇出
  ↓
页面  角色 → 页面 → 按钮链路 + 分析栏（新增 / 编辑）
```

两个业务规则写进视觉：**孤立页面可开关红色标记**；**缺权限标识的按钮常红**。左侧侧栏用**预览占位**（不是覆盖）。

### 5.3 岗位阶梯

岗位按 `sort` 沿对角线等距铺满舞台；台面 = `slab`，下方 `paintPillar` 淡色光柱垂到 `paintHorizon` 地平线；脊线脉冲逐级上行；选中台阶后在岗成员胶囊触须长到左上空域，左上信息卡给编辑。窄屏横向滚动。

## 6. 视口平移缩放（`viewport.ts`）

```ts
export interface ViewState { x: number; y: number; k: number }
export function useViewportPan(options: {
  el: () => HTMLElement | null
  apply?: (view: ViewState, animate: boolean) => void
  exclude?: string        // 排除选择器（卡片、按钮）不触发拖拽
  wheelPans?: boolean     // 滚轮平移（而不是缩放）
  enabled?: () => boolean
  minK?: number; maxK?: number
})
```

规则：

- 画布 `cursor: grab`，拖拽时 `.is-panning { cursor: grabbing }`，`touch-action: none`。
- 层用 `transform-origin: 0 0` + `will-change: transform`，**只写 transform**。
- 交互元素（卡片/按钮/表盘）必须在 `exclude` 里，否则点不中。
- 关掉"减少动态效果"时节流或直接不启用惯性。

## 7. 性能红线（写在这里就是为了不被违反）

1. **DPR ≤ 2**（`Math.min(devicePixelRatio, 2)`）：4K 高 DPI 下 3x 渲染等于 2.25 倍像素量。
2. **离屏 / 页面隐藏 / 减少动态 → 暂停帧循环**（`createFrameLoop` 已实现）；恢复时不要补帧，直接跳当前时间。
3. **每帧 `try/catch`**：一个坏数据不能打死整个舞台。
4. **每条线的脉冲 ≤ 2 个**。
5. **背景网络脉冲只在聚焦时的前 60 条线上流动**。
6. 一帧内**不读布局**（不调用 `getBoundingClientRect`）；位置在 resize / 交互时算好缓存。

```ts
// 帧循环：页面隐藏、离屏、减少动态时自动停
const loop = createFrameLoop((dt, t) => { /* paint */ })
onBeforeUnmount(() => loop.stop())
```

## 8. 舞台右上角的控制条

```css
.rg-tools { border-radius:999px; border:1px solid var(--glass-line); background: var(--float-bg);
  box-shadow: var(--float-inset), var(--e1); backdrop-filter: blur(16px); }
.rg-tools button { height:26px; padding: 0 10px; border-radius:999px; font-size:11.5px; }
.rg-tools button[aria-pressed="true"] { background: var(--press-bg); }
@media (prefers-reduced-motion: reduce) { .rg-tools { display: none; } }
```

只有两个按钮：**重播 / 暂停**。减少动态效果时控制条整体隐藏（因为没有"过程"可控），并直接画终态。

## 9. 登录页神经网络背景（`NeuralNet.vue`）

- Canvas 节点 = 能力模块，连线脉冲往返，整体缓慢呼吸。
- 登录成功：中心迸发 → 收束成对勾圆环（`结 Crystallize`）。
- 背景网络脉冲同样受"≤ 60 条线上流动"的限制。
- 它只出现在**左侧深色画布**里，右侧登录卡随指针轻倾 ≤ 4°（`transform: rotateX/rotateY`，`prefers-reduced-motion` 时不动）。

## 10. 反模式

| 反模式 | 症状 | 改法 |
| --- | --- | --- |
| 所有节点都画进 Canvas | 标签模糊、无法聚焦、读屏软件全是空白 | Canvas 画形，DOM 放标签与命中区 |
| 每帧 `getBoundingClientRect` | 强制同步布局，帧率掉一半 | 位置缓存，帧内只写 transform |
| 发光 + 粒子 + 深色底三件套 | 像 2016 年的数据可视化 demo | 珍珠玻璃 + 点阵 + 环境光，克制 |
| 缩到 8px 的可点圆点 | 触屏点不中 | 命中区 ≥ 18px |
| 一屏两个珍珠球 | 主体不明确 | 一个 core，其余降为 hub |
| 脉冲数量随连线数增长 | 100 条线 100 个脉冲，糊成一片 | 每线 ≤ 2，背景网络 ≤ 60 线 |
