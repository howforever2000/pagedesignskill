# 珍珠玻璃 · 中后台设计系统（Pearl Glass Admin UI）

> **参考 / 项目主页：<https://github.com/howforever2000/pagedesignskill>**

把"网页后台"当成一台精密仪器来做：柔和灰白舞台上嵌一块深色圆角外框，外框里是几乎实色的导航轨与一张干净工作面；需要层级的地方用玻璃，需要读数的地方用等宽数字与刻度，需要状态的地方用颜色 **+** 文字双通道。

这个仓库同时是两样东西：

1. **一套可落地的中后台 UI 系统**——七层 CSS、62 个 Vue 组件、零图表库的图表族、十种已定稿版式、GSAP 动效语态、以及一层真折射的液态玻璃材质。
2. **一个可被 AI coding agent 加载的 skill**——`SKILL.md` + `references/`（分板块细节）+ `assets/`（逐字源码），按"整体 → 板块 → 细节"组织。

## 先看效果（不用构建）

| 打开 | 看什么 |
| --- | --- |
| **`showcase.html`**（双击即可） | 单文件展廊，9 节：令牌 / 材质与液态 / 仪器读数 / 控件 / 表格 / 图表 / 浮层 / 十种版式 / 动效。顶栏可切深浅色与密度 |
| `assets/showcase-preview.png` | 展廊的真渲染截图（1440×1000） |
| `assets/glass/liquid-glass-demo.html` | 液态玻璃"条纹尺子"对照页：条纹弯折 = 真折射生效 |
| `assets/glass/preview.png` | 液态玻璃真渲染实拍 |

`showcase.html` 直接引用 `assets/styles/*.css` 原文，所以**看到的就是落地时会得到的那套样式**，不是另写一份的 demo。

## 目录

```
SKILL.md                 整体：三层外壳 / 五条不可妥协 / 七层样式 / 令牌 / 组件契约 / 动效语态 / 移植规则
references/              分板块细节（02 令牌主题 … 13 液态玻璃）
assets/styles/           七层 CSS 原文（tokens / base / materials / components / instruments / layout / pages）
assets/components/       62 个 .vue（ui-* 控件 / layout-* 外壳 / business-* 业务 / charts-* 图表 / NeuralNet）
assets/composables/      motion / viewport / focus / list / view / appearance / neural / permissionGraph …
assets/glass/            液态玻璃材质包（CSS + 内联 SVG 滤镜 + Vue 组件 + composable + 对照页）
assets/reference-src/    上游设计基线的 DESIGN.md / AGENTS.md 与许可证
showcase.html            单文件展廊
```

## 九个板块

| 板块 | 内容 | 对应文件 |
| --- | --- | --- |
| 令牌与主题 | 字色五档、语义色、分类色、圆角 5 档、e1/e2/e3、深浅双态、密度 | `references/02` · `styles/tokens.css` |
| 材质 | 四配方玻璃（rail / pill / float / surface）+ 槽 + 指针光 + 降级 | `references/03` · `styles/materials.css` |
| **液态玻璃** | 低模糊 + 位移折射 + 边缘透镜环 + 指针光斑 + 色散（第五配方，真折射） | `references/13` · `assets/glass/` |
| 外壳 | 舞台 → 深色外框 → 导航轨 + 顶栏 → 内容区；页面头 / 查询区 / 面板 / 分页 | `references/04` · `styles/layout.css` |
| 控件 | 按钮、输入、下拉、勾选、开关、分段、标签、树、表格、弹窗、抽屉、Toast 牌堆 | `references/05` · `styles/components.css` |
| 仪器化读数 | 显示级读数、逐位滚动、深色铭牌、环比胶囊、刻度尺、斜线语义 | `references/06` |
| 图表 | 趋势 / 柱 / 刻度环 / 热力格 / 时间轴泳道，全手写 SVG+DOM | `references/07` |
| 图谱与画布 | 珍珠球、玻璃刻度表盘、三层下钻、Canvas/DOM 分工、性能红线 | `references/08` |
| 版式与动效 | 十种版式（Bento、横带、看板、矩阵、溯源、星图、样本册、阶梯、流水线、登录）+ 五语态 | `references/09` · `references/10` |

另有两份实操：`references/11`（页面配方：列表页 20 行最短版、`useListPage` 九条契约）与 `references/12`（验收清单 + 反模式总表）。

## 三种用法

**① 当 skill 用**（推荐给 agent 工作流）

```bash
git clone https://github.com/howforever2000/pagedesignskill.git \
  ~/.pi/agent/skills/pearl-glass-admin-ui
```

之后说"做个珍珠玻璃风格的后台 / 这个列表页照这套做"，agent 会加载 `SKILL.md` 并按板块索引跳转。

**② 当组件库用**

按 `assets/README.md` 的还原规则落位（`ui-Button.vue` → `src/components/ui/Button.vue`），`main.ts` 按七层顺序引样式：

```ts
import './styles/tokens.css'      // 1 令牌
import './styles/base.css'        // 2 基础
import './styles/materials.css'   // 3 材质
import './styles/components.css'  // 4 控件
import './styles/instruments.css' // 5 仪器
import './styles/layout.css'      // 6 外壳
import './styles/pages.css'       // 7 页面
```

依赖只有 `vue` + `vue-router` + `gsap`。**没有** UI 组件库、图表库、three、字体文件。

**③ 只要视觉**

读 `references/02`（令牌）+ `03`（材质）+ `04`（外壳）+ `06`（读数）就能复刻气质，其余是可选深水区。React / Svelte / Tailwind 的移植要点在 `SKILL.md` §十。

## 来源与许可

**参考 / 上游基线**（详见 `NOTICE.md`）：

- **<https://github.com/howforever2000/pagedesignskill>** —— 本仓库主页与参考
- [wbr664393425-lgtm/scaffold-master](https://github.com/wbr664393425-lgtm/scaffold-master) · MIT —— 七层样式、组件与文档的原始基线（`assets/` 下的 Vue/CSS 与其逐字一致，已校验 SHA256）
- [JUEMING-006/skill-liquid-glass](https://github.com/JUEMING-006/skill-liquid-glass) · Apache-2.0 —— 液态玻璃的**光学模型与参数规范**（Android/Kotlin + RuntimeShader；仅借参数，未复制代码）
- [gerrywrittenhousea76-design/fu-liquiglass-skill](https://github.com/gerrywrittenhousea76-design/fu-liquiglass-skill) · MIT —— Web 侧玻璃分层、降级策略与 QA 清单

本仓库新增内容（`references/` 全部、`assets/glass/`、`showcase.html`、`SKILL.md`）以 **MIT** 发布，见 `LICENSE`。

> 上游 MIT/Apache 代码的版权声明与许可证全文保留在 `assets/reference-src/LICENSE-*` 与 `NOTICE.md`。
