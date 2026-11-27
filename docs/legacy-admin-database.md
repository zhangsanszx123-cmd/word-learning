# 数据库迁移记录

2026-11-21：从 Supabase PostgreSQL 17 迁移到 `.env` 指向的 PostgreSQL 18。

- 迁移范围：public 的 10 张表及 drizzle.__drizzle_migrations，包含数据、自增序列、约束、索引、RLS 设置、函数和触发器。
- 未迁移 Supabase 平台内部 schema、角色、授权或扩展；当前业务对象不依赖这些扩展。
- 旧库仅执行读取及 pg_dump；新库在确认没有业务对象后，使用 pg_restore 单事务导入。
- 跳过目标库已存在的 public schema 的创建和注释，保留目标库角色拥有权。
- 全量逐行摘要、序列状态及结构核对结果：`.data/database-migration/verification.json`。
- PostgreSQL 18 将 NOT NULL 单独记入 pg_constraint；校验通过列的 is_nullable 比较该属性，其余约束单独比较。

## 本地文件

以下文件位于被 Git 忽略的 `.data` 目录，备份包含账户密码哈希和会话信息，请妥善保管：

- `.data/database-migration/supabase.dump`：迁移前的业务库备份。
- `.data/database-migration/archive-list.txt`：备份目录。
- `.data/database-migration/restore-list.txt`：本次恢复目录。
- `.data/database-migration/verification.json`：迁移校验报告。

## 脚本

在 admin-nextjs 目录下执行：

```powershell
node --env-file=.env scripts/verify-database-copy.mjs
```

该校验会读取 `.env` 中注释的旧 DATABASE_URL 和当前生效的 DATABASE_URL。业务开始向新库写入后，两库出现差异是正常的。

`backup-supabase.mjs` 和 `restore-database.mjs` 保留用于审阅本次操作：备份拒绝覆盖已有文件，恢复拒绝对非空目标库执行。不要对正在使用的新库重新导入。

前后端均使用 DATABASE_URL，并通过 DB_CA_CERT 校验证书。部署到另一台机器时，需将证书放到该机器并更新路径；重启应用以加载配置。

工具使用 PostgreSQL 官方下载页所指向的 EDB 二进制发行包：
https://www.postgresql.org/download/windows/
https://www.enterprisedb.com/download-postgresql-binaries
