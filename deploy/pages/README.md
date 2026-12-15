# Pages 部署（高级模式 `_worker.js`）

把完整后台界面 + `/api` 跑在 Cloudflare Pages 域名下，`_worker.js` 在部署包根目录处理全部请求。

**限制（重要）**：Pages 的 `_worker.js` 不支持 `email()` 收信，收信仍需一个 Worker 作为 Email Routing 的 **Send to a Worker** 目标。推荐把本应用同时按 Worker 方式部署（共用同一 D1/R2），Worker 负责收信，Pages 域名负责后台访问。

## 步骤

1. 先按 Worker 方式建好 D1、R2、迁移和收信 Worker（见仓库 README / `deploy/worker/README.md`）。
2. 部署 Pages 包（二选一）：
   - Dashboard：Workers & Pages → Create → Pages → Upload assets，上传包含 `_worker.js` 的部署包（`_worker.js` 必须在包根目录）。
   - 命令行：把 `deploy/pages/wrangler.toml` 里的 `database_id` 改成你的 D1 ID，再运行 `npx wrangler pages deploy <部署包目录> --config deploy/pages/wrangler.toml`。
3. 绑定与密钥（Dashboard 上传时在 Pages 项目 Settings 里设置；命令行部署时绑定读 `wrangler.toml`，密钥仍需单独设置）：
   - D1 绑定名 `DB` → 与 Worker 相同的数据库；R2 绑定名 `MAIL_BUCKET` → 与 Worker 相同的 bucket。
   - 环境变量/密钥：`ADMIN_TOKEN` 必填；可选 `RESEND_API_KEY`、`CF_API_TOKEN`、`CF_ZONE_ID`。命令行：`npx wrangler pages secret put ADMIN_TOKEN --project-name cloudflare-worker-email-pages`。
4. 打开 Pages 域名，用管理员令牌初始化或用户名密码登录验证。
