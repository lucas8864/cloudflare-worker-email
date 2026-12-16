(() => {
  const $ = (id) => document.getElementById(id);
  sessionStorage.removeItem("email_manager_token");
  let me = null;
  let features = {};
  let addresses = [];
  let users = [];
  let selectedId = null;
  const checkedIds = new Set();
  let mailCursor = null;
  let listAppended = false;
  let pollTimer = null;
  let currentView = "inbox";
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
      `style="--avatar-hue:${hue}">${escapeText(initial.toUpperCase())}</span>`;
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
    startPolling();
  }

  // Gentle auto-refresh: every 30s while the tab is visible and the inbox
  // is showing. Skips the list if the user paged deeper with load-more so
  // their place is not reset; stats still update.
  function startPolling() {
    if (pollTimer) return;
    const tick = async () => {
      if (!me || document.hidden || !["inbox","spam","trash"].includes(currentView)) return;
      try {
        await loadStats();
        if (!listAppended) await loadEmails();
      } catch { /* transient; next tick retries */ }
    };
    pollTimer = setInterval(tick, 30000);
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) tick();
    });
  }

  async function logout() {
    try { await api("/api/auth/logout", { method: "POST" }); } catch { /* ignore */ }
    token = "";
    me = null;
    // Clear in-memory data AND rendered DOM so a different account signing
    // in on the same page cannot see the previous (possibly admin)
    // session's mail detail, sent records, settings or drafts. Hiding the
    // views is not enough: several views only re-render after a fetch, so
    // stale admin DOM would flash (or, for mail detail, stay) on screen.
    users = []; addresses = [];
    selectedId = null; checkedIds.clear();
    mailCursor = null; listAppended = false;
    systemSettings = null;
    currentView = "inbox";
    for (const id of ["mail-list", "sent-list", "address-list", "user-list",
      "rule-list", "settings-wrap", "mailbox-switcher", "compose-from",
      "batch-move-target", "address-owner", "user-bind-address"]) {
      const el = $(id); if (el) el.innerHTML = "";
    }
    $("mail-detail").innerHTML =
      '<div class="empty detail-empty">选择一封邮件查看详情</div>';
    $("mail-detail").classList.remove("detail-open");
    for (const id of ["stat-total", "stat-unread", "stat-today"])
      $(id).textContent = "—";
    $("search").value = "";
    $("compose-form").reset();
    $("compose-reply-id").value = "";
    document.querySelectorAll(".view").forEach((el) => el.classList.add("hidden"));
    $("view-inbox").classList.remove("hidden");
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

  async function assignAddress(addressId, ownerUserId) {
    await api(`/api/addresses/${encodeURIComponent(addressId)}`, {
      method: "PATCH", body: JSON.stringify({ ownerUserId })
    });
    await loadAddresses();
    if (isAdmin()) await loadUsers();
  }

  function renderUserBindOptions() {
    const select = $("user-bind-address");
    if (!select) return;
    const current = select.value;
    const unassigned = addresses.filter((a) => !a.owner_user_id);
    select.innerHTML = '<option value="">绑定邮箱（可选）：不绑定</option>' +
      unassigned.map((a) =>
        `<option value="${escapeText(a.id)}">绑定未分配邮箱：${escapeText(a.address)}</option>`).join("");
    if ([...select.options].some((o) => o.value === current)) select.value = current;
  }

  async function loadAddresses() {
    if (isAdmin() && users.length === 0) await loadUsers();
    const data = await api("/api/addresses");
    addresses = data.addresses;
    renderMailboxSwitcher();
    renderBatchTargets();
    renderUserBindOptions();
    const unassignedCount = isAdmin() ? addresses.filter((a) => !a.owner_user_id).length : 0;
    const banner = $("address-unassigned");
    banner.classList.toggle("hidden", unassignedCount === 0);
    banner.textContent = unassignedCount
      ? `有 ${unassignedCount} 个邮箱地址尚未分配给任何用户（普通用户看不到这些地址的邮件），在下方每行选择所属用户即可立即生效。`
      : "";
    $("address-list").innerHTML = addresses.map((a) => `
      <div class="simple-row address-row" data-id="${escapeText(a.id)}">
        ${avatarHtml(a.display_name || a.address)}
        <div class="row-main">
          <span class="row-title"><b>${escapeText(a.address)}</b>
            <span class="pill ${a.enabled ? "ok" : ""}">${a.enabled ? "启用" : "停用"}</span>
            ${isAdmin() && !a.owner_user_id ? '<span class="pill unassigned">未分配</span>' : ""}
            ${isAdmin() ? `<span class="pill ${a.routing_status === "synced" ? "ok" : a.routing_status === "error" ? "err" : "warn"}">${escapeText(routingLabel(a))}</span>` : ""}
          </span>
          <small>${[a.display_name, isAdmin() ? `所属：${a.owner_username || "未分配"}` : "",
            isAdmin() && a.forward_to ? `转发到 ${a.forward_to}` : "", isAdmin() ? a.note : ""].filter(Boolean).map(escapeText).join(" · ")}</small>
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
      const ownerSelect = row.querySelector('[data-field="owner"]');
      if (ownerSelect) ownerSelect.addEventListener("change", async () => {
        ownerSelect.disabled = true;
        try {
          await assignAddress(id, ownerSelect.value || null);
          notify(ownerSelect.value ? "已分配，立即生效" : "已设为未分配");
        } catch (e) { notify(e.message); await loadAddresses(); }
      });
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
              const reject = confirm("同时把该地址加入拒收名单吗？加入后发往该地址的邮件会被直接拒收、不再自动登记。");
              const result = await api(`/api/addresses/${encodeURIComponent(id)}${reject ? "?reject=1" : ""}`, { method: "DELETE" });
              notify(result.warning || "地址已删除");
            }
            await loadAddresses();
            if (isAdmin()) await loadUsers();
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
    renderUserBindOptions();
    $("user-list").innerHTML = users.map((u) => {
      const mine = addresses.filter((a) => a.owner_user_id === u.id);
      const candidates = addresses.filter((a) => a.owner_user_id !== u.id);
      return `
      <div class="simple-row" data-id="${escapeText(u.id)}" style="flex-wrap:wrap">
        ${avatarHtml(u.display_name || u.username)}
        <div class="row-main">
          <span class="row-title"><b>${escapeText(u.display_name || u.username)}</b>
            <span class="pill ${u.role === "admin" ? "accent" : ""}">${u.role === "admin" ? "管理员" : "普通用户"}</span>
            <span class="pill ${u.enabled ? "ok" : "err"}">${u.enabled ? "启用" : "停用"}</span>
          </span>
          <small>@${escapeText(u.username)} · ${mine.length} 个邮箱地址 · 创建于 ${escapeText(fmtDate(u.created_at))}</small>
        </div>
        <div class="row-actions">
          <button class="secondary" data-action="reset">重置密码</button>
          <button class="secondary" data-action="toggle">${u.enabled ? "停用" : "启用"}</button>
          <button class="secondary" data-action="role">${u.role === "admin" ? "降为普通用户" : "升为管理员"}</button>
          <button class="danger" data-action="delete">删除</button>
        </div>
        <div class="user-bind">
          <div class="addr-chips">
            ${mine.length ? mine.map((a) => `<span class="addr-chip">${escapeText(a.address)}<button type="button" data-unbind="${escapeText(a.id)}" title="解绑（设为未分配）" aria-label="解绑 ${escapeText(a.address)}">×</button></span>`).join("")
              : '<span class="addr-none">尚未绑定邮箱地址，该用户登录后看不到任何邮件</span>'}
          </div>
          <div class="user-assign">
            <select data-field="assign" aria-label="为 ${escapeText(u.username)} 分配邮箱">
              <option value="">选择要分配的邮箱…</option>
              ${candidates.map((a) => `<option value="${escapeText(a.id)}">${escapeText(a.address)}${a.owner_user_id ? `（当前：${escapeText(a.owner_username || "其他用户")}）` : "（未分配）"}</option>`).join("")}
            </select>
            <button type="button" class="secondary" data-action="assign">分配邮箱</button>
          </div>
        </div>
      </div>`;
    }).join("") || '<div class="empty">暂无用户</div>';

    $("user-list").querySelectorAll(".simple-row").forEach((row) => {
      const id = row.dataset.id;
      const user = users.find((u) => u.id === id);
      row.querySelectorAll("[data-unbind]").forEach((button) => {
        button.addEventListener("click", async () => {
          const addr = addresses.find((a) => a.id === button.dataset.unbind);
          if (!confirm(`解绑 ${addr ? addr.address : "该邮箱"}？解绑后变为未分配，${user.username} 将看不到它的邮件。`)) return;
          try { await assignAddress(button.dataset.unbind, null); notify("已解绑，邮箱变为未分配"); }
          catch (e) { notify(e.message); }
        });
      });
      row.querySelectorAll("[data-action]").forEach((button) => {
        button.addEventListener("click", async () => {
          try {
            if (button.dataset.action === "assign") {
              const select = row.querySelector('[data-field="assign"]');
              const addr = addresses.find((a) => a.id === select.value);
              if (!addr) { notify("请先选择要分配的邮箱"); return; }
              if (addr.owner_user_id && !confirm(`${addr.address} 当前属于 ${addr.owner_username || "其他用户"}，转移给 ${user.username}？原用户将看不到它的邮件。`)) return;
              await assignAddress(addr.id, user.id);
              notify(`已把 ${addr.address} 分配给 ${user.username}`);
              return;
            } else if (button.dataset.action === "reset") {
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

  function mailItemHtml(mail) {
    return `
      <div class="mail-item ${selectedId === mail.id ? "selected" : ""} ${mail.status === "unread" ? "unread" : ""}" data-id="${escapeText(mail.id)}">
        <input type="checkbox" class="mail-check" data-check="${escapeText(mail.id)}" ${checkedIds.has(mail.id) ? "checked" : ""} aria-label="选择邮件">
        <button type="button" class="mail-open" data-open="${escapeText(mail.id)}">
        ${avatarHtml(mail.header_from || mail.envelope_from)}
        <span class="mail-main">
          <span class="mail-from"><span class="sender">${mail.status === "unread" ? '<i class="unread-dot"></i>' : ""}${escapeText(senderName(mail.header_from || mail.envelope_from))}</span><small>${escapeText(fmtTime(mail.received_at))}</small></span>
          <span class="mail-subject">${escapeText(mail.subject || "(无主题)")}</span>
          <span class="mail-meta">${escapeText(mail.envelope_to)}</span>
        </span>
        </button>
      </div>`;
  }


  function updateBatchBar() {
    const n = checkedIds.size;
    $("batch-count").textContent = `已选 ${n} 封`;
    document.querySelectorAll("[data-batch]").forEach((b) => { b.disabled = n === 0; });
    $("batch-move-target").disabled = n === 0;
    const boxes = document.querySelectorAll(".mail-check");
    const all = $("batch-select-all");
    all.checked = boxes.length > 0 && [...boxes].every((b) => b.checked);
    all.indeterminate = n > 0 && !all.checked;
  }

  function renderBatchTargets() {
    const sel = $("batch-move-target");
    const current = sel.value;
    sel.innerHTML = '<option value="">转移到…</option>' + addresses.map((a) =>
      `<option value="${escapeText(a.address)}">${escapeText(a.address)}</option>`).join("");
    sel.value = current;
  }

  async function runBatch(action) {
    const ids = [...checkedIds];
    if (!ids.length) return;
    const payload = { ids, action };
    if (action === "delete" && !confirm(`将选中的 ${ids.length} 封邮件移入回收站？30 天内可恢复。`)) return;
    if (action === "purge" && !confirm(`彻底删除选中的 ${ids.length} 封邮件？原始邮件和附件也会删除，不能恢复。`)) return;
    if (action === "move") {
      payload.target = $("batch-move-target").value;
      if (!payload.target) { notify("先选择要转移到的地址"); return; }
    }
    const result = await api("/api/emails/batch", {
      method: "POST", body: JSON.stringify(payload)
    });
    notify(`批量操作完成：成功 ${result.done} 封${result.skipped ? `，跳过 ${result.skipped} 封` : ""}`);
    checkedIds.clear();
    if (["delete","purge","restore"].includes(action) && ids.includes(selectedId)) {
      selectedId = null;
      $("mail-detail").classList.remove("detail-open");
      $("mail-detail").innerHTML = '<div class="empty detail-empty">选择一封邮件查看详情</div>';
    }
    await Promise.all([loadStats(), loadEmails()]);
  }

  async function loadEmails(append = false) {
    if (!append) { mailCursor = null; listAppended = false; } else listAppended = true;
    const q = $("search").value.trim();
    const status = $("status-filter").value;
    const params = new URLSearchParams({ limit: "60" });
    if (q) params.set("q", q);
    if (status) params.set("status", status);
    if (mailbox()) params.set("mailbox", mailbox());
    if (append && mailCursor) params.set("before", mailCursor);
    const data = await api(`/api/emails?${params}`);
    const list = $("mail-list");
    mailCursor = data.nextCursor || null;
    if (!append) { checkedIds.clear(); updateBatchBar(); }
    if (!append && !data.emails.length) {
      list.innerHTML = '<div class="empty">没有找到邮件</div>';
      $("mail-detail").innerHTML = '<div class="empty detail-empty">选择一封邮件查看详情</div>';
      selectedId = null;
      return;
    }
    const html = data.emails.map(mailItemHtml).join("");
    if (append) {
      const old = list.querySelector(".load-more-wrap");
      if (old) old.remove();
      list.insertAdjacentHTML("beforeend", html);
    } else {
      list.innerHTML = html;
      if (!data.emails.some((mail) => mail.id === selectedId)) selectedId = null;
    }
    list.querySelectorAll(".mail-open:not([data-bound])").forEach((button) => {
      button.dataset.bound = "1";
      button.addEventListener("click", () => openEmail(button.dataset.open).catch((e) => notify(e.message)));
    });
    list.querySelectorAll(".mail-check:not([data-bound])").forEach((box) => {
      box.dataset.bound = "1";
      box.addEventListener("change", () => {
        if (box.checked) checkedIds.add(box.dataset.check);
        else checkedIds.delete(box.dataset.check);
        updateBatchBar();
      });
    });
    if (mailCursor) {
      list.insertAdjacentHTML("beforeend",
        '<div class="load-more-wrap"><button type="button" class="secondary" id="load-more">加载更多</button></div>');
      $("load-more").addEventListener("click", async (event) => {
        event.currentTarget.disabled = true;
        event.currentTarget.textContent = "加载中…";
        try { await loadEmails(true); }
        catch (e) { notify(e.message); event.currentTarget.disabled = false; event.currentTarget.textContent = "加载更多"; }
      });
    }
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

  async function openEmail(id, autoRead = true) {
    selectedId = id;
    const data = await api(`/api/emails/${id}`);
    const e = data.email;
    if (autoRead && e.status === "unread") {
      e.status = "read";
      api(`/api/emails/${id}/status`, {
        method: "PATCH", body: JSON.stringify({ status: "read" })
      }).then(() => loadStats()).catch(() => {});
      const item = document.querySelector(`.mail-item[data-id="${CSS.escape(id)}"]`);
      if (item) {
        item.classList.remove("unread");
        const dot = item.querySelector(".unread-dot");
        if (dot) dot.remove();
      }
    }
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
    const htmlPreview = e.html_body ? buildPreview(true) : "";
    $("mail-detail").innerHTML = `
      <button type="button" class="secondary detail-back" id="detail-back">← 返回列表</button>
      <div class="detail-actions detail-actions-top">
        ${e.status === "trashed" ? `
        <button data-action="restore">恢复</button>
        <a class="attachment" href="/api/emails/${encodeURIComponent(id)}/raw" data-download data-filename="${escapeText(id)}.eml">下载原始邮件</a>
        <button class="danger" data-action="delete">彻底删除</button>` : `
        <button data-action="reply">回复</button>
        <button class="secondary" data-action="read">标记已读</button>
        <button class="secondary" data-action="unread">标记未读</button>
        <button class="secondary" data-action="archived">归档</button>
        <a class="attachment" href="/api/emails/${encodeURIComponent(id)}/raw" data-download data-filename="${escapeText(id)}.eml">下载原始邮件</a>
        <button class="danger" data-action="delete">删除</button>`}
      </div>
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
      <h4>附件（${attachments.length}）</h4>
      <div class="attachment-list">${attachments.map((a) =>
        `<a class="attachment" href="/api/attachments/${encodeURIComponent(a.id)}" data-download data-filename="${escapeText(a.filename)}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m21.4 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"/></svg><span class="fname">${escapeText(a.filename)}</span><span class="fsize">${Math.ceil(a.size_bytes / 1024)} KB</span></a>`
      ).join("") || '<span class="muted">无附件</span>'}</div>
      <h4>正文</h4>
      ${e.html_body ? `<div class="detail-actions">
        <button class="secondary" data-view-body="text">纯文本</button>
        <button class="secondary" data-view-body="html">HTML 预览</button>
      </div>` : ""}
      <div class="detail-body${e.html_body ? " hidden" : ""}" id="detail-text">${escapeText(body)}</div>
      ${e.html_body ? `<iframe class="detail-html" id="detail-html" sandbox="" referrerpolicy="no-referrer" srcdoc="${escapeText(htmlPreview)}"></iframe>` : ""}`;

    $("mail-detail").classList.add("detail-open");
    $("mail-detail").scrollTop = 0;
    $("detail-back").addEventListener("click", () =>
      $("mail-detail").classList.remove("detail-open"));
    $("mail-detail").querySelectorAll("[data-action]").forEach((button) => {
      button.addEventListener("click", async () => {
        try {
          const action = button.dataset.action;
          if (action === "reply") {
            startReply(e);
            return;
          }
          if (action === "restore") {
            await api(`/api/emails/${id}/restore`, { method: "POST" });
            selectedId = null;
            $("mail-detail").classList.remove("detail-open");
            $("mail-detail").innerHTML = '<div class="empty detail-empty">选择一封邮件查看详情</div>';
            notify("邮件已恢复");
            await Promise.all([loadStats(), loadEmails()]);
            return;
          }
          if (action === "delete") {
            const inTrash = e.status === "trashed";
            if (!confirm(inTrash
              ? "彻底删除这封邮件？原始邮件和附件也会从存储中删除，不能恢复。"
              : "将这封邮件移入回收站？30 天内可恢复。")) return;
            await api(`/api/emails/${id}`, { method: "DELETE" });
            selectedId = null;
            $("mail-detail").classList.remove("detail-open");
            $("mail-detail").innerHTML = '<div class="empty detail-empty">选择一封邮件查看详情</div>';
            notify(inTrash ? "邮件已彻底删除" : "邮件已移入回收站");
            await Promise.all([loadStats(), loadEmails()]);
            return;
          }
          await api(`/api/emails/${id}/status`, {
            method: "PATCH", body: JSON.stringify({ status: action })
          });
          notify("邮件状态已更新");
          await Promise.all([loadStats(), loadEmails()]);
          await openEmail(id, false);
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
    // Admin-only views stay closed for ordinary users even if the route is
    // triggered directly (hidden nav is not a permission boundary).
    if (["users", "rules"].includes(view) && !isAdmin()) view = "inbox";
    currentView = view;
    $("mail-detail").classList.remove("detail-open");
    const mailView = ["inbox", "spam", "trash"].includes(view);
    document.querySelectorAll(".view").forEach((el) => el.classList.add("hidden"));
    $(`view-${mailView ? "inbox" : view}`).classList.remove("hidden");
    if (mailView) {
      $("status-filter").value = view === "spam" ? "spam" : view === "trash" ? "trashed" : "";
      const inTrash = view === "trash";
      document.querySelectorAll("[data-batch]").forEach((b) => {
        const trashOnly = ["restore", "purge"].includes(b.dataset.batch);
        b.classList.toggle("hidden", inTrash ? !trashOnly : trashOnly);
      });
      $("batch-move-target").classList.toggle("hidden", inTrash);
      $("trash-note").classList.toggle("hidden", !inTrash);
      checkedIds.clear(); updateBatchBar();
      loadEmails().catch((e) => notify(e.message));
    }
    document.querySelectorAll(".nav[data-view]").forEach((el) =>
      el.classList.toggle("active", el.dataset.view === view));
    // Highlight "更多" when the current view lives inside the More sheet,
    // otherwise the mobile bottom bar shows no active item at all.
    $("nav-more-toggle").classList.toggle("active",
      ["spam", "trash", "addresses", "users", "rules", "settings"].includes(view));
    document.querySelector(".sidebar nav").classList.remove("nav-expanded");
    $("nav-more-toggle").setAttribute("aria-expanded", "false");
    $("page-title").textContent = ({
      inbox: "收件箱", spam: "垃圾邮件", trash: "回收站", compose: "写邮件", sent: "已发送",
      addresses: "邮箱地址", users: "用户账户", rules: "处理规则", settings: "设置"
    })[view];
    if (view === "addresses") loadAddresses().catch((e) => notify(e.message));
    if (view === "users") loadAddresses().then(loadUsers).catch((e) => notify(e.message));
    if (view === "sent") loadSent().catch((e) => notify(e.message));
    if (view === "rules") loadRules().catch((e) => notify(e.message));
    if (view === "settings") renderSettings().catch((e) => notify(e.message));
  }

  // ---------- Settings / appearance ----------
  const THEME_OPTIONS = [
    ["linear", "Linear 深色"], ["midnight", "午夜蓝"], ["graphite", "石墨"],
    ["forest", "森绿"], ["plum", "梅紫"], ["light", "浅色"]
  ];
  const ACCENT_SWATCHES = ["#5e6ad2", "#2f81f7", "#0ea5a4", "#3fb950", "#d29922", "#e5534b", "#bc8cff", "#f778ba"];
  let publicSettings = {};
  let systemSettings = null;
  let settingsTab = "appearance";

  function loadAppearance() {
    try { return JSON.parse(localStorage.getItem("appearance") || "{}"); }
    catch { return {}; }
  }
  function appearanceDefaults() {
    return {
      theme: publicSettings.default_theme || "linear",
      accent: publicSettings.default_accent || "#5e6ad2",
      background: publicSettings.default_background || "glow",
      bgImage: "", bgDim: 0.55, density: "comfortable", font: "default", sidebar: "expanded"
    };
  }
  function currentAppearance() {
    return { ...appearanceDefaults(), ...loadAppearance() };
  }
  function applyAppearance(a) {
    const r = document.documentElement;
    r.dataset.theme = a.theme;
    r.dataset.bg = a.background;
    r.dataset.density = a.density;
    r.dataset.font = a.font;
    r.dataset.sidebar = a.sidebar;
    r.style.setProperty("--accent", a.accent);
    r.style.setProperty("--accent-hover", a.accent);
    r.style.setProperty("--accent-soft", a.accent + "29");
    r.style.setProperty("--bg-image", a.bgImage ? `url("${a.bgImage.replace(/"/g, "")}")` : "none");
    r.style.setProperty("--bg-dim", a.bgDim);
    document.querySelector('meta[name="color-scheme"]')?.setAttribute(
      "content", a.theme === "light" ? "light" : "dark");
  }
  function saveAppearance(patch) {
    const next = { ...loadAppearance(), ...patch };
    localStorage.setItem("appearance", JSON.stringify(next));
    applyAppearance({ ...appearanceDefaults(), ...next });
  }
  function applyBranding() {
    const title = publicSettings.site_title || "Email Manager";
    document.title = title;
    if ($("login-title")) $("login-title").textContent = title;
    if ($("brand-title")) $("brand-title").textContent = title;
    const ann = (publicSettings.announcement || "").trim();
    const dismissed = sessionStorage.getItem("announcement_dismissed") === ann;
    if (ann && !dismissed && $("announcement")) {
      $("announcement-text").textContent = ann;
      $("announcement").classList.remove("hidden");
    } else if ($("announcement")) {
      $("announcement").classList.add("hidden");
    }
  }
  async function loadPublicSettings() {
    try {
      const data = await fetch("/api/settings/public").then((r) => r.json());
      publicSettings = data.settings || {};
    } catch { publicSettings = {}; }
    applyBranding();
    // Only apply server defaults when user has no personal appearance saved.
    if (!localStorage.getItem("appearance")) applyAppearance(currentAppearance());
  }

  function segControl(name, options, value) {
    return `<div class="seg" data-seg="${name}">` + options.map(([v, label]) =>
      `<button type="button" data-value="${v}" class="${v === value ? "active" : ""}">${label}</button>`
    ).join("") + "</div>";
  }
  function settingRow(label, hint, control) {
    return `<div class="setting-row"><div class="s-label"><b>${label}</b>${hint ? `<small>${hint}</small>` : ""}</div><div class="s-control">${control}</div></div>`;
  }

  async function renderSettings() {
    const a = currentAppearance();
    const tabs = [["appearance", "外观"], ["account", "账户与安全"]];
    if (isAdmin()) tabs.push(["system", "系统设置"]);
    if (!tabs.some(([key]) => key === settingsTab)) settingsTab = "appearance";
    const page = (key) => `data-settings-page="${key}"${settingsTab === key ? "" : " hidden"}`;
    let html = `<div class="settings-tabs" role="tablist">${tabs.map(([key, label]) =>
      `<button type="button" role="tab" data-settings-tab="${key}" aria-selected="${settingsTab === key}" class="${settingsTab === key ? "active" : ""}">${label}</button>`).join("")}</div>
    <div class="settings-page" ${page("appearance")}><div class="panel settings-card">
      <h3>外观</h3><p class="muted">只保存在当前浏览器，修改立即生效。</p>
      ${settingRow("主题", "界面配色方案", segControl("theme", THEME_OPTIONS, a.theme))}
      ${settingRow("强调色", "按钮、未读点和选中状态的颜色",
        `<div class="swatches">${ACCENT_SWATCHES.map((c) =>
          `<button type="button" class="swatch ${c === a.accent ? "active" : ""}" data-accent="${c}" style="background:${c}" aria-label="强调色 ${c}"></button>`).join("")}
          <input type="color" id="accent-custom" value="${escapeText(a.accent)}" title="自定义颜色"></div>`)}
      ${settingRow("背景", "纯色、渐变、光晕或自定义图片",
        segControl("background", [["solid", "纯色"], ["gradient", "渐变"], ["glow", "光晕"], ["image", "图片"]], a.background))}
      <div id="bg-image-row" class="${a.background === "image" ? "" : "hidden"}">
      ${settingRow("背景图片 URL", "仅支持 https 图片地址",
        `<input type="url" id="bg-image-url" placeholder="https://example.com/bg.jpg" value="${escapeText(a.bgImage)}">`)}
      ${settingRow("背景遮罩", "数值越大背景越暗、文字越清晰",
        `<input type="range" id="bg-dim" min="0" max="0.9" step="0.05" value="${a.bgDim}">`)}
      </div>
      ${settingRow("列表密度", "邮件列表行距", segControl("density", [["comfortable", "舒适"], ["compact", "紧凑"]], a.density))}
      ${settingRow("字体大小", "", segControl("font", [["small", "小"], ["default", "默认"], ["large", "大"]], a.font))}
      ${settingRow("侧边栏", "桌面端展开或仅图标", segControl("sidebar", [["expanded", "展开"], ["collapsed", "折叠"]], a.sidebar))}
      <div class="settings-actions"><button class="secondary" id="appearance-reset">恢复默认外观</button></div>
    </div></div>`;

    html += `<div class="settings-page" ${page("account")}><div class="panel settings-card">
      <h3>修改密码</h3>
      ${me && me.kind === "user" ? `
      <p class="muted">修改后其他设备上的登录将失效，当前设备保持登录。</p>
      ${settingRow("当前密码", "", `<input type="password" id="pwd-current" autocomplete="current-password">`)}
      ${settingRow("新密码", "至少 8 位", `<input type="password" id="pwd-new" autocomplete="new-password">`)}
      ${settingRow("确认新密码", "", `<input type="password" id="pwd-confirm" autocomplete="new-password">`)}
      <div class="settings-actions"><button id="pwd-save">修改密码</button></div>`
      : `<p class="muted">当前为管理员令牌登录，没有账户密码。请先创建管理员账户，用账户登录后再修改密码。</p>`}
    </div></div>`;

    if (isAdmin()) {
      if (!systemSettings) {
        const data = await api("/api/settings");
        systemSettings = data.settings;
      }
      const s = systemSettings;
      const num = (key) => `<input type="number" data-sys="${key}" value="${s[key]}" min="0">`;
      html += `<div class="settings-page" ${page("system")}><div class="panel settings-card">
        <h3>系统配置</h3><p class="muted">管理员设置，对全部用户生效，保存后立即应用。</p>
        ${settingRow("站点名称", "显示在登录页、侧边栏和浏览器标题",
          `<input type="text" data-sys="site_title" value="${escapeText(s.site_title)}" maxlength="60">`)}
        ${settingRow("公告横幅", "留空不显示；用户可关闭，关闭状态仅本次会话",
          `<input type="text" data-sys="announcement" value="${escapeText(s.announcement)}" maxlength="300" placeholder="例如：今晚 23:00 维护">`)}
        ${settingRow("新用户默认主题", "未自定义外观的用户使用", segControl("sys_default_theme", THEME_OPTIONS, s.default_theme))}
        ${settingRow("新用户默认强调色", "",
          `<input type="color" data-sys="default_accent" value="${escapeText(s.default_accent)}">`)}
        ${settingRow("新用户默认背景", "", segControl("sys_default_background",
          [["solid", "纯色"], ["gradient", "渐变"], ["glow", "光晕"]], s.default_background))}
        ${settingRow("自动登记收件地址", "Catch-all 收到新地址邮件时自动加入地址列表",
          `<button type="button" class="toggle" id="sys-auto-register" role="switch" aria-checked="${s.auto_register_enabled}"></button>`)}
        ${settingRow("每日自动登记上限", "默认 20，0 表示不限制", num("auto_register_daily_cap"))}
        ${settingRow("未知收件人每日入库上限", "未登记地址邮件每天最多保存封数，超限拒收；默认 200，0 不限制", num("unknown_recipient_daily_cap"))}
        ${settingRow("自动登记默认转发", "新自动登记地址默认转发到此邮箱（需已在 Cloudflare 验证），留空不转发",
          `<input type="email" data-sys="default_forward_address" value="${escapeText(s.default_forward_address)}" placeholder="you@example.com">`)}
        ${settingRow("单封最多收件人", "To + Cc 合计", num("send_max_recipients"))}
        ${settingRow("每用户每小时发送上限", "", num("send_user_hourly"))}
        ${settingRow("每用户每天发送上限", "", num("send_user_daily"))}
        ${settingRow("每发件地址每小时上限", "", num("send_from_hourly"))}
        ${settingRow("每发件地址每天上限", "", num("send_from_daily"))}
        <div class="settings-actions">
          <button class="secondary" id="sys-reset">恢复默认</button>
          <button id="sys-save">保存系统配置</button>
        </div>
      </div>
      <div class="panel settings-card">
        <h3>拒收名单</h3><p class="muted">发往这些地址的邮件会被直接拒收，不存储、不自动登记。</p>
        <div class="settings-actions" style="justify-content:flex-start">
          <input type="email" id="reject-input" placeholder="spam@sevblog.xyz">
          <button class="secondary" id="reject-add">加入拒收</button>
        </div><div id="reject-list"></div>
      </div></div>`;
    }
    $("settings-wrap").innerHTML = html;
    bindSettings(a);
  }

  function bindSettings(a) {
    const wrap = $("settings-wrap");
    wrap.querySelectorAll("[data-settings-tab]").forEach((btn) =>
      btn.addEventListener("click", () => {
        settingsTab = btn.dataset.settingsTab;
        wrap.querySelectorAll("[data-settings-tab]").forEach((b) => {
          b.classList.toggle("active", b === btn);
          b.setAttribute("aria-selected", String(b === btn));
        });
        wrap.querySelectorAll("[data-settings-page]").forEach((el) =>
          el.toggleAttribute("hidden", el.dataset.settingsPage !== settingsTab));
      }));
    wrap.querySelectorAll("[data-seg]").forEach((seg) => {
      seg.querySelectorAll("button").forEach((btn) => btn.addEventListener("click", () => {
        seg.querySelectorAll("button").forEach((b) => b.classList.toggle("active", b === btn));
        const name = seg.dataset.seg;
        if (name.startsWith("sys_")) return; // collected on save
        saveAppearance({ [name]: btn.dataset.value });
        if (name === "background") {
          $("bg-image-row").classList.toggle("hidden", btn.dataset.value !== "image");
        }
      }));
    });
    wrap.querySelectorAll("[data-accent]").forEach((btn) => btn.addEventListener("click", () => {
      wrap.querySelectorAll("[data-accent]").forEach((b) => b.classList.toggle("active", b === btn));
      $("accent-custom").value = btn.dataset.accent;
      saveAppearance({ accent: btn.dataset.accent });
    }));
    $("accent-custom").addEventListener("input", (e) => saveAppearance({ accent: e.target.value }));
    const bgUrl = $("bg-image-url");
    if (bgUrl) bgUrl.addEventListener("change", () => {
      const v = bgUrl.value.trim();
      if (v && !/^https:\/\//i.test(v)) { notify("背景图片只支持 https 地址"); return; }
      saveAppearance({ bgImage: v, background: "image" });
    });
    const bgDim = $("bg-dim");
    if (bgDim) bgDim.addEventListener("input", () => saveAppearance({ bgDim: Number(bgDim.value) }));
    $("appearance-reset").addEventListener("click", () => {
      localStorage.removeItem("appearance");
      applyAppearance(currentAppearance());
      renderSettings().catch((e) => notify(e.message));
      notify("外观已恢复默认");
    });

    const pwdSave = $("pwd-save");
    if (pwdSave) pwdSave.addEventListener("click", async () => {
      const current = $("pwd-current").value;
      const next = $("pwd-new").value;
      const confirm = $("pwd-confirm").value;
      if (!current) { notify("请输入当前密码"); return; }
      if (next.length < 8) { notify("新密码至少 8 位"); return; }
      if (next !== confirm) { notify("两次输入的新密码不一致"); return; }
      pwdSave.disabled = true;
      try {
        await api("/api/auth/change-password", {
          method: "POST",
          body: JSON.stringify({ currentPassword: current, newPassword: next })
        });
        $("pwd-current").value = ""; $("pwd-new").value = ""; $("pwd-confirm").value = "";
        notify("密码已修改，其他设备需重新登录");
      } catch (e) { notify(e.message); }
      finally { pwdSave.disabled = false; }
    });

    const toggle = $("sys-auto-register");
    if (toggle) toggle.addEventListener("click", () => {
      toggle.setAttribute("aria-checked", toggle.getAttribute("aria-checked") !== "true");
    });
    const saveBtn = $("sys-save");
    if (saveBtn) saveBtn.addEventListener("click", async () => {
      try {
        const patch = {};
        wrap.querySelectorAll("[data-sys]").forEach((input) => {
          patch[input.dataset.sys] = input.type === "number" ? Number(input.value) : input.value;
        });
        wrap.querySelectorAll('[data-seg^="sys_"] .active').forEach((btn) => {
          patch[btn.closest("[data-seg]").dataset.seg.replace("sys_", "")] = btn.dataset.value;
        });
        patch.auto_register_enabled = toggle.getAttribute("aria-checked") === "true";
        const data = await api("/api/settings", { method: "PUT", body: JSON.stringify({ settings: patch }) });
        systemSettings = data.settings;
        publicSettings = {
          site_title: systemSettings.site_title,
          default_theme: systemSettings.default_theme,
          default_accent: systemSettings.default_accent,
          default_background: systemSettings.default_background,
          announcement: systemSettings.announcement
        };
        sessionStorage.removeItem("announcement_dismissed");
        applyBranding();
        notify("系统配置已保存");
      } catch (e) { notify(e.message); }
    });
    const rejectAdd = $("reject-add");
    if (rejectAdd) {
      const loadRejected = async () => {
        const data = await api("/api/rejected-addresses");
        $("reject-list").innerHTML = (data.rejected || []).map((r) => `
          <div class="simple-row"><div class="row-main"><span class="row-title"><b>${escapeText(r.address)}</b></span>
          <small>${escapeText(r.reason || "")}</small></div>
          <div class="row-actions"><button class="danger" data-reject-del="${escapeText(r.id)}">移除</button></div></div>`).join("")
          || '<div class="empty">拒收名单为空</div>';
        $("reject-list").querySelectorAll("[data-reject-del]").forEach((btn) =>
          btn.addEventListener("click", async () => {
            await api(`/api/rejected-addresses/${btn.dataset.rejectDel}`, { method: "DELETE" });
            await loadRejected(); notify("已移除拒收");
          }));
      };
      loadRejected().catch((e) => notify(e.message));
      rejectAdd.addEventListener("click", async () => {
        try {
          await api("/api/rejected-addresses", { method: "POST",
            body: JSON.stringify({ address: $("reject-input").value.trim() }) });
          $("reject-input").value = ""; await loadRejected(); notify("已加入拒收名单");
        } catch (e) { notify(e.message); }
      });
    }
    const resetBtn = $("sys-reset");
    if (resetBtn) resetBtn.addEventListener("click", async () => {
      try {
        const data = await api("/api/settings", { method: "PUT", body: JSON.stringify({ settings: {
          site_title: "Email Manager", default_theme: "linear", default_accent: "#5e6ad2",
          default_background: "glow", announcement: "", send_max_recipients: 50,
          send_user_hourly: 20, send_user_daily: 100, send_from_hourly: 20, send_from_daily: 100,
          auto_register_enabled: true, auto_register_daily_cap: 20, unknown_recipient_daily_cap: 200, default_forward_address: ""
        } }) });
        systemSettings = data.settings;
        await loadPublicSettings();
        await renderSettings();
        notify("系统配置已恢复默认");
      } catch (e) { notify(e.message); }
    });
  }

  // ---------- Events ----------
  document.querySelectorAll("[data-login-tab]").forEach((tab) =>
    tab.addEventListener("click", () => showLoginTab(tab.dataset.loginTab)));

  $("login-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    try {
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
    try {
      await api("/api/auth/admin-token", { method: "POST",
        body: JSON.stringify({ adminToken: $("token").value.trim() }) });
      $("token").value = "";
      await refreshMe();
      if (!me) throw new Error("管理员令牌不正确");
      $("login-error").textContent = "";
      await showApp();
    } catch (error) { $("login-error").textContent = error.message; }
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
  // Only real view buttons switch views. The "更多" toggle also carries the
  // .nav class for styling but has no data-view; binding it here would call
  // switchView(undefined), hide every view, and throw.
  document.querySelectorAll(".nav[data-view]").forEach((button) =>
    button.addEventListener("click", () => switchView(button.dataset.view)));
  const closeMoreSheet = () => {
    document.querySelector(".sidebar nav").classList.remove("nav-expanded");
    $("nav-more-toggle").setAttribute("aria-expanded", "false");
  };
  $("nav-more-toggle").addEventListener("click", (event) => {
    event.stopPropagation();
    const nav = document.querySelector(".sidebar nav");
    const open = nav.classList.toggle("nav-expanded");
    $("nav-more-toggle").setAttribute("aria-expanded", String(open));
  });
  document.addEventListener("click", (event) => {
    const nav = document.querySelector(".sidebar nav");
    if (nav.classList.contains("nav-expanded") && !nav.contains(event.target)) {
      closeMoreSheet();
    }
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMoreSheet();
  });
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

  $("batch-select-all").addEventListener("change", (event) => {
    document.querySelectorAll(".mail-check").forEach((box) => {
      box.checked = event.target.checked;
      if (box.checked) checkedIds.add(box.dataset.check);
      else checkedIds.delete(box.dataset.check);
    });
    updateBatchBar();
  });
  document.querySelectorAll("[data-batch]").forEach((button) =>
    button.addEventListener("click", () =>
      runBatch(button.dataset.batch).catch((e) => notify(e.message))));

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
    const bindExistingId = $("user-bind-address").value;
    const bindNewAddress = $("user-bind-new").value.trim();
    let createdUser = null;
    try {
      const result = await api("/api/users", {
        method: "POST",
        body: JSON.stringify({
          username: $("user-username").value.trim(),
          displayName: $("user-display").value.trim(),
          password: $("user-password").value,
          role: $("user-role").value
        })
      });
      createdUser = result.user;
    } catch (e) { notify(e.message); return; }
    // Account exists from here on; binding failures must not look like success.
    let bindError = "";
    let boundLabel = "";
    try {
      if (bindNewAddress) {
        await api("/api/addresses", {
          method: "POST",
          body: JSON.stringify({ address: bindNewAddress, ownerUserId: createdUser.id })
        });
        boundLabel = bindNewAddress;
      } else if (bindExistingId) {
        const addr = addresses.find((a) => a.id === bindExistingId);
        await api(`/api/addresses/${encodeURIComponent(bindExistingId)}`, {
          method: "PATCH", body: JSON.stringify({ ownerUserId: createdUser.id })
        });
        boundLabel = addr ? addr.address : "";
      }
    } catch (e) { bindError = e.message; }
    $("user-form").reset();
    await loadAddresses(); await loadUsers();
    if (bindError) {
      notify(`账户 ${createdUser.username} 已创建，但绑定邮箱失败：${bindError}。请在下方用户行重新分配。`);
    } else {
      notify(boundLabel ? `账户已创建，并已绑定邮箱 ${boundLabel}` : "账户已创建");
    }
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

  $("announcement-close").addEventListener("click", () => {
    sessionStorage.setItem("announcement_dismissed", (publicSettings.announcement || "").trim());
    $("announcement").classList.add("hidden");
  });
  loadPublicSettings().catch(() => {});
  refreshMe()
    .then(async (data) => { if (data.authenticated) await showApp(); })
    .catch(() => {});
})();
