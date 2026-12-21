# /fix 修复报告：报名窗口两端可见性 + test1 时间后移（2026-12-21）

## 问题陈述
用户批注：「往后移动是肯定的。但这个在界面里没有提示啊。报名的人不知道情况、管理端也看不到报名时间截止了啊！」——报名窗口关闭时，参与者端只有一句「当前未开放报名，请联系主办方」（不知道是没开始还是已截止、更没有时间），管理端引导卡对已过期的报名窗仍显示「报名进行中」。

## 根因
冻结契约的 EventPublicView（公开报名视图）只有 registrationAvailable 布尔，没有报名开始/截止时间；管理端引导卡 READY 态文案未消费 EventDetail 里已有的 registrationStartsAt/EndsAt。

## 修复（用户确认：两端都修+契约增量 v0.3.2）
1. **契约增量 v0.3.2**（向后兼容）：EventPublicView 增加可选字段 `registrationStartsAt/registrationEndsAt`（format=date-time，不进 required）；info.version 0.3.0→0.3.2；P01 PageSpec 增两绑定（visibility=authorized_readonly）；api-unigate.md 增 §4.2.20 字段行与 v0.3.2 更新记录；三端同步（workspace openapi / frontend generated 重新生成 / backend embed 字节复制）。
2. **后端**：PublicEvent 组装补两个源字段（e["registration_starts_at"/"registration_ends_at"]）；go build + contract/service 测试过。
3. **参与者端 P01**：未开放报名改三态——尚未开始→「报名将于 {时间} 开始，届时再来提交。」；已截止→「报名已于 {时间} 截止，不再接受报名。如特殊情况请联系主办方。」；其余→通用话术。
4. **管理端引导卡 READY 态窗口化**：进行中附「{截止时间} 截止」；已截止→「报名已于 {时间} 截止。要继续收报名，到「活动列表」把报名截止改到未来即可。」+「去更新活动」链接（配合上一轮「选定即带出」，进去就能改）；未开始→「报名将于 {时间} 开始」。
5. **test1 生产数据后移（已授权）**：报名窗 2026-12-21 00:00 → 12-23 20:00（即刻开放），活动 12-27 16:00–21:00，容量 100，version 5→6。UPDATE 1 行，仅本活动。**报名链接已即时恢复可用**。

## 验证
- 前端 57 测试全过（新增：P01 未开始/已截止两态断言、引导卡截止态断言）；vue-tsc+vite 构建过。
- 后端 go build + contract/service 测试过；embed 与 workspace openapi 字节一致。
- check_pages --write-report 刷新 D4 证据后复跑：26/26（字段绑定 2253→2255）、check_gate1 19/19、check_contract 37/37（apiVersion 0.3.2）。契约冻结基线演进的证据链完整（openapi 新 sha 由 D4-project-check.json 记录）。

## 没验证 / 边界
- 全量门控未跑（/validate 可升级）；P01 真机微信内置浏览器视觉核对留部署验收。
- 线上后端需随本次提交部署后，PublicEvent 才返回新字段（此前 P01 三态回落为通用文案，不报错）。
- 契约基线 sha 变更：历史文档中引用的 11bbf80b… 为 v0.3.0 基线，v0.3.2 基线见 D4-project-check.json（本次为首次受控契约增量）。
