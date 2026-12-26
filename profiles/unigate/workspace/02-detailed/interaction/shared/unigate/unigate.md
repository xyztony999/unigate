# UniGate shared 页面规格

| 属性 | 值 |
|---|---|
| 版本 | v1.9 |
| 日期 | 2026-12-26 |
| 状态 | v1.0 ADR-044确认归档；v1.1 UX 动线重设计增量（登录守卫、公开门户、设置聚合、侧栏图标、动效）；v1.2 列表详情弹窗与状态中文显示层映射（应用壳）；v1.3 Material Design 3 视觉体系（Material 蓝主色替代品牌绿）；v1.4 选定即带出、v1.5 控件全量化与员工主页 /home；v1.7—v1.8 品牌呈现；v1.9 官网与帮助中心（ADR-050，S05 / S06） |
| App / 模块 | UniGate Web / unigate |
| 输入 | API v0.4 / OpenAPI0.3.0（sha256=11bbf80b…冻结）；ADR-042/043/044；navigation-ia.md v1.0、PRD v1.1 §9 |
| 类型 | 业务流程+来源集成+只读报表；页面使用本栈组件语义，不套用SCM引擎 |

全局规则、完整状态机及枚举索引见../../README.md；字段类型由page-contracts.json与OpenAPI精确绑定。表中系统字段不作为普通输入显示，所有按钮仍由服务端鉴权/校验。

## S01 登录

路由`/login`；角色：ADMIN, ORGANIZER, CHECKER, READER；布局：mobile_form；FL：共享会话/终端流程。

进入：同源HTTPS；按角色及事件授权进入，深链重新鉴权，不凭客户端路由授权限。

页面组织：登录后按角色进入活动/管理，首次改密优先；此页业务身份ANON，工作人员角色只表示登录后的去向。v1.1 登录守卫：本页读取 `redirect` 查询参数（工作区路由被守卫重定向时携带，URL 编码），登录成功后回该原页；redirect 仅接受站内路径（单个 `/` 开头，拒绝 `//`、反斜杠、携带协议及 `/login` 自身，只保留 path+query），非法或缺失回退角色默认落地（mustChangePassword→设置页；ADMIN→/admin/accounts；ORGANIZER→/manage/events；CHECKER/READER→/account/access）。`passwordChanged` 提示条保留。

### 查询、表单与系统绑定

| API字段 | 展示名称 | 类型 | 控件 | 必填 | 可见/来源规则 | 精确边界 |
|---|---|---|---|---|---|---|
| Login.operationId | operationId | string | system_binding | 是 | system；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {"format": "uuid"} |
| Login.username | 登录名 | string | text_input | 是 | input；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {"minLength": 1, "maxLength": 80} |
| Login.password | 密码 | string | password | 是 | input；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {"minLength": 1, "maxLength": 256} |

### 列表列与详情输出

详情分资料/状态与名额/关联结果等语义区块；子结果只从下表操作读取，不臆造审批历史或工作流接口。原始ID/版本/秘密只作隐藏绑定，票仅在获权领票页渲染QR，不直接显示令牌文本。

| API data字段 | 名称 | 类型 | 展示组件 | 可见范围 |
|---|---|---|---|---|
| SessionBootstrap.csrfToken | csrfToken | string | opaque_reference | memory_only；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| SessionBootstrap.expiresAt | 有效期限 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| SessionBootstrap.clientContextId | clientContextId | string | opaque_reference | memory_only；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| Login.accountId | accountId | string | opaque_reference | memory_only；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| Login.username | 登录名 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| Login.displayName | 显示名称 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| Login.roles | 账号角色 | array<RoleValue> | status_badge | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| Login.csrfToken | csrfToken | string | opaque_reference | memory_only；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| Login.expiresAt | 有效期限 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| Login.mustChangePassword | mustChangePassword | boolean | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| SessionMe.accountId | accountId | string | opaque_reference | memory_only；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| SessionMe.username | 登录名 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| SessionMe.displayName | 显示名称 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| SessionMe.roles | 账号角色 | array<RoleValue> | status_badge | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| SessionMe.csrfToken | csrfToken | string | opaque_reference | memory_only；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| SessionMe.expiresAt | 有效期限 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| SessionMe.mustChangePassword | mustChangePassword | boolean | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |

### 动作、权限与返回路径

| 操作 | 完整请求 | 身份/角色上限 | 前置与确认 | 成功与失败 |
|---|---|---|---|---|
| SessionBootstrap | GET /api/v1/identity/session/bootstrap | ANON / ANONYMOUS | 当前角色/活动/字段获权，加载完成；隐藏按钮不代替后端权限；同源GET，设置匿名客户端HttpOnly cookie及CSRF，未建立业务权限。 复用仍有效匿名cookie；返回clientContextId，标记变化时旧待确认报名不得自动重发。 安全读取；仅当前权限范围 | 读取/提交真实服务器结果后更新；401/403停止权限动作；409按code区分：OPERATION_IN_PROGRESS沿原ID查询/等待，不新建；明确版本/容量拒绝才刷新并确认新动作；410恢复入口；网络未知沿原ID核对 |
| Login | POST /api/v1/identity/session/login | ANON / ANONYMOUS | 当前角色/活动/字段获权，加载完成；隐藏按钮不代替后端权限；合法Origin+CSRF；验证后轮换会话，5次失败退避；初始密码只可先改密，不记录密码。 明确确认后提交；请求期间禁重复；同ID恢复 | 读取/提交真实服务器结果后更新；401/403停止权限动作；409按code区分：OPERATION_IN_PROGRESS沿原ID查询/等待，不新建；明确版本/容量拒绝才刷新并确认新动作；410恢复入口；网络未知沿原ID核对 |
| SessionMe | GET /api/v1/identity/session/me | STAFF / ADMIN,ORGANIZER,CHECKER,READER | 当前角色/活动/字段获权，加载完成；隐藏按钮不代替后端权限；只返回账号自身元数据，角色不是全活动数据授权。 安全读取；仅当前权限范围 | 读取/提交真实服务器结果后更新；401/403停止权限动作；409按code区分：OPERATION_IN_PROGRESS沿原ID查询/等待，不新建；明确版本/容量拒绝才刷新并确认新动作；410恢复入口；网络未知沿原ID核对 |

本地展示动作（不调用新增业务接口）：返回/脏表单提示；有权详情导航。

### 页面状态与异常

初始检查会话/终端/权限；加载时保留布局并禁提交；空态展示无数据/无授权/无待办及有权下一步，不给越权新增入口。字段422就地说明，409按code区分：OPERATION_IN_PROGRESS沿原ID等待/查询，明确版本/余额拒绝才刷新并确认新动作；提交时禁双击，成功以后端结果为准。超时/断网/5xx无确定结果则unknown，保留原上下文/ID，绝不自动另起业务写入；401/403撤下相关动作、410进入恢复/联系负责人。无HTTP服务或设备测试结果。

