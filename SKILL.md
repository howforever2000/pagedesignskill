---
name: pearl-glass-admin-ui
description: >-
  珍珠玻璃（Pearl Glass）中后台界面设计系统，从 scaffold-master 完整蒸馏，含可直接复制的 CSS 与 Vue 组件源码。
  用于两头：1) 整体——一套后台的视觉立论与外壳语法（柔和灰白舞台 + 深色圆角外框 + 导航轨/顶栏工作区 + 页面头/查询区/面板/分页），
  浅色与深色共用一套语义令牌；2) 分板块细节——令牌与主题、四种玻璃材质、基础控件（按钮/输入/下拉/开关/分段/表格/弹窗/抽屉）、
  仪器化读数（显示级数字/深色规格铭牌/环比胶囊/刻度尺/悬停名片）、图表族（趋势/柱/刻度环/热力格/泳道）、
  图谱舞台与 Canvas 画布（珍珠球/刻度表盘/关系图/神经网络背景）、十种版式（Bento 工作台/全幅登录/看板分列/权限矩阵/
  权限溯源/菜单星图/字典样本册/岗位阶梯/生成流水线/横带分层）、液态玻璃材质（真折射 feDisplacementMap + 边缘透镜环 +
  指针光斑 + 色散，含可直接用的 CSS/SVG/Vue 组件与降级矩阵）、GSAP 动效语态（蓄/放/导/结/停摆）、页面配方与验收清单。
  触发词：后台界面、中后台设计、管理后台 UI、设计系统、设计令牌、珍珠玻璃、玻璃拟态、glassmorphism、
  液态玻璃、liquid glass、液体玻璃、折射、refraction、色散、chromatic aberration、feDisplacementMap、玻璃材质、
  admin dashboard、仪表盘、工作台、登录页、列表页、看板、权限矩阵、组织架构画布、数据可视化排版、图表、
  动效、微交互、暗色主题、design tokens、深色外框、仪器化读数、漂亮的后台。
version: 1.0.0
---

# 珍珠玻璃中后台界面系统

一句话立论：**把「网页后台」当成一台精密仪器来做** —— 柔和灰白舞台上嵌一块深色圆角外框，外框里是几乎实色的导航轨和一张干净的工作面；需要层级的地方用玻璃，需要读数的地方用等宽数字与刻度，需要状态的地方用颜色 + 文字双通道。克制是主调，仪器化是风格。

## 一、先读整体，再落板块（使用顺序）

> **想先看效果**：双击打开根目录的 `showcase.html`（单文件展廊：9 节、令牌/材质/控件/表格/图表/十种版式/浮层/动效全在里面）。
> 它直接引 `assets/styles/*.css` 原文，所以看到的就是会落地的那套样式；建议 1440 宽看，深浅色/密度可在顶栏切。

| 步骤 | 做什么 | 读哪份 |
| --- | --- | --- |
| 1 | 弄清三层结构、五条不可妥协、七层样式与引入顺序 | 本文件 §二 ~ §六 |
| 2 | 铺令牌、主题、密度（先做这步，其余全部引用令牌） | `references/02-tokens-theming.md` |
| 3 | 定四种玻璃材质与降级策略 | `references/03-materials.md` |
| 4 | 搭外壳（舞台/外框/导航轨/顶栏/内容区）与页面骨架 | `references/04-shell-and-page.md` |
| 5 | 拉基础控件（按钮、输入、下拉、开关、分段、表格、弹窗、抽屉、提示） | `references/05-controls.md` |
| 6 | 加「仪器化」读数与装饰语法（铭牌、环比、刻度尺、浮条） | `references/06-instruments.md` |
| 7 | 上图表（趋势、柱、刻度环、热力格、泳道） | `references/07-charts.md` |
| 8 | 需要「舞台级」视觉主角时上图谱/画布 | `references/08-graph-stage.md` |
| 9 | 选版式（十个已定稿版式 + 视图切换） | `references/09-view-layouts.md` |
| 10 | 动效只从统一入口取，按语态选 | `references/10-motion.md` |
| 11 | 逐字照抄页面配方（登录 / 列表 CRUD / 工作台） | `references/11-page-recipes.md` |
| 12 | 交付前跑验收清单与反模式扫描 | `references/12-acceptance.md` |
| + | 需要**真折射/色散**的液态玻璃（第五配方） | `references/13-liquid-glass.md` |

