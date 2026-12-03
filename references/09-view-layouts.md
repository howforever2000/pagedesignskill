# 09 · 十种版式 + 视图切换

> 文件：`assets/styles/instruments.css`（看板 §528、矩阵 §628、画布 §407、溯源 §995、星图 §1109、流水线 §1135、样本册 §1161、阶梯 §1204）
> 文件：`assets/styles/pages.css`（登录 §5、工作台 Bento §201、日志横带 §474）
> 组件：`ListPage`（`altView` + `#alt`）、`BoardView`、`PermissionMatrix`、`OrgCanvas`、`PermissionTrace`、`MenuStarMap`、`PostLadder`、`GeneratorPipeline`、`DictSwatchbook`
> 偏好：`composables/view.ts`

## 0. 版式不是"换个皮肤"，是换"怎么读"

同一份数据可以有多种读法。这套系统把"读法"做成了一等公民：**表格是默认，其余九种是备选**，通过 `ListPage` 的 `altView` + `#alt` 插槽切换。

| 版式 | 页面 | 读到的核心 | 主角 |
| --- | --- | --- | --- |
| 主次布局（Bento） | 工作台 | 今天最重要的一件事 + 支撑读数 | 8 列主卡 |
| 横带分层 | 操作日志 / 登录日志 | 总量 → 趋势 → 异常 → 明细 | 趋势/热力 |
| 时间轴泳道 | 操作日志 / 工作台 | 谁在什么时候做了什么、多久 | "现在"线 |
| 画布 + 浮动面板 | 部门管理 | 组织形状 | 组织树 |
| 看板分列 | 用户管理 | 分布与流动 | 卡片列 |
| 矩阵 | 角色管理 | 菜单 × 角色的授权面 | 网格 |
| 溯源图谱 | 角色管理「溯源」 | 权限从哪来、到哪去 | 珍珠球 |
| 热力格 | 登录日志「热力」 | 时间规律与风险 | 7×24 网格 |
| 设置面板 | 参数管理「面板」 | 键值清单 | 分组行 |
| 导航星系 | 菜单管理「星图」 | 菜单树的形状与孤点 | 珍珠球 |
| 样本册 | 字典管理「样本册」 | 每类数据的真实长相 | 卡片 |
| 岗位阶梯 | 岗位管理「阶梯」 | 层级与人数 | 台阶 |
| 流水线 | 代码生成抽屉 | 三步推导 | 连线 |
| 全幅画布 | 登录 | 品牌气质 | 神经网络 |

（上表里 14 行是因为"横带/泳道/热力"常在同一页并列，实际是 9 个可切换视图 + 登录。）

## 1. 视图切换的工程实现

```ts
// composables/view.ts —— 按页面记在本机，窄屏首次进入用 narrow 默认值
export function useViewMode<T extends string>(key: string, fallback: T, allowed: readonly T[], narrow?: T) {
  const storageKey = `scaffold.view.${key}`
  let initial = fallback
  try {
    const saved = localStorage.getItem(storageKey) as T | null
    if (saved && allowed.includes(saved)) initial = saved
    else if (narrow && window.matchMedia('(max-width: 820px)').matches) initial = narrow
  } catch { /* 存储不可用时使用默认视图 */ }
  const mode = ref(initial) as Ref<T>
  watch(() => mode.value, v => { try { localStorage.setItem(storageKey, v) } catch { /* 忽略 */ } })
  return mode
}
```

```ts
// 页面里
const view = useViewMode('users', 'table', ['table', 'board'] as const, 'table')
const altView = computed(() => view.value === 'board')
```

```vue
<ListPage title="用户管理" :list="list" :columns="columns" :alt-view="altView">
  <template #before>
    <Segmented v-model="view" :options="[{ value:'table', label:'表格' }, { value:'board', label:'看板' }]" />
  </template>
  <template #alt><BoardView :rows="list.rows.value" /></template>
</ListPage>
```

四条规则：

1. **820px 以下首次进入默认表格**（`narrow` 参数），因为画布/看板/矩阵在手机上不可用。
2. 偏好是**设备级**（localStorage），不跟随账号。
3. 视图切换按钮统一放在 `#before`（页头下方、内容上方），用 `Segmented`。
4. `altView` 为真时，**查询区与表格整块被替换**（不是追加）。切换不能丢失当前查询条件。

