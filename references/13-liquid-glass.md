# 13 · 液态玻璃材质（Liquid Glass）

> 代码：`assets/glass/liquid-glass.css`、`liquid-filters.svg`、`LiquidGlassFilters.vue`、`LiquidGlass.vue`、`useLiquidGlass.ts`
> 实测：`assets/glass/preview.png`（Chromium 1280×940 真渲染，条纹尺子对照）
> 来源：`JUEMING-006/skill-liquid-glass`（Android/Kotlin + RuntimeShader 的**光学模型**）+ `gerrywrittenhousea76-design/fu-liquiglass-skill`（Web **分层与降级**）→ 转译成 Web/珍珠玻璃实现

---

## 0. 先分清：静态玻璃 ≠ 液态玻璃

现有四配方是**磨砂玻璃**（frosted glass）：大模糊 + 半透明 + 白边。它便宜、稳、通用。
液态玻璃是**透镜玻璃**（lens glass）：低模糊 + **背景位移折射** + 边缘增亮 + 内壁厚度。

| | 静态四配方（`m-rail / m-pill / m-float / m-surface`） | 液态（`.m-liquid`） |
| --- | --- | --- |
| 模糊 | 22–28px（把背景抹掉） | 2–4px（**保留背景细节**） |
| 光学 | 无 | `feDisplacementMap` 真位移 + 边缘环增亮 |
| 代价 | 一次模糊 | 模糊 + 每帧滤镜，**只适合小件** |
| 适用 | 表格、卡片、导航轨、正文容器 | 导航胶囊、工具条、图标按钮、弹窗头、底部浮条 |
| 数量 | 一屏 ≤3 个 pill | 一屏 **≤3 个** total |
| 失败形态 | 无（关掉模糊仍是实色面） | 条纹笔直穿过 = 退回静态玻璃，仍可用 |

**判断句**：这块东西**需要"被看穿并轻微扭曲"**吗？需要 → 液态；只是要一层浮起的面 → 静态。

> 完整材质决策见 `03-materials.md`；液态是**第五配方**，不是替代品。

---

## 1. 光学模型（这三层决定像不像）

```
背景 ──▶ saturate(1.6) ──▶ blur(3px) ──▶ feDisplacementMap(scale 7~15) ──▶ [玻璃底色 tint]
                                                                              │
                              边缘环带 brightness(1.07) + saturate(1.25) ◀───┤
                              上左定向镜面边 + 下右弱边 + 内壁阴影    ◀───────┤
                              前景层（文字、图标）—— 不受任何滤镜影响 ◀─────┘
```

三条铁律（来自上游实践，逐条都有失败案例）：

1. **顺序不可换**：`色彩 → 模糊 → 折射`。先折射再模糊，边缘的光学会被抹平，看起来只是"抖动的毛玻璃"。CSS 里就是 `backdrop-filter: blur() saturate() url(#f)` 的书写顺序。
2. **模糊必须低**。JUEMING 的统一规范是 **blur 2dp**。糊得越狠，越像磨砂；液态靠"位移"而不是"模糊"产生玻璃感。
3. **文字必须在前景层**。`backdrop-filter` 只作用于元素**背后**的像素，所以文字永远不会被扭曲——这是 Web 版比 Shader 版更安全的地方。**不要**把文字放进被滤镜的那层里。

## 2. 参数表（上游规范 → Web 换算）

JUEMING 的统一参数规范（dp ≈ px @1x）：

| 参数 | 上游值 | Web 对应 | 我们的默认 |
| --- | --- | --- | --- |
| 模糊 | `blur 2dp` | `blur(2–3px)` | `--lg-blur: 3px` |
| 折射高度 | `lens 12dp` | `feDisplacementMap scale ≈ 7–12` | `7`（`--lg-refract`）/ `15`（`--lg-refract-strong`） |
| 折射强度 | `lens 24dp` | 位移区域 + `--lg-edge` 环带 | `--lg-edge: 12px` |
| 色散 | `chromaticAberration = true` | 双侧 2px 冷暖内阴影（近似） | `--lg-aberration: 0`（小件开 .5–.7） |
| 底色 | `15% 中性雾感`（FAFAFA / 121212） | `rgba(255,255,255,.52)` 浅画布 / `.16` 照片 / `.58` 深色 | 见 §3 |
| 常驻高光 | `0.15` | `::before` 镜面边渐变 + sheen `opacity .15` | 一致 |
| 常驻阴影 | `0.08` | `--e3` | 复用系统阴影 |
| 常驻内阴影 | `4dp, 0.1` | `inset 0 1px 0 rgba(255,255,255,.46)` | 一致 |
| 按压高光 | `0.15 + 0.35 × p` | `calc(.46 + .34 * var(--lg-press))` | `--lg-press` 0→1 |
| 按压阴影 | `0.08 + 0.22 × p` | `--e3` 保持不变（避免抖动） | — |
| 按压内阴影 | `4 + 8p dp, 0.1 + 0.3p` | `inset 0 0 0 calc(var(--lg-press) * 2px)` | 一致 |

