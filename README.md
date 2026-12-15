# Cloudflare Worker Email

**用你自己的域名，搭一个属于自己的邮箱系统。**

基于 Cloudflare Email Routing + Workers + D1 + R2，零服务器、零运维成本：收信、发信、账户管理、垃圾邮件、回收站，一应俱全。打开网页就能用，手机上也顺手。

> 适合个人域名邮箱、小团队共享邮箱、网站通知邮件归档。网页版管理，不提供 IMAP/POP3。

## 为什么用它

- **自己的域名，自己的数据**：`hello@你的域名`、`support@你的域名` 想开多少开多少，邮件存在你自己的 Cloudflare 账户里。
- **Catch-all 全收**：域名下任意地址的邮件都能收到，新地址自动登记，不漏一封。
- **多人共用，互不干扰**：给家人或同事开账户，每人只看自己名下的邮箱；管理员一览全部账户、地址和邮件。
- **能收也能发**：接入 Resend 后可直接写信、回复，带发信限流，保护域名信誉。
- **管理不费劲**：搜索、批量已读/归档/删除/转移、垃圾邮件、回收站（误删可恢复，30 天自动清理）。
- **好看好用**：深色高级界面，主题、强调色、背景都能换；HTML 邮件和图片直接显示；移动端底部导航、全屏阅读、自动刷新。
- **安全省心**：拒收名单在 SMTP 层拦截、未知收件人限额、登录限流、CSRF 防护。

## 快速开始（Worker 部署，推荐）

准备：Node.js 20+、Cloudflare 账号、一个已接入 Cloudflare DNS 的域名。

```bash
npm ci
npx wrangler login
npx wrangler d1 create email-manager-db        # 把返回的 database_id 填入 wrangler.jsonc
npx wrangler r2 bucket create email-manager-storage
npx wrangler d1 migrations apply DB --remote
npx wrangler secret put ADMIN_TOKEN            # 管理员令牌，随机长字符串
npx wrangler deploy
```

部署后到 Cloudflare Dashboard → 你的域名 → Email → Email Routing 启用路由，添加规则（指定地址或 Catch-all），动作选 **Send to a Worker**，目标选本 Worker。打开 Worker 地址，用管理员令牌创建管理员账户，之后用用户名密码登录即可。

想发信：在 Resend 验证发件域名后设置 `RESEND_API_KEY`。想让后台建地址时自动同步路由规则：设置 `CF_API_TOKEN` + `CF_ZONE_ID`。

也可以推送到 `main` 自动部署：仓库已含 GitHub Actions，在仓库 Secrets 设置 `CLOUDFLARE_API_TOKEN` 和 `CLOUDFLARE_ACCOUNT_ID` 即可。

不想拉整个仓库，也可以只用单文件 `deploy/worker/_worker.js`（界面已内嵌，收信、后台、接口全在里面）部署一个 Worker；仍需绑定 D1（`DB`）、R2（`MAIL_BUCKET`）、设置 `ADMIN_TOKEN` 并执行数据库迁移。

## Pages 部署（可选）

想用 Pages 域名访问后台：部署包含 `deploy/pages/_worker.js` 的 Pages 包，在 Pages 项目里绑定与 Worker 相同的 D1（`DB`）和 R2（`MAIL_BUCKET`），设置 `ADMIN_TOKEN`。细节见 `deploy/pages/README.md`。

注意：Pages 不能收信，收信仍由 Worker 承担（与上面同一个应用即可，共用同一套数据）。

## 本地体验

```bash
npm ci
cp .dev.vars.example .dev.vars   # 设置本地 ADMIN_TOKEN
npx wrangler d1 migrations apply DB --local
npm run dev
```

## 温馨提示

- 附件超过 15MB（`MAX_ATTACHMENT_BYTES` 可调）时不保存附件，原始邮件仍保留。
- 重要邮件请另行备份，不要把它当作唯一归档。
- 正式使用建议再套一层 Cloudflare Access 或 WAF 限流。
