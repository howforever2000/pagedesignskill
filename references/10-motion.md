# 10 · 动效语态（GSAP 唯一入口）

> 文件：`assets/composables/motion.ts`（22KB，全部动效 API）
> 依赖：`gsap` + `gsap/Flip`。**页面里不允许出现第二个动效体系。**

## 0. 五条语态（说不出语态的动效就是装饰，删掉）

| 语态 | 能量含义 | 用在哪 |
| --- | --- | --- |
| **蓄 Charge** | 输入、聚焦、悬停抬升 | 悬停 lift、输入框聚焦、下拉展开 |
| **放 Discharge** | 开始工作、释放 | 按压、主按钮涟漪（从点击点化开）、弹窗从触发点展开、列表行生长成抽屉、浮条升起、登录按钮收拢 |
| **导 Conduct** | 进行中、数据在流动 | 折线描绘与形变、刻度环逐根点亮、泳道时间块生长、"现在"线推进、提示倒计时细环、流水线脉冲 |
| **结 Crystallize** | 交付、落定 | 读数逐位滚动落定、柱子与占比条生长、看板卡片落位、登录对勾圆环、图谱开场涟漪、群组级联出现 |
| **停摆 Halt** | 停止、恢复 | 抽屉收回原行、拖拽取消飞回原处、浮条下沉、弹窗关闭 |

选语态的问句：**这个动效在说"你按下去了" / "正在处理" / "好了" / "取消了" 里的哪一句？** 都不说，就是装饰。

## 1. 统一缓动与时长

```ts
export const EASE = Object.freeze({
  reveal: 'expo.out',      // 显现
  glide:  'power4.out',    // 位移滑行
  exit:   'power2.in',     // 退场
  swap:   'power2.inOut',  // 双向交接（折线形变、幽灵变形）
  settle: 'back.out(1.6)', // 落定确认（有轻微过冲）
})
export const DUR = Object.freeze({
  press: .14, release: .46, hoverIn: .34, hoverOut: .42,
  slide: .52, pageOut: .18, pageIn: .62, overlayIn: .42, overlayOut: .2,
})
```

页面里**只准引用 `EASE` / `DUR`**，不写 `ease: 'ease-out'`、不写 `duration: 0.3`。要新时长就加到 `DUR` 里（加之前先问现有哪个不够用）。

## 2. 跳过过程的三道闸门

```ts
export function prefersReducedMotion() { return Boolean(reducedQuery?.matches) }

function skipMotion() {
  return prefersReducedMotion() || (typeof document !== 'undefined' && document.hidden)
}

// 切到后台时把正在进行的补间走完：回到前台不会看到停在半路的弹窗或页面
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) return
  gsap.globalTimeline.getChildren(false, true, true).forEach(t => t.progress(1, false))
})
```

**这三行是整套动效不"坏掉"的根基**：

1. `prefers-reduced-motion` → 直接终态。
2. 页面在后台 → 直接终态（rAF 被节流，补间会卡在半路）。
3. 切到后台时兜底把补间推到 `progress(1)`。

每个 `overlayEnter` / `overlayLeave` / `floatBarEnter` 的第一行都是 `if (skipMotion()) return done()` —— **`done()` 必须调用**，否则 Vue 的 `<Transition :css="false">` 会永远等不到回调，元素留在 DOM 里成为不可点的透明遮罩。这是这类实现最经典的线上事故。

## 3. 首帧抖动防护

```ts
/** 等两帧合成后再起播：避开 backdrop-filter 首次栅格化那一帧 */
export function afterTwoFrames(fn: () => void) {
  requestAnimationFrame(() => requestAnimationFrame(fn))
}
```

玻璃首次出现那一帧会触发栅格化，直接起播会掉帧/闪一下。外壳入场、页面入场都过这个闸门。

## 4. 全局事件委托（页面零代码就获得手感）

