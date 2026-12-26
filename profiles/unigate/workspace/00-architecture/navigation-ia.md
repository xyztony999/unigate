# UniGate 导航信息架构与设计 token 增量

| 属性 | 值 |
|---|---|
| 版本 | v1.4 |
| 状态 | UX 动线重设计 D1 增量（呈现层）；v1.4 起根路径为 S05 官网首页，业务内容见 ADR-050 |
| 日期 | 2026-12-26 |
| 基线 | business-arch.md v0.5 / application-arch.md v0.5 / function-list.md v1.1 / API v0.4（85 操作冻结） |
| 冻结范围 | 后端 85 操作契约、25 表 DDL、Go 后端、33 页 PageSpec 均不动 |

## 第一部分：变更定位与范围

### 1.1 变更入口（d1-architecture.md 变更管理）

本次变更从呈现层导航发起，不属于 BA/AA/FL 任一层的业务变更。向上校验结论：侧栏 23 个条目与门户入口全部映射既有契约页（S01–S04、A01–A03、O01–O17、C01、R01–R02），追溯既有 AA 子模块与 FL 功能条目（见 §4.1 表），不新增 L3/L4、功能子模块、菜单业务内容或权限，BA/AA/FL 零改动成立。向下级联：页面级版式（状态流水线、设置页构成、动画逐页应用）移交 D4 增量（§7）。

### 1.2 本文档做什么 / 不做什么

| 定位 | 说明 |
|---|---|
| 做什么 | 定义登录动线、根路径公开门户、侧栏分组/图标/视觉层次、动效与图标 token；给出 D4 移交项的导航事实 |
| 不做什么 | 不改 85 操作契约与 33 页 PageSpec 的页 ID/路由/操作绑定；不新增接口、表、枚举；不定义页内版式与组件实现 |

### 1.3 技术边界

前端仍是 Vue 3 + 原生 CSS，不引入组件库或图标库。颜色、字体、圆角、阴影 token 与深绿品牌、dark mode 双通道变量体系（[data-theme] + prefers-color-scheme，手动选择优先，frontend/src/style.css:3-39）全部沿用，本增量仅新增动效 token（§6）与内联 SVG 图标（§5）。

## 第二部分：登录动线

### 2.1 现状与变更

现状：未登录访问工作区路由显示「请先登录」中间卡，需再点一次「工作人员登录」才到 /login（frontend/src/App.vue:36）。变更：删除该中间页，未登录访问任何非公开路由由全局路由守卫直接 `replace` 到 `/login?redirect=<原路径含查询串，URL 编码>`，登录成功后回原页。

### 2.2 redirect 参数规则（防开放重定向）

