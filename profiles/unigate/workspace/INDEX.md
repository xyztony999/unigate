---
pipeline:
  - id: discovery
    title: 需求澄清
    path: 05-reports/D0-unigate.md
    status: complete
    next: ADR-046 pipeline本地实现与Gate2已完成，运行见根README及Gate2报告；真实外部账号/安卓设备另行启用验收
  - id: architecture
    title: 架构设计 D1
    path: 00-architecture
    status: complete
    depends_on: [discovery]
    note: ADR-047重划分基线BA/AA v0.5与FL v1.1（2026-11-11，6业务+3平台模块、43项重挂）；ADR-048后端Go重写wire契约与基线逐结构一致（仅域标签/描述差异），业务内容不变；2026-12-09导航IA与动效token增量navigation-ia.md v1.0（公开门户/登录直跳/侧栏图标，BA/AA/FL与85契约零改动，流水线等页级项移交D4）；历史见CHANGELOG
  - id: prd
    title: 产品需求 D2
    path: 02-detailed/prd
    status: complete
    depends_on: [architecture]
    note: PRD仍为ADR-041确认版；领域模型已升级v2.0（8上下文+平台内核、8聚合根，ADR-047）；2026-12-09 UX交互规则增量v1.1（第9节登录重定向/公开门户/设置页/动效规范+AC-17—20），同日v1.2（§9.4流水线条改「下一步」引导卡+状态中文显示层映射与文案规范，AC-20同步，业务规则与领域模型零改动）
  - id: api
    title: API 设计 D3
    path: 02-detailed/api
    status: complete
    depends_on: [prd]
    note: API v0.3按ADR-043项目依据完成；85操作、37项机械检查及16项人工核对通过，原版缺失记录保留；ADR-047 Go迁移v0.3.1，契约冻结不变；2026-12-09 UX动线增量冻结核对v0.4.1注记（openapi sha256=11bbf8…核验，/settings、公开门户、流水线条全由既有操作聚合，无契约变更）
  - id: interaction
    title: 交互设计 D4
    path: 02-detailed/interaction
    status: complete
    depends_on: [api]
    note: ADR-044确认七项；ADR-045确认客户版式及横屏kiosk，均v1.0归档，design结束；2026-12-09 UX动线重设计增量v1.1（shared：S01守卫回跳/S02页内表单/公开门户/设置聚合/侧栏图标/动效）及使用评审v1.2（organizer：流水线条废除改「下一步」引导卡、O02页内规则编辑、二维码popover、文案规范）；12-21 契约 v0.4.0：新增 A04 品牌设置页（admin v1.2 页内表单+品牌预览）、P01 报名表单美化（participant v1.2 浮动标签/步进器/chip），34页/87操作，page-contracts 同步
reference:
  - title: 领域架构重划分提案（待评审）
    path: 05-reports/domain-redivision-proposal.md
  - title: 检票台与kiosk版式补充
    path: 02-detailed/interaction/layouts/README.md
  - title: 需求基线
    path: ../../../docs/00-intake.md
  - title: 已确认决策
    path: ../knowledge/design-decisions/index.md
