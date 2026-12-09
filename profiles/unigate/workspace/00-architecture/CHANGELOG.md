# UniGate 架构变更记录

## 2026-10-20

- business-arch.md v0.1：初始 BA 提案，4 个 L2、8 个 L3、17 个 L4。
- business-arch.md v0.2：用户本批 B1 确认层级及范围；同条公网优先补充优先于旧的始终本地裁决，交接描述同步更新。
- application-arch.md v0.1：生成候选 AA，8 个业务模块映射全部 17 个 BA 活动，另有 3 个平台模块/6 个技术子模块；基础数据域本期无独立维护模块。DDD 归类、角色及调用待用户确认，未生成 FL 或宣布 D1 完成。
- 公网优先接管技术提案及当前选择分别见 ../05-reports/cloud-first-checkin-design.md、../05-reports/D1-failover-options.md。未将联网优先级调整推导为重新开放公众报名等现场变更。
- business-arch.md v0.3、application-arch.md v0.2：按用户明确选择的 ADR-039 裁剪为在线首版，现场准备与控制/暂停恢复替代云地接管，保留 4/8/17 业务映射。浏览器连公网服务，断网暂停，原恢复 B 不适用；AA 候选仍待确认，D0 业务澄清完成。
- application-arch.md v0.3：ADR-040 采用在线 AA，补齐已确认的检票员/本组原操作结果查询标注；权限受范围约束。
- function-list.md v0.1：展开五角色 43 项功能，覆盖全部 23 个 AA 子模块及勾选角色，菜单/功能待集中确认。
- 产品需求与领域模型预备稿位于 ../02-detailed/prd/，与 FL 同批审阅；不能据文件生成标记 D1/D2 完成，Gate 1 未执行。
- ADR-041：用户选择1确认五角色43项FL、PRD/领域模型及选中行整批原子导入。BA/AA v0.4统一模板表格，FL/PRD/模型v1.0归档；映射、权限、需求完备性与领域分离检查通过，见../05-reports/D1-D2-completion.md，D1/D2完成。

## 2026-10-21

- D3 v0.1新增API/OpenAPI/数据与事务设计，枚举及选择池同步；81个操作覆盖43项FL/23个AA子模块。21项项目补充静态检查通过；合同尚待审阅，插件原版检查资产缺失，D3保持partial。未进入D4或执行Gate1，无业务实现。
- ADR-042—044：采用API、项目验收依据及D4七项交互，API0.3.0/33页PageSpec v1.0归档；独立Gate1 PASS，见../05-reports/gate1-unigate-2026-10-21.md。本次仅更新阶段引用与版本来源标注，无模块、业务层级或权限扩大。

## 2026-11-11

- 05-reports/domain-redivision-proposal.md v1.0：领域架构重划分提案（以Gate 2已交付实现为证据源，设计与实现脱节为动机）；用户确认采纳全部建议决策点，记ADR-047。
- business-arch.md v0.5：L3 8→6（凭证交付并入资格与名额、现场两L3合并为现场检票与控制、报名及名单接收更名报名及名单接入），4个L2与17个L4及业务范围不变。
- application-arch.md v0.5：模块8+3→6+3（连接与任务拆为外部连接+平台运行），业务/平台子模块17/6与AA叶23不变，调用关系按新模块名重标。
- function-list.md v1.1：43项功能全部重挂AA v0.5新编号，条目ID/菜单名/功能点描述与角色覆盖不变。
- 领域模型 v2.0：7上下文→8上下文+平台内核（ActivityAdmission拆为EventAdmin/Enrollment/Gate、Reporting解散、Identity/Connection拆分），聚合根7→8（DeviceSession更名Device迁Gate、新增Account）。
- API api-unigate.md v0.4/data-model-unigate.md v0.4/openapi 0.3.0：85操作AA编号（§4.2/§5.2/x-aa-submodules）全部重挂；URL路径、DTO、枚举池（29组）、DDL（25表）零变更。代码未动，Gate 2结论不受影响；Gate 1待按新基线重跑，后端包结构重构（D-5b）及R1—R3边界修复待排期。

## 2026-11-24

- ADR-048 后端全量重写为 Go（go-vue3：gin/slog/pgx，单二进制 cmd/unigate + internal/，替换 backend/），动机为 2核2G/3Mbps 服务器 JVM 内存占用；建立在 ADR-047 重划分基线（BA/AA v0.5、FL v1.1、领域模型 v2.0、API v0.4）之上。PostgreSQL 18（pgx）与 Vue 3 前端不变，25表DDL语义不变。85操作 wire 契约（路径/DTO/枚举/DDL）与重划分基线逐结构一致（仅 x-aa-submodules 域标签/描述差异），33页PageSpec不变，前端零改动；go-vue3 通用API规约让位于既有契约。Go 实现+测试（142测试/41集成，-race净，service覆盖69.9%，修复5个真实bug）+部署/dev工具适配（CI setup-go、Linux交叉编译、systemd/reset/nginx PORT=8090、文档去JRE）已完成，Java Maven结构移除（git可恢复）；Gate2重判WARN放行。更新 knowledge/architecture-choices 技术与集成节、design-decisions ADR-048、api-unigate.md 技术候选与 section-6、INDEX；详见 05-reports/gate2-unigate-2026-11-24.md 与 delivery-unigate-go-2026-11-24.md。

## 2026-12-09

- navigation-ia.md v1.0（UX 动线重设计 D1 增量，呈现层，新增文件）：登录动线——未登录访问工作区路由由「请先登录」中间卡（frontend/src/App.vue:36）改为路由守卫直跳 /login?redirect=，登录后回原页；redirect 仅接受站内路径（拒绝 //、反斜杠、协议与 /login 自身），非法回退现行角色默认落地（LoginView.vue:8 不变）。根路径 / 由重定向 /manage/events（router.ts:8）改为公开门户：未登录两入口（工作人员登录→/login、活动报名说明卡——活动页由 UUID 链接直达，eventId 为 UUID（backend/internal/store/keyvault.go:42），契约无匿名活动目录），已登录直接进角色默认落地。侧栏五组（个人/活动管理/检票/只读统计/平台管理）23 条目补内联 SVG 单色线性图标（Icon 组件，24 网格/16px/stroke 1.6/currentColor，零新依赖）与视觉层次方案（纯文本分组标题靠间距分层、active 沿用 green-soft 不加指示条、移动端横向滚动不变）；个人组简化为 设置+我的有效授权——设置页 /settings 聚合改密页内表单+深色模式+账号信息+退出，契约页 S02 规范路由 /account/password 保留并重定向 /settings。新增动效 token --motion-1/--motion-2/--ease-out（页面淡入、模态/确认框过渡）与 prefers-reduced-motion 强化；沿用既有深绿与 dark mode 变量体系，零新增颜色 token，不引入组件库。
- BA/AA/FL 业务内容零改动（基线 v0.5/v0.5/v1.1 不动）；85 操作契约、25 表 DDL、33 页 PageSpec、Go 后端冻结。活动管理页状态流水线条（阶段→路由映射已随 navigation-ia.md §7 固定）、设置页页内构成、动画逐页应用移交 D4 增量。更新 knowledge/architecture-choices 技术与集成节、workspace/INDEX.md 架构 stage。
