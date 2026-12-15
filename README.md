# Cloudflare Worker Email

基于 Cloudflare Email Routing + Workers + D1 + R2 的网页版邮箱账户管理系统。不是完整邮件服务器：不提供 IMAP/POP3，不能用 Outlook/手机邮件 App 登录。

## 功能

- **收信**：Email Routing（指定地址或 Catch-all）把邮件交给 Worker，解析后原始 `.eml` 和附件存 R2，元数据/正文/附件索引存 D1；新收件地址自动登记到地址列表；同 Message-ID 按收件人去重。
- **账户**：用户名密码登录（加盐哈希 + HttpOnly 会话），首次用管理员令牌初始化管理员；管理员可管理全部账户、地址和邮件，普通用户只能看自己名下的（服务端隔离）。
- **地址管理**：创建/停用/删除地址、分配所属用户、设置转发到外部邮箱；配置 Cloudflare API 后自动同步 Email Routing 规则。
- **写信**：通过 Resend 发信/回复（需验证发件域名），发送记录可查，有发信限流。
- **邮件管理**：搜索、状态筛选、分页加载更多；选中即已读；批量已读/未读/归档/垃圾邮件/删除/转移到其他地址；删除进回收站可恢复，超过 30 天自动彻底清理；原始邮件和附件可下载。
- **正文显示**：HTML 邮件沙箱预览（脚本不执行），内嵌和远程图片自动加载，可切纯文本。
- **设置中心**：站点名、公告、自动登记与限流等系统配置（管理员）；主题、强调色、背景、密度、字号等外观（每用户）。
- **移动端**：底部导航、全屏邮件详情、30 秒自动刷新。
- **安全**：拒收名单（SMTP 层拒绝）、未知收件人每日上限、CSRF 防护、安全响应头、登录失败限流；管理员令牌可作 API 兜底凭证。

## 部署方式一：Worker（推荐，完整功能）

单个 Worker 同时承担收信、`/api` 和前端。需要 Node.js 20+、Cloudflare 账号、域名已接入 Cloudflare DNS。

```bash
npm ci
npx wrangler login
npx wrangler d1 create email-manager-db        # 把返回的 database_id 填入 wrangler.jsonc
npx wrangler r2 bucket create email-manager-storage
npx wrangler d1 migrations apply DB --remote
npx wrangler secret put ADMIN_TOKEN            # 管理员令牌，随机长字符串，勿写进仓库
npx wrangler deploy
```

然后在 Cloudflare Dashboard → 域名 → Email → Email Routing 启用路由，添加规则（指定地址或 Catch-all），动作选 **Send to a Worker**，目标选本 Worker。打开 Worker 地址，用管理员令牌完成首次初始化，之后用用户名密码登录。

可选密钥：`RESEND_API_KEY`（发信，先在 Resend 验证域名并配 DKIM/SPF/DMARC）、`CF_API_TOKEN` + `CF_ZONE_ID`（自动同步路由规则，Token 需目标 Zone 的 Email Routing Rules 写权限）。转发目标须先在 Email Routing 的 Destination addresses 中验证。

推送到 `main` 也可自动部署：仓库已含 GitHub Actions（类型检查 → D1 迁移 → `wrangler deploy`），需在仓库 Secrets 设置 `CLOUDFLARE_API_TOKEN` 和 `CLOUDFLARE_ACCOUNT_ID`。

## 部署方式二：Pages 前端 + Worker 后端

Pages 不能跑收信的 `email()` handler，所以 Pages 只托管前端静态页，`/api` 由 `deploy/pages/_worker.js` 反向代理到已部署的 Worker；收信、数据库、发信仍全部由 Worker 承担。**必须先按方式一部署好 Worker。**

```bash
npm run package   # 生成 dist/cloudflare-worker-email-pages.zip（前端 + _worker.js）
```

把该 zip 上传到 Cloudflare Pages（Create project → Upload assets），或用 Wrangler：

```bash
unzip dist/cloudflare-worker-email-pages.zip -d dist/pages && npx wrangler pages deploy dist/pages --project-name cloudflare-worker-email-pages
```

然后在 Pages 项目 Settings → Environment variables 设置：

- `WORKER_ORIGIN` = Worker 地址，如 `https://cloudflare-worker-email.<你的子域>.workers.dev`

未设置时 `/api` 返回 503 提示。设置后重新部署一次 Pages 即可通过 Pages 域名使用完整界面。

`npm run package` 同时生成 `dist/cloudflare-worker-email-worker.zip`（方式一的完整部署包，解压后按上面命令部署，内含 `DEPLOY.md`）。

## 本地开发

```bash
npm ci
cp .dev.vars.example .dev.vars   # 设置本地 ADMIN_TOKEN
npx wrangler d1 migrations apply DB --local
npm run dev
```

## 说明

- 附件超过 `MAX_ATTACHMENT_BYTES`（默认 15MB）时不保存附件，原始邮件仍保留，状态记为 partial。
- R2 与 D1 无跨服务事务，中断时可能留孤立对象，需人工检查。
- 不要作为高保障邮箱或唯一归档；上线前做好备份。正式使用建议再套 Cloudflare Access 或 WAF 限流。

## 目录

```text
src/            Worker 后端（收信 handler、API、认证、设置、回收站清理）
public/         前端静态页
migrations/     D1 迁移 0001–0008
deploy/worker/  Worker 部署说明
deploy/pages/   Pages 前端代理（_worker.js + wrangler.toml）
scripts/        打包脚本（npm run package）
wrangler.jsonc  Worker 配置（D1/R2 绑定、静态资源）
```
