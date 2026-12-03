# 04 · 外壳与页面骨架

> 文件：`assets/styles/layout.css`（11KB）· `assets/components/layout-AppShell.vue`、`layout-Sidebar.vue`、`layout-Topbar.vue`、`layout-CommandPalette.vue`、`layout-AppearanceDialog.vue`、`layout-PasswordDialog.vue`

## 1. 外壳四层（逐字原文）

```css
.stage {
  position: relative; min-height: 100dvh; padding: 8px; overflow: clip;
  background: var(--stage);
}
.app-frame {
  position: relative; height: calc(100dvh - 16px); min-height: 560px;
  display: grid; grid-template-columns: var(--rail-w) minmax(0, 1fr);
  overflow: clip;
  border: 10px solid var(--frame);
  border-radius: 38px;
  background:
    radial-gradient(55% 45% at 92% 0%, var(--ambient-a), transparent 70%),
    radial-gradient(45% 40% at 20% 100%, var(--ambient-b), transparent 70%),
    var(--canvas);
  box-shadow: 0 24px 70px rgba(17,23,27,.24), 0 3px 12px rgba(17,23,27,.16);
}
.app-frame.is-collapsed { --rail-w: 76px; }
```

四个数值是这个外壳的性格，改之前想清楚：

| 值 | 为什么是它 |
| --- | --- |
| `padding: 8px` + `border: 10px` | 舞台边 8px 让外框"浮"在页面上；10px 深色边框相当于屏幕黑边 |
| `border-radius: 38px` | 比 `--r-xl`(24) 大一档，容器越大圆角越大 |
| `height: calc(100dvh - 16px)` | 外壳自身不滚动，滚动交给 `.content`；用 `dvh` 应对移动端地址栏 |
| `min-height: 560px` | 极矮视口时外框不被压扁到失去形 |

## 2. 导航轨

```css
.rail { display:flex; flex-direction:column; min-height:0; border-right:1px solid var(--line-strong); }
.rail-brand { height: var(--topbar-h); padding: 0 18px; gap: 11px; }
.brand-mark {           /* 34×34 深色方块 + 青柠点 */
  width:34px; height:34px; border-radius: var(--r-sm);
  color:#fff; background: var(--dark-surface);
  box-shadow: 0 1px 3px rgba(14,18,20,.16), 0 6px 16px rgba(14,18,20,.16),
              inset 0 1px 0 rgba(255,255,255,.12);
}
.brand-dot { width:9px; height:9px; border-radius:999px; background:var(--lime);
  box-shadow: 0 0 0 4px rgba(130,221,45,.2), 0 0 12px rgba(130,221,45,.6); }

.rail-nav { flex:1; overflow-y:auto; overflow-x:clip; padding: 8px 12px 16px; }
.nav-group + .nav-group { margin-top: 14px; }
.nav-item { height:38px; padding: 0 11px; border-radius: var(--r-sm);
  font-size:13px; font-weight:560; color: var(--ink-muted); }
.nav-item.is-active { color: var(--ink); font-weight: 650; }
.nav-item.is-active .nav-ico { color: var(--blue); }
```

三个细节决定"贵不贵"：

1. **品牌标是深色方块 + 一个发光的青柠点**，不是 logo 图片。全站唯一的"纯装饰发光"。
2. **兄弟项让位**：`@media (hover:hover) { .nav-list:has(.nav-item:hover) .nav-item:not(:hover):not(.is-active) { opacity:.62 } }` —— 指向谁谁清楚。
3. **折叠态只改 `--rail-w: 76px`**，靠类名隐藏文字（`.brand-text` / `.nav-label` / `.nav-group-title { display:none }`），图标居中，分组之间改成一条细分隔线。不要写第二套结构。

## 3. 顶栏

```css
.workspace { display: grid; grid-template-rows: var(--topbar-h) minmax(0, 1fr); }
.topbar { display:flex; align-items:center; gap:10px; padding: 0 20px 0 14px;
  border-bottom: 1px solid var(--line); min-width:0; }
.topbar .spacer { flex: 1; }
.crumbs { font-size: 12.5px; color: var(--ink-soft); }
.crumbs .crumb-current { color: var(--ink); font-weight: 620; }
.cmd-trigger { width: 240px; height: 34px; }   /* .m-pill，内含 ⌘K 键帽 */
.kbd { height:20px; padding:0 6px; border-radius:6px; font-size:11px;
  border:1px solid var(--line-strong); background: var(--input-bg); }
.user-chip { height:40px; border-radius:999px; }
```

顺序固定：`切换导航` → `面包屑` → `spacer` → `搜索菜单(⌘K)` → `外观` → `用户胶囊`。

- **位置信息只由面包屑承担**，页头不再放英文眉标。
- `⌘K` / `Ctrl K` 由 `AppShell` 里的全局 keydown 处理，命令面板用 `.m-float`。
- 用户菜单浮在 `Teleport to="body"` + `position: fixed` 上，坐标由 `getBoundingClientRect()` 算出，`overlayEnter(el, done, 'pop')` 进场；键盘 `ArrowUp/Down/Escape` 与外部点击都要处理（见 `layout-Topbar.vue` 全文）。

## 4. 内容区与页面骨架

