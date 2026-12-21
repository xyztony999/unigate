# Gate 2 验证报告 — 代码→交付门控（2026-12-21）

**模块**：unigate（基线 f1e81dc → 本次交付增量）
**扫描范围**：backend/internal/{contract,event.go}、frontend/src/{views,components,lib,generated}、tests/*、契约三件套（openapi/page-contracts/generated）
**规则源**：引擎 GR-01~06（payload engine-rules.md）⊕ go-vue3 栈规则（.claude/rules 挂载件，与 go-vue3 规则文件 diff 字节一致，已核）⊕ 业务规则（unigate profile）
**异栈适配**：沿用 gate2-2026-11-24/12-09 既定口径——Java BE-xx 清单不适用；执行 go 后端规则（panic/error/slog/$N/契约校验）+ 前端规则（ER-04/script-setup/any 约定/契约对齐/dark-mode token/确认框覆盖）。

## 检查项与结果

| 块 | 检查 | 结果 |
|---|---|---|
| GR-01 规则扫描 | 改动文件全量过规则：ER-04 文案（0 违规）、`any` 约定（delta 0 新增，沿用 Obj 既有豁免）、script setup 全持、模板无重逻辑、go 后端 panic/日志/$N（delta 仅 store.Map 两行字段） | PASS |
| GR-02 编译 | 前端 vue-tsc+vite ✓；后端 go build ✓ + go vet 净 | PASS |
| GR-03 接口变更补测试 | PublicEvent 增两字段：后端 service/api 全量测试过（含响应契约校验路径）；前端新增 P01 两态断言 ×2、引导卡截止态断言、landing 4 例、prefill 回归 1 例（累计 61） | PASS |
| GR-04 测试代码编译 | vitest/vue-tsc + go test 编译执行全过 | PASS |
| GR-05/06 契约对齐 | 三方一致：workspace openapi sha256=b7da98bb2f1c… = backend embed（字节复制）= generated.sourceSha256；85 操作不变；EventPublicView 两字段 ↔ 后端组装 ↔ P01 消费逐一对齐；PageSpec 动作路径对齐由 check_pages 26/26 覆盖（字段绑定 2253→2255） | PASS |
| 契约纪律 | v0.3.2 为**首次受控契约增量**：可选字段、向后兼容，info.version 0.3.0→0.3.2，api-unigate.md §4.2.20/§6 与 page-contracts apiVersion 同步，D4 证据 --write-report 刷新（check_pages 26/26、check_gate1 19/19、check_contract 37/37） | PASS |
| 测试 | 后端 go test ./... 全 ok + `-race`（service/contract）净；前端 61/61；service 覆盖率沿用 69.9% 已记录基线（本次 delta 由定向测试覆盖，未重跑覆盖率） | PASS（覆盖率沿用已记录基线） |
| 部署语义 | PublicEvent 旧客户端兼容：新字段可选，未部署前端前 P01 三态自动回落通用文案 | PASS |

## WARN / 边界（不阻塞）
- W-1 ai-project-engine 插件升级（1.0.4→1.2.1）将 profiles/go-vue3、springboot-vue-web 归档至 .archived/；挂载规则经 diff 核实字节一致，门控不受影响；归档提交随本次交付一并入库（chore）。
- W-2 service 覆盖率 69.9% 沿用 ADR-048 记录基线；未重跑覆盖率统计。
- W-3 真机/微信内置浏览器视觉核对属部署验收边界；datetime-local/文件控件外观由 color-scheme 适配（M3 兼容策略）。

## 判定：**PASS**
- CRITICAL 违规 0；WARN 2（W-1/W-2，均已记录）；用户已预授权「通过后 commit & push & deploy」。
