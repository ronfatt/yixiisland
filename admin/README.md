# RMS Games 管理中心

独立部署的多游戏运营后台。不会把管理界面嵌入游戏，也不收集后台页面访问数据。

## 运行与部署

- 本地：仓库根目录运行 `npm run dev:admin`（5191端口）。
- 构建：`npm run build:admin`。独立项目的 Root Directory 为 `admin`，Build 为 `npm run build`，Output 为 `dist`，Node24。
- 后台项目：`rms-games-admin`（`prj_EuGkCSaeQUhL3cVy4URz8N558e0Q`）。先推送GitHub main，再由Git连接构建。
- 服务端环境变量：`SUPABASE_URL`、`SUPABASE_PUBLISHABLE_KEY`、`VERCEL_ANALYTICS_TOKEN`。可选 `VERCEL_ANALYTICS_TEAM_ID`；默认使用现有团队。没有令牌时访问图表明确显示未连接，不伪造零值。
- 保留部署平台默认访问保护。所有私有数据仍需要有效会员登录与数据库管理授权。

## 授权

管理员必须先成为实际会员，再由可信数据库操作者按其准确 `auth.users.id` 写入私有 `game_admin_private.operators` 表。绝不按邮箱后缀、客户端 `user_metadata` 或前端标记自动授权。不要把个人邮箱、密码、令牌写进代码或迁移。

所有后台RPC检查私有授权、账号状态及有效 `auth.sessions`。普通会员和匿名请求被拒绝；前端只使用公共客户端键与管理员自己的会话，不使用service_role。查看会员列表、详情和问答会写入私有审计日志。不会返回密码哈希、刷新令牌或其他认证凭证。

初版仅提供读取，不提供删除会员、改密码或批量导出。

## 数据与游戏扩展

- `game_admin_private.games`：游戏登记、站点、访问统计项目ID、数据adapter。
- `memberships`：按游戏划分的注册记录；现有会员已回填，新注册由触发器加入。`example.invalid` 测试账号默认不计入概览，可在会员列表勾选查看。
- 当前adapter `yixi`读取现有会员档案、进度与问答，不改变原会员RLS与乐观修订校验。
- 新游戏先登记到 `games`，再接入明确的会员来源/adapter与统计项目。共享同一Auth的新游戏需同步调整注册关联逻辑，不能把所有账号无条件计入每个游戏。不同数据库的游戏应通过独立的受控服务端adapter接入，不向客户端分发管理密钥。

访问统计使用官方Web Analytics API的时段总浏览量/独立访客，不把每日独立访客相加。访问趋势按UTC，会员注册趋势按马来西亚自然日，界面分别注明。历史访问无法追溯补采。

## 检查

- `node --test scripts/test-admin-api.js`（在仓库根目录）检查API认证、授权项目allowlist、缺配置/上游错误、统计总量及URL脱敏。
- `scripts/test-admin-security.sql` 在事务内验证匿名/普通会员/伪造metadata/失效会话/撤销管理员均被拒绝，临时授权和审计写入最后回滚。
- `node scripts/verify-admin.js` 使用虚构资料和模拟接口验证完整界面；截图数字是测试值，不代表真实流量。

安全扫描中5个 `authenticated_security_definer_function_executable` 提示对应刻意开放给登录角色的管理RPC；它们在执行任何资料查询前调用私有管理员/session校验。这是受审查的跨会员管理通道，不是给普通会员的读取权限。相关权限与绕过测试已通过。

## 使用习惯

「使用习惯」按时段查看11个环节的匿名参与人数、次数、核心完成次数、人均次数与常见可见停留区间。参与人数使用每个环节 started 事件的时段独立访客，不能跨环节相加；匿名访客不等于注册会员数。人均次数不是个人留存率或满意度。每次打开环节只完成一次，重新打开才算新的一次参与。隐藏页面暂停计时，关闭/切换环节或离开页面归入时长区间；异常退出可能缺少结束事件，因此时长仅代表已收到的结束记录。

事件只允许固定环节ID、动作阶段、时长区间和完成状态，不发送会员ID、姓名、邮箱、生日、问题或回答。不会新增会员追踪标识或行为档案。SDK只在生产环境采集，统计从这次部署后开始；浏览器拦截和统计处理延迟会影响显示。

`npm test` 包含计数去重、可见时间、隐私字段白名单、前后端目录一致性、聚合口径与API权限测试。`node scripts/verify-engagement.js` 使用虚构会员和模拟接口验证游戏实际操作；`node scripts/verify-admin.js` 覆盖习惯页桌面/手机布局，截图中的数字为测试值。