## 2. 主次布局（工作台 Bento）

```
┌──────────────────────── 8 列主卡 ────────────────────────┬── 4 列侧块 ──┐
│ 青柠 → 珍珠白渐变面（不引入暖色）                        │ 铭牌 / 读数  │
│ Metric xl + DeltaPill + TrendChart 220px                │              │
├─────────────┬─────────────┬─────────────────────────────┴──────────────┤
│ 柱状 168    │ 刻度环 168  │ 数据权限占比条                              │
├─────────────┴─────────────┴────────────────────────────────────────────┤
│ 当日泳道（时间轴）                              │ 最近登录              │
├────────────────────────────────────────────────────────────────────────┤
│ 常用入口（quick-link 胶囊阵列）                                        │
└────────────────────────────────────────────────────────────────────────┘
```

要点：**主卡是唯一有渐变面的块**（`linear-gradient(145deg, var(--lime-soft), transparent 60%), var(--surface)`），其余都是 `--surface`。10 秒内要能回答"今天怎么样"。

## 3. 横带分层（日志页）

```
概览读数条（3–5 个 Metric m） 
   ↓
趋势层：Segmented 切「折线 / 泳道」或「折线 / 热力」
   ↓
异常聚合（.alert-grid 卡片）
   ↓
明细表格
```

整宽、中文区块标题、每层之间 16px，用 `.stack`。**不要**做成卡片墙——"横带"意味着每一层都是通栏的一条，而不是互相独立的盒子。

## 4. 时间轴泳道

见 `07-charts.md` §5（含"现在"线推进、默认聚焦 ±1h、慢/失败叠层）。

## 5. 画布 + 四角浮动面板（组织架构）

```css
.org-canvas {
  position: relative; height: max(560px, calc(100dvh - 252px));
  overflow: hidden; border-radius: var(--r-xl); cursor: grab; touch-action: none;
  background:
    radial-gradient(60% 50% at 18% 12%, var(--ambient-a), transparent 70%),
    radial-gradient(50% 45% at 85% 90%, var(--ambient-b), transparent 70%),
    var(--surface-solid);
}
.org-dots {                                   /* 点阵 + 径向遮罩淡出 */
  background-image: radial-gradient(rgba(var(--shade), .14) 1px, transparent 1.2px);
  background-size: 22px 22px;
  mask-image: radial-gradient(80% 80% at 50% 50%, #000 40%, transparent 100%);
}
.org-layer { position: absolute; transform-origin: 0 0; will-change: transform; }
.org-node { position: absolute; }
```

- 树铺满内容区，可平移缩放（`useViewportPan`）。
- **四角玻璃面板**：左上概要、右上铭牌、右下成员、左下操作。每个角只放一件事。
- 连线用 SVG（`.org-links`，`pointer-events: none`），颜色 `color-mix(in srgb, var(--cat-ink) 45%, transparent)`。

## 6. 看板分列

```css
.board { display: grid; grid-auto-flow: column; grid-auto-columns: minmax(248px, 1fr); gap: 14px; overflow-x: auto; }
.board-col {
  min-height: 280px; max-height: max(420px, calc(100dvh - 300px));
  border-radius: var(--r-xl);
  background: color-mix(in srgb, var(--cat-bg) 34%, var(--surface-solid));
}
.board-col.is-over {                          /* 拖拽悬停：整列亮起分类色 */
  border-color: color-mix(in srgb, var(--cat-ink) 50%, transparent);
  background: color-mix(in srgb, var(--cat-bg) 62%, var(--surface-solid));
  box-shadow: 0 0 0 4px color-mix(in srgb, var(--cat-bg) 70%, transparent);
}
.board-card { border-radius: var(--r-md); background: var(--surface); box-shadow: var(--edge), var(--e1); }
.board-card.is-placeholder { opacity: .32; box-shadow: none; border-style: dashed; }
.board-ghost { position: fixed; z-index: calc(var(--layer-overlay) - 1); pointer-events: none; }
```

业务规则（用户管理）：