```css
.content { position: relative; min-height: 0; overflow-y: auto; overflow-x: clip;
  overscroll-behavior: contain; }
.page { padding: 26px 28px 40px; transform-origin: 50% 0; }

.page-head { display:flex; align-items:flex-end; justify-content:space-between;
  gap:16px 24px; flex-wrap:wrap; margin-bottom: 20px; }
.page-title { font-size:28px; font-weight:740; line-height:1.15; letter-spacing:-.03em; }
.page-desc { margin-top:6px; max-width:680px; font-size:13px; color:var(--ink-muted); }

.stack { display:flex; flex-direction:column; gap:16px; }

.search-form { display:flex; align-items:flex-end; flex-wrap:wrap; gap:14px 16px;
  padding:16px 20px; border-radius: var(--r-lg); }        /* 配 .m-surface */
.search-form .field { width: 200px; }
.search-form .field.is-wide { width: 260px; }
.search-form .search-actions { display:flex; gap:8px; margin-left:auto; }

.split { display:grid; grid-template-columns: 256px minmax(0,1fr); gap:16px; align-items:start; }
.split-side { position:sticky; top:0; border-radius: var(--r-lg); padding:14px 10px;
  max-height: calc(100dvh - 140px); overflow-y:auto; }
```

### 标准页面骨架（照抄）

```html
<div class="page">
  <PageHeader title="用户管理" desc="按部门、角色与状态维护账号。">
    <template #spec>
      <SpecPlate :rows="[{ label: '在册', value: total }, { label: '停用', value: disabled }]" />
    </template>
    <Button variant="primary" icon="plus" @click="create">新建用户</Button>
  </PageHeader>

  <!-- 可选：整宽横带（视图切换、概览读数） -->
  <div class="band">...</div>

  <div class="split">
    <aside class="split-side m-surface"><DeptTree /></aside>
    <div class="stack">
      <form class="search-form m-surface" @submit.prevent="list.search()">
        <Field label="关键词"><TextInput v-model="list.query.keyword" placeholder="账号 / 姓名" /></Field>
        <Field label="状态" class="is-wide"><Select v-model="list.query.status" :options="statusOptions" /></Field>
        <div class="search-actions">
          <Button type="submit" variant="primary" icon="search">查询</Button>
          <Button variant="ghost" @click="list.reset()">重置</Button>
        </div>
      </form>

      <section class="panel m-surface">
        <header class="panel-head">
          <h2 class="section-label">用户列表</h2>
          <span class="panel-meta">共 {{ list.total }} 条</span>
          <div class="panel-tools">
            <IconButton name="refresh" label="刷新" bordered @click="list.load()" />
            <IconButton name="download" label="导出" bordered @click="list.exportData()" />
          </div>
        </header>
        <DataTable :columns="columns" :data="list.rows" ... />
        <Pagination :total="list.total" :page="list.page" :page-size="list.pageSize" />
      </section>
    </div>
  </div>
</div>
```

> 实际上列表页**不要手写上面这段**：用 `ListPage`（见 §05 / §11），它已经封装了查询区、面板、工具、分页、批量浮条、`#side` 分栏与 `altView`。上面只用于理解结构。

## 5. 入场兜底（不写就会出现"闪现终态"）

```css
.app-frame:not(.is-entrance-ready) .rail-brand,
.app-frame:not(.is-entrance-ready) .nav-group,
.app-frame:not(.is-entrance-ready) .topbar > * { opacity: 0; }

.page:not(.is-entrance-ready) .reveal { opacity: 0; }
```

GSAP 就位前先隐藏，就位后加 `is-entrance-ready` 再演出。**没有这层兜底，网络慢或首帧抖动时用户会看到元素已经到位再"重新进场"。**

`.reveal` 是"参与页面入场的块"的标记类：页面里所有想要级联出现的直接子块加它，`revealPage()` 会统一处理。

## 6. 断点（以 layout.css 为准）

| 断点 | 变化 |
| --- | --- |
| `≤1180px` | 侧栏 `--rail-w: 208px`；命令框 240→200px |
| `≤1080px` | 命令框收成 34px 图标；用户胶囊隐去姓名；`.split` 变单列，侧栏最多 280px 高 |
| `≤820px` | **去掉外框**：`padding:0`、无边框、无圆角、单列；导航轨变成 260px 抽屉（`translate:-105%`→`0`，`.42s var(--ease-premium)`）+ 遮罩 `.rail-scrim`；页面内距 `18px 16px 32px`；标题 22px；面包屑隐藏；查询字段 100% 宽 |

窄屏的表格**在自身容器内横向滚动**，页面整体不横向溢出（`.content { overflow-x: clip }` 是这条的保障）。

## 7. AppShell 的职责清单

`layout-AppShell.vue` 全文很短，但它管了七件事，移植时不要漏：

1. `mobile` 媒体查询（820px）+ 抽屉开合；路由变化自动关抽屉。
2. `railCollapsed` 接 `appearance`，折叠态写进类名。
3. `⌘K / Ctrl K` 全局快捷键。
4. `content` 滚动 → `is-scrolled`（顶栏凝结）。
5. 路由切换过渡：`<Transition mode="out-in" :css="false" @enter="pageEnter" @leave="pageLeave">`，离开后 `scrollTo({top:0})` 并复位凝结态。
6. 挂载时 `playShellEntrance(frame)`；卸载时移除监听。
7. 退出登录走 `confirm()` 二次确认，先跳登录再等登出 Promise（避免停在半路的界面）。

## 8. 反模式

- ❌ 让 `.stage` 或 `body` 滚动，只有 `.content` 滚动。
- ❌ 页头再放英文眉标 / `01 —` 编号（位置信息归面包屑）。
- ❌ 每个页面自己写 `padding: 24px`：`.page` 已有内距。
- ❌ 给 `.split-side` 写死 `height`：它靠 `max-height: calc(100dvh - 140px)` 自适应。
- ❌ 820px 以下保留深色外框（会白白吃掉 20px 宽）。
