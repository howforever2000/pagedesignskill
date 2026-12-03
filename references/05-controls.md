# 05 · 基础控件

> 文件：`assets/styles/components.css`（26KB，全部控件样式）
> 组件：`assets/components/ui-*.vue`（27 个）、`assets/components/business-*.vue` 里的表单/权限件

## 0. 两条铁律（写在 components.css 头部）

1. **交互控件的 `transition` 只留 `color / background / border-color / box-shadow`**，`transform` 与 `opacity` 归 GSAP（按压、悬停抬升、入场）。两边同时管同一个属性 = 抖动 + 覆盖不掉。
2. **焦点环画在外壳上，跟随圆角**：`:focus { outline: none }` + `:focus-visible { outline: 2px solid var(--focus) }`。输入框用 `:focus-within`（因为真实 input 在壳里），下拉/分段用 `:has(button:focus-visible)`。

## 1. 按钮

```css
.btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 7px;
  height: var(--control-h); padding: 0 15px; border-radius: var(--r-sm);
  font-size: 13px; font-weight: 620; letter-spacing: .005em;
  white-space: nowrap; flex: none; user-select: none;
  transform-origin: 50% 68%;     /* 缩放时重心偏下，像真的按下去 */
  transition: color .2s ease, background .2s ease, border-color .2s ease, box-shadow .2s ease;
}
.btn-sm { height: var(--control-h-sm); padding: 0 11px; font-size: 12.5px; border-radius: var(--r-xs); gap: 5px; }

.btn-primary   { color:#fff; background: var(--blue); box-shadow: var(--e-accent); font-weight: 660; }
.btn-primary:hover:not(:disabled) { background: var(--blue-hover); box-shadow: var(--e-accent-hover); }
.btn-secondary { color: var(--ink); }                 /* 配 .m-pill —— 玻璃次级按钮 */
.btn-ghost     { color: var(--ink-muted); }           /* hover: 只换字色 + --hover-bg */
.btn-text      { color: var(--blue); height: auto; padding: 4px 6px; }   /* 表格行内操作 */
.btn-text.is-danger { color: var(--red-text); }
.btn-danger    { color:#fff; background: var(--red); box-shadow: var(--e-danger); }
.btn:disabled  { opacity: .5; }
```

五变体各自只干一件事：`primary` 一屏一个（主操作）、`secondary` = 玻璃块（次级动作、工具栏图标旁的按钮）、`ghost` = 无壳（取消/重置）、`text` = 行内链接（编辑/删除，`size="sm"`）、`danger` 只给真删除。

```vue
<!-- ui-Button.vue：variant / size / icon / loading / block，语义与样式一一对应 -->
<button :class="['btn', `btn-${variant}`, size==='sm' && 'btn-sm', variant==='secondary' && 'm-pill']"
        :disabled="disabled || loading" :aria-busy="loading || undefined">
  <span v-if="loading" class="spinner" aria-hidden="true" />
  <Icon v-else-if="icon" :name="icon" :size="size==='sm' ? 14 : 16" />
  <slot />
</button>
```

要点：`loading` 时**换成 spinner 但不改变宽度**（图标位被替身占住），并且 `aria-busy`；不要给按钮做 `width: 0 → auto` 的加载态动画。

## 2. 图标按钮

```css
.icon-btn { width:32px; height:32px; border-radius: var(--r-xs); color: var(--ink-soft); }
.icon-btn:hover:not(:disabled) { color: var(--ink); background: var(--hover-bg); }
.icon-btn.is-bordered { border:1px solid var(--line-strong); background: var(--input-bg); box-shadow: var(--edge); }
.icon-btn-sm { width:28px; height:28px; }
```

**`label` 属性是必填的**（生成 `aria-label` 中文名称）。工具栏里的图标按钮一律 `bordered`，因为它们是"有壳的物件"，与文字按钮同层。

## 3. 表单字段与输入

