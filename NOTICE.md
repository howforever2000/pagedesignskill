# NOTICE · 来源与第三方声明

本仓库的视觉系统与组件源码并非全部原创，按下列来源组织与再发布。原始版权归各作者所有。

## 1. 项目主页 / 参考

- <https://github.com/howforever2000/pagedesignskill>
  本仓库的规范、文档与展廊以此为主页；引用或分发时请保留该链接。

## 2. 设计基线（代码与文档的原始来源）

**wbr664393425-lgtm/scaffold-master** — MIT
<https://github.com/wbr664393425-lgtm/scaffold-master>

`assets/styles/*.css`、`assets/components/*.vue`、`assets/composables/*.ts`、`assets/data-icons.ts`、
`assets/main.ts`、`assets/package.json` 均取自该仓库 `scaffold-vue/src`，**逐字一致**（仅文件名被压平，
SHA256 已校验），未作代码改动。`assets/reference-src/DESIGN.md`、`AGENTS.md`、`README.md`、`PROJECT_MAP.md`
亦为其原文，作为设计规范溯源。

许可证全文：`assets/reference-src/LICENSE-scaffold-master`

```
MIT License · Copyright (c) 2026 wbr664393425-lgtm
```

## 3. 液态玻璃的参考实现

### 3.1 JUEMING-006/skill-liquid-glass — Apache-2.0

<https://github.com/JUEMING-006/skill-liquid-glass>

仅参考其**光学模型与参数规范**：`blur 2dp → lens(refractionHeight 12dp, amount 24dp, chromaticAberration)`
的效果顺序、常驻/按压的高光与阴影曲线、SDF 折射公式，以及"低模糊 + 折射"而非"大模糊"的取向。

**未复制其任何 Kotlin 代码**（该实现依赖 Android 12+ RenderEffect / Android 13+ RuntimeShader，
与本仓库的 Web 渲染栈不兼容）。`references/13-liquid-glass.md` 中引用的公式为转写说明，不是源码。
其许可证为 Apache-2.0，全文见 `assets/reference-src/LICENSE-skill-liquid-glass` 与
`assets/reference-src/NOTICE-skill-liquid-glass`。

### 3.2 gerrywrittenhousea76-design/fu-liquiglass-skill — MIT

<https://github.com/gerrywrittenhousea76-design/fu-liquiglass-skill>

参考其 Web 侧做法：玻璃的六层构成（tint / backdrop-filter / 1px 描边 / 定向高光 / 外阴影 / 内阴影）、
`@supports` 渐进增强、`forced-colors` 与 `prefers-reduced-transparency` 降级、以及 QA 清单的检查项。

许可证全文：`assets/reference-src/LICENSE-fu-liquiglass`

```
MIT License · Copyright (c) 2026 FU—Liquiglass contributors
```

## 4. 本仓库新增内容

以下内容由本仓库原创，以 MIT 发布（见 `LICENSE`）：

- `SKILL.md`、`references/02` – `references/13`（对上游规范的拆解、参数换算、验收清单与反模式总表）
- `assets/glass/`（`liquid-glass.css`、`liquid-filters.svg`、`LiquidGlass.vue`、
  `LiquidGlassFilters.vue`、`useLiquidGlass.ts`、`liquid-glass-demo.html`）
- `showcase.html`、`assets/showcase-preview.png`
- 上游代码的**增量说明**（`assets/README.md`、本文件）

## 5. 使用注意

- 本仓库不包含任何 Apple 商标、字体文件、产品截图或受保护页面内容；玻璃材质是对光学与交互原则的
  原创复现。
- 若你二次分发，请同时保留 `LICENSE`、本 `NOTICE.md`，以及 `assets/reference-src/` 下的上游许可证。
