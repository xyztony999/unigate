# 流水线交付报告：官网与帮助中心（2026-12-26，/pipeline 增量）

执行方式：多代理模式（用户选定），WARN 策略：继续并记录。启动模式：增量（模块 unigate 五阶段均 complete）。

## D0 澄清（用户拍板）

详见 [D0-site-2026-12-26.md](D0-site-2026-12-26.md)。两项选择题结论：挂载形态「应用内官网」；开关语义「关介绍，留活动和帮助」。按以下理解执行并在入口告知：对外地址用于生成对外链接、品牌沿用现有设置、活动对外展示默认关、帮助文档为仓库 Markdown 构建时编译。

## 设计增量（ADR-050）

- **契约 v0.4.1 → v0.5.0**（89→90 操作，基线 sha256 `fe9d46c6…`，工作区 = 后端内嵌 = 前端生成三方一致）：新增匿名操作 `PublicEventList`（POST 安全查询 `/api/v1/public/event/list`，沿用列表类操作的 POST 约定：请求校验器对查询串按字符串处理，整型分页参数走 JSON body）与 4 个 schema；`BrandingView` / `BrandingSaveRequest` 增 `siteEnabled`、`publicUrl`；`EventView` 增必返 `publiclyListed`，`EventCreateRequest` / `EventUpdateRequest` 增可选 `publiclyListed`；`BrandingGet` / `BrandingSave` 的 AA 追加 2.4.3.5；更正 `BrandingGetResponse` / `BrandingSaveResponse` 的 `data` 引用（v0.4.0 起误指包络自身）。
- **D1**：AA v0.7 新增 2.4.3.5 官网与帮助中心（叶 24→25）；FL v1.3 新增 FL-A-005（44→45），并把 FL-A-004 挪到对应节点下；navigation-ia v1.4（§3.3 两种模式、侧栏 26 条目、总表补齐）。
- **D2**：PRD v1.7（§2 匿名访客、§9.2 改写「默认不对外展示」、§9.7、AC-18 改写并新增 AC-22—26）；领域模型 v2.1。
- **D3 文档**：api-unigate.md v0.5.0（4.2.90、schema 字段、§5.2 追溯补 FL-A-004/005、§6）；data-model v2.2（只加列，表数不变）。
- **D4**：PageSpec 34→36 页（S05 官网首页 `/`、S06 帮助中心 `/help/:pathMatch(.*)*`）；A04 更名「站点与品牌」并增加官网区；O01 增「对外展示」开关与列；报名链接按站点对外地址生成；帮助中心文档清单 38 篇写入 S06 规格。
- 检查器基线同步：check_pages 36 页 / 45 FL；check_gate1 45 FL / 25 叶 / 26 AC / 90 操作；check_contract 45 / 25。

## Gate 1（设计→代码）

- 三检查器全绿：check_contract 37/37、check_pages 26/26（36 页、90 操作、2300 绑定）、check_gate1 19/19。
- 冻结面核对（脚本比对 HEAD 与工作区 openapi）：既有 89 个操作的路径、方法、请求、响应、data、安全定义与参数**零变更**；4 条索引只多了 notes 与 aa 元数据；7 个既有 schema 只有追加字段（其中 2 个 required 增必返布尔）与 2 处包络引用更正；枚举池、错误池、安全定义不变；新增 4 个 schema 与 1 条路径。
- ADR-050 已登记，修订「公开门户不提供活动目录」为「默认不对外展示、显式开启才列出」。
- 提示项（不阻断）：
  - W-1 `BrandingSave` 对 `siteEnabled` 采用全量替换语义（省略=关闭）：旧版前端缓存页保存品牌会把官网关掉，需在发布说明里提醒刷新页面。
  - W-2 帮助文档 38 篇的写作量大，界面名称与实际不一致是主要风险：Gate 2 增加文档术语核对。
  - W-3 首页首屏走 SPA，不做服务端渲染（D0 已列为不做项）。
- 判定 **PASS**。

## 执行记录

- 入口能力探测三项全过（主会话 / dynamic-workflows / CreateWorkflow）。
- 设计阶段子代理两次因并发限流（「进行中的请求过多」）无产出，按降级规则改由主会话执行 D1–D4；契约手术与检查器基线本就在主会话完成。

## 后端增量

