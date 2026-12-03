# 11 · 页面配方（逐字照抄）

> 文件：`assets/composables/list.ts`、`assets/components/business-ListPage.vue`、`business-SearchForm.vue`、`ui-DataTable.vue`、`ui-Pagination.vue`、`business-FormDialog.vue`、`ui-Drawer.vue`、`ui-Modal.vue`、`layout-AppShell.vue`、`views/Login.vue`（在仓库 `scaffold-master-main` 里）

## 0. 三种页面，只有三种

| 类型 | 骨架 | 说明 |
| --- | --- | --- |
| **列表页** | `ListPage`（查询 → 面板 → 表格 → 分页 → 批量浮条） | 90% 的业务页 |
| **详情/编辑** | `FormDialog`（弹窗）或 `Drawer`（抽屉） | 字段多/需要看原行 → 抽屉 |
| **看板式页面** | `ListPage altView` + `#alt` | 工作台、日志、画布、图谱 |

**没有第四种**。不要为某一页发明新的"页头 + 标签页 + 卡片网格 + 自定义分页"结构。

## 1. 列表页（最短可用版本，20 行）

```vue
<script setup lang="ts">
import { ListPage, FormDialog, PermissionButton } from '@/components/business'
import { useListPage } from '@/composables/list'
import { deleteUser, fetchUsers, type UserRow } from '@/api/system'

const list = useListPage<UserRow, { keyword: string; status: string }>({
  query: { keyword: '', status: '' },
  fetch: fetchUsers,
  exporter: params => exportUsers(params),
  exportName: '用户列表.csv',
})

const columns = [
  { key: 'username', title: '账号', width: 160 },
  { key: 'nickname', title: '姓名', width: 140 },
  { key: 'deptName', title: '部门', minWidth: 160 },
  { key: 'status', title: '状态', width: 110 },
  { key: 'createTime', title: '创建时间', width: 170 },
  { key: 'actions', title: '操作', width: 140, className: 'col-actions' },
]
</script>

<template>
  <ListPage title="用户管理" desc="按部门、角色与状态维护账号。" :list="list" :columns="columns"
            table-title="用户列表" selectable row-key="id">
    <template #search>
      <Field label="关键词"><TextInput v-model="list.query.keyword" placeholder="账号 / 姓名" /></Field>
      <Field label="状态" class="is-wide"><Select v-model="list.query.status" :options="statusOptions" /></Field>
    </template>
    <template #actions>
      <PermissionButton code="system:user:add" variant="primary" icon="plus">新建用户</PermissionButton>
    </template>
    <template #cell-status="{ row }"><StatusTag :value="row.status" /></template>
    <template #cell-actions="{ row }">
      <div class="row-actions">
        <PermissionButton code="system:user:edit" variant="text" size="sm" @click="edit(row)">编辑</PermissionButton>
        <PermissionButton code="system:user:remove" variant="text" size="sm" class="is-danger" @click="remove(row)">删除</PermissionButton>
      </div>
    </template>
  </ListPage>
</template>
```

**这 20 行自动获得**：查询 / 重置 / 服务端分页 / 导出（`canExport`）/ 刷新 / "共 N 条" / 勾选 + 批量浮条 / 空态 / 加载态 / 操作列吸附右侧 / 窄屏横向滚动。

## 2. `useListPage` 的行为契约（移植时必须一致）

```ts
export function useListPage<Row, Query>(options: {
  query: Query                                       // 查询字段初始值；reset() 回到这里
  fetch: (params: QueryParams) => Promise<PageResult<Row>>
  exporter?: (params: QueryParams) => Promise<Blob>  // 不提供 → 不显示导出按钮
  exportName?: string
  pageSize?: number                                  // 默认 10
  toParams?: (query: Query) => QueryParams           // 可选加工
  immediate?: boolean                                // 默认 true，挂载即加载
})
```

九个必须保留的细节：

