---
title: Nginx 与 HTTPS
order: 3
summary: Nginx 托管前端并反代 /api，配置受信任 HTTPS 证书。
---
生产环境由 Nginx 对外提供 HTTPS：`/` 返回前端静态产物并支持单页应用回退，`/api/` 原样转发到本机后端。浏览器要求相机扫码和 Secure Cookie 都运行在受信任的 HTTPS 下，公网裸 IP 不可用。

## 站点配置模板

把 `deploy/nginx-unigate.conf` 的 server 块替换域名、证书路径和根目录后使用：

```nginx
server {
    listen 80;
    listen 443 ssl http2;
    server_name unigate.example.com;

    ssl_certificate     /www/server/panel/vhost/cert/unigate.example.com/fullchain.pem;
    ssl_certificate_key /www/server/panel/vhost/cert/unigate.example.com/privkey.pem;
    ssl_session_cache shared:SSL:10m;
    ssl_protocols TLSv1.2 TLSv1.3;

    if ($scheme = http) { return 301 https://$host$request_uri; }

    root /www/wwwroot/unigate;
    index index.html;

    client_max_body_size 12m;

    location /api/ {
        proxy_pass http://127.0.0.1:8090;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_read_timeout 60s;
        add_header Cache-Control "no-store" always;
    }

    location /assets/ {
        expires 30d;
        add_header Cache-Control "public, immutable";
    }

    location / {
        try_files $uri $uri/ /index.html;
    }
    location = /index.html {
        add_header Cache-Control "no-cache";
    }
}
```

## 关键配置说明

| 配置 | 作用与注意点 |
|---|---|
| 443 与证书 | 用受信任证书（例如面板申请 Let's Encrypt，自动续期）；证书路径按实际服务器改；只开 TLS 1.2 和 1.3 |
| 80 跳转到 443 | 所有 HTTP 请求 301 到 HTTPS，保证 Secure Cookie 和扫码相机可用 |
| `root` 与 `try_files` | 根目录指向前端构建产物，例如 `/www/wwwroot/unigate`；未匹配到静态文件的路径回退 `index.html`，由前端路由接管 |
| `client_max_body_size 12m` | 名单导入上传上限，略高于后端 multipart 上限；后端单文件限制仍是 10MiB，超过会在后端被拒绝 |
| `location /api/` | 反代到 `127.0.0.1:8090`，不要重写路径；端口必须与 `unigate.env` 的 `PORT` 一致（模板为 8090） |
| 反代请求头 | 传 `Host`、`X-Real-IP`、`X-Forwarded-For`、`X-Forwarded-Proto`，后端据此识别原始协议和来源 |
| 缓存策略 | 私密接口加 `Cache-Control: no-store`；带指纹的 `/assets/` 可长缓存；`index.html` 不缓存，避免升级后加载旧页面 |

## HTTPS 与来源校验

- 把 `UNIGATE_ALLOWED_ORIGIN` 设为浏览器实际访问的 HTTPS 源，例如 `https://你的域名`，不要带路径。生产默认使用 Secure Cookie。
- 不要通过 IP、内网地址或 http 访问后把这些地址发给参与者；报名链接前缀为「站点对外地址」，在「站点与品牌」填写。
- 飞书或腾讯文档 OAuth 回调是一个 HTTPS 地址，注册的回调地址需与站点实际地址一致，并且回调路径固定为 `/api/v1/integration/connection/callback`。

## 修改与检查

1. 申请并确认证书已生效，把域名解析到服务器。
2. 用模板配置替换站点 server 块，修改域名、证书路径和根目录。
3. 运行 `nginx -t` 检查语法，再执行 `systemctl reload nginx`。
4. 验证首页 `curl -I https://<域名>/` 返回 200，`https://<域名>/api/v1/` 返回 404 或 401 表示后端已连通。

> **提示**：在宝塔面板里使用“反向代理”等功能会重写配置文件，与模板冲突。统一用配置文件管理；面板重新生成配置后要检查 `/api/`、上传上限和 SPA 回退是否仍在。

部署步骤见 [自己部署：最短路径](/help/operations/self-host)，环境变量见 [配置项一览](/help/operations/environment)。