返回：返回所属活动/角色入口；脏表单提示；未知核销先核对，不以离开页面清空事实。

触控/无障碍：触控目标至少48 CSS px、文字+图标表达状态、键盘可操作、错误关联字段、数字输入整数；相机拒绝有工作人员辅助或扫码枪路径。

## S02 修改本人密码

路由`/account/password`（规范契约路由，永久重定向呈现路由 `/settings`，见「设置」节）；角色：ADMIN, ORGANIZER, CHECKER, READER；布局：page_form（v1.1 由 dialog 改为页内表单，嵌入设置页）；FL：共享会话/终端流程。

进入：同源HTTPS；按角色及事件授权进入，深链重新鉴权，不凭客户端路由授权限。

页面组织：v1.1 起不再以弹窗承载，改密表单为设置页内的独立表单区块：原密码/新密码双输入，成功失效旧会话后重新登录，不显示密码。mustChangePassword 时路由守卫强制进入 `/settings`，改密完成前其他工作区路由不可达。

### 查询、表单与系统绑定

| API字段 | 展示名称 | 类型 | 控件 | 必填 | 可见/来源规则 | 精确边界 |
|---|---|---|---|---|---|---|
| PasswordChange.operationId | operationId | string | system_binding | 是 | system；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {"format": "uuid"} |
| PasswordChange.oldPassword | 原密码 | string | password | 是 | input；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {"minLength": 1, "maxLength": 256} |
| PasswordChange.newPassword | 新密码 | string | password | 是 | input；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {"minLength": 12, "maxLength": 256} |
| Logout.operationId | operationId | string | system_binding | 是 | system；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {"format": "uuid"} |

### 列表列与详情输出

详情分资料/状态与名额/关联结果等语义区块；子结果只从下表操作读取，不臆造审批历史或工作流接口。原始ID/版本/秘密只作隐藏绑定，票仅在获权领票页渲染QR，不直接显示令牌文本。

| API data字段 | 名称 | 类型 | 展示组件 | 可见范围 |
|---|---|---|---|---|
| SessionMe.accountId | accountId | string | opaque_reference | memory_only；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| SessionMe.username | 登录名 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| SessionMe.displayName | 显示名称 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| SessionMe.roles | 账号角色 | array<RoleValue> | status_badge | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| SessionMe.csrfToken | csrfToken | string | opaque_reference | memory_only；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| SessionMe.expiresAt | 有效期限 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| SessionMe.mustChangePassword | mustChangePassword | boolean | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |

### 动作、权限与返回路径

| 操作 | 完整请求 | 身份/角色上限 | 前置与确认 | 成功与失败 |
|---|---|---|---|---|
| PasswordChange | POST /api/v1/identity/account/password-change | STAFF / ADMIN,ORGANIZER,CHECKER,READER | 当前角色/活动/字段获权，加载完成；隐藏按钮不代替后端权限；新密码至少12字符，验证旧密码后轮换会话并使旧会话失效。 明确确认后提交；请求期间禁重复；同ID恢复 | 读取/提交真实服务器结果后更新；401/403停止权限动作；409按code区分：OPERATION_IN_PROGRESS沿原ID查询/等待，不新建；明确版本/容量拒绝才刷新并确认新动作；410恢复入口；网络未知沿原ID核对 |
| Logout | POST /api/v1/identity/session/logout | STAFF / ADMIN,ORGANIZER,CHECKER,READER | 当前角色/活动/字段获权，加载完成；隐藏按钮不代替后端权限；幂等注销，清理工作人员cookie；不自动撤销独立终端会话，公开kiosk不保存管理员登录。 明确确认后提交；请求期间禁重复；同ID恢复 | 读取/提交真实服务器结果后更新；401/403停止权限动作；409按code区分：OPERATION_IN_PROGRESS沿原ID查询/等待，不新建；明确版本/容量拒绝才刷新并确认新动作；410恢复入口；网络未知沿原ID核对 |
| SessionMe | GET /api/v1/identity/session/me | STAFF / ADMIN,ORGANIZER,CHECKER,READER | 当前角色/活动/字段获权，加载完成；隐藏按钮不代替后端权限；只返回账号自身元数据，角色不是全活动数据授权。 安全读取；仅当前权限范围 | 读取/提交真实服务器结果后更新；401/403停止权限动作；409按code区分：OPERATION_IN_PROGRESS沿原ID查询/等待，不新建；明确版本/容量拒绝才刷新并确认新动作；410恢复入口；网络未知沿原ID核对 |

本地展示动作（不调用新增业务接口）：返回/脏表单提示；有权详情导航。

### 页面状态与异常

初始检查会话/终端/权限；加载时保留布局并禁提交；空态展示无数据/无授权/无待办及有权下一步，不给越权新增入口。字段422就地说明，409按code区分：OPERATION_IN_PROGRESS沿原ID等待/查询，明确版本/余额拒绝才刷新并确认新动作；提交时禁双击，成功以后端结果为准。超时/断网/5xx无确定结果则unknown，保留原上下文/ID，绝不自动另起业务写入；401/403撤下相关动作、410进入恢复/联系负责人。无HTTP服务或设备测试结果。

返回：返回所属活动/角色入口；脏表单提示；未知核销先核对，不以离开页面清空事实。

触控/无障碍：触控目标至少48 CSS px、文字+图标表达状态、键盘可操作、错误关联字段、数字输入整数；相机拒绝有工作人员辅助或扫码枪路径。

## S03 我的有效授权

路由`/account/access`；角色：ORGANIZER, CHECKER, READER；布局：responsive_list；FL：FL-R-002。

进入：同源HTTPS；按角色及事件授权进入，深链重新鉴权，不凭客户端路由授权限。

页面组织：只显示本人活动、字段、动作和期限；校方无导出按钮。 活动标题从EventOptions按eventId关联显示，不把原始ID作为活动名称。

### 查询、表单与系统绑定

| API字段 | 展示名称 | 类型 | 控件 | 必填 | 可见/来源规则 | 精确边界 |
|---|---|---|---|---|---|---|
| MyGrantList.eventId | eventId | string | system_binding | 可省略 | system；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {"format": "uuid"} |
| MyGrantList.page | 页号 | integer | system_binding | 可省略 | system；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {"format": "int32", "minimum": 1, "maximum": 2147483647, "default": 1} |
| MyGrantList.pageSize | 每页条数 | integer | system_binding | 可省略 | system；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {"format": "int32", "minimum": 1, "maximum": 100, "default": 20} |
| EventOptions.cursor | cursor | string | system_binding | 可省略 | system；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {"minLength": 1, "maxLength": 1000} |
| Logout.operationId | operationId | string | system_binding | 是 | system；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {"format": "uuid"} |

