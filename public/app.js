(() => {
  const $ = (id) => document.getElementById(id);
  let token = sessionStorage.getItem("email_manager_token") || "";
  let selectedId = null;
  let toastTimer;

  function notify(message) {
    const el = $("toast");
    el.textContent = message;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
  }

  async function api(path, options = {}) {
    const response = await fetch(path, {
      ...options,
      headers: {
        "authorization": `Bearer ${token}`,
        ...(options.body ? { "content-type": "application/json" } : {}),
        ...(options.headers || {})
      }
    });
    if (response.status === 401) {
      logout();
      throw new Error("访问令牌无效或已过期");
    }
    const type = response.headers.get("content-type") || "";
    if (!response.ok) {
      const data = type.includes("json") ? await response.json() : {};
      throw new Error(data.error || `HTTP ${response.status}`);
    }
    return type.includes("json") ? response.json() : response;
  }

  function logout() {
    token = "";
    sessionStorage.removeItem("email_manager_token");
    $("app").classList.add("hidden");
    $("login").classList.remove("hidden");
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

  async function loadStats() {
    const data = await api("/api/stats");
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
    const data = await api(`/api/emails?${params}`);
    const list = $("mail-list");
    if (!data.emails.length) {
      list.innerHTML = '<div class="empty">没有找到邮件</div>';
      $("mail-detail").innerHTML = '<div class="empty detail-empty">选择一封邮件查看详情</div>';
      selectedId = null;
      return;
    }
    list.innerHTML = data.emails.map((mail) => `
      <button class="mail-item ${selectedId === mail.id ? "selected" : ""}" data-id="${escapeText(mail.id)}">
        <div class="mail-from"><span>${mail.status === "unread" ? '<i class="unread-dot"></i>' : ""}${escapeText(mail.header_from || mail.envelope_from)}</span><small>${escapeText(fmtDate(mail.received_at))}</small></div>
        <div class="mail-subject">${escapeText(mail.subject || "(无主题)")}</div>
        <div class="mail-meta">收件：${escapeText(mail.envelope_to)}</div>
      </button>`).join("");
    list.querySelectorAll(".mail-item").forEach((button) => {
      button.addEventListener("click", () => openEmail(button.dataset.id));
    });
    if (selectedId && data.emails.some((mail) => mail.id === selectedId)) {
      // Keep the current detail selection.
    } else {
      selectedId = null;
    }
  }

  async function openEmail(id) {
    selectedId = id;
    const data = await api(`/api/emails/${id}`);
    const e = data.email;
    const attachments = data.attachments || [];
    const body = e.text_body || "(此邮件没有可显示的纯文本正文。为安全起见，后台不直接执行邮件 HTML。)";
    $("mail-detail").innerHTML = `
      <div class="detail-head">
        <div class="eyebrow">MESSAGE DETAIL</div>
        <h3>${escapeText(e.subject || "(无主题)")}</h3>
        <div class="detail-fields">
          <div>发件人：<b>${escapeText(e.header_from || e.envelope_from)}</b></div>
          <div>信封发件人：<b>${escapeText(e.envelope_from)}</b></div>
          <div>收件人：<b>${escapeText(e.envelope_to)}</b></div>
          <div>抄送：<b>${escapeText(e.cc || "无")}</b></div>
          <div>接收时间：<b>${escapeText(fmtDate(e.received_at))}</b></div>
        </div>
      </div>
      <div class="detail-actions">
        <button data-action="read">标记已读</button>
        <button class="secondary" data-action="unread">标记未读</button>
        <button class="secondary" data-action="archived">归档</button>
        <a class="attachment" href="/api/emails/${encodeURIComponent(id)}/raw" data-download>下载原始邮件</a>
      </div>
      <h4>附件（${attachments.length}）</h4>
      <div class="attachment-list">${attachments.map(a => `<a class="attachment" href="/api/attachments/${encodeURIComponent(a.id)}" data-download>${escapeText(a.filename)} · ${Math.ceil(a.size_bytes / 1024)} KB</a>`).join("") || '<span class="muted">无附件</span>'}</div>
      <h4>纯文本正文</h4>
      <div class="detail-body">${escapeText(body)}</div>`;
    $("mail-detail").querySelectorAll("[data-action]").forEach((button) => {
      button.addEventListener("click", async () => {
        await api(`/api/emails/${id}/status`, {
          method: "PATCH", body: JSON.stringify({ status: button.dataset.action })
        });
        notify("邮件状态已更新");
        await Promise.all([loadStats(), loadEmails()]);
        await openEmail(id);
      });
    });
    $("mail-detail").querySelectorAll("[data-download]").forEach((link) => {
      link.addEventListener("click", async (event) => {
        event.preventDefault();
        const response = await api(link.getAttribute("href"));
        const blob = await response.blob();
        const objectUrl = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = objectUrl;
        a.download = decodeURIComponent(link.textContent.trim().split(" · ")[0]) || "message.eml";
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(objectUrl);
      });
    });
    $("mail-list").querySelectorAll(".mail-item").forEach((item) => item.classList.toggle("selected", item.dataset.id === id));
  }

  async function loadAddresses() {
    const data = await api("/api/addresses");
    $("address-list").innerHTML = data.addresses.map(a =>
      `<div class="simple-row"><span>${escapeText(a.address)} <small>${escapeText(a.note || "")}</small></span><small>${a.enabled ? "启用" : "停用"}</small></div>`
    ).join("") || '<div class="empty">尚未登记邮箱地址</div>';
  }

  async function loadRules() {
    const data = await api("/api/rules");
    $("rule-list").innerHTML = data.rules.map(r =>
      `<div class="simple-row"><span><b>${escapeText(r.name)}</b><br><small>${escapeText(r.field)} ${escapeText(r.operator)} “${escapeText(r.value)}” → ${escapeText(r.action)}</small></span><small>${r.enabled ? "启用" : "停用"}</small></div>`
    ).join("") || '<div class="empty">尚未创建规则</div>';
  }

  async function showApp() {
    $("login").classList.add("hidden");
    $("app").classList.remove("hidden");
    await Promise.all([loadStats(), loadEmails()]);
  }

  function switchView(view) {
    document.querySelectorAll(".view").forEach(el => el.classList.add("hidden"));
    $(`view-${view}`).classList.remove("hidden");
    document.querySelectorAll(".nav").forEach(el => el.classList.toggle("active", el.dataset.view === view));
    $("page-title").textContent = ({ inbox: "收件箱", addresses: "邮箱地址", rules: "处理规则" })[view];
    if (view === "addresses") loadAddresses().catch(e => notify(e.message));
    if (view === "rules") loadRules().catch(e => notify(e.message));
  }

  $("login-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    token = $("token").value.trim();
    try {
      await api("/api/stats");
      sessionStorage.setItem("email_manager_token", token);
      $("login-error").textContent = "";
      await showApp();
    } catch (error) {
      $("login-error").textContent = error.message;
    }
  });

  $("logout").addEventListener("click", logout);
  $("refresh").addEventListener("click", async () => {
    try { await Promise.all([loadStats(), loadEmails()]); notify("已刷新"); }
    catch (e) { notify(e.message); }
  });
  document.querySelectorAll(".nav").forEach(button => button.addEventListener("click", () => switchView(button.dataset.view)));
  let searchTimer;
  $("search").addEventListener("input", () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => loadEmails().catch(e => notify(e.message)), 350);
  });
  $("status-filter").addEventListener("change", () => loadEmails().catch(e => notify(e.message)));

  $("address-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    try {
      await api("/api/addresses", { method: "POST", body: JSON.stringify({
        address: $("address-input").value, note: $("address-note").value
      }) });
      $("address-form").reset();
      await loadAddresses();
      notify("邮箱地址已登记");
    } catch (e) { notify(e.message); }
  });

  $("rule-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    try {
      await api("/api/rules", { method: "POST", body: JSON.stringify({
        name: $("rule-name").value, field: $("rule-field").value,
        operator: $("rule-operator").value, value: $("rule-value").value,
        action: $("rule-action").value
      }) });
      $("rule-form").reset();
      await loadRules();
      notify("规则已创建");
    } catch (e) { notify(e.message); }
  });

  if (token) {
    api("/api/stats").then(showApp).catch(() => {
      token = "";
      sessionStorage.removeItem("email_manager_token");
    });
  }
})();
