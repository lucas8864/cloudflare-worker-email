# Cloudflare Worker Email

基于 Cloudflare Email Routing + Workers + D1 + R2 的网页版邮箱账户管理系统：多用户账户、邮箱地址管理、收信、转发、删除，以及通过 Resend 发信/回复。

## 功能

- Cloudflare Email Routing 将指定地址或域名 Catch-all 邮件交给 Worker。
- 使用 `postal-mime` 解析 MIME 邮件。
- 原始 `.eml` 保存到 R2。
- 邮件元数据、正文索引、附件索引保存到 D1。
- 附件单独保存到 R2。
- 网页版账户：用户名密码登录（PBKDF2 加盐哈希 + HttpOnly 会话 Cookie），首次用 `ADMIN_TOKEN` 初始化管理员。
- 管理员可查看和管理全部账户、全部邮箱地址、全部收件和全部发送记录；普通用户只能看到分配给自己的地址与邮件（服务端强制隔离，包括原始邮件/附件下载和删除）。
- 邮箱地址管理：创建/停用/删除、分配所属用户、设置转发；配置 Cloudflare API 后自动同步 Email Routing 规则。
- 邮件列表、搜索、详情、状态管理、删除（同时删 R2 原始邮件与附件）、原始邮件和附件下载。
- 写邮件/回复：通过 Resend API 发送，发送记录保存在 D1。
- 基础处理规则配置。
- `ADMIN_TOKEN` Bearer 仍可作为管理员 API 兜底凭证。

> 这是网页版邮箱管理，不提供 IMAP/POP3，也不能用 Outlook/手机邮件 App 登录；它不是完整 SMTP 邮件服务器。后台默认展示纯文本正文，HTML 邮件可在沙箱 iframe 中预览（脚本不执行、远程图片默认不加载），避免邮件内容带来的 XSS 风险。

## 环境要求

- Node.js 20+
- npm
- Cloudflare 账号
- 域名已接入 Cloudflare DNS
- Wrangler 4.113.0+（建议使用项目锁定版本）

## 1. 安装依赖

```bash
npm ci
```

## 2. 创建 D1 数据库

```bash
npx wrangler d1 create email-manager-db
```

命令会返回 `database_id`。将其填入 `wrangler.jsonc` 的 `d1_databases[0].database_id`，替换 `REPLACE_WITH_D1_DATABASE_ID`。

## 3. 创建 R2 Bucket

```bash
npx wrangler r2 bucket create email-manager-storage
```

## 4. 初始化数据库

本地开发数据库：

```bash
npx wrangler d1 migrations apply DB --local
```

线上数据库：

```bash
npx wrangler d1 migrations apply DB --remote
```

## 5. 配置邮件接收域名

编辑 `wrangler.jsonc`，在顶层添加 `addresses` 字段。只接收指定地址时：

```jsonc
"addresses": [
  "support@your-domain.com",
  "admin@your-domain.com"
]
```

需要接收该域名所有地址时，使用 Catch-all：

```jsonc
"addresses": [
  "*@your-domain.com"
]
```

不要在未确认域名和路由需求时直接启用 Catch-all。若已有 Email Routing 规则，先在 Cloudflare Dashboard 检查，避免规则冲突。

`addresses` 由 Wrangler 管理需要 Wrangler 4.113.0 或更新版本。若当前账号/区域暂不支持通过配置创建规则，可先从 `wrangler.jsonc` 删除 `addresses` 字段，再在 Dashboard 的 Email Routing 中创建“Send to a Worker”规则，目标选择本 Worker。

## 6. 设置管理员 Token

生成随机 Token（PowerShell）：

```powershell
$bytes = New-Object byte[] 32
[System.Security.Cryptography.RandomNumberGenerator]::Fill($bytes)
$token = [Convert]::ToHexString($bytes).ToLower()
$token
```

设置线上 Secret：

```bash
npx wrangler secret put ADMIN_TOKEN
```

将生成的随机 Token 粘贴到提示中。不要把 Token 写进 `wrangler.jsonc`、前端代码或 Git 仓库。

本地开发可复制 `.dev.vars.example` 为 `.dev.vars`，然后设置 `ADMIN_TOKEN`。

## 6.1 网页版账户初始化与可选密钥

部署并应用数据库迁移（包含 `migrations/0002_webmail.sql`）后，打开后台：

1. 首次访问会显示“首次初始化”，输入现有 `ADMIN_TOKEN`，创建第一个管理员账户（用户名 + 至少 8 位密码）。
2. 之后用用户名密码登录。管理员在“用户账户”里为其他人创建账户、停用/删除账户、重置密码；在“邮箱地址”里创建地址并分配给用户。管理员能看全部账户、全部地址、全部收件和全部发送记录；普通用户只能看自己的。
3. `ADMIN_TOKEN` 登录入口保留作管理员兜底，不要把 Token 发给普通用户。

可选密钥（按需设置，互不依赖）：

```bash
# 发信：先在 Resend 验证发件域名并按其提示配置 DKIM / SPF / DMARC DNS 记录
npx wrangler secret put RESEND_API_KEY

# 自动同步 Email Routing 规则：Token 需有目标 Zone 的 Email Routing Rules 写权限
npx wrangler secret put CF_API_TOKEN
npx wrangler secret put CF_ZONE_ID
```