### 列表列与详情输出

| 顺序 | API data.items字段 | 名称 | 显示 | 固定 |
|---|---|---|---|---|
| 1 | eventId | 活动 | 服务端允许且字段存在 | left |
| 2 | role | 活动角色 | 服务端允许且字段存在 | 否 |
| 3 | allowedFields | 可查看字段 | 服务端允许且字段存在 | 否 |
| 4 | allowedActions | 获准动作 | 服务端允许且字段存在 | 否 |
| 5 | expiresAt | 有效期限 | 服务端允许且字段存在 | 否 |

详情分资料/状态与名额/关联结果等语义区块；子结果只从下表操作读取，不臆造审批历史或工作流接口。原始ID/版本/秘密只作隐藏绑定，票仅在获权领票页渲染QR，不直接显示令牌文本。

| API data字段 | 名称 | 类型 | 展示组件 | 可见范围 |
|---|---|---|---|---|
| MyGrantList.items[].grantId | grantId | string | opaque_reference | memory_only；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| MyGrantList.items[].accountId | accountId | string | opaque_reference | memory_only；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| MyGrantList.items[].eventId | eventId | string | opaque_reference | memory_only；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| MyGrantList.items[].role | 活动角色 | RoleValue | status_badge | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| MyGrantList.items[].allowedFields | 可查看字段 | array<PartyFieldValue> | status_badge | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| MyGrantList.items[].allowedActions | 获准动作 | array<string> | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| MyGrantList.items[].recipient | 接收方 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| MyGrantList.items[].purpose | 用途 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| MyGrantList.items[].retentionNote | 副本处置约定 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| MyGrantList.items[].expiresAt | 有效期限 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| MyGrantList.items[].version | version | integer | opaque_reference | memory_only；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| MyGrantList.items[].accountDisplayName | 工作人员名称 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| MyGrantList.items[].username | 登录名 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| MyGrantList.total | total | integer | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| MyGrantList.page | 页号 | integer | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| MyGrantList.pageSize | 每页条数 | integer | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| EventOptions.items[].eventId | eventId | string | opaque_reference | memory_only；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| EventOptions.items[].title | 活动名称 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| EventOptions.items[].venue | 活动地点 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| EventOptions.items[].startsAt | 开始时间 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| EventOptions.items[].endsAt | 结束时间 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| EventOptions.items[].timeZone | 活动时区 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| EventOptions.items[].registrationStartsAt | 报名开始 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| EventOptions.items[].registrationEndsAt | 报名截止 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| EventOptions.items[].capacity | 人数容量 | integer | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| EventOptions.items[].allocatedCount | 已分配名额 | integer | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| EventOptions.items[].status | 状态 | EventStatusValue | status_badge | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| EventOptions.items[].version | version | integer | opaque_reference | memory_only；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| EventOptions.nextCursor | nextCursor | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| SessionMe.accountId | accountId | string | opaque_reference | memory_only；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| SessionMe.username | 登录名 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| SessionMe.displayName | 显示名称 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| SessionMe.roles | 账号角色 | array<RoleValue> | status_badge | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| SessionMe.csrfToken | csrfToken | string | opaque_reference | memory_only；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| SessionMe.expiresAt | 有效期限 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| SessionMe.mustChangePassword | mustChangePassword | boolean | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |

### 动作、权限与返回路径

| 操作 | 完整请求 | 身份/角色上限 | 前置与确认 | 成功与失败 |
|---|---|---|---|---|
| MyGrantList | POST /api/v1/identity/grant/mine | STAFF / ORGANIZER,CHECKER,READER | 当前角色/活动/字段获权，加载完成；隐藏按钮不代替后端权限；accountId固定从会话取，禁止请求他人账号；eventId仅收窄本人范围。只返回有效活动/字段/动作/期限，展示授权不扩权；按expiresAt,grantId稳定升序。 安全读取；仅当前权限范围 | 读取/提交真实服务器结果后更新；401/403停止权限动作；409按code区分：OPERATION_IN_PROGRESS沿原ID查询/等待，不新建；明确版本/容量拒绝才刷新并确认新动作；410恢复入口；网络未知沿原ID核对 |
| EventOptions | GET /api/v1/event/event/options | STAFF / ORGANIZER,CHECKER,READER | 当前角色/活动/字段获权，加载完成；隐藏按钮不代替后端权限；只列授权活动，startsAt,eventId稳定排序，每次最多100条。 安全读取；仅当前权限范围 | 读取/提交真实服务器结果后更新；401/403停止权限动作；409按code区分：OPERATION_IN_PROGRESS沿原ID查询/等待，不新建；明确版本/容量拒绝才刷新并确认新动作；410恢复入口；网络未知沿原ID核对 |
| SessionMe | GET /api/v1/identity/session/me | STAFF / ADMIN,ORGANIZER,CHECKER,READER | 当前角色/活动/字段获权，加载完成；隐藏按钮不代替后端权限；只返回账号自身元数据，角色不是全活动数据授权。 安全读取；仅当前权限范围 | 读取/提交真实服务器结果后更新；401/403停止权限动作；409按code区分：OPERATION_IN_PROGRESS沿原ID查询/等待，不新建；明确版本/容量拒绝才刷新并确认新动作；410恢复入口；网络未知沿原ID核对 |
| Logout | POST /api/v1/identity/session/logout | STAFF / ADMIN,ORGANIZER,CHECKER,READER | 当前角色/活动/字段获权，加载完成；隐藏按钮不代替后端权限；幂等注销，清理工作人员cookie；不自动撤销独立终端会话，公开kiosk不保存管理员登录。 明确确认后提交；请求期间禁重复；同ID恢复 | 读取/提交真实服务器结果后更新；401/403停止权限动作；409按code区分：OPERATION_IN_PROGRESS沿原ID查询/等待，不新建；明确版本/容量拒绝才刷新并确认新动作；410恢复入口；网络未知沿原ID核对 |

本地展示动作（不调用新增业务接口）：返回/脏表单提示；有权详情导航。

### 页面状态与异常

初始检查会话/终端/权限；加载时保留布局并禁提交；空态展示无数据/无授权/无待办及有权下一步，不给越权新增入口。字段422就地说明，409按code区分：OPERATION_IN_PROGRESS沿原ID等待/查询，明确版本/余额拒绝才刷新并确认新动作；提交时禁双击，成功以后端结果为准。超时/断网/5xx无确定结果则unknown，保留原上下文/ID，绝不自动另起业务写入；401/403撤下相关动作、410进入恢复/联系负责人。无HTTP服务或设备测试结果。