```ts
const PRESSABLE = ['.btn', '.icon-btn', '.nav-item', '.segmented button', '.pg-btn',
  '.perm-chip', '.cmd-trigger', '.user-chip', '.quick-link', '.menu-pop .menu-item'].join(', ')

export function installPressFeedback() { /* pointerdown → scale .955 (.14s power2.out)，抬起 → scale 1 (.46s back.out) */ }
export function installHoverLift()     { /* 匹配 LIFTABLE 的元素指针进入轻微抬升 */ }
export function installRipple()        { /* .btn-primary / .btn-danger 从点击点化开涟漪；键盘 Enter/Space 落回中心 */ }
export function trackGlow(event: PointerEvent) { /* 写 --px/--py 给 .m-glow */ }
```

`main.ts` 里三行全局注册：

```ts
installPressFeedback()
installHoverLift()
installRipple()
```

新增控件只要在 `PRESSABLE` 选择器列表里，就自动拥有同一套手感——**不要给单个按钮写 `:active { transform: scale(.96) }`**。

涟漪细节：半径用四角的 `Math.hypot` 最大值算，`scale: (radius * 2.2) / 20`，`.62s EASE.reveal` 扩散 + `.42s` 淡出；`clip` 容器 `border-radius: inherit` 保证圆角按钮不溢出。

## 5. 函数清单（全部在 `motion.ts`）

| 函数 | 语态 | 用途 |
| --- | --- | --- |
| `pageEnter(el, done)` / `pageLeave(el, done)` | 结 / 停摆 | 路由切换（`<Transition :css="false">`） |
| `revealPage(page)` | 结 | 首屏无过渡钩子时的兜底进场 |
| `playShellEntrance(frame)` | 结 | 外壳首场：品牌 → 导航组（`from: 'start'`，60ms 级联）→ 顶栏（40ms 级联） |
| `slideThumb(thumb, target, axis, instant)` | 导 | 导航/分段滑块；含"祖先正在缩放时折算布局像素"的修正 |
| `overlayEnter/Leave(el, done, kind, origin)` | 放 / 停摆 | `'modal' | 'drawer' | 'pop'` 三种浮层 |
| `floatBarEnter/Leave` | 放 / 停摆 | 底部浮条升起 / 下沉 |
| `revealRows(rows)` | 结 | 列表行按阅读序进场，取前 14 行，25ms 级联 |
| `revealCascade(container, selector, gap)` | 结 | 面板内容级联（默认 75ms，最多 18 项） |
| `settlePop(el)` | 结 | 状态确认：`back.out` 缩放弹入（不要用 opacity 脉冲） |
| `drawPath(path, area)` | 导 | 折线描绘 + 面积淡入 |
| `springOf(x)` / `spring(state, target, dt, k=62)` | 导 | 临界阻尼弹簧，k 越大越硬（62 ≈ 0.5s 落定） |
| `bezierAt(p0,p1,p2,p3,u)` | — | 三次贝塞尔取点（贝塞尔连线/脉冲定位） |
| `createFrameLoop(step)` | 导 | 常驻帧循环（见 §7） |
| `typeOut(text, write, done, speed)` | 导 | 打字机，返回取消函数 |
| `flipLayout(targets, mutate)` | 导 | Flip 共享布局变形（样本册展开、看板重排） |
| `firstTimeInSession(key)` | — | 开场只播一次（sessionStorage） |
| `motionSkipped()` | — | 供组件判断是否直接终态 |
| `originAtPointer(selector)` | — | "来处"元素（600ms 内的指针位置下方） |

## 6. 浮层展开的"来处"逻辑（这套设计的招牌）

```ts
export const lastPointer = { x: 0, y: 0, at: 0 }
// pointerdown 记录位置；键盘 Enter/Space 把 at 清 0 → 表示"没有来处"
function recentPointer() { return lastPointer.at && performance.now() - lastPointer.at < 600 ? lastPointer : null }

// 弹窗原点：触发点相对面板的位置，限制在面板外扩 25% 内，避免从屏幕角落飞入
function originOf(panel) {
  const point = recentPointer(); if (!point) return '50% 50%'
  const r = panel.getBoundingClientRect()
  const x = Math.min(Math.max(point.x - r.left, -r.width * .25), r.width * 1.25)
  const y = Math.min(Math.max(point.y - r.top, -r.height * .25), r.height * 1.25)
  return `${x}px ${y}px`
}
```

