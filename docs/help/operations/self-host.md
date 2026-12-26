---
title: 自己部署：最短路径
order: 1
summary: 从服务器、数据库到 Nginx，把 UniGate 启动起来的最短步骤。
---
这一篇把 UniGate 跑起来的最短路径：一台 Linux 服务器、一个 PostgreSQL 数据库、Nginx 和同源 HTTPS。后端是 Go 静态单二进制，服务器上不需要 Java、Node 或 Maven 运行时；构建阶段才需要 Go 工具链（版本以 `backend/go.mod` 的 `go` 指令为准）、Node.js 22.12+ 和 pnpm 12。2 核 2G 的机器足够运行后端，常驻内存约 50MB。

> 以下步骤与 `docs/deployment.md` 一致。使用 GitHub Actions 自动部署时，推送 `main` 后由流水线完成构建、上传和切换，仍要先完成服务器初始化。

## 1. 创建运行用户与目录

以 root 或具备 sudo 权限的用户登录：

```bash
useradd -r -s /usr/sbin/nologin unigate
mkdir -p /opt/unigate/{releases,current,keys,artifacts,backups}
chown unigate:unigate /opt/unigate/keys /opt/unigate/artifacts
chmod 700 /opt/unigate/keys
```

`keys/` 保存活动数据密钥，`artifacts/` 保存受管加密文件；这两个目录不能放在公开的网站根目录下。

## 2. 准备 PostgreSQL

安装 PostgreSQL 13 或更高版本，创建数据库 `unigate` 并设置强密码，保持数据库只监听本机 `127.0.0.1:5432`，安全组不要对公网开放 5432。把库名、用户和密码填进下一步的环境文件。

如果改用 Docker 运行数据库，把仓库的 `deploy/docker-compose.yml` 复制到 `/opt/unigate/`，在同目录创建 `.env` 提供 `UNIGATE_DB_PASSWORD`；部署脚本检测到这个文件才会走 Docker 分支。

## 3. 填写环境文件

```bash
cp deploy/unigate.env.example /opt/unigate/unigate.env
vi /opt/unigate/unigate.env
chmod 600 /opt/unigate/unigate.env
```

至少确认这些项：

- `PORT`：模板为 8090；也要让 Nginx 的 `proxy_pass` 指向同一端口。
- `UNIGATE_DB_URL`、`UNIGATE_DB_USER`、`UNIGATE_DB_PASSWORD`：与数据库一致，支持 `jdbc:postgresql://` 前缀并自动转换。
- `UNIGATE_MASTER_KEY`：用 `openssl rand -base64 32` 生成，离线抄录一份；投入生产后不可更换。
- `UNIGATE_BOOTSTRAP_USERNAME`、`UNIGATE_BOOTSTRAP_PASSWORD`：首次启动创建管理员，密码至少 12 位；首次登录强制改密，之后重启不会覆盖已有账号。
- `UNIGATE_ALLOWED_ORIGIN`：浏览器实际访问地址，例如 `https://你的域名`。
- `UNIGATE_KEY_DIRECTORY`、`UNIGATE_STORAGE_DIRECTORY`：默认 `/opt/unigate/keys` 与 `/opt/unigate/artifacts`，不要随数据库备份回滚。

服务启动前这个文件必须存在。使用宝塔（`DEPLOY_MODE=bt`）时，脚本以 source 加载环境文件，需要在首行加 `set -a`、末行加 `set +a`；systemd 模式保持纯 `KEY=VALUE`。

## 4. 构建并放置产物

```bash
# 前端静态产物，输出到 frontend/dist
pnpm --dir frontend install --frozen-lockfile
pnpm --dir frontend run build

# 在 backend 目录交叉编译 Linux amd64 静态二进制
cd backend
CGO_ENABLED=0 GOOS=linux GOARCH=amd64 go build -o unigate ./cmd/unigate
```

把 `frontend/dist` 的内容放到 Nginx 站点根目录（模板为 `/www/wwwroot/unigate`）；把编译出的 `unigate` 放到 `/opt/unigate/current/unigate`，用 systemd（模板 `deploy/unigate.service`）或宝塔的 Go 项目管理进程。进程启动时会自动执行内嵌 SQL 迁移，迁移记录在 `ug_schema_migration`。

## 5. 配置 Nginx 与 HTTPS

把域名解析到服务器，申请受信任的 HTTPS 证书（宝塔面板可申请 Let's Encrypt，自动续期）。用 `deploy/nginx-unigate.conf` 的 server 块替换域名、证书路径和根目录后保存，确认 `/api/` 反向代理到 `127.0.0.1:8090`、`client_max_body_size 12m`、SPA 回退到 `index.html` 都存在，然后执行：

```bash
nginx -t && systemctl reload nginx
```

没有受信任 HTTPS 时，手机相机扫码和 Secure Cookie 都不能正常工作；公网裸 IP 也不适用。

## 6. 验收与首次登录

```bash
curl -I https://<你的域名>/                       # 期望 200
curl -o /dev/null -w '%{http_code}\n' https://<你的域名>/api/v1/   # 404 或 401 表示后端已连通
```

浏览器打开站点，用 `UNIGATE_BOOTSTRAP_USERNAME` 和 `UNIGATE_BOOTSTRAP_PASSWORD` 登录，按提示修改密码后重新登录，再创建第一场活动。最后用真机实际走一遍报名和扫码。配置项逐项说明见 [配置项一览](/help/operations/environment)，Nginx 细节见 [Nginx 与 HTTPS](/help/operations/nginx-https)。