> 上游是 dp 且跑在 RuntimeShader 上，参数不能照搬像素值；上表是"同级强度"的 Web 换算，不是等式。

## 3. 令牌

```css
.m-liquid {
  --lg-radius: var(--r-lg);
  --lg-tint: rgba(255, 255, 255, .52);      /* 浅色画布 */
  --lg-blur: 3px;
  --lg-saturate: 1.6;
  --lg-edge: 12px;                          /* 边缘环带厚度 */
  --lg-rim: rgba(255, 255, 255, .92);       /* 上左高光边 */
  --lg-rim-soft: rgba(255, 255, 255, .34);  /* 下右弱边 */
  --lg-aberration: 0;                       /* 0–1 */
  --lg-glow: 0;                             /* 指针光斑（JS 写） */
  --lg-press: 0;                            /* 按压进度（.is-pressed 写） */
}
```

三种底色档（**必须按背景选，选错就发奶或发脏**）：

| 档 | tint | 用在哪 |
| --- | --- | --- |
| 浅色画布（默认） | `.52` | 后台工作面 `--canvas: #f6f8f7` 上 |
| `.m-liquid--media` | `.16`（高饱和底提到 `.24+`） | 照片、彩色画布、登录左侧深色画布 |
| 深色主题 | `.58` + 弱白边 | `[data-theme="dark"]` 自动切换 |

深色下 `--lg-rim` 从 `.92` 降到 `.58`，sheen 的 `mix-blend-mode` 从 `screen` 改为 `normal`——否则在深底上会糊成一团白。

`--lg-press / --lg-px / --lg-py` 用 `@property` 注册（`<number>` / `<percentage>`），这样 `calc()` 与过渡才有数值中间态。未注册的自定义属性不能补间。

## 4. 四层结构（逐字，不要合并）

```html
<div class="m-liquid is-refract">
  <span class="m-liquid__refract" aria-hidden="true"></span>  <!-- 1 唯一做 backdrop-filter 的层 -->
  <span class="m-liquid__edge"    aria-hidden="true"></span>  <!-- 2 边缘透镜环（遮罩成环） -->
  <span class="m-liquid__sheen"   aria-hidden="true"></span>  <!-- 3 指针光斑 -->
  <span class="m-liquid__content"><slot /></span>            <!-- 4 前景，永不过滤 -->
</div>
```

