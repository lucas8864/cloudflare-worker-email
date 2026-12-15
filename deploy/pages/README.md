# Pages 部署（高级模式 `_worker.js`）

把完整后台界面 + `/api` 跑在 Cloudflare Pages 域名下。打包时 `src/pages.ts`（只导出 `fetch`，复用 Worker 的 API 与静态资源处理）会被 esbuild 打成单文件 `_worker.js`，与 `public/` 静态文件一起放在 Pages 包根目录；`_worker.js` 处理所有请求，`/api/*` 走应用逻辑，其余经 `env.ASSETS` 返回静态文件。

**限制（重要）**：Pages 的 `_worker.js` 不支持 `email()` 收信 handler，收信仍需一个 Worker 作为 Email Routing 的 **Send to a Worker** 目标。推荐把本应用同时按 Worker 方式部署（共用同一 D1/R2），Worker 负责收信，Pages 域名负责后台访问；也可以只部署一个最小转发 Worker 收信。

## 步骤

1. 先按 Worker 方式建好 D1、R2、迁移和收信 Worker（见仓库 README / `deploy/worker/README.md`）。
2. 打包：`npm ci && npm run package`，得到 `dist/cloudflare-worker-email-pages.zip`。
3. 部署（二选一）：
   - Dashboard：Workers & Pages → Create → Pages → Upload assets，上传该 zip（`_worker.js` 必须在 zip 根目录）。
   - 命令行：先把 `deploy/pages/wrangler.toml` 里的 `database_id` 改成你的 D1 ID，再 `npx wrangler pages deploy dist/pkg-pages --config deploy/pages/wrangler.toml`。
4. 绑定与密钥（Dashboard 上传时在 Pages 项目 Settings 里设置；命令行部署时绑定读 `wrangler.toml`，密钥仍需单独设置）：
   - D1 绑定名 `DB` → 与 Worker 相同的数据库；R2 绑定名 `MAIL_BUCKET` → 与 Worker 相同的 bucket。
   - 环境变量/密钥：`ADMIN_TOKEN` 必填；可选 `RESEND_API_KEY`、`CF_API_TOKEN`、`CF_ZONE_ID`。命令行：`npx wrangler pages secret put ADMIN_TOKEN --project-name cloudflare-worker-email-pages`。
5. 打开 Pages 域名，用管理员令牌初始化或用户名密码登录验证。