返回：返回所属活动/角色入口；脏表单提示；未知核销先核对，不以离开页面清空事实。

触控/无障碍：触控目标至少48 CSS px、文字+图标表达状态、键盘可操作、错误关联字段、数字输入整数；相机拒绝有工作人员辅助或扫码枪路径。

## S04 领取检票终端

路由`/terminal/activate`；角色：ANONYMOUS；布局：mobile_form；FL：共享会话/终端流程。

进入：同源HTTPS；按角色及事件授权进入，深链重新鉴权，不凭客户端路由授权限。

页面组织：负责人私人端生成领取码，在目标端一次领取；只形成设备会话，不把负责人账号留在公共端。

### 查询、表单与系统绑定

| API字段 | 展示名称 | 类型 | 控件 | 必填 | 可见/来源规则 | 精确边界 |
|---|---|---|---|---|---|---|
| DeviceClaim.operationId | operationId | string | system_binding | 是 | system；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {"format": "uuid"} |
| DeviceClaim.deviceId | deviceId | string | system_binding | 是 | system；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {"format": "uuid"} |
| DeviceClaim.pairingCode | pairingCode | string | system_binding | 是 | system；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {"minLength": 16, "maxLength": 4096} |

### 列表列与详情输出

详情分资料/状态与名额/关联结果等语义区块；子结果只从下表操作读取，不臆造审批历史或工作流接口。原始ID/版本/秘密只作隐藏绑定，票仅在获权领票页渲染QR，不直接显示令牌文本。

| API data字段 | 名称 | 类型 | 展示组件 | 可见范围 |
|---|---|---|---|---|
| SessionBootstrap.csrfToken | csrfToken | string | opaque_reference | memory_only；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| SessionBootstrap.expiresAt | 有效期限 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| SessionBootstrap.clientContextId | clientContextId | string | opaque_reference | memory_only；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| DeviceClaim.device.deviceId | deviceId | string | opaque_reference | memory_only；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| DeviceClaim.device.eventId | eventId | string | opaque_reference | memory_only；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| DeviceClaim.device.name | 姓名 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| DeviceClaim.device.mode | 终端模式 | DeviceModeValue | status_badge | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| DeviceClaim.device.status | 状态 | DeviceStatusValue | status_badge | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| DeviceClaim.device.expiresAt | 有效期限 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| DeviceClaim.device.lastSeenAt | 最近在线 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| DeviceClaim.device.version | version | integer | opaque_reference | memory_only；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| DeviceClaim.csrfToken | csrfToken | string | opaque_reference | memory_only；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| DeviceClaim.expiresAt | 有效期限 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| DeviceClaim.eventStatus | 活动检票状态 | EventStatusValue | status_badge | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| DeviceDetail.device.deviceId | deviceId | string | opaque_reference | memory_only；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| DeviceDetail.device.eventId | eventId | string | opaque_reference | memory_only；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| DeviceDetail.device.name | 姓名 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| DeviceDetail.device.mode | 终端模式 | DeviceModeValue | status_badge | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| DeviceDetail.device.status | 状态 | DeviceStatusValue | status_badge | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| DeviceDetail.device.expiresAt | 有效期限 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| DeviceDetail.device.lastSeenAt | 最近在线 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| DeviceDetail.device.version | version | integer | opaque_reference | memory_only；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| DeviceDetail.csrfToken | csrfToken | string | opaque_reference | memory_only；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| DeviceDetail.expiresAt | 有效期限 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| DeviceDetail.eventStatus | 活动检票状态 | EventStatusValue | status_badge | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |

### 动作、权限与返回路径

| 操作 | 完整请求 | 身份/角色上限 | 前置与确认 | 成功与失败 |
|---|---|---|---|---|
| SessionBootstrap | GET /api/v1/identity/session/bootstrap | ANON / ANONYMOUS | 当前角色/活动/字段获权，加载完成；隐藏按钮不代替后端权限；同源GET，设置匿名客户端HttpOnly cookie及CSRF，未建立业务权限。 复用仍有效匿名cookie；返回clientContextId，标记变化时旧待确认报名不得自动重发。 安全读取；仅当前权限范围 | 读取/提交真实服务器结果后更新；401/403停止权限动作；409按code区分：OPERATION_IN_PROGRESS沿原ID查询/等待，不新建；明确版本/容量拒绝才刷新并确认新动作；410恢复入口；网络未知沿原ID核对 |
| DeviceClaim | POST /api/v1/gate/device/claim | ANON / ANONYMOUS | 当前角色/活动/字段获权，加载完成；隐藏按钮不代替后端权限；合法Origin/CSRF，领取码一次有效最多5次错误；只发设备cookie，不授管理/工作人员账号权限。 明确确认后提交；请求期间禁重复；同ID恢复 | 读取/提交真实服务器结果后更新；401/403停止权限动作；409按code区分：OPERATION_IN_PROGRESS沿原ID查询/等待，不新建；明确版本/容量拒绝才刷新并确认新动作；410恢复入口；网络未知沿原ID核对 |
| DeviceDetail | GET /api/v1/gate/device/detail | DEVICE / ORGANIZER,CHECKER,PARTICIPANT | 当前角色/活动/字段获权，加载完成；隐藏按钮不代替后端权限；仅受限设备cookie身份，绑定活动/模式；STAFF实际核销还需工作人员账号。 安全读取；仅当前权限范围 | 读取/提交真实服务器结果后更新；401/403停止权限动作；409按code区分：OPERATION_IN_PROGRESS沿原ID查询/等待，不新建；明确版本/容量拒绝才刷新并确认新动作；410恢复入口；网络未知沿原ID核对 |

本地展示动作（不调用新增业务接口）：返回/脏表单提示；有权详情导航。

### 页面状态与异常

初始检查会话/终端/权限；加载时保留布局并禁提交；空态展示无数据/无授权/无待办及有权下一步，不给越权新增入口。字段422就地说明，409按code区分：OPERATION_IN_PROGRESS沿原ID等待/查询，明确版本/余额拒绝才刷新并确认新动作；提交时禁双击，成功以后端结果为准。超时/断网/5xx无确定结果则unknown，保留原上下文/ID，绝不自动另起业务写入；401/403撤下相关动作、410进入恢复/联系负责人。无HTTP服务或设备测试结果。

返回：返回所属活动/角色入口；脏表单提示；未知核销先核对，不以离开页面清空事实。

触控/无障碍：触控目标至少48 CSS px、文字+图标表达状态、键盘可操作、错误关联字段、数字输入整数；相机拒绝有工作人员辅助或扫码枪路径。

