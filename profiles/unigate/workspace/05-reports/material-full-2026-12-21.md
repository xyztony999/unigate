# Material 全量化（控件层）+ 员工主页 /home（2026-12-21，frontend-design）

## 用户反馈
1. 「既然我说了按 Material UI 来调整前端，那就是前端全量按 Material UI 的风格来重写，例如下拉框这些都要调整！」——上一轮 token 级换肤不够，控件细节（原生 select 外观等）也要 M3 化。
2. 管理端增加 landing 页面（登录后的主页面）。

## 实现
### 控件全量化（style.css）
- 全部 `select`：去原生箭头（appearance:none），自定义主题色 chevron（内联 SVG data-URI，亮/暗两套随主题切换），右内边距 38px，ellipsis 防溢出；侧栏「当前活动」、全部表单下拉、内联选择器一并生效。
- `input/select/textarea` hover 描边加深（M3 hover 态语义）；焦点环沿用 45% 主色。

### 员工主页 /home（新呈现路由，应用壳 v1.5，契约零变更）
- `defaultLanding` 统一落 `/home`（mustChangePassword 仍先设置页）；公开门户已登录直达 /home；侧栏「个人」组首位增「主页」条目（新 home 图标）；未登录直开 /home 守卫回 /login?redirect=/home。
- LandingView：问候 + 角色 chip；负责人/管理员「我的活动」速览（前 5 条：状态 pill + 报名窗口 chip（进行中附截止时间/未开始/已截止，语义同引导卡）+ 名额进度；行点击进活动主页引导卡；READY 且负责人行附「去审核」）；快捷入口卡按角色聚合（活动列表/名单审核/检票台与终端/活动统计；账号与授权/平台连接/后台任务；检票台/统计报表/我的有效授权），事件作用域入口用首个可用活动补全（负责人/管理员取 EventList，检票/只读取 MyGrantList，不越权调用）。
- App.vue shell 识别 /home（无契约 meta 的壳内路由），页面不存在/角色拦截分支相应调整。

## 验证
- 61 测试全过（新增 landing-view 4 例：负责人速览与 chip、管理员入口、检票员经 MyGrantList 补全入口、未登录守卫回登录）；nav/login 默认落地断言同步 /home；构建过。
- 三检查器全绿（26/19/37）；ER-04 零违规；契约 v0.3.2 不变（85 操作）。

## 边界
- datetime-local/文件选择等浏览器原生控件外观由 color-scheme 适配，未做完全自绘（M3 兼容策略）；真机视觉核对留部署验收。
- 全量门控未跑（/validate 可升级）。

## 补充（同日 v1.6）：菜单式下拉
用户截图指出原生 select 弹出层仍非 Material。新增 M3Select 组件（外描边触发器+M3 菜单：surface 容器、4dp 圆角、状态层、选中项 secondaryContainer+勾选标记、键盘可达、贴底向上翻转、点外关闭），替换全部 6 处原生 select（侧栏当前活动/DynamicFields 枚举·选项·时区/A01 选活动/P03 验证方式），全站原生 select 归零。61 测试与构建复跑全绿。
