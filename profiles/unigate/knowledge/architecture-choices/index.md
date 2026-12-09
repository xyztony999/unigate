# UniGate 当前架构边界

最新决策 ADR-039：首版在线、离线后置。旧 ADR 冲突以此为准，历史不删除。

## 已确认范围

- 单一主办方自托管、多场活动，内置报名及外部名单独立检票；独立指无需内置报名，仍需联网访问服务器。
- 手机/平板浏览器工作人员检票及自助 kiosk；统一公网服务裁决，不设 Android 主/备协调节点、本地 Web/API、局域网证书/DNS、离线核销队列或云地交接。普通热点可用于联网，不构成业务服务器。
- 断网暂停该端，恢复先核对同一操作 ID；单端掉线不等于全场停用。服务器原子检查剩余名额和持久化结果，未知回包不可当作失败重开一笔。
- 组码、分批、名额容量、审核、差额增员、自助开关/截止、五角色、通知、来源、统计及留存沿用已确认规则。现场公众报名变更冻结仍保持，负责人现场操作受授权与容量约束。
- 首版 500 人以内及 2–5 台同时检票为设计目标；未做设备或性能验证。

## 已确认架构、功能与需求

BA 四阶段、8 个 L3、17 个 L4 已确认，按 ADR-039 将“现场交接”裁剪为在线准备/控制，将“接管恢复”裁剪为暂停及查询原结果，保留 ID。

用户已选择采用在线 AA v0.2（ADR-040）：核心业务域含资格与名额、现场准备与控制、核销异常；支撑业务域含活动规则、名单接收、凭证交付、统计交付、留存清理；基础数据域无独立维护模块；平台支撑域含身份授权、连接任务、审计及幂等。AA v0.3 补齐与既定流程一致的检票员/本组原操作查询角色，不授予全局权限；逻辑模块不自动等于微服务。

ADR-041 已确认五角色43项FL、PRD/领域模型及选中行整批原子提交：预览排除错误，提交容量不足等冲突整批回滚。BA/AA v0.4及FL v1.0在workspace/00-architecture/，PRD/模型v1.0在workspace/02-detailed/prd/。D1/D2检查通过，证据见workspace/05-reports/D1-D2-completion.md。

D3合同由ADR-042采用，ADR-043采用项目检查；v0.3共85操作、25表设计，37项机械/16项人工核对通过，D3-completion.md归档，原版缺失记录保留不阻塞。固定GATE核销键及设备/组摘要防换目标重扣，新增字段元数据/授权目标薄选择器/匿名原结果/清理分范围等既定功能输入。ADR-044确认D4七项及默认流程，33页v1.0归档；26项机械/2253字段绑定通过。Gate1经19项独立跨阶段机械及人工核对PASS，见workspace/05-reports/gate1-unigate-2026-10-21.md。代码及运行验证未执行。

## 技术与集成

后端按 ADR-048 由 Java/Spring Boot 全量重写为 Go（go-vue3 栈：Go 1.22+ / gin / log-slog / pgx，单二进制 cmd/unigate + internal/，替换 backend/，旧 Java 留 git 历史）；动机为用户服务器 2核2G/3Mbps，JVM 内存占用过大，用户时间充足。Vue 3 Web 前端与面板管理的 PostgreSQL 18 保持不变：FOR UPDATE / SKIP LOCKED / pg_advisory_xact_lock / jsonb / timestamptz / uuid / ON CONFLICT 原样保留，不做数据库方言移植，25 表 DDL 语义不变。85 操作 openapi-unigate.json 契约与 33 页 PageSpec 冻结，前端零改动；go-vue3 通用 API 规约（全 HTTP200 包络、records/pageNum 分页、数字错误码）让位于既有契约，详见 ADR-048 与 api-unigate.md §1.2。不自动引入微服务、MQ或专用页面引擎。CI/deploy/systemd/reset 脚本改 Go 二进制属后续后端/交付阶段，不在本次设计范围。

CSV/XLSX、飞书问卷和腾讯文档进入统一映射/校验/来源流程。个人测试、组织接入预留保持，开发者与实际文档权限待验证。连接凭据和任务执行在平台基础能力管理，业务是否生效由名额/资格服务判断。

呈现层导航增量（2026-12-09，UX 动线重设计，见 00-architecture/navigation-ia.md v1.0）：仅导航信息架构与设计 token，85 操作契约、25 表 DDL、33 页 PageSpec 与 Go 后端冻结不动。根路径 / 由重定向 /manage/events 改为公开门户（未登录见工作人员登录与活动报名两入口；活动页仍由 UUID 链接直达，无公开活动目录）；未登录访问工作区路由由「请先登录」中间卡改为路由守卫直跳 /login?redirect= 并登录后回原页；侧栏五组（个人/活动管理/检票/只读统计/平台管理）23 条目补内联 SVG 单色线性图标与视觉层次，个人组简化为设置+我的有效授权（设置页 /settings 聚合改密/主题/账号/退出，契约页 S02 规范路由 /account/password 保留并重定向）；新增动效 token（--motion-1/--motion-2/--ease-out，页面淡入与模态/确认框过渡，prefers-reduced-motion 强化）。Vue 3 无组件库与深绿/dark mode 变量体系不变；活动管理页状态流水线条、设置页页内构成与动画逐页应用归 D4 增量。

中国大陆活动及服务器，海外受限明细查看/境内导出交付，字段和动作分权；启用前明确主体用途和实际规则。明细默认活动后 30 天可配置，实际清理及备份恢复单列设计，浏览器不整份缓存名单。

## 后续研究

mobile-coordinator-feasibility.md、browser-checkin-feasibility.md、browser-entry-continuity.md、cloud-first-checkin-design.md 及 D1-failover-options.md（均在 workspace/05-reports/）中的本地主备/接管方案仅历史研究；恢复 B 不适用。不把这些报告混入首版待办，也不承诺以后离线扩展无需重构。
