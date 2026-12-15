# Worker 部署包（推荐，完整功能）

Worker 包就是仓库根目录本身：`wrangler.jsonc` + `src/` + `public/` + `migrations/` + `package.json`。
单个 Worker 同时承担收信（`email()`）、`/api` 和静态前端，配合 D1（元数据/正文）与 R2（原始邮件/附件）。

## 部署命令汇总

```bash
npm ci
npx wrangler login
npx wrangler d1 create email-manager-db        # 把返回的 database_id 填入 wrangler.jsonc
npx wrangler r2 bucket create email-manager-storage
npx wrangler d1 migrations apply DB --remote
npx wrangler secret put ADMIN_TOKEN            # 管理员令牌，随机长字符串
npx wrangler deploy
```

可选密钥：`RESEND_API_KEY`（发信）、`CF_API_TOKEN` + `CF_ZONE_ID`（自动同步 Email Routing 规则）。

## 收信配置

Cloudflare Dashboard → 你的域名 → Email → Email Routing：启用后添加规则
（指定地址或 Catch-all），动作选 **Send to a Worker**，目标选本 Worker。
部署后打开 Worker 地址，用管理员令牌首次初始化管理员账户，之后用用户名密码登录。

也可以用打包脚本生成 zip：`npm run package` → `dist/cloudflare-worker-email-worker.zip`，
解压后在该目录执行上面的命令即可。