```css
/* 1. 折射：唯一做 backdrop-filter 的层 */
.m-liquid__refract {
  position: absolute; inset: 0; z-index: 0; border-radius: inherit; pointer-events: none;
  -webkit-backdrop-filter: blur(var(--lg-blur)) saturate(var(--lg-saturate));
  backdrop-filter: blur(var(--lg-blur)) saturate(var(--lg-saturate));
}
.m-liquid.is-refract .m-liquid__refract {
  -webkit-backdrop-filter: blur(var(--lg-blur)) saturate(var(--lg-saturate)) url(#lg-refract);
  backdrop-filter: blur(var(--lg-blur)) saturate(var(--lg-saturate)) url(#lg-refract);
}

/* 2. 边缘环：content-box 与 border-box 相减 = 环 */
.m-liquid__edge {
  position: absolute; inset: 0; z-index: 1; border-radius: inherit;
  padding: var(--lg-edge); pointer-events: none;
  -webkit-backdrop-filter: brightness(1.07) saturate(1.25);
  backdrop-filter: brightness(1.07) saturate(1.25);
  -webkit-mask: linear-gradient(#000,#000) content-box, linear-gradient(#000,#000);
  -webkit-mask-composite: xor;
  mask: linear-gradient(#000,#000) content-box, linear-gradient(#000,#000);
  mask-composite: exclude;
}

/* 3. 指针光斑：材质语义，不是可点承诺 */
.m-liquid__sheen {
  position: absolute; inset: 0; z-index: 2; border-radius: inherit; pointer-events: none;
  opacity: calc(.15 + .55 * var(--lg-glow));
  background: radial-gradient(150px circle at var(--lg-px) var(--lg-py),
      rgba(255,255,255,.85), rgba(255,255,255,.22) 42%, transparent 72%);
  mix-blend-mode: screen;
  transition: opacity .28s ease;
}

/* 4. 定向镜面边：上左亮、下右弱，全站统一光向 */
.m-liquid::before {
  content: ""; position: absolute; inset: 0; z-index: 3;
  border-radius: inherit; padding: 1.5px; pointer-events: none;
  background: linear-gradient(135deg, var(--lg-rim) 0%, rgba(255,255,255,.14) 34%,
              rgba(255,255,255,.06) 62%, var(--lg-rim-soft) 100%);
  -webkit-mask: linear-gradient(#000,#000) content-box, linear-gradient(#000,#000);
  -webkit-mask-composite: xor;
  mask: linear-gradient(#000,#000) content-box, linear-gradient(#000,#000);
  mask-composite: exclude;
}
```

**两个容易做错的地方**：

- **不要给容器 `overflow: hidden`**。环与折射层各自有 `border-radius: inherit`，已经不需要裁剪；加了 `overflow: hidden` 会把里面的下拉、气泡、阴影全裁掉。
- **`inset: 0` + `padding` 的环，四角会略厚**（内边界是矩形）。这不是 bug——真实透镜的边角本来就积光。要严格等宽就得用 SDF（见 §7）。

## 5. SVG 滤镜（必须内联）

```html
<svg width="0" height="0" aria-hidden="true" style="position:absolute;overflow:hidden">
  <defs>
    <filter id="lg-refract" x="-20%" y="-20%" width="140%" height="140%"
            color-interpolation-filters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency="0.008 0.014" numOctaves="2" seed="7" result="noise" />
      <feDisplacementMap in="SourceGraphic" in2="noise" scale="7"
                         xChannelSelector="R" yChannelSelector="G" />
    </filter>
    <filter id="lg-refract-strong" x="-20%" y="-20%" width="140%" height="140%"
            color-interpolation-filters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency="0.005 0.009" numOctaves="2" seed="11" result="noise" />
      <feDisplacementMap in="SourceGraphic" in2="noise" scale="15"
                         xChannelSelector="R" yChannelSelector="G" />
    </filter>
  </defs>
</svg>
```

| 参数 | 作用 | 调法 |
| --- | --- | --- |
| `baseFrequency` | 畸变波长 | `0.005–0.02` 是玻璃；`> 0.05` 变毛玻璃；再大就是噪点 |
| `numOctaves` | 噪声层数 | `2` 够；`3+` 只加算力 |
| `scale` | 位移像素上限 | `4–8` 轻微光学畸变；`12–20` 明显透镜 |
| `seed` | 纹理随机种子 | **固定值**。随机化会让每帧纹理变化，像在抖动 |
| `x/y/width/height` | 滤镜区域 | 默认 `-10%/120%` 会在边缘采样到透明；`-20%/140%` 更安全 |
| `color-interpolation-filters` | 色彩空间 | 必须 `sRGB`，否则位移后颜色偏暗 |

**为什么必须内联**：`backdrop-filter: url(external.svg#id)` 在外链场景下多数浏览器**静默失效**（背景不扭折，控制台也不报错）。所以 `LiquidGlassFilters.vue` 把这段 SVG 直接渲染在 DOM 里，在 App 根挂一次。

## 6. 色散（chromatic aberration）

上游是 RuntimeShader 三通道采样；Web 上做真三通道要三个 backdrop 层或 WebGL，代价过高。**基础实现**用双侧冷暖内阴影近似：