1. **`requestId` 竞态保护**：后发的请求赢，先发的响应直接丢弃（快速切页/连点查询）。
2. **空值剔除**：`'' / null / undefined` 不进请求参数。
3. **`search()` 重置到第 1 页**；`setPageSize()` 也重置到第 1 页。
4. **空页回退**：删掉最后一页最后一条后，自动退回最后一页并重载。
5. **每次 `load()` 清空勾选**（`selected = []`）。
6. **错误走 `toastError(error, '数据加载失败')`**，不抛到页面。
7. **导出成功后 `pushToast('已导出当前查询结果', 'ok')`**。
8. `rows` 用 `shallowRef`（行对象不需要深层响应，500 行时性能差很多）。
9. 树形列表用 `useTreeListPage`：**不分页**（`pageSize: MAX_SAFE_INTEGER`），`total` 由递归计数得出，多返回一个 `tree: true` 让 `DataTable` 走树模式。

## 3. 树列表（部门 / 菜单）

```vue
<ListPage title="部门管理" :list="list" :columns="columns" table-title="部门结构">
  <template #search>
    <Field label="关键词"><TextInput v-model="list.query.keyword" placeholder="部门名称" /></Field>
  </template>
  <template #cell-deptName="{ row }">
    <span class="tree-cell">
      <span class="tree-toggle" :class="{'is-open': row.expanded}">…</span>
      {{ row.deptName }}
    </span>
  </template>
</ListPage>
```

`ListPage` 会自动给面板工具栏加"全部展开 / 全部收起"两个图标按钮（`isTree` 判定来自 `'tree' in list`）。

## 4. 表单弹窗

```vue
<FormDialog :open="open" :title="editing ? '编辑用户' : '新建用户'"
            :saving="saving" @close="open = false" @submit="submit">
  <Field label="账号" required :error="errors.username">
    <TextInput v-model="form.username" :disabled="Boolean(editing)" />
  </Field>
  <Field label="姓名" required :error="errors.nickname">
    <TextInput v-model="form.nickname" />
  </Field>
  <Field label="部门"><DeptSelect v-model="form.deptId" /></Field>
  <Field label="角色"><Select v-model="form.roleIds" multiple :options="roleOptions" /></Field>
  <Field label="启用" class="span-2"><Switch v-model="form.status" /></Field>
</FormDialog>
```

规则：

- 两列网格（`.form-grid`），整行字段加 `.span-2`；**750px 以下自动单列**。
- `saving` 期间按钮 `loading`，字段 `disabled`；**不许乐观关闭弹窗**——接口成功才关。
- 校验失败：错误挂在对应 `Field`（`error` 属性），不弹 toast；服务端业务错误走统一 toast。
- 编辑态的**主键字段不可编辑**（账号 / 编码），用 `disabled` + 说明，不要隐藏（隐藏会让用户以为可以改）。

## 5. 抽屉详情（共享元素）

```vue
<Drawer :open="detailOpen" :title="row?.nickname" :sub="row?.username" width="520"
        @close="detailOpen = false">
  <div class="stack">
    <SpecPlate :rows="[{ label: '部门', value: row?.deptName }, { label: '创建', value: row?.createTime }]" />
    <div class="kv-grid">
      <div class="kv"><div class="kv-label">最近登录 IP</div><div class="kv-value tnum">{{ row?.lastIp }}</div></div>
      <div class="kv"><div class="kv-label">登录次数</div><div class="kv-value tnum">{{ row?.loginCount }}</div></div>
    </div>
    <section>
      <SectionLabel title="最近操作" />
      <Swimlane :lanes="lanes" compact />
    </section>
  </div>
  <template #footer>
    <Button variant="ghost" @click="detailOpen = false">关闭</Button>
    <Button variant="primary" @click="edit(row)">编辑</Button>
  </template>
</Drawer>
```

打开时传 `origin`（被点的行元素）→ 一块玻璃从行生长成抽屉；关闭时缩回原行。`prefers-reduced-motion` 下直接出现/消失。

## 6. 工作台（Bento）