```css
.field { display:flex; flex-direction:column; gap:7px; min-width:0; }
.field-label { font-size:12px; font-weight:600; color: var(--ink-muted); }
.field-label .req { color: var(--red-text); font-weight:700; }   /* 必填星号 */
.field-hint  { font-size:11.5px; color: var(--ink-soft); }
.field-error { font-size:11.5px; color: var(--red-text); }

.input-shell {
  display:flex; align-items:center; gap:8px; min-width:0;
  height: var(--control-h); padding: 0 12px;
  border:1px solid var(--line-strong); border-radius: var(--r-sm);
  background: var(--input-bg); box-shadow: var(--edge); color: var(--ink-soft);
  transition: border-color .2s ease, box-shadow .2s ease, background .2s ease;
}
.input-shell:focus-within {                    /* 焦点环在外壳上，跟随圆角 */
  outline: 2px solid var(--focus); outline-offset: 2px;
  border-color: transparent;
}
.input-shell.is-invalid { border-color: var(--red); }
.input-shell.is-invalid:focus-within { outline-color: var(--red); }
.input-shell.is-multiline { height:auto; align-items:stretch; padding: 9px 12px; }
.input-shell input, .input-shell textarea {
  flex:1; min-width:0; width:100%; height:100%; padding:0;
  border:0; background:transparent; color: var(--ink); font-size:13px; outline:none;
}
```

为什么用"外壳 + 内嵌 input"而不是直接给 input 加样式：这样前置图标、后缀清除按钮、`is-invalid`、`is-multiline` 都能复用同一层壳，焦点环也只有一处需要维护。

`.field > .segmented { align-self: flex-start }` 是必要的补丁：否则纵向 flex 会把分段控件拉成整行宽，槽右侧留一大片空白。

## 4. 下拉选择（`ui-Select.vue`，6.9KB）

```css
.select-menu {
  position: fixed; z-index: 120;            /* fixed，不受父级 overflow 裁切 */
  min-width: 160px; max-height: 300px;
  display:flex; flex-direction:column; padding:6px; border-radius: var(--r-md);
  overflow: hidden;
}
.select-option { min-height:34px; padding: 0 10px; border-radius: var(--r-xs); font-size:13px; }
.select-option.is-active   { background: var(--hover-bg); }
.select-option.is-selected { color: var(--blue); font-weight: 620; }
.select-empty { padding: 14px 10px; font-size:12px; color: var(--ink-soft); text-align:center; }
```

骨架与纪律：

- 菜单挂 `Teleport to="body"`，用 `.m-float`，坐标来自触发器的 `getBoundingClientRect()`；**向上弹出**时以底部对齐。
- 键盘：`ArrowDown/Up` 移动高亮（`is-active`）、`Enter` 选中、`Escape` **先只关下拉**（不连带关表单/弹窗）、`Tab` 关闭并放行焦点。
- 多选版本额外给 `.select-search`（内嵌 32px 输入壳）。
- `is-selected` 用蓝色 + 加粗，**同时给勾选图标**（不可只靠颜色）。
- 打开后滚动锁定在 `.select-options`（`overscroll-behavior: contain`），避免滚动穿透到页面。

## 5. 勾选框 / 开关 / 分段

```css
.checkbox-box {
  width:17px; height:17px;
  border-radius: 5px;                       /* 形状例外：17px 上的 5px 才读作方框 */
  border: 1.5px solid rgba(var(--shade), .28);
  background: var(--input-bg); color:#fff;
}
.checkbox.is-on .checkbox-box,
.checkbox.is-partial .checkbox-box {
  background: var(--blue); border-color: var(--blue);
  box-shadow: 0 2px 6px rgba(35,109,233,.28);
}
.checkbox input { position:absolute; opacity:0; width:0; height:0; }
.checkbox input:focus-visible + .checkbox-box { outline: 2px solid var(--focus); outline-offset: 2px; }
```