**只用一两个板块时**：先铺 02 + 03（否则颜色、圆角、阴影没有来源），再跳到你需要的板块。不要跳过令牌层去手写颜色值。

## 二、三层结构（整体）

```
.stage            舞台：整页底色 var(--stage)，8px 内距，裁切
└ .app-frame      深色圆角外框：10px 边框 var(--frame)，圆角 38px，内部分两列
  ├ .rail         导航轨（宽 var(--rail-w)=232px，材质 .m-rail）
  └ .workspace    grid 行 = 顶栏 + 内容
    ├ .topbar     64px，面包屑 + 全局搜索 + 外观/用户菜单
    └ .content    唯一滚动容器（overscroll-behavior: contain）
      └ .page     26px 28px 40px，页面内容的统一内距
```

这套结构一次性解决三件事：**边界**（深色外框把网页从浏览器里"切"出来，像一块屏幕）、**纵深**（舞台 → 外框 → 工作面 → 玻璃浮层，四层高度彼此分明）、**滚动责任**（只有 `.content` 滚动，顶栏可以"凝结"出一层玻璃）。

页面内部一律四段式：

```
.page-head      标题 + 说明 + 右侧（规格铭牌 / 主操作）      —— 大标题去掉英文眉标
[.search-form]  查询区：玻璃面板，字段宽度 200 / 260px，动作靠右
.panel          表格 / 内容面板：标题 + meta + 工具（刷新/导出）+ 内容 + 分页
[.float-bar]    勾选后从底部升起的深色玻璃浮条（批量操作 / 未保存变更）
```

`stack` 负责段间距（16px），`split` 负责左树右表（256px + 1fr），这两种栅格是全部业务页的公共骨架。

## 三、五条不可妥协

1. **令牌唯一来源**。颜色、圆角（8/12/16/20/24）、阴影（e1/e2/e3）、字色（4 档）、行高密度只从 `tokens.css` 取。页面里出现 `#236de9`、`border-radius: 12px`、`rgba(0,0,0,.06)` 这类裸值，就是缺陷。
2. **颜色只表意，形态也表意**。蓝=选择/主操作，青柠=正常状态，红=危险；分类色（沙/天/丁香/玫瑰/薄荷）只区分类别、**不表状态**。任何状态必须同时有文字或图标，不能只靠颜色。
3. **玻璃只用于层级**。四种材质（`m-rail` / `m-pill` / `m-float` / `m-surface`）靠"背景不透明度 + 模糊 + 饱和度 + 白边"拉开，**不换颜色**。表格和正文永远落在 `m-surface`（浅色态关闭 backdrop-filter），玻璃不降低可读性。
4. **一页一个视觉主角**。工作台是主卡，溯源是图谱舞台，登录是左侧神经网络画布；其余信息缩成小块（读数、铭牌、胶囊）。两个主角等于没有主角。
5. **动效必须有语态**。每条动效回答"这是蓄/放/导/结/停摆中的哪一种"，说不出就是装饰，删掉。常驻动画只动 `transform` / `opacity`，GSAP 接管过的属性不得再挂 CSS `transition`。

## 四、七层样式与引入顺序