```vue
<div class="page">
  <PageHeader title="工作台" desc="今天的运行状况与待办。">
    <template #spec><SpecPlate :rows="specRows" /></template>
  </PageHeader>

  <div class="bento">
    <section class="bento-main m-surface reveal">
      <Metric :value="todayTotal" size="xl" label="今日操作" unit="次">
        <DeltaPill :value="delta" :fresh="lastPeriod === 0" label="较上周同日" />
      </Metric>
      <TrendChart :values="hourly" :labels="hours" :height="220" />
    </section>

    <aside class="bento-side stack">
      <Panel title="角色占比"><TickRing :value="ratio" label="已授权" /></Panel>
      <Panel title="近七日"><BarChart :values="week" :labels="weekLabels" :height="168" /></Panel>
    </aside>

    <section class="m-surface reveal"><Swimlane :lanes="lanes" :max-lanes="6" /></section>
    <section class="m-surface reveal"><SectionLabel title="最近登录" />…</section>
  </div>
</div>
```

结构：`8 列主卡 + 4 列侧块` → `泳道` → `最近登录` → `常用入口`。主卡是全页**唯一渐变面**（青柠 → 珍珠白，不引暖色）。

## 7. 登录页

七个必须存在的元素（缺一就变成模板登录页）：

1. 左侧深色画布（`NeuralNet` 背景 + 点阵网格）。
2. 实时时钟刻度（真实时间，不是装饰）。
3. 服务健康铭牌（`SpecPlate`，真实探活结果）。
4. 能力面板（3–4 条，中文业务描述）。
5. 右侧登录卡（随指针轻倾 ≤ 4°，减少动态时不动）。
6. 验证码/记住我/忘记密码按业务取舍，但**错误提示必须落在表单内**（不是 toast 一闪）。
7. 提交按钮收拢动画 + 成功后的中心迸发对勾。

```vue
<form class="login-card m-surface" @submit.prevent="submit" :style="tiltStyle">
  <h1 class="login-title">登录</h1>
  <Field label="账号" :error="error"><TextInput v-model="form.username" autocomplete="username" /></Field>
  <Field label="密码" :error="error"><TextInput v-model="form.password" type="password" autocomplete="current-password" /></Field>
  <Button type="submit" variant="primary" block :loading="loading">登录</Button>
</form>
```

## 8. 代码生成（流水线）

见 `09-view-layouts.md` §12。页面侧只做一件事：**把三步状态串起来**，视觉全在 `GeneratorPipeline` 里。

## 9. 新页面落地顺序（照这个顺序，不返工）

1. **定类型**（列表 / 详情 / 看板）→ 决定用 `ListPage` 还是 `FormDialog`/`Drawer`。
2. **写 columns + query**（先跑通数据，不做样式）。
3. **补 `#search` 字段**（默认 200px，成对出现，宽字段 `is-wide`）。
4. **补 `cell-<key>` 插槽**（状态用 `StatusTag`，编码用 `.code-chip`，人用头像 + 主副两行）。
5. **补 `#actions` 主操作**（`PermissionButton`，一屏一个 primary）。
6. **补行操作**（`col-actions` + `.row-actions`，最多 3 个 + "更多"）。
7. **加 `#batch`**（如果 `selectable`）。
8. **加 `#spec`**（如果这页有值得常显的 3–5 个参数）。
9. **挑一个版式**（`altView` + `#alt`），只在数据"读法"确实不同才加。
10. **走一遍验收**（`12-acceptance.md`）。

## 10. 反模式

| 反模式 | 症状 | 改法 |
| --- | --- | --- |
| 页面自己写 `pageNum/pageSize/loading` | 每页一套 bug（竞态、空页回退） | `useListPage` |
| 页面自己拼 `table > thead` | 丢吸附列、丢吸顶、丢树模式 | `DataTable` |
| 自己写导出逻辑 | CSV 编码/文件名不一致 | 传 `exporter` |
| `confirm()` 用原生 `window.confirm` | 与全站材质不一致 | `composables/confirm.ts` |
| 编辑用页面跳转 | 回列表丢失查询条件 | 弹窗 / 抽屉 |
| 一页两个 primary 按钮 | 主操作不明确 | 只留一个 |