```css
/* 开关：轨道从灰「注满」青柠 —— 补间的是已注册的 --fill，不是背景色 */
.switch-track {
  --fill: 0%;
  width:38px; height:22px; border-radius:999px;
  background: linear-gradient(90deg, var(--lime) var(--fill), rgba(var(--shade),.14) var(--fill));
  box-shadow: inset 0 1px 2px rgba(var(--shade),.14);
  transition: --fill .32s var(--ease-premium);
}
.switch.is-on .switch-track { --fill: 100%; }
.switch-knob { width:18px; height:18px; top:2px; left:2px; background:#fff;
  box-shadow: 0 1px 3px rgba(16,20,24,.22), 0 2px 6px rgba(16,20,24,.1);
  transition: translate .32s var(--ease-premium); }
.switch.is-on .switch-knob { translate: 16px 0; }
```

`--fill` 必须在 `tokens.css` 用 `@property` 注册（`syntax: "<percentage>"`），否则渐变位置会跳变。这是整套系统里唯一"用自定义属性做动效"的地方。

```css
.segmented { display:inline-flex; padding:3px; border-radius: var(--r-sm); }   /* 配 .m-groove */
.segmented .seg-thumb { position:absolute; top:3px; bottom:3px; border-radius: var(--r-xs);
  z-index:0; pointer-events:none; }                                            /* 配 .m-pill */
.segmented button { position:relative; z-index:1; height:28px; padding: 0 13px; font-size:12.5px; }
```

分段 = **槽 + 一块玻璃在槽里滑**（和导航轨同一个把戏）。`seg-thumb` 的 `left/width` 由 GSAP 计算，所以轨迹是真实位移而不是 CSS 跳格。

## 6. 标签与状态

```css
.tag { height:22px; padding: 0 9px; border-radius:999px; font-size:12px; font-weight:600;
  color: var(--ink-muted); background: rgba(var(--shade), .065); }
.tag-dot { width:6px; height:6px; border-radius:999px; background: currentColor; }
.tag.tone-ok     { color: var(--leaf-text); background: var(--lime-soft); }
.tag.tone-ok .tag-dot { background: var(--lime); box-shadow: 0 0 0 3px var(--lime-soft); }
.tag.tone-info   { color: var(--blue); background: var(--blue-soft); }
.tag.tone-danger { color: var(--red-text); background: var(--red-soft); }
```

`StatusTag` 的语义映射固定在组件里（正常/停用/异常/待处理），页面只传状态值。**状态必须带文字**：色点只是第二次提示。

## 7. 面板

```css
.panel { border-radius: var(--r-lg); min-width: 0; }        /* 配 .m-surface */
.panel-head { min-height:60px; padding: 14px 20px; display:flex; align-items:center;
  justify-content:space-between; gap:12px; flex-wrap:wrap; }
.panel-meta { font-size:12px; color: var(--ink-soft); font-weight:500; }
.panel-tools { display:flex; align-items:center; gap:6px; }
```

面板头三段：`section-label`（中文标题 + 青柠点）→ `panel-meta`（"共 N 条"这类中性读数）→ `panel-tools`（刷新 / 导出 / 展开全部）。**不要**放英文小标题、不要放分割线。

## 8. 数据表格（`ui-DataTable.vue`）

```css
.table th {
  position: sticky; top: 0; z-index: 1; height: 40px; padding: 0 var(--cell-px);
  font-size:12px; font-weight:620; color: var(--ink-soft); white-space:nowrap;
  background: var(--surface-solid);           /* 吸顶必须实色，否则会透出滚过的行 */
  border-top: 1px solid var(--line); border-bottom: 1px solid var(--line);
}
.table td { height: var(--row-h); padding: 0 var(--cell-px); border-bottom: 1px solid var(--line);
  white-space: nowrap; }                      /* 中文短字段不逐字折行 */
.table .cell-text { max-width: 280px; overflow:hidden; text-overflow: ellipsis; }
.table tbody tr:hover { background: var(--hover-bg); }
.table tbody tr.is-selected { background: var(--blue-soft); }

/* 操作列吸附右侧：横向滚动时行操作始终可见 */
.table th.col-actions, .table td.col-actions {
  position: sticky; right: 0; z-index: 1;
  background: var(--surface-solid);
  box-shadow: inset 1px 0 0 var(--line);
}
.table th.col-actions { z-index: 2; }
.table tbody tr:hover td.col-actions {
  background: linear-gradient(var(--hover-bg), var(--hover-bg)), var(--surface-solid);
}
.table tbody tr.is-selected td.col-actions {
  background: linear-gradient(var(--blue-soft), var(--blue-soft)), var(--surface-solid);
}
```