```css
.m-liquid.is-aberrant::after {
  content: ""; position: absolute; inset: 0; z-index: 3; border-radius: inherit; pointer-events: none;
  opacity: var(--lg-aberration);
  box-shadow: inset 2px 0 0 rgba(255,120,120,.5), inset -2px 0 0 rgba(120,210,255,.5);
  mix-blend-mode: screen;
}
```

- 只用在小件（胶囊、图标按钮），强度 `0.5–0.7`；大面积会显脏。
- 方向固定左右（横向色散），不做四向——四向会让边变成彩虹描边，像贴纸。
- 真正的彩虹边属"高价值小面积"增强，同页最多一处。

## 7. 升级路径（想要更真的透镜）

按代价从低到高：

1. **环带强位移**：再叠一层只覆盖 `--lg-edge` 环的 `#lg-refract-strong`（环遮罩同上）。边缘弯折明显，中心不动，文字更稳。代价：多一层滤镜。
2. **SDF 位移图**（上游 `SdfShader.kt` 的做法）：用一张圆角矩形的有向距离场纹理算出法线，按法线位移。核心公式可直接翻译：

```text
sd = texture(sdfTex, uv).r * 2 - 1                     // 有向距离，内部为负
normal = normalize(texture(sdfTex, uv).gb * 2 - 1)     // 预烘法线
intensity = circleMap(1 - min(1, -sd * 1.5))           // circleMap(x) = 1 - sqrt(1 - x²)
refractedCoord = coord - intensity * refractionHeight * normal
color.rgb *= 1 + 0.5 * intensity * clamp(dot(normal, lightDir), 0, 1)   // 上光斜面
```

   在 Web 里等价物是 **WebGL/WebGPU 画一遍背景纹理**（`html2canvas` 截图不实时，别用）。
3. **真三通道色散**：三张背景纹理按 R/G/B 通道分别以 0.98/1.0/1.02 的位移采样再合成。

> 前两级值得做；第三级只在"这一块是页面主角"时才做。**不要**为了效果引入 three.js 把整个后台变成 WebGL 应用。

## 8. 交互（可交互才有"液态"）

```ts
// useLiquidGlass.ts：能力检测 + 指针光斑 + 按压进度
const { refract, pressed } = useLiquidGlass(el, { refract: 'auto', interactive: true })
```

- **指针光斑**：`pointermove` 用 `requestAnimationFrame` 节流，只写 `--lg-px/--lg-py`（百分比），不读布局、不做 JS 动画。径向光斑 `150px`，`opacity .15→.6`。
- **按压**：`pointerdown` 加 `.is-pressed` → `--lg-press: 1`，`scale: .985`；高光 `.46→.80`、内壁 `0→2px`（上游曲线）。`pointerup / pointercancel / pointerleave` 都要释放。
- **键盘等价**：`Space / Enter` 也触发按压态（`is-pressed`），否则键盘用户没有反馈。
- **触屏 / 减少动态**：`(pointer: coarse)` 与 `prefers-reduced-motion` 下光斑 `display: none`，按压不缩放（CSS 已处理，JS 也不再挂 `pointermove`）。

## 9. 降级矩阵（五条，缺一不可）

| 场景 | 行为 |
| --- | --- |
| 不支持 `backdrop-filter` | `background: var(--surface-solid)`，隐藏 refract/edge/sheen —— 退成静态实色面 |
| `prefers-reduced-transparency: reduce` | 同上，且隐藏滤镜 SVG |
| `prefers-reduced-motion: reduce` / `(pointer: coarse)` | 不跟随指针（无 sheen）、按压不缩放 |
| `forced-colors: active` | `Canvas` 底 + `CanvasText` 边，去掉所有装饰层 |
| `prefers-contrast: more` | 退实色 + 强描边，关掉折射 |

能力检测（**注意**）：

```ts
CSS.supports('backdrop-filter', 'url(#lg-refract)')   // 部分浏览器返回 true 但实际忽略
```

所以 `refract` 必须是**可关的开关**（`refract="auto" | true | false`），并在文档里写清"看起来没效果就设 false"。折射是渐进增强，不是依赖项。

## 10. 在珍珠玻璃系统里用在哪

