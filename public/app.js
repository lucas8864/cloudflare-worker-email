(() => {
  const $ = (id) => document.getElementById(id);
  let token = sessionStorage.getItem("email_manager_token") || "";
  let me = null;
  let features = {};
  let addresses = [];
  let users = [];
  let selectedId = null;
  let toastTimer;

  const isAdmin = () => me && me.role === "admin";
  const mailbox = () => $("mailbox-switcher").value || "";

  function notify(message) {
    const el = $("toast");
    el.textContent = message;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 3200);
  }

  async function api(path, options = {}) {
    const response = await fetch(path, {
      ...options,
      credentials: "same-origin",
      headers: {
        ...(token ? { "authorization": `Bearer ${token}` } : {}),
        ...(options.body ? { "content-type": "application/json" } : {}),
        ...(options.headers || {})
      }
    });
    const type = response.headers.get("content-type") || "";
    if (!response.ok) {
      const data = type.includes("json") ? await response.json() : {};
      const error = new Error(data.error || `HTTP ${response.status}`);
      error.status = response.status;
      throw error;
    }
    return type.includes("json") ? response.json() : response;
  }

  function escapeText(value) {
    return String(value ?? "").replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[c]);
  }

  function fmtDate(value) {
    if (!value) return "时间未知";
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? value : d.toLocaleString();
  }

  function parseJsonList(value) {
    try { const parsed = JSON.parse(value || "[]"); return Array.isArray(parsed) ? parsed : []; }
    catch { return value ? [value] : []; }
  }


  // ---------- Presentation helpers ----------
  function senderName(value) {
    const raw = String(value || "").trim();
    const match = raw.match(/^"?([^"<]+?)"?\s*<[^>]+>$/);
    return (match ? match[1].trim() : raw) || "未知发件人";
  }
  function avatarHtml(name, large) {
    const label = senderName(name);
    let hash = 0;
    for (const ch of label.toLowerCase()) hash = (hash * 31 + ch.codePointAt(0)) >>> 0;
    const hue = hash % 360;
    const initial = [...label][0] || "?";
    return `<span class="avatar${large ? " lg" : ""}" aria-hidden="true" ` +
      `style="background:linear-gradient(180deg,hsl(${hue} 32% 42%),hsl(${hue} 36% 32%))">${escapeText(initial.toUpperCase())}</span>`;
  }
  function fmtTime(value) {
    if (!value) return "";
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return value;
    const now = new Date();
    const sameDay = d.toDateString() === now.toDateString();
    if (sameDay) return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false });
    if (d.getFullYear() === now.getFullYear())
      return d.toLocaleDateString([], { month: "numeric", day: "numeric" });
    return d.toLocaleDateString([], { year: "numeric", month: "numeric", day: "numeric" });
  }

  // Many senders ship HTML-only mail (no text/plain part). Derive readable
  // text from the HTML so the detail view is never blank.
  function htmlToText(html) {
    if (!html) return "";
    const doc = new DOMParser().parseFromString(html, "text/html");
    doc.querySelectorAll("script,style,head,title,meta,link").forEach((el) => el.remove());
    doc.querySelectorAll("br").forEach((el) => el.replaceWith("\n"));
    doc.querySelectorAll("p,div,tr,li,h1,h2,h3,h4,h5,h6,blockquote").forEach((el) => {
      el.append("\n");
    });
    return (doc.body ? doc.body.textContent : "")
      .replace(/[ \t]+\n/g, "\n")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
  }

  // ---------- Auth ----------
  function showLoginTab(tab) {
    document.querySelectorAll("[data-login-tab]").forEach((el) =>
      el.classList.toggle("active", el.dataset.loginTab === tab));
    $("login-form").classList.toggle("hidden", tab !== "account");
    $("bootstrap-form").classList.toggle("hidden", tab !== "bootstrap");
    $("token-form").classList.toggle("hidden", tab !== "token");
    $("login-error").textContent = "";
  }

  async function refreshMe() {
    const data = await api("/api/auth/me");
    features = data.features || {};
    me = data.authenticated ? data.user : null;
    $("bootstrap-tab").classList.toggle("hidden", !data.bootstrapRequired);
    if (data.bootstrapRequired && !me) showLoginTab("bootstrap");
    return data;
  }

  async function showApp() {
    $("login").classList.add("hidden");
    $("app").classList.remove("hidden");
    document.querySelectorAll(".admin-only").forEach((el) =>
      el.classList.toggle("hidden", !isAdmin()));
    $("current-user").innerHTML =
      `${avatarHtml(me.display_name || me.username)}<span class="who"><b>${escapeText(me.display_name || me.username)}</b>` +
      `<small>${isAdmin() ? "管理员" : "普通用户"}</small></span>`;
    $("address-hint").textContent = isAdmin()
      ? (features.routingSyncConfigured
          ? "管理员可管理全部地址。创建/停用/删除会自动同步 Cloudflare Email Routing 规则；转发目标必须先在 Cloudflare 中验证。"
          : "管理员可管理全部地址。未配置 CF_API_TOKEN / CF_ZONE_ID，地址只保存在本地（状态：待手动配置），需在 Cloudflare Email Routing 手动建 Send to a Worker 规则。转发目标必须先在 Cloudflare 中验证。")
      : "以下是分配给你的邮箱地址。需要新增或调整请联系管理员。";
    $("sent-hint").textContent = isAdmin()
      ? "管理员可查看全部用户的发送记录。"
      : "你发送的邮件记录。";
    if (!features.sendConfigured) {
      $("compose-hint").textContent =
        "发信尚未配置：管理员需在 Resend 验证域名并设置 RESEND_API_KEY 后才能发送，现在提交会返回明确错误。";
    }
    // Users first: address rows render an owner <select> from the user list,
    // and rendering before users load would silently unassign owners on save.
    if (isAdmin()) await loadUsers();
    await loadAddresses();
    await Promise.all([loadStats(), loadEmails()]);
  }

  async function logout() {
    try { await api("/api/auth/logout", { method: "POST" }); } catch { /* ignore */ }
    token = "";
    me = null;
    sessionStorage.removeItem("email_manager_token");
    $("app").classList.add("hidden");
    $("login").classList.remove("hidden");
    await refreshMe().catch(() => {});
  }

  // ---------- Mailbox switcher / addresses ----------
  function renderMailboxSwitcher() {
    const current = mailbox();
    const options = [`<option value="">${isAdmin() ? "全部邮箱" : "我的全部邮箱"}</option>`]
      .concat(addresses.map((a) =>
        `<option value="${escapeText(a.address)}">${escapeText(a.address)}${isAdmin() && a.owner_username ? `（${escapeText(a.owner_username)}）` : ""}</option>`));
    $("mailbox-switcher").innerHTML = options.join("");
    if ([...$("mailbox-switcher").options].some((o) => o.value === current)) {
      $("mailbox-switcher").value = current;
    }
    const fromOptions = addresses.filter((a) => a.enabled).map((a) =>
      `<option value="${escapeText(a.address)}">${escapeText(a.display_name ? `${a.display_name} <${a.address}>` : a.address)}</option>`);
    $("compose-from").innerHTML = fromOptions.join("") ||
      '<option value="">（暂无可用发件地址）</option>';
  }

  function routingLabel(a) {
    if (a.routing_status === "synced") return "路由已同步";
    if (a.routing_status === "error") return `路由同步失败：${a.routing_error || ""}`;
    return "待手动配置路由";
  }

  async function loadAddresses() {
    if (isAdmin() && users.length === 0) await loadUsers();
    const data = await api("/api/addresses");
    addresses = data.addresses;
    renderMailboxSwitcher();
    $("address-list").innerHTML = addresses.map((a) => `
      <div class="simple-row address-row" data-id="${escapeText(a.id)}">
        ${avatarHtml(a.display_name || a.address)}
        <div class="row-main">
          <span class="row-title"><b>${escapeText(a.address)}</b>
            <span class="pill ${a.enabled ? "ok" : ""}">${a.enabled ? "启用" : "停用"}</span>
            <span class="pill ${a.routing_status === "synced" ? "ok" : a.routing_status === "error" ? "err" : "warn"}">${escapeText(routingLabel(a))}</span>
          </span>
          <small>${[a.display_name, isAdmin() ? `所属：${a.owner_username || "未分配"}` : "",
            a.forward_to ? `转发到 ${a.forward_to}` : "", a.note].filter(Boolean).map(escapeText).join(" · ")}</small>
        </div>
        ${isAdmin() ? `<div class="row-actions">
          <select data-field="owner">
            <option value="">未分配</option>
            ${users.map((u) => `<option value="${escapeText(u.id)}" ${u.id === a.owner_user_id ? "selected" : ""}>${escapeText(u.username)}</option>`).join("")}
            ${a.owner_user_id && !users.some((u) => u.id === a.owner_user_id)
              ? `<option value="${escapeText(a.owner_user_id)}" selected>${escapeText(a.owner_username || "当前所属用户")}</option>` : ""}
          </select>
          <input data-field="forward" type="email" placeholder="转发到（可选）" value="${escapeText(a.forward_to || "")}">
          <button class="secondary" data-action="save">保存</button>
          <button class="secondary" data-action="toggle">${a.enabled ? "停用" : "启用"}</button>
          <button class="danger" data-action="delete">删除</button>
        </div>` : ""}
      </div>`).join("") || '<div class="empty">暂无邮箱地址</div>';

    $("address-list").querySelectorAll(".address-row").forEach((row) => {
      const id = row.dataset.id;
      const address = addresses.find((a) => a.id === id);
      row.querySelectorAll("[data-action]").forEach((button) => {
        button.addEventListener("click", async () => {
          try {
            if (button.dataset.action === "save") {
              const result = await api(`/api/addresses/${encodeURIComponent(id)}`, {
                method: "PATCH",
                body: JSON.stringify({
                  ownerUserId: row.querySelector('[data-field="owner"]').value || null,
                  forwardTo: row.querySelector('[data-field="forward"]').value.trim() || null
                })
              });
              notify(result.address.routing_status === "error"
                ? `已保存，但路由同步失败：${result.address.routing_error}` : "地址已更新");
            } else if (button.dataset.action === "toggle") {
              await api(`/api/addresses/${encodeURIComponent(id)}`, {
                method: "PATCH", body: JSON.stringify({ enabled: !address.enabled })
              });
              notify(address.enabled ? "地址已停用" : "地址已启用");
            } else if (button.dataset.action === "delete") {
              if (!confirm(`删除邮箱地址 ${address.address}？已有邮件不会被删除。`)) return;
              const result = await api(`/api/addresses/${encodeURIComponent(id)}`, { method: "DELETE" });
              notify(result.warning || "地址已删除");
            }
            await loadAddresses();
          } catch (e) { notify(e.message); }
        });
      });
    });
  }

  // ---------- Users (admin) ----------
  async function loadUsers() {
    if (!isAdmin()) return;
    const data = await api("/api/users");
    users = data.users;
    $("address-owner").innerHTML = '<option value="">未分配</option>' + users.map((u) =>
      `<option value="${escapeText(u.id)}">${escapeText(u.username)}${u.role === "admin" ? "（管理员）" : ""}</option>`).join("");
    $("user-list").innerHTML = users.map((u) => `
      <div class="simple-row" data-id="${escapeText(u.id)}">
        ${avatarHtml(u.display_name || u.username)}
        <div class="row-main">
          <span class="row-title"><b>${escapeText(u.display_name || u.username)}</b>
            <span class="pill ${u.role === "admin" ? "accent" : ""}">${u.role === "admin" ? "管理员" : "普通用户"}</span>
            <span class="pill ${u.enabled ? "ok" : "err"}">${u.enabled ? "启用" : "停用"}</span>
          </span>
          <small>@${escapeText(u.username)} · ${u.address_count} 个邮箱地址 · 创建于 ${escapeText(fmtDate(u.created_at))}</small>
        </div>
        <div class="row-actions">
          <button class="secondary" data-action="reset">重置密码</button>
          <button class="secondary" data-action="toggle">${u.enabled ? "停用" : "启用"}</button>
          <button class="secondary" data-action="role">${u.role === "admin" ? "降为普通用户" : "升为管理员"}</button>
          <button class="danger" data-action="delete">删除</button>
        </div>
      </div>`).join("") || '<div class="empty">暂无用户</div>';

    $("user-list").querySelectorAll(".simple-row").forEach((row) => {
      const id = row.dataset.id;
      const user = users.find((u) => u.id === id);
      row.querySelectorAll("[data-action]").forEach((button) => {
        button.addEventListener("click", async () => {
          try {
            if (button.dataset.action === "reset") {
              const password = prompt(`为 ${user.username} 设置新密码（至少 8 位）：`);
              if (!password) return;
              await api(`/api/users/${id}`, { method: "PATCH", body: JSON.stringify({ password }) });
              notify("密码已重置，该用户现有登录已失效");
            } else if (button.dataset.action === "toggle") {
              await api(`/api/users/${id}`, {
                method: "PATCH", body: JSON.stringify({ enabled: !user.enabled })
              });
              notify(user.enabled ? "账户已停用" : "账户已启用");
            } else if (button.dataset.action === "role") {
              await api(`/api/users/${id}`, {
                method: "PATCH",
                body: JSON.stringify({ role: user.role === "admin" ? "user" : "admin" })
              });
              notify("角色已更新");
            } else if (button.dataset.action === "delete") {
              if (!confirm(`删除账户 ${user.username}？其邮箱地址和邮件会保留并变为未分配。`)) return;
              await api(`/api/users/${id}`, { method: "DELETE" });
              notify("账户已删除");
            }
            await loadUsers(); await loadAddresses();
          } catch (e) { notify(e.message); }
        });
      });
    });
  }

  // ---------- Inbound mail ----------
  async function loadStats() {
    const params = new URLSearchParams();
    if (mailbox()) params.set("mailbox", mailbox());
    const data = await api(`/api/stats?${params}`);
    $("stat-total").textContent = data.total;
    $("stat-unread").textContent = data.unread;
    $("stat-today").textContent = data.today;
  }

  async function loadEmails() {
    const q = $("search").value.trim();
    const status = $("status-filter").value;
    const params = new URLSearchParams({ limit: "60" });
    if (q) params.set("q", q);
    if (status) params.set("status", status);
    if (mailbox()) params.set("mailbox", mailbox());
    const data = await api(`/api/emails?${params}`);
    const list = $("mail-list");
    if (!data.emails.length) {
      list.innerHTML = '<div class="empty">没有找到邮件</div>';
      $("mail-detail").innerHTML = '<div class="empty detail-empty">选择一封邮件查看详情</div>';
      selectedId = null;
      return;
    }
    list.innerHTML = data.emails.map((mail) => `
      <button class="mail-item ${selectedId === mail.id ? "selected" : ""} ${mail.status === "unread" ? "unread" : ""}" data-id="${escapeText(mail.id)}">
        ${avatarHtml(mail.header_from || mail.envelope_from)}
        <span class="mail-main">
          <span class="mail-from"><span class="sender">${mail.status === "unread" ? '<i class="unread-dot"></i>' : ""}${escapeText(senderName(mail.header_from || mail.envelope_from))}</span><small>${escapeText(fmtTime(mail.received_at))}</small></span>
          <span class="mail-subject">${escapeText(mail.subject || "(无主题)")}</span>
          <span class="mail-meta">${escapeText(mail.envelope_to)}</span>
        </span>
      </button>`).join("");
    list.querySelectorAll(".mail-item").forEach((button) => {
      button.addEventListener("click", () => openEmail(button.dataset.id).catch((e) => notify(e.message)));
    });
    if (!data.emails.some((mail) => mail.id === selectedId)) selectedId = null;
  }

  async function download(link) {
    const response = await api(link.getAttribute("href"));
    const blob = await response.blob();
    const objectUrl = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = objectUrl;
    a.download = link.dataset.filename || "message.eml";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(objectUrl);
  }

  async function openEmail(id) {
    selectedId = id;
    const data = await api(`/api/emails/${id}`);
    const e = data.email;
    const attachments = data.attachments || [];
    const textBody = e.text_body || htmlToText(e.html_body);
    const body = textBody || "(此邮件没有可显示的正文，可下载原始邮件查看。)";
    // Inline images are referenced as cid:<content-id> and stored as
    // attachments; swap them for data URLs so they render in the preview.
    let htmlBody = e.html_body || "";
    if (htmlBody.includes("cid:")) {
      for (const a of attachments) {
        if (!a.inline_content_id) continue;
        const cid = String(a.inline_content_id).replace(/^<|>$/g, "");
        if (!htmlBody.includes(`cid:${cid}`)) continue;
        try {
          const response = await fetch(`/api/attachments/${encodeURIComponent(a.id)}`, {
            credentials: "same-origin",
            headers: token ? { "authorization": `Bearer ${token}` } : {}
          });
          if (!response.ok) continue;
          const blob = await response.blob();
          const dataUrl = await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsDataURL(blob);
          });
          htmlBody = htmlBody.split(`cid:${cid}`).join(dataUrl);
        } catch { /* leave the cid reference; alt text still shows */ }
      }
    }
    const hasRemoteImages = /<img[^>]+src=["']https?:\/\//i.test(htmlBody);
    const buildPreview = (allowRemote) =>
      `<!doctype html><html><head><meta charset="utf-8">` +
      `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:${allowRemote ? " https: http:" : ""}; style-src 'unsafe-inline'">` +
      `<base target="_blank"><style>img{max-width:100%;height:auto}</style></head><body>${htmlBody}</body></html>`;
    const htmlPreview = e.html_body ? buildPreview(false) : "";
    $("mail-detail").innerHTML = `
      <div class="detail-head">
        <h3>${escapeText(e.subject || "(无主题)")}</h3>
        <div class="detail-sender">
          ${avatarHtml(e.header_from || e.envelope_from, true)}
          <div class="who"><b>${escapeText(senderName(e.header_from || e.envelope_from))}</b>
            <small>${escapeText(e.header_from || e.envelope_from)}</small></div>
          <time>${escapeText(fmtDate(e.received_at))}</time>
        </div>
        <dl class="detail-fields">
          <dt>收件人</dt><dd>${escapeText(e.envelope_to)}</dd>
          ${e.cc ? `<dt>抄送</dt><dd>${escapeText(e.cc)}</dd>` : ""}
          <dt>信封发件人</dt><dd>${escapeText(e.envelope_from)}</dd>
          ${e.processing_status !== "stored" ? `<dt>处理状态</dt><dd>${escapeText(e.processing_status)}${e.error_message ? `（${escapeText(e.error_message)}）` : ""}</dd>` : ""}
        </dl>
      </div>
      <div class="detail-actions">
        <button data-action="reply">回复</button>
        <button class="secondary" data-action="read">标记已读</button>
        <button class="secondary" data-action="unread">标记未读</button>
        <button class="secondary" data-action="archived">归档</button>
        <a class="attachment" href="/api/emails/${encodeURIComponent(id)}/raw" data-download data-filename="${escapeText(id)}.eml">下载原始邮件</a>
        <button class="danger" data-action="delete">删除</button>
      </div>
      <h4>附件（${attachments.length}）</h4>
      <div class="attachment-list">${attachments.map((a) =>
        `<a class="attachment" href="/api/attachments/${encodeURIComponent(a.id)}" data-download data-filename="${escapeText(a.filename)}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m21.4 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"/></svg><span class="fname">${escapeText(a.filename)}</span><span class="fsize">${Math.ceil(a.size_bytes / 1024)} KB</span></a>`
      ).join("") || '<span class="muted">无附件</span>'}</div>
      <h4>正文</h4>
      ${e.html_body ? `<div class="detail-actions">
        <button class="secondary" data-view-body="text">纯文本</button>
        <button class="secondary" data-view-body="html">HTML 预览</button>
        ${hasRemoteImages ? `<button class="secondary" id="load-remote-images">显示远程图片</button>` : ""}
      </div>` : ""}
      <div class="detail-body" id="detail-text">${escapeText(body)}</div>
      ${e.html_body ? `<iframe class="detail-html hidden" id="detail-html" sandbox="" referrerpolicy="no-referrer" srcdoc="${escapeText(htmlPreview)}"></iframe>` : ""}`;

    $("mail-detail").querySelectorAll("[data-action]").forEach((button) => {
      button.addEventListener("click", async () => {
        try {
          const action = button.dataset.action;
          if (action === "reply") {
            startReply(e);
            return;
          }
          if (action === "delete") {
            if (!confirm("删除这封邮件？原始邮件和附件也会从存储中删除，不能恢复。")) return;
            await api(`/api/emails/${id}`, { method: "DELETE" });
            selectedId = null;
            $("mail-detail").innerHTML = '<div class="empty detail-empty">选择一封邮件查看详情</div>';
            notify("邮件已删除");
            await Promise.all([loadStats(), loadEmails()]);
            return;
          }
          await api(`/api/emails/${id}/status`, {
            method: "PATCH", body: JSON.stringify({ status: action })
          });
          notify("邮件状态已更新");
          await Promise.all([loadStats(), loadEmails()]);
          await openEmail(id);
        } catch (err) { notify(err.message); }
      });
    });
    $("mail-detail").querySelectorAll("[data-view-body]").forEach((button) => {
      button.addEventListener("click", () => {
        const showHtml = button.dataset.viewBody === "html";
        $("detail-text").classList.toggle("hidden", showHtml);
        const frame = $("detail-html");
        if (frame) frame.classList.toggle("hidden", !showHtml);
      });
    });
    const remoteButton = $("load-remote-images");
    if (remoteButton) {
      remoteButton.addEventListener("click", () => {
        const frame = $("detail-html");
        if (frame) frame.srcdoc = buildPreview(true);
        remoteButton.remove();
        const htmlButton = $("mail-detail").querySelector('[data-view-body="html"]');
        if (htmlButton) htmlButton.click();
      });
    }
    // HTML-only mail: open straight into the rendered preview.
    if (!e.text_body && e.html_body) {
      const htmlButton = $("mail-detail").querySelector('[data-view-body="html"]');
      if (htmlButton) htmlButton.click();
    }
    $("mail-detail").querySelectorAll("[data-download]").forEach((link) => {
      link.addEventListener("click", (event) => {
        event.preventDefault();
        download(link).catch((e) => notify(e.message));
      });
    });
    $("mail-list").querySelectorAll(".mail-item").forEach((item) =>
      item.classList.toggle("selected", item.dataset.id === id));
  }

  function startReply(email) {
    switchView("compose");
    const fromSelect = $("compose-from");
    const own = addresses.find((a) =>
      a.address.toLowerCase() === email.envelope_to.toLowerCase() && a.enabled);
    if (own) fromSelect.value = own.address;
    const replyTo = parseJsonList(email.reply_to)[0];
    const target = (replyTo && replyTo.address) || email.header_from || email.envelope_from;
    $("compose-to").value = target || "";
    const subject = email.subject || "";
    $("compose-subject").value = /^re:/i.test(subject) ? subject : `Re: ${subject}`;
    $("compose-text").value =
      `\n\n---- 原邮件 ----\n发件人：${email.header_from || email.envelope_from}\n时间：${fmtDate(email.received_at)}\n\n${email.text_body || htmlToText(email.html_body)}`;
    $("compose-reply-id").value = email.id;
    $("compose-text").focus();
  }

  // ---------- Sent ----------
  async function loadSent() {
    const params = new URLSearchParams({ limit: "60" });
    if (mailbox()) params.set("mailbox", mailbox());
    const data = await api(`/api/sent?${params}`);
    $("sent-list").innerHTML = data.sent.map((s) => `
      <div class="simple-row">
        ${avatarHtml(s.from_address)}
        <div class="row-main">
          <span class="row-title"><b>${escapeText(s.subject)}</b>
            <span class="pill ${s.status === "sent" ? "ok" : "err"}">${s.status === "sent" ? "已发送" : "发送失败"}</span></span>
          <small>${escapeText(s.from_address)} → ${escapeText(parseJsonList(s.to_addresses).join(", "))}
          · ${escapeText(fmtDate(s.created_at))}${s.status === "sent" ? "" : ` · ${escapeText(s.error_message || "")}`}</small>
          ${s.text_body ? `<div class="sent-body">${escapeText(s.text_body)}</div>` : ""}
        </div>
      </div>`).join("") || '<div class="empty">暂无发送记录</div>';
  }

  // ---------- Rules (admin) ----------
  async function loadRules() {
    const data = await api("/api/rules");
    $("rule-list").innerHTML = data.rules.map((r) => `
      <div class="simple-row" data-id="${escapeText(r.id)}">
        <div class="row-main"><span class="row-title"><b>${escapeText(r.name)}</b>
          <span class="pill ${r.enabled ? "ok" : ""}">${r.enabled ? "启用" : "停用"}</span></span>
          <small>${escapeText(r.field)} ${escapeText(r.operator)} “${escapeText(r.value)}” → ${escapeText(r.action)}</small></div>
        <span class="row-actions">
        <button class="danger" data-action="delete">删除</button></span>
      </div>`).join("") || '<div class="empty">尚未创建规则</div>';
    $("rule-list").querySelectorAll("[data-action='delete']").forEach((button) => {
      button.addEventListener("click", async () => {
        try {
          await api(`/api/rules/${button.closest(".simple-row").dataset.id}`, { method: "DELETE" });
          notify("规则已删除");
          await loadRules();
        } catch (e) { notify(e.message); }
      });
    });
  }

  function switchView(view) {
    document.querySelectorAll(".view").forEach((el) => el.classList.add("hidden"));
    $(`view-${view}`).classList.remove("hidden");
    document.querySelectorAll(".nav").forEach((el) =>
      el.classList.toggle("active", el.dataset.view === view));
    $("page-title").textContent = ({
      inbox: "收件箱", compose: "写邮件", sent: "已发送",
      addresses: "邮箱地址", users: "用户账户", rules: "处理规则"
    })[view];
    if (view === "addresses") loadAddresses().catch((e) => notify(e.message));
    if (view === "users") loadUsers().then(loadAddresses).catch((e) => notify(e.message));
    if (view === "sent") loadSent().catch((e) => notify(e.message));
    if (view === "rules") loadRules().catch((e) => notify(e.message));
  }

  // ---------- Events ----------
  document.querySelectorAll("[data-login-tab]").forEach((tab) =>
    tab.addEventListener("click", () => showLoginTab(tab.dataset.loginTab)));

  $("login-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    try {
      token = "";
      sessionStorage.removeItem("email_manager_token");
      await api("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({
          username: $("login-username").value.trim(),
          password: $("login-password").value
        })
      });
      await refreshMe();
      $("login-error").textContent = "";
      await showApp();
    } catch (error) { $("login-error").textContent = error.message; }
  });

  $("bootstrap-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    try {
      await api("/api/auth/bootstrap", {
        method: "POST",
        body: JSON.stringify({
          adminToken: $("bootstrap-token").value.trim(),
          username: $("bootstrap-username").value.trim(),
          displayName: $("bootstrap-display").value.trim(),
          password: $("bootstrap-password").value
        })
      });
      await refreshMe();
      $("login-error").textContent = "";
      await showApp();
      notify("管理员账户已创建");
    } catch (error) { $("login-error").textContent = error.message; }
  });

  $("token-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    token = $("token").value.trim();
    try {
      await refreshMe();
      if (!me) throw new Error("ADMIN_TOKEN 不正确");
      sessionStorage.setItem("email_manager_token", token);
      $("login-error").textContent = "";
      await showApp();
    } catch (error) {
      token = "";
      $("login-error").textContent = error.message;
    }
  });

  $("logout").addEventListener("click", () => logout());
  $("refresh").addEventListener("click", async () => {
    try {
      if (isAdmin()) await loadUsers();
      await loadAddresses();
      await Promise.all([loadStats(), loadEmails()]);
      notify("已刷新");
    } catch (e) { notify(e.message); }
  });
  document.querySelectorAll(".nav").forEach((button) =>
    button.addEventListener("click", () => switchView(button.dataset.view)));
  $("mailbox-switcher").addEventListener("change", () => {
    selectedId = null;
    Promise.all([loadStats(), loadEmails()]).catch((e) => notify(e.message));
  });

  let searchTimer;
  $("search").addEventListener("input", () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => loadEmails().catch((e) => notify(e.message)), 350);
  });
  $("status-filter").addEventListener("change", () =>
    loadEmails().catch((e) => notify(e.message)));

  $("compose-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const submitButton = $("compose-form").querySelector('button[type="submit"]');
    if (submitButton.disabled) return;
    submitButton.disabled = true;
    const originalLabel = submitButton.textContent;
    submitButton.textContent = "发送中…";
    try {
      await api("/api/send", {
        method: "POST",
        body: JSON.stringify({
          fromAddress: $("compose-from").value,
          to: $("compose-to").value,
          cc: $("compose-cc").value,
          subject: $("compose-subject").value,
          text: $("compose-text").value,
          replyToEmailId: $("compose-reply-id").value || undefined
        })
      });
      $("compose-form").reset();
      $("compose-reply-id").value = "";
      renderMailboxSwitcher();
      notify("邮件已发送");
      switchView("sent");
    } catch (e) { notify(e.message); }
    finally {
      submitButton.disabled = false;
      submitButton.textContent = originalLabel;
    }
  });

  $("address-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    try {
      const result = await api("/api/addresses", {
        method: "POST",
        body: JSON.stringify({
          address: $("address-input").value,
          displayName: $("address-display").value,
          ownerUserId: $("address-owner").value || null,
          forwardTo: $("address-forward").value.trim() || null,
          note: $("address-note").value
        })
      });
      $("address-form").reset();
      await loadAddresses();
      notify(result.address.routing_status === "synced"
        ? "邮箱地址已创建，路由已同步"
        : `邮箱地址已保存（${result.address.routing_error || "待手动配置路由"}）`);
    } catch (e) { notify(e.message); }
  });

  $("user-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    try {
      await api("/api/users", {
        method: "POST",
        body: JSON.stringify({
          username: $("user-username").value.trim(),
          displayName: $("user-display").value.trim(),
          password: $("user-password").value,
          role: $("user-role").value
        })
      });
      $("user-form").reset();
      await loadUsers(); await loadAddresses();
      notify("账户已创建");
    } catch (e) { notify(e.message); }
  });

  $("rule-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    try {
      await api("/api/rules", {
        method: "POST",
        body: JSON.stringify({
          name: $("rule-name").value, field: $("rule-field").value,
          operator: $("rule-operator").value, value: $("rule-value").value,
          action: $("rule-action").value
        })
      });
      $("rule-form").reset();
      await loadRules();
      notify("规则已创建");
    } catch (e) { notify(e.message); }
  });

  refreshMe()
    .then(async (data) => { if (data.authenticated) await showApp(); })
    .catch(() => { token = ""; sessionStorage.removeItem("email_manager_token"); });
})();
