# 02 · 令牌与主题

> 文件：`assets/styles/tokens.css`（全文 9.7KB，直接可用）
> 规则：**页面与组件只引用令牌，不手写取值。** 这一层是唯一真源。

## 1. 令牌分两类，不要混

| 类 | 例子 | 谁改它 |
| --- | --- | --- |
| **语义令牌** | `--ink`、`--blue`、`--stage`、`--line`、`--plate-bg`、`--cat-3-ink` | 主题（`data-theme`）、密度（`data-density`） |
| **尺寸常量** | `--r-xs`…`--r-xl`、`--rail-w`、`--topbar-h`、`--control-h`、`--fs-display-*` | 基本不动；改就要回归全站 |

语义令牌在深色下**换值不换名**。这是整套系统能"一套代码两套外观"的唯一原因——组件里永远写 `var(--ink)`，从不写 `#101418`。

## 2. 令牌全表（浅色基线）

### 字色五档

| 令牌 | 用途 | 浅色 | 深色 |
| --- | --- | --- | --- |
| `--ink` | 正文 / 标题 | `#101418` | `#eef2f1` |
| `--ink-muted` | 次级正文 | `#596368` | `#b0babd` |
| `--ink-soft` | 次级标签 | `#7e888c` | `#8d979a` |
| `--ink-faint` | 元信息 | `#99a2a5` | `#6c7679` |
| `--leaf-text` | 承载文字的青柠（浅底上必须换深色） | `#58a021` | `#9be35a` |

> 坑：`--lime` 是发光色，**不能当文字色**。需要青柠文字一律用 `--leaf-text`。

### 语义色

```css
--blue: #236de9;  --blue-hover: #1d61d5;  --blue-soft: rgba(35,109,233,.1);   /* 选择 / 主操作 */
--lime: #82dd2d;  --lime-soft: rgba(130,221,45,.14);                          /* 能力 / 正常（光） */
--red: #ff5a50;   --red-text: #e0443b;    --red-soft: rgba(255,90,80,.11);    /* 危险 */
--focus: rgba(35,109,233,.8);                                                 /* 焦点环 */
```

### 圆角（4px 一档的 5 级，胶囊是唯一例外）

```css
--r-xs: 8px;  --r-sm: 12px;  --r-md: 16px;  --r-lg: 20px;  --r-xl: 24px;
```

对应关系（记住就不会选错）：**小控件**（按钮/输入/导航项）`sm` · **浮层**（下拉/气泡）`md` · **面板**（查询区/侧栏）`lg` · **大容器**（画布/看板列）`xl` · **贴边小件**（图标按钮/mini 控件）`xs`。品牌标 34×34 用 `sm`，胶囊一律 `999px`。

### 描边与材质高度

```css
--shade: 46,58,62;                      /* 所有中性透明的基色，深色翻成 0,0,0 */
--line: rgba(var(--shade), .085);       /* 分割线（弱） */
--line-strong: rgba(var(--shade), .11); /* 面板描边（强） */
--glass-line: rgba(255,255,255,.88);    /* 玻璃白边 */
--glass-line-soft: rgba(255,255,255,.7);

--e1: 0 1px 2px rgba(var(--shade),.05), 0 5px 14px rgba(var(--shade),.04);    /* 阅读面 */
--e2: 0 1px 3px rgba(var(--shade),.06), 0 12px 30px rgba(var(--shade),.055);  /* 高亮块 */
--e3: 0 2px 6px rgba(var(--shade),.07), 0 22px 50px rgba(var(--shade),.08);   /* 浮层 */
--edge: inset 0 1px 0 rgba(255,255,255,.92);        /* 顶部白高光 = 材质"厚度" */
--edge-strong: inset 0 1px 0 rgba(255,255,255,.98);
--e-accent / --e-accent-hover / --e-danger;         /* 主/危险按钮的彩色投影 */
```

阴影结构固定为 **接触阴影（1px）+ 环境阴影（大扩散）**，再加一道 `inset` 顶部白高光。三者缺一，材质立刻变"贴纸"。

### 场景面（这是这套设计最独特的一组）