| 层 | 文件 | 只能写什么 |
| --- | --- | --- |
| 1 令牌 | `styles/tokens.css` | 颜色、字色、尺寸、圆角、阴影、主题、密度 |
| 2 基础 | `styles/base.css` | 重置、排版、焦点环、颗粒层、无障碍降级 |
| 3 材质 | `styles/materials.css` | 四种玻璃配方 + 槽 + 指针光 |
| 4 控件 | `styles/components.css` | 按钮、输入、下拉、表格、标签、浮层 |
| 5 仪器 | `styles/instruments.css` | 眉标、读数、铭牌、刻度、图表、泳道、画布、看板、矩阵、浮条 |
| 6 外壳 | `styles/layout.css` | 舞台、外框、导航、顶栏、页面、分栏 |
| 7 页面 | `styles/pages.css` | 登录、工作台、生成预览等**单个页面独有**排布 |

```ts
// main.ts —— 顺序即层叠顺序，不能调换
import './styles/tokens.css'
import './styles/base.css'
import './styles/materials.css'
import './styles/components.css'
import './styles/instruments.css'
import './styles/layout.css'
import './styles/pages.css'
```

硬性规则：**通用变化写回所属层，禁止用页面选择器覆盖整个控件库**。改了 `components.css` 里的按钮，要同时回归它被直接使用的所有页面。

## 五、令牌速查（完整表见 02）

```css
--ink / --ink-muted / --ink-soft / --ink-faint   /* 正文 / 次级正文 / 标签 / 元信息 */
--blue #236de9   --leaf-text #58a021   --red-text #e0443b
--r-xs 8 / --r-sm 12 / --r-md 16 / --r-lg 20 / --r-xl 24   /* 胶囊例外 999 */
--e1 /* 阅读面 */  --e2 /* 高亮块 */  --e3 /* 浮层 */
--rail-w 232px  --topbar-h 64px  --control-h 36px  --row-h 48px
--font-mono /* 只给数字、编码、权限标识、时间 */
--fs-display-xl 56 / -l 40 / -m 28   /* 显示级读数三档 */
--hatch /* 135° 斜线：只表示区间、当前柱、慢操作 */
--plate-bg /* 深色铭牌：浅深两态都是深色面 */
--cat-1..5-bg/-ink  /* 分类色，不表状态 */
--graph-1..5 / --graph-ink / --graph-accent  /* Canvas 用的 RGB 三元组 */
```

深色不是"另一套设计"，是同一套语义换材质：`data-theme="dark"` 里 `--shade` 翻成 `0,0,0`，`--line` 变成白色低透明，玻璃配方的白色边变成黑色内阴影。密度（`data-density="comfy|compact"`）只改 `--row-h` 与 `--cell-px`。

## 六、材质四配方（代码见 03）

```css
.m-rail    { background: var(--rail-bg);            backdrop-filter: blur(22px); }
.m-pill    { border:1px solid var(--glass-line); background: var(--pill-bg);
             box-shadow: var(--e2), var(--edge-strong), var(--pill-inset);
             backdrop-filter: blur(22px) saturate(1.18); }
.m-float   { border:1px solid var(--glass-line); background: var(--float-bg);
             box-shadow: var(--e3), var(--float-inset);
             backdrop-filter: blur(28px) saturate(1.08); }
.m-surface { border:1px solid var(--line-strong); background: var(--surface);
             box-shadow: var(--edge), var(--e1); }   /* 无 backdrop-filter */
```

选材质的问句：**这块东西是"导航"还是"被举起的选择"还是"压住一切"还是"给人读"？** 分别对应 rail / pill / float / surface。同一屏里出现第五种静态配方，就是失控。

### 六·补、液态玻璃（第五配方，可选）

四配方是**磨砂玻璃**（大模糊 + 半透明 + 白边）；液态是**透镜玻璃**（低模糊 + 背景位移折射 + 边缘增亮）。

```css
.m-liquid            /* tint + 边缘环 + 镜面边 + 内壁厚度（不做 backdrop-filter） */
.m-liquid__refract   /* 唯一做 backdrop-filter 的层：blur → saturate → url(#lg-refract) */
.m-liquid__edge      /* 边缘透镜环（content-box / border-box 相减遮罩） */
.m-liquid__sheen     /* 指针光斑（screen 混合，仅材质语义） */
```

