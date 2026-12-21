# /fix 报名窗口诊断 + Material Design 3 视觉重设计（2026-12-21）

## 一、/fix：test1 报名链接显示「当前未开放报名」
生产库查证（ug_event，id=58e90c95…）：
- status=READY（已发布，无问题）
- registration_starts_at=2026-12-09 23:00(+08)，registration_ends_at=**2026-12-10 00:00(+08)**
- 服务器当前时间 2026-12-21 19:47——报名窗仅 1 小时且已过期 11 天
- 后端守卫 `registrationAvailable`（service/event.go:43）要求 READY 且 starts≤now≤ends，故 PublicEvent 返回 false，前端 P01 显示提示
- 结论：数据问题非代码缺陷；修复=活动列表→更新活动→报名截止改到未来。活动起止（12-10）也已过期，测试用建议一并后移
- 未代改生产数据（用户仅要求查因，改动需其确认）

## 二、Material Design 3 视觉重设计
用户方向：前端视觉按 Material UI 规则重做；绿色不适合平台调性。主色三选一用户拍板 **Material 蓝（#1976D2 种子）**。

### 实现（仅呈现层，style.css 单文件重写，无组件库）
- **色彩**：M3 语义 token——primary(#1976D2/#A3C9FF dark)、primary-container(#D1E4FF/#004A86)、secondary-container(#D7E3F6/#3E4D5E) 与 on-* 配对；品牌绿全量移除（vue/ts 零引用，扫残 0 hits）；检票成功/驳回保留绿/红语义色；相机面板改蓝灰深色（#1F2B3A，取景框 #8FB3D9）
- **形状**：按钮/页签/侧栏项/徽章/主题选项全圆角 pill；卡片 16dp；弹窗与确认框 28dp（M3 dialog）；输入框 10dp 外描边
- **海拔**：--shadow-1~3 三级（light：卡片 shadow-1、弹窗 shadow-3；dark：卡片无阴影走面色阶，弹窗保留深阴影）
- **状态层**：filled hover 叠 12% 白，tonal/text/pill hover 叠 10~12% 主色（color-mix），禁用 38%
- **排版**：Roboto/系统栈，标题 600、按钮与导航条目 500；动效沿用 --motion-1/2 + M3 emphasized 曲线，reduced-motion 规则不变
- 侧栏 active 改 M3 导航抽屉 pill 态（secondary-container）；页签改 pill 指示；guide-card 走 primary-container；notice/badge/alert 全部对位 M3 容器色

### 验证
- 54 测试全过；vue-tsc + vite 构建通过；ER-04 0 违规
- check_pages 26/26（33 页/85 操作/2253 字段绑定不变）；契约冻结不动
- 边界：浏览器/真机视觉核对属部署验收；后端与 wire 契约零改动

### 规格同步
- shared PageSpec v1.3：新增「Material Design 3 视觉体系」节；侧栏节 pill 形态表述替换「品牌绿系/green-soft」历史措辞（历史文档保留原文，由本节取代）