- 迁移 `0003_site.sql`：`ug_branding` 加 `site_enabled boolean not null default true`、`public_url varchar(200)`；`ug_event` 加 `publicly_listed boolean not null default false`。只加列，服务启动时自动应用。
- `eventView` 增 `publiclyListed`；`EventCreate` / `EventUpdate` 读取可选 `publiclyListed`（省略=false，全量替换语义）；新增 `PublicEventList`（POST 安全查询，带 CSRF 头）：只列 `publicly_listed` 且状态为 READY / CHECKIN_OPEN / CHECKIN_PAUSED 且未到明细到期时间的活动，按 `starts_at, id` 升序，`store.Page` 分页；`publicEventView` 只返回公开元数据与报名窗状态。
- `brandingView` 增 `siteEnabled` / `publicUrl`（未配置省略）；`BrandingSave` 解析 `siteEnabled`（省略=关闭），校验 `publicUrl` 为含 http(s) 的源、不带路径/查询/片段/用户信息，单个结尾斜杠规范化去掉，不合法 422 `VALIDATION_FAILED`。
- `dispatch.go` 登记 `PublicEventList`；`integration_test.go` 的 `reset()` 重置 `site_enabled=true, public_url=null`；新增 `TestIntegrationSiteAndPublicListing`（默认 → 未开启不列 → 开启即列且只含公开字段 → 关闭即移出 → 仅管理员可存且校验 → 结尾斜杠规范化 → 清空恢复默认）。
- 验证：`go build ./...`、`go vet ./...` 通过；`go test ./...` 全绿（api 92s，含 43 项 PostgreSQL 集成）。

## 前端增量

- 官网首页 `SiteView.vue`（S05 `/`）：`siteEnabled` 两种模式；`PublicEventList` 活动卡片（名称、按活动时区显示的时间、地点、报名状态标签，整卡进入 `/e/<id>/register`，「加载更多」，空列表不显示版块，读取失败可重试）；已登录页头换「进入工作台」；页脚与源码仓库外链。
- 帮助中心 `HelpView.vue`（S06 `/help/<分组>/<slug>`）：三栏（目录 / 正文 / 页内目录）、目录分组、关键词过滤（纯前端）、上一篇 / 下一篇、复制页面地址、找不到文档的提示页；`frontend/scripts/build_help.mjs`（marked 18.4.4，构建时编译 `docs/help/**/*.md` → `src/generated/help.json`，不入库，dev / build / test 前自动运行）；`docs/help/` 38 篇（快速开始 3、角色指南 5、功能详解 20、部署与运维 6、常见问题 4）。
- 站点与品牌（A04 更名）：官网区「显示项目介绍」开关（附当前首页形态说明）与「站点对外地址」输入（就地校验提示），品牌区沿用上传控件；保存提示与确认文案同步。
- 对外链接：`lib/branding.ts` 增 `publicOrigin()` / `publicUrlConfigured()` / `PUBLIC_URL_HINT`；报名链接与二维码、终端领取链接、凭证重发的本组入口、P03 找回后的查询入口都按对外地址生成，未配置时提示按当前访问地址生成。
- 应用壳：根路径不再把已登录用户跳走；侧栏个人组新增「帮助」；新增图标 help-circle / search / copy / check / close / menu / external-link / chevron-left / chevron-right / book；布尔列显示「是 / 否」。
- 遗留缺陷修复：P01 报名页 section 补 `reg-card` 类（浮动标签与步进器样式生效）；`loadBranding()` 成功路径调用 `applyDocumentBranding()`（浏览器标题与 favicon 跟随品牌），`index.html` 的 theme-color 改 Material 蓝 #1976D2。
- 验证：vue-tsc 通过；vitest 15 文件 73 项全绿（新增 site-view 6、help-view 3、branding 2、站点地址校验 1；移除 portal-view）；`vite build` 通过。

## Gate 2（代码→交付）

- 编译：`go build ./...` / `go vet ./...` 通过；`pnpm --dir frontend run typecheck` / `build` 通过。
- 测试：后端 `go test ./...` 79 项（api 含 43 项真实 PostgreSQL 集成，92s）全过；前端 73 项全过。
- 契约对齐：工作区 openapi = `backend/internal/contract/openapi-unigate.json` = `frontend/src/generated/contract.json.sourceSha256` = `fe9d46c6…`（v0.5.0，90 操作、36 页）；前端契约测试断言 36 页 / 90 操作。
- 文档真实性：帮助文档 38 篇共 507 处「」引用全部能在页面标题、字段标签、操作按钮、枚举中文、前端文案或规格原文中找到出处（0 失配）；`/help/...` 链接 0 坏链；环境变量名与 `deploy/unigate.env.example`、部署工作流一致；无生产域名、服务器地址、密钥。
- 规则扫描：ER-04 营销腔词零违规（仅「唯一键」误报）。
- 提示项：W-1（`BrandingSave` 对 `siteEnabled` 为全量替换语义，旧版前端缓存页保存品牌会把官网关掉）留待发布说明；W-2 由上述核对覆盖；W-3 已列不做项。本轮未重跑 `-race`（增量无并发语义变化，上轮净）。
- 判定 **PASS**。

## 收尾

- `README.md`、`frontend/README.md`、`backend/README.md`、`docs/deployment.md` 同步；`profiles/unigate/doc-center.json` 由 engine-cli doccenter 刷新（AA 叶 24→25）。
- 未提交：等用户指示 commit & push & deploy。部署后线上验证项：迁移 0003 自动应用、`BrandingGet` 返回 `siteEnabled:true`、首页显示官网、`PublicEventList` 返回空列表、`/help` 可读。