- 未设置 `RESEND_API_KEY` 时，写邮件会返回明确的未配置错误，不会假装发送成功。
- 未设置 `CF_API_TOKEN` / `CF_ZONE_ID` 时，地址只保存在本地并标记“待手动配置路由”，需在 Cloudflare Email Routing 中手动创建 Send to a Worker 规则。
- 转发目标必须先在 Cloudflare Email Routing 中添加并验证（Destination addresses），未验证的地址转发会失败；转发失败不会影响邮件在系统内的保存。
- `wrangler.jsonc` 的 `WORKER_NAME` 必须与实际 Worker 名称一致，自动同步路由规则时用它作为目标 Worker。

## 7. 本地启动

```bash
npm run dev
```

打开 Wrangler 输出的本地地址。首次用 `.dev.vars` 里的 `ADMIN_TOKEN` 初始化管理员账户，之后用用户名密码登录。

本地发送模拟邮件（另开终端）：

```bash
curl --request POST "http://localhost:8787/cdn-cgi/local/email?from=sender@example.net&to=support@your-domain.com" --data-raw "From: Sender <sender@example.net>
To: support@your-domain.com
Subject: Worker Email Test
Message-ID: <worker-email-test-001@example.net>
MIME-Version: 1.0
Content-Type: text/plain; charset=UTF-8

This is a test email."
```

请将 `to` 替换为 `wrangler.jsonc` 中配置的实际接收地址。测试邮件至少包含唯一 `Message-ID`。

## 8. 部署

先确认 `wrangler.jsonc` 的 D1 ID、R2 名称、邮件地址均正确，然后：

```bash
npm run deploy
```

若此前没有部署过，部署后会获得 `workers.dev` URL。也可以之后绑定自定义域名。

## 9. 验证

```bash
curl "https://YOUR-WORKER.YOUR-SUBDOMAIN.workers.dev/api/health"
```

未带 Token 的 API 应返回 401：

```bash
curl -i "https://YOUR-WORKER.YOUR-SUBDOMAIN.workers.dev/api/stats"
```

带 Token 查询：

```bash
curl "https://YOUR-WORKER.YOUR-SUBDOMAIN.workers.dev/api/stats" -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

然后从外部邮箱向配置的域名地址发送一封测试邮件，在后台确认邮件、正文和附件均正常显示。

## 重要说明 / 当前 MVP 边界

1. 入站邮件由 Cloudflare Email Routing 触发 Worker 的 `email()` handler；`addresses` 只定义路由规则，不代替域名 DNS / Email Routing 的启用步骤。
2. 邮件原文和附件使用 R2；D1 保存元数据和正文。R2 与 D1 不具备跨服务事务，发生中断时需要人工检查孤立对象。
3. 相同 Message-ID 会去重索引，但重复邮件原文仍会保留在 R2，后续可增加清理任务。
4. 附件超过 `MAX_ATTACHMENT_BYTES` 时不保存附件，但原始邮件仍保留，邮件状态记为 partial。
5. 当前规则中的 `block` 只登记规则，不会拒绝已经进入 Worker 的邮件；不要把它理解为 SMTP 层拦截。
6. 邮件正文 HTML 不直接渲染。后续如需 HTML 预览，应增加严格的 HTML sanitizer 和隔离 iframe。
7. 认证为用户名密码（PBKDF2 加盐哈希）+ HttpOnly 会话 Cookie，`ADMIN_TOKEN` 为管理员兜底；失败鉴权有基础速率限制（每 IP 5 分钟 20 次，单 isolate 内存计数，仅作兜底）。正式使用前仍建议套 Cloudflare Access 或 WAF 速率限制规则，并加入审计和备份策略。
8. 发信依赖 Resend：发件域名未验证或 DKIM/SPF/DMARC 未配好时邮件可能被拒或进垃圾箱。转发依赖 Cloudflare 已验证目标地址。两者都不是 Cloudflare 原生完整邮箱服务。
9. 不要将本系统作为高保障邮箱服务或唯一邮件归档系统；上线前应完成备份与恢复演练。

## 目录

```text
src/
  index.ts
  api.ts
  auth.ts
  cloudflare.ts
  types.ts
  utils.ts
  email/handler.ts
public/
  index.html
  styles.css
  app.js
migrations/
  0001_init.sql
  0002_webmail.sql
  0003_auto_addresses.sql
  0004_p0_fixes.sql
  0005_settings.sql
  0006_security.sql
wrangler.jsonc
```

## GitHub Actions 自动部署

项目包含 `.github/workflows/deploy.yml`。将代码推送到 `main` 分支后，GitHub Actions 会安装依赖、运行 TypeScript 检查、应用 D1 迁移并执行 `wrangler deploy`。

在 GitHub 仓库的 **Settings → Secrets and variables → Actions → New repository secret** 中添加：

- `CLOUDFLARE_API_TOKEN`：Cloudflare API Token。建议使用自定义最小权限 Token，至少允许目标账号的 Workers Scripts 编辑、D1 编辑及 Worker 相关部署操作；如通过 Wrangler 管理 Email Routing 地址，还需相应 Email Routing 管理权限。
- `CLOUDFLARE_ACCOUNT_ID`：Cloudflare Account ID。

不要将 API Token 写入仓库文件。`ADMIN_TOKEN` 是 Worker 运行时密钥，首次部署后在本地运行 `npx wrangler secret put ADMIN_TOKEN` 设置；后续除非更换该密钥，无需每次部署。

如果 `addresses` 尚未在 `wrangler.jsonc` 中配置，邮件路由不会因为 Worker 部署而自动建立；请在 Cloudflare Email Routing 中创建 **Send to a Worker** 规则，或者在确认域名后把接收地址写入 Wrangler 顶层 `addresses`。