**吸附列的难点是背景**：`position: sticky` 的单元格必须不透明，但又要跟随 hover/选中态。解法是"半透明色叠在实色底上"（`linear-gradient(色,色), var(--surface-solid)`），不要直接 `background: var(--hover-bg)`（会透出下层滚动的文字）。

列定义契约（`ui-DataTable.vue`）：

```ts
export interface Column {
  key: string; title: string
  width?: number; minWidth?: number
  align?: 'left' | 'center' | 'right'
  className?: string        // 操作列必须写 'col-actions'
  sortable?: boolean
}
```

树表格额外用 `tree` + `expandDepth`（默认展开 1 层），三角标 `rotate 90deg`（`.24s var(--ease-premium)`），叶子节点用 `visibility: hidden` 占位以免缩进跳动。

单元格常用件：`.cell-main / .cell-title / .cell-sub`（两行主副）、`.code-chip`（等宽编码片）、`.row-actions`（右对齐操作组）。

## 9. 分页

```css
.pager { display:flex; align-items:center; justify-content:space-between; gap:12px;
  flex-wrap:wrap; padding: 14px 20px; border-top: 1px solid var(--line); }
.pg-btn { min-width:30px; height:30px; border-radius: var(--r-xs); font-size:12.5px; font-weight:600; }
.pg-btn.is-active { color: var(--ink); }     /* 配 .m-pill 作为当前页 */
```

左侧"共 N 条 · 第 m 页"、右侧页码 + 每页条数。当前页是一块玻璃（`.m-pill`），不是蓝底。

## 10. 弹窗 / 抽屉 / 确认

```css
.overlay { position: fixed; inset:0; z-index: var(--layer-overlay);
  display:grid; place-items:center; padding:24px;
  background: var(--overlay);
  backdrop-filter: blur(3px); -webkit-backdrop-filter: blur(3px);   /* 只模糊 3px */
}
.modal { width:100%; max-height: calc(100dvh - 48px); display:flex; flex-direction:column;
  border-radius: var(--r-xl); box-shadow: var(--edge), var(--e3); background: var(--surface-solid); }
.modal-body { min-height:0; padding: 14px 22px 20px; overflow-y:auto; }
.modal-foot { border-top: 1px solid var(--line); padding: 14px 22px; justify-content:flex-end; gap:8px; }

.drawer-overlay { place-items: stretch end; padding: 8px; }
.drawer { height:100%; border-radius: var(--r-xl); background: var(--surface-solid); }
```

- 遮罩只 `blur(3px)`：模糊太重会让底下内容变成噪点，且耗性能。
- 弹窗 `--r-xl`（24）**比面板大一档**：越浮起越圆。
- 弹窗和抽屉都是 `--surface-solid` 实色，不用玻璃——它们是"最上面一层纸"，不需要再透。
- 进出场必须从**触发点**展开（`overlayEnter(el, done, 'modal', origin)`），关闭回到触发器焦点。
- `ConfirmHost`：38px 圆角方形图标块（`--blue-soft` / 危险时 `--red-soft`）+ 一句带 `<b>` 的正文。

## 11. 只读信息块

```css
.kv-grid { display:grid; grid-template-columns: repeat(2, minmax(0,1fr)); gap:1px;
  background: var(--line); border:1px solid var(--line); border-radius: var(--r-md); overflow:hidden; }
.kv { padding: 12px 14px; background: var(--surface-solid); }
.kv-label { font-size:11px; font-weight:600; color: var(--ink-soft); }
.kv-value { font-size:13px; color: var(--ink); word-break: break-all; }

.code-block { padding:14px 16px; border-radius: var(--r-md); font-family: var(--font-mono);
  font-size:12px; line-height:1.65; color:#d9e1e4; background: var(--dark-surface); }
```

`gap:1px + 父级背景 = 描边线` 的网格，比给每个格子写 `border` 更干净（不会出现双线）。抽屉里的详情优先用 `kv-grid` / `SpecPlate`，不要用一堆 `label + value` 的 flex 行。

