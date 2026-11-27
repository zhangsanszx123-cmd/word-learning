# 词序 Lexi / WordFlow

一个 Next.js App Router 应用，同时提供单词学习和管理后台。根目录统一安装依赖、启动、构建和部署，不再分别运行两个 Next.js 服务。

## 运行

```sh
pnpm install
cp .env.example .env
# 在本地 .env 中配置数据库连接及 CA，私密值不要提交
pnpm dev
```

| 地址 | 功能 |
| --- | --- |
| `/` | 已发布词书目录、最近学习 |
| `/books/[bookId]/learn` | 单词学习和发音 |
| `/words/[wordId]` | 完整释义 |
| `/login`、`/register`、`/me` | 学习账号及个人页面 |
| `/admin` | 管理后台入口 |
| `/admin/signin` | 管理员登录 |
| `/admin/signup` | 仅无管理员时可初始化首个系统管理员 |
| `/admin/books` | 词书维护、JSON/JSONL 单词导入 |
| `/admin/users` | 系统管理员维护管理员账号 |

学习账号和管理员账号分别验证，原有账号数据保留。管理员使用限定于 `/admin` 的独立 Cookie，不能用学习账号获得管理权限；旧后台会话需重新登录。词书和单词使用同一份数据库模型，后台修改后会使学习页面缓存失效。

## 项目结构

- `app/(study)/`：学习端页面；`app/admin/`：后台页面与操作。
- `components/`：学习端和公共组件；`components/admin/`：后台组件。
- `lib/db/`：唯一运行时连接池；`db/schema.ts`：统一数据模型。
- `lib/auth.ts`、`lib/admin/auth.ts`：相互独立的账号权限验证。
- `db/migrations/`：版本化 SQL；`db/history/admin/`：原后台迁移历史。
- `docs/`：需求、整合设计和生产部署说明。

本机原有 `frontend/`、`admin-nextjs/` 目录仅作为备份保留，已从根项目的 Git、类型检查、Lint、Tailwind 扫描和 Docker 构建中排除，不参与运行，也不会上传。原始词库导入文件和私密环境文件留在本机。

## 验证与数据库

```sh
pnpm typecheck
pnpm lint
pnpm test
pnpm build
```

`pnpm test:e2e` 需要本机 Chrome、已启动服务和数据库，会创建并清理仅属于本次测试的临时学习账号、管理员和词书。默认访问 `http://127.0.0.1:3185`，可用 `TEST_BASE_URL` 指定地址。

已有数据库无需因本次框架整合而重建。应用启动和 CI 不执行迁移，也不自动建表。`pnpm db:migrate:status` 仅查询迁移状态；`pnpm db:migrate` 必须由操作人员审阅后使用运维凭据执行。`0000_unified_baseline.sql` 用于兼容初始化，既有 `0001_learning_progress.sql` 的内容与校验保持不变。不要对已有数据执行 `db push` 或重置命令。

生产地址和发布、权限配置、回滚方式见 [生产部署说明](docs/production-deployment.md)。