## 公开门户（/，呈现路由）

> v1.9 起本节内容并入 S05 官网首页：关闭「显示项目介绍」时的首页就是这里的两张入口卡。本节保留为 v1.1—v1.8 的历史依据。

路由`/`；角色：ANONYMOUS（已登录工作人员不停留，守卫重定向角色默认落地）；布局：public_portal；FL：无新功能（既有公开入口的聚合落地页）。

进入：无登录守卫；404 兜底到 `/`，按登录态分流（未登录落门户、已登录落默认工作台）。

页面组织：复用公开壳（`.public-shell`）与 ThemeToggle。品牌标识 + 两张入口卡：

1. 工作人员登录（图标 log-in）→ `/login`。文案：「管理活动、名单与现场检票。」按钮「登录」。
2. 活动报名（图标 ticket，说明卡，无点击目标）。文案：「报名和入场码通过主办方发给你的链接或二维码直接打开；找不到链接时联系活动负责人。」另加一行：「链接形如 `/e/活动编号/register`，通常在报名通知或二维码里。」

门户不提供活动目录、搜索或活动编号输入：活动页由 UUID 链接直达，公开侧不暴露活动存在性。页脚：「UniGate 活动报名与入场服务」。

### 查询、表单与系统绑定

无 API 绑定：本页为静态呈现页，不调用任何业务操作，不新增接口。

### 动作、权限与返回路径

无业务动作。「工作人员登录」为站内导航；深浅色切换为本地状态。已登录访问被守卫重定向（见「应用壳」节），不产生数据读取。

### 页面状态与异常

静态内容无加载态；跟随系统深浅色，手动选择优先。触控/无障碍同全局规则。

## S05 官网首页

路由`/`；角色：ANONYMOUS（已登录工作人员看到同一页面，页头「登录」位置换成「进入工作台」）；布局：public_site；FL：FL-A-005 官网与帮助中心。

进入：无登录守卫；404 兜底到 `/`；任意页面点品牌区或页脚回首页。

页面组织（v1.9，ADR-050）：两种模式由 BrandingGet 的 `siteEnabled` 决定，保存后下一次读取即生效。

- 页头（两种模式都有）：品牌区（logo 或站点名称）+ 宣传语（有则显示）+ 导航。开启时导航项：项目介绍、开放报名的活动、帮助、工作人员登录（锚点跳到对应版块，帮助进 `/help`）；关闭时：开放报名的活动、帮助、工作人员登录。窄屏导航折叠成一个菜单按钮。已登录时「工作人员登录」显示为「进入工作台」（/home）。
- 开启时版块依次：
  1. 开场区：一句话说明 UniGate 是什么、给谁用；主操作「查看开放报名的活动」「查看帮助」，次操作「源码仓库」（新窗口）。
  2. 项目介绍：几段短文加能力清单，只写已交付的能力（报名与审核、名单导入、检票与自助检票、统计与导出、站点与品牌设置）。
  3. 自己部署：三步（准备域名与服务器、启动服务、登录并改密）加两个链接（帮助中心「部署与运维」分组、源码仓库）。
  4. 开放报名的活动（见下）。
  5. 帮助入口：四张卡（活动负责人 / 系统管理员 / 检票员 / 报名者），各进帮助中心对应分组的第一篇。
- 关闭时版块依次：品牌名称与宣传语 → 开放报名的活动（有活动时）→ 两张入口卡，文案同原公开门户（工作人员登录→/login；活动报名说明卡）。
- 开放报名的活动：读取 PublicEventList 第一页（100 条）；total 超过已显示条数时列表底部给「加载更多」。没有活动时整段不显示。卡片显示名称、时间（按活动时区显示日期与起止时间）、地点（有则显示）、报名状态标签；整卡是链接，进入 `/e/<eventId>/register`。
- 报名状态标签（是否开放以服务端 `registrationAvailable` 为准）：开放中→「报名中」；未到 `registrationStartsAt`→「M月D日开始报名」；活动已开始未结束→「进行中」；其余（已过 `registrationEndsAt`）→「报名已截止」。标签用文字表达，不单靠颜色。
- 页脚：站点名称 +「活动报名与入场服务」、帮助中心、源码仓库、开源许可。

### 查询、表单与系统绑定

| API字段 | 展示名称 | 类型 | 控件 | 必填 | 可见/来源规则 | 精确边界 |
|---|---|---|---|---|---|---|
| PublicEventList.page | 页号 | integer | system_binding | 否 | system；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {"format": "int32", "minimum": 1, "maximum": 2147483647, "default": 1} |
| PublicEventList.pageSize | 每页条数 | integer | system_binding | 否 | system；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {"format": "int32", "minimum": 1, "maximum": 100, "default": 20} |

### 列表列与详情输出

| API data字段 | 名称 | 类型 | 展示组件 | 可见范围 |
|---|---|---|---|---|
| BrandingGet.name | 站点名称 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| BrandingGet.logoUrl | logo 地址 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| BrandingGet.tagline | 门户宣传语 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| BrandingGet.siteEnabled | 官网项目介绍 | boolean | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| BrandingGet.publicUrl | 站点对外地址 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| PublicEventList.items[].eventId | eventId | string | opaque_reference | memory_only；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| PublicEventList.items[].title | 活动名称 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| PublicEventList.items[].venue | 活动地点 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| PublicEventList.items[].startsAt | 开始时间 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| PublicEventList.items[].endsAt | 结束时间 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| PublicEventList.items[].timeZone | 时区 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| PublicEventList.items[].registrationAvailable | 开放报名 | boolean | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| PublicEventList.items[].registrationStartsAt | 报名开始时间 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| PublicEventList.items[].registrationEndsAt | 报名截止时间 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |

活动卡片的字段：

| 顺序 | API data.items字段 | 名称 | 显示 | 固定 |
|---|---|---|---|---|
| 1 | title | 活动名称 | 服务端允许且字段存在 | 否 |
| 2 | startsAt | 开始时间 | 服务端允许且字段存在 | 否 |
| 3 | venue | 活动地点 | 服务端允许且字段存在 | 否 |

### 动作、权限与返回路径

两个安全读取（BrandingGet、PublicEventList），无业务动作、不写任何数据。导航与卡片都是站内链接；「源码仓库」是外部链接，新窗口打开并标明。活动卡片的可报名与否由 P01 自己按 PublicEvent 判断，首页不替它下结论。

### 页面状态与异常