三条硬规：① 一屏 `.m-liquid` ≤ 3，单块面积 ≤ 视口 25%；② 表格 / 正文 / 长列表继续用 `.m-surface`；③ 折射是渐进增强，
关掉 `backdrop-filter` 后必须仍可用。完整参数表（上游 blur 2dp / lens 12+24 / 色散 / 按压曲线）、内联 SVG 滤镜、
SDF 升级路径、用「条纹尺子」验收的方法 → `references/13-liquid-glass.md`。

## 七、组件契约（谁负责什么）

- 列表页：`ListPage` + `useListPage`（树列表 `useTreeListPage`）。页面只给 `list`、`columns`、`#search` 字段、`cell-<key>` 插槽。查询 / 重置 / 分页 / 导出 / 批量浮条是天生的，不许重写。
- 表单：`FormDialog` + `Field` + `TextInput` / `Select` / `Switch` / `Checkbox`。提交显示真实等待态，错误留在字段或统一提示。
- 权限：`PermissionButton`（后端同权限码）。前端隐藏不替代后端校验。
- 引用数据：`DictSelect` / `DictTag` / `DeptTree` / `DeptSelect` / `UserSelect`（可传入已有选项，避免重复请求）。
- 读数：`Metric` / `Odometer`（逐位滚动）、`SpecPlate`（只读深色铭牌）、`DeltaPill`（环比，上期为 0 传 `fresh` 显示"新增"）、`Ruler`（刻度尺 + 当前位置）。
- 层级浮层共用 `focus.ts`：后开的置顶、Escape 与焦点只作用于最上层、关闭后焦点回到触发器。
- 视图切换：`ListPage` 的 `altView` + `#alt` 插槽，偏好由 `view.ts` 按页面记在本机，820px 以下首次进入用表格。

## 八、动效语态（完整 API 见 10）

| 语态 | 场景 |
| --- | --- |
| 蓄 Charge | 悬停抬升、输入聚焦、下拉展开 |
| 放 Discharge | 按压、主按钮涟漪（从点击点化开）、弹窗从触发点展开、列表行生长成抽屉、浮条升起 |
| 导 Conduct | 折线描绘与形变、刻度环逐根点亮、泳道时间块生长、"现在"线推进 |
| 结 Crystallize | 读数逐位滚动落定、柱子与占比条生长、看板卡片落位、登录对勾圆环、图谱开场涟漪 |
| 停摆 Halt | 抽屉收回原行、拖拽取消飞回、浮条下沉 |

三条硬约束：并列卡片 `from: center` 展开、阅读序内容与带连线节点 `from: start`；`prefers-reduced-motion` 或页面在后台时**直接进终态**（Vue 过渡完成回调必须可靠执行）；组件卸载清理监听与焦点，快速取消/连续切换不得留下不可点遮罩。

## 九、源码资产（assets/，逐字原文，可直接复制）

```
assets/styles/            tokens / base / materials / components / instruments / layout / pages .css
assets/components/        ui-*.vue（27 个控件）layout-*.vue（6 个外壳件）business-*.vue（19 个业务件）
                          charts-*.vue（6 个图表）NeuralNet.vue、Icon.vue
assets/composables/       motion / viewport / focus / view / list / appearance / neural / permissionGraph / toast / confirm ...
assets/data-icons.ts      图标名到 path 的映射（Icon.vue 用）
assets/package.json       gsap ^3.15 + vue ^3.5 + vue-router ^4.5（无 UI 库、无图表库）
assets/reference-src/     上游仓库的 DESIGN.md / AGENTS.md / README.md / PROJECT_MAP.md（原始规范，供溯源）
assets/glass/            液态玻璃：liquid-glass.css、liquid-filters.svg、LiquidGlass.vue、LiquidGlassFilters.vue、
                         useLiquidGlass.ts、liquid-glass-demo.html（条纹尺子对照页）、preview.png（真渲染实拍）
assets/README.md          文件名压平后的目录还原规则（`ui-Button.vue` → `components/ui/Button.vue`）与最小可跑步骤
showcase.html            单文件展廊（根目录）：9 节、~100 个组件/材质/版式实例，双击即可看
assets/showcase-preview.png  展廊的真渲染截图（1440×1000）
```

