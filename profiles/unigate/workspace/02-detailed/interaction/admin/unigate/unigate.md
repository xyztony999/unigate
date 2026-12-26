# UniGate admin 页面规格

| 属性 | 值 |
|---|---|
| 版本 | v1.4 |
| 日期 | 2026-12-26 |
| 状态 | ADR-044确认七项交互，D4归档；v1.2 增 A04 品牌设置（ADR-049，契约 v0.4.0）；v1.4 A04 更名「站点与品牌」并增加官网区（ADR-050，契约 v0.5.0）；运行验证另行执行 |
| App / 模块 | UniGate Web / unigate |
| 输入 | API v0.3 / OpenAPI0.3.0；ADR-042/043/044 |
| 类型 | 业务流程+来源集成+只读报表；页面使用本栈组件语义，不套用SCM引擎 |

全局规则、完整状态机及枚举索引见../../README.md；字段类型由page-contracts.json与OpenAPI精确绑定。表中系统字段不作为普通输入显示，所有按钮仍由服务端鉴权/校验。

## A01 账号与活动授权

路由`/admin/accounts`；角色：ADMIN；布局：management_list；FL：FL-A-001。

进入：同源HTTPS；按角色及事件授权进入，深链重新鉴权，不凭客户端路由授权限。

页面组织：账号表与记录详情弹窗（v1.1：点「详情」打开弹窗展示记录全字段与当前可用动作，不再在页面底部堆叠选中卡）；授权列表先选活动内联查询（GrantList.eventId 必填，以内联选择器替代空查询弹窗）；角色/活动/字段/动作分开，保留最后管理员和负责人。

### 查询、表单与系统绑定

| API字段 | 展示名称 | 类型 | 控件 | 必填 | 可见/来源规则 | 精确边界 |
|---|---|---|---|---|---|---|
| AccountList.page | 页号 | integer | system_binding | 可省略 | system；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {"format": "int32", "minimum": 1, "maximum": 2147483647, "default": 1} |
| AccountList.pageSize | 每页条数 | integer | system_binding | 可省略 | system；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {"format": "int32", "minimum": 1, "maximum": 100, "default": 20} |
| AccountList.query | 搜索 | string | text_input | 可省略 | input；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {"minLength": 1, "maxLength": 100} |
| AccountCreate.operationId | operationId | string | system_binding | 是 | system；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {"format": "uuid"} |
| AccountCreate.username | 登录名 | string | text_input | 是 | input；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {"minLength": 1, "maxLength": 80} |
| AccountCreate.displayName | 显示名称 | string | text_input | 是 | input；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {"minLength": 1, "maxLength": 100} |
| AccountCreate.temporaryPassword | 初始密码 | string | password | 是 | input；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {"minLength": 12, "maxLength": 256} |
| AccountCreate.roles | 账号角色 | array<string> | multi_select | 是 | input；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {"minItems": 1, "maxItems": 4, "uniqueItems": true} |
| AccountUpdate.operationId | operationId | string | system_binding | 是 | system；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {"format": "uuid"} |
| AccountUpdate.accountId | accountId | string | system_binding | 是 | system；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {"format": "uuid"} |
| AccountUpdate.version | version | integer | system_binding | 是 | system；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {"format": "int32", "minimum": 0, "maximum": 2147483647} |
| AccountUpdate.displayName | 显示名称 | string | text_input | 是 | input；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {"minLength": 1, "maxLength": 100} |
| AccountUpdate.enabled | 启用 | boolean | switch | 是 | input；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {} |
| AccountUpdate.roles | 账号角色 | array<string> | multi_select | 是 | input；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {"minItems": 1, "maxItems": 4, "uniqueItems": true} |
| GrantList.eventId | eventId | string | authorized_select | 是 | input；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {"format": "uuid"} |
| GrantList.page | 页号 | integer | system_binding | 可省略 | system；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {"format": "int32", "minimum": 1, "maximum": 2147483647, "default": 1} |
| GrantList.pageSize | 每页条数 | integer | system_binding | 可省略 | system；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {"format": "int32", "minimum": 1, "maximum": 100, "default": 20} |
| GrantSave.operationId | operationId | string | system_binding | 是 | system；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {"format": "uuid"} |
| GrantSave.eventId | eventId | string | authorized_select | 是 | input；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {"format": "uuid"} |
| GrantSave.accountId | accountId | string | authorized_select | 是 | input；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {"format": "uuid"} |
| GrantSave.role | 活动角色 | string | select | 是 | input；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {} |
| GrantSave.allowedFields | 可查看字段 | array<PartyFieldCode> | multi_select | 是 | input；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {"maxItems": 1000} |
| GrantSave.allowedActions | 获准动作 | array<string> | multi_select | 是 | input；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {"maxItems": 1000} |
| GrantSave.recipient | 接收方 | string | text_input | 可省略 | input；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {"minLength": 1, "maxLength": 200} |
| GrantSave.purpose | 用途 | string | textarea | 可省略 | input；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {"minLength": 1, "maxLength": 500} |
| GrantSave.retentionNote | 副本处置约定 | string | textarea | 可省略 | input；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {"minLength": 1, "maxLength": 1000} |
| GrantSave.expiresAt | 有效期限 | string | datetime_in_event_zone | 是 | input；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {"format": "date-time"} |
| GrantSave.grantId | grantId | string | system_binding | 可省略 | system；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {"format": "uuid"} |
| GrantSave.version | version | integer | system_binding | 可省略 | system；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {"format": "int32", "minimum": 0, "maximum": 2147483647} |
| GrantRevoke.operationId | operationId | string | system_binding | 是 | system；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {"format": "uuid"} |
| GrantRevoke.eventId | eventId | string | authorized_select | 是 | input；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {"format": "uuid"} |
| GrantRevoke.grantId | grantId | string | system_binding | 是 | system；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {"format": "uuid"} |
| GrantRevoke.version | version | integer | system_binding | 是 | system；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {"format": "int32", "minimum": 0, "maximum": 2147483647} |
| GrantEventOptions.query | 搜索 | string | text_input | 可省略 | input；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {"minLength": 1, "maxLength": 100} |
| GrantEventOptions.cursor | cursor | string | system_binding | 可省略 | system；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {"minLength": 1, "maxLength": 1000} |