- 可按 **部门 / 角色 / 状态** 分列，列头带分类色。
- **只有「按状态」可拖拽**（因为接口是单字段更新）。其余分列的卡片 `cursor` 不变成 grab——**不给做不到的交互以暗示**。
- 卡片菜单提供**键盘替代路径**："移动到…"，不用鼠标也能改状态。
- 拖起时原位置留虚线占位（`is-placeholder`），松手用 `spring` 落位（`结 Crystallize`），取消则飞回原处（`停摆 Halt`）。

## 7. 矩阵（菜单 × 角色）

```css
.matrix { --mx-label-w: 280px; --mx-col-w: 112px; border-radius: var(--r-xl); overflow: hidden; }
.mx-scroll { max-height: max(480px, calc(100dvh - 250px)); overflow: auto; overscroll-behavior: contain; }
.mx-head, .mx-row { display: grid; grid-template-columns: var(--mx-label-w) repeat(var(--mx-cols), minmax(var(--mx-col-w), 1fr)); }
.mx-head { position: sticky; top: 0; z-index: 3; background: var(--surface-solid); }
```

- 行列头都吸附（行头 `position: sticky; left: 0`），十字悬停高亮当前行 + 当前列。
- **改动累计到底部浮条，一次提交**（`.float-bar` 显示"N 项未保存"），不是每点一次发一次请求。
- 内置角色整行只读（视觉上 `opacity` 降低 + 锁图标 + 说明文字）。
- 每个格子可键盘聚焦（方向键移动），空格切换。

## 8. 溯源图谱 / 导航星系 / 岗位阶梯

见 `08-graph-stage.md` §5（三种下钻结构的完整定义）。

## 9. 热力格

见 `07-charts.md` §4。

## 10. 设置面板（参数管理「面板」）

- 按键名前缀分组（`sys.` / `security.` / `upload.`），像 macOS 设置那样**成组的一行行**。
- 按值**推断控件**：`true/false` → 开关；纯数字 → 数字输入；其余 → 文本输入。推断不出来时给文本框，不要猜。
- 改动累积，浮条显示差异（`sys.x: 10 → 20`），一次提交。
- 每行右侧显示键名（`.mono`，`--ink-faint`），说明文字用中文业务语言。

## 11. 样本册（字典管理）

- 每类型一卡，卡内**真实渲染 `DictTag`**（不是文字列表）——样本册的意义就是"看到它长什么样"。
- 点卡片 **Flip 原地展开编辑**（`flipLayout()`），不是弹窗。
- 默认项打金标（`--cat-1` 沙色系），停用项降透明 + 删除线。

## 12. 流水线（代码生成抽屉）

三步，每步一个状态：

```
① 表信息 → ② 字段映射（左右两列，贝塞尔连线 + 脉冲；改类型时弹簧重连） → ③ 代码逐行级联预览
```

- 连线用 `bezierAt` 取点，脉冲在线上跑（`导 Conduct`）。
- 改字段类型 → 相关连线 `spring` 重连（不是淡出淡入）。
- 第三步是**逐行级联**出现（`revealCascade`，70–90ms），让"生成"这件事看得见。

## 13. 登录页（全幅画布）

- 左深色画布：神经网络层 + 网格、实时时钟刻度、服务健康铭牌、能力面板。
- 右登录卡：跟随指针轻倾 ≤ 4°，`prefers-reduced-motion` 时不动。
- 登录按钮点击后**收拢**（`放 Discharge`），成功后中心迸发收束成对勾圆环（`结 Crystallize`）。
- 左侧内容不是装饰：时钟是真的、健康检查是真的、能力列表是真的——**没有真数据就不要放**。

## 14. 反模式

| 反模式 | 症状 | 改法 |
| --- | --- | --- |
| 每种版式都做卡片墙 | 页面像仪表盘生成器 | 横带就是横带，通栏 |
| 看板所有分列都能拖 | 接口不支持，拖了报错 | 只在单字段可更新的分列开拖拽 |
| 矩阵每改一格就请求 | 请求风暴 + 无法撤销 | 累计 + 浮条一次提交 |
| 视图切换后查询条件丢失 | 用户要重填 | 查询状态留在 `list` 上，不随视图重置 |
| 手机上默认进入画布 | 无法操作 | `narrow` 默认表格 |
| 样本册用文字列表 | 失去"看到长相"的意义 | 真实渲染组件 |