```css
--stage: #dfe3e2;          /* 舞台：外框之外的底色 */
--frame: #17191d;          /* 深色圆角外框（浅色态也是深色） */
--canvas: #f6f8f7;         /* 工作区画布 */
--dark-surface: #131619;   /* 品牌标 / 深色块 */
--rail-bg / --pill-bg / --float-bg / --surface / --groove-bg / --input-bg / --hover-bg / --press-bg / --overlay
--surface-solid: #fbfcfc;  /* 需要实色时（浮层降级、画布底） */
```

### 仪器化排版

```css
--font-mono: ui-monospace,"SF Mono","JetBrains Mono",Menlo,Consolas,monospace;
--fs-display-xl: 56px;  /* 主卡读数 */  --fs-display-l: 40px;  /* 侧块读数 */
--fs-display-m: 28px;   /* 概览读数 */  --track-eyebrow: .14em;

--hatch-ink: rgba(var(--shade), .16);
--hatch: repeating-linear-gradient(135deg, var(--hatch-ink) 0 1.5px, transparent 1.5px 6px);
--tick: rgba(var(--shade), .22);  --tick-strong: rgba(var(--shade), .5);

--plate-bg: rgba(21,24,26,.9);     /* 深色铭牌：浅深两态都是深色面 */
--plate-line: rgba(255,255,255,.1);
--plate-ink: #f2f5f4;              /* 铭牌上的字 */
--plate-soft: rgba(255,255,255,.56);
```

`--hatch` 是**语义化的纹理**：只用于"区间 / 目标 / 当前柱 / 慢操作 / 失败占比"，不做装饰。一旦用它填背景装饰，语义就废了。

### 分类色（只区分类别，不表状态）

```css
--cat-1-bg #f6e7c4 / --cat-1-ink #7a5a16   /* 沙 */
--cat-2-bg #d7e7fb / --cat-2-ink #275a96   /* 天 */
--cat-3-bg #e4dcf7 / --cat-3-ink #5b4597   /* 丁香 */
--cat-4-bg #f7dce1 / --cat-4-ink #94384c   /* 玫瑰 */
--cat-5-bg #d8f0dc / --cat-5-ink #2d7140   /* 薄荷 */
```

用法：看板列色、泳道、占比条、组织分支、图谱节点分组。**不得**用来表示"正常/异常/警告"。

### 图谱用的 RGB 三元组

Canvas 里没法用 `rgba(var(--x))` 拼字符串以外的形式，所以单独给一组**逗号分隔的 RGB**：

```css
--graph-1..5: 186,140,52 / 58,122,206 / 122,96,204 / 200,90,118 / 58,150,92;
--graph-ink: 46,58,62;  --graph-accent: 35,109,233;  --graph-lime: 110,190,36;
--graph-danger: 224,68,59;  --graph-paper: 255,255,255;
--thread: rgba(var(--shade),.2);  --thread-active: rgba(35,109,233,.62);
--pulse-halo: rgba(35,109,233,.18);  --node-bg: rgba(255,255,255,.94);
--ambient-a: rgba(130,221,45,.07);  --ambient-b: rgba(35,109,233,.055);
```

`--cat-*` 是"浅底 + 深字"，`--graph-*` 是同一批色相的**中明度版**（画在 Canvas 上不能太浅）。两套同时在用是正常的，别合并。

### 布局与密度

```css
--rail-w: 232px;  --topbar-h: 64px;
--layer-overlay: 200; --layer-toast: 400;
--control-h: 36px; --control-h-sm: 30px;
--row-h: 48px; --cell-px: 16px;
:root[data-density="comfy"]   { --row-h: 56px; --cell-px: 18px; }
:root[data-density="compact"] { --row-h: 40px; --cell-px: 14px; }
--ease-premium: cubic-bezier(.16, 1, .3, 1);
```

密度**只动表格的行高与单元格内距**，不改字号、不改控件高度。否则一次切密度整站重排。

## 3. 深色：同语义，换材质

深色块不是把颜色调黑，是按这四条逐项映射：