- initial/loading：静态版块与默认品牌先渲染，接口返回后补齐品牌与活动，不出现整页加载态。BrandingGet 读取失败时回退默认品牌「UniGate」，按开启模式渲染。
- empty：PublicEventList 返回空列表时不显示活动版块，不出空状态文案。
- rejected：PublicEventList 读取失败时活动版块位置显示一行「活动列表暂时无法加载」和「重试」按钮，其余版块不受影响。
- forbidden/expired/unknown/submitting/success：本页无写操作，不适用。
- 响应式：不窄于 1040px 时版块内容居中（最大宽 1120），600—1040px 两栏，窄于 600px 单列，页头导航折叠。
- 触控/无障碍：header / nav / main / footer 地标；开场区标题为 H1，版块标题为 H2；卡片是单个链接且以活动名称为链接文字；提供「跳至正文」；对比度满足 WCAG AA；键盘可达。
- 动效：仅页面淡入与锚点平滑滚动，reduced-motion 下取消。

## S06 帮助中心

路由`/help`、`/help/<slug>`（契约页路由 `/help/:pathMatch(.*)*`）；角色：ANONYMOUS；布局：help_center；FL：FL-A-005 官网与帮助中心。

进入：无登录守卫；侧栏「个人」组「帮助」、官网导航与页脚进入；文档内链接与外部引用可深链到单篇。

页面组织（v1.9）：三栏——左目录、中正文、右页内目录（正文的 H2、H3）。窄于 1040px 收起页内目录；窄于 760px 目录折叠为顶部按钮展开的面板。

- 文档来源：仓库 `docs/help/` 下的 Markdown，按分组建文件夹；每篇 frontmatter 含 `title`、`order`，可带 `summary`。目录按文件夹分组，组内先按 order 再按 slug 排序。构建时由 `frontend/scripts/build_help.mjs` 编译成静态 HTML（标题、段落、有序与无序列表、表格、代码块、引用提示块），写入 `src/generated/help.json`，`dev` / `build` / `test` 之前自动生成，不入库。
- `/help` 跳到目录第一篇；找不到 slug 时显示「没有这篇文档」和「返回帮助中心」按钮。
- 关键词过滤：顶部输入框，匹配标题、摘要与正文（去掉 HTML 标签），输入即过滤左侧目录，不打断当前阅读；没有结果显示「没有匹配的文档」。
- 正文底部给上一篇 / 下一篇（按目录顺序）；「复制页面地址」为本地动作，成功后就地提示「已复制」。
- 文档内指向功能页的链接是站内路由，未登录时按登录守卫跳 `/login?redirect=` 并回原页。
- 页头品牌区同 S05，读取 BrandingGet；不受「显示项目介绍」开关影响。

分组与文档清单（38 篇）：

| 分组 | slug | 标题 | 覆盖页面或内容 |
|---|---|---|---|
| 快速开始 | overview | UniGate 是什么 | 全部页面概览、四种使用角色、一场活动的完整流程 |
| 快速开始 | first-event | 办第一场活动 | O01 活动列表与基本信息、O02 报名规则、O08 检票控制与终端、O09 工作人员检票、P01 活动报名 |
| 快速开始 | roles | 角色与权限一览 | A01 账号与活动授权、O16 活动授权、S03 我的有效授权 |
| 角色指南 | organizer | 活动负责人指南 | O01—O17 全部活动管理页 |
| 角色指南 | admin | 系统管理员指南 | A01—A04 全部平台管理页 |
| 角色指南 | checker | 检票员指南 | S04 领取检票终端、C01—C03 检票员页面 |
| 角色指南 | participant | 报名者指南（含家长） | P01 活动报名、P02 我的报名与入场码、P03 找回本组入口、P04 自助检票 |
| 角色指南 | reader | 校方只读人员指南 | S03 我的有效授权、R01 获权活动统计、R02 获准字段明细 |
| 功能详解 | events | 活动列表与基本信息 | O01 |
| 功能详解 | registration-rules | 报名规则 | O02 |
| 功能详解 | parties | 报名组与凭证 | O03、O04 |
| 功能详解 | reviews | 审核报名与增员 | O05 |
| 功能详解 | imports | 名单导入（CSV / XLSX） | O07、O06 |
| 功能详解 | integrations | 飞书与腾讯文档接入 | A02 平台连接、O06 平台来源与字段映射、A03 连接与任务状态 |
| 功能详解 | registration-link | 报名链接、二维码与站点对外地址 | O01、P01、P03 |
| 功能详解 | gate | 检票控制与终端配对 | O08、S04 |
| 功能详解 | scan | 工作人员检票台 | O09、C01、C02、C03 |
| 功能详解 | kiosk | 自助检票 kiosk | P04 |
| 功能详解 | onsite | 现场补录与增员 | O10 |
| 功能详解 | corrections | 误检更正与原核销记录 | O11 |
| 功能详解 | statistics | 活动统计 | O12、R01 |
| 功能详解 | exports | 导出与交付登记 | O13 |
| 功能详解 | retention | 留存与清理 | O14 |
| 功能详解 | jobs | 任务与通知 | O15、A03 |
| 功能详解 | audit | 审计与待确认操作 | O17 |
| 功能详解 | accounts | 账号与活动授权 | A01、O16 |
| 功能详解 | site-branding | 站点与品牌设置 | A04、S05 官网首页 |
| 功能详解 | account-settings | 设置、改密与我的授权 | S02 修改本人密码、S03 我的有效授权 |
| 部署与运维 | self-host | 自己部署：最短路径 | 后端配置、前端静态托管、首次管理员 |
| 部署与运维 | environment | 配置项一览 | 环境变量与 unigate.env |
| 部署与运维 | nginx-https | Nginx 与 HTTPS | 反向代理、证书、上传上限 |
| 部署与运维 | backup-restore | 备份、恢复与主密钥 | 数据库备份、密钥目录、恢复边界 |
| 部署与运维 | upgrade | 升级与发版 | 发版流程、迁移自动应用、回滚 |
| 部署与运维 | reset-admin | 重置管理员密码 | reset-admin.sh |
| 常见问题 | faq-registration | 报名常见问题 | P01、P02、P03 |
| 常见问题 | faq-checkin | 检票常见问题 | O08、O09、P04 |
| 常见问题 | faq-errors | 常见提示与处理 | 409 / 422 / 未开放报名 / 结果待确认 |
| 常见问题 | privacy | 隐私与数据说明 | 收集什么、保留多久、谁能看到 |

### 查询、表单与系统绑定

无请求字段；分页、过滤与目录全部是前端本地行为。

### 列表列与详情输出

| API data字段 | 名称 | 类型 | 展示组件 | 可见范围 |
|---|---|---|---|---|
| BrandingGet.name | 站点名称 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| BrandingGet.logoUrl | logo 地址 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| BrandingGet.tagline | 门户宣传语 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |

