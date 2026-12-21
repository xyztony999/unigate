# 流水线交付报告：品牌可定制 + 报名表单美化（2026-12-21，会话内直做）

## D0 澄清（用户拍板）
1. 形态：**设置页可改 + 契约增量**（非仅部署期配置）。
2. 范围：站点名称、logo、favicon、浏览器标题、门户宣传语；域名绑定走部署配置（UNIGATE_ALLOWED_ORIGIN 多域名白名单），不进 UI。
3. 执行：会话内直做（省配额）；P01 报名表单美化捎带同一趟。

## 设计增量（ADR-049）
- **契约 v0.4.0（+2 操作，85→87）**：BrandingGet `GET /api/v1/public/branding/detail`（ANON）+ BrandingSave `POST /api/v1/identity/branding/save`（STAFF ADMIN，operationId+version 乐观锁）；DTO BrandingView/BrandingSaveRequest/两包络；info.version 0.3.2→0.4.0；paths 段同步。
- **AA 2.4.3.4 平台品牌与呈现配置**（叶 23→24，平台子模块 6→7；BA 6 能力零改动）；**FL-A-004 品牌与呈现**（43→44）；**PRD AC-21**（20→21）；**新页 A04 /admin/branding**（33→34 页，settings_form，页内表单+品牌区预览）；**ug_branding 单例表**（迁移 0002，26 表）；域名绑定 env 化决策记录。
- 检查器基线随增量同步（沿用 16→20 先例口径，报告中披露）：check_pages 33→34、fl-page-coverage 43→44；check_gate1 44/24/21；check_contract fl-role-coverage 44、aa-leaves 24。
- **三检查器全绿：check_pages 26/26（绑定 2253→2266）、check_gate1 19/19、check_contract 37/37（apiVersion 0.4.0）**。

## 实现
- **后端**：迁移 0002_branding.sql（单例行预置 UniGate）；store/brand_repo.go（Branding/ForUpdate/SaveBranding，nullif 空值）；service/brand_handle.go（公开读/RequireAdmin+乐观锁写，可选字段恒键 null=未配置，同 venue 先例）；dispatch 路由；内嵌契约字节同步（新基线 sha256=5f9a9dc4…）。
- **前端**：lib/branding.ts（公开读取一次加载，失败静默回退）；品牌消费=侧栏品牌区/公开门户（logo 或站名+宣传语+页脚）/报名页头部；document.title+favicon 跟随；A04 页内编辑器（DynamicFields+品牌区实时预览+保存后刷新回填）；NAV A04 image 图标；侧栏 25 条目。
- **P01 报名表单美化**：活动名+时间/地点 chip 行；浮动标签外描边字段（M3 text field 形态，:has/:placeholder-shown 语义）；随行人数 −/＋ 步进器；人数合计 primary-container 行；告知（标题化）/同意/主按钮层级整理；品牌区随 BrandingGet。
- 全站原生 `<select>` 保持归零（M3Select）。

## Gate 1（设计→代码）
- 三检查器 26/19/37 全绿（34 页/87 操作/2266 绑定与四层追溯一致）；冻结面核对：既有 85 操作 wire 零变更，既有 33 页字段绑定零变更，仅追加。
- 判定 **PASS**（工具基线随 ADR-049 同步 3 处，已在上文披露；ADR-046 授权实现，ADR-049 记录本次业务决策）。

## Gate 2（代码→交付）
- 编译：go build/vet ✓；vue-tsc+vite ✓。
- 测试：后端 `go test ./...` 全过 + **完整集成套件（真实 PG 5433，88s，含新增 TestIntegrationBrandingLifecycle：匿名读默认/未授权拒绝/保存即生效/版本冲突 409/清除可选项）**；-race（service/contract）此前净；前端 **62 测试**（+1 A04 页内编辑回归）+ 构建 ✓。
- 规则扫描：ER-04 零违规；delta 无新增 `any`（Obj 既有约定）；确认框覆盖（保存有确认）；dark-mode 全 token。
- 契约对齐：三方一致（workspace = backend embed = generated.sourceSha256 = 5f9a9dc4…）；PageSpec 动作路径与 87 操作对齐（check_pages/contract 覆盖）。
- 判定 **PASS**。

## 边界（部署验收）
- 浏览器/真机视觉核对（P01 浮动标签、品牌区预览）；logo/favicon 为 URL 引用，上传托管属后续增量；-race 未在本轮重跑（上轮净，delta 无并发语义变化）。
- 线上部署后 BrandingGet 才可用；部署前前端回退默认不受影响。

## 补充（用户评审后 v0.4.1）：品牌图片上传
用户裁定 logo/favicon 应为上传图片而非 URL 输入。契约 v0.4.1（+2 操作 87→89，基线 sha256=0aa7854e…）：
- BrandingUpload（ADMIN，multipart PNG/JPEG/WebP/ICO ≤2MB，服务端魔数校验，SVG 不支持防同源脚本）→ 返回匿名地址；BrandingAsset（ANON，按 36 字符文件名下发图片二进制，路径白名单防目录穿越）。
- 后端 handleBrand 扩展 + 集成测试全链（上传→匿名取图→保存回填→409→清除）通过；完整集成套件（真实 PG）复跑全过。
- 前端 A04 改自绘上传控件（选择即传/预览/清除，DynamicFields 定义剔除两字段改 brandingDef）；+上传交互回归（62 测试全过）。
- Gate 1/Gate 2 维持 PASS；三检查器 26/19/37 全绿（89 操作/2271 绑定）。