### 列表列与详情输出

| 顺序 | API data.items字段 | 名称 | 显示 | 固定 |
|---|---|---|---|---|
| 1 | username | 登录名 | 服务端允许且字段存在 | left |
| 2 | displayName | 显示名称 | 服务端允许且字段存在 | 否 |
| 3 | roles | 账号角色 | 服务端允许且字段存在 | 否 |
| 4 | enabled | 启用 | 服务端允许且字段存在 | 否 |

详情分资料/状态与名额/关联结果等语义区块；子结果只从下表操作读取，不臆造审批历史或工作流接口。原始ID/版本/秘密只作隐藏绑定，票仅在获权领票页渲染QR，不直接显示令牌文本。

| API data字段 | 名称 | 类型 | 展示组件 | 可见范围 |
|---|---|---|---|---|
| AccountList.items[].accountId | accountId | string | opaque_reference | memory_only；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| AccountList.items[].username | 登录名 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| AccountList.items[].displayName | 显示名称 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| AccountList.items[].enabled | 启用 | boolean | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| AccountList.items[].roles | 账号角色 | array<RoleValue> | status_badge | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| AccountList.items[].version | version | integer | opaque_reference | memory_only；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| AccountList.total | total | integer | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| AccountList.page | 页号 | integer | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| AccountList.pageSize | 每页条数 | integer | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| AccountCreate.accountId | accountId | string | opaque_reference | memory_only；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| AccountCreate.username | 登录名 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| AccountCreate.displayName | 显示名称 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| AccountCreate.enabled | 启用 | boolean | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| AccountCreate.roles | 账号角色 | array<RoleValue> | status_badge | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| AccountCreate.version | version | integer | opaque_reference | memory_only；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| AccountUpdate.accountId | accountId | string | opaque_reference | memory_only；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| AccountUpdate.username | 登录名 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| AccountUpdate.displayName | 显示名称 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| AccountUpdate.enabled | 启用 | boolean | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| AccountUpdate.roles | 账号角色 | array<RoleValue> | status_badge | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| AccountUpdate.version | version | integer | opaque_reference | memory_only；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| GrantList.items[].grantId | grantId | string | opaque_reference | memory_only；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| GrantList.items[].accountId | accountId | string | opaque_reference | memory_only；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| GrantList.items[].eventId | eventId | string | opaque_reference | memory_only；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| GrantList.items[].role | 活动角色 | RoleValue | status_badge | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| GrantList.items[].allowedFields | 可查看字段 | array<PartyFieldValue> | status_badge | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| GrantList.items[].allowedActions | 获准动作 | array<string> | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| GrantList.items[].recipient | 接收方 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| GrantList.items[].purpose | 用途 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| GrantList.items[].retentionNote | 副本处置约定 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| GrantList.items[].expiresAt | 有效期限 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| GrantList.items[].version | version | integer | opaque_reference | memory_only；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| GrantList.items[].accountDisplayName | 工作人员名称 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| GrantList.items[].username | 登录名 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| GrantList.total | total | integer | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| GrantList.page | 页号 | integer | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| GrantList.pageSize | 每页条数 | integer | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| GrantSave.grantId | grantId | string | opaque_reference | memory_only；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| GrantSave.accountId | accountId | string | opaque_reference | memory_only；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| GrantSave.eventId | eventId | string | opaque_reference | memory_only；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| GrantSave.role | 活动角色 | RoleValue | status_badge | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| GrantSave.allowedFields | 可查看字段 | array<PartyFieldValue> | status_badge | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| GrantSave.allowedActions | 获准动作 | array<string> | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| GrantSave.recipient | 接收方 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| GrantSave.purpose | 用途 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| GrantSave.retentionNote | 副本处置约定 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| GrantSave.expiresAt | 有效期限 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| GrantSave.version | version | integer | opaque_reference | memory_only；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| GrantSave.accountDisplayName | 工作人员名称 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| GrantSave.username | 登录名 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| GrantEventOptions.items[].eventId | eventId | string | opaque_reference | memory_only；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| GrantEventOptions.items[].title | 活动名称 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| GrantEventOptions.items[].startsAt | 开始时间 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| GrantEventOptions.nextCursor | nextCursor | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |

### 动作、权限与返回路径

