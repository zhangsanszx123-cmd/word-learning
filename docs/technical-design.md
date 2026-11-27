# 单 Next.js 应用设计

根 `app/layout.tsx` 提供唯一文档壳、字体和全局样式。`app/(study)` 保留学习 URL，`app/admin` 提供后台命名空间。路由感知的 `RouteArea` 确定当前主题，CSS 只匹配根区域；避免历史页面、预取内容或跨区域弹窗使主题相互覆盖。

统一使用 Next.js 16.4、React 19、Tailwind 4、Drizzle 0.45 和 postgres.js 4。原学习端 Radix 与后台 Base UI 组件分别保留命名空间，公共类型和工具复用。学习端 HSL 主题变量转换为完整 CSS 颜色，后台样式仅在当前后台区域生效。

`lib/db/index.ts` 提供一个连接池与 Drizzle 实例。`lib/drizzle.ts`、后台兼容导出只转发该实例，不另建连接。学习端原始 SQL 的日期参数使用 ISO 字符串，兼容 Drizzle 为共享 postgres.js 客户端配置的时间序列化行为。

`db/schema.ts` 合并词书、单词、学习进度和两类身份表。单词内容保留原始 JSON，在展示边界规范化，导入不会丢失未知的嵌套字段。数据库原有 ID、表名、数据和历史迁移记录均保留。本次不执行业务表结构迁移。

学习会话继续使用 `wordflow_session`；管理员使用 `lexi_admin_session`，Path 为 `/admin`。两者验证各自的数据库会话与账号，管理员写操作仍逐次验证角色、状态和资源。Cookie 的 Secure 标记遵循明确配置的公开地址；无公开地址时生产默认启用 Secure。

生产使用独立受限数据库角色。既有表启用 RLS，因此 `deploy/runtime-role.sql` 仅为该服务角色添加表访问策略，不修改匿名角色的策略或权限。服务角色不是终端用户身份；所有用户级权限仍由应用服务端校验，不假定直接 SQL 自带用户上下文。

新增统一基线 SQL 为显式运维操作准备；已应用的学习进度迁移保持原字节。应用不在请求中自动建表，CI 不持有生产数据库凭据，也不执行迁移。