- **鼠标/触屏打开** → `transformOrigin` 在点击点，`scale: .86 → 1`，视觉上"从手指下长出来"。
- **键盘打开**（`Enter` / `Space`）→ 没有来处，回落 `y: 14, scale: .975` 的中心展开。
- **抽屉**：用 `morphGhost()` 造一块 `.morph-ghost`（克隆矩形的玻璃），从被点的行飞到抽屉矩形并变形圆角，内容随后级联出现（`放 Discharge`）；关闭时反向飞回原行（`停摆 Halt`）。

这套"共享元素"只用于**列表行 → 抽屉**这一种关系。别滥用成"任何东西都能变形"。

## 7. 常驻帧循环（舞台/图谱/神经网络的底座）

```ts
export function createFrameLoop(step: (dt: number, t: number) => void) {
  // 挂在 gsap.ticker 上；document.hidden 停帧；每 20 帧量一次位置，离开视口停帧；
  // dt 限制在 1/30 内（切标签页回来不会跳帧）；单帧 try/catch 只报一次，不让循环停摆
  return {
    start(el?) { ... }, stop() { ... },
    flush() { run(true) },     // 立即执行一帧：减少动态效果时画到终态
    get time() { return time },
  }
}
```

为什么用"每 20 帧量一次位置"而不是 `IntersectionObserver`：过渡动画、隐藏祖先、`translate` 都会让 IO 的判定与视觉不同步；直接量包围盒更"所见即所得"。

## 8. 动效密度纪律

| 场景 | 允许 | 禁止 |
| --- | --- | --- |
| 页面进入 | 页头 → 内容块级联（`reveal` 类，间隔 70–90ms） | 每个元素都飞入 |
| 列表加载 | 前 14 行 `revealRows` | 500 行全部 stagger |
| Hover | 抬升 2px / 阴影加深 | 旋转、缩放超过 1.02 |
| 数据更新 | 读数滚动、柱子生长 | 整块重新淡入淡出 |
| 弹窗 | 从触发点展开 | 从中心缩放 + 旋转 |
| 图谱 | 开场涟漪 + 脉冲 | 持续发光、粒子 |

**同屏常驻动画不超过 2 处**（例：图谱脉冲 + "现在"线）。三处以上，用户会觉得界面在"呼吸过重"。

## 9. 性能红线

1. 常驻动画**只动 `transform` / `opacity`**；GSAP 接管的属性不得再挂 CSS `transition`。
2. `backdrop-filter` **绝不进补间**（顶栏凝结只补 `opacity`）。
3. 群组进场取前 N 项（14 / 18），不要 `querySelectorAll('*')`。
4. 帧循环里**不读布局**；每 20 帧一次包围盒已经是上限。
5. `Flip.getState` 只在需要时调用，`prune: true, simple: true` 减少计算。

## 10. 反模式

| 反模式 | 后果 | 改法 |
| --- | --- | --- |
| `if (skipMotion()) return` 不调 `done()` | 透明遮罩永久残留，页面不可点 | 一律 `return done()` |
| 页面自己 `import { gsap }` 写补间 | 缓动/时长与全站不一致 | 从 `motion.ts` 取函数 |
| 用 `opacity` 脉冲表示"完成" | 像闪烁的错误提示 | `settlePop`（缩放弹入） |
| 给按钮写 `:active { transform }` | 与 GSAP 的 press 抢同一个属性 | 加到 `PRESSABLE` 列表里 |
| 动画里改 `backdrop-filter` / `filter` | 掉帧、发烫 | 只动 transform/opacity，模糊用 opacity 开关 |
| 弹窗从屏幕中心缩放 | 与点击位置无关，失去"因果感" | 用 `originAtPointer` / `recentPointer` |
