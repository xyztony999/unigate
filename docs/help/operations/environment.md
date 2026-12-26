---
title: 配置项一览
order: 2
summary: 后端环境变量逐项说明默认值、是否必填和注意事项。
---
UniGate 后端的配置全部走环境变量。生产模板是 `deploy/unigate.env.example`，复制到 `/opt/unigate/unigate.env` 并 `chmod 600`，只保存在服务器上，不要提交到仓库。

## 生产必填与常用项

| 变量 | 作用 | 默认值 / 是否必填 |
|---|---|---|
| `PORT` | 后端 HTTP 监听端口 | 程序默认 `8080`；部署模板用 `8090`。必须与 Nginx `proxy_pass` 和 GitHub variable `APP_PORT` 一致 |
| `UNIGATE_DB_URL` | 数据库连接地址 | 必填。支持 `jdbc:postgresql://` 前缀并自动转换为 pgx 格式，例如 `jdbc:postgresql://127.0.0.1:5432/unigate` |
| `UNIGATE_DB_USER` | 数据库用户 | 必填，例如 `unigate` |
| `UNIGATE_DB_PASSWORD` | 数据库密码 | 必填，与创建数据库时设置的密码一致；不要提交到仓库 |
| `UNIGATE_MASTER_KEY` | 主密钥，用于封装每个活动的数据密钥 | 必填，Base64 编码的 32 字节随机秘密。用 `openssl rand -base64 32` 生成；投入生产后不可更换，丢失即历史活动数据无法解密 |
| `UNIGATE_BOOTSTRAP_USERNAME` | 首次启动创建的管理员登录名 | 首次启动必填，模板示例为 `admin`。已存在账号不会在重启时被覆盖 |
| `UNIGATE_BOOTSTRAP_PASSWORD` | 首次管理员初始密码 | 首次启动必填，至少 12 位；首次登录强制改密，之后重启不会重置 |
| `UNIGATE_ALLOWED_ORIGIN` | 浏览器实际访问的 Origin | 必填，例如 `https://你的域名`。生产默认启用 Secure Cookie，通常不需要再设 `UNIGATE_COOKIE_SECURE` |
| `UNIGATE_KEY_DIRECTORY` | 活动数据密钥目录 | 生产必填，模板值 `/opt/unigate/keys`。程序写入密钥与删除墓碑，权限建议 `700`，不能随数据库备份回滚 |
| `UNIGATE_STORAGE_DIRECTORY` | 受管加密文件目录 | 生产必填，模板值 `/opt/unigate/artifacts`。必须位于非公开目录，不要放在网站根目录下 |

## 其他运行与测试变量

| 变量 | 作用 | 默认值 / 是否必填 |
|---|---|---|
| `UNIGATE_COOKIE_SECURE` | 是否给 Cookie 加 Secure | 生产默认开启，不需要设置；本地开发 HTTP 显式设为 `false` |
| `UNIGATE_RESET_PASSWORD_FOR` | 一次性重置指定账号的密码 | 仅重置时使用，配合 `--no-web`；生产由 `deploy/reset-admin.sh` 封装，平时不要配置 |
| `UNIGATE_TEST_DB_URL`、`UNIGATE_TEST_DB_USER`、`UNIGATE_TEST_DB_PASSWORD` | 集成测试专用数据库连接 | 仅测试使用；必须使用专用测试库。不设置时数据库集成测试会跳过，不算完整验收 |

## 环境文件写法与注意事项

- 使用 systemd 时，`unigate.env` 保持纯 `KEY=VALUE`，不要加 `export`。
- 使用宝塔部署（`DEPLOY_MODE=bt`）时，宝塔脚本以 `source` 加载该文件，必须在首行加 `set -a`、末行加 `set +a`，否则 Go 进程读不到密钥会启动失败。
- 改 `PORT` 时同步修改 Nginx `proxy_pass` 与部署变量 `APP_PORT`；改数据库密码时同步修改面板中的 PostgreSQL 用户密码。
- 首次部署前确认 `unigate.env` 已存在且权限为 `600`，否则服务会拒绝启动。

## 自动化部署的 GitHub 配置

这些不是后端环境变量，而是 `deploy.yml` 使用的 GitHub Secrets 和 Variables：

| 名称 | 类型 | 说明 |
|---|---|---|
| `SSH_HOST`、`SSH_PORT`、`SSH_USER`、`SSH_PRIVATE_KEY` | Secrets | 部署目标的 SSH 连接信息；`SSH_KNOWN_HOSTS` 可选 |
| `WEB_ROOT` | Variable | 前端站点根目录，默认 `/www/wwwroot/unigate` |
| `APP_PORT` | Variable | 健康检查端口，默认 `8090` |
| `DEPLOY_MODE` | Variable | `systemd` 或 `bt`；本项目服务器设为 `bt` |

完整部署流程见 [自己部署：最短路径](/help/operations/self-host)；密钥和备份的边界见 [备份、恢复与主密钥](/help/operations/backup-restore)。