## 12. 轻提示：牌堆 + 倒计时细环

```css
.toast-host { position: fixed; left:50%; bottom:28px; z-index: var(--layer-toast);
  width: min(460px, calc(100vw - 32px)); height: 44px; translate: -50% 0; pointer-events:none; }
.toast-slot {                       /* 越旧越小、越靠后 */
  transform: translateY(calc(var(--depth) * -9px)) scale(calc(1 - var(--depth) * .05));
  opacity: calc(1 - var(--depth) * .28);
  z-index: calc(10 - var(--depth));
  transition: transform .42s var(--ease-premium), opacity .3s ease;
}
.toast-host.is-expanded .toast-slot { transform: translateY(calc(var(--depth) * 52px * -1)); opacity: 1; }
.toast { border-radius: 999px; padding: 8px 8px 8px 14px; }   /* 配 .m-float */
.toast-ring .ring-time { stroke-dasharray:44; animation: toast-count linear forwards; }
.toast.is-paused .ring-time { animation-play-state: paused; }
```

四条：① 位置固定在底部居中（与 `.float-bar` 同一水平线，二选一出现）；② 多条叠成牌堆，悬停展开；③ ≤4.2s 的提示带一圈倒计时细环（`导 Conduct`）；④ 悬停暂停计时，环也停。

## 13. 空态 / 骨架 / 树 / 权限片

```css
.empty { padding: 44px 16px; display:flex; flex-direction:column; align-items:center; gap:10px; }
.empty-ico { width:46px; height:46px; border-radius: var(--r-md); color: var(--ink-faint); }
.skeleton { height:12px; border-radius:999px; background: rgba(var(--shade),.08);
  animation: pulse 1.4s ease-in-out infinite; }

.tree-row { min-height:34px; border-radius: var(--r-xs); }
.tree-row.is-selected { background: var(--blue-soft); color: var(--blue); font-weight:620; }

.perm-chip { height:26px; padding: 0 10px; border-radius:999px; border:1px solid var(--line-strong);
  background: var(--input-bg); }
.perm-chip.is-on { color: var(--blue); border-color: transparent; background: var(--blue-soft); }
```

空态文案：说明"为什么空 + 下一步做什么"（例："还没有部门，先建一个根部门"），不要只写"暂无数据"。

## 14. 键盘与无障碍验收（控件层）

- [ ] 每个图标按钮有中文 `aria-label`；每个输入有可关联的 `label`。
- [ ] Tab 顺序 = 视觉顺序；焦点环可见且只有一种颜色。
- [ ] 下拉：`↑↓` 移动、`Enter` 选、`Esc` 只关自己、`Tab` 放行。
- [ ] 弹窗：打开后焦点进入第一个可交互项，`Esc` 关闭并回到触发器，遮罩层不吞掉后续点击。
- [ ] 表格：排序列可回车触发；勾选框可键盘切换且 `is-partial` 有 `aria-checked="mixed"`。
- [ ] 开关用真 `<input type="checkbox" role="switch">`，用 `:focus-visible + .switch-track` 借焦点环。
- [ ] 状态不只靠颜色（文字/图标至少一项）。

## 15. 反模式

| 反模式 | 后果 | 改法 |
| --- | --- | --- |
| 给 `.btn` 加 `transition: all` | GSAP 的 scale 被 CSS 覆盖，按下去没手感 | 只列四个颜色属性 |
| 表格操作列直接 `background: var(--hover-bg)` | hover 时透出下层滚动文字 | 叠色写法（见 §8） |
| 给 input 直接写 `box-shadow` 做焦点 | 圆角处出现方角光环 | 焦点环放 `.input-shell` |
| 下拉用 `position: absolute` | 在表格/抽屉里被 `overflow` 裁掉 | `position: fixed` + Teleport |
| 一个页面 5 个 `btn-primary` | 主操作失去意义 | 一屏一个 primary，其余 secondary/ghost |
| 空态只写"暂无数据" | 用户不知道下一步 | 补一句可执行的建议 + 一个动作按钮 |