| 位置 | 用法 | 备注 |
| --- | --- | --- |
| 导航当前项滑块 `.nav-thumb` | `.m-liquid.is-refract.is-aberrant` + `--lg-radius: var(--r-sm)` | 滑块在动，材质跟手，是这套系统最出彩的一处 |
| 顶栏命令框 `.cmd-trigger` | 液态胶囊 | 悬停时光斑扫过 |
| 图标按钮 / 工具条 | `.m-liquid` + `--lg-radius: var(--r-xs)` | 只在大尺寸桌面端开折射 |
| 底部浮条 `.float-bar` | `.m-liquid--media` + 深色 tint | 深色玻璃 + 边缘光，天然合身 |
| 弹窗 / 抽屉头 | `.m-liquid--media` | 只做头部一条，正文仍 `.m-surface` |
| 图谱舞台控制条 `.rg-tools` | `.m-liquid` | 已有一层 `--float-bg` 玻璃，改用它即可 |
| 登录页右侧登录卡 | `.m-liquid--media` 覆盖深色画布 | 与左侧神经网络呼应 |
| 表格 / 正文 / 长列表 | **不用** | 继续 `.m-surface` |

## 11. 性能红线

1. **面积**：单块滤镜面积 ≤ 视口的 25%；整屏玻璃直接掉到 20fps。
2. **数量**：一屏 `.m-liquid` ≤ 3。每多一块就多一次全屏后备缓冲读取。
3. **不补间** `backdrop-filter`：只补 `opacity` / `transform` / `--lg-press`。
4. **不给 `will-change`**：滤镜层常驻 `will-change` 会一直占用纹理显存，只在动画期间加。
5. **DPR ≤ 2**（与图表一致）。
6. **滚动容器里不要放**：`position: sticky` + backdrop-filter 在 Safari 上会出现拖影。
7. 列表虚拟滚动时，行内的液态玻璃会随滚动次重建 —— 用静态 `.m-pill`。

## 12. 验收（用"条纹尺子"，别靠感觉）

**尺子**：背景放 10px 高频竖条纹，把玻璃盖上去截图。条纹在玻璃区域内**弯折** = 折射生效；**笔直穿过** = 只是模糊 + 增亮。

- [ ] 条纹在边缘/内部有可见位移（对照 `assets/glass/preview.png` 的 A vs B）
- [ ] 文字在任何背景下清晰（前景层不过滤；对比度 ≥ 4.5:1）
- [ ] 四层都在：折射、边缘环、光斑、镜面边（缺一层就"塑料"）
- [ ] 光向一致（上左亮、下右弱），不出现四边等亮
- [ ] 深色主题下 tint 与边光都换过，没有"白边糊在深底"
- [ ] 关掉 `backdrop-filter` 后仍可用（实色 + 边线）
- [ ] `prefers-reduced-transparency` / `forced-colors` / 减少动态 三条走查
- [ ] 一屏 ≤ 3 块；没有液态叠液态
- [ ] 表格/正文没有用液态
- [ ] Safari 有 `-webkit-` 前缀；不支持的浏览器不报错、不空白

### 建议的自动化检查（可选）

```bash
# 1. 截图对比：把 demo 渲染成 A/B 两张，裁同一区域
chrome --headless=new --screenshot=preview.png --window-size=1280,940 \
       file:///<skill>/assets/glass/liquid-glass-demo.html
# 2. 人工判定：条纹是否弯折（无需像素级 diff，肉眼即可，因为差异是结构性的）
```

## 13. 与上游的关系（溯源，别误认）

| 上游 | 它是什么 | 我们能拿什么 |
| --- | --- | --- |
| `JUEMING-006/skill-liquid-glass` | **Android / Kotlin Compose** + `io.github.kyant0:backdrop`（RenderEffect + RuntimeShader） | 只借**光学模型与参数规范**（blur 2dp / lens 12+24 / 色散 / 按压曲线 / SDF 公式）。代码一行搬不过来。 |
| `gerrywrittenhousea76-design/fu-liquiglass-skill` | **Web** 设计 skill（CSS 分层 + SVG 位移 + 降级 + QA） | 分层结构、tint/border/highlight 分层、`@supports` 降级、forced-colors、QA 清单。可直接借鉴写法。 |

本 skill 的液态实现 = 上游两者的交集 + 珍珠玻璃令牌体系（`--glass-line` / `--e3` / `--shade` / `--ease-premium`），所以它和四配方能同屏而不打架：**同一个光向、同一组阴影家族、同一套圆角档位**。
