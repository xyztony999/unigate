# /fix 修复报告：管理流水线条（2026-12-09）

## 用户反馈（4 项）
1. 流水线条位置/形态奇怪——活动列表与详情页各画一条，列表页无上下文时整条灰死。
2. 创建活动后落到空白工作区，不知道下一步做什么。
3. 规则配置（报名规则）页与流水线条信息重复。
4. 创建活动后无法进入下一流程（缺发布动作，状态停在 DRAFT）。

## 改动（全部前端，契约冻结不动）
- `frontend/src/views/WorkspaceView.vue`
  - 新增列表页反推上下文：`listEvent`（EventList 首条）、`ctxEventId/ctxStatus/ctxVersion/ctxEventTitle`——活动列表页也驱动流水线条（修复 O01 死链与整条灰）。
  - `showPipeline` 改为要求存在 `ctxEventId`；`pipelineStage` 以 `ctxStatus` 判定当前阶段。
  - 流水线条升级为 stepper：已完成段 `done` 态、当前段高亮、`创建活动` 段跳 `/settings`（原 `/settings/create` 死链修正）。
  - 新增 `canPublish`/`publishDraft`：DRAFT 状态且版本就绪时显示「发布活动」，走既有 `EventTransition(action=PUBLISH)` 操作，成功后同步列表/详情状态——打通 创建→名单 的下一流程。
  - 规则配置页（报名规则）与流水线条重复的提示去重。
- `frontend/src/style.css`：`.pipeline-seg.done`、`.pipeline-next` 完成态样式。

## 验证（轻量，fix 流程）
- `npm --prefix frontend run test`：54 项全过；`run build` 通过。
- ER-04 文案扫描（改动文件）：0 违规。
- 契约冻结核对：`src/generated/contract.json` 85 操作不变，`sourceSha256=11bbf80bc240a617…` 与冻结基线一致。
- 本地活体验证（vite 5173 + Go 8080 + PG 5433）：S02 页内表单、Vue 确认框（z-index 200）、时区下拉、创建活动模态截图通过。

## 边界
- 活动列表页流水线条的高亮/发布按钮视觉核对因浏览器自动化工具故障未截图，留部署验收（线上 unigate.tonyxyz.cn 自验）。
- 后端与 85 操作契约零改动；发布动作复用既有 `EventTransition`，无新增操作。
