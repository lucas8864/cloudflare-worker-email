# Cloudflare Worker Email

基于 Cloudflare Email Routing + Workers + D1 + R2 的轻量邮件接收和 Web 管理系统。

## 功能

- Cloudflare Email Routing 将指定地址或域名 Catch-all 邮件交给 Worker。
- 使用 `postal-mime` 解析 MIME 邮件。
- 原始 `.eml` 保存到 R2。
- 邮件元数据、正文索引、附件索引保存到 D1。
- 附件单独保存到 R2。
- 管理后台支持邮件列表、搜索、详情、状态管理、原始邮件和附件下载。
- 地址登记、基础规则配置。
- API 使用 `ADMIN_TOKEN` Bearer Token 保护。

> 当前版本是收件管理系统，不提供 IMAP/POP3，也不实现完整 SMTP 邮件服务器。后台暂时只展示纯文本正文，不直接执行邮件 HTML，避免邮件内容带来的 XSS 风险。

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

## 7. 本地启动

```bash
npm run dev
```

打开 Wrangler 输出的本地地址。输入管理员 Token 登录。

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
7. 管理后台采用单管理员 Token 的 MVP 认证，API 只允许同源跨域请求，失败鉴权有基础速率限制（每 IP 5 分钟 20 次，单 isolate 内存计数，仅作兜底）。正式使用前仍应套 Cloudflare Access 或 WAF 速率限制规则，并加入审计和备份策略。
8. 不要将本系统作为高保障邮箱服务或唯一邮件归档系统；上线前应完成备份与恢复演练。

## 目录

```text
src/
  index.ts
  api.ts
  types.ts
  utils.ts
  email/handler.ts
public/
  index.html
  styles.css
  app.js
migrations/
  0001_init.sql
wrangler.jsonc
```

## GitHub Actions 自动部署

项目包含 `.github/workflows/deploy.yml`。将代码推送到 `main` 分支后，GitHub Actions 会安装依赖、运行 TypeScript 检查、应用 D1 迁移并执行 `wrangler deploy`。

在 GitHub 仓库的 **Settings → Secrets and variables → Actions → New repository secret** 中添加：

- `CLOUDFLARE_API_TOKEN`：Cloudflare API Token。建议使用自定义最小权限 Token，至少允许目标账号的 Workers Scripts 编辑、D1 编辑及 Worker 相关部署操作；如通过 Wrangler 管理 Email Routing 地址，还需相应 Email Routing 管理权限。
- `CLOUDFLARE_ACCOUNT_ID`：Cloudflare Account ID。

不要将 API Token 写入仓库文件。`ADMIN_TOKEN` 是 Worker 运行时密钥，首次部署后在本地运行 `npx wrangler secret put ADMIN_TOKEN` 设置；后续除非更换该密钥，无需每次部署。

如果 `addresses` 尚未在 `wrangler.jsonc` 中配置，邮件路由不会因为 Worker 部署而自动建立；请在 Cloudflare Email Routing 中创建 **Send to a Worker** 规则，或者在确认域名后把接收地址写入 Wrangler 顶层 `addresses`。