| 操作 | 完整请求 | 身份/角色上限 | 前置与确认 | 成功与失败 |
|---|---|---|---|---|
| AccountList | POST /api/v1/identity/account/list | STAFF / ADMIN | 当前角色/活动/字段获权，加载完成；隐藏按钮不代替后端权限；仅账号元数据，不联带活动个人名单；username/accountId稳定排序。 安全读取；仅当前权限范围 | 读取/提交真实服务器结果后更新；401/403停止权限动作；409按code区分：OPERATION_IN_PROGRESS沿原ID查询/等待，不新建；明确版本/容量拒绝才刷新并确认新动作；410恢复入口；网络未知沿原ID核对 |
| AccountCreate | POST /api/v1/identity/account/create | STAFF / ADMIN | 当前角色/活动/字段获权，加载完成；隐藏按钮不代替后端权限；初始密码至少12字符且首次改密，禁止PARTICIPANT长期账号；username唯一，慢哈希存储。 明确确认后提交；请求期间禁重复；同ID恢复 | 读取/提交真实服务器结果后更新；401/403停止权限动作；409按code区分：OPERATION_IN_PROGRESS沿原ID查询/等待，不新建；明确版本/容量拒绝才刷新并确认新动作；410恢复入口；网络未知沿原ID核对 |
| AccountUpdate | POST /api/v1/identity/account/update | STAFF / ADMIN | 当前角色/活动/字段获权，加载完成；隐藏按钮不代替后端权限；不能停用/降权最后一个管理员；权限版本更新，新请求重新校验。 明确确认后提交；请求期间禁重复；同ID恢复 | 读取/提交真实服务器结果后更新；401/403停止权限动作；409按code区分：OPERATION_IN_PROGRESS沿原ID查询/等待，不新建；明确版本/容量拒绝才刷新并确认新动作；410恢复入口；网络未知沿原ID核对 |
| GrantList | POST /api/v1/identity/grant/list | STAFF / ADMIN,ORGANIZER | 当前角色/活动/字段获权，加载完成；隐藏按钮不代替后端权限；负责人限自己的活动；系统管理员可管理授权但不能借接口读报名信息。 安全读取；仅当前权限范围 | 读取/提交真实服务器结果后更新；401/403停止权限动作；409按code区分：OPERATION_IN_PROGRESS沿原ID查询/等待，不新建；明确版本/容量拒绝才刷新并确认新动作；410恢复入口；网络未知沿原ID核对 |
| GrantSave | POST /api/v1/identity/grant/save | STAFF / ADMIN,ORGANIZER | 当前角色/活动/字段获权，加载完成；隐藏按钮不代替后端权限；负责人只授CHECKER/READER且不超自身范围；更新须grantId+version；READER必须recipient/purpose/retentionNote，真实启用条件未完成不激活；查看与EXPORT分开。 明确确认后提交；请求期间禁重复；同ID恢复 | 读取/提交真实服务器结果后更新；401/403停止权限动作；409按code区分：OPERATION_IN_PROGRESS沿原ID查询/等待，不新建；明确版本/容量拒绝才刷新并确认新动作；410恢复入口；网络未知沿原ID核对 |
| GrantRevoke | POST /api/v1/identity/grant/revoke | STAFF / ADMIN,ORGANIZER | 当前角色/活动/字段获权，加载完成；隐藏按钮不代替后端权限；负责人限本活动，不能撤掉最后一个负责人；在途写入授权线性化点见正文。 明确确认后提交；请求期间禁重复；同ID恢复 | 读取/提交真实服务器结果后更新；401/403停止权限动作；409按code区分：OPERATION_IN_PROGRESS沿原ID查询/等待，不新建；明确版本/容量拒绝才刷新并确认新动作；410恢复入口；网络未知沿原ID核对 |
| GrantEventOptions | POST /api/v1/identity/grant/event-options | STAFF / ADMIN | 当前角色/活动/字段获权，加载完成；隐藏按钮不代替后端权限；仅管理员授权/连接配置所需活动ID、标题、开始时间，按startsAt,eventId稳定降序及游标每次最多100条；不返回名单、占额或到场数，不授活动业务读取权限。 安全读取；仅当前权限范围 | 读取/提交真实服务器结果后更新；401/403停止权限动作；409按code区分：OPERATION_IN_PROGRESS沿原ID查询/等待，不新建；明确版本/容量拒绝才刷新并确认新动作；410恢复入口；网络未知沿原ID核对 |

本地展示动作（不调用新增业务接口）：返回/脏表单提示；有权详情导航。

### 页面状态与异常

初始检查会话/终端/权限；加载时保留布局并禁提交；空态展示无数据/无授权/无待办及有权下一步，不给越权新增入口。字段422就地说明，409按code区分：OPERATION_IN_PROGRESS沿原ID等待/查询，明确版本/余额拒绝才刷新并确认新动作；提交时禁双击，成功以后端结果为准。超时/断网/5xx无确定结果则unknown，保留原上下文/ID，绝不自动另起业务写入；401/403撤下相关动作、410进入恢复/联系负责人。无HTTP服务或设备测试结果。

返回：返回所属活动/角色入口；脏表单提示；未知核销先核对，不以离开页面清空事实。

触控/无障碍：触控目标至少48 CSS px、文字+图标表达状态、键盘可操作、错误关联字段、数字输入整数；相机拒绝有工作人员辅助或扫码枪路径。

## A02 平台连接

路由`/admin/connections`；角色：ADMIN；布局：management_list；FL：FL-A-002。

进入：同源HTTPS；按角色及事件授权进入，深链重新鉴权，不凭客户端路由授权限。

页面组织：凭据只输入不回显，掩码展示；授权在新窗口，原页刷新状态，配置保存不是接通。

### 查询、表单与系统绑定