> 组件文件是**扁平命名**的：`components/ui-Button.vue` 就是 `src/components/ui/Button.vue`。相对导入（`./Odometer.vue`、`@/components/ui/Button.vue`）在还原目录后即可直接用。

技术栈假设：Vue 3 `<script setup>` + TS + Vite + GSAP 3（Flip 插件）+ 纯 SVG/Canvas 手绘图表，**不引入 Element Plus / ECharts / three**。

## 十、移植到其它栈

- **React / Svelte**：`assets/styles/*.css` 与 `assets/components/ui-*.vue` 的 `<template>` 结构可 1:1 照搬；把 `defineProps` 映射成 props 类型，把 `withDefaults` 的默认值写成解构默认值。CSS 类是全局的，无需改选择器。
- **CSS 框架在场（Tailwind / UnoCSS）**：不要用 utility 重写令牌。把 `tokens.css` 的 `:root` 变量保留，用 `theme.extend` 把 `--blue`、`--r-sm`、`--e2` 暴露成 `colors.blue`、`radius.sm`、`shadow.e2`，再让组件类继续存在。
- **无 GSAP**：`motion.ts` 里的 `EASE` / `DUR` 与五语态表照搬；用 Web Animations API 替换 `gsap.to`，`spring` 用 rAF 自己积分（文件里有 20 行参考实现），`Flip` 用 `getBoundingClientRect` 前后快照 + transform 手写。
- **只要视觉、不要代码**：把 02（令牌）+ 03（材质）+ 04（外壳）+ 06（仪器读数）读完即可复刻气质，其余是可选深水区。

## 十一、交付前自检（简版）

- [ ] 页面里没有裸色值 / 裸圆角 / 裸阴影；全部走令牌
- [ ] 一屏只有一种玻璃配方承载层级，且有一个且只有一个视觉主角
- [ ] 状态色之外的状态表达（文字或图标）存在；分类色没被用来表示好坏
- [ ] 列表页具备查询 / 重置 / 分页 / 导出 / 状态 / 行操作，`col-actions` 吸附右侧
- [ ] 浅色、深色、820px 窄屏、键盘、减少动态五条通道都走查过
- [ ] 所有动效说得出来态；后台/减少动态下直接终态；无残留遮罩
- [ ] 文案是业务中文，区块标题只有中文，没有英文眉标与 01/02 编号

完整版见 `references/12-acceptance.md`。

## 十二、参考与来源

- **项目主页 / 参考**：<https://github.com/howforever2000/pagedesignskill>
- **设计基线（代码与文档原文）**：[wbr664393425-lgtm/scaffold-master](https://github.com/wbr664393425-lgtm/scaffold-master) — MIT；`assets/` 下的 Vue/CSS 与其逐字一致
- **液态玻璃光学模型**：[JUEMING-006/skill-liquid-glass](https://github.com/JUEMING-006/skill-liquid-glass) — Apache-2.0；仅参考参数规范与 SDF 公式，未复制其 Kotlin 代码
- **液态玻璃分层与降级**：[gerrywrittenhousea76-design/fu-liquiglass-skill](https://github.com/gerrywrittenhousea76-design/fu-liquiglass-skill) — MIT

第三方声明的完整版见仓库根目录 `NOTICE.md`；上游许可证全文保留在 `assets/reference-src/LICENSE-*`。
