# assets/ 使用说明（文件是扁平存放的，路径规则见下）

这些文件取自上游仓库 `wbr664393425-lgtm/scaffold-master` 的 `scaffold-vue/src`，**内容与上游逐字一致**，仅文件名被压平以便单目录存放。

## 1. 还原目录结构

| 本目录文件名 | 还原到 |
| --- | --- |
| `styles/*.css` | `src/styles/*.css` |
| `components/ui-Button.vue` | `src/components/ui/Button.vue` |
| `components/layout-AppShell.vue` | `src/components/layout/AppShell.vue` |
| `components/business-ListPage.vue` | `src/components/business/ListPage.vue` |
| `components/charts-TrendChart.vue` | `src/components/charts/TrendChart.vue` |
| `components/Icon.vue` / `components/NeuralNet.vue` | `src/components/Icon.vue` / `src/components/NeuralNet.vue` |
| `composables/*.ts` | `src/composables/*.ts` |
| `data-icons.ts` | `src/data/icons.ts` |
| `main.ts` | `src/main.ts` |
| `package.json` / `vite.config.ts` | 项目根 |
| `glass/*` | `src/components/glass/*`（`.css`、`.svg` 放 `src/styles/` / `src/assets/` 也可，只要路径对） |

规则：**文件名里第一个 `-` 之前的部分是子目录名**（`ui` / `layout` / `business` / `charts`），之后是原文件名。`Icon.vue`、`NeuralNet.vue` 没有前缀，属于 `components/` 根。

## 2. 最小可跑步骤

```bash
# 1) 建一个 Vue3 + Vite + TS 工程
npm create vite@latest my-admin -- --template vue-ts && cd my-admin

# 2) 装依赖（只需要这两类）
npm i vue-router gsap

# 3) 按 §1 还原文件；配置 @ → src 别名（vite.config.ts 里有现成写法）

# 4) main.ts 里按顺序引入七层样式（顺序不能换）
#    tokens → base → materials → components → instruments → layout → pages
```

相对导入（`./Odometer.vue`、`@/components/ui/Button.vue`）在还原目录结构后即可正常工作；如果你不想还原，需要手动把相对导入改成扁平名。

## 3. 依赖清单

```json
{ "dependencies": { "gsap": "^3.15.0", "vue": "^3.5.13", "vue-router": "^4.5.0" } }
```

**没有** UI 组件库、没有图表库、没有 three、没有字体文件（系统字体栈，不联网）。

## 3·补、液态玻璃（glass/）

`glass/` 是在七层样式之外的**增量包**（不改动上游任何文件）：

1. `liquid-glass.css` → 引入到 `components.css` 之后、`instruments.css` 之前（或任意位置，它只定义 `.m-liquid`）。
2. `LiquidGlassFilters.vue` → 在 `App.vue` / `AppShell.vue` 根挂**一次**（滤镜必须内联）。
3. `LiquidGlass.vue` + `useLiquidGlass.ts` → 放同一目录，按需引入。
4. `liquid-glass-demo.html` → 双击即可看的对照页（条纹尺子）；`preview.png` 是它的真渲染截图。

## 4. 建议的阅读顺序

1. `reference-src/DESIGN.md` —— 上游原始设计规范（本 skill 的 references 是对它的展开与工程化补充）。
2. `styles/tokens.css` —— 所有取值的唯一来源。
3. `styles/materials.css` —— 四种玻璃，只有 80 行。
4. `styles/layout.css` —— 外壳与页面骨架。
5. `styles/components.css` → `styles/instruments.css`（后者 75KB，按需查）。
6. `composables/motion.ts` —— 动效唯一入口。

## 5. 与上游的差异

`styles/`、`components/`、`composables/` 与上游**逐字一致**（SHA256 已校验），只做了“复制 + 压平文件名”。

本 skill 的两处增量：

1. `glass/` —— 液态玻璃材质包（溯源与参数见 `references/13-liquid-glass.md`）。
2. 根目录 `showcase.html` —— 单文件展廊，引 `assets/styles/*.css` 原文，把材质/控件/图表/版式/浮层/动效一次摊开；`assets/showcase-preview.png` 是它的真渲染截图。

上游另有 `scaffold-system/`（Spring Boot 后端）与部署配置，与本 skill 无关。