| API字段 | 展示名称 | 类型 | 控件 | 必填 | 可见/来源规则 | 精确边界 |
|---|---|---|---|---|---|---|
| ConnectionList.page | 页号 | integer | system_binding | 可省略 | system；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {"format": "int32", "minimum": 1, "maximum": 2147483647, "default": 1} |
| ConnectionList.pageSize | 每页条数 | integer | system_binding | 可省略 | system；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {"format": "int32", "minimum": 1, "maximum": 100, "default": 20} |
| ConnectionList.provider | 提供方 | string | select | 可省略 | input；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {} |
| ConnectionSave.operationId | operationId | string | system_binding | 是 | system；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {"format": "uuid"} |
| ConnectionSave.connectionId | connectionId | string | system_binding | 可省略 | system；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {"format": "uuid"} |
| ConnectionSave.version | version | integer | system_binding | 可省略 | system；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {"format": "int32", "minimum": 0, "maximum": 2147483647} |
| ConnectionSave.provider | 提供方 | string | select | 是 | input；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {} |
| ConnectionSave.accountKind | 账号类型 | AccountKindCode | select | 是 | input；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {} |
| ConnectionSave.displayName | 显示名称 | string | text_input | 是 | input；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {"minLength": 1, "maxLength": 100} |
| ConnectionSave.allowedEventIds | 可用活动 | array<string> | authorized_multi_select | 是 | input；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {"maxItems": 1000} |
| ConnectionSave.clientId | 应用标识 | string | system_binding | 可省略 | system；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {"minLength": 1, "maxLength": 200} |
| ConnectionSave.clientSecret | 应用密钥 | string | password | 可省略 | input；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {"minLength": 16, "maxLength": 4096} |
| ConnectionAuthorize.operationId | operationId | string | system_binding | 是 | system；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {"format": "uuid"} |
| ConnectionAuthorize.connectionId | connectionId | string | system_binding | 是 | system；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {"format": "uuid"} |
| ConnectionAuthorize.version | version | integer | system_binding | 是 | system；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {"format": "int32", "minimum": 0, "maximum": 2147483647} |
| ConnectionRevoke.operationId | operationId | string | system_binding | 是 | system；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {"format": "uuid"} |
| ConnectionRevoke.connectionId | connectionId | string | system_binding | 是 | system；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {"format": "uuid"} |
| ConnectionRevoke.version | version | integer | system_binding | 是 | system；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {"format": "int32", "minimum": 0, "maximum": 2147483647} |
| ResourceList.connectionId | connectionId | string | authorized_select | 是 | input；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {"format": "uuid"} |
| ResourceList.eventId | eventId | string | system_binding | 可省略 | system；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {"format": "uuid"} |
| ResourceList.cursor | cursor | string | system_binding | 可省略 | system；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {"minLength": 1, "maxLength": 1000} |
| ResourceFields.connectionId | connectionId | string | authorized_select | 是 | input；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {"format": "uuid"} |
| ResourceFields.eventId | eventId | string | system_binding | 可省略 | system；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {"format": "uuid"} |
| ResourceFields.resourceId | 来源资源 | string | authorized_select | 是 | input；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {"minLength": 1, "maxLength": 300} |
| GrantEventOptions.query | 搜索 | string | text_input | 可省略 | input；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {"minLength": 1, "maxLength": 100} |
| GrantEventOptions.cursor | cursor | string | system_binding | 可省略 | system；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {"minLength": 1, "maxLength": 1000} |

### 列表列与详情输出

| 顺序 | API data.items字段 | 名称 | 显示 | 固定 |
|---|---|---|---|---|
| 1 | displayName | 显示名称 | 服务端允许且字段存在 | left |
| 2 | provider | 提供方 | 服务端允许且字段存在 | 否 |
| 3 | accountKind | 账号类型 | 服务端允许且字段存在 | 否 |
| 4 | status | 状态 | 服务端允许且字段存在 | 否 |
| 5 | credentialMask | 凭据掩码 | 服务端允许且字段存在 | 否 |
| 6 | expiresAt | 有效期限 | 服务端允许且字段存在 | 否 |

详情分资料/状态与名额/关联结果等语义区块；子结果只从下表操作读取，不臆造审批历史或工作流接口。原始ID/版本/秘密只作隐藏绑定，票仅在获权领票页渲染QR，不直接显示令牌文本。

| API data字段 | 名称 | 类型 | 展示组件 | 可见范围 |
|---|---|---|---|---|
| ConnectionList.items[].connectionId | connectionId | string | opaque_reference | memory_only；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| ConnectionList.items[].provider | 提供方 | ProviderValue | status_badge | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| ConnectionList.items[].accountKind | 账号类型 | AccountKindValue | status_badge | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| ConnectionList.items[].displayName | 显示名称 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| ConnectionList.items[].status | 状态 | ConnectionStatusValue | status_badge | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| ConnectionList.items[].allowedEventIds | 可用活动 | array<string> | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| ConnectionList.items[].credentialMask | 凭据掩码 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| ConnectionList.items[].expiresAt | 有效期限 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| ConnectionList.items[].version | version | integer | opaque_reference | memory_only；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| ConnectionList.total | total | integer | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| ConnectionList.page | 页号 | integer | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| ConnectionList.pageSize | 每页条数 | integer | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| ConnectionSave.connectionId | connectionId | string | opaque_reference | memory_only；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| ConnectionSave.provider | 提供方 | ProviderValue | status_badge | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| ConnectionSave.accountKind | 账号类型 | AccountKindValue | status_badge | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| ConnectionSave.displayName | 显示名称 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| ConnectionSave.status | 状态 | ConnectionStatusValue | status_badge | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| ConnectionSave.allowedEventIds | 可用活动 | array<string> | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| ConnectionSave.credentialMask | 凭据掩码 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| ConnectionSave.expiresAt | 有效期限 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| ConnectionSave.version | version | integer | opaque_reference | memory_only；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| ConnectionAuthorize.authorizationUrl | authorizationUrl | string | opaque_reference | memory_only；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| ConnectionAuthorize.expiresAt | 有效期限 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| ConnectionRevoke.connectionId | connectionId | string | opaque_reference | memory_only；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| ConnectionRevoke.provider | 提供方 | ProviderValue | status_badge | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| ConnectionRevoke.accountKind | 账号类型 | AccountKindValue | status_badge | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| ConnectionRevoke.displayName | 显示名称 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| ConnectionRevoke.status | 状态 | ConnectionStatusValue | status_badge | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| ConnectionRevoke.allowedEventIds | 可用活动 | array<string> | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| ConnectionRevoke.credentialMask | 凭据掩码 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| ConnectionRevoke.expiresAt | 有效期限 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| ConnectionRevoke.version | version | integer | opaque_reference | memory_only；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| ResourceList.items[].resourceId | 来源资源 | string | opaque_reference | memory_only；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| ResourceList.items[].title | 活动名称 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| ResourceList.items[].kind | 类型 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| ResourceList.items[].readable | readable | boolean | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| ResourceList.nextCursor | nextCursor | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| ResourceFields.resourceId | 来源资源 | string | opaque_reference | memory_only；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| ResourceFields.availableColumns[].code | 代码或验证码 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| ResourceFields.availableColumns[].label | 显示名称 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| GrantEventOptions.items[].eventId | eventId | string | opaque_reference | memory_only；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| GrantEventOptions.items[].title | 活动名称 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| GrantEventOptions.items[].startsAt | 开始时间 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| GrantEventOptions.nextCursor | nextCursor | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |

### 动作、权限与返回路径

| 操作 | 完整请求 | 身份/角色上限 | 前置与确认 | 成功与失败 |
|---|---|---|---|---|
| ConnectionList | POST /api/v1/integration/connection/list | STAFF / ADMIN | 当前角色/活动/字段获权，加载完成；隐藏按钮不代替后端权限；只有脱敏授权状态和资源引用，不联带报名个人明细。 安全读取；仅当前权限范围 | 读取/提交真实服务器结果后更新；401/403停止权限动作；409按code区分：OPERATION_IN_PROGRESS沿原ID查询/等待，不新建；明确版本/容量拒绝才刷新并确认新动作；410恢复入口；网络未知沿原ID核对 |
| ConnectionSave | POST /api/v1/integration/connection/save | STAFF / ADMIN | 当前角色/活动/字段获权，加载完成；隐藏按钮不代替后端权限；更新须ID+version，秘密仅密文写不回显；提供方URL固定allowlist，不接受任意抓取地址。allowedEventIds由管理员明确配置，负责人无权自行扩展。 明确确认后提交；请求期间禁重复；同ID恢复 | 读取/提交真实服务器结果后更新；401/403停止权限动作；409按code区分：OPERATION_IN_PROGRESS沿原ID查询/等待，不新建；明确版本/容量拒绝才刷新并确认新动作；410恢复入口；网络未知沿原ID核对 |
| ConnectionAuthorize | POST /api/v1/integration/connection/authorize | STAFF / ADMIN | 当前角色/活动/字段获权，加载完成；隐藏按钮不代替后端权限；state一次性5分钟绑定管理员及redirect allowlist；真实账号/应用能力未验证则明确能力不可用，不虚报接通。 明确确认后提交；请求期间禁重复；同ID恢复 | 读取/提交真实服务器结果后更新；401/403停止权限动作；409按code区分：OPERATION_IN_PROGRESS沿原ID查询/等待，不新建；明确版本/容量拒绝才刷新并确认新动作；410恢复入口；网络未知沿原ID核对 |
| ConnectionRevoke | POST /api/v1/integration/connection/revoke | STAFF / ADMIN | 当前角色/活动/字段获权，加载完成；隐藏按钮不代替后端权限；清理受管凭据并阻止新拉取，历史业务资格不因断连接自动取消。 明确确认后提交；请求期间禁重复；同ID恢复 | 读取/提交真实服务器结果后更新；401/403停止权限动作；409按code区分：OPERATION_IN_PROGRESS沿原ID查询/等待，不新建；明确版本/容量拒绝才刷新并确认新动作；410恢复入口；网络未知沿原ID核对 |
| ResourceList | POST /api/v1/integration/resource/list | STAFF / ADMIN,ORGANIZER | 当前角色/活动/字段获权，加载完成；隐藏按钮不代替后端权限；负责人必须给eventId并同时有该活动及连接allowedEventIds授权，仅资源元数据，不含名单内容/秘密；实际文档类型和权限另验。 安全读取；仅当前权限范围 | 读取/提交真实服务器结果后更新；401/403停止权限动作；409按code区分：OPERATION_IN_PROGRESS沿原ID查询/等待，不新建；明确版本/容量拒绝才刷新并确认新动作；410恢复入口；网络未知沿原ID核对 |
| ResourceFields | POST /api/v1/integration/resource/fields | STAFF / ADMIN,ORGANIZER | 当前角色/活动/字段获权，加载完成；隐藏按钮不代替后端权限；仅选中获准资源的列标识和标签，不读答卷值；负责人必需eventId且同时获该活动/连接范围。最多200列；不识别/无权限或提供方不可用明确失败，不猜造列名。 安全读取；仅当前权限范围 | 读取/提交真实服务器结果后更新；401/403停止权限动作；409按code区分：OPERATION_IN_PROGRESS沿原ID查询/等待，不新建；明确版本/容量拒绝才刷新并确认新动作；410恢复入口；网络未知沿原ID核对 |
| GrantEventOptions | POST /api/v1/identity/grant/event-options | STAFF / ADMIN | 当前角色/活动/字段获权，加载完成；隐藏按钮不代替后端权限；仅管理员授权/连接配置所需活动ID、标题、开始时间，按startsAt,eventId稳定降序及游标每次最多100条；不返回名单、占额或到场数，不授活动业务读取权限。 安全读取；仅当前权限范围 | 读取/提交真实服务器结果后更新；401/403停止权限动作；409按code区分：OPERATION_IN_PROGRESS沿原ID查询/等待，不新建；明确版本/容量拒绝才刷新并确认新动作；410恢复入口；网络未知沿原ID核对 |