### 动作、权限与返回路径

一个安全读取（BrandingGet），无业务动作。文档内到功能页的链接沿用各页守卫；不替用户发起任何写操作。

### 页面状态与异常

- initial/loading：文档随前端产物发布，打开即有；只有品牌区需要等 BrandingGet。
- empty：关键词过滤没有结果时目录显示「没有匹配的文档」；slug 不存在时正文区显示「没有这篇文档」。
- rejected：BrandingGet 读取失败时回退默认品牌，不影响阅读。
- forbidden/expired/unknown/submitting/success：不适用。
- 响应式与无障碍：目录与页内目录是导航地标；文档标题从 H1 起、层级连续；代码块与表格可横向滚动；文字放大到 200% 不丢内容；键盘可达。
- 动效：仅页面淡入与目录折叠，reduced-motion 下取消。


## 设置（/settings，呈现路由，绑定契约页 S02）

路由`/settings`（S02 规范路由 `/account/password` 永久重定向至此，两者渲染同一页面组件）；角色：ADMIN, ORGANIZER, CHECKER, READER；布局：settings_page；FL：共享会话/终端流程（AA 2.4.1.1 自助面）。

进入：登录守卫内；mustChangePassword 强制直达本页。

页面组织：聚合且仅聚合四块，从上到下——

1. **修改密码**（S02 页内表单）：原密码/新密码，提交成功后旧会话失效、跳转 `/login?passwordChanged=1`。
2. **外观**：深色模式切换（浅色/深色/跟随系统，手动选择优先），纯前端本地状态。
3. **账号信息**：当前会话显示名称、登录名、角色徽标（SessionMe），只读。
4. **退出登录**：Logout；会话内仍有未核对操作结果时退出被阻止并提示先核对。

侧栏「个人」组两项：设置、我的有效授权（S03）。原侧栏底部的主题切换与退出随聚合移入本页后移除。

### 查询、表单与系统绑定

与 S02 共用同一绑定表（PasswordChange.operationId/oldPassword/newPassword、Logout.operationId、SessionMe 全字段），见 S02 节，字段绑定不变。

### 动作、权限与返回路径

| 操作 | 完整请求 | 身份/角色上限 | 前置与确认 | 成功与失败 |
|---|---|---|---|---|
| PasswordChange | POST /api/v1/identity/account/password-change | 同 S02 | 同 S02；新密码至少12字符 | 同 S02；成功后登出重登 |
| Logout | POST /api/v1/identity/session/logout | 同 S02 | 同 S02；有未核对结果先核对 | 同 S02；成功回 /login |
| SessionMe | GET /api/v1/identity/session/me | 同 S02 | 安全读取 | 同 S02 |

### 页面状态与异常

同全局 409/未知结果规则（409 OPERATION_IN_PROGRESS 沿原 ID 等待/查询，明确拒绝才确认新动作）。触控/无障碍同全局规则。

## 应用壳：登录守卫、侧栏导航与动效（v1.1 增量）

本节为全部工作区页面共用的壳层规格；各页字段绑定不变。

**登录守卫**：未登录访问任何非公开路由（公开面=/login、/、/terminal/activate、/e/:eventId/register、/me/party、/e/:eventId/recover、/terminal/kiosk），守卫直接 `replace` 到 `/login?redirect=<原路径含查询串>`；删除「请先登录」等中间提示页。redirect 校验见 S01 节。mustChangePassword 守卫重定向 `/settings`。角色不可达页面沿用「此页面暂不可访问」卡（真实权限状态，非流程中转）。

**侧栏分组与图标**：五组 25 条目（v1.5 增「主页」/home，v1.7 增 A04 品牌设置；可见性规则不变：O04/O09/C02/C03/S01/S04/P* 不入侧栏）。分组标题保持纯文本（不加图标、不加分割线），12px/--muted/600，层次靠间距（组上方 16px、首组 4px）。条目行=内联 SVG 图标 16×16 + 文字，间距 12px；图标 24 单位网格绘制、stroke-width 1.6、圆端点/圆拐角、currentColor 无填充，随文字状态着色（默认 --text-2、hover --text、active 主题主色）；不用 emoji、不用彩色图标、不引入图标库。active 为 M3 导航抽屉态：全圆角 pill（radius 100px）+ secondary-container 底 + on-secondary-container 文字 600，无左侧指示条。图标语义（navigation-ia.md §4.1）：home 主页、A04 image、S02 cog、S03 shield-check、O01 calendar、O02 sliders、O03 users、O05 user-check、O06 link、O07 file-up、O08 monitor、O10 user-plus、O11 eraser、O12 chart-bar、O13 download、O14 archive、O15 send、O16 key、O17 list-checks、C01 scan、R01 chart-pie、R02 table、A01 id-card、A02 plug、A03 pulse；门户 log-in、ticket。移动端 ≤899px 横向滚动、图标+文字不换行、分组标题隐藏（不变）。图标仅用于侧栏与门户两处。

**Material Design 3 视觉体系（v1.3）**：全站视觉按 M3 规则重做，不引入组件库。①色彩：Material 蓝 #1976D2 为种子主色（dark #A3C9FF），token 语义化——primary/primary-container/secondary-container 与 on-* 配对；检票成功/驳回保留绿/红语义色（独立于品牌色）；深色模式走面色阶（surface-container 分层）替代阴影。②形状：按钮/页签/导航项/徽章全圆角 pill，卡片 16dp，弹窗与确认框 28dp（M3 dialog），输入框 10dp 外描边（outline 色，focus 主色环）。③海拔：--shadow-1~3 三级（light 用于卡片 shadow-1、弹窗 shadow-3；dark 卡片无阴影走面色）。④状态层：filled 按钮 hover 叠 12% 白、tonal/text/pill hover 叠 10~12% 主色（color-mix 实现），禁用 38%。⑤字体：Roboto/系统栈，标题 600、按钮/条目 500；页面淡入与模态过渡沿用 --motion-1/2 与 M3 emphasized 曲线，reduced-motion 不变。品牌绿全面移除，历史规格中的「品牌绿系/green-soft」表述由本节取代。

**动效规范**：token `--motion-1:120ms`（hover/焦点/折叠）、`--motion-2:200ms`（页面淡入、模态与确认框）、`--ease-out:cubic-bezier(.2,0,0,1)`，仅定义于 `:root`，深色模式不设独立值。页面淡入：工作区路由切换主内容单次 opacity+translateY(4px) 入场（--motion-2），无逐元素 stagger。模态/确认框：遮罩淡入 --motion-2，面板 opacity+scale(.98→1) --motion-2，关闭 --motion-1。交互反馈过渡 --motion-1。不做逐段上浮、卡片 hover 浮起、循环动画；`prefers-reduced-motion` 下动画与过渡一并失效（scroll-behavior:auto、transition/animation-duration:1ms、iteration-count:1），任何信息不依赖动画传达；业务状态以文字+颜色+图标冗余表达。

