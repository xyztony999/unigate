# /fix 修复报告：update 型弹窗「选定记录即带出当前值」（2026-12-21）

## 问题陈述
「更新活动」弹窗通过活动下拉选定 test1 后保存报「请先选择对应记录并刷新后操作。」。同模式弹窗共 4 处：EventUpdate（更新活动）、AccountUpdate（更新账号或停用）、GrantSave（配置活动授权-选已有授权改）、ConnectionSave（建立或更新连接）。

## 根因
报错出自前端必填校验（lib/validation.ts:7）：必填字段匹配 `*Id/version` 缺失时输出该文案。update 型弹窗只有从「详情」选中行进入时才预填记录字段与 version；纯下拉选记录只设置了 id，version 等字段为空——提交被校验拦截，文案却把矛头指向"选择"本身。下拉选人后其余字段还残留上一个选中行的旧值（含过期 version）。

## 修复（连根，用户确认范围=4 处全修；仅前端 WorkspaceView）
- 新增通用 `RECORD_PREFILL` 机制：`EventUpdate/AccountUpdate/GrantSave/ConnectionSave` 四个弹窗在记录 id 字段变化（下拉选择或预填）时自动带出该记录当前值（含 version）——EventUpdate 直接实拉 `EventDetail`（服务端新鲜值，顺带治好旧值残留），其余三个从已加载列表行匹配带出；带出后保留本次 operationId 与所选 id。
- `handleResult` 增加版本回写：变更类操作返回新 version 且 id 与当前选中行一致时，把新值合并回 `selected`，防连续二次编辑用旧 version 再撞锁。
- 回归测试：workspace-navigation 增「更新活动选定活动即带出当前值与版本」用例（选定→实拉 EventDetail→字段填充→提交 payload 含 version=7/eventId，无该报错）。

## 验证
- 55 测试全过（54+1 新增）；vue-tsc + vite 构建通过。
- ER-04 文案扫描 0 违规；无接口/契约变更（85 操作不动）。

## 没验证 / 边界
- 全量门控未跑（/validate 可升级）；AccountUpdate/GrantSave/ConnectionSave 三处为同机制覆盖，未逐一浏览器活测（EventUpdate 有自动化回归）。
- `profiles/go-vue3` 被引擎插件升级归档（.archived/），`.claude/settings.json` 激活绑定仍在——`check_gate1` active-chain 断言在插件挂载修好前会挂，属引擎侧待处置项，与本修复无关。
- 报错文案本身保留（version 缺失/冲突语义仍适用）。