本地展示动作（不调用新增业务接口）：返回/脏表单提示；有权详情导航。

### 页面状态与异常

初始检查会话/终端/权限；加载时保留布局并禁提交；空态展示无数据/无授权/无待办及有权下一步，不给越权新增入口。字段422就地说明，409按code区分：OPERATION_IN_PROGRESS沿原ID等待/查询，明确版本/余额拒绝才刷新并确认新动作；提交时禁双击，成功以后端结果为准。超时/断网/5xx无确定结果则unknown，保留原上下文/ID，绝不自动另起业务写入；401/403撤下相关动作、410进入恢复/联系负责人。无HTTP服务或设备测试结果。

返回：返回所属活动/角色入口；脏表单提示；未知核销先核对，不以离开页面清空事实。

触控/无障碍：触控目标至少48 CSS px、文字+图标表达状态、键盘可操作、错误关联字段、数字输入整数；相机拒绝有工作人员辅助或扫码枪路径。

## A03 连接与任务状态

路由`/admin/jobs`；角色：ADMIN；布局：management_list；FL：FL-A-003。

进入：同源HTTPS；按角色及事件授权进入，深链重新鉴权，不凭客户端路由授权限。

页面组织：只看脱敏元数据；无名单、任意任务脚本或业务审批权限。

### 查询、表单与系统绑定

| API字段 | 展示名称 | 类型 | 控件 | 必填 | 可见/来源规则 | 精确边界 |
|---|---|---|---|---|---|---|
| JobList.eventId | eventId | string | system_binding | 可省略 | system；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {"format": "uuid"} |
| JobList.page | 页号 | integer | system_binding | 可省略 | system；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {"format": "int32", "minimum": 1, "maximum": 2147483647, "default": 1} |
| JobList.pageSize | 每页条数 | integer | system_binding | 可省略 | system；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {"format": "int32", "minimum": 1, "maximum": 100, "default": 20} |
| JobList.kind | 类型 | JobKindCode | select | 可省略 | input；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {} |
| JobDetail.jobId | jobId | string | system_binding | 是 | system；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {"format": "uuid"} |
| JobDetail.eventId | eventId | string | system_binding | 可省略 | system；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {"format": "uuid"} |
| JobRetry.operationId | operationId | string | system_binding | 是 | system；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {"format": "uuid"} |
| JobRetry.jobId | jobId | string | system_binding | 是 | system；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {"format": "uuid"} |
| JobRetry.eventId | eventId | string | system_binding | 可省略 | system；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {"format": "uuid"} |
| JobRetry.version | version | integer | system_binding | 是 | system；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {"format": "int32", "minimum": 0, "maximum": 2147483647} |
| ConnectionList.page | 页号 | integer | system_binding | 可省略 | system；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {"format": "int32", "minimum": 1, "maximum": 2147483647, "default": 1} |
| ConnectionList.pageSize | 每页条数 | integer | system_binding | 可省略 | system；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {"format": "int32", "minimum": 1, "maximum": 100, "default": 20} |
| ConnectionList.provider | 提供方 | string | select | 可省略 | input；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null | {} |

### 列表列与详情输出

| 顺序 | API data.items字段 | 名称 | 显示 | 固定 |
|---|---|---|---|---|
| 1 | kind | 类型 | 服务端允许且字段存在 | left |
| 2 | status | 状态 | 服务端允许且字段存在 | 否 |
| 3 | attempts | 尝试次数 | 服务端允许且字段存在 | 否 |
| 4 | createdAt | 创建时间 | 服务端允许且字段存在 | 否 |
| 5 | completedAt | 完成时间 | 服务端允许且字段存在 | 否 |
| 6 | errorCode | 错误码 | 服务端允许且字段存在 | 否 |

详情分资料/状态与名额/关联结果等语义区块；子结果只从下表操作读取，不臆造审批历史或工作流接口。原始ID/版本/秘密只作隐藏绑定，票仅在获权领票页渲染QR，不直接显示令牌文本。

