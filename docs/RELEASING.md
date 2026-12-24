# 发版规定 / Release Policy

> 适用范围：UniGate 活动报名与入场管理系统（github.com/xyztony999/unigate）。
> 核心原则：**本项目是持续部署的服务：推送 `main` 即构建并部署到生产（阿里云 ECS）；不发 GitHub Release、不打版本 tag。**

## 一、什么改动会发版

`.github/workflows/deploy.yml` 在 **push 到 `main` 或 Actions 手动触发** 时运行（没有 paths 过滤——任何推送到 `main` 都会走完整构建并部署，即使只改文档也会产生一个新的 release 目录并重启服务）：

1. `backend` 作业：PostgreSQL 18.6 服务容器 → `go build ./... && go vet ./... && go test ./...` → 交叉编译 Linux amd64 静态单二进制
2. `frontend` 作业：`pnpm --dir frontend install --frozen-lockfile` → `pnpm --dir frontend test` → `pnpm --dir frontend run build`
3. `deploy` 作业（`environment: production`，可配人工审批/分支限制）：payload 上传到服务器 `/opt/unigate/releases/<GITHUB_SHA>/`，执行 `deploy.sh`（`DEPLOY_MODE=systemd`）或 `deploy-bt.sh`（`DEPLOY_MODE=bt` 宝塔 Go 项目）

`deploy.sh` 行为：更新 systemd 单元 → 原子切换前端目录（留 `.old`）→ 替换二进制（留 `.prev`）→ `systemctl restart unigate` → 健康检查 `http://127.0.0.1:<APP_PORT>/api/v1/`（90 秒超时，含内嵌 SQL 迁移）→ **失败自动回滚二进制与站点目录并非零退出** → 成功清理旧 release（默认保留 5 份）。

纯文档改动也会触发一次部署（无行为变化但会重启服务）——想避免的话可把纯文档改动与下一次代码改动合批推送。

## 二、版本号方案

- 不维护语义化版本号，也没有 GitHub tag / Release
- **发布单元 = 提交 SHA**：服务器 `/opt/unigate/releases/<sha>/`、`/opt/unigate/releases` 保留最近 5 份
- 数据库迁移内嵌在二进制里，进程启动时自动执行（`ug_schema_migration` 记录版本）；迁移只进不退，回滚代码前先确认迁移向前兼容

## 三、发版时机

- 默认：`main` 推送自动部署（生产环境可加人工审批——推荐在 Settings → Environments → `production` 配 Required reviewers 与分支限制）
- 只改文档/配置说明的提交也会走一次部署；若不想部署可在 Actions 页面不点批准（已配审批时）
- 紧急回滚用旧 release 目录重放，不必回退 `main`

## 四、发版 checklist（推送 `main` 前）

1. **查并行 WIP**：`git status`，只提交本次要发布的改动；`.env`、`.local/`、`unigate.env` 已被忽略，**不要把秘密提交进仓库**。
2. **跑本地门禁**（项目根）：
   ```bash
   python tools/dev/local.py db-start        # 起隔离 PostgreSQL（首次自动下载校验）
   cd backend && go build ./... && go vet ./... && go test ./... && cd ..
   pnpm --dir frontend install --frozen-lockfile && pnpm --dir frontend test && pnpm --dir frontend run build
   ```
   注意：直接 `go test` 不给 `UNIGATE_TEST_DB_*` 会跳过数据库测试，不算完整验收（README「验证」节）。
3. **配置契约**：新增/改名环境变量或端口改动必须同步 `deploy/unigate.env.example`、`docs/deployment.md`；生产 **`PORT` / nginx `proxy_pass` / GitHub variable `APP_PORT` 三处一致（默认 8090）**。
4. **同步文档（DR-03）**：功能/接口/部署方式有变化时更新 `README.md` 与 `docs/deployment.md`。
5. **提交并推送 `main`**（或 Actions → Deploy → Run workflow）；在 `production` 环境点批准（若配置了审批）。
6. **观察 `Deploy` 工作流三个作业全绿**（backend / frontend / deploy）。
7. **验证**：
   - `curl -I https://<域名>/` → 200；`curl -o /dev/null -w '%{http_code}\n' https://<域名>/api/v1/` → 404/401 表示后端连通
   - 登录与核心流程（报名、检票、管理页面）点验
   - 服务器上：`systemctl status unigate`、`journalctl -u unigate -f`、`ls /opt/unigate/releases`
8. **通知**：有用户可见变化时说明升级点。

### 漏步恢复 / 回滚

- **部署后立刻回滚**：
  ```bash
  bash /opt/unigate/releases/<上一个sha>/deploy.sh
  ```
  该脚本按原逻辑重放（原子切换前端、替换二进制并保留 `.prev`、重启与健康检查）。
- **健康检查失败**：`deploy.sh` 已自动回滚并令流水线变红；查 `journalctl -u unigate -n 50`（常见：`unigate.env` 缺变量、数据库密码不符）。
- **数据库灾难恢复**：见 `docs/deployment.md` §8.3。**铁律**：只恢复数据库，绝不把 `/opt/unigate/keys` 或 `UNIGATE_MASTER_KEY` 回滚到旧版本（否则已删除的活动会复活 / 历史数据不可解密）。
- **忘记管理员密码**：`bash /opt/unigate/reset-admin.sh <用户名>`（临时密码、强制改密、会话全失效）。

## 五、安装与升级口径

- 首次部署/服务器初始化/环境文件/nginx/HTTPS 见 [`docs/deployment.md`](deployment.md)（先第 4、6 节，其余一次性）
- 升级 = 推送 `main` 自动完成（或 Actions 手动 Deploy）；服务器进程由 systemd 或宝塔 Go 项目管理（`DEPLOY_MODE` 切换）
- 生产秘密只在 GitHub Secrets（`SSH_*`）与服务器 `/opt/unigate/unigate.env`；`UNIGATE_MASTER_KEY` 必须离线抄录，投入生产后不可更换