- 仅接受站内路径：以单个 `/` 开头；拒绝 `//`、`\`、含协议（`http:` 等）与 `/login` 自身；只保留 path + query。
- 非法或缺失时回退到现行角色默认落地（frontend/src/views/LoginView.vue:8 现行为不变）：

| 登录后状态 | 默认落地 |
|---|---|
| mustChangePassword | 设置页（S02 聚合页，见 §4.2） |
| ADMIN | /admin/accounts |
| ORGANIZER | /manage/events |
| CHECKER / READER | /account/access |

### 2.3 登录成功后

有合法 redirect → 回原页；mustChangePassword 优先强制进入设置页改密，改密成功沿用现有登出重登语义（PasswordChange 后清会话并跳 `/login?passwordChanged=1`，frontend/src/App.vue:109）。

### 2.4 不受影响的公开面

S01 /login、S04 /terminal/activate、P01/P02/P03 参与者私密页、P04 kiosk 不设登录守卫（公开页清单不变，frontend/src/App.vue:10）。退出登录维持现状回 /login（frontend/src/App.vue:27）。
v1.4（ADR-050）：公开页清单增加 S05 官网首页（`/`）与 S06 帮助中心（`/help/<slug>`），同样不设登录守卫；既有各页路由地址全部不变。

## 第三部分：公开门户（根路径 /）

### 3.1 信息架构

现状：`/` 直接重定向 /manage/events（frontend/src/router.ts:8），未登录访客被甩进工作台路由再弹中间卡。变更：`/` 改为公开门户页（复用 .public-shell 公开壳与 ThemeToggle，frontend/src/style.css:42）。

- **未登录**：品牌标识 + 两张入口卡。
  1. **工作人员登录**（图标 log-in）→ /login。
  2. **活动报名**（图标 ticket，说明卡）：「报名和入场码通过主办方发给你的链接或二维码直接打开；找不到链接时联系活动负责人。」不设点击目标——活动页由 UUID 寻址（P01 /e/:eventId/register、P02 /me/party），eventId 为 UUID（backend/internal/store/keyvault.go:42 校验 `invalid event uuid`），85 操作契约无匿名活动目录接口，不存在可列举的公开报名入口。报名者经主办方链接/二维码直达活动页，门户只是未携带链接时的落地解释位。
- **已登录工作人员**：不停留门户，重定向到 §2.2 角色默认落地。门户是未登录访客的稳定地标；侧栏品牌链接 href="/" 保留（frontend/src/App.vue:40），登录态下点击即回默认落地。
- **404 兜底**：catch-all → `/` 保留（frontend/src/router.ts:10），未登录落门户、已登录落默认工作台。

### 3.2 文案（直白，无推销语）

- 工作人员登录卡：「管理活动、名单与现场检票。」按钮「登录」。
- 活动报名卡：见 §3.1，另加一行示例帮助识别来源：「链接形如 `/e/活动编号/register`，通常在报名通知或二维码里。」
- 页脚：「UniGate 活动报名与入场服务」。

### 3.3 官网首页与帮助中心（v1.4，ADR-050）

§3.1、§3.2 描述的两卡门户自 v1.4 起是 S05 官网首页在「显示项目介绍」关闭时的形态。根路径 `/` 由 S05 接管，走契约页路由，不再单独登记门户路由。

- **两种模式**（BrandingGet 的 `siteEnabled` 决定，保存后即时生效）：
  - 开启：页头（品牌区与导航：项目介绍 / 活动 / 帮助 / 工作人员登录）→ 一句话定位与两个主操作（浏览开放报名的活动、查看帮助）→ 项目介绍 → 自部署指引 → 开放报名的活动 → 按角色的帮助入口 → 页脚。
  - 关闭：页头（品牌区与导航：活动 / 帮助 / 工作人员登录）→ 品牌名称与宣传语 → 开放报名的活动 → §3.1 的两张卡 → 页脚。
- **活动列表**：来自 PublicEventList，只含显式开启「对外展示」且已发布或检票中的活动；没有活动时整段不显示，不出空状态文案。卡片整卡是链接，进入 P01 报名页。这是对 §3.1「不存在可列举的公开报名入口」的修订：活动默认仍凭链接直达，只有负责人或管理员显式打开「对外展示」才会列出。
- **帮助中心** S06：`/help` 与 `/help/<slug>`，匿名可读，不受开关影响；入口在侧栏「个人」组、官网导航与页脚。
- **已登录工作人员**访问 `/`：与匿名访客看到同一页面，不再重定向；页头把「登录」换成「进入工作台」（/home）。
- **404 兜底**不变：catch-all → `/`。


## 第四部分：侧栏信息架构

### 4.1 分组、条目与图标总表

5 组 26 条目（v1.4 起含个人组「主页」「帮助」与平台管理组「站点与品牌」），与现行 NAV_ORDER 分组一致（frontend/src/App.vue:12-18）；各条目可见性沿用契约页角色标注（如 S03 不对 ADMIN 显示，frontend/src/App.vue:19-23 现规则）。

| 分组 | 条目（图标） | 契约页 | 路由 | FL / AA 追溯 |
|---|---|---|---|---|
| 个人 | 主页（home） | — | /home | 员工主页：按角色聚合入口（v1.2），无独立契约页 |
| 个人 | 设置（cog） | S02 | /settings（呈现路由，见 §4.2） | AA 2.4.1.1 账号与活动授权的自助凭据面 |
| 个人 | 帮助（help-circle） | S06 | /help | FL-A-005 官网与帮助中心（AA 2.4.3.5） |
| 个人 | 我的有效授权（shield-check） | S03 | /account/access | FL-C-004 / FL-R-002 我的授权范围（AA 2.4.1.1） |
| 活动管理 | 活动列表与基本信息（calendar） | O01 | /manage/events | FL-O-008 活动管理 |
| 活动管理 | 报名规则（sliders） | O02 | /manage/events/:eventId/settings | FL-O-009 报名与留存设置 |
| 活动管理 | 报名组列表（users） | O03 | /manage/events/:eventId/parties | FL-O-002 报名管理 |
| 活动管理 | 首次及增员审核（user-check） | O05 | …/reviews | FL-O-001 审核待办 |
| 活动管理 | 平台来源与字段映射（link） | O06 | …/sources | FL-O-011 平台来源 |
| 活动管理 | 名单导入工作区（file-up） | O07 | …/imports | FL-O-010 名单导入 |
| 活动管理 | 检票控制与终端（monitor） | O08 | …/gate | FL-O-003/004 检票控制 + FL-O-020 检票设备 |
| 活动管理 | 现场补录与增员（user-plus） | O10 | …/onsite | FL-O-006 现场补录与加人 |
| 活动管理 | 原核销及误检更正（eraser） | O11 | …/records | FL-O-007 异常与纠错 |
| 活动管理 | 活动统计（chart-bar） | O12 | …/statistics | FL-O-015 活动统计 |
| 活动管理 | 受控导出与交付登记（download） | O13 | …/exports | FL-O-016 明细导出 + FL-O-018 明细交付记录 |
| 活动管理 | 留存与清理（archive） | O14 | …/lifecycle | FL-O-017 留存与清理 |
| 活动管理 | 任务与通知（send） | O15 | …/jobs | FL-O-021 同步与通知任务 |
| 活动管理 | 活动授权（key） | O16 | …/access | FL-O-019 活动授权 |
| 活动管理 | 审计与原操作结果（list-checks） | O17 | …/audit | FL-O-022 操作记录 + FL-O-023 待确认操作 |
| 检票 | 工作人员检票（scan） | C01 | /check/events/:eventId/scan | FL-C-001 工作人员检票（FL-C-005 设备就绪进入） |
| 只读统计 | 获权活动统计（chart-pie） | R01 | /read/events/:eventId/statistics | FL-R-001 活动数据查看（统计面） |
| 只读统计 | 获准字段明细（table） | R02 | /read/events/:eventId/parties | FL-R-001 活动数据查看（明细面） |
| 平台管理 | 账号与活动授权（id-card） | A01 | /admin/accounts | FL-A-001 账号与角色 |
| 平台管理 | 平台连接（plug） | A02 | /admin/connections | FL-A-002 平台连接配置 |
| 平台管理 | 连接与任务状态（pulse） | A03 | /admin/jobs | FL-A-003 连接与任务状态 |
| 平台管理 | 站点与品牌（image） | A04 | /admin/branding | FL-A-004 品牌与呈现 + FL-A-005 官网与帮助中心 |

导航可见性规则不变：O04 详情、O09 负责人扫码、C02/C03 检票员子页、S01/S04、全部 P 页不出现在侧栏（frontend/src/App.vue:20），仍由页内链接（如 O08「进入工作人员检票」→ O09）、二维码或配对流程到达。门户两图标（log-in、ticket）与上表同体系。

### 4.2 个人组简化（设置页聚合）

- 个人组从「修改本人密码 + 我的有效授权」改为「**设置** + **我的有效授权**」两项。
- 设置页 /settings 聚合四块：改密页内表单（S02 PageSpec 内容）、深色模式切换、账号信息（会话内 displayName/账号，不新增接口）、退出（既有 Logout 操作）。原侧栏底部 ThemeToggle + 退出随聚合移入设置页后移除（frontend/src/App.vue:40 sidebar-foot），侧栏更短。
- 路由关系（契约冻结）：S02 规范路由 /account/password 保留，/settings 为前端呈现路由，渲染同一页面组件，/account/password 永久重定向 /settings；侧栏入口显示 /settings 与名称「设置」。契约页 S02 的页 ID、操作绑定与其 PageSpec 记录的 dialog 版式更新归 D4 增量。

### 4.3 视觉层次方案（克制，基于现有 token）

- **分组标题**：保持纯文本（不加图标、不加分割线），12px / --muted / 600；层次靠间距：组标题上方 16px（首组 4px）、与条目间 4px（在现 .nav-group 基础上微调，frontend/src/style.css:41）。
- **条目行**：图标 16×16 + 文字，行内间距 10px；行高沿用现状（padding 12px、radius 8、14px）。
- **图标着色**：currentColor 单色，随文字状态变化——默认 --text-2、hover --text、active --green；不用彩色图标。
- **active**：沿用 green-soft 背景 + green 文字 + 700；不另加左侧指示条（背景已足够，避免双重强调）。
- **hover**：--hover 背景（既有 token）。**焦点**：沿用 3px --focus outline（frontend/src/style.css:40）。
- **移动端 ≤899px**：横向滚动保持，图标+文字不换行，分组标题隐藏（现状，frontend/src/style.css:47）。

## 第五部分：图标体系（无组件库）

- 内联 SVG 单色线性图标，前端新增 Icon 组件（name→path 表）或等价 sprite，零新依赖。
- 规格：24 单位网格绘制，16px 渲染，stroke-width 1.6，圆端点/圆拐角，currentColor，无填充，不用 emoji。
- 语义清单见 §4.1 表与 §3.1；同语义不复用（O16 key 与门户 log-in 区分，O12 chart-bar 与 R01 chart-pie 区分）。
- 图标只用于侧栏与门户入口两处，是重复扫描中的识别锚点；不给按钮、卡片、表格批量加图标。

## 第六部分：设计 token 增量（动效）

### 6.1 不变项

颜色、字体、圆角、阴影 token 与 dark mode 双通道体系全部沿用（frontend/src/style.css:3-39），本增量零新增颜色 token。现状无任何动效 token（仅有 prefers-reduced-motion 关闭 transition 的规则，frontend/src/style.css:49）。

### 6.2 新增动效 token

```css
:root{
  --motion-1:120ms;             /* 微交互：hover、焦点、折叠 */
  --motion-2:200ms;             /* 表面过渡：页面淡入、模态与确认框 */
  --ease-out:cubic-bezier(.2,0,0,1);
}
```

dark mode 不需要独立动效值，token 只放 :root。

### 6.3 应用（克制三处）

- **页面淡入**：工作区路由切换时主内容 opacity 0→1 + translateY(4px)→0，--motion-2 var(--ease-out)，整页单次入场，无逐元素 stagger。
- **模态与确认框**：遮罩 opacity 淡入 --motion-2；面板 opacity + scale(.98→1) --motion-2；关闭更快，--motion-1。
- **交互反馈**：按钮/条目的背景色、边框色过渡 --motion-1。

不做逐段上浮、卡片 hover 浮起、循环动画；动效只回答用户动作（进入页面、打开弹层、悬停反馈），不主动表演。

### 6.4 reduced-motion 强化

现规则（frontend/src/style.css:49）扩展为动画与过渡同时失效：

```css
@media(prefers-reduced-motion:reduce){
  *{scroll-behavior:auto!important;transition-duration:1ms!important;animation-duration:1ms!important;animation-iteration-count:1!important}
}
```

所有动效仅为增强：任何信息不得仅靠动画传达，关闭动画后信息不缺失。

## 第七部分：范围外移交（D4 增量待办）

| 事项 | 归属 | D1 已固定的导航事实 |
|---|---|---|
| 活动管理页顶部状态流水线条（创建活动→处理名单→分发票→检票→统计，当前阶段高亮、可点击直达） | D4 PageSpec 增量 | 阶段→路由映射：创建活动=O01/O02；处理名单=O05/O03/O07/O06；分发票=O04（凭证/入场码，FL-O-012 领票管理落点）；检票=O08/O09（O10/O11 为检票期附属页）；统计=O12/O13。O14–O17（留存/任务/授权/审计）不入主链，保持侧栏与页内可达 |
| 设置页页内构成（改密表单布局、主题切换控件、账号信息与退出的顺序） | D4 PageSpec 增量 | 聚合范围与 /settings 呈现路由已定（§4.2） |
| 门户与登录页版式细节、动效逐页应用 | D4 PageSpec 增量 | IA、入口语义与动效 token 已定（§3/§6） |

## 第八部分：验证记录（本次实际执行）

- **条目追溯核对**：读取 frontend/src/generated/contract.json pages（33 页：S01–S04、A01–A03、O01–O17、C01–C03、R01–R02、P01–P04）与 function-list.md v1.1 / application-arch.md v0.5，§4.1 表 23 条目全部命中既有契约页与 FL 条目；无新增页、操作、子模块。
- **契约冻结**：本次未写入 frontend/src/generated/contract.json（sourceSha256=11bbf80bc240a617913ba02135fdb12ec6703f8e0eb623d414397f4d0621fb8c，与归档前一致）。
- **中间页现状取证**：frontend/src/App.vue:36 存在「请先登录」中间卡；frontend/src/router.ts:8 存在 `/→/manage/events` 重定向；两者为本增量删除/替换对象。
- **token 现状取证**：`grep -n "motion\|animation\|@keyframes" frontend/src/style.css` 仅命中第 49 行 reduced-motion 规则，确认动效 token 为净新增。
- **BA/AA/FL 零改动**：git 状态核对见 CHANGELOG 2026-12-09 条目与本文件归档同一批次执行记录。

## 更新记录

| 版本 | 日期 | 更新说明 |
|---|---|---|
| v1.0 | 2026-12-09 | 初版：登录动线直跳 /login?redirect= 并回原页（删除「请先登录」中间卡）；根路径公开门户（未登录两入口）；侧栏 5 组 23 条目内联 SVG 图标与视觉层次方案；个人组简化为设置+我的有效授权（/settings 呈现路由，S02 规范路由保留）；新增动效 token 与 reduced-motion 强化；状态流水线阶段→路由映射移交 D4。BA/AA/FL 业务内容零改动。 |
| v1.1 | 2026-12-09 | 使用评审增量：移交 D4 的「状态流水线条」经实际使用评审废除，D4 v1.2 改为「下一步」引导卡（状态→一句话+至多一个主操作）；阶段→路由映射表作为该卡链接目标的历史依据保留（见 §7 移交表）。侧栏与门户方案不变，BA/AA/FL 零改动。 |
| v1.2 | 2026-12-21 | 员工主页与控件全量化：登录默认落地统一 /home（角色聚合入口，替代按角色直达各列表页）；侧栏 5 组条目（个人组首位增「主页」/home；v1.3 平台管理组增 A04 品牌设置，共 25 条）；全部 select 控件 M3 化。呈现层变更，BA/AA/FL 零改动。 |
| v1.3 | 2026-12-21 | 品牌设置入口：平台管理组增 A04 /admin/branding（image 图标），侧栏共 25 条；公开端品牌随 BrandingGet 呈现（站名/logo/favicon/标题/门户宣传语）。BA/AA/FL 已按 ADR-049 级联（FL-A-004/AA 2.4.3.4），呈现层与导航零业务改动。 |
| v1.4 | 2026-12-26 | 官网与帮助中心（ADR-050）：根路径 `/` 改为 S05 官网首页，「显示项目介绍」开关两种模式见 §3.3，原两卡门户为关闭形态；新增 S06 帮助中心 `/help/<slug>`；侧栏个人组增「帮助」（help-circle 图标），A04 更名「站点与品牌」，共 26 条目；§4.1 总表补齐 v1.2 起的「主页」与 A04 两行。BA/AA/FL 已按 ADR-050 级联（FL-A-005 / AA 2.4.3.5），既有路由零改动。 |