| API data字段 | 名称 | 类型 | 展示组件 | 可见范围 |
|---|---|---|---|---|
| JobList.items[].jobId | jobId | string | opaque_reference | memory_only；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| JobList.items[].eventId | eventId | string | opaque_reference | memory_only；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| JobList.items[].kind | 类型 | JobKindValue | status_badge | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| JobList.items[].status | 状态 | JobStatusValue | status_badge | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| JobList.items[].attempts | 尝试次数 | integer | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| JobList.items[].createdAt | 创建时间 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| JobList.items[].completedAt | 完成时间 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| JobList.items[].resultRef | resultRef | string | opaque_reference | memory_only；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| JobList.items[].errorCode | 错误码 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| JobList.items[].expiresAt | 有效期限 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| JobList.items[].version | version | integer | opaque_reference | memory_only；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| JobList.total | total | integer | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| JobList.page | 页号 | integer | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| JobList.pageSize | 每页条数 | integer | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| JobDetail.jobId | jobId | string | opaque_reference | memory_only；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| JobDetail.eventId | eventId | string | opaque_reference | memory_only；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| JobDetail.kind | 类型 | JobKindValue | status_badge | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| JobDetail.status | 状态 | JobStatusValue | status_badge | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| JobDetail.attempts | 尝试次数 | integer | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| JobDetail.createdAt | 创建时间 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| JobDetail.completedAt | 完成时间 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| JobDetail.resultRef | resultRef | string | opaque_reference | memory_only；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| JobDetail.errorCode | 错误码 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| JobDetail.expiresAt | 有效期限 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| JobDetail.version | version | integer | opaque_reference | memory_only；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| JobRetry.jobId | jobId | string | opaque_reference | memory_only；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| JobRetry.eventId | eventId | string | opaque_reference | memory_only；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| JobRetry.kind | 类型 | JobKindValue | status_badge | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| JobRetry.status | 状态 | JobStatusValue | status_badge | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| JobRetry.attempts | 尝试次数 | integer | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| JobRetry.createdAt | 创建时间 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| JobRetry.completedAt | 完成时间 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| JobRetry.resultRef | resultRef | string | opaque_reference | memory_only；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| JobRetry.errorCode | 错误码 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| JobRetry.expiresAt | 有效期限 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| JobRetry.version | version | integer | opaque_reference | memory_only；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| ConnectionList.items[].connectionId | connectionId | string | opaque_reference | memory_only；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| ConnectionList.items[].provider | 提供方 | ProviderValue | status_badge | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| ConnectionList.items[].accountKind | 账号类型 | AccountKindValue | status_badge | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| ConnectionList.items[].displayName | 显示名称 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| ConnectionList.items[].status | 状态 | ConnectionStatusValue | status_badge | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| ConnectionList.items[].allowedEventIds | 可用活动 | array<string> | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| ConnectionList.items[].credentialMask | 凭据掩码 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| ConnectionList.items[].expiresAt | 有效期限 | string | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| ConnectionList.items[].version | version | integer | opaque_reference | memory_only；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| ConnectionList.total | total | integer | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| ConnectionList.page | 页号 | integer | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |
| ConnectionList.pageSize | 每页条数 | integer | readonly_value | authorized_readonly；接口角色/作用域/状态守卫成立；省略值不转为空字符串或null |

### 动作、权限与返回路径

| 操作 | 完整请求 | 身份/角色上限 | 前置与确认 | 成功与失败 |
|---|---|---|---|---|
| JobList | POST /api/v1/platform/job/list | STAFF / ADMIN,ORGANIZER | 当前角色/活动/字段获权，加载完成；隐藏按钮不代替后端权限；管理员仅脱敏元数据，负责人限活动；无任意代码/任务执行权限。 安全读取；仅当前权限范围 | 读取/提交真实服务器结果后更新；401/403停止权限动作；409按code区分：OPERATION_IN_PROGRESS沿原ID查询/等待，不新建；明确版本/容量拒绝才刷新并确认新动作；410恢复入口；网络未知沿原ID核对 |
| JobDetail | GET /api/v1/platform/job/detail | STAFF / ADMIN,ORGANIZER | 当前角色/活动/字段获权，加载完成；隐藏按钮不代替后端权限；敏感错误脱敏；202受理与真实完成区分。 安全读取；仅当前权限范围 | 读取/提交真实服务器结果后更新；401/403停止权限动作；409按code区分：OPERATION_IN_PROGRESS沿原ID查询/等待，不新建；明确版本/容量拒绝才刷新并确认新动作；410恢复入口；网络未知沿原ID核对 |
| JobRetry | POST /api/v1/platform/job/retry | STAFF / ADMIN,ORGANIZER | FAILED且仍获原范围/动作权限；原范围/现场冻结/副作用幂等继续校验；管理员不能借重试审批或读取名单。 明确确认后提交；请求期间禁重复；同ID恢复 | 202仅受理，轮询任务/挑战最终结果；401/403停止权限动作；409按code区分：OPERATION_IN_PROGRESS沿原ID查询/等待，不新建；明确版本/容量拒绝才刷新并确认新动作；410恢复入口；网络未知沿原ID核对 |
| ConnectionList | POST /api/v1/integration/connection/list | STAFF / ADMIN | 当前角色/活动/字段获权，加载完成；隐藏按钮不代替后端权限；只有脱敏授权状态和资源引用，不联带报名个人明细。 安全读取；仅当前权限范围 | 读取/提交真实服务器结果后更新；401/403停止权限动作；409按code区分：OPERATION_IN_PROGRESS沿原ID查询/等待，不新建；明确版本/容量拒绝才刷新并确认新动作；410恢复入口；网络未知沿原ID核对 |

本地展示动作（不调用新增业务接口）：返回/脏表单提示；有权详情导航。

### 页面状态与异常

初始检查会话/终端/权限；加载时保留布局并禁提交；空态展示无数据/无授权/无待办及有权下一步，不给越权新增入口。字段422就地说明，409按code区分：OPERATION_IN_PROGRESS沿原ID等待/查询，明确版本/余额拒绝才刷新并确认新动作；提交时禁双击，成功以后端结果为准。超时/断网/5xx无确定结果则unknown，保留原上下文/ID，绝不自动另起业务写入；401/403撤下相关动作、410进入恢复/联系负责人。无HTTP服务或设备测试结果。

返回：返回所属活动/角色入口；脏表单提示；未知核销先核对，不以离开页面清空事实。

触控/无障碍：触控目标至少48 CSS px、文字+图标表达状态、键盘可操作、错误关联字段、数字输入整数；相机拒绝有工作人员辅助或扫码枪路径。

## A04 站点与品牌

路由`/admin/branding`；角色：ADMIN；布局：settings_form；FL：FL-A-004、FL-A-005。v1.2 新增（ADR-049）；v1.4 更名并增加官网区（ADR-050）。

进入：同源HTTPS；系统管理员会话；深链重新鉴权，不凭客户端路由授权限。

页面组织（v1.3）：页内表单（settings_form 页不做查询弹窗）——站点名称（必填）、logo/favicon 为图片上传控件（选择即上传回填匿名地址，带预览与清除）、门户宣传语；保存后公开端与管理端立即生效；表单上方实时预览品牌区。未配置项省略并回退默认「UniGate」。

