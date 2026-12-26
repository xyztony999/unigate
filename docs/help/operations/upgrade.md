---
title: 升级与发版
order: 5
summary: 推送 main 自动构建并部署的流程、启动时自动迁移，以及回滚代码时要注意什么。
---
UniGate 是持续部署的服务：把改动推送到 `main`（或在 Actions 里手动触发 Deploy）就会构建并部署到生产。项目不使用语义化版本号，也不打 tag 或 GitHub Release；一次发布对应一个提交 SHA，服务器上保存在 `/opt/unigate/releases/<sha>/`，默认只保留最近 5 份。

## 部署流水线做了什么

1. **backend 作业**：启动 PostgreSQL 18.6 服务容器，执行 `go build ./...`、`go vet ./...`、`go test ./...`，再交叉编译 Linux amd64 静态单二进制 `unigate`。
2. **frontend 作业**：执行 `pnpm --dir frontend install --frozen-lockfile`、`pnpm --dir frontend test`、`pnpm --dir frontend run build`，打包 `dist`。
3. **deploy 作业**（可配置人工审批和分支限制）：把二进制、前端产物、部署脚本等上传到 `/opt/unigate/releases/<GITHUB_SHA>/`，再按 `DEPLOY_MODE` 执行 `deploy.sh`（systemd）或 `deploy-bt.sh`（宝塔 Go 项目）。
4. **切换**：部署脚本原子切换前端目录（保留 `.old`）、替换后端二进制（保留 `.prev`）、重启服务，并用 `http://127.0.0.1:<APP_PORT>/api/v1/` 做健康检查，90 秒超时（包含启动时的内嵌迁移）。
5. **失败自动回滚**：健康检查失败时自动回滚二进制和站点目录，并令流水线失败；成功则清理旧 release，默认保留 5 份。

只改文档的提交也会触发构建和一次服务重启；不想频繁重启时，可以把纯文档改动和下一次代码改动合并推送。

## 数据库迁移

SQL 迁移内嵌在后端二进制里，进程启动时自动执行，已应用的版本记录在 `ug_schema_migration` 表中。升级不需要手工执行 SQL。迁移只前进不后退：新版本可能已经改了表结构，回滚二进制时数据库不会自动退回旧结构，所以回滚代码前必须确认旧代码与新结构向前兼容。

## 手动发版与验证

1. 本地确认工作区只包含本次要发的改动，秘密文件不要进入仓库；需要时先在本地跑后端和前端测试。
2. 推送 `main`，或在 GitHub Actions 页面手动运行 Deploy；如果 `production` 配置了审批，去批准。
3. 等 backend、frontend、deploy 三个作业全部通过。
4. 验证：

```bash
curl -I https://<域名>/                                       # 期望 200
curl -o /dev/null -w '%{http_code}\n' https://<域名>/api/v1/   # 404 或 401 表示后端连通
systemctl status unigate
journalctl -u unigate -f
ls /opt/unigate/releases
```

5. 登录并实际点验报名、检票和管理页面；如果有用户可见变化，通知使用者。

如果新增或改名环境变量、改了端口，要先同步 `deploy/unigate.env.example`、`docs/deployment.md`，并确认生产 `PORT`、Nginx `proxy_pass`、GitHub variable `APP_PORT` 三处一致。

## 回滚

部署后发现严重问题，可以用旧 release 目录重放（不影响当前数据库）：

```bash
bash /opt/unigate/releases/<上一个sha>/deploy.sh
```

脚本会按原逻辑重新切换前端、替换二进制、重启并做健康检查。如果数据库迁移已经前进且不兼容旧代码，需要按变更内容评估，不能只靠回滚二进制解决。数据库灾难恢复另见 [备份、恢复与主密钥](/help/operations/backup-restore)；忘记管理员密码见 [重置管理员密码](/help/operations/reset-admin)。
