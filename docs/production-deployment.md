# 生产部署

## 参数

| 项目 | 值 |
| --- | --- |
| 访问地址 | `https://words.ai-video.site` |
| 应用、Compose、镜像名 | `word-learning` |
| 服务器目录 | `/opt/projects/word-learning` |
| SSH 用户及端口 | `ubuntu` / `22` |
| 内部监听 | `127.0.0.1:13004` → 容器 `3000` |
| 网络 | 现有 `1panel-network`，唯一别名 `word-learning-app` |
| 运行方式 | 一个 Next.js 容器同时提供学习端和 `/admin` 后台 |

当前通过域名 HTTPS 网站反向代理访问；13004 不对公网开放。

## 配置与数据

私密值只保存在服务器 `deploy/runtime.env`（600），从当前项目本地配置安全导入，不打印或提交。`NEXT_PUBLIC_APP_URL` 使用 `https://words.ai-video.site`，Dockerfile 构建默认值与 Compose 运行时值保持一致。Compose 的 `environment` 会覆盖 `runtime.env` 中的同名变量。变更域名需同步两处配置并重新构建和部署镜像，单改环境文件或重启容器不足以更新构建产物。此 HTTPS 配置同时使学习端和后台的会话 Cookie 启用 `Secure`。

沿用既有 `ai-words` 数据库。生产使用 `word_learning_app` 受限登录角色，无超级用户、建库、建角色和 DDL 权限。RLS 保持启用，仅按 `deploy/runtime-role.sql` 给该服务角色授权，不向匿名角色放开账号、会话或学习记录。使用应用账号时仍逐次验证终端用户和管理员权限。

`DATABASE_URL` 连接 Docker 内网 `postgresql`；只读挂载 `deploy/secrets/postgres-ca.pem` 到 `/run/secrets/postgres-ca.pem`。`DB_TLS_SERVERNAME=43.143.85.207` 校验证书明确身份，并保持 CA 验证。原本地 `.env` 不改成生产受限角色的凭据。

业务数据持久化于 PostgreSQL，封面及发音继续使用既有加载方式。没有需要挂载的本地业务目录。历史本地导入文件不放进镜像。

应用启动和发布不执行数据库迁移。初次整合保留既有数据结构；未来迁移须审阅、备份并使用独立运维凭据执行，再为新增表配置服务角色权限。

## 发布、验证与回滚

GitHub `production` 环境限制 `main`，保存 SSH 主机、端口、用户名、专用私钥、已信任主机指纹 5 项 secrets。构建使用非敏感数据库占位符，生产凭据不进入 CI 或镜像。

流程沿用部署手册：类型、Lint、单元检查 → linux/amd64 镜像 → config digest 标签 → gzip 归档 → SSH 直传 → 校验 SHA-256 和导入后 digest → Compose 健康检查。失败恢复上一个成功镜像。首次成功后，下一次版本更新才会生成上一版本记录。

`deploy/openresty-8084.conf` 为历史 IP/HTTP 代理模板。当前生产 HTTPS 站点应反向代理到 `127.0.0.1:13004`，保留公开域名的 Host、X-Forwarded-Host 和 HTTPS 的 X-Forwarded-Proto，覆盖来源 IP 转发头，清空伪造的 Cloudflare IP 头。上传限制为 32 MB，与后台 30 MB 文件上限匹配。发布后验证学习端和后台 HTTPS 登录及会话 Cookie 的 Secure、HttpOnly 属性。

```sh
cd /opt/projects/word-learning
export APP_IMAGE=$(cat deploy/current-image)
docker compose ps
docker compose logs --tail=50 app
# 修改 runtime.env 后重新创建容器
docker compose up -d --no-build --pull never --force-recreate --wait --wait-timeout 180 app
# 回滚（已有上一个成功版本时）
bash deploy/deploy.sh "$(cat deploy/previous-image)"
```

本地整合验证覆盖：注册和学习登录、学习账号不能访问后台、管理员 Cookie 和系统/普通管理员权限、后台录入与 JSON 导入、学习端即时读取、主题切换、手机及横屏布局。所有临时验证账号和词书都按本次唯一标识清理。

上线时检查工作流成功、容器 healthy、首页及后台登录、发音、权限和 Cookie、内部端口不对外开放，以及原有网站仍能访问。备份数据库、运行配置、CA 和发布历史；含密钥的备份需限制访问。