页面组织（v1.4）：表单分「官网」与「品牌」两区。

- 官网区：
  - 「显示项目介绍」开关，默认开。开：首页含「项目介绍」与「自己部署」两段；关：首页只留品牌门户（活动、工作人员登录与活动报名指引）。开关下一行说明当前首页会显示什么：「首页显示：完整官网」或「首页显示：品牌门户（不含项目介绍）」。帮助中心不受这个开关影响。
  - 「站点对外地址」输入，占位 `https://unigate.example.com`。说明文字：「配置后，报名链接、二维码、终端配对与找回入口都按这个地址生成；不填则按当前访问地址生成。」校验：必须是含 `http://` 或 `https://` 的源，不带路径、查询或片段；不合规时就地提示「请填写完整的站点地址，例如 https://unigate.example.com，不带路径」。留空表示未配置。
- 品牌区：站点名称（必填）、logo/favicon 图片上传、门户宣传语，同 v1.3。

保存后首页、对外链接即时生效；版本冲突 409 时提示刷新后重填。

### 查询、表单与系统绑定

| API字段 | 展示名称 | 类型 | 控件 | 必填 | 可见/来源规则 | 精确边界 |
|---|---|---|---|---|---|---|
| BrandingGet.name | 站点名称 | string | readonly_value | 是 | 接口返回；公开端同步呈现 | {"minLength":1,"maxLength":80} |
| BrandingGet.logoUrl | logo 地址 | string | readonly_value | 否 | 接口返回；省略回退文字标识 | {"maxLength":500} |
| BrandingGet.faviconUrl | favicon 地址 | string | readonly_value | 否 | 接口返回；省略回退默认 | {"maxLength":500} |
| BrandingGet.tagline | 门户宣传语 | string | readonly_value | 否 | 接口返回；门户首屏呈现 | {"maxLength":200} |
| BrandingGet.siteEnabled | 官网项目介绍 | boolean | readonly_value | 是 | 接口返回；首页据此选择显示的版块 | {} |
| BrandingGet.publicUrl | 站点对外地址 | string | readonly_value | 否 | 接口返回；省略表示未配置 | {"maxLength":200} |
| BrandingGet.version | 资料版本 | integer | system_binding | 是 | system；乐观锁 | {"format":"int32","minimum":0} |
| BrandingSave.operationId | operationId | string | system_binding | 是 | system；幂等编号 | {"format":"uuid"} |
| BrandingSave.name | 站点名称 | string | text_input | 是 | input；保存后立即生效 | {"minLength":1,"maxLength":80} |
| BrandingUpload.file | 品牌图片 | string(binary) | file_upload | 是 | input；v1.3 起为上传控件：PNG/JPEG/WebP/ICO ≤2MB，上传返回匿名地址回填对应字段；传空清除 | {"format":"binary"} |
| BrandingSave.faviconUrl | favicon 地址 | string | text_input | 可省略 | input；传空清除 | {"maxLength":500} |
| BrandingAsset.file | 图片文件名 | string | system_binding | 是 | system；匿名图片地址由上传返回 | {"minLength":36,"maxLength":36} |
| BrandingSave.tagline | 门户宣传语 | string | text_input | 可省略 | input；门户首屏呈现 | {"maxLength":200} |
| BrandingSave.siteEnabled | 官网项目介绍 | boolean | switch | 否 | input；省略视为关闭 | {} |
| BrandingSave.publicUrl | 站点对外地址 | string | text_input | 否 | input；传空清除；不合规 422 | {"maxLength":200} |
| BrandingSave.version | 资料版本 | integer | system_binding | 是 | system；乐观锁，409 需刷新 | {"format":"int32","minimum":0} |

## 更新记录

| 版本 | 日期 | 类型 | 说明 |
|---|---|---|---|
| v0.1 | 2026-10-21 | 初始草案 | 从采用的API生成字段/动作/权限/状态绑定；待七项集中交互确认，不代表Gate1通过 |
| v1.0 | 2026-10-21 | 确认归档 | ADR-044选择1采用七项及默认流程；独立Gate1结果见报告，不授权业务代码 |
| v1.0注记 | 2026-10-21 | Gate1一致性 | 409按业务code细分：处理中保留原ID；明确冲突才允许确认新动作，对齐API4.4。 |
| v1.1 | 2026-12-10 | UX 使用评审增量 | A01「详情」改记录详情弹窗（记录全字段+针对该记录的可用动作），删除底部「当前选择」堆叠卡；活动授权列表以内联「选活动→查询授权」替代空查询弹窗（GrantList.eventId 必填语义不变）；管理页不显示活动报名二维码。字段绑定与动作表零变更，无新增操作。 |
| v1.2 | 2026-12-21 | 品牌设置页新增 | ADR-049 契约增量 v0.4.0：新增 A04 品牌设置页（BrandingGet/BrandingSave，页内表单+品牌区预览）；33→34 页。字段绑定仅新增，零变更。 |
| v1.3 | 2026-12-21 | 图片上传控件 | ADR-049 补充（契约 v0.4.1，+BrandingUpload/BrandingAsset）：logo/favicon 由 URL 输入改图片上传（选择即传、预览、可清除）；字段绑定按新增操作扩展。 |
| v1.4 | 2026-12-26 | 站点与品牌（ADR-050） | A04 更名「站点与品牌」，路由不变；增加「官网」区：「显示项目介绍」开关与「站点对外地址」输入（校验为含协议的源）。契约 v0.5.0：BrandingGet/BrandingSave 增 siteEnabled、publicUrl，字段绑定仅新增。 |