1. `--shade` 从 `46,58,62` → `0,0,0`，于是所有 `rgba(var(--shade), x)` 的线与阴影自动成立；但 `--line` / `--line-strong` / `--glass-line` 必须**单独改成白色低透明**（`rgba(255,255,255,.07~.1)`），因为深色里"白色描边"才是描边。
2. 玻璃的白边 → 黑内阴影：`--edge: inset 0 1px 0 rgba(255,255,255,.06)`，`--pill-inset: inset 0 -1px 0 rgba(0,0,0,.2)`。
3. 场景面全部反向：`--stage #090b0c`、`--frame #000`、`--canvas #121517`、`--surface-solid #1b1f21`。
4. `--plate-*` 更深（`rgba(8,10,11,.78)`）——因为深色下铭牌要与浮层继续拉开。

浅色 **不要** 用 `prefers-color-scheme` 自动切；主题状态放在 `data-theme` 上，由用户设置决定（`light | dark | auto`）。

## 4. 外观设置（可直接抄）

`assets/composables/appearance.ts`：

```ts
export type ThemeMode = 'light' | 'dark' | 'auto'
export type Density = 'comfy' | 'regular' | 'compact'

export const appearance = reactive<Appearance>(load())
const darkQuery = window.matchMedia('(prefers-color-scheme: dark)')

function resolvedTheme() {
  if (appearance.theme === 'auto') return darkQuery.matches ? 'dark' : 'light'
  return appearance.theme
}
function apply() {
  const root = document.documentElement
  root.dataset.theme = resolvedTheme()
  root.dataset.density = appearance.density
}
watch(() => [appearance.theme, appearance.density], apply, { immediate: true })
darkQuery.addEventListener('change', () => { if (appearance.theme === 'auto') apply() })
```

三个必须做到的点：

- **挂载前应用**：`main.ts` 里 `import './composables/appearance'` 放在 `mount()` 之前，否则首屏闪白。
- **localStorage 读取全部 try/catch**（隐私模式下会抛），失败回落默认值。
- **账号切换只清会话数据**，不清外观偏好（`scaffold.appearance` 是设备级设置）。

## 5. 注册自定义属性（动画补间的隐藏前提）

```css
@property --fill { syntax: "<percentage>"; inherits: false; initial-value: 0%; }
```

开关的"青柠注入"就是补间 `--fill`。**未注册的自定义属性不能被补间**，会跳变。注册时 `inherits: false` 避免污染后代。

## 6. 基础层要点（`assets/styles/base.css`）

| 规则 | 值 | 理由 |
| --- | --- | --- |
| 正文基准 | `13px / 1.5` | 后台高密度信息，14–16px 会显得空 |
| 字体栈 | SF Pro → PingFang SC → Noto Sans SC → Microsoft YaHei | 全系统字体，**不联网下载** |
| 焦点环 | `outline: 2px solid var(--focus); outline-offset: 3px`，`:focus` 清空 | 键盘走一圈只有一种颜色 |
| 数字 | `.tnum { font-variant-numeric: tabular-nums }` | 表格与读数不跳位 |
| 等宽 | `.mono` 只给数字、编码、权限标识、时间 | 等宽滥用 = 风格崩塌 |
| 段落标题 | `.section-label` + 前置 7px 青柠点 + `box-shadow: 0 0 0 5px var(--lime-soft)` | 全站唯一"发光"许可点 |
| 颗粒层 | `.grain-layer` 固定层，`opacity .032`，静态、不接指针、不用混合模式 | 打散大面积渐变的色带 |
| 滚动条 | 8px，`background-clip: padding-box` | 细、低对比 |
| reduced-motion | 全局 `animation/transition-duration: .01ms` | 保留语义去过程 |

## 7. 常见错误

- ❌ 在深色主题里改布局尺寸（深色只换值）。
- ❌ 用 `--lime` 写文字；用 `--cat-*` 表示状态；用 `--hatch` 当背景纹理。
- ❌ 新增第 6 档圆角或第 4 档阴影，先问"现有 5/3 档里哪个不够用"。
- ❌ 组件里写 `rgba(0,0,0,.06)`：应该是 `rgba(var(--shade), .06)`，否则深色下白描边全黑。
- ❌ 密度切换时顺手改字号：表格会与控件错位。
