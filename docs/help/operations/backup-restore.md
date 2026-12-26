---
title: 备份、恢复与主密钥
order: 4
summary: 数据库备份恢复，以及主密钥和密钥目录为何不能回滚。
---
UniGate 的数据分成几处：PostgreSQL 保存业务记录；主密钥在环境变量 `UNIGATE_MASTER_KEY` 里；每个活动的数据密钥放在 `UNIGATE_KEY_DIRECTORY`（模板为 `/opt/unigate/keys`）；受管加密文件放在 `UNIGATE_STORAGE_DIRECTORY`（模板为 `/opt/unigate/artifacts`）。它们要分别保护，不能当成一个整体回滚。

## 数据库备份

部署指南给了一份每日备份示例。先确认 `pg_dump` 路径：

```bash
command -v pg_dump || ls -d /www/server/pgsql*/bin /www/server/postgresql*/bin 2>/dev/null
```

确认后写入 `/etc/cron.d/unigate-backup`（路径按实际修改）：

```bash
0 3 * * * root . /opt/unigate/unigate.env && PGPASSWORD="$UNIGATE_DB_PASSWORD" /www/server/pgsql/bin/pg_dump -h 127.0.0.1 -U "$UNIGATE_DB_USER" "${UNIGATE_DB_URL##*/}" | gzip > /opt/unigate/backups/db-$(date +\%F).sql.gz && find /opt/unigate/backups -name 'db-*.sql.gz' -mtime +14 -delete
```

备份产物在 `/opt/unigate/backups/`，保留 14 天。请自行把备份转存到异地并确认文件非零、能解压。

## 恢复数据库

恢复只恢复数据库，不要动密钥目录和主密钥。步骤如下：

```bash
# 1. 停应用，避免恢复期间写入
systemctl stop unigate

# 2. 在数据库面板删除 unigate 库，再创建同名空库（或使用 psql 完成）

# 3. 导入备份
. /opt/unigate/unigate.env
gunzip -c /opt/unigate/backups/db-2026-10-22.sql.gz \
  | PGPASSWORD="$UNIGATE_DB_PASSWORD" /www/server/pgsql/bin/psql -h 127.0.0.1 -U "$UNIGATE_DB_USER" "${UNIGATE_DB_URL##*/}"

# 4. 启动并检查日志
systemctl start unigate
journalctl -u unigate -n 30 --no-pager
```

如果启用了 Docker 数据库，备份和恢复也要对 Docker 里的 PostgreSQL 执行；具体命令按你的容器配置调整。

## 三条铁律

1. **`UNIGATE_MASTER_KEY` 必须保持稳定**：它是 Base64 编码的 32 字节秘密，封装每个活动的数据密钥。一旦投入生产不可更换；丢失或改错等于全部历史活动数据无法解密。请离线抄录一份并妥善保管。
2. **绝不把密钥目录和删除墓碑跟着旧数据库回滚**：`UNIGATE_KEY_DIRECTORY` 里保存每个活动的数据密钥和 `.revoked` 删除墓碑，数据库不保存明文数据密钥。恢复旧数据库时如果也换成旧密钥目录，已被清理删除的活动可能重新可解密、看起来“复活”。恢复只恢复数据库，保留最新的密钥目录和删除依据。
3. **恢复后先用隔离环境验证再开放服务**：确认登录正常、旧活动数据可解密、已删除活动仍然不可访问，再让用户开始使用。`UNIGATE_STORAGE_DIRECTORY` 里的受管文件不随数据库恢复，也不要放进网站公开目录。

## 备份与清理的关系

到期清理会清理受管明细、暂存、导出文件等，并在报告中单独列出「备份覆盖」。在部署方提供备份覆盖证据之前，备份覆盖范围会保持失败或未验证状态，不会把“数据库里删了”说成所有备份副本已删除。已下载给接收方的文件、已发出的邮件和第三方平台数据由交付约定负责，见 [留存与清理](/help/features/retention)。

另外，恢复旧库前请核对最新清理状态；即使恢复了较早的备份，只要保留当前主密钥和删除墓碑，已删除活动仍无法被访问。完成恢复后记得确认新产生的数据会继续被下一次备份覆盖。