**列表详情弹窗（通用壳层，v1.2）**：列表页「详情」按钮打开居中弹窗，展示记录全字段（有附属明细如 PartyDetail 一并展示）与针对该记录的可用动作（动作请求字段与所选记录有交集且通过可用性守卫才显示）；点动作关闭详情弹窗并打开对应表单弹窗。原页面底部「当前选择」堆叠卡废除。选择仍驱动工具栏动作可用性，行为不变；O01/O03 等行点击直接跳转详情页的路径不变。



**员工主页 /home 与控件全量化（v1.5，v1.6 补充菜单式下拉）**：登录后默认落地统一为 /home（mustChangePassword 仍先设置页）；公开门户已登录直接进 /home。主页=问候+角色 chip、负责人/管理员「我的活动」速览（活动名+状态 pill+报名窗口 chip（进行中附截止时间/未开始/已截止，语义同引导卡）+名额；行点击进活动主页 /settings 引导卡；READY 负责人行附「去审核」）、按角色聚合的快捷入口卡（活动列表/名单审核/检票台/统计；账号与授权/平台连接/后台任务；检票台/统计报表/我的有效授权），事件作用域入口用首个可用活动补全路由。侧栏「个人」组首位增「主页」条目（home 图标）。控件全量化：所有下拉统一为自绘 M3Select 组件（外描边触发器 + surface 菜单：4dp 圆角、状态层、选中项勾选标记、键盘 Enter/Space/↑↓/Esc、点外关闭、贴底向上翻转）——原生 select 弹出层无法按 Material 规范定制，v1.6 起全站零原生 select；input/textarea hover 描边加深；路由守卫与公开面不变。**状态中文显示层映射（v1.2）**：wire 枚举 label 属冻结契约（如 READY=已发布准备），前端按 code 显示人话短语（草稿/已发布/检票中/检票暂停/已结束/已归档、已撤销/已过期），仅覆盖跨池无歧义码；不改契约、不改后端。

## 更新记录

| 版本 | 日期 | 类型 | 说明 |
|---|---|---|---|
| v0.1 | 2026-10-21 | 初始草案 | 从采用的API生成字段/动作/权限/状态绑定；待七项集中交互确认，不代表Gate1通过 |
| v1.0 | 2026-10-21 | 确认归档 | ADR-044选择1采用七项及默认流程；独立Gate1结果见报告，不授权业务代码 |
| v1.0注记 | 2026-10-21 | Gate1一致性 | 409按业务code细分：处理中保留原ID；明确冲突才允许确认新动作，对齐API4.4。 |
| v1.1 | 2026-12-09 | UX 动线重设计增量 | S01 增 redirect 回原页规则；S02 由 dialog 改页内表单并绑定呈现路由 /settings；新增公开门户（/，静态无操作）与设置聚合页规格；新增应用壳节（登录守卫、侧栏五组 23 条目内联 SVG 图标与层次、动效 token 与 reduced-motion）。S03/S04 与全部字段绑定不变；契约页/操作零新增。 |
| v1.2 | 2026-12-10 | UX 使用评审增量 | 应用壳新增两节：列表详情弹窗（详情=居中弹窗含适用动作，废除底部选中卡）与状态中文显示层映射（wire label 冻结不动）。字段绑定与契约零变更。 |
| v1.3 | 2026-12-21 | 视觉重设计 | 全站视觉按 Material Design 3 重做（用户方向：去绿色、Material 规则）：M3 蓝 #1976D2 种子主色与 primary/secondary-container 语义 token、pill 按钮/导航/页签、卡片 16dp 与弹窗 28dp、三级海拔阴影（dark 走面色）、color-mix 状态层；检票成功/驳回语义色保留；侧栏节同步改 pill 形态表述。结构/路由/字段绑定/契约零变更，纯呈现层。 |
| v1.4 | 2026-12-21 | /fix 交互增量 | update 型弹窗（EventUpdate/AccountUpdate/GrantSave/ConnectionSave）「选定即带出」：记录 id 字段变化时自动带出该记录当前字段与 version（EventUpdate 实拉 EventDetail，其余从已加载列表行），修「下拉选记录后提交缺 version 报『请先选择对应记录并刷新后操作。』」；变更保存成功后新 version 回写选中行。字段绑定与契约零变更。 |
| v1.5 | 2026-12-21 | Material 全量化+员工主页 | 全部 select 控件 M3 化（自定义 chevron/主题适配）；新增员工主页 /home（登录默认落地，角色聚合入口+活动速览含报名窗口 chip）；侧栏 24 条目（+主页）；AC-17/18 默认落地语义同步。字段绑定与契约零变更。 |
| v1.6 | 2026-12-21 | Material 菜单式下拉 | 新增 M3Select 组件替代全部 6 处原生 select（侧栏当前活动/表单枚举与选项与时区/A01 选活动/P03 验证方式）：M3 菜单规范（surface 容器、4dp 圆角、状态层、选中项 secondaryContainer+勾选、键盘可达、向上翻转）。字段绑定与契约零变更。 |
| v1.7 | 2026-12-21 | 品牌可定制呈现 | 品牌消费（ADR-049 契约 v0.4.0）：侧栏/公开门户/报名页品牌区读 BrandingGet（logo 或站名回退），浏览器标题/favicon 跟随，门户呈现宣传语；新增 A04 品牌设置页（页内表单+品牌区预览，/admin/branding）；侧栏 25 条目。P01 报名表单美化（浮动标签外描边字段、随行步进器、时间/地点 chip、告知与同意行整理）。字段绑定按 v0.4.0 新增。 |
| v1.8 | 2026-12-21 | 品牌图片上传 | A04 品牌设置页 logo/favicon 改图片上传（选择文件即传、返回匿名地址回填并预览、可清除）；契约 v0.4.1（+BrandingUpload/BrandingAsset，89 操作）。其余呈现逻辑不变。 |
| v1.9 | 2026-12-26 | 官网与帮助中心（ADR-050，契约 v0.5.0） | 新增 S05 官网首页（根路径 `/`，两种模式：BrandingGet 的 siteEnabled 控制「项目介绍」与「自己部署」版块；PublicEventList 列出开启「对外展示」的活动）与 S06 帮助中心（`/help/<slug>`，文档由仓库 docs/help 的 Markdown 构建时编译）；原公开门户并入 S05 的关闭形态；侧栏个人组增「帮助」。字段绑定按 v0.5.0 新增。 |
