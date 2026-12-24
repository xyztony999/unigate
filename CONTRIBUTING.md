# 参与贡献 / Contributing

UniGate 是面向大学新生与家长见面会的报名、同行组检票和统计系统：Go 单二进制（gin / pgx）+ PostgreSQL 18.6，前端 Vue 3 / TypeScript。动手改之前先读 [README](README.md)、[docs/deployment.md](docs/deployment.md) 与 [docs/RELEASING.md](docs/RELEASING.md)（推送 `main` 即自动部署到生产）。

## 开发环境

| 依赖 | 版本 | 说明 |
|---|---|---|
| Go | 以 `backend/go.mod` 的 `go` 指令为准（当前 1.26） | 后端与迁移 |
| Node.js | 22.12+ | 前端构建与测试 |
| pnpm | 12（版本由 `frontend/package.json` 的 `packageManager` 钉住） | 前端依赖安装与脚本 |
| Python | 3.12+ | 本地开发助手 `tools/dev/local.py`（管理隔离 PostgreSQL） |

```powershell
pnpm --dir frontend install --frozen-lockfile
python tools/dev/local.py db-start          # 下载校验隔离 PostgreSQL，创建开发库与测试库
python tools/dev/local.py backend           # 终端一：起后端
python tools/dev/local.py frontend          # 终端二：起前端（http://localhost:5173）
python tools/dev/local.py db-stop
```

首次管理员账号在 `.local/runtime.json`（`bootstrapUsername` / `bootstrapPassword`）；该文件被忽略，不要分享或提交。

测试：

```bash
# 后端（需先 db-start；直接 go test 不给 UNIGATE_TEST_DB_* 会跳过数据库测试）
cd backend && go build ./... && go vet ./... && go test ./...

# 前端
pnpm --dir frontend test
pnpm --dir frontend run build
```

## 目录结构

```
backend/            Go 服务端（gin + pgx；OpenAPI 契约与 SQL 迁移 go:embed 内嵌；cmd/unigate 入口）
frontend/           Vue 3 + TypeScript 前端
deploy/             deploy.sh / deploy-bt.sh / nginx 模板 / unigate.env.example / docker-compose
tools/dev/local.py  本地隔离 PostgreSQL 与启动助手
docs/               deployment.md（生产部署）、RELEASING.md
profiles/unigate/   设计档案 / 知识库 / 门控报告（ai-project-engine）
```

## 分支与提交

- `main` 为主分支；**推送到 `main` 即触发构建并自动部署**（见 docs/RELEASING.md），不确定的改动先在分支/本地验证
- 提交信息采用 Conventional Commits（`feat(scope): …` / `fix(scope): …` / `docs: …`），中英文均可
- 只提交自己的改动；不要卷入其他会话的未提交文件；`.local/`、`.env`、`unigate.env` 等秘密文件绝不入库
- 功能/接口/部署方式变化同步更新 README 与 docs/deployment.md（引擎规则 DR-03）；设计/领域变更按引擎规则刷新 `doc-center.json`（DR-04）

## 约定与红线（摘要）

- **数据库**：PostgreSQL 特性是硬依赖（`FOR UPDATE` / `SKIP LOCKED` / `jsonb` / `uuid` / `timestamptz`）；表结构变更走内嵌 SQL 迁移，启动时自动执行（`ug_schema_migration` 记录版本），迁移只进不退
- **秘密边界**：数据库密码、`UNIGATE_MASTER_KEY`、bootstrap 账号只存在服务器 `/opt/unigate/unigate.env`（权限 600），不进 GitHub；`UNIGATE_MASTER_KEY` 投入生产后不可更换
- **部署契约**：`PORT` / nginx `proxy_pass` / GitHub variable `APP_PORT` 三处一致（生产 8090）；`deploy.sh` 的原子切换、健康检查、自动回滚逻辑不要破坏
- **测试使用独立 schema**，不清空开发库；测试不访问真实外网
- **开源许可**：Apache License 2.0，版权声明见 [NOTICE](NOTICE)；分发构建产物须同时遵守第三方依赖许可证

## 报告问题

提 issue 时带上：复现步骤、环境（浏览器/设备）、版本或 commit（`/opt/unigate/releases` 的最新目录名）、脱敏后的日志；不要贴 `.env` 内容、密钥或用户个人信息。