modules:
  - name: unigate
    domain: core
    stages:
      requirement: {status: complete, note: ADR-041 已确认 FL/PRD/领域模型，D1/D2 检查通过；ADR-047 Go迁移设计增量，业务/领域模型冻结不变}
      api: {status: complete, note: ADR-042采用合同/ADR-043采用项目检查；v0.3完成37项机械及16项人工核对，见D3-completion.md；ADR-047 Go迁移，85操作契约冻结（v0.3.0 基线 sha256=11bbf80b…）；2026-12-21 受控契约增量 v0.3.2（EventPublicView+报名窗可选字段）；同日 v0.4.0（ADR-049 品牌可定制：+BrandingGet 公开/+BrandingSave 管理员，85→87 操作，AA 2.4.3.4/FL-A-004 级联，ug_branding 单例表迁移 0002，api 文档 4.2.86-87+§6，基线 sha256=5f9a9dc4…）；同日 v0.4.1（品牌图片上传：+BrandingUpload multipart 魔数校验/+BrandingAsset 匿名图片二进制，87→89 操作，基线 sha256=0aa7854e…）}
      interaction: {status: complete, note: ADR-044采用七项；33页v1.0，复跑及人工核对见D4-completion.md}
      backend: {status: complete, note: ADR-048 Go全量重写完成(gin/slog/pgx单二进制,内嵌25表迁移)，142测试/41集成全过,-race净,service覆盖69.9%；Java遗留已移除}
      frontend: {status: complete, note: Vue 33页及85操作契约对齐，42测试/类型检查/构建通过；真实浏览器8项含18管理页与CSV全流程通过；2026-12-09 UX增量：公开门户/设置聚合/侧栏图标+使用评审v1.2（流水线条→「下一步」引导卡、O02页内规则表单、二维码popover、状态中文显示层映射）；12-10 评审二（详情通用弹窗、A01授权内联选活动、FieldRules矩阵化）；12-21 Material Design 3 视觉重设计（Material蓝#1976D2替代品牌绿，shared规格v1.3）+ /fix update型弹窗「选定即带出当前值」（EventUpdate实拉EventDetail，AccountUpdate/GrantSave/ConnectionSave从列表行带出，保存回写selected防二次撞锁，新增回归测试55项全绿），见fix-record-prefill-2026-12-21.md；同日 /fix 报名窗口可见性（契约v0.3.2公开视图带报名窗时间：P01关闭提示三态化、引导卡READY窗口化+已截止给「去更新活动」入口；test1生产数据后移即刻开放），57测试/构建与检查器（26/19/37）全绿，见fix-window-visibility-2026-12-21.md；同日 Material 全量化+员工主页+M3Select 菜单组件（shared v1.5-v1.6/nav-ia v1.2/PRD v1.4），61测试全绿，见material-full-2026-12-21.md；12-21 晚 /pipeline 品牌可定制（ADR-049 契约 v0.4.0：BrandingGet/Save、A04 品牌设置页、品牌消费全站+标题/favicon、P01 美化；shared v1.7/nav-ia v1.3/PRD v1.5），62测试+后端集成套件（真实PG）+三检查器（26/19/37）全绿，Gate1/Gate2 PASS，见pipeline-branding-2026-12-21.md}
      validation: {status: complete, note: Go重写142测试/41集成+-race全过,G-01~G-08合规,契约冻结;浏览器/真机属部署验收边界}
    gates:
      gate1: {status: pass, note: 2026-12-21 品牌可定制增量门控PASS（ADR-049 契约v0.4.0 四层级联+检查器基线同步，三检查器26/19/37全绿，见pipeline-branding-2026-12-21.md Gate1节）；历史12-09 UX动线增量WARN已由后续交付覆盖（G1-01~11实质全过，冻结契约/DDL/PageSpec零改动；check_gate1 18/19+check_pages 25/26两FAIL为工具基线预期过期，W-01~W-03见gate1-ux-2026-12-09.md）；历史11-11/11-24见gate1-unigate-2026-11-24.md}
      gate2: {status: pass, note: 2026-12-21 品牌可定制+P01美化 Gate2 PASS（后端全量+集成套件真实PG、前端62测试、契约三方对齐0aa7854e…（89 操作）、ER-04净，见pipeline-branding-2026-12-21.md Gate2节）；同日早 Gate2 PASS（增量：契约v0.3.2报名窗可见性/update弹窗选定即带出/Material控件全量化/员工主页/home；三方契约对齐b7da98bb…、后端全量+-race净、前端61测试、三检查器26/19/37，W-1引擎归档W-2覆盖率沿用基线，见gate2-unigate-2026-12-21.md）；2026-12-09 UX动线增量前端实现Gate2 PASS（冻结契约sha256=11bbf8…与git diff复核、33页路由对齐、/settings与公开门户仅聚合既有操作、ER-04抽检0违规、54测试/构建复跑全过，见gate2-ux-2026-12-09.md）；历史11-24 ADR-048 Go重写Gate2重判WARN放行(0 CRITICAL,覆盖补齐69.9%,5bug修复)见gate2-unigate-2026-11-24.md；部署/真机验收边界单列}
# ADR-046 pipeline本地代码交付完成；Gate2不表示公网部署或真实外部账号/设备已验收。
# ADR-048 Go迁移（2026-11-24）：建立在ADR-047重划分基线，wire契约/PageSpec/DDL冻结，前端零改动；Go全量重写+部署适配完成，Java遗留移除，Gate2重判WARN放行。
---
