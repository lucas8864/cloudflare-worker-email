// public/index.html
var public_default = '<!doctype html>\n<html lang="zh-CN">\n<head>\n  <meta charset="utf-8">\n  <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n  <meta name="color-scheme" content="dark">\n  <title>Email Manager</title>\n  <link rel="stylesheet" href="/styles.css">\n  <script src="/appearance-init.js"></script>\n</head>\n<body>\n  <div id="login" class="login-wrap">\n    <div class="login-card">\n      <div class="brand-mark"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg></div>\n      <h1 id="login-title">Email Manager</h1>\n      <p>\u7F51\u9875\u7248\u90AE\u7BB1\u8D26\u6237\u7BA1\u7406</p>\n      <div class="login-tabs">\n        <button type="button" class="tab active" data-login-tab="account">\u8D26\u6237\u767B\u5F55</button>\n        <button type="button" class="tab hidden" id="bootstrap-tab" data-login-tab="bootstrap">\u9996\u6B21\u521D\u59CB\u5316</button>\n        <button type="button" class="tab" data-login-tab="token">\u7BA1\u7406\u5458\u4EE4\u724C</button>\n      </div>\n\n      <form id="login-form" class="stack-form">\n        <label for="login-username">\u7528\u6237\u540D</label>\n        <input id="login-username" autocomplete="username" required>\n        <label for="login-password">\u5BC6\u7801</label>\n        <input id="login-password" type="password" autocomplete="current-password" required>\n        <button type="submit">\u767B\u5F55</button>\n      </form>\n\n      <form id="bootstrap-form" class="stack-form hidden">\n        <p class="muted">\u5C1A\u65E0\u8D26\u6237\u3002\u7528\u7BA1\u7406\u5458\u8BBF\u95EE\u4EE4\u724C\u521B\u5EFA\u7B2C\u4E00\u4E2A\u7BA1\u7406\u5458\u8D26\u6237\uFF0C\u4E4B\u540E\u5373\u53EF\u7528\u7528\u6237\u540D\u5BC6\u7801\u767B\u5F55\uFF0C\u5E76\u4E3A\u5176\u4ED6\u4EBA\u521B\u5EFA\u8D26\u6237\u3002</p>\n        <label for="bootstrap-token">\u7BA1\u7406\u5458\u8BBF\u95EE\u4EE4\u724C</label>\n        <input id="bootstrap-token" type="password" autocomplete="off" required>\n        <label for="bootstrap-username">\u7BA1\u7406\u5458\u7528\u6237\u540D</label>\n        <input id="bootstrap-username" autocomplete="username" required>\n        <label for="bootstrap-display">\u663E\u793A\u540D\uFF08\u53EF\u9009\uFF09</label>\n        <input id="bootstrap-display">\n        <label for="bootstrap-password">\u5BC6\u7801\uFF08\u81F3\u5C11 8 \u4F4D\uFF09</label>\n        <input id="bootstrap-password" type="password" autocomplete="new-password" required>\n        <button type="submit">\u521B\u5EFA\u7BA1\u7406\u5458\u5E76\u767B\u5F55</button>\n      </form>\n\n      <form id="token-form" class="stack-form hidden">\n        <label for="token">\u7BA1\u7406\u5458\u8BBF\u95EE\u4EE4\u724C</label>\n        <input id="token" type="password" autocomplete="off" placeholder="\u8F93\u5165\u7BA1\u7406\u5458\u4EE4\u724C" required>\n        <button type="submit">\u4EE5\u7BA1\u7406\u5458\u8EAB\u4EFD\u8FDB\u5165</button>\n      </form>\n      <small id="login-error" class="error"></small>\n    </div>\n  </div>\n\n  <div id="app" class="app hidden">\n    <aside class="sidebar">\n      <div class="brand"><span class="brand-mark"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg></span><b id="brand-title">Email Manager</b></div>\n      <nav aria-label="\u4E3B\u5BFC\u822A">\n        <button class="nav" data-view="compose"><span class="nav-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.8 2.8 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg></span><span>\u5199\u90AE\u4EF6</span></button>\n        <button class="nav active" data-view="inbox"><span class="nav-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.5 5.1 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.5-6.9A2 2 0 0 0 16.7 4H7.3a2 2 0 0 0-1.8 1.1Z"/></svg></span><span>\u6536\u4EF6\u7BB1</span></button>\n        <button class="nav" data-view="sent"><span class="nav-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg></span><span>\u5DF2\u53D1\u9001</span></button>\n        <button class="nav" data-view="spam"><span class="nav-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/></svg></span><span>\u5783\u573E\u90AE\u4EF6</span></button>\n        <button class="nav" data-view="trash"><span class="nav-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg></span><span>\u56DE\u6536\u7AD9</span></button>\n        <div class="nav-label">\u7BA1\u7406</div>\n        <button class="nav" data-view="addresses"><span class="nav-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8"/></svg></span><span>\u90AE\u7BB1\u5730\u5740</span></button>\n        <button class="nav admin-only hidden" data-view="users"><span class="nav-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/></svg></span><span>\u7528\u6237\u8D26\u6237</span></button>\n        <button class="nav admin-only hidden" data-view="rules"><span class="nav-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h13M21 18h-1"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="19" cy="18" r="2"/></svg></span><span>\u5904\u7406\u89C4\u5219</span></button>\n        <button class="nav" data-view="settings"><span class="nav-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"/></svg></span><span>\u8BBE\u7F6E</span></button>\n      </nav>\n      <div class="sidebar-bottom">\n        <div id="current-user" class="current-user"></div>\n        <div class="conn"><span class="status-dot"></span>Worker \u5DF2\u8FDE\u63A5</div>\n      </div>\n    </aside>\n\n    <main class="main">\n      <header class="topbar">\n        <h2 id="page-title">\u6536\u4EF6\u7BB1</h2>\n        <div class="top-actions">\n          <select id="mailbox-switcher" title="\u90AE\u7BB1\u5207\u6362" aria-label="\u90AE\u7BB1\u5207\u6362"></select>\n          <button id="refresh" class="secondary">\u5237\u65B0</button>\n          <button id="logout" class="secondary">\u9000\u51FA</button>\n        </div>\n      </header>\n      <div id="announcement" class="announcement hidden"><span id="announcement-text"></span><button id="announcement-close" aria-label="\u5173\u95ED\u516C\u544A">\u2715</button></div>\n\n      <section id="view-inbox" class="view">\n        <div class="stats">\n          <article class="stat"><span>\u90AE\u4EF6\u603B\u6570</span><strong id="stat-total">\u2014</strong></article>\n          <article class="stat"><span>\u672A\u8BFB\u90AE\u4EF6</span><strong id="stat-unread">\u2014</strong></article>\n          <article class="stat"><span>\u4ECA\u65E5\u63A5\u6536</span><strong id="stat-today">\u2014</strong></article>\n        </div>\n        <div class="toolbar">\n          <div class="search-wrap"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg><input id="search" type="search" aria-label="\u641C\u7D22\u90AE\u4EF6" placeholder="\u641C\u7D22\u53D1\u4EF6\u4EBA\u3001\u6536\u4EF6\u4EBA\u3001\u4E3B\u9898\u6216\u6B63\u6587"></div>\n          <select id="status-filter" aria-label="\u6309\u72B6\u6001\u7B5B\u9009"><option value="">\u5168\u90E8\u72B6\u6001</option><option value="unread">\u672A\u8BFB</option><option value="read">\u5DF2\u8BFB</option><option value="archived">\u5DF2\u5F52\u6863</option><option value="spam">\u5783\u573E\u90AE\u4EF6</option><option value="trashed">\u56DE\u6536\u7AD9</option></select>\n        </div>\n\n        <div class="batch-bar" id="batch-bar">\n          <label class="batch-all"><input type="checkbox" id="batch-select-all"> \u5168\u9009</label>\n          <span id="batch-count" class="muted">\u5DF2\u9009 0 \u5C01</span>\n          <button type="button" class="secondary" data-batch="read" disabled>\u5DF2\u8BFB</button>\n          <button type="button" class="secondary" data-batch="unread" disabled>\u672A\u8BFB</button>\n          <button type="button" class="secondary" data-batch="archived" disabled>\u5F52\u6863</button>\n          <button type="button" class="secondary" data-batch="spam" disabled>\u5783\u573E\u90AE\u4EF6</button>\n          <button type="button" class="danger" data-batch="delete" disabled>\u5220\u9664</button>\n          <select id="batch-move-target" aria-label="\u8F6C\u79FB\u5230" disabled><option value="">\u8F6C\u79FB\u5230\u2026</option></select>\n          <button type="button" class="secondary" data-batch="move" disabled>\u8F6C\u79FB</button>\n          <button type="button" class="secondary hidden" data-batch="restore" disabled>\u6062\u590D</button>\n          <button type="button" class="danger hidden" data-batch="purge" disabled>\u5F7B\u5E95\u5220\u9664</button>\n        </div>\n        <p class="muted hidden" id="trash-note">\u56DE\u6536\u7AD9\u90AE\u4EF6\u4FDD\u7559 30 \u5929\uFF0C\u8D85\u671F\u81EA\u52A8\u5F7B\u5E95\u6E05\u7406\u3002</p>\n        <div class="mail-layout">\n          <div class="mail-list panel"><div id="mail-list" class="mail-items"><div class="empty">\u6B63\u5728\u52A0\u8F7D\u90AE\u4EF6\u2026</div></div></div>\n          <div id="mail-detail" class="mail-detail panel"><div class="empty detail-empty">\u9009\u62E9\u4E00\u5C01\u90AE\u4EF6\u67E5\u770B\u8BE6\u60C5</div></div>\n        </div>\n      </section>\n\n      <section id="view-compose" class="view hidden">\n        <div class="panel content-panel">\n          <h3>\u5199\u90AE\u4EF6</h3>\n          <p class="muted" id="compose-hint">\u901A\u8FC7 Resend \u53D1\u9001\u3002\u53D1\u4EF6\u57DF\u540D\u9700\u5148\u5728 Resend \u9A8C\u8BC1\u5E76\u914D\u7F6E DKIM/SPF/DMARC\u3002</p>\n          <form id="compose-form" class="compose-form">\n            <label>\u53D1\u4EF6\u5730\u5740<select id="compose-from" required></select></label>\n            <label>\u6536\u4EF6\u4EBA<input id="compose-to" placeholder="\u591A\u4E2A\u5730\u5740\u7528\u9017\u53F7\u5206\u9694" required></label>\n            <label>\u6284\u9001\uFF08\u53EF\u9009\uFF09<input id="compose-cc" placeholder="\u591A\u4E2A\u5730\u5740\u7528\u9017\u53F7\u5206\u9694"></label>\n            <label>\u4E3B\u9898<input id="compose-subject" required></label>\n            <label>\u6B63\u6587<textarea id="compose-text" rows="12" required></textarea></label>\n            <input type="hidden" id="compose-reply-id">\n            <div><button type="submit">\u53D1\u9001</button></div>\n          </form>\n        </div>\n      </section>\n\n      <section id="view-sent" class="view hidden">\n        <div class="panel content-panel">\n          <h3>\u5DF2\u53D1\u9001</h3>\n          <p class="muted" id="sent-hint"></p>\n          <div id="sent-list" class="simple-list"></div>\n        </div>\n      </section>\n\n      <section id="view-addresses" class="view hidden">\n        <div class="panel content-panel">\n          <h3>\u90AE\u7BB1\u5730\u5740</h3>\n          <p class="muted" id="address-hint"></p>\n          <form id="address-form" class="address-form admin-only hidden">\n            <input id="address-input" type="email" placeholder="\u4F8B\u5982 support@your-domain.com" required>\n            <input id="address-display" placeholder="\u663E\u793A\u540D\uFF08\u53EF\u9009\uFF09">\n            <select id="address-owner"><option value="">\u672A\u5206\u914D</option></select>\n            <input id="address-forward" type="email" placeholder="\u8F6C\u53D1\u5230\uFF08\u53EF\u9009\uFF0C\u9700\u5DF2\u5728 Cloudflare \u9A8C\u8BC1\uFF09">\n            <input id="address-note" placeholder="\u5907\u6CE8\uFF08\u53EF\u9009\uFF09">\n            <button>\u521B\u5EFA\u5730\u5740</button>\n          </form>\n          <div id="address-unassigned" class="unassigned-banner hidden"></div>\n          <div id="address-list" class="simple-list"></div>\n        </div>\n      </section>\n\n      <section id="view-users" class="view hidden">\n        <div class="panel content-panel">\n          <h3>\u7528\u6237\u8D26\u6237</h3>\n          <p class="muted">\u7BA1\u7406\u5458\u53EF\u67E5\u770B\u548C\u7BA1\u7406\u5168\u90E8\u8D26\u6237\u3001\u5168\u90E8\u90AE\u7BB1\u5730\u5740\u548C\u5168\u90E8\u90AE\u4EF6\uFF1B\u666E\u901A\u7528\u6237\u53EA\u80FD\u770B\u5230\u5206\u914D\u7ED9\u81EA\u5DF1\u7684\u5730\u5740\u4E0E\u90AE\u4EF6\u3002</p>\n          <form id="user-form" class="user-form">\n            <input id="user-username" placeholder="\u7528\u6237\u540D" required>\n            <input id="user-display" placeholder="\u663E\u793A\u540D\uFF08\u53EF\u9009\uFF09">\n            <input id="user-password" type="password" placeholder="\u521D\u59CB\u5BC6\u7801\uFF08\u81F3\u5C11 8 \u4F4D\uFF09" required>\n            <select id="user-role"><option value="user">\u666E\u901A\u7528\u6237</option><option value="admin">\u7BA1\u7406\u5458</option></select>\n            <select id="user-bind-address"><option value="">\u7ED1\u5B9A\u90AE\u7BB1\uFF08\u53EF\u9009\uFF09\uFF1A\u4E0D\u7ED1\u5B9A</option></select>\n            <input id="user-bind-new" type="email" placeholder="\u6216\u8F93\u5165\u65B0\u90AE\u7BB1\u5730\u5740\u521B\u5EFA\u5E76\u7ED1\u5B9A\uFF08\u53EF\u9009\uFF09">\n            <button>\u521B\u5EFA\u8D26\u6237</button>\n          </form>\n          <div id="user-list" class="simple-list"></div>\n        </div>\n      </section>\n\n      <section id="view-rules" class="view hidden">\n        <div class="panel content-panel">\n          <h3>\u90AE\u4EF6\u5904\u7406\u89C4\u5219</h3>\n          <p class="muted">\u89C4\u5219\u5728\u90AE\u4EF6\u5165\u5E93\u540E\u6267\u884C\uFF0C\u5BF9\u5168\u90E8\u90AE\u4EF6\u751F\u6548\u3002\u5F53\u524D\u652F\u6301\u5F52\u6863\u3001\u6807\u8BB0\u5DF2\u8BFB\uFF1B\u201C\u963B\u6B62\u201D\u4EC5\u4F5C\u89C4\u5219\u5B9A\u4E49\uFF0C\u4E0D\u80FD\u64A4\u56DE\u5DF2\u63A5\u6536\u90AE\u4EF6\u3002</p>\n          <form id="rule-form" class="rule-form">\n            <input id="rule-name" placeholder="\u89C4\u5219\u540D\u79F0" required>\n            <select id="rule-field"><option value="from">\u53D1\u4EF6\u4EBA</option><option value="to">\u6536\u4EF6\u4EBA</option><option value="subject">\u4E3B\u9898</option><option value="text">\u6B63\u6587</option></select>\n            <select id="rule-operator"><option value="contains">\u5305\u542B</option><option value="equals">\u7B49\u4E8E</option><option value="starts_with">\u5F00\u5934\u4E3A</option></select>\n            <input id="rule-value" placeholder="\u5339\u914D\u5185\u5BB9" required>\n            <select id="rule-action"><option value="archive">\u81EA\u52A8\u5F52\u6863</option><option value="mark_read">\u6807\u8BB0\u5DF2\u8BFB</option><option value="block">\u963B\u6B62\uFF08\u4EC5\u8BB0\u5F55\uFF09</option></select>\n            <button>\u521B\u5EFA\u89C4\u5219</button>\n          </form>\n          <div id="rule-list" class="simple-list"></div>\n        </div>\n      </section>\n      <section id="view-settings" class="view hidden">\n        <div class="settings-wrap" id="settings-wrap"></div>\n      </section>\n      <div id="toast" class="toast" role="status"></div>\n    </main>\n  </div>\n  <script src="/app.js"></script>\n</body>\n</html>\n';

// public/app.js
var app_default = '(() => {\n  const $ = (id) => document.getElementById(id);\n  sessionStorage.removeItem("email_manager_token");\n  let me = null;\n  let features = {};\n  let addresses = [];\n  let users = [];\n  let selectedId = null;\n  const checkedIds = new Set();\n  let mailCursor = null;\n  let listAppended = false;\n  let pollTimer = null;\n  let currentView = "inbox";\n  let toastTimer;\n\n  const isAdmin = () => me && me.role === "admin";\n  const mailbox = () => $("mailbox-switcher").value || "";\n\n  function notify(message) {\n    const el = $("toast");\n    el.textContent = message;\n    el.classList.add("show");\n    clearTimeout(toastTimer);\n    toastTimer = setTimeout(() => el.classList.remove("show"), 3200);\n  }\n\n  async function api(path, options = {}) {\n    const response = await fetch(path, {\n      ...options,\n      credentials: "same-origin",\n      headers: {\n        ...(options.body ? { "content-type": "application/json" } : {}),\n        ...(options.headers || {})\n      }\n    });\n    const type = response.headers.get("content-type") || "";\n    if (!response.ok) {\n      const data = type.includes("json") ? await response.json() : {};\n      const error = new Error(data.error || `HTTP ${response.status}`);\n      error.status = response.status;\n      throw error;\n    }\n    return type.includes("json") ? response.json() : response;\n  }\n\n  function escapeText(value) {\n    return String(value ?? "").replace(/[&<>"\']/g, (c) => ({\n      "&": "&amp;", "<": "&lt;", ">": "&gt;", \'"\': "&quot;", "\'": "&#39;"\n    })[c]);\n  }\n\n  function fmtDate(value) {\n    if (!value) return "\u65F6\u95F4\u672A\u77E5";\n    const d = new Date(value);\n    return Number.isNaN(d.getTime()) ? value : d.toLocaleString();\n  }\n\n  function parseJsonList(value) {\n    try { const parsed = JSON.parse(value || "[]"); return Array.isArray(parsed) ? parsed : []; }\n    catch { return value ? [value] : []; }\n  }\n\n\n  // ---------- Presentation helpers ----------\n  function senderName(value) {\n    const raw = String(value || "").trim();\n    const match = raw.match(/^"?([^"<]+?)"?\\s*<[^>]+>$/);\n    return (match ? match[1].trim() : raw) || "\u672A\u77E5\u53D1\u4EF6\u4EBA";\n  }\n  function avatarHtml(name, large) {\n    const label = senderName(name);\n    let hash = 0;\n    for (const ch of label.toLowerCase()) hash = (hash * 31 + ch.codePointAt(0)) >>> 0;\n    const hue = hash % 360;\n    const initial = [...label][0] || "?";\n    return `<span class="avatar${large ? " lg" : ""}" aria-hidden="true" ` +\n      `style="--avatar-hue:${hue}">${escapeText(initial.toUpperCase())}</span>`;\n  }\n  function fmtTime(value) {\n    if (!value) return "";\n    const d = new Date(value);\n    if (Number.isNaN(d.getTime())) return value;\n    const now = new Date();\n    const sameDay = d.toDateString() === now.toDateString();\n    if (sameDay) return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false });\n    if (d.getFullYear() === now.getFullYear())\n      return d.toLocaleDateString([], { month: "numeric", day: "numeric" });\n    return d.toLocaleDateString([], { year: "numeric", month: "numeric", day: "numeric" });\n  }\n\n  // Many senders ship HTML-only mail (no text/plain part). Derive readable\n  // text from the HTML so the detail view is never blank.\n  function htmlToText(html) {\n    if (!html) return "";\n    const doc = new DOMParser().parseFromString(html, "text/html");\n    doc.querySelectorAll("script,style,head,title,meta,link").forEach((el) => el.remove());\n    doc.querySelectorAll("br").forEach((el) => el.replaceWith("\\n"));\n    doc.querySelectorAll("p,div,tr,li,h1,h2,h3,h4,h5,h6,blockquote").forEach((el) => {\n      el.append("\\n");\n    });\n    return (doc.body ? doc.body.textContent : "")\n      .replace(/[ \\t]+\\n/g, "\\n")\n      .replace(/\\n{3,}/g, "\\n\\n")\n      .trim();\n  }\n\n  // ---------- Auth ----------\n  function showLoginTab(tab) {\n    document.querySelectorAll("[data-login-tab]").forEach((el) =>\n      el.classList.toggle("active", el.dataset.loginTab === tab));\n    $("login-form").classList.toggle("hidden", tab !== "account");\n    $("bootstrap-form").classList.toggle("hidden", tab !== "bootstrap");\n    $("token-form").classList.toggle("hidden", tab !== "token");\n    $("login-error").textContent = "";\n  }\n\n  async function refreshMe() {\n    const data = await api("/api/auth/me");\n    features = data.features || {};\n    me = data.authenticated ? data.user : null;\n    $("bootstrap-tab").classList.toggle("hidden", !data.bootstrapRequired);\n    if (data.bootstrapRequired && !me) showLoginTab("bootstrap");\n    return data;\n  }\n\n  async function showApp() {\n    $("login").classList.add("hidden");\n    $("app").classList.remove("hidden");\n    document.querySelectorAll(".admin-only").forEach((el) =>\n      el.classList.toggle("hidden", !isAdmin()));\n    $("current-user").innerHTML =\n      `${avatarHtml(me.display_name || me.username)}<span class="who"><b>${escapeText(me.display_name || me.username)}</b>` +\n      `<small>${isAdmin() ? "\u7BA1\u7406\u5458" : "\u666E\u901A\u7528\u6237"}</small></span>`;\n    $("address-hint").textContent = isAdmin()\n      ? (features.routingSyncConfigured\n          ? "\u7BA1\u7406\u5458\u53EF\u7BA1\u7406\u5168\u90E8\u5730\u5740\u3002\u521B\u5EFA/\u505C\u7528/\u5220\u9664\u4F1A\u81EA\u52A8\u540C\u6B65 Cloudflare Email Routing \u89C4\u5219\uFF1B\u8F6C\u53D1\u76EE\u6807\u5FC5\u987B\u5148\u5728 Cloudflare \u4E2D\u9A8C\u8BC1\u3002"\n          : "\u7BA1\u7406\u5458\u53EF\u7BA1\u7406\u5168\u90E8\u5730\u5740\u3002\u672A\u914D\u7F6E CF_API_TOKEN / CF_ZONE_ID\uFF0C\u5730\u5740\u53EA\u4FDD\u5B58\u5728\u672C\u5730\uFF08\u72B6\u6001\uFF1A\u5F85\u624B\u52A8\u914D\u7F6E\uFF09\uFF0C\u9700\u5728 Cloudflare Email Routing \u624B\u52A8\u5EFA Send to a Worker \u89C4\u5219\u3002\u8F6C\u53D1\u76EE\u6807\u5FC5\u987B\u5148\u5728 Cloudflare \u4E2D\u9A8C\u8BC1\u3002")\n      : "\u4EE5\u4E0B\u662F\u5206\u914D\u7ED9\u4F60\u7684\u90AE\u7BB1\u5730\u5740\u3002\u9700\u8981\u65B0\u589E\u6216\u8C03\u6574\u8BF7\u8054\u7CFB\u7BA1\u7406\u5458\u3002";\n    $("sent-hint").textContent = isAdmin()\n      ? "\u7BA1\u7406\u5458\u53EF\u67E5\u770B\u5168\u90E8\u7528\u6237\u7684\u53D1\u9001\u8BB0\u5F55\u3002"\n      : "\u4F60\u53D1\u9001\u7684\u90AE\u4EF6\u8BB0\u5F55\u3002";\n    if (!features.sendConfigured) {\n      $("compose-hint").textContent =\n        "\u53D1\u4FE1\u5C1A\u672A\u914D\u7F6E\uFF1A\u7BA1\u7406\u5458\u9700\u5728 Resend \u9A8C\u8BC1\u57DF\u540D\u5E76\u8BBE\u7F6E RESEND_API_KEY \u540E\u624D\u80FD\u53D1\u9001\uFF0C\u73B0\u5728\u63D0\u4EA4\u4F1A\u8FD4\u56DE\u660E\u786E\u9519\u8BEF\u3002";\n    }\n    // Users first: address rows render an owner <select> from the user list,\n    // and rendering before users load would silently unassign owners on save.\n    if (isAdmin()) await loadUsers();\n    await loadAddresses();\n    await Promise.all([loadStats(), loadEmails()]);\n    startPolling();\n  }\n\n  // Gentle auto-refresh: every 30s while the tab is visible and the inbox\n  // is showing. Skips the list if the user paged deeper with load-more so\n  // their place is not reset; stats still update.\n  function startPolling() {\n    if (pollTimer) return;\n    const tick = async () => {\n      if (!me || document.hidden || !["inbox","spam","trash"].includes(currentView)) return;\n      try {\n        await loadStats();\n        if (!listAppended) await loadEmails();\n      } catch { /* transient; next tick retries */ }\n    };\n    pollTimer = setInterval(tick, 30000);\n    document.addEventListener("visibilitychange", () => {\n      if (!document.hidden) tick();\n    });\n  }\n\n  async function logout() {\n    try { await api("/api/auth/logout", { method: "POST" }); } catch { /* ignore */ }\n    token = "";\n    me = null;\n    sessionStorage.removeItem("email_manager_token");\n    $("app").classList.add("hidden");\n    $("login").classList.remove("hidden");\n    await refreshMe().catch(() => {});\n  }\n\n  // ---------- Mailbox switcher / addresses ----------\n  function renderMailboxSwitcher() {\n    const current = mailbox();\n    const options = [`<option value="">${isAdmin() ? "\u5168\u90E8\u90AE\u7BB1" : "\u6211\u7684\u5168\u90E8\u90AE\u7BB1"}</option>`]\n      .concat(addresses.map((a) =>\n        `<option value="${escapeText(a.address)}">${escapeText(a.address)}${isAdmin() && a.owner_username ? `\uFF08${escapeText(a.owner_username)}\uFF09` : ""}</option>`));\n    $("mailbox-switcher").innerHTML = options.join("");\n    if ([...$("mailbox-switcher").options].some((o) => o.value === current)) {\n      $("mailbox-switcher").value = current;\n    }\n    const fromOptions = addresses.filter((a) => a.enabled).map((a) =>\n      `<option value="${escapeText(a.address)}">${escapeText(a.display_name ? `${a.display_name} <${a.address}>` : a.address)}</option>`);\n    $("compose-from").innerHTML = fromOptions.join("") ||\n      \'<option value="">\uFF08\u6682\u65E0\u53EF\u7528\u53D1\u4EF6\u5730\u5740\uFF09</option>\';\n  }\n\n  function routingLabel(a) {\n    if (a.routing_status === "synced") return "\u8DEF\u7531\u5DF2\u540C\u6B65";\n    if (a.routing_status === "error") return `\u8DEF\u7531\u540C\u6B65\u5931\u8D25\uFF1A${a.routing_error || ""}`;\n    return "\u5F85\u624B\u52A8\u914D\u7F6E\u8DEF\u7531";\n  }\n\n  async function assignAddress(addressId, ownerUserId) {\n    await api(`/api/addresses/${encodeURIComponent(addressId)}`, {\n      method: "PATCH", body: JSON.stringify({ ownerUserId })\n    });\n    await loadAddresses();\n    if (isAdmin()) await loadUsers();\n  }\n\n  function renderUserBindOptions() {\n    const select = $("user-bind-address");\n    if (!select) return;\n    const current = select.value;\n    const unassigned = addresses.filter((a) => !a.owner_user_id);\n    select.innerHTML = \'<option value="">\u7ED1\u5B9A\u90AE\u7BB1\uFF08\u53EF\u9009\uFF09\uFF1A\u4E0D\u7ED1\u5B9A</option>\' +\n      unassigned.map((a) =>\n        `<option value="${escapeText(a.id)}">\u7ED1\u5B9A\u672A\u5206\u914D\u90AE\u7BB1\uFF1A${escapeText(a.address)}</option>`).join("");\n    if ([...select.options].some((o) => o.value === current)) select.value = current;\n  }\n\n  async function loadAddresses() {\n    if (isAdmin() && users.length === 0) await loadUsers();\n    const data = await api("/api/addresses");\n    addresses = data.addresses;\n    renderMailboxSwitcher();\n    renderBatchTargets();\n    renderUserBindOptions();\n    const unassignedCount = isAdmin() ? addresses.filter((a) => !a.owner_user_id).length : 0;\n    const banner = $("address-unassigned");\n    banner.classList.toggle("hidden", unassignedCount === 0);\n    banner.textContent = unassignedCount\n      ? `\u6709 ${unassignedCount} \u4E2A\u90AE\u7BB1\u5730\u5740\u5C1A\u672A\u5206\u914D\u7ED9\u4EFB\u4F55\u7528\u6237\uFF08\u666E\u901A\u7528\u6237\u770B\u4E0D\u5230\u8FD9\u4E9B\u5730\u5740\u7684\u90AE\u4EF6\uFF09\uFF0C\u5728\u4E0B\u65B9\u6BCF\u884C\u9009\u62E9\u6240\u5C5E\u7528\u6237\u5373\u53EF\u7ACB\u5373\u751F\u6548\u3002`\n      : "";\n    $("address-list").innerHTML = addresses.map((a) => `\n      <div class="simple-row address-row" data-id="${escapeText(a.id)}">\n        ${avatarHtml(a.display_name || a.address)}\n        <div class="row-main">\n          <span class="row-title"><b>${escapeText(a.address)}</b>\n            <span class="pill ${a.enabled ? "ok" : ""}">${a.enabled ? "\u542F\u7528" : "\u505C\u7528"}</span>\n            ${isAdmin() && !a.owner_user_id ? \'<span class="pill unassigned">\u672A\u5206\u914D</span>\' : ""}\n            <span class="pill ${a.routing_status === "synced" ? "ok" : a.routing_status === "error" ? "err" : "warn"}">${escapeText(routingLabel(a))}</span>\n          </span>\n          <small>${[a.display_name, isAdmin() ? `\u6240\u5C5E\uFF1A${a.owner_username || "\u672A\u5206\u914D"}` : "",\n            a.forward_to ? `\u8F6C\u53D1\u5230 ${a.forward_to}` : "", a.note].filter(Boolean).map(escapeText).join(" \xB7 ")}</small>\n        </div>\n        ${isAdmin() ? `<div class="row-actions">\n          <select data-field="owner">\n            <option value="">\u672A\u5206\u914D</option>\n            ${users.map((u) => `<option value="${escapeText(u.id)}" ${u.id === a.owner_user_id ? "selected" : ""}>${escapeText(u.username)}</option>`).join("")}\n            ${a.owner_user_id && !users.some((u) => u.id === a.owner_user_id)\n              ? `<option value="${escapeText(a.owner_user_id)}" selected>${escapeText(a.owner_username || "\u5F53\u524D\u6240\u5C5E\u7528\u6237")}</option>` : ""}\n          </select>\n          <input data-field="forward" type="email" placeholder="\u8F6C\u53D1\u5230\uFF08\u53EF\u9009\uFF09" value="${escapeText(a.forward_to || "")}">\n          <button class="secondary" data-action="save">\u4FDD\u5B58</button>\n          <button class="secondary" data-action="toggle">${a.enabled ? "\u505C\u7528" : "\u542F\u7528"}</button>\n          <button class="danger" data-action="delete">\u5220\u9664</button>\n        </div>` : ""}\n      </div>`).join("") || \'<div class="empty">\u6682\u65E0\u90AE\u7BB1\u5730\u5740</div>\';\n\n    $("address-list").querySelectorAll(".address-row").forEach((row) => {\n      const id = row.dataset.id;\n      const address = addresses.find((a) => a.id === id);\n      const ownerSelect = row.querySelector(\'[data-field="owner"]\');\n      if (ownerSelect) ownerSelect.addEventListener("change", async () => {\n        ownerSelect.disabled = true;\n        try {\n          await assignAddress(id, ownerSelect.value || null);\n          notify(ownerSelect.value ? "\u5DF2\u5206\u914D\uFF0C\u7ACB\u5373\u751F\u6548" : "\u5DF2\u8BBE\u4E3A\u672A\u5206\u914D");\n        } catch (e) { notify(e.message); await loadAddresses(); }\n      });\n      row.querySelectorAll("[data-action]").forEach((button) => {\n        button.addEventListener("click", async () => {\n          try {\n            if (button.dataset.action === "save") {\n              const result = await api(`/api/addresses/${encodeURIComponent(id)}`, {\n                method: "PATCH",\n                body: JSON.stringify({\n                  ownerUserId: row.querySelector(\'[data-field="owner"]\').value || null,\n                  forwardTo: row.querySelector(\'[data-field="forward"]\').value.trim() || null\n                })\n              });\n              notify(result.address.routing_status === "error"\n                ? `\u5DF2\u4FDD\u5B58\uFF0C\u4F46\u8DEF\u7531\u540C\u6B65\u5931\u8D25\uFF1A${result.address.routing_error}` : "\u5730\u5740\u5DF2\u66F4\u65B0");\n            } else if (button.dataset.action === "toggle") {\n              await api(`/api/addresses/${encodeURIComponent(id)}`, {\n                method: "PATCH", body: JSON.stringify({ enabled: !address.enabled })\n              });\n              notify(address.enabled ? "\u5730\u5740\u5DF2\u505C\u7528" : "\u5730\u5740\u5DF2\u542F\u7528");\n            } else if (button.dataset.action === "delete") {\n              if (!confirm(`\u5220\u9664\u90AE\u7BB1\u5730\u5740 ${address.address}\uFF1F\u5DF2\u6709\u90AE\u4EF6\u4E0D\u4F1A\u88AB\u5220\u9664\u3002`)) return;\n              const reject = confirm("\u540C\u65F6\u628A\u8BE5\u5730\u5740\u52A0\u5165\u62D2\u6536\u540D\u5355\u5417\uFF1F\u52A0\u5165\u540E\u53D1\u5F80\u8BE5\u5730\u5740\u7684\u90AE\u4EF6\u4F1A\u88AB\u76F4\u63A5\u62D2\u6536\u3001\u4E0D\u518D\u81EA\u52A8\u767B\u8BB0\u3002");\n              const result = await api(`/api/addresses/${encodeURIComponent(id)}${reject ? "?reject=1" : ""}`, { method: "DELETE" });\n              notify(result.warning || "\u5730\u5740\u5DF2\u5220\u9664");\n            }\n            await loadAddresses();\n            if (isAdmin()) await loadUsers();\n          } catch (e) { notify(e.message); }\n        });\n      });\n    });\n  }\n\n  // ---------- Users (admin) ----------\n  async function loadUsers() {\n    if (!isAdmin()) return;\n    const data = await api("/api/users");\n    users = data.users;\n    $("address-owner").innerHTML = \'<option value="">\u672A\u5206\u914D</option>\' + users.map((u) =>\n      `<option value="${escapeText(u.id)}">${escapeText(u.username)}${u.role === "admin" ? "\uFF08\u7BA1\u7406\u5458\uFF09" : ""}</option>`).join("");\n    renderUserBindOptions();\n    $("user-list").innerHTML = users.map((u) => {\n      const mine = addresses.filter((a) => a.owner_user_id === u.id);\n      const candidates = addresses.filter((a) => a.owner_user_id !== u.id);\n      return `\n      <div class="simple-row" data-id="${escapeText(u.id)}" style="flex-wrap:wrap">\n        ${avatarHtml(u.display_name || u.username)}\n        <div class="row-main">\n          <span class="row-title"><b>${escapeText(u.display_name || u.username)}</b>\n            <span class="pill ${u.role === "admin" ? "accent" : ""}">${u.role === "admin" ? "\u7BA1\u7406\u5458" : "\u666E\u901A\u7528\u6237"}</span>\n            <span class="pill ${u.enabled ? "ok" : "err"}">${u.enabled ? "\u542F\u7528" : "\u505C\u7528"}</span>\n          </span>\n          <small>@${escapeText(u.username)} \xB7 ${mine.length} \u4E2A\u90AE\u7BB1\u5730\u5740 \xB7 \u521B\u5EFA\u4E8E ${escapeText(fmtDate(u.created_at))}</small>\n        </div>\n        <div class="row-actions">\n          <button class="secondary" data-action="reset">\u91CD\u7F6E\u5BC6\u7801</button>\n          <button class="secondary" data-action="toggle">${u.enabled ? "\u505C\u7528" : "\u542F\u7528"}</button>\n          <button class="secondary" data-action="role">${u.role === "admin" ? "\u964D\u4E3A\u666E\u901A\u7528\u6237" : "\u5347\u4E3A\u7BA1\u7406\u5458"}</button>\n          <button class="danger" data-action="delete">\u5220\u9664</button>\n        </div>\n        <div class="user-bind">\n          <div class="addr-chips">\n            ${mine.length ? mine.map((a) => `<span class="addr-chip">${escapeText(a.address)}<button type="button" data-unbind="${escapeText(a.id)}" title="\u89E3\u7ED1\uFF08\u8BBE\u4E3A\u672A\u5206\u914D\uFF09" aria-label="\u89E3\u7ED1 ${escapeText(a.address)}">\xD7</button></span>`).join("")\n              : \'<span class="addr-none">\u5C1A\u672A\u7ED1\u5B9A\u90AE\u7BB1\u5730\u5740\uFF0C\u8BE5\u7528\u6237\u767B\u5F55\u540E\u770B\u4E0D\u5230\u4EFB\u4F55\u90AE\u4EF6</span>\'}\n          </div>\n          <div class="user-assign">\n            <select data-field="assign" aria-label="\u4E3A ${escapeText(u.username)} \u5206\u914D\u90AE\u7BB1">\n              <option value="">\u9009\u62E9\u8981\u5206\u914D\u7684\u90AE\u7BB1\u2026</option>\n              ${candidates.map((a) => `<option value="${escapeText(a.id)}">${escapeText(a.address)}${a.owner_user_id ? `\uFF08\u5F53\u524D\uFF1A${escapeText(a.owner_username || "\u5176\u4ED6\u7528\u6237")}\uFF09` : "\uFF08\u672A\u5206\u914D\uFF09"}</option>`).join("")}\n            </select>\n            <button type="button" class="secondary" data-action="assign">\u5206\u914D\u90AE\u7BB1</button>\n          </div>\n        </div>\n      </div>`;\n    }).join("") || \'<div class="empty">\u6682\u65E0\u7528\u6237</div>\';\n\n    $("user-list").querySelectorAll(".simple-row").forEach((row) => {\n      const id = row.dataset.id;\n      const user = users.find((u) => u.id === id);\n      row.querySelectorAll("[data-unbind]").forEach((button) => {\n        button.addEventListener("click", async () => {\n          const addr = addresses.find((a) => a.id === button.dataset.unbind);\n          if (!confirm(`\u89E3\u7ED1 ${addr ? addr.address : "\u8BE5\u90AE\u7BB1"}\uFF1F\u89E3\u7ED1\u540E\u53D8\u4E3A\u672A\u5206\u914D\uFF0C${user.username} \u5C06\u770B\u4E0D\u5230\u5B83\u7684\u90AE\u4EF6\u3002`)) return;\n          try { await assignAddress(button.dataset.unbind, null); notify("\u5DF2\u89E3\u7ED1\uFF0C\u90AE\u7BB1\u53D8\u4E3A\u672A\u5206\u914D"); }\n          catch (e) { notify(e.message); }\n        });\n      });\n      row.querySelectorAll("[data-action]").forEach((button) => {\n        button.addEventListener("click", async () => {\n          try {\n            if (button.dataset.action === "assign") {\n              const select = row.querySelector(\'[data-field="assign"]\');\n              const addr = addresses.find((a) => a.id === select.value);\n              if (!addr) { notify("\u8BF7\u5148\u9009\u62E9\u8981\u5206\u914D\u7684\u90AE\u7BB1"); return; }\n              if (addr.owner_user_id && !confirm(`${addr.address} \u5F53\u524D\u5C5E\u4E8E ${addr.owner_username || "\u5176\u4ED6\u7528\u6237"}\uFF0C\u8F6C\u79FB\u7ED9 ${user.username}\uFF1F\u539F\u7528\u6237\u5C06\u770B\u4E0D\u5230\u5B83\u7684\u90AE\u4EF6\u3002`)) return;\n              await assignAddress(addr.id, user.id);\n              notify(`\u5DF2\u628A ${addr.address} \u5206\u914D\u7ED9 ${user.username}`);\n              return;\n            } else if (button.dataset.action === "reset") {\n              const password = prompt(`\u4E3A ${user.username} \u8BBE\u7F6E\u65B0\u5BC6\u7801\uFF08\u81F3\u5C11 8 \u4F4D\uFF09\uFF1A`);\n              if (!password) return;\n              await api(`/api/users/${id}`, { method: "PATCH", body: JSON.stringify({ password }) });\n              notify("\u5BC6\u7801\u5DF2\u91CD\u7F6E\uFF0C\u8BE5\u7528\u6237\u73B0\u6709\u767B\u5F55\u5DF2\u5931\u6548");\n            } else if (button.dataset.action === "toggle") {\n              await api(`/api/users/${id}`, {\n                method: "PATCH", body: JSON.stringify({ enabled: !user.enabled })\n              });\n              notify(user.enabled ? "\u8D26\u6237\u5DF2\u505C\u7528" : "\u8D26\u6237\u5DF2\u542F\u7528");\n            } else if (button.dataset.action === "role") {\n              await api(`/api/users/${id}`, {\n                method: "PATCH",\n                body: JSON.stringify({ role: user.role === "admin" ? "user" : "admin" })\n              });\n              notify("\u89D2\u8272\u5DF2\u66F4\u65B0");\n            } else if (button.dataset.action === "delete") {\n              if (!confirm(`\u5220\u9664\u8D26\u6237 ${user.username}\uFF1F\u5176\u90AE\u7BB1\u5730\u5740\u548C\u90AE\u4EF6\u4F1A\u4FDD\u7559\u5E76\u53D8\u4E3A\u672A\u5206\u914D\u3002`)) return;\n              await api(`/api/users/${id}`, { method: "DELETE" });\n              notify("\u8D26\u6237\u5DF2\u5220\u9664");\n            }\n            await loadUsers(); await loadAddresses();\n          } catch (e) { notify(e.message); }\n        });\n      });\n    });\n  }\n\n  // ---------- Inbound mail ----------\n  async function loadStats() {\n    const params = new URLSearchParams();\n    if (mailbox()) params.set("mailbox", mailbox());\n    const data = await api(`/api/stats?${params}`);\n    $("stat-total").textContent = data.total;\n    $("stat-unread").textContent = data.unread;\n    $("stat-today").textContent = data.today;\n  }\n\n  function mailItemHtml(mail) {\n    return `\n      <div class="mail-item ${selectedId === mail.id ? "selected" : ""} ${mail.status === "unread" ? "unread" : ""}" data-id="${escapeText(mail.id)}">\n        <input type="checkbox" class="mail-check" data-check="${escapeText(mail.id)}" ${checkedIds.has(mail.id) ? "checked" : ""} aria-label="\u9009\u62E9\u90AE\u4EF6">\n        <button type="button" class="mail-open" data-open="${escapeText(mail.id)}">\n        ${avatarHtml(mail.header_from || mail.envelope_from)}\n        <span class="mail-main">\n          <span class="mail-from"><span class="sender">${mail.status === "unread" ? \'<i class="unread-dot"></i>\' : ""}${escapeText(senderName(mail.header_from || mail.envelope_from))}</span><small>${escapeText(fmtTime(mail.received_at))}</small></span>\n          <span class="mail-subject">${escapeText(mail.subject || "(\u65E0\u4E3B\u9898)")}</span>\n          <span class="mail-meta">${escapeText(mail.envelope_to)}</span>\n        </span>\n        </button>\n      </div>`;\n  }\n\n\n  function updateBatchBar() {\n    const n = checkedIds.size;\n    $("batch-count").textContent = `\u5DF2\u9009 ${n} \u5C01`;\n    document.querySelectorAll("[data-batch]").forEach((b) => { b.disabled = n === 0; });\n    $("batch-move-target").disabled = n === 0;\n    const boxes = document.querySelectorAll(".mail-check");\n    const all = $("batch-select-all");\n    all.checked = boxes.length > 0 && [...boxes].every((b) => b.checked);\n    all.indeterminate = n > 0 && !all.checked;\n  }\n\n  function renderBatchTargets() {\n    const sel = $("batch-move-target");\n    const current = sel.value;\n    sel.innerHTML = \'<option value="">\u8F6C\u79FB\u5230\u2026</option>\' + addresses.map((a) =>\n      `<option value="${escapeText(a.address)}">${escapeText(a.address)}</option>`).join("");\n    sel.value = current;\n  }\n\n  async function runBatch(action) {\n    const ids = [...checkedIds];\n    if (!ids.length) return;\n    const payload = { ids, action };\n    if (action === "delete" && !confirm(`\u5C06\u9009\u4E2D\u7684 ${ids.length} \u5C01\u90AE\u4EF6\u79FB\u5165\u56DE\u6536\u7AD9\uFF1F30 \u5929\u5185\u53EF\u6062\u590D\u3002`)) return;\n    if (action === "purge" && !confirm(`\u5F7B\u5E95\u5220\u9664\u9009\u4E2D\u7684 ${ids.length} \u5C01\u90AE\u4EF6\uFF1F\u539F\u59CB\u90AE\u4EF6\u548C\u9644\u4EF6\u4E5F\u4F1A\u5220\u9664\uFF0C\u4E0D\u80FD\u6062\u590D\u3002`)) return;\n    if (action === "move") {\n      payload.target = $("batch-move-target").value;\n      if (!payload.target) { notify("\u5148\u9009\u62E9\u8981\u8F6C\u79FB\u5230\u7684\u5730\u5740"); return; }\n    }\n    const result = await api("/api/emails/batch", {\n      method: "POST", body: JSON.stringify(payload)\n    });\n    notify(`\u6279\u91CF\u64CD\u4F5C\u5B8C\u6210\uFF1A\u6210\u529F ${result.done} \u5C01${result.skipped ? `\uFF0C\u8DF3\u8FC7 ${result.skipped} \u5C01` : ""}`);\n    checkedIds.clear();\n    if (["delete","purge","restore"].includes(action) && ids.includes(selectedId)) {\n      selectedId = null;\n      $("mail-detail").classList.remove("detail-open");\n      $("mail-detail").innerHTML = \'<div class="empty detail-empty">\u9009\u62E9\u4E00\u5C01\u90AE\u4EF6\u67E5\u770B\u8BE6\u60C5</div>\';\n    }\n    await Promise.all([loadStats(), loadEmails()]);\n  }\n\n  async function loadEmails(append = false) {\n    if (!append) { mailCursor = null; listAppended = false; } else listAppended = true;\n    const q = $("search").value.trim();\n    const status = $("status-filter").value;\n    const params = new URLSearchParams({ limit: "60" });\n    if (q) params.set("q", q);\n    if (status) params.set("status", status);\n    if (mailbox()) params.set("mailbox", mailbox());\n    if (append && mailCursor) params.set("before", mailCursor);\n    const data = await api(`/api/emails?${params}`);\n    const list = $("mail-list");\n    mailCursor = data.nextCursor || null;\n    if (!append) { checkedIds.clear(); updateBatchBar(); }\n    if (!append && !data.emails.length) {\n      list.innerHTML = \'<div class="empty">\u6CA1\u6709\u627E\u5230\u90AE\u4EF6</div>\';\n      $("mail-detail").innerHTML = \'<div class="empty detail-empty">\u9009\u62E9\u4E00\u5C01\u90AE\u4EF6\u67E5\u770B\u8BE6\u60C5</div>\';\n      selectedId = null;\n      return;\n    }\n    const html = data.emails.map(mailItemHtml).join("");\n    if (append) {\n      const old = list.querySelector(".load-more-wrap");\n      if (old) old.remove();\n      list.insertAdjacentHTML("beforeend", html);\n    } else {\n      list.innerHTML = html;\n      if (!data.emails.some((mail) => mail.id === selectedId)) selectedId = null;\n    }\n    list.querySelectorAll(".mail-open:not([data-bound])").forEach((button) => {\n      button.dataset.bound = "1";\n      button.addEventListener("click", () => openEmail(button.dataset.open).catch((e) => notify(e.message)));\n    });\n    list.querySelectorAll(".mail-check:not([data-bound])").forEach((box) => {\n      box.dataset.bound = "1";\n      box.addEventListener("change", () => {\n        if (box.checked) checkedIds.add(box.dataset.check);\n        else checkedIds.delete(box.dataset.check);\n        updateBatchBar();\n      });\n    });\n    if (mailCursor) {\n      list.insertAdjacentHTML("beforeend",\n        \'<div class="load-more-wrap"><button type="button" class="secondary" id="load-more">\u52A0\u8F7D\u66F4\u591A</button></div>\');\n      $("load-more").addEventListener("click", async (event) => {\n        event.currentTarget.disabled = true;\n        event.currentTarget.textContent = "\u52A0\u8F7D\u4E2D\u2026";\n        try { await loadEmails(true); }\n        catch (e) { notify(e.message); event.currentTarget.disabled = false; event.currentTarget.textContent = "\u52A0\u8F7D\u66F4\u591A"; }\n      });\n    }\n  }\n\n  async function download(link) {\n    const response = await api(link.getAttribute("href"));\n    const blob = await response.blob();\n    const objectUrl = URL.createObjectURL(blob);\n    const a = document.createElement("a");\n    a.href = objectUrl;\n    a.download = link.dataset.filename || "message.eml";\n    document.body.appendChild(a);\n    a.click();\n    a.remove();\n    URL.revokeObjectURL(objectUrl);\n  }\n\n  async function openEmail(id, autoRead = true) {\n    selectedId = id;\n    const data = await api(`/api/emails/${id}`);\n    const e = data.email;\n    if (autoRead && e.status === "unread") {\n      e.status = "read";\n      api(`/api/emails/${id}/status`, {\n        method: "PATCH", body: JSON.stringify({ status: "read" })\n      }).then(() => loadStats()).catch(() => {});\n      const item = document.querySelector(`.mail-item[data-id="${CSS.escape(id)}"]`);\n      if (item) {\n        item.classList.remove("unread");\n        const dot = item.querySelector(".unread-dot");\n        if (dot) dot.remove();\n      }\n    }\n    const attachments = data.attachments || [];\n    const textBody = e.text_body || htmlToText(e.html_body);\n    const body = textBody || "(\u6B64\u90AE\u4EF6\u6CA1\u6709\u53EF\u663E\u793A\u7684\u6B63\u6587\uFF0C\u53EF\u4E0B\u8F7D\u539F\u59CB\u90AE\u4EF6\u67E5\u770B\u3002)";\n    // Inline images are referenced as cid:<content-id> and stored as\n    // attachments; swap them for data URLs so they render in the preview.\n    let htmlBody = e.html_body || "";\n    if (htmlBody.includes("cid:")) {\n      for (const a of attachments) {\n        if (!a.inline_content_id) continue;\n        const cid = String(a.inline_content_id).replace(/^<|>$/g, "");\n        if (!htmlBody.includes(`cid:${cid}`)) continue;\n        try {\n          const response = await fetch(`/api/attachments/${encodeURIComponent(a.id)}`, {\n            credentials: "same-origin",\n          });\n          if (!response.ok) continue;\n          const blob = await response.blob();\n          const dataUrl = await new Promise((resolve, reject) => {\n            const reader = new FileReader();\n            reader.onload = () => resolve(reader.result);\n            reader.onerror = reject;\n            reader.readAsDataURL(blob);\n          });\n          htmlBody = htmlBody.split(`cid:${cid}`).join(dataUrl);\n        } catch { /* leave the cid reference; alt text still shows */ }\n      }\n    }\n    const hasRemoteImages = /<img[^>]+src=["\']https?:\\/\\//i.test(htmlBody);\n    const buildPreview = (allowRemote) =>\n      `<!doctype html><html><head><meta charset="utf-8">` +\n      `<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; img-src data:${allowRemote ? " https: http:" : ""}; style-src \'unsafe-inline\'">` +\n      `<base target="_blank"><style>img{max-width:100%;height:auto}</style></head><body>${htmlBody}</body></html>`;\n    const htmlPreview = e.html_body ? buildPreview(true) : "";\n    $("mail-detail").innerHTML = `\n      <button type="button" class="secondary detail-back" id="detail-back">\u2190 \u8FD4\u56DE\u5217\u8868</button>\n      <div class="detail-actions detail-actions-top">\n        ${e.status === "trashed" ? `\n        <button data-action="restore">\u6062\u590D</button>\n        <a class="attachment" href="/api/emails/${encodeURIComponent(id)}/raw" data-download data-filename="${escapeText(id)}.eml">\u4E0B\u8F7D\u539F\u59CB\u90AE\u4EF6</a>\n        <button class="danger" data-action="delete">\u5F7B\u5E95\u5220\u9664</button>` : `\n        <button data-action="reply">\u56DE\u590D</button>\n        <button class="secondary" data-action="read">\u6807\u8BB0\u5DF2\u8BFB</button>\n        <button class="secondary" data-action="unread">\u6807\u8BB0\u672A\u8BFB</button>\n        <button class="secondary" data-action="archived">\u5F52\u6863</button>\n        <a class="attachment" href="/api/emails/${encodeURIComponent(id)}/raw" data-download data-filename="${escapeText(id)}.eml">\u4E0B\u8F7D\u539F\u59CB\u90AE\u4EF6</a>\n        <button class="danger" data-action="delete">\u5220\u9664</button>`}\n      </div>\n      <div class="detail-head">\n        <h3>${escapeText(e.subject || "(\u65E0\u4E3B\u9898)")}</h3>\n        <div class="detail-sender">\n          ${avatarHtml(e.header_from || e.envelope_from, true)}\n          <div class="who"><b>${escapeText(senderName(e.header_from || e.envelope_from))}</b>\n            <small>${escapeText(e.header_from || e.envelope_from)}</small></div>\n          <time>${escapeText(fmtDate(e.received_at))}</time>\n        </div>\n        <dl class="detail-fields">\n          <dt>\u6536\u4EF6\u4EBA</dt><dd>${escapeText(e.envelope_to)}</dd>\n          ${e.cc ? `<dt>\u6284\u9001</dt><dd>${escapeText(e.cc)}</dd>` : ""}\n          <dt>\u4FE1\u5C01\u53D1\u4EF6\u4EBA</dt><dd>${escapeText(e.envelope_from)}</dd>\n          ${e.processing_status !== "stored" ? `<dt>\u5904\u7406\u72B6\u6001</dt><dd>${escapeText(e.processing_status)}${e.error_message ? `\uFF08${escapeText(e.error_message)}\uFF09` : ""}</dd>` : ""}\n        </dl>\n      </div>\n      <h4>\u9644\u4EF6\uFF08${attachments.length}\uFF09</h4>\n      <div class="attachment-list">${attachments.map((a) =>\n        `<a class="attachment" href="/api/attachments/${encodeURIComponent(a.id)}" data-download data-filename="${escapeText(a.filename)}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m21.4 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"/></svg><span class="fname">${escapeText(a.filename)}</span><span class="fsize">${Math.ceil(a.size_bytes / 1024)} KB</span></a>`\n      ).join("") || \'<span class="muted">\u65E0\u9644\u4EF6</span>\'}</div>\n      <h4>\u6B63\u6587</h4>\n      ${e.html_body ? `<div class="detail-actions">\n        <button class="secondary" data-view-body="text">\u7EAF\u6587\u672C</button>\n        <button class="secondary" data-view-body="html">HTML \u9884\u89C8</button>\n      </div>` : ""}\n      <div class="detail-body${e.html_body ? " hidden" : ""}" id="detail-text">${escapeText(body)}</div>\n      ${e.html_body ? `<iframe class="detail-html" id="detail-html" sandbox="" referrerpolicy="no-referrer" srcdoc="${escapeText(htmlPreview)}"></iframe>` : ""}`;\n\n    $("mail-detail").classList.add("detail-open");\n    $("mail-detail").scrollTop = 0;\n    $("detail-back").addEventListener("click", () =>\n      $("mail-detail").classList.remove("detail-open"));\n    $("mail-detail").querySelectorAll("[data-action]").forEach((button) => {\n      button.addEventListener("click", async () => {\n        try {\n          const action = button.dataset.action;\n          if (action === "reply") {\n            startReply(e);\n            return;\n          }\n          if (action === "restore") {\n            await api(`/api/emails/${id}/restore`, { method: "POST" });\n            selectedId = null;\n            $("mail-detail").classList.remove("detail-open");\n            $("mail-detail").innerHTML = \'<div class="empty detail-empty">\u9009\u62E9\u4E00\u5C01\u90AE\u4EF6\u67E5\u770B\u8BE6\u60C5</div>\';\n            notify("\u90AE\u4EF6\u5DF2\u6062\u590D");\n            await Promise.all([loadStats(), loadEmails()]);\n            return;\n          }\n          if (action === "delete") {\n            const inTrash = e.status === "trashed";\n            if (!confirm(inTrash\n              ? "\u5F7B\u5E95\u5220\u9664\u8FD9\u5C01\u90AE\u4EF6\uFF1F\u539F\u59CB\u90AE\u4EF6\u548C\u9644\u4EF6\u4E5F\u4F1A\u4ECE\u5B58\u50A8\u4E2D\u5220\u9664\uFF0C\u4E0D\u80FD\u6062\u590D\u3002"\n              : "\u5C06\u8FD9\u5C01\u90AE\u4EF6\u79FB\u5165\u56DE\u6536\u7AD9\uFF1F30 \u5929\u5185\u53EF\u6062\u590D\u3002")) return;\n            await api(`/api/emails/${id}`, { method: "DELETE" });\n            selectedId = null;\n            $("mail-detail").classList.remove("detail-open");\n            $("mail-detail").innerHTML = \'<div class="empty detail-empty">\u9009\u62E9\u4E00\u5C01\u90AE\u4EF6\u67E5\u770B\u8BE6\u60C5</div>\';\n            notify(inTrash ? "\u90AE\u4EF6\u5DF2\u5F7B\u5E95\u5220\u9664" : "\u90AE\u4EF6\u5DF2\u79FB\u5165\u56DE\u6536\u7AD9");\n            await Promise.all([loadStats(), loadEmails()]);\n            return;\n          }\n          await api(`/api/emails/${id}/status`, {\n            method: "PATCH", body: JSON.stringify({ status: action })\n          });\n          notify("\u90AE\u4EF6\u72B6\u6001\u5DF2\u66F4\u65B0");\n          await Promise.all([loadStats(), loadEmails()]);\n          await openEmail(id, false);\n        } catch (err) { notify(err.message); }\n      });\n    });\n    $("mail-detail").querySelectorAll("[data-view-body]").forEach((button) => {\n      button.addEventListener("click", () => {\n        const showHtml = button.dataset.viewBody === "html";\n        $("detail-text").classList.toggle("hidden", showHtml);\n        const frame = $("detail-html");\n        if (frame) frame.classList.toggle("hidden", !showHtml);\n      });\n    });\n    const remoteButton = $("load-remote-images");\n    if (remoteButton) {\n      remoteButton.addEventListener("click", () => {\n        const frame = $("detail-html");\n        if (frame) frame.srcdoc = buildPreview(true);\n        remoteButton.remove();\n        const htmlButton = $("mail-detail").querySelector(\'[data-view-body="html"]\');\n        if (htmlButton) htmlButton.click();\n      });\n    }\n    // HTML-only mail: open straight into the rendered preview.\n    if (!e.text_body && e.html_body) {\n      const htmlButton = $("mail-detail").querySelector(\'[data-view-body="html"]\');\n      if (htmlButton) htmlButton.click();\n    }\n    $("mail-detail").querySelectorAll("[data-download]").forEach((link) => {\n      link.addEventListener("click", (event) => {\n        event.preventDefault();\n        download(link).catch((e) => notify(e.message));\n      });\n    });\n    $("mail-list").querySelectorAll(".mail-item").forEach((item) =>\n      item.classList.toggle("selected", item.dataset.id === id));\n  }\n\n  function startReply(email) {\n    switchView("compose");\n    const fromSelect = $("compose-from");\n    const own = addresses.find((a) =>\n      a.address.toLowerCase() === email.envelope_to.toLowerCase() && a.enabled);\n    if (own) fromSelect.value = own.address;\n    const replyTo = parseJsonList(email.reply_to)[0];\n    const target = (replyTo && replyTo.address) || email.header_from || email.envelope_from;\n    $("compose-to").value = target || "";\n    const subject = email.subject || "";\n    $("compose-subject").value = /^re:/i.test(subject) ? subject : `Re: ${subject}`;\n    $("compose-text").value =\n      `\\n\\n---- \u539F\u90AE\u4EF6 ----\\n\u53D1\u4EF6\u4EBA\uFF1A${email.header_from || email.envelope_from}\\n\u65F6\u95F4\uFF1A${fmtDate(email.received_at)}\\n\\n${email.text_body || htmlToText(email.html_body)}`;\n    $("compose-reply-id").value = email.id;\n    $("compose-text").focus();\n  }\n\n  // ---------- Sent ----------\n  async function loadSent() {\n    const params = new URLSearchParams({ limit: "60" });\n    if (mailbox()) params.set("mailbox", mailbox());\n    const data = await api(`/api/sent?${params}`);\n    $("sent-list").innerHTML = data.sent.map((s) => `\n      <div class="simple-row">\n        ${avatarHtml(s.from_address)}\n        <div class="row-main">\n          <span class="row-title"><b>${escapeText(s.subject)}</b>\n            <span class="pill ${s.status === "sent" ? "ok" : "err"}">${s.status === "sent" ? "\u5DF2\u53D1\u9001" : "\u53D1\u9001\u5931\u8D25"}</span></span>\n          <small>${escapeText(s.from_address)} \u2192 ${escapeText(parseJsonList(s.to_addresses).join(", "))}\n          \xB7 ${escapeText(fmtDate(s.created_at))}${s.status === "sent" ? "" : ` \xB7 ${escapeText(s.error_message || "")}`}</small>\n          ${s.text_body ? `<div class="sent-body">${escapeText(s.text_body)}</div>` : ""}\n        </div>\n      </div>`).join("") || \'<div class="empty">\u6682\u65E0\u53D1\u9001\u8BB0\u5F55</div>\';\n  }\n\n  // ---------- Rules (admin) ----------\n  async function loadRules() {\n    const data = await api("/api/rules");\n    $("rule-list").innerHTML = data.rules.map((r) => `\n      <div class="simple-row" data-id="${escapeText(r.id)}">\n        <div class="row-main"><span class="row-title"><b>${escapeText(r.name)}</b>\n          <span class="pill ${r.enabled ? "ok" : ""}">${r.enabled ? "\u542F\u7528" : "\u505C\u7528"}</span></span>\n          <small>${escapeText(r.field)} ${escapeText(r.operator)} \u201C${escapeText(r.value)}\u201D \u2192 ${escapeText(r.action)}</small></div>\n        <span class="row-actions">\n        <button class="danger" data-action="delete">\u5220\u9664</button></span>\n      </div>`).join("") || \'<div class="empty">\u5C1A\u672A\u521B\u5EFA\u89C4\u5219</div>\';\n    $("rule-list").querySelectorAll("[data-action=\'delete\']").forEach((button) => {\n      button.addEventListener("click", async () => {\n        try {\n          await api(`/api/rules/${button.closest(".simple-row").dataset.id}`, { method: "DELETE" });\n          notify("\u89C4\u5219\u5DF2\u5220\u9664");\n          await loadRules();\n        } catch (e) { notify(e.message); }\n      });\n    });\n  }\n\n  function switchView(view) {\n    currentView = view;\n    $("mail-detail").classList.remove("detail-open");\n    const mailView = ["inbox", "spam", "trash"].includes(view);\n    document.querySelectorAll(".view").forEach((el) => el.classList.add("hidden"));\n    $(`view-${mailView ? "inbox" : view}`).classList.remove("hidden");\n    if (mailView) {\n      $("status-filter").value = view === "spam" ? "spam" : view === "trash" ? "trashed" : "";\n      const inTrash = view === "trash";\n      document.querySelectorAll("[data-batch]").forEach((b) => {\n        const trashOnly = ["restore", "purge"].includes(b.dataset.batch);\n        b.classList.toggle("hidden", inTrash ? !trashOnly : trashOnly);\n      });\n      $("batch-move-target").classList.toggle("hidden", inTrash);\n      $("trash-note").classList.toggle("hidden", !inTrash);\n      checkedIds.clear(); updateBatchBar();\n      loadEmails().catch((e) => notify(e.message));\n    }\n    document.querySelectorAll(".nav").forEach((el) =>\n      el.classList.toggle("active", el.dataset.view === view));\n    $("page-title").textContent = ({\n      inbox: "\u6536\u4EF6\u7BB1", spam: "\u5783\u573E\u90AE\u4EF6", trash: "\u56DE\u6536\u7AD9", compose: "\u5199\u90AE\u4EF6", sent: "\u5DF2\u53D1\u9001",\n      addresses: "\u90AE\u7BB1\u5730\u5740", users: "\u7528\u6237\u8D26\u6237", rules: "\u5904\u7406\u89C4\u5219", settings: "\u8BBE\u7F6E"\n    })[view];\n    if (view === "addresses") loadAddresses().catch((e) => notify(e.message));\n    if (view === "users") loadAddresses().then(loadUsers).catch((e) => notify(e.message));\n    if (view === "sent") loadSent().catch((e) => notify(e.message));\n    if (view === "rules") loadRules().catch((e) => notify(e.message));\n    if (view === "settings") renderSettings().catch((e) => notify(e.message));\n  }\n\n  // ---------- Settings / appearance ----------\n  const THEME_OPTIONS = [\n    ["linear", "Linear \u6DF1\u8272"], ["midnight", "\u5348\u591C\u84DD"], ["graphite", "\u77F3\u58A8"],\n    ["forest", "\u68EE\u7EFF"], ["plum", "\u6885\u7D2B"], ["light", "\u6D45\u8272"]\n  ];\n  const ACCENT_SWATCHES = ["#5e6ad2", "#2f81f7", "#0ea5a4", "#3fb950", "#d29922", "#e5534b", "#bc8cff", "#f778ba"];\n  let publicSettings = {};\n  let systemSettings = null;\n\n  function loadAppearance() {\n    try { return JSON.parse(localStorage.getItem("appearance") || "{}"); }\n    catch { return {}; }\n  }\n  function appearanceDefaults() {\n    return {\n      theme: publicSettings.default_theme || "linear",\n      accent: publicSettings.default_accent || "#5e6ad2",\n      background: publicSettings.default_background || "glow",\n      bgImage: "", bgDim: 0.55, density: "comfortable", font: "default", sidebar: "expanded"\n    };\n  }\n  function currentAppearance() {\n    return { ...appearanceDefaults(), ...loadAppearance() };\n  }\n  function applyAppearance(a) {\n    const r = document.documentElement;\n    r.dataset.theme = a.theme;\n    r.dataset.bg = a.background;\n    r.dataset.density = a.density;\n    r.dataset.font = a.font;\n    r.dataset.sidebar = a.sidebar;\n    r.style.setProperty("--accent", a.accent);\n    r.style.setProperty("--accent-hover", a.accent);\n    r.style.setProperty("--accent-soft", a.accent + "29");\n    r.style.setProperty("--bg-image", a.bgImage ? `url("${a.bgImage.replace(/"/g, "")}")` : "none");\n    r.style.setProperty("--bg-dim", a.bgDim);\n    document.querySelector(\'meta[name="color-scheme"]\')?.setAttribute(\n      "content", a.theme === "light" ? "light" : "dark");\n  }\n  function saveAppearance(patch) {\n    const next = { ...loadAppearance(), ...patch };\n    localStorage.setItem("appearance", JSON.stringify(next));\n    applyAppearance({ ...appearanceDefaults(), ...next });\n  }\n  function applyBranding() {\n    const title = publicSettings.site_title || "Email Manager";\n    document.title = title;\n    if ($("login-title")) $("login-title").textContent = title;\n    if ($("brand-title")) $("brand-title").textContent = title;\n    const ann = (publicSettings.announcement || "").trim();\n    const dismissed = sessionStorage.getItem("announcement_dismissed") === ann;\n    if (ann && !dismissed && $("announcement")) {\n      $("announcement-text").textContent = ann;\n      $("announcement").classList.remove("hidden");\n    } else if ($("announcement")) {\n      $("announcement").classList.add("hidden");\n    }\n  }\n  async function loadPublicSettings() {\n    try {\n      const data = await fetch("/api/settings/public").then((r) => r.json());\n      publicSettings = data.settings || {};\n    } catch { publicSettings = {}; }\n    applyBranding();\n    // Only apply server defaults when user has no personal appearance saved.\n    if (!localStorage.getItem("appearance")) applyAppearance(currentAppearance());\n  }\n\n  function segControl(name, options, value) {\n    return `<div class="seg" data-seg="${name}">` + options.map(([v, label]) =>\n      `<button type="button" data-value="${v}" class="${v === value ? "active" : ""}">${label}</button>`\n    ).join("") + "</div>";\n  }\n  function settingRow(label, hint, control) {\n    return `<div class="setting-row"><div class="s-label"><b>${label}</b>${hint ? `<small>${hint}</small>` : ""}</div><div class="s-control">${control}</div></div>`;\n  }\n\n  async function renderSettings() {\n    const a = currentAppearance();\n    let html = `<div class="panel settings-card">\n      <h3>\u5916\u89C2</h3><p class="muted">\u53EA\u4FDD\u5B58\u5728\u5F53\u524D\u6D4F\u89C8\u5668\uFF0C\u4FEE\u6539\u7ACB\u5373\u751F\u6548\u3002</p>\n      ${settingRow("\u4E3B\u9898", "\u754C\u9762\u914D\u8272\u65B9\u6848", segControl("theme", THEME_OPTIONS, a.theme))}\n      ${settingRow("\u5F3A\u8C03\u8272", "\u6309\u94AE\u3001\u672A\u8BFB\u70B9\u548C\u9009\u4E2D\u72B6\u6001\u7684\u989C\u8272",\n        `<div class="swatches">${ACCENT_SWATCHES.map((c) =>\n          `<button type="button" class="swatch ${c === a.accent ? "active" : ""}" data-accent="${c}" style="background:${c}" aria-label="\u5F3A\u8C03\u8272 ${c}"></button>`).join("")}\n          <input type="color" id="accent-custom" value="${escapeText(a.accent)}" title="\u81EA\u5B9A\u4E49\u989C\u8272"></div>`)}\n      ${settingRow("\u80CC\u666F", "\u7EAF\u8272\u3001\u6E10\u53D8\u3001\u5149\u6655\u6216\u81EA\u5B9A\u4E49\u56FE\u7247",\n        segControl("background", [["solid", "\u7EAF\u8272"], ["gradient", "\u6E10\u53D8"], ["glow", "\u5149\u6655"], ["image", "\u56FE\u7247"]], a.background))}\n      <div id="bg-image-row" class="${a.background === "image" ? "" : "hidden"}">\n      ${settingRow("\u80CC\u666F\u56FE\u7247 URL", "\u4EC5\u652F\u6301 https \u56FE\u7247\u5730\u5740",\n        `<input type="url" id="bg-image-url" placeholder="https://example.com/bg.jpg" value="${escapeText(a.bgImage)}">`)}\n      ${settingRow("\u80CC\u666F\u906E\u7F69", "\u6570\u503C\u8D8A\u5927\u80CC\u666F\u8D8A\u6697\u3001\u6587\u5B57\u8D8A\u6E05\u6670",\n        `<input type="range" id="bg-dim" min="0" max="0.9" step="0.05" value="${a.bgDim}">`)}\n      </div>\n      ${settingRow("\u5217\u8868\u5BC6\u5EA6", "\u90AE\u4EF6\u5217\u8868\u884C\u8DDD", segControl("density", [["comfortable", "\u8212\u9002"], ["compact", "\u7D27\u51D1"]], a.density))}\n      ${settingRow("\u5B57\u4F53\u5927\u5C0F", "", segControl("font", [["small", "\u5C0F"], ["default", "\u9ED8\u8BA4"], ["large", "\u5927"]], a.font))}\n      ${settingRow("\u4FA7\u8FB9\u680F", "\u684C\u9762\u7AEF\u5C55\u5F00\u6216\u4EC5\u56FE\u6807", segControl("sidebar", [["expanded", "\u5C55\u5F00"], ["collapsed", "\u6298\u53E0"]], a.sidebar))}\n      <div class="settings-actions"><button class="secondary" id="appearance-reset">\u6062\u590D\u9ED8\u8BA4\u5916\u89C2</button></div>\n    </div>`;\n\n    if (isAdmin()) {\n      if (!systemSettings) {\n        const data = await api("/api/settings");\n        systemSettings = data.settings;\n      }\n      const s = systemSettings;\n      const num = (key) => `<input type="number" data-sys="${key}" value="${s[key]}" min="0">`;\n      html += `<div class="panel settings-card">\n        <h3>\u7CFB\u7EDF\u914D\u7F6E</h3><p class="muted">\u7BA1\u7406\u5458\u8BBE\u7F6E\uFF0C\u5BF9\u5168\u90E8\u7528\u6237\u751F\u6548\uFF0C\u4FDD\u5B58\u540E\u7ACB\u5373\u5E94\u7528\u3002</p>\n        ${settingRow("\u7AD9\u70B9\u540D\u79F0", "\u663E\u793A\u5728\u767B\u5F55\u9875\u3001\u4FA7\u8FB9\u680F\u548C\u6D4F\u89C8\u5668\u6807\u9898",\n          `<input type="text" data-sys="site_title" value="${escapeText(s.site_title)}" maxlength="60">`)}\n        ${settingRow("\u516C\u544A\u6A2A\u5E45", "\u7559\u7A7A\u4E0D\u663E\u793A\uFF1B\u7528\u6237\u53EF\u5173\u95ED\uFF0C\u5173\u95ED\u72B6\u6001\u4EC5\u672C\u6B21\u4F1A\u8BDD",\n          `<input type="text" data-sys="announcement" value="${escapeText(s.announcement)}" maxlength="300" placeholder="\u4F8B\u5982\uFF1A\u4ECA\u665A 23:00 \u7EF4\u62A4">`)}\n        ${settingRow("\u65B0\u7528\u6237\u9ED8\u8BA4\u4E3B\u9898", "\u672A\u81EA\u5B9A\u4E49\u5916\u89C2\u7684\u7528\u6237\u4F7F\u7528", segControl("sys_default_theme", THEME_OPTIONS, s.default_theme))}\n        ${settingRow("\u65B0\u7528\u6237\u9ED8\u8BA4\u5F3A\u8C03\u8272", "",\n          `<input type="color" data-sys="default_accent" value="${escapeText(s.default_accent)}">`)}\n        ${settingRow("\u65B0\u7528\u6237\u9ED8\u8BA4\u80CC\u666F", "", segControl("sys_default_background",\n          [["solid", "\u7EAF\u8272"], ["gradient", "\u6E10\u53D8"], ["glow", "\u5149\u6655"]], s.default_background))}\n        ${settingRow("\u81EA\u52A8\u767B\u8BB0\u6536\u4EF6\u5730\u5740", "Catch-all \u6536\u5230\u65B0\u5730\u5740\u90AE\u4EF6\u65F6\u81EA\u52A8\u52A0\u5165\u5730\u5740\u5217\u8868",\n          `<button type="button" class="toggle" id="sys-auto-register" role="switch" aria-checked="${s.auto_register_enabled}"></button>`)}\n        ${settingRow("\u6BCF\u65E5\u81EA\u52A8\u767B\u8BB0\u4E0A\u9650", "\u9ED8\u8BA4 20\uFF0C0 \u8868\u793A\u4E0D\u9650\u5236", num("auto_register_daily_cap"))}\n        ${settingRow("\u672A\u77E5\u6536\u4EF6\u4EBA\u6BCF\u65E5\u5165\u5E93\u4E0A\u9650", "\u672A\u767B\u8BB0\u5730\u5740\u90AE\u4EF6\u6BCF\u5929\u6700\u591A\u4FDD\u5B58\u5C01\u6570\uFF0C\u8D85\u9650\u62D2\u6536\uFF1B\u9ED8\u8BA4 200\uFF0C0 \u4E0D\u9650\u5236", num("unknown_recipient_daily_cap"))}\n        ${settingRow("\u81EA\u52A8\u767B\u8BB0\u9ED8\u8BA4\u8F6C\u53D1", "\u65B0\u81EA\u52A8\u767B\u8BB0\u5730\u5740\u9ED8\u8BA4\u8F6C\u53D1\u5230\u6B64\u90AE\u7BB1\uFF08\u9700\u5DF2\u5728 Cloudflare \u9A8C\u8BC1\uFF09\uFF0C\u7559\u7A7A\u4E0D\u8F6C\u53D1",\n          `<input type="email" data-sys="default_forward_address" value="${escapeText(s.default_forward_address)}" placeholder="you@example.com">`)}\n        ${settingRow("\u5355\u5C01\u6700\u591A\u6536\u4EF6\u4EBA", "To + Cc \u5408\u8BA1", num("send_max_recipients"))}\n        ${settingRow("\u6BCF\u7528\u6237\u6BCF\u5C0F\u65F6\u53D1\u9001\u4E0A\u9650", "", num("send_user_hourly"))}\n        ${settingRow("\u6BCF\u7528\u6237\u6BCF\u5929\u53D1\u9001\u4E0A\u9650", "", num("send_user_daily"))}\n        ${settingRow("\u6BCF\u53D1\u4EF6\u5730\u5740\u6BCF\u5C0F\u65F6\u4E0A\u9650", "", num("send_from_hourly"))}\n        ${settingRow("\u6BCF\u53D1\u4EF6\u5730\u5740\u6BCF\u5929\u4E0A\u9650", "", num("send_from_daily"))}\n        <div class="settings-actions">\n          <button class="secondary" id="sys-reset">\u6062\u590D\u9ED8\u8BA4</button>\n          <button id="sys-save">\u4FDD\u5B58\u7CFB\u7EDF\u914D\u7F6E</button>\n        </div>\n      </div>\n      <div class="panel settings-card">\n        <h3>\u62D2\u6536\u540D\u5355</h3><p class="muted">\u53D1\u5F80\u8FD9\u4E9B\u5730\u5740\u7684\u90AE\u4EF6\u4F1A\u88AB\u76F4\u63A5\u62D2\u6536\uFF0C\u4E0D\u5B58\u50A8\u3001\u4E0D\u81EA\u52A8\u767B\u8BB0\u3002</p>\n        <div class="settings-actions" style="justify-content:flex-start">\n          <input type="email" id="reject-input" placeholder="spam@sevblog.xyz">\n          <button class="secondary" id="reject-add">\u52A0\u5165\u62D2\u6536</button>\n        </div><div id="reject-list"></div>\n      </div>`;\n    }\n    $("settings-wrap").innerHTML = html;\n    bindSettings(a);\n  }\n\n  function bindSettings(a) {\n    const wrap = $("settings-wrap");\n    wrap.querySelectorAll("[data-seg]").forEach((seg) => {\n      seg.querySelectorAll("button").forEach((btn) => btn.addEventListener("click", () => {\n        seg.querySelectorAll("button").forEach((b) => b.classList.toggle("active", b === btn));\n        const name = seg.dataset.seg;\n        if (name.startsWith("sys_")) return; // collected on save\n        saveAppearance({ [name]: btn.dataset.value });\n        if (name === "background") {\n          $("bg-image-row").classList.toggle("hidden", btn.dataset.value !== "image");\n        }\n      }));\n    });\n    wrap.querySelectorAll("[data-accent]").forEach((btn) => btn.addEventListener("click", () => {\n      wrap.querySelectorAll("[data-accent]").forEach((b) => b.classList.toggle("active", b === btn));\n      $("accent-custom").value = btn.dataset.accent;\n      saveAppearance({ accent: btn.dataset.accent });\n    }));\n    $("accent-custom").addEventListener("input", (e) => saveAppearance({ accent: e.target.value }));\n    const bgUrl = $("bg-image-url");\n    if (bgUrl) bgUrl.addEventListener("change", () => {\n      const v = bgUrl.value.trim();\n      if (v && !/^https:\\/\\//i.test(v)) { notify("\u80CC\u666F\u56FE\u7247\u53EA\u652F\u6301 https \u5730\u5740"); return; }\n      saveAppearance({ bgImage: v, background: "image" });\n    });\n    const bgDim = $("bg-dim");\n    if (bgDim) bgDim.addEventListener("input", () => saveAppearance({ bgDim: Number(bgDim.value) }));\n    $("appearance-reset").addEventListener("click", () => {\n      localStorage.removeItem("appearance");\n      applyAppearance(currentAppearance());\n      renderSettings().catch((e) => notify(e.message));\n      notify("\u5916\u89C2\u5DF2\u6062\u590D\u9ED8\u8BA4");\n    });\n\n    const toggle = $("sys-auto-register");\n    if (toggle) toggle.addEventListener("click", () => {\n      toggle.setAttribute("aria-checked", toggle.getAttribute("aria-checked") !== "true");\n    });\n    const saveBtn = $("sys-save");\n    if (saveBtn) saveBtn.addEventListener("click", async () => {\n      try {\n        const patch = {};\n        wrap.querySelectorAll("[data-sys]").forEach((input) => {\n          patch[input.dataset.sys] = input.type === "number" ? Number(input.value) : input.value;\n        });\n        wrap.querySelectorAll(\'[data-seg^="sys_"] .active\').forEach((btn) => {\n          patch[btn.closest("[data-seg]").dataset.seg.replace("sys_", "")] = btn.dataset.value;\n        });\n        patch.auto_register_enabled = toggle.getAttribute("aria-checked") === "true";\n        const data = await api("/api/settings", { method: "PUT", body: JSON.stringify({ settings: patch }) });\n        systemSettings = data.settings;\n        publicSettings = {\n          site_title: systemSettings.site_title,\n          default_theme: systemSettings.default_theme,\n          default_accent: systemSettings.default_accent,\n          default_background: systemSettings.default_background,\n          announcement: systemSettings.announcement\n        };\n        sessionStorage.removeItem("announcement_dismissed");\n        applyBranding();\n        notify("\u7CFB\u7EDF\u914D\u7F6E\u5DF2\u4FDD\u5B58");\n      } catch (e) { notify(e.message); }\n    });\n    const rejectAdd = $("reject-add");\n    if (rejectAdd) {\n      const loadRejected = async () => {\n        const data = await api("/api/rejected-addresses");\n        $("reject-list").innerHTML = (data.rejected || []).map((r) => `\n          <div class="simple-row"><div class="row-main"><span class="row-title"><b>${escapeText(r.address)}</b></span>\n          <small>${escapeText(r.reason || "")}</small></div>\n          <div class="row-actions"><button class="danger" data-reject-del="${escapeText(r.id)}">\u79FB\u9664</button></div></div>`).join("")\n          || \'<div class="empty">\u62D2\u6536\u540D\u5355\u4E3A\u7A7A</div>\';\n        $("reject-list").querySelectorAll("[data-reject-del]").forEach((btn) =>\n          btn.addEventListener("click", async () => {\n            await api(`/api/rejected-addresses/${btn.dataset.rejectDel}`, { method: "DELETE" });\n            await loadRejected(); notify("\u5DF2\u79FB\u9664\u62D2\u6536");\n          }));\n      };\n      loadRejected().catch((e) => notify(e.message));\n      rejectAdd.addEventListener("click", async () => {\n        try {\n          await api("/api/rejected-addresses", { method: "POST",\n            body: JSON.stringify({ address: $("reject-input").value.trim() }) });\n          $("reject-input").value = ""; await loadRejected(); notify("\u5DF2\u52A0\u5165\u62D2\u6536\u540D\u5355");\n        } catch (e) { notify(e.message); }\n      });\n    }\n    const resetBtn = $("sys-reset");\n    if (resetBtn) resetBtn.addEventListener("click", async () => {\n      try {\n        const data = await api("/api/settings", { method: "PUT", body: JSON.stringify({ settings: {\n          site_title: "Email Manager", default_theme: "linear", default_accent: "#5e6ad2",\n          default_background: "glow", announcement: "", send_max_recipients: 50,\n          send_user_hourly: 20, send_user_daily: 100, send_from_hourly: 20, send_from_daily: 100,\n          auto_register_enabled: true, auto_register_daily_cap: 20, unknown_recipient_daily_cap: 200, default_forward_address: ""\n        } }) });\n        systemSettings = data.settings;\n        await loadPublicSettings();\n        await renderSettings();\n        notify("\u7CFB\u7EDF\u914D\u7F6E\u5DF2\u6062\u590D\u9ED8\u8BA4");\n      } catch (e) { notify(e.message); }\n    });\n  }\n\n  // ---------- Events ----------\n  document.querySelectorAll("[data-login-tab]").forEach((tab) =>\n    tab.addEventListener("click", () => showLoginTab(tab.dataset.loginTab)));\n\n  $("login-form").addEventListener("submit", async (event) => {\n    event.preventDefault();\n    try {\n      await api("/api/auth/login", {\n        method: "POST",\n        body: JSON.stringify({\n          username: $("login-username").value.trim(),\n          password: $("login-password").value\n        })\n      });\n      await refreshMe();\n      $("login-error").textContent = "";\n      await showApp();\n    } catch (error) { $("login-error").textContent = error.message; }\n  });\n\n  $("bootstrap-form").addEventListener("submit", async (event) => {\n    event.preventDefault();\n    try {\n      await api("/api/auth/bootstrap", {\n        method: "POST",\n        body: JSON.stringify({\n          adminToken: $("bootstrap-token").value.trim(),\n          username: $("bootstrap-username").value.trim(),\n          displayName: $("bootstrap-display").value.trim(),\n          password: $("bootstrap-password").value\n        })\n      });\n      await refreshMe();\n      $("login-error").textContent = "";\n      await showApp();\n      notify("\u7BA1\u7406\u5458\u8D26\u6237\u5DF2\u521B\u5EFA");\n    } catch (error) { $("login-error").textContent = error.message; }\n  });\n\n\n  $("token-form").addEventListener("submit", async (event) => {\n    event.preventDefault();\n    try {\n      await api("/api/auth/admin-token", { method: "POST",\n        body: JSON.stringify({ adminToken: $("token").value.trim() }) });\n      $("token").value = "";\n      await refreshMe();\n      if (!me) throw new Error("\u7BA1\u7406\u5458\u4EE4\u724C\u4E0D\u6B63\u786E");\n      $("login-error").textContent = "";\n      await showApp();\n    } catch (error) { $("login-error").textContent = error.message; }\n  });\n\n  $("logout").addEventListener("click", () => logout());\n  $("refresh").addEventListener("click", async () => {\n    try {\n      if (isAdmin()) await loadUsers();\n      await loadAddresses();\n      await Promise.all([loadStats(), loadEmails()]);\n      notify("\u5DF2\u5237\u65B0");\n    } catch (e) { notify(e.message); }\n  });\n  document.querySelectorAll(".nav").forEach((button) =>\n    button.addEventListener("click", () => switchView(button.dataset.view)));\n  $("mailbox-switcher").addEventListener("change", () => {\n    selectedId = null;\n    Promise.all([loadStats(), loadEmails()]).catch((e) => notify(e.message));\n  });\n\n  let searchTimer;\n  $("search").addEventListener("input", () => {\n    clearTimeout(searchTimer);\n    searchTimer = setTimeout(() => loadEmails().catch((e) => notify(e.message)), 350);\n  });\n  $("status-filter").addEventListener("change", () =>\n    loadEmails().catch((e) => notify(e.message)));\n\n  $("batch-select-all").addEventListener("change", (event) => {\n    document.querySelectorAll(".mail-check").forEach((box) => {\n      box.checked = event.target.checked;\n      if (box.checked) checkedIds.add(box.dataset.check);\n      else checkedIds.delete(box.dataset.check);\n    });\n    updateBatchBar();\n  });\n  document.querySelectorAll("[data-batch]").forEach((button) =>\n    button.addEventListener("click", () =>\n      runBatch(button.dataset.batch).catch((e) => notify(e.message))));\n\n  $("compose-form").addEventListener("submit", async (event) => {\n    event.preventDefault();\n    const submitButton = $("compose-form").querySelector(\'button[type="submit"]\');\n    if (submitButton.disabled) return;\n    submitButton.disabled = true;\n    const originalLabel = submitButton.textContent;\n    submitButton.textContent = "\u53D1\u9001\u4E2D\u2026";\n    try {\n      await api("/api/send", {\n        method: "POST",\n        body: JSON.stringify({\n          fromAddress: $("compose-from").value,\n          to: $("compose-to").value,\n          cc: $("compose-cc").value,\n          subject: $("compose-subject").value,\n          text: $("compose-text").value,\n          replyToEmailId: $("compose-reply-id").value || undefined\n        })\n      });\n      $("compose-form").reset();\n      $("compose-reply-id").value = "";\n      renderMailboxSwitcher();\n      notify("\u90AE\u4EF6\u5DF2\u53D1\u9001");\n      switchView("sent");\n    } catch (e) { notify(e.message); }\n    finally {\n      submitButton.disabled = false;\n      submitButton.textContent = originalLabel;\n    }\n  });\n\n  $("address-form").addEventListener("submit", async (event) => {\n    event.preventDefault();\n    try {\n      const result = await api("/api/addresses", {\n        method: "POST",\n        body: JSON.stringify({\n          address: $("address-input").value,\n          displayName: $("address-display").value,\n          ownerUserId: $("address-owner").value || null,\n          forwardTo: $("address-forward").value.trim() || null,\n          note: $("address-note").value\n        })\n      });\n      $("address-form").reset();\n      await loadAddresses();\n      notify(result.address.routing_status === "synced"\n        ? "\u90AE\u7BB1\u5730\u5740\u5DF2\u521B\u5EFA\uFF0C\u8DEF\u7531\u5DF2\u540C\u6B65"\n        : `\u90AE\u7BB1\u5730\u5740\u5DF2\u4FDD\u5B58\uFF08${result.address.routing_error || "\u5F85\u624B\u52A8\u914D\u7F6E\u8DEF\u7531"}\uFF09`);\n    } catch (e) { notify(e.message); }\n  });\n\n  $("user-form").addEventListener("submit", async (event) => {\n    event.preventDefault();\n    const bindExistingId = $("user-bind-address").value;\n    const bindNewAddress = $("user-bind-new").value.trim();\n    let createdUser = null;\n    try {\n      const result = await api("/api/users", {\n        method: "POST",\n        body: JSON.stringify({\n          username: $("user-username").value.trim(),\n          displayName: $("user-display").value.trim(),\n          password: $("user-password").value,\n          role: $("user-role").value\n        })\n      });\n      createdUser = result.user;\n    } catch (e) { notify(e.message); return; }\n    // Account exists from here on; binding failures must not look like success.\n    let bindError = "";\n    let boundLabel = "";\n    try {\n      if (bindNewAddress) {\n        await api("/api/addresses", {\n          method: "POST",\n          body: JSON.stringify({ address: bindNewAddress, ownerUserId: createdUser.id })\n        });\n        boundLabel = bindNewAddress;\n      } else if (bindExistingId) {\n        const addr = addresses.find((a) => a.id === bindExistingId);\n        await api(`/api/addresses/${encodeURIComponent(bindExistingId)}`, {\n          method: "PATCH", body: JSON.stringify({ ownerUserId: createdUser.id })\n        });\n        boundLabel = addr ? addr.address : "";\n      }\n    } catch (e) { bindError = e.message; }\n    $("user-form").reset();\n    await loadAddresses(); await loadUsers();\n    if (bindError) {\n      notify(`\u8D26\u6237 ${createdUser.username} \u5DF2\u521B\u5EFA\uFF0C\u4F46\u7ED1\u5B9A\u90AE\u7BB1\u5931\u8D25\uFF1A${bindError}\u3002\u8BF7\u5728\u4E0B\u65B9\u7528\u6237\u884C\u91CD\u65B0\u5206\u914D\u3002`);\n    } else {\n      notify(boundLabel ? `\u8D26\u6237\u5DF2\u521B\u5EFA\uFF0C\u5E76\u5DF2\u7ED1\u5B9A\u90AE\u7BB1 ${boundLabel}` : "\u8D26\u6237\u5DF2\u521B\u5EFA");\n    }\n  });\n\n  $("rule-form").addEventListener("submit", async (event) => {\n    event.preventDefault();\n    try {\n      await api("/api/rules", {\n        method: "POST",\n        body: JSON.stringify({\n          name: $("rule-name").value, field: $("rule-field").value,\n          operator: $("rule-operator").value, value: $("rule-value").value,\n          action: $("rule-action").value\n        })\n      });\n      $("rule-form").reset();\n      await loadRules();\n      notify("\u89C4\u5219\u5DF2\u521B\u5EFA");\n    } catch (e) { notify(e.message); }\n  });\n\n  $("announcement-close").addEventListener("click", () => {\n    sessionStorage.setItem("announcement_dismissed", (publicSettings.announcement || "").trim());\n    $("announcement").classList.add("hidden");\n  });\n  loadPublicSettings().catch(() => {});\n  refreshMe()\n    .then(async (data) => { if (data.authenticated) await showApp(); })\n    .catch(() => {});\n})();\n';

// public/styles.css
var styles_default = `/* Email Manager \u2014 Linear-style dark UI.
   Near-black neutrals, hairline borders, one restrained indigo accent. */
:root {
  --bg: #08090a;
  --fg-rgb: 255 255 255;
  --fs: 13px;
  --row-pad: 12px;
  --bg-image: none;
  --bg-dim: .55;
  --bg-sidebar: #0a0b0c;
  --bg-panel: #0e0f10;
  --bg-elevated: #141516;
  --bg-input: #101112;
  --bg-hover: rgb(var(--fg-rgb) / .04);
  --bg-active: rgb(var(--fg-rgb) / .06);
  --border: rgb(var(--fg-rgb) / .07);
  --border-strong: rgb(var(--fg-rgb) / .12);
  --text-1: #f7f8f8;
  --text-2: #d0d6e0;
  --text-3: #8a8f98;
  --text-4: #62666d;
  --accent: #5e6ad2;
  --accent-hover: #6e7ae0;
  --accent-soft: rgba(94, 106, 210, .16);
  --green: #4cb782;
  --red: #eb5757;
  --amber: #e2b93d;
  --radius: 6px;
  --radius-lg: 8px;
  --shadow-pop: 0 8px 32px rgba(0, 0, 0, .55), 0 2px 8px rgba(0, 0, 0, .4);
  --ease: 140ms cubic-bezier(.25, .1, .25, 1);
  font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC",
    "Hiragino Sans GB", "Microsoft YaHei", sans-serif;
  color-scheme: dark;
}
* { box-sizing: border-box; }
html, body { height: 100%; }
body {
  margin: 0; background: var(--bg); color: var(--text-2);
  font-size: var(--fs); line-height: 1.5;
  -webkit-font-smoothing: antialiased; text-rendering: optimizeLegibility;
}
::selection { background: rgba(94, 106, 210, .45); color: #fff; }
::-webkit-scrollbar { width: 10px; height: 10px; }
::-webkit-scrollbar-thumb {
  background: rgb(var(--fg-rgb) / .12); border-radius: 6px;
  border: 3px solid transparent; background-clip: padding-box;
}
::-webkit-scrollbar-thumb:hover { background: rgb(var(--fg-rgb) / .22); background-clip: padding-box; border: 3px solid transparent; }
::-webkit-scrollbar-track { background: transparent; }
.hidden { display: none !important; }
.muted { color: var(--text-3); }
.error { color: var(--red); font-size: 12px; min-height: 16px; }
button, input, select, textarea { font: inherit; color: inherit; }
:focus-visible { outline: none; box-shadow: 0 0 0 2px var(--bg), 0 0 0 3.5px var(--accent); border-radius: var(--radius); }

/* ---------- Controls ---------- */
button {
  display: inline-flex; align-items: center; justify-content: center; gap: 6px;
  height: 32px; padding: 0 12px; border: 1px solid transparent; border-radius: var(--radius);
  background: var(--accent); color: #fff; font-size: 13px; font-weight: 500;
  cursor: pointer; white-space: nowrap; transition: background var(--ease), border-color var(--ease), color var(--ease);
  box-shadow: inset 0 1px 0 rgb(var(--fg-rgb) / .12), 0 1px 2px rgba(0, 0, 0, .35);
}
button:hover { background: var(--accent-hover); }
button:active { background: #525fc4; }
button:disabled { opacity: .5; cursor: default; pointer-events: none; }
button.secondary {
  background: rgb(var(--fg-rgb) / .03); color: var(--text-2);
  border-color: var(--border-strong); box-shadow: 0 1px 2px rgba(0, 0, 0, .25);
}
button.secondary:hover { background: var(--bg-hover); color: var(--text-1); border-color: rgb(var(--fg-rgb) / .18); }
button.danger {
  background: transparent; color: #e5736e; border-color: transparent; box-shadow: none;
}
button.danger:hover { background: rgba(235, 87, 87, .1); color: #f08a85; }
input, select, textarea {
  height: 32px; padding: 0 10px; background: var(--bg-input);
  border: 1px solid var(--border-strong); border-radius: var(--radius);
  color: var(--text-1); font-size: 13px; min-width: 0; outline: none;
  transition: border-color var(--ease), box-shadow var(--ease);
}
textarea { height: auto; padding: 10px; line-height: 1.6; resize: vertical; }
input::placeholder, textarea::placeholder { color: var(--text-4); }
input:hover, select:hover, textarea:hover { border-color: rgb(var(--fg-rgb) / .2); }
input:focus, select:focus, textarea:focus {
  border-color: var(--accent); box-shadow: 0 0 0 3px var(--accent-soft);
}
select {
  appearance: none; padding-right: 26px; cursor: pointer;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6' viewBox='0 0 10 6'%3E%3Cpath d='M1 1l4 4 4-4' fill='none' stroke='%238a8f98' stroke-width='1.5' stroke-linecap='round'/%3E%3C/svg%3E");
  background-repeat: no-repeat; background-position: right 9px center;
}
select option { background: #17181a; color: var(--text-1); }
label { font-size: 12px; font-weight: 500; color: var(--text-2); }

/* ---------- Brand / avatar / pill ---------- */
.brand-mark {
  display: inline-grid; place-items: center; flex: none;
  width: 22px; height: 22px; border-radius: 6px; color: #fff;
  background: linear-gradient(180deg, #717ce0, #4c58b8);
  box-shadow: inset 0 1px 0 rgb(var(--fg-rgb) / .25), 0 1px 3px rgba(0, 0, 0, .4);
}
.brand-mark svg { width: 13px; height: 13px; }
.avatar {
  display: inline-grid; place-items: center; flex: none;
  width: 26px; height: 26px; border-radius: 50%;
  font-size: 11px; font-weight: 600; color: rgb(var(--fg-rgb) / .92);
  user-select: none;
  background: linear-gradient(180deg,
    hsl(var(--avatar-hue, 230) var(--avatar-sat, 32%) var(--avatar-l1, 42%)),
    hsl(var(--avatar-hue, 230) var(--avatar-sat, 36%) var(--avatar-l2, 32%)));
}
.avatar.lg { width: 34px; height: 34px; font-size: 13px; }
.pill {
  display: inline-flex; align-items: center; gap: 5px; height: 20px; padding: 0 7px;
  border: 1px solid var(--border); border-radius: 999px;
  font-size: 11px; font-weight: 500; color: var(--text-3); background: rgb(var(--fg-rgb) / .02);
  white-space: nowrap;
}
.pill::before { content: ""; width: 6px; height: 6px; border-radius: 50%; background: var(--text-4); }
.pill.ok { color: #7fd1a8; } .pill.ok::before { background: var(--green); }
.pill.warn { color: #ecd28a; } .pill.warn::before { background: var(--amber); }
.pill.err { color: #f0a09c; } .pill.err::before { background: var(--red); }
.pill.accent { color: #aab4f0; } .pill.accent::before { background: var(--accent); }

/* ---------- Login ---------- */
.login-wrap {
  min-height: 100dvh; display: grid; place-items: center; padding: 24px;
  background:
    radial-gradient(560px 380px at 50% -8%, rgba(94, 106, 210, .16), transparent 70%),
    var(--bg);
}
.login-card {
  width: min(360px, 100%); padding: 36px 32px 28px;
  background: linear-gradient(180deg, rgb(var(--fg-rgb) / .035), rgb(var(--fg-rgb) / .012));
  border: 1px solid var(--border); border-radius: 12px;
  box-shadow: var(--shadow-pop), inset 0 1px 0 rgb(var(--fg-rgb) / .06);
  display: grid;
}
.login-card .brand-mark { width: 36px; height: 36px; border-radius: 9px; margin-bottom: 18px; }
.login-card .brand-mark svg { width: 20px; height: 20px; }
.login-card h1 {
  margin: 0; font-size: 20px; font-weight: 600; color: var(--text-1);
  letter-spacing: -.02em;
}
.login-card > p { margin: 6px 0 0; color: var(--text-3); font-size: 13px; }
.login-tabs {
  display: flex; gap: 2px; margin: 24px 0 18px; padding: 2px;
  background: rgb(var(--fg-rgb) / .04); border: 1px solid var(--border); border-radius: 8px;
}
.login-tabs .tab {
  flex: 1; height: 28px; padding: 0 6px; background: transparent; border: 0;
  box-shadow: none; color: var(--text-3); font-size: 12.5px; font-weight: 500; border-radius: 6px;
}
.login-tabs .tab:hover { color: var(--text-2); background: transparent; }
.login-tabs .tab.active {
  background: rgb(var(--fg-rgb) / .08); color: var(--text-1);
  box-shadow: 0 1px 3px rgba(0, 0, 0, .35), inset 0 1px 0 rgb(var(--fg-rgb) / .07);
}
.stack-form { display: grid; gap: 7px; }
.stack-form label { margin-top: 7px; }
.stack-form label:first-child { margin-top: 0; }
.stack-form input { height: 36px; }
.stack-form button[type="submit"] { height: 36px; margin-top: 14px; font-weight: 550; }
.stack-form .muted { font-size: 12.5px; line-height: 1.6; margin: 0; }
.login-card .error { margin-top: 12px; display: block; }

/* ---------- App frame ---------- */
.app { display: grid; grid-template-columns: 232px minmax(0, 1fr); height: 100dvh; }
.sidebar {
  display: flex; flex-direction: column; min-height: 0;
  background: var(--bg-sidebar); border-right: 1px solid var(--border);
  padding: 14px 10px 12px;
}
.brand {
  display: flex; align-items: center; gap: 8px; padding: 2px 8px 16px;
  color: var(--text-1); font-size: 13.5px; font-weight: 600; letter-spacing: -.01em;
}
.sidebar nav { display: grid; gap: 1px; align-content: start; }
.nav-label {
  padding: 16px 8px 5px; font-size: 11px; font-weight: 550;
  letter-spacing: .04em; color: var(--text-4); text-transform: uppercase;
}
.nav {
  display: flex; align-items: center; gap: 9px; height: 30px; padding: 0 8px;
  background: transparent; border: 0; box-shadow: none; border-radius: var(--radius);
  color: var(--text-3); font-size: 13px; font-weight: 450; text-align: left; justify-content: flex-start;
}
.nav:hover { background: var(--bg-hover); color: var(--text-2); }
.nav.active { background: var(--bg-active); color: var(--text-1); font-weight: 550; }
.nav-icon { display: grid; place-items: center; width: 16px; height: 16px; flex: none; opacity: .85; }
.nav-icon svg { width: 15px; height: 15px; }
.sidebar-bottom {
  margin-top: auto; padding: 12px 8px 2px; border-top: 1px solid var(--border);
  display: grid; gap: 8px;
}
.current-user { display: flex; align-items: center; gap: 8px; min-width: 0; }
.current-user .who { min-width: 0; line-height: 1.3; }
.current-user .who b {
  display: block; color: var(--text-1); font-size: 13px; font-weight: 550;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.current-user .who small { color: var(--text-4); font-size: 11.5px; }
.conn { display: flex; align-items: center; gap: 7px; color: var(--text-4); font-size: 11.5px; padding-left: 2px; }
.status-dot { width: 7px; height: 7px; border-radius: 50%; background: var(--green); box-shadow: 0 0 6px rgba(76, 183, 130, .8); flex: none; }

.main { display: flex; flex-direction: column; min-width: 0; min-height: 0; background: var(--bg); }
.topbar {
  display: flex; align-items: center; justify-content: space-between; gap: 16px;
  height: 52px; flex: none; padding: 0 20px; border-bottom: 1px solid var(--border);
}
.topbar h2 { margin: 0; font-size: 14.5px; font-weight: 600; color: var(--text-1); letter-spacing: -.01em; }
.top-actions { display: flex; align-items: center; gap: 8px; }
.top-actions select { max-width: 260px; }
.view { flex: 1; min-height: 0; overflow-y: auto; padding: 20px 24px 28px; }
#view-inbox { display: flex; flex-direction: column; overflow: hidden; padding-bottom: 20px; }
#view-inbox.hidden { display: none; }

/* ---------- Stats strip / toolbar ---------- */
.stats {
  display: flex; align-items: stretch; flex: none;
  border: 1px solid var(--border); border-radius: var(--radius-lg);
  background: linear-gradient(180deg, rgb(var(--fg-rgb) / .025), rgb(var(--fg-rgb) / .008));
  margin-bottom: 14px; overflow: hidden;
}
.stat { flex: 1; display: flex; align-items: baseline; gap: 10px; padding: 12px 16px; }
.stat + .stat { border-left: 1px solid var(--border); }
.stat span { color: var(--text-3); font-size: 12.5px; order: 2; }
.stat strong {
  order: 1; color: var(--text-1); font-size: 19px; font-weight: 600;
  letter-spacing: -.02em; font-variant-numeric: tabular-nums; line-height: 1;
}
.toolbar { display: flex; gap: 8px; flex: none; margin-bottom: 14px; }
.search-wrap { position: relative; flex: 1; }
.search-wrap svg {
  position: absolute; left: 10px; top: 50%; transform: translateY(-50%);
  width: 14px; height: 14px; color: var(--text-4); pointer-events: none;
}
.search-wrap input { width: 100%; padding-left: 31px; }
.toolbar select { width: 132px; flex: none; }

/* ---------- Mail layout ---------- */
.mail-layout {
  flex: 1; min-height: 0; display: grid;
  grid-template-columns: minmax(320px, 400px) minmax(0, 1fr); gap: 14px;
}
.panel {
  background: var(--bg-panel); border: 1px solid var(--border);
  border-radius: var(--radius-lg); min-height: 0;
  box-shadow: inset 0 1px 0 rgb(var(--fg-rgb) / .03);
}
.mail-list { overflow: hidden; display: flex; }
.mail-items { flex: 1; overflow-y: auto; min-height: 0; }
.mail-item {
  display: flex; gap: 11px; width: 100%; height: auto; padding: var(--row-pad) 14px;
  background: transparent; border: 0; border-bottom: 1px solid rgb(var(--fg-rgb) / .045);
  border-radius: 0; box-shadow: none; text-align: left; align-items: flex-start;
  transition: background var(--ease);
}
.mail-item:hover { background: rgb(var(--fg-rgb) / .025); }
.mail-item.selected { background: rgb(var(--fg-rgb) / .045); box-shadow: inset 2px 0 0 var(--accent); }
.mail-item .avatar { margin-top: 1px; }
.mail-main { flex: 1; min-width: 0; display: grid; gap: 1px; }
.mail-from {
  display: flex; align-items: baseline; gap: 8px;
  color: var(--text-2); font-size: 13px; font-weight: 500; letter-spacing: -.005em;
}
.mail-from .sender { flex: 1; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.mail-from small { color: var(--text-4); font-size: 11.5px; font-weight: 400; font-variant-numeric: tabular-nums; flex: none; }
.mail-item.unread .mail-from { color: var(--text-1); font-weight: 600; }
.unread-dot {
  display: inline-block; width: 7px; height: 7px; border-radius: 50%;
  background: var(--accent); margin-right: 7px; vertical-align: 1px;
  box-shadow: 0 0 6px rgba(94, 106, 210, .9);
}
.mail-subject {
  color: var(--text-3); font-size: 13px;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.mail-item.unread .mail-subject { color: var(--text-2); font-weight: 500; }
.mail-meta { color: var(--text-4); font-size: 11.5px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.empty { padding: 44px 20px; text-align: center; color: var(--text-4); font-size: 13px; }

/* ---------- Mail detail ---------- */
.mail-detail { overflow-y: auto; padding: 26px 30px 30px; }
.detail-empty { height: 100%; display: grid; place-items: center; padding: 0; }
.detail-head h3 {
  margin: 0 0 18px; color: var(--text-1); font-size: 20px; font-weight: 600;
  letter-spacing: -.02em; line-height: 1.35; overflow-wrap: anywhere;
}
.detail-sender { display: flex; gap: 12px; align-items: center; padding-bottom: 18px; border-bottom: 1px solid var(--border); }
.detail-sender .who { flex: 1; min-width: 0; line-height: 1.45; }
.detail-sender .who b { color: var(--text-1); font-size: 13.5px; font-weight: 600; overflow-wrap: anywhere; }
.detail-sender .who small { display: block; color: var(--text-3); font-size: 12.5px; overflow-wrap: anywhere; }
.detail-sender time { color: var(--text-4); font-size: 12px; font-variant-numeric: tabular-nums; flex: none; }
.detail-fields {
  display: grid; grid-template-columns: auto 1fr; gap: 4px 16px;
  padding: 14px 0 4px; font-size: 12.5px;
}
.detail-fields dt { color: var(--text-4); }
.detail-fields dd { margin: 0; color: var(--text-2); overflow-wrap: anywhere; }
.detail-actions { display: flex; flex-wrap: wrap; gap: 8px; margin: 16px 0 4px; }
.detail-actions button, .detail-actions .attachment { height: 30px; font-size: 12.5px; }
.mail-detail h4 {
  margin: 22px 0 10px; font-size: 11px; font-weight: 600; letter-spacing: .05em;
  text-transform: uppercase; color: var(--text-4);
}
.attachment-list { display: flex; flex-wrap: wrap; gap: 8px; }
.attachment {
  display: inline-flex; align-items: center; gap: 7px; height: 30px; padding: 0 11px;
  border: 1px solid var(--border-strong); border-radius: var(--radius);
  background: rgb(var(--fg-rgb) / .03); color: var(--text-2);
  font-size: 12.5px; text-decoration: none; transition: background var(--ease), color var(--ease);
  max-width: 100%;
}
.attachment:hover { background: var(--bg-hover); color: var(--text-1); }
.attachment svg { width: 13px; height: 13px; color: var(--text-3); flex: none; }
.attachment .fname { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.attachment .fsize { color: var(--text-4); font-variant-numeric: tabular-nums; flex: none; }
.detail-body {
  white-space: pre-wrap; overflow-wrap: anywhere;
  color: var(--text-2); font-size: 13.5px; line-height: 1.75;
  max-width: 76ch;
}
.detail-html {
  width: 100%; height: 560px; border: 1px solid var(--border);
  border-radius: var(--radius-lg); background: #fff;
}

/* ---------- Content panels / forms / rows ---------- */
.content-panel { padding: 22px 24px 24px; max-width: 980px; }
.content-panel h3 { margin: 0; color: var(--text-1); font-size: 15px; font-weight: 600; letter-spacing: -.01em; }
.content-panel > .muted { margin: 7px 0 0; font-size: 12.5px; line-height: 1.65; max-width: 72ch; }
.compose-form { display: grid; gap: 14px; margin-top: 20px; max-width: 760px; }
.compose-form label { display: grid; gap: 6px; }
.compose-form input, .compose-form select { height: 34px; }
.compose-form textarea { min-height: 240px; }
.address-form, .user-form, .rule-form {
  display: flex; flex-wrap: wrap; gap: 8px; margin: 20px 0 6px;
  padding: 14px; border: 1px solid var(--border); border-radius: var(--radius-lg);
  background: rgb(var(--fg-rgb) / .015);
}
.address-form input, .user-form input, .rule-form input { flex: 1 1 160px; }
.address-form select, .user-form select, .rule-form select { flex: 0 1 170px; }
.simple-list { display: grid; margin-top: 10px; }
.simple-row {
  display: flex; align-items: center; gap: 12px; padding: 13px 4px;
  border-bottom: 1px solid rgb(var(--fg-rgb) / .045); font-size: 13px;
}
.simple-row:last-child { border-bottom: 0; }
.simple-row .row-main { flex: 1; min-width: 0; display: grid; gap: 3px; }
.simple-row b { color: var(--text-1); font-weight: 550; overflow-wrap: anywhere; }
.simple-row small { color: var(--text-3); font-size: 12px; line-height: 1.55; overflow-wrap: anywhere; }
.simple-row .row-title { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.row-actions { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; flex: none; }
.row-actions button { height: 28px; padding: 0 10px; font-size: 12.5px; }
.row-actions input, .row-actions select { height: 28px; font-size: 12.5px; }
.row-actions input { width: 190px; }
.sent-body {
  margin-top: 6px; color: var(--text-3); font-size: 12.5px; line-height: 1.65;
  white-space: pre-wrap; overflow-wrap: anywhere; max-width: 76ch;
}

/* ---------- Toast ---------- */
.toast {
  position: fixed; right: 20px; bottom: 20px; z-index: 50;
  max-width: min(420px, calc(100vw - 40px)); padding: 11px 15px;
  background: #17181b; color: var(--text-1); font-size: 13px;
  border: 1px solid var(--border-strong); border-radius: var(--radius-lg);
  box-shadow: var(--shadow-pop);
  opacity: 0; transform: translateY(6px); pointer-events: none;
  transition: opacity 160ms ease, transform 160ms ease;
}
.toast.show { opacity: 1; transform: none; }

@media (prefers-reduced-motion: reduce) {
  * { transition: none !important; }
}

/* ---------- Responsive ---------- */
@media (max-width: 1100px) {
  .mail-layout { grid-template-columns: minmax(280px, 340px) minmax(0, 1fr); }
  .mail-detail { padding: 22px; }
}
@media (max-width: 900px) {
  .app { grid-template-columns: 196px minmax(0, 1fr); }
  .view { padding: 16px 16px 24px; }
  #view-inbox { overflow-y: auto; }
  .mail-layout { grid-template-columns: 1fr; flex: none; }
  .mail-items { max-height: 380px; }
  .mail-detail { min-height: 320px; }
  .top-actions select { max-width: 170px; }
}
@media (max-width: 680px) {
  .app { grid-template-columns: 1fr; grid-template-rows: auto minmax(0, 1fr); }
  .sidebar {
    flex-direction: row; align-items: center; gap: 8px;
    padding: 8px 10px; border-right: 0; border-bottom: 1px solid var(--border);
    overflow-x: auto; scrollbar-width: none;
  }
  .sidebar::-webkit-scrollbar { display: none; }
  .brand { padding: 0 4px 0 0; flex: none; }
  .brand b { display: none; }
  .sidebar nav { display: flex; gap: 2px; flex: none; }
  .nav-label { display: none; }
  .nav { height: 32px; padding: 0 10px; flex: none; }
  .sidebar-bottom { display: none; }
  .topbar { padding: 0 14px; }
  .top-actions select { max-width: 128px; }
  .view { padding: 14px 12px 20px; }
  .stats { margin-bottom: 10px; }
  .stat { padding: 10px 12px; gap: 7px; }
  .stat strong { font-size: 16px; }
  .stat span { font-size: 11.5px; }
  .toolbar { margin-bottom: 10px; }
  .toolbar select { width: 108px; }
  .mail-detail { padding: 18px 16px 22px; }
  .detail-head h3 { font-size: 17px; }
  .content-panel { padding: 18px 16px; }
  .simple-row { flex-wrap: wrap; }
  .row-actions { width: 100%; }
  .row-actions input { flex: 1; width: auto; }
  .login-card { padding: 30px 24px 24px; }
}

/* ---------- Themes / appearance ---------- */
:root[data-theme="midnight"] {
  --bg:#070b16; --bg-sidebar:#090e1c; --bg-panel:#0c1222; --bg-elevated:#131b30; --bg-input:#0d1426;
  --text-1:#f2f6ff; --text-2:#c9d6f2; --text-3:#8fa3c8; --text-4:#5f7196;
}
:root[data-theme="graphite"] {
  --bg:#101010; --bg-sidebar:#131313; --bg-panel:#171717; --bg-elevated:#1f1f1f; --bg-input:#1a1a1a;
  --text-1:#fafafa; --text-2:#d4d4d4; --text-3:#a3a3a3; --text-4:#737373;
}
:root[data-theme="forest"] {
  --bg:#07100c; --bg-sidebar:#09130e; --bg-panel:#0c1712; --bg-elevated:#12211a; --bg-input:#0d1a13;
  --text-1:#f0f7f2; --text-2:#c8ddd0; --text-3:#8fb09b; --text-4:#5f7d6b;
}
:root[data-theme="plum"] {
  --bg:#100a14; --bg-sidebar:#130c19; --bg-panel:#170f20; --bg-elevated:#20152c; --bg-input:#1a1124;
  --text-1:#faf5ff; --text-2:#ddcfef; --text-3:#ab97c4; --text-4:#7a6894;
}
:root[data-theme="light"] {
  --bg:#f7f7f8; --bg-sidebar:#efeff1; --bg-panel:#ffffff; --bg-elevated:#ffffff; --bg-input:#ffffff;
  --fg-rgb: 15 18 25;
  --border: rgba(15,18,25,.09); --border-strong: rgba(15,18,25,.16);
  --text-1:#17181c; --text-2:#3c4048; --text-3:#6b7078; --text-4:#9a9ea6;
  --shadow-pop: 0 12px 36px rgba(20,24,40,.16), 0 2px 8px rgba(20,24,40,.08);
  color-scheme: light;
}
:root[data-theme="light"] select option { background:#fff; }
:root[data-theme="light"] .toast { background:#17181c; color:#f7f8f8; }
:root[data-theme="light"] .login-card { background:#fff; }
:root[data-density="compact"] { --row-pad: 8px; }
:root[data-density="comfortable"] { --row-pad: 16px; }
:root[data-font="small"] { --fs: 12.5px; }
:root[data-font="large"] { --fs: 14.5px; }

/* Background styles */
body::before {
  content:""; position:fixed; inset:0; z-index:-1; pointer-events:none;
  background: var(--bg);
}
:root[data-bg="gradient"] body::before {
  background:
    radial-gradient(900px 520px at 85% -10%, color-mix(in srgb, var(--accent) 18%, transparent), transparent 65%),
    linear-gradient(160deg, color-mix(in srgb, var(--accent) 7%, var(--bg)), var(--bg) 55%);
}
:root[data-bg="glow"] body::before {
  background:
    radial-gradient(640px 420px at 50% -12%, color-mix(in srgb, var(--accent) 20%, transparent), transparent 70%),
    var(--bg);
}
:root[data-bg="image"] body::before {
  background:
    linear-gradient(color-mix(in srgb, var(--bg) calc(var(--bg-dim) * 100%), transparent),
                    color-mix(in srgb, var(--bg) calc(var(--bg-dim) * 100%), transparent)),
    var(--bg-image) center / cover no-repeat fixed,
    var(--bg);
}
:root[data-bg="image"] .main, :root[data-bg="image"] .login-wrap { background: transparent; }
:root[data-bg="image"] .sidebar { background: color-mix(in srgb, var(--bg-sidebar) 82%, transparent); backdrop-filter: blur(14px); }
:root[data-bg="image"] .panel { background: color-mix(in srgb, var(--bg-panel) 88%, transparent); backdrop-filter: blur(10px); }
.login-wrap { background: transparent; }

/* Collapsed sidebar (desktop) */
@media (min-width: 681px) {
  :root[data-sidebar="collapsed"] .app { grid-template-columns: 60px minmax(0,1fr); }
  :root[data-sidebar="collapsed"] .brand b,
  :root[data-sidebar="collapsed"] .nav > span:last-child,
  :root[data-sidebar="collapsed"] .nav-label,
  :root[data-sidebar="collapsed"] .current-user .who,
  :root[data-sidebar="collapsed"] .conn { display:none; }
  :root[data-sidebar="collapsed"] .nav { justify-content:center; padding:0; }
  :root[data-sidebar="collapsed"] .brand { justify-content:center; padding-left:0; padding-right:0; }
  :root[data-sidebar="collapsed"] .current-user { justify-content:center; }
}

/* Announcement */
.announcement {
  display:flex; align-items:center; gap:10px; flex:none;
  padding:8px 20px; font-size:12.5px; color:var(--text-1);
  background: color-mix(in srgb, var(--accent) 16%, var(--bg-panel));
  border-bottom:1px solid var(--border);
}
.announcement span { flex:1; }
.announcement button { height:24px; padding:0 8px; background:transparent; border:0; box-shadow:none; color:var(--text-3); }
.announcement button:hover { color:var(--text-1); background:transparent; }

/* ---------- Settings UI ---------- */
.settings-wrap { display:grid; gap:16px; max-width:860px; }
.settings-card { padding:22px 24px; }
.settings-card h3 { margin:0 0 4px; }
.settings-card > .muted { margin:0 0 8px; font-size:12.5px; }
.setting-row {
  display:flex; align-items:center; justify-content:space-between; gap:24px;
  padding:15px 0; border-bottom:1px solid var(--border);
}
.setting-row:last-child { border-bottom:0; padding-bottom:2px; }
.setting-row .s-label { min-width:0; }
.setting-row .s-label b { display:block; color:var(--text-1); font-size:13px; font-weight:550; }
.setting-row .s-label small { display:block; color:var(--text-3); font-size:12px; margin-top:2px; line-height:1.55; }
.setting-row .s-control { flex:none; display:flex; align-items:center; gap:8px; }
.setting-row input[type="text"], .setting-row input[type="email"], .setting-row input[type="url"] { width:250px; }
.setting-row input[type="number"] { width:96px; text-align:right; }
.seg { display:flex; gap:2px; padding:2px; background:rgb(var(--fg-rgb)/.04); border:1px solid var(--border); border-radius:8px; flex-wrap:wrap; }
.seg button {
  height:27px; padding:0 11px; background:transparent; border:0; box-shadow:none;
  color:var(--text-3); font-size:12.5px; font-weight:500; border-radius:6px;
}
.seg button:hover { color:var(--text-2); background:transparent; }
.seg button.active { background:rgb(var(--fg-rgb)/.09); color:var(--text-1); box-shadow:0 1px 3px rgba(0,0,0,.25); }
.swatches { display:flex; gap:8px; align-items:center; }
.swatch {
  width:26px; height:26px; padding:0; border-radius:50%; border:2px solid transparent;
  box-shadow:inset 0 1px 0 rgba(255,255,255,.25); cursor:pointer;
}
.swatch.active { border-color:var(--text-1); transform:scale(1.08); }
input[type="color"] { width:38px; height:30px; padding:2px; cursor:pointer; }
input[type="range"] { width:150px; accent-color:var(--accent); padding:0; border:0; background:transparent; }
.toggle {
  position:relative; width:40px; height:23px; padding:0; flex:none;
  border-radius:999px; background:rgb(var(--fg-rgb)/.14); border:1px solid var(--border-strong);
  box-shadow:none; transition:background var(--ease);
}
.toggle::after {
  content:""; position:absolute; top:2px; left:2px; width:17px; height:17px;
  border-radius:50%; background:#fff; box-shadow:0 1px 3px rgba(0,0,0,.4);
  transition:transform var(--ease);
}
.toggle[aria-checked="true"] { background:var(--accent); }
.toggle[aria-checked="true"]::after { transform:translateX(17px); }
.toggle:hover { background:rgb(var(--fg-rgb)/.2); }
.toggle[aria-checked="true"]:hover { background:var(--accent-hover); }
.settings-actions { display:flex; gap:8px; justify-content:flex-end; padding-top:16px; }
@media (max-width:680px) {
  .setting-row { flex-direction:column; align-items:stretch; gap:10px; }
  .setting-row .s-control { flex-wrap:wrap; }
  .setting-row input[type="text"], .setting-row input[type="email"], .setting-row input[type="url"] { width:100%; }
}

/* ---------- Mobile (bottom tab bar, touch targets) ---------- */
@media (max-width: 680px) {
  .app { grid-template-columns: 1fr; grid-template-rows: minmax(0, 1fr) auto; }
  .main { order: 1; }
  .sidebar {
    order: 2; flex-direction: row; align-items: stretch; gap: 0;
    padding: 4px 4px calc(4px + env(safe-area-inset-bottom));
    border-right: 0; border-top: 1px solid var(--border); border-bottom: 0;
    overflow: visible;
  }
  .brand, .sidebar-bottom, .nav-label { display: none; }
  .sidebar nav { display: flex; flex: 1; gap: 0; }
  .nav {
    flex: 1 1 0; height: auto; min-height: 52px; padding: 6px 2px;
    flex-direction: column; gap: 3px; font-size: 11px; border-radius: 8px;
  }
  .nav-icon svg { width: 20px; height: 20px; }
  .topbar { padding: 8px 12px; gap: 8px; flex-wrap: wrap; height: auto; min-height: 48px; }
  .topbar h2 { font-size: 16px; }
  .top-actions { flex: 1; justify-content: flex-end; gap: 6px; }
  .top-actions select { flex: 1; max-width: none; min-width: 0; }
  button, input, select { min-height: 42px; }
  input, select, textarea { font-size: 16px; } /* prevent iOS focus zoom */
  .login-wrap { padding: 16px 12px calc(16px + env(safe-area-inset-bottom)); align-content: start; }
  .login-card { width: 100%; margin-top: 6dvh; }
  .login-tabs .tab { min-height: 40px; }
  .stats .stat { flex: 1; min-width: 0; }
  .toolbar { flex-direction: column; align-items: stretch; }
  .toolbar select { width: 100%; }
  .mail-items { max-height: none; }
  .mail-item { min-height: 56px; }
  .detail-actions { flex-wrap: wrap; }
  .detail-actions button, .detail-actions .attachment { min-height: 40px; }
  .detail-fields { grid-template-columns: 1fr; gap: 2px; }
  .detail-fields dd { margin-bottom: 6px; overflow-wrap: anywhere; }
  .address-form, .user-form, .rule-form { flex-direction: column; }
  .address-form input, .user-form input, .rule-form input,
  .address-form select, .user-form select, .rule-form select { flex: none; width: 100%; }
  .row-actions { flex-wrap: wrap; }
  .row-actions button, .row-actions select, .row-actions input { min-height: 40px; }
  .settings-card { padding: 18px 16px; }
  .seg { max-width: 100%; overflow-x: auto; flex-wrap: nowrap; scrollbar-width: none; }
  .seg button { min-height: 36px; flex: none; }
  .settings-actions { flex-wrap: wrap; }
  .settings-actions button { flex: 1; }
  .toast { left: 12px; right: 12px; bottom: calc(76px + env(safe-area-inset-bottom)); text-align: center; }
  .announcement { padding: 8px 12px; }
}
.load-more-wrap { padding: 12px; text-align: center; }
.load-more-wrap button { width: 100%; min-height: 40px; }

/* Mobile mail detail: full-screen overlay instead of below the list */
.detail-back { display: none; }
@media (max-width: 680px) {
  .mail-detail { display: none; }
  .mail-detail.detail-open {
    display: block; position: fixed; inset: 0; z-index: 60;
    overflow-y: auto; border-radius: 0; border: 0;
    padding: calc(14px + env(safe-area-inset-top)) 16px calc(20px + env(safe-area-inset-bottom));
    background: var(--bg-panel);
  }
  .detail-back { display: inline-flex; min-height: 40px; margin-bottom: 14px; }
}

.detail-actions-top { margin: 0 0 18px; padding-bottom: 14px; border-bottom: 1px solid var(--border); }

/* Batch actions */
.batch-bar {
  display: flex; align-items: center; flex-wrap: wrap; gap: 8px;
  margin-bottom: 12px; padding: 8px 10px;
  border: 1px solid var(--border); border-radius: var(--radius-lg);
  background: rgb(var(--fg-rgb) / .015); font-size: 12.5px;
}
.batch-bar button, .batch-bar select { height: 32px; }
.batch-all { display: inline-flex; align-items: center; gap: 6px; cursor: pointer; min-height: 32px; }
.batch-all input, .mail-check { width: 17px; height: 17px; accent-color: var(--accent); cursor: pointer; flex: none; }
.mail-check { margin-top: 5px; }
.mail-open {
  display: flex; gap: 11px; flex: 1; min-width: 0; height: auto; padding: 0;
  background: transparent; border: 0; box-shadow: none; text-align: left;
  align-items: flex-start; color: inherit; font: inherit; cursor: pointer;
}
.mail-open:hover { background: transparent; }
@media (max-width: 680px) {
  .batch-bar button, .batch-bar select, .batch-all { min-height: 40px; }
  .mail-check { width: 20px; height: 20px; }
}

/* Avatar colors follow theme lightness */
:root[data-theme="light"] { --avatar-sat: 55%; --avatar-l1: 82%; --avatar-l2: 72%; }
:root[data-theme="light"] .avatar { color: hsl(var(--avatar-hue, 230) 45% 28%); }
:root[data-theme="midnight"] { --avatar-sat: 38%; --avatar-l1: 44%; --avatar-l2: 34%; }
:root[data-theme="graphite"] { --avatar-sat: 22%; --avatar-l1: 40%; --avatar-l2: 31%; }
:root[data-theme="forest"] { --avatar-sat: 34%; --avatar-l1: 40%; --avatar-l2: 30%; }
:root[data-theme="plum"] { --avatar-sat: 36%; --avatar-l1: 44%; --avatar-l2: 34%; }

/* User <-> mailbox assignment */
.unassigned-banner {
  margin-top: 12px; padding: 10px 14px; border-radius: var(--radius-lg);
  border: 1px solid color-mix(in srgb, var(--amber) 45%, transparent);
  background: color-mix(in srgb, var(--amber) 12%, transparent);
  color: var(--text-1); font-size: 13px;
}
.pill.unassigned { color: #ecd28a; border-color: color-mix(in srgb, var(--amber) 55%, transparent); font-weight: 600; }
.pill.unassigned::before { background: var(--amber); }
.user-bind { flex-basis: 100%; display: grid; gap: 8px; padding: 2px 0 4px 38px; }
.addr-chips { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
.addr-chip {
  display: inline-flex; align-items: center; gap: 6px; height: 26px; padding: 0 6px 0 10px;
  border: 1px solid var(--border-strong); border-radius: 999px;
  background: rgb(var(--fg-rgb) / .03); color: var(--text-1); font-size: 12.5px;
}
.addr-chip button {
  height: 18px; width: 18px; padding: 0; border-radius: 50%;
  background: transparent; border: 0; box-shadow: none; color: var(--text-3); font-size: 13px; line-height: 1;
}
.addr-chip button:hover { background: rgba(235,87,87,.15); color: #f08a85; }
.addr-none { color: var(--text-4); font-size: 12.5px; }
.user-assign { display: flex; gap: 6px; flex-wrap: wrap; align-items: center; }
.user-assign select { height: 30px; font-size: 12.5px; max-width: 340px; }
.user-assign button { height: 30px; padding: 0 12px; font-size: 12.5px; }
@media (max-width: 680px) {
  .user-bind { padding-left: 0; }
  .user-assign select { flex: 1; max-width: none; min-height: 40px; }
  .user-assign button { min-height: 40px; }
  .addr-chip { height: 32px; }
  .addr-chip button { height: 24px; width: 24px; }
}
`;

// public/appearance-init.js
var appearance_init_default = `// Apply saved appearance before first paint to avoid theme flash.
    try {
      var a = JSON.parse(localStorage.getItem("appearance") || "{}");
      var r = document.documentElement;
      if (a.theme) r.dataset.theme = a.theme;
      if (a.background) r.dataset.bg = a.background;
      if (a.density) r.dataset.density = a.density;
      if (a.font) r.dataset.font = a.font;
      if (a.sidebar) r.dataset.sidebar = a.sidebar;
      if (a.accent) { r.style.setProperty("--accent", a.accent); }
      if (a.bgImage) r.style.setProperty("--bg-image", 'url("' + a.bgImage.replace(/"/g, "") + '")');
      if (a.bgDim != null) r.style.setProperty("--bg-dim", a.bgDim);
    } catch (e) {}
`;

// src/utils.ts
function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff"
    }
  });
}
function getId() {
  return crypto.randomUUID();
}
function safeFilename(name) {
  return name.replace(/[^\w.\- ()]/g, "_").slice(0, 180) || "attachment.bin";
}
function parseLimit(value, fallback = 30) {
  if (value === null || value.trim() === "") return fallback;
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(100, Math.max(1, Math.floor(n)));
}
function asIso(value) {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}
async function writeLog(db, action, targetId, detail) {
  await db.prepare(
    "INSERT INTO activity_logs (id, action, target_id, detail, created_at) VALUES (?, ?, ?, ?, ?)"
  ).bind(getId(), action, targetId, detail, (/* @__PURE__ */ new Date()).toISOString()).run();
}

// src/auth.ts
var SESSION_COOKIE = "session";
var SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1e3;
var PBKDF2_ITERATIONS = 1e5;
function bytesToBase64(bytes) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}
function base64ToBytes(value) {
  const binary = atob(value);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}
function bytesToBase64Url(bytes) {
  return bytesToBase64(bytes).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
async function sha256Hex(value) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
async function timingSafeEqual(a, b) {
  const encoder = new TextEncoder();
  const [aDigest, bDigest] = await Promise.all([
    crypto.subtle.digest("SHA-256", encoder.encode(a)),
    crypto.subtle.digest("SHA-256", encoder.encode(b))
  ]);
  const aBytes = new Uint8Array(aDigest);
  const bBytes = new Uint8Array(bDigest);
  let diff = 0;
  for (let i = 0; i < aBytes.length; i++) diff |= aBytes[i] ^ bBytes[i];
  return diff === 0;
}
async function derivePassword(password, salt) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt, iterations: PBKDF2_ITERATIONS },
    key,
    256
  );
  return new Uint8Array(bits);
}
async function hashPassword(password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const derived = await derivePassword(password, salt);
  return { hash: bytesToBase64(derived), salt: bytesToBase64(salt) };
}
async function verifyPassword(user, password) {
  const derived = await derivePassword(password, base64ToBytes(user.password_salt));
  return timingSafeEqual(bytesToBase64(derived), user.password_hash);
}
function validateUsername(username) {
  return /^[a-zA-Z0-9_.-]{3,32}$/.test(username);
}
function validatePassword(password) {
  return password.length >= 8 && password.length <= 200;
}
function sessionCookie(request, token, maxAgeSeconds) {
  const secure = new URL(request.url).protocol === "https:" ? "; Secure" : "";
  return `${SESSION_COOKIE}=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${maxAgeSeconds}${secure}`;
}
async function createSession(request, env, userId) {
  const token = bytesToBase64Url(crypto.getRandomValues(new Uint8Array(32)));
  const now = /* @__PURE__ */ new Date();
  await env.DB.prepare(
    "INSERT INTO sessions (id, token_hash, user_id, expires_at, created_at, last_seen_at) VALUES (?, ?, ?, ?, ?, ?)"
  ).bind(
    getId(),
    await sha256Hex(token),
    userId,
    new Date(now.getTime() + SESSION_TTL_MS).toISOString(),
    now.toISOString(),
    now.toISOString()
  ).run();
  return sessionCookie(request, token, Math.floor(SESSION_TTL_MS / 1e3));
}
function readSessionToken(request) {
  const cookie = request.headers.get("cookie") || "";
  for (const part of cookie.split(";")) {
    const [name, ...rest] = part.trim().split("=");
    if (name === SESSION_COOKIE) return rest.join("=") || null;
  }
  return null;
}
async function destroySession(request, env) {
  const token = readSessionToken(request);
  if (token) {
    const hash = await sha256Hex(token);
    await env.DB.batch([
      env.DB.prepare("DELETE FROM sessions WHERE token_hash = ?").bind(hash),
      env.DB.prepare("DELETE FROM admin_sessions WHERE token_hash = ?").bind(hash)
    ]).catch(async () => {
      await env.DB.prepare("DELETE FROM sessions WHERE token_hash = ?").bind(hash).run();
    });
  }
  return sessionCookie(request, "", 0);
}
async function createAdminSession(request, env) {
  const token = bytesToBase64Url(crypto.getRandomValues(new Uint8Array(32)));
  const now = /* @__PURE__ */ new Date();
  const ttlMs = 12 * 60 * 60 * 1e3;
  await env.DB.prepare(
    "INSERT INTO admin_sessions (id, token_hash, expires_at, created_at) VALUES (?, ?, ?, ?)"
  ).bind(
    getId(),
    await sha256Hex(token),
    new Date(now.getTime() + ttlMs).toISOString(),
    now.toISOString()
  ).run();
  return sessionCookie(request, token, Math.floor(ttlMs / 1e3));
}
async function getPrincipal(request, env) {
  const bearer = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (bearer && env.ADMIN_TOKEN && await timingSafeEqual(bearer, env.ADMIN_TOKEN)) {
    return {
      kind: "admin-token",
      userId: null,
      username: "admin",
      displayName: "\u7BA1\u7406\u5458 (ADMIN_TOKEN)",
      role: "admin"
    };
  }
  const token = readSessionToken(request);
  if (!token) return null;
  const adminSession = await env.DB.prepare(
    "SELECT expires_at FROM admin_sessions WHERE token_hash = ?"
  ).bind(await sha256Hex(token)).first().catch(() => null);
  if (adminSession && new Date(adminSession.expires_at).getTime() > Date.now()) {
    return {
      kind: "admin-token",
      userId: null,
      username: "admin",
      displayName: "\u7BA1\u7406\u5458 (ADMIN_TOKEN)",
      role: "admin"
    };
  }
  const row = await env.DB.prepare(
    `SELECT u.id, u.username, u.display_name, u.role, u.enabled, s.expires_at
     FROM sessions s JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = ?`
  ).bind(await sha256Hex(token)).first();
  if (!row || !row.enabled || new Date(row.expires_at).getTime() <= Date.now()) return null;
  return {
    kind: "user",
    userId: row.id,
    username: row.username,
    displayName: row.display_name,
    role: row.role
  };
}
async function bootstrapRequired(env) {
  const row = await env.DB.prepare("SELECT COUNT(*) AS count FROM users").first();
  return !row || row.count === 0;
}
function publicUser(user) {
  return {
    id: user.id,
    username: user.username,
    display_name: user.display_name,
    role: user.role,
    enabled: user.enabled,
    created_at: user.created_at,
    updated_at: user.updated_at
  };
}

// src/cloudflare.ts
var MANUAL_MESSAGE = "\u672A\u914D\u7F6E CF_API_TOKEN / CF_ZONE_ID\uFF1A\u5730\u5740\u5DF2\u4FDD\u5B58\u5728\u672C\u5730\uFF0C\u8BF7\u5728 Cloudflare Email Routing \u4E2D\u624B\u52A8\u521B\u5EFA Send to a Worker \u89C4\u5219\u3002";
function configured(env) {
  return Boolean(env.CF_API_TOKEN && env.CF_ZONE_ID);
}
async function cfFetch(env, path, init = {}) {
  const response = await fetch(`https://api.cloudflare.com/client/v4${path}`, {
    ...init,
    headers: {
      "authorization": `Bearer ${env.CF_API_TOKEN}`,
      "content-type": "application/json",
      ...init.headers || {}
    }
  });
  const data = await response.json().catch(() => null);
  if (!response.ok || !data?.success) {
    const message = data?.errors?.map((e) => e.message).filter(Boolean).join("; ") || `Cloudflare API HTTP ${response.status}`;
    throw new Error(message);
  }
  return data.result;
}
async function findRuleId(env, address) {
  for (let page = 1; page <= 20; page++) {
    const rules = await cfFetch(
      env,
      `/zones/${env.CF_ZONE_ID}/email/routing/rules?page=${page}&per_page=50`
    );
    if (!Array.isArray(rules) || rules.length === 0) return null;
    const found = rules.find(
      (rule) => (rule.matchers || []).some(
        (m) => m.type === "literal" && m.field === "to" && (m.value || "").toLowerCase() === address.toLowerCase()
      )
    );
    if (found) return found.id;
    if (rules.length < 50) return null;
  }
  return null;
}
async function syncRoutingRule(env, address, enabled, knownRuleId) {
  if (!configured(env)) {
    return { status: "manual", ruleId: knownRuleId, error: MANUAL_MESSAGE };
  }
  try {
    const body = {
      name: `webmail:${address}`,
      enabled,
      matchers: [{ type: "literal", field: "to", value: address }],
      actions: [{ type: "worker", value: [env.WORKER_NAME || "cloudflare-worker-email"] }]
    };
    const ruleId = knownRuleId || await findRuleId(env, address);
    if (ruleId) {
      await cfFetch(env, `/zones/${env.CF_ZONE_ID}/email/routing/rules/${ruleId}`, {
        method: "PUT",
        body: JSON.stringify(body)
      });
      return { status: "synced", ruleId, error: null };
    }
    const created = await cfFetch(env, `/zones/${env.CF_ZONE_ID}/email/routing/rules`, {
      method: "POST",
      body: JSON.stringify(body)
    });
    return { status: "synced", ruleId: created.id, error: null };
  } catch (error) {
    return {
      status: "error",
      ruleId: knownRuleId,
      error: error instanceof Error ? error.message : "Cloudflare API sync failed"
    };
  }
}
async function deleteRoutingRule(env, address, knownRuleId) {
  if (!configured(env)) {
    return { status: "manual", ruleId: null, error: MANUAL_MESSAGE };
  }
  try {
    const ruleId = knownRuleId || await findRuleId(env, address);
    if (ruleId) {
      await cfFetch(env, `/zones/${env.CF_ZONE_ID}/email/routing/rules/${ruleId}`, {
        method: "DELETE"
      });
    }
    return { status: "synced", ruleId: null, error: null };
  } catch (error) {
    return {
      status: "error",
      ruleId: knownRuleId,
      error: error instanceof Error ? error.message : "Cloudflare API delete failed"
    };
  }
}

// src/settings.ts
var SETTING_DEFAULTS = {
  site_title: "Email Manager",
  default_theme: "linear",
  default_accent: "#5e6ad2",
  default_background: "glow",
  announcement: "",
  send_max_recipients: 50,
  send_user_hourly: 20,
  send_user_daily: 100,
  send_from_hourly: 20,
  send_from_daily: 100,
  auto_register_enabled: true,
  auto_register_daily_cap: 20,
  unknown_recipient_daily_cap: 200,
  default_forward_address: ""
};
var THEMES = ["linear", "midnight", "graphite", "light", "forest", "plum"];
var BACKGROUNDS = ["solid", "gradient", "glow"];
var EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
var HEX_RE = /^#[0-9a-f]{6}$/i;
var str = (max, allowEmpty = false) => (value) => {
  if (typeof value !== "string") return { ok: false, error: "\u5FC5\u987B\u662F\u6587\u672C" };
  const v = value.trim();
  if (!allowEmpty && !v) return { ok: false, error: "\u4E0D\u80FD\u4E3A\u7A7A" };
  if (v.length > max) return { ok: false, error: `\u6700\u957F ${max} \u4E2A\u5B57\u7B26` };
  return { ok: true, value: v };
};
var int = (min, max) => (value) => {
  const v = typeof value === "number" ? value : typeof value === "string" && value.trim() !== "" ? Number(value) : NaN;
  if (!Number.isInteger(v) || v < min || v > max) {
    return { ok: false, error: `\u5FC5\u987B\u662F ${min}-${max} \u7684\u6574\u6570` };
  }
  return { ok: true, value: v };
};
var oneOf = (options) => (value) => typeof value === "string" && options.includes(value) ? { ok: true, value } : { ok: false, error: `\u5FC5\u987B\u662F ${options.join(" / ")} \u4E4B\u4E00` };
var SETTING_VALIDATORS = {
  site_title: str(60),
  default_theme: oneOf(THEMES),
  default_accent: (value) => typeof value === "string" && HEX_RE.test(value.trim()) ? { ok: true, value: value.trim().toLowerCase() } : { ok: false, error: "\u5FC5\u987B\u662F #rrggbb \u989C\u8272" },
  default_background: oneOf(BACKGROUNDS),
  announcement: str(300, true),
  send_max_recipients: int(1, 200),
  send_user_hourly: int(1, 1e3),
  send_user_daily: int(1, 1e4),
  send_from_hourly: int(1, 1e3),
  send_from_daily: int(1, 1e4),
  auto_register_enabled: (value) => typeof value === "boolean" ? { ok: true, value } : { ok: false, error: "\u5FC5\u987B\u662F\u5E03\u5C14\u503C" },
  auto_register_daily_cap: int(0, 1e4),
  unknown_recipient_daily_cap: int(0, 1e5),
  default_forward_address: (value) => {
    if (typeof value !== "string") return { ok: false, error: "\u5FC5\u987B\u662F\u6587\u672C" };
    const v = value.trim().toLowerCase();
    if (v && !EMAIL_RE.test(v)) return { ok: false, error: "\u90AE\u7BB1\u5730\u5740\u4E0D\u6B63\u786E" };
    return { ok: true, value: v };
  }
};
var PUBLIC_SETTING_KEYS = [
  "site_title",
  "default_theme",
  "default_accent",
  "default_background",
  "announcement"
];
async function getSettings(env) {
  const settings = { ...SETTING_DEFAULTS };
  try {
    const rows = await env.DB.prepare("SELECT key, value FROM settings").all();
    for (const row of rows.results || []) {
      if (!(row.key in SETTING_VALIDATORS)) continue;
      try {
        const parsed = JSON.parse(row.value);
        const result = SETTING_VALIDATORS[row.key](parsed);
        if (result.ok) {
          settings[row.key] = result.value;
        }
      } catch {
      }
    }
  } catch {
  }
  return settings;
}
async function saveSettings(env, patch) {
  const entries = [];
  for (const [key, value] of Object.entries(patch)) {
    const validator = SETTING_VALIDATORS[key];
    if (!validator) return { error: `\u672A\u77E5\u914D\u7F6E\u9879\uFF1A${key}` };
    const result = validator(value);
    if (!result.ok) return { error: `${key} ${result.error}` };
    entries.push([key, result.value]);
  }
  const now = (/* @__PURE__ */ new Date()).toISOString();
  await env.DB.batch(entries.map(([key, value]) => env.DB.prepare(
    `INSERT INTO settings (key, value, updated_at) VALUES (?, ?, ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`
  ).bind(key, JSON.stringify(value), now)));
  return { settings: await getSettings(env) };
}

// src/trash.ts
async function purgeEmail(env, id, rawKey) {
  const atts = await env.DB.prepare(
    "SELECT r2_key FROM attachments WHERE email_id = ?"
  ).bind(id).all();
  const keys = [rawKey, ...(atts.results || []).map((a) => a.r2_key)];
  await Promise.all(keys.filter(Boolean).map((key) => env.MAIL_BUCKET.delete(key)));
  await env.DB.batch([
    env.DB.prepare("DELETE FROM attachments WHERE email_id = ?").bind(id),
    env.DB.prepare("DELETE FROM emails WHERE id = ?").bind(id)
  ]);
}
async function purgeExpiredTrash(env) {
  const cutoff = new Date(Date.now() - 30 * 24 * 3600 * 1e3).toISOString();
  const rows = await env.DB.prepare(
    `SELECT id, raw_key FROM emails
     WHERE status = 'trashed' AND deleted_at IS NOT NULL AND deleted_at < ?
     ORDER BY deleted_at ASC LIMIT 100`
  ).bind(cutoff).all();
  let purged = 0;
  for (const row of rows.results || []) {
    try {
      await purgeEmail(env, row.id, row.raw_key);
      purged++;
    } catch (error) {
      console.error("purgeExpiredTrash failed", row.id, error);
    }
  }
  return purged;
}

// src/api.ts
var failedAuth = /* @__PURE__ */ new Map();
var FAILED_AUTH_LIMIT = 20;
var FAILED_AUTH_WINDOW_MS = 5 * 60 * 1e3;
function clientKey(request) {
  return request.headers.get("cf-connecting-ip") || "unknown";
}
function isAuthRateLimited(request) {
  const entry = failedAuth.get(clientKey(request));
  return Boolean(entry && Date.now() <= entry.resetAt && entry.count >= FAILED_AUTH_LIMIT);
}
function recordFailedAuth(request) {
  const key = clientKey(request);
  const now = Date.now();
  const entry = failedAuth.get(key);
  if (!entry || now > entry.resetAt) {
    failedAuth.set(key, { count: 1, resetAt: now + FAILED_AUTH_WINDOW_MS });
  } else {
    entry.count += 1;
  }
  if (failedAuth.size > 1e3) {
    for (const [k, v] of failedAuth) if (now > v.resetAt) failedAuth.delete(k);
  }
}
function corsHeaders(request) {
  const origin = request.headers.get("origin");
  const headers = {
    "access-control-allow-methods": "GET,POST,PUT,PATCH,DELETE,OPTIONS",
    "access-control-allow-headers": "Authorization,Content-Type",
    "vary": "Origin"
  };
  if (origin) {
    try {
      if (new URL(origin).host === new URL(request.url).host) {
        headers["access-control-allow-origin"] = origin;
        headers["access-control-allow-credentials"] = "true";
      }
    } catch {
    }
  }
  return headers;
}
function withCookie(response, cookie) {
  const headers = new Headers(response.headers);
  headers.append("set-cookie", cookie);
  return new Response(response.body, { status: response.status, headers });
}
var EMAIL_RE2 = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
function startOfTodayShanghai() {
  const shanghai = new Date(Date.now() + 8 * 60 * 60 * 1e3);
  const midnightUtc = Date.UTC(
    shanghai.getUTCFullYear(),
    shanghai.getUTCMonth(),
    shanghai.getUTCDate()
  );
  return new Date(midnightUtc - 8 * 60 * 60 * 1e3).toISOString();
}
function normalizeEmail(value) {
  return typeof value === "string" ? value.trim().toLowerCase() : "";
}
function parseRecipients(value) {
  const list = Array.isArray(value) ? value : typeof value === "string" ? value.split(/[,;]/) : [];
  return [...new Set(list.map((v) => normalizeEmail(v)).filter(Boolean))];
}
function safeDecode(value) {
  try {
    return decodeURIComponent(value);
  } catch {
    return null;
  }
}
var ADDRESS_SELECT = `SELECT a.*, u.username AS owner_username
  FROM email_addresses a LEFT JOIN users u ON u.id = a.owner_user_id`;
function mailScope(principal) {
  if (principal.role === "admin") return { clause: "1 = 1", values: [] };
  return {
    clause: `lower(envelope_to) IN
      (SELECT lower(address) FROM email_addresses WHERE owner_user_id = ?)`,
    values: [principal.userId]
  };
}
async function canAccessEmail(env, principal, envelopeTo) {
  if (principal.role === "admin") return true;
  const row = await env.DB.prepare(
    "SELECT id FROM email_addresses WHERE lower(address) = lower(?) AND owner_user_id = ?"
  ).bind(envelopeTo, principal.userId).first();
  return Boolean(row);
}
async function getAddress(env, id) {
  return env.DB.prepare(`${ADDRESS_SELECT} WHERE a.id = ?`).bind(id).first();
}
async function applyRoutingSync(env, address) {
  const result = await syncRoutingRule(
    env,
    address.address,
    Boolean(address.enabled),
    address.routing_rule_id
  );
  await env.DB.prepare(
    `UPDATE email_addresses SET routing_rule_id = ?, routing_status = ?,
     routing_error = ?, updated_at = ? WHERE id = ?`
  ).bind(result.ruleId, result.status, result.error, (/* @__PURE__ */ new Date()).toISOString(), address.id).run();
  return await getAddress(env, address.id) || address;
}
async function checkSendRateLimit(env, principal, fromAddress, limits) {
  const now = Date.now();
  const hourAgo = new Date(now - 60 * 60 * 1e3).toISOString();
  const dayAgo = new Date(now - 24 * 60 * 60 * 1e3).toISOString();
  const count = async (clause, value, since) => {
    const row = await env.DB.prepare(
      `SELECT COUNT(*) AS count FROM sent_emails WHERE ${clause} AND created_at >= ?`
    ).bind(value, since).first();
    return row?.count || 0;
  };
  if (principal.userId) {
    if (await count("user_id = ?", principal.userId, hourAgo) >= limits.send_user_hourly) {
      return `\u53D1\u9001\u8FC7\u4E8E\u9891\u7E41\uFF1A\u6BCF\u5C0F\u65F6\u6700\u591A\u53D1\u9001 ${limits.send_user_hourly} \u5C01\uFF0C\u8BF7\u7A0D\u540E\u518D\u8BD5`;
    }
    if (await count("user_id = ?", principal.userId, dayAgo) >= limits.send_user_daily) {
      return `\u5DF2\u8FBE\u6BCF\u65E5\u53D1\u9001\u4E0A\u9650\uFF08${limits.send_user_daily} \u5C01\uFF09\uFF0C\u8BF7\u660E\u5929\u518D\u8BD5`;
    }
  }
  if (await count("lower(from_address) = lower(?)", fromAddress, hourAgo) >= limits.send_from_hourly) {
    return `\u8BE5\u53D1\u4EF6\u5730\u5740\u53D1\u9001\u8FC7\u4E8E\u9891\u7E41\uFF1A\u6BCF\u5C0F\u65F6\u6700\u591A\u53D1\u9001 ${limits.send_from_hourly} \u5C01\uFF0C\u8BF7\u7A0D\u540E\u518D\u8BD5`;
  }
  if (await count("lower(from_address) = lower(?)", fromAddress, dayAgo) >= limits.send_from_daily) {
    return `\u8BE5\u53D1\u4EF6\u5730\u5740\u5DF2\u8FBE\u6BCF\u65E5\u53D1\u9001\u4E0A\u9650\uFF08${limits.send_from_daily} \u5C01\uFF09\uFF0C\u8BF7\u660E\u5929\u518D\u8BD5`;
  }
  return null;
}
function csrfBlocked(request) {
  if (["GET", "HEAD", "OPTIONS"].includes(request.method)) return false;
  if (/^Bearer\s+/i.test(request.headers.get("authorization") || "")) return false;
  const site = request.headers.get("sec-fetch-site");
  if (site && !["same-origin", "same-site", "none"].includes(site)) return true;
  const origin = request.headers.get("origin");
  if (origin) {
    try {
      return new URL(origin).host !== new URL(request.url).host;
    } catch {
      return true;
    }
  }
  return Boolean(request.headers.get("cookie"));
}
async function handleApi(request, env, ctx) {
  const url = new URL(request.url);
  const path = url.pathname;
  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders(request) });
  }
  if (path === "/api/health") return json({ ok: true, app: env.APP_NAME || "Email Manager" });
  if (path === "/api/settings/public" && request.method === "GET") {
    const all = await getSettings(env);
    const pub = {};
    for (const key of PUBLIC_SETTING_KEYS) pub[key] = all[key];
    return json({ settings: pub });
  }
  if (csrfBlocked(request)) return json({ error: "\u8DE8\u7AD9\u8BF7\u6C42\u5DF2\u88AB\u62D2\u7EDD" }, 403);
  try {
    if (path === "/api/auth/me" && request.method === "GET") {
      const principal2 = await getPrincipal(request, env);
      return json({
        authenticated: Boolean(principal2),
        bootstrapRequired: await bootstrapRequired(env),
        user: principal2 ? {
          id: principal2.userId,
          username: principal2.username,
          display_name: principal2.displayName,
          role: principal2.role,
          kind: principal2.kind
        } : null,
        features: {
          sendConfigured: Boolean(env.RESEND_API_KEY),
          routingSyncConfigured: Boolean(env.CF_API_TOKEN && env.CF_ZONE_ID)
        }
      });
    }
    if (path === "/api/auth/bootstrap" && request.method === "POST") {
      if (isAuthRateLimited(request)) return json({ error: "\u5C1D\u8BD5\u6B21\u6570\u8FC7\u591A\uFF0C\u8BF7\u7A0D\u540E\u518D\u8BD5" }, 429);
      if (!await bootstrapRequired(env)) {
        return json({ error: "\u7BA1\u7406\u5458\u8D26\u6237\u5DF2\u521B\u5EFA\uFF0C\u4E0D\u80FD\u91CD\u590D\u521D\u59CB\u5316" }, 409);
      }
      const body = await request.json();
      if (!body.adminToken || !env.ADMIN_TOKEN || !await timingSafeEqual(body.adminToken, env.ADMIN_TOKEN)) {
        recordFailedAuth(request);
        return json({ error: "ADMIN_TOKEN \u4E0D\u6B63\u786E" }, 401);
      }
      const username = (body.username || "").trim();
      if (!validateUsername(username)) {
        return json({ error: "\u7528\u6237\u540D\u9700\u4E3A 3-32 \u4F4D\u5B57\u6BCD\u3001\u6570\u5B57\u3001_ . -" }, 400);
      }
      if (!body.password || !validatePassword(body.password)) {
        return json({ error: "\u5BC6\u7801\u81F3\u5C11 8 \u4F4D" }, 400);
      }
      const { hash, salt } = await hashPassword(body.password);
      const id = getId();
      const now = (/* @__PURE__ */ new Date()).toISOString();
      await env.DB.prepare(
        `INSERT INTO users (id, username, display_name, password_hash, password_salt,
         role, enabled, created_at, updated_at) VALUES (?, ?, ?, ?, ?, 'admin', 1, ?, ?)`
      ).bind(id, username, (body.displayName || "").slice(0, 100) || null, hash, salt, now, now).run();
      await writeLog(env.DB, "user.bootstrap", id, username);
      const cookie = await createSession(request, env, id);
      return withCookie(json({
        ok: true,
        user: { id, username, display_name: body.displayName || null, role: "admin" }
      }, 201), cookie);
    }
    if (path === "/api/auth/login" && request.method === "POST") {
      if (isAuthRateLimited(request)) return json({ error: "\u5C1D\u8BD5\u6B21\u6570\u8FC7\u591A\uFF0C\u8BF7\u7A0D\u540E\u518D\u8BD5" }, 429);
      const body = await request.json();
      const user = await env.DB.prepare(
        "SELECT * FROM users WHERE username = ? COLLATE NOCASE"
      ).bind((body.username || "").trim()).first();
      if (!user || !user.enabled || !body.password || !await verifyPassword(user, body.password)) {
        recordFailedAuth(request);
        return json({ error: "\u7528\u6237\u540D\u6216\u5BC6\u7801\u4E0D\u6B63\u786E" }, 401);
      }
      const cookie = await createSession(request, env, user.id);
      return withCookie(json({ ok: true, user: publicUser(user) }), cookie);
    }
    if (path === "/api/auth/admin-token" && request.method === "POST") {
      if (isAuthRateLimited(request)) return json({ error: "\u5C1D\u8BD5\u6B21\u6570\u8FC7\u591A\uFF0C\u8BF7\u7A0D\u540E\u518D\u8BD5" }, 429);
      const body = await request.json();
      if (!body.adminToken || !env.ADMIN_TOKEN || !await timingSafeEqual(body.adminToken, env.ADMIN_TOKEN)) {
        recordFailedAuth(request);
        return json({ error: "ADMIN_TOKEN \u4E0D\u6B63\u786E" }, 401);
      }
      const cookie = await createAdminSession(request, env);
      return withCookie(json({ ok: true }), cookie);
    }
    if (path === "/api/auth/logout" && request.method === "POST") {
      const cookie = await destroySession(request, env);
      return withCookie(json({ ok: true }), cookie);
    }
    const principal = await getPrincipal(request, env);
    if (!principal) {
      if (isAuthRateLimited(request)) return json({ error: "\u5C1D\u8BD5\u6B21\u6570\u8FC7\u591A\uFF0C\u8BF7\u7A0D\u540E\u518D\u8BD5" }, 429);
      recordFailedAuth(request);
      return json({ error: "Unauthorized" }, 401);
    }
    const isAdmin = principal.role === "admin";
    const requireAdmin = () => isAdmin ? null : json({ error: "\u9700\u8981\u7BA1\u7406\u5458\u6743\u9650" }, 403);
    if (path === "/api/settings" && request.method === "GET") {
      const denied = requireAdmin();
      if (denied) return denied;
      return json({ settings: await getSettings(env) });
    }
    if (path === "/api/settings" && request.method === "PUT") {
      const denied = requireAdmin();
      if (denied) return denied;
      const body = await request.json();
      if (!body.settings || typeof body.settings !== "object") {
        return json({ error: "\u8BF7\u6C42\u683C\u5F0F\u4E0D\u6B63\u786E" }, 400);
      }
      const result = await saveSettings(env, body.settings);
      if ("error" in result) return json({ error: result.error }, 400);
      return json({ ok: true, settings: result.settings });
    }
    if (path === "/api/rejected-addresses" && request.method === "GET") {
      const denied = requireAdmin();
      if (denied) return denied;
      const rows = await env.DB.prepare(
        "SELECT id, address, reason, created_at FROM rejected_addresses ORDER BY created_at DESC"
      ).all();
      return json({ rejected: rows.results || [] });
    }
    if (path === "/api/rejected-addresses" && request.method === "POST") {
      const denied = requireAdmin();
      if (denied) return denied;
      const body = await request.json();
      const address = normalizeEmail(body.address);
      if (!EMAIL_RE2.test(address)) return json({ error: "\u90AE\u7BB1\u5730\u5740\u683C\u5F0F\u4E0D\u6B63\u786E" }, 400);
      await env.DB.prepare(
        `INSERT INTO rejected_addresses (id, address, reason, created_at) VALUES (?, ?, ?, ?)
         ON CONFLICT(address) DO UPDATE SET reason = excluded.reason`
      ).bind(
        getId(),
        address,
        typeof body.reason === "string" ? body.reason.slice(0, 200) || null : null,
        (/* @__PURE__ */ new Date()).toISOString()
      ).run();
      await writeLog(env.DB, "address.reject", null, address);
      return json({ ok: true }, 201);
    }
    const rejectedMatch = path.match(/^\/api\/rejected-addresses\/([0-9a-f-]+)$/i);
    if (rejectedMatch && request.method === "DELETE") {
      const denied = requireAdmin();
      if (denied) return denied;
      await env.DB.prepare("DELETE FROM rejected_addresses WHERE id = ?").bind(rejectedMatch[1]).run();
      return json({ ok: true });
    }
    if (path === "/api/users" && request.method === "GET") {
      const denied = requireAdmin();
      if (denied) return denied;
      const rows = await env.DB.prepare(
        `SELECT u.*, COUNT(a.id) AS address_count
         FROM users u LEFT JOIN email_addresses a ON a.owner_user_id = u.id
         GROUP BY u.id ORDER BY u.created_at`
      ).all();
      return json({
        users: (rows.results || []).map((u) => ({ ...publicUser(u), address_count: u.address_count }))
      });
    }
    if (path === "/api/users" && request.method === "POST") {
      const denied = requireAdmin();
      if (denied) return denied;
      const body = await request.json();
      const username = (body.username || "").trim();
      if (!validateUsername(username)) return json({ error: "\u7528\u6237\u540D\u9700\u4E3A 3-32 \u4F4D\u5B57\u6BCD\u3001\u6570\u5B57\u3001_ . -" }, 400);
      if (!body.password || !validatePassword(body.password)) return json({ error: "\u5BC6\u7801\u81F3\u5C11 8 \u4F4D" }, 400);
      const role = body.role === "admin" ? "admin" : "user";
      const existing = await env.DB.prepare(
        "SELECT id FROM users WHERE username = ? COLLATE NOCASE"
      ).bind(username).first();
      if (existing) return json({ error: "\u7528\u6237\u540D\u5DF2\u5B58\u5728" }, 409);
      const { hash, salt } = await hashPassword(body.password);
      const id = getId();
      const now = (/* @__PURE__ */ new Date()).toISOString();
      await env.DB.prepare(
        `INSERT INTO users (id, username, display_name, password_hash, password_salt,
         role, enabled, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?)`
      ).bind(id, username, (body.displayName || "").slice(0, 100) || null, hash, salt, role, now, now).run();
      await writeLog(env.DB, "user.create", id, `${username} (${role})`);
      const user = await env.DB.prepare("SELECT * FROM users WHERE id = ?").bind(id).first();
      return json({ ok: true, user: user ? publicUser(user) : null }, 201);
    }
    const userMatch = path.match(/^\/api\/users\/([0-9a-f-]+)$/i);
    if (userMatch && request.method === "PATCH") {
      const denied = requireAdmin();
      if (denied) return denied;
      const target = await env.DB.prepare("SELECT * FROM users WHERE id = ?").bind(userMatch[1]).first();
      if (!target) return json({ error: "\u7528\u6237\u4E0D\u5B58\u5728" }, 404);
      const body = await request.json();
      const role = body.role === "admin" || body.role === "user" ? body.role : target.role;
      const enabled = typeof body.enabled === "boolean" ? body.enabled ? 1 : 0 : target.enabled;
      if (target.role === "admin" && (role !== "admin" || !enabled)) {
        const admins = await env.DB.prepare(
          "SELECT COUNT(*) AS count FROM users WHERE role = 'admin' AND enabled = 1"
        ).first();
        if ((admins?.count || 0) <= 1) return json({ error: "\u4E0D\u80FD\u505C\u7528\u6216\u964D\u7EA7\u6700\u540E\u4E00\u4E2A\u7BA1\u7406\u5458" }, 400);
      }
      let hash = target.password_hash;
      let salt = target.password_salt;
      if (body.password) {
        if (!validatePassword(body.password)) return json({ error: "\u5BC6\u7801\u81F3\u5C11 8 \u4F4D" }, 400);
        ({ hash, salt } = await hashPassword(body.password));
        await env.DB.prepare("DELETE FROM sessions WHERE user_id = ?").bind(target.id).run();
      }
      await env.DB.prepare(
        `UPDATE users SET display_name = ?, role = ?, enabled = ?,
         password_hash = ?, password_salt = ?, updated_at = ? WHERE id = ?`
      ).bind(
        body.displayName !== void 0 ? body.displayName.slice(0, 100) || null : target.display_name,
        role,
        enabled,
        hash,
        salt,
        (/* @__PURE__ */ new Date()).toISOString(),
        target.id
      ).run();
      if (!enabled) {
        await env.DB.prepare("DELETE FROM sessions WHERE user_id = ?").bind(target.id).run();
      }
      await writeLog(env.DB, "user.update", target.id, target.username);
      const user = await env.DB.prepare("SELECT * FROM users WHERE id = ?").bind(target.id).first();
      return json({ ok: true, user: user ? publicUser(user) : null });
    }
    if (userMatch && request.method === "DELETE") {
      const denied = requireAdmin();
      if (denied) return denied;
      const target = await env.DB.prepare("SELECT * FROM users WHERE id = ?").bind(userMatch[1]).first();
      if (!target) return json({ error: "\u7528\u6237\u4E0D\u5B58\u5728" }, 404);
      if (principal.userId === target.id) return json({ error: "\u4E0D\u80FD\u5220\u9664\u5F53\u524D\u767B\u5F55\u8D26\u6237" }, 400);
      if (target.role === "admin") {
        const admins = await env.DB.prepare(
          "SELECT COUNT(*) AS count FROM users WHERE role = 'admin' AND enabled = 1"
        ).first();
        if ((admins?.count || 0) <= 1) return json({ error: "\u4E0D\u80FD\u5220\u9664\u6700\u540E\u4E00\u4E2A\u7BA1\u7406\u5458" }, 400);
      }
      await env.DB.batch([
        env.DB.prepare("UPDATE email_addresses SET owner_user_id = NULL WHERE owner_user_id = ?").bind(target.id),
        env.DB.prepare("UPDATE sent_emails SET user_id = NULL WHERE user_id = ?").bind(target.id),
        env.DB.prepare("DELETE FROM sessions WHERE user_id = ?").bind(target.id),
        env.DB.prepare("DELETE FROM users WHERE id = ?").bind(target.id)
      ]);
      await writeLog(env.DB, "user.delete", target.id, target.username);
      return json({ ok: true });
    }
    if (path === "/api/addresses" && request.method === "GET") {
      const rows = isAdmin ? await env.DB.prepare(`${ADDRESS_SELECT} ORDER BY a.address`).all() : await env.DB.prepare(`${ADDRESS_SELECT} WHERE a.owner_user_id = ? ORDER BY a.address`).bind(principal.userId).all();
      return json({ addresses: rows.results || [] });
    }
    if (path === "/api/addresses" && request.method === "POST") {
      const denied = requireAdmin();
      if (denied) return denied;
      const body = await request.json();
      const address = normalizeEmail(body.address);
      if (!EMAIL_RE2.test(address)) return json({ error: "\u90AE\u7BB1\u5730\u5740\u683C\u5F0F\u4E0D\u6B63\u786E" }, 400);
      const forwardTo = body.forwardTo ? normalizeEmail(body.forwardTo) : null;
      if (forwardTo && !EMAIL_RE2.test(forwardTo)) return json({ error: "\u8F6C\u53D1\u5730\u5740\u683C\u5F0F\u4E0D\u6B63\u786E" }, 400);
      if (forwardTo === address) return json({ error: "\u4E0D\u80FD\u8F6C\u53D1\u7ED9\u81EA\u5DF1" }, 400);
      if (body.ownerUserId) {
        const owner = await env.DB.prepare("SELECT id FROM users WHERE id = ?").bind(body.ownerUserId).first();
        if (!owner) return json({ error: "\u6240\u5C5E\u7528\u6237\u4E0D\u5B58\u5728" }, 400);
      }
      const existing = await env.DB.prepare(
        "SELECT id FROM email_addresses WHERE lower(address) = ?"
      ).bind(address).first();
      if (existing) return json({ error: "\u8BE5\u90AE\u7BB1\u5730\u5740\u5DF2\u5B58\u5728" }, 409);
      const id = getId();
      const now = (/* @__PURE__ */ new Date()).toISOString();
      await env.DB.prepare(
        `INSERT INTO email_addresses
         (id, address, enabled, note, created_at, owner_user_id, display_name,
          forward_to, routing_status, updated_at)
         VALUES (?, ?, 1, ?, ?, ?, ?, ?, 'manual', ?)`
      ).bind(
        id,
        address,
        (body.note || "").slice(0, 200) || null,
        now,
        body.ownerUserId || null,
        (body.displayName || "").slice(0, 100) || null,
        forwardTo,
        now
      ).run();
      await env.DB.prepare("DELETE FROM rejected_addresses WHERE lower(address) = ?").bind(address).run().catch(() => {
      });
      await writeLog(env.DB, "address.create", id, address);
      const created = await getAddress(env, id);
      const synced = created ? await applyRoutingSync(env, created) : null;
      return json({ ok: true, address: synced }, 201);
    }
    const addressMatch = path.match(/^\/api\/addresses\/([^/]+)$/);
    const addressId = addressMatch ? safeDecode(addressMatch[1]) : null;
    if (addressMatch && request.method === "PATCH") {
      const denied = requireAdmin();
      if (denied) return denied;
      const target = addressId ? await getAddress(env, addressId) : null;
      if (!target) return json({ error: "\u90AE\u7BB1\u5730\u5740\u4E0D\u5B58\u5728" }, 404);
      const body = await request.json();
      const forwardTo = body.forwardTo !== void 0 ? body.forwardTo ? normalizeEmail(body.forwardTo) : null : target.forward_to;
      if (forwardTo && !EMAIL_RE2.test(forwardTo)) return json({ error: "\u8F6C\u53D1\u5730\u5740\u683C\u5F0F\u4E0D\u6B63\u786E" }, 400);
      if (forwardTo === target.address.toLowerCase()) return json({ error: "\u4E0D\u80FD\u8F6C\u53D1\u7ED9\u81EA\u5DF1" }, 400);
      const ownerUserId = body.ownerUserId !== void 0 ? body.ownerUserId : target.owner_user_id;
      if (ownerUserId) {
        const owner = await env.DB.prepare("SELECT id FROM users WHERE id = ?").bind(ownerUserId).first();
        if (!owner) return json({ error: "\u6240\u5C5E\u7528\u6237\u4E0D\u5B58\u5728" }, 400);
      }
      const enabled = typeof body.enabled === "boolean" ? body.enabled ? 1 : 0 : target.enabled;
      await env.DB.prepare(
        `UPDATE email_addresses SET note = ?, display_name = ?, owner_user_id = ?,
         forward_to = ?, enabled = ?, updated_at = ? WHERE id = ?`
      ).bind(
        body.note !== void 0 ? body.note.slice(0, 200) || null : target.note,
        body.displayName !== void 0 ? (body.displayName || "").slice(0, 100) || null : target.display_name,
        ownerUserId,
        forwardTo,
        enabled,
        (/* @__PURE__ */ new Date()).toISOString(),
        target.id
      ).run();
      await writeLog(env.DB, "address.update", target.id, target.address);
      const updated = await getAddress(env, target.id);
      const synced = updated ? await applyRoutingSync(env, updated) : null;
      return json({ ok: true, address: synced });
    }
    if (addressMatch && request.method === "DELETE") {
      const denied = requireAdmin();
      if (denied) return denied;
      const target = addressId ? await getAddress(env, addressId) : null;
      if (!target) return json({ error: "\u90AE\u7BB1\u5730\u5740\u4E0D\u5B58\u5728" }, 404);
      const result = await deleteRoutingRule(env, target.address, target.routing_rule_id);
      if (result.status === "error") {
        return json({
          error: `Cloudflare \u8DEF\u7531\u89C4\u5219\u5220\u9664\u5931\u8D25\uFF0C\u672A\u5220\u9664\u672C\u5730\u5730\u5740\uFF1A${result.error}`
        }, 502);
      }
      await env.DB.prepare("DELETE FROM email_addresses WHERE id = ?").bind(target.id).run();
      if (url.searchParams.get("reject") === "1") {
        await env.DB.prepare(
          `INSERT INTO rejected_addresses (id, address, reason, created_at) VALUES (?, ?, ?, ?)
           ON CONFLICT(address) DO NOTHING`
        ).bind(
          getId(),
          target.address.toLowerCase(),
          "\u5220\u9664\u5730\u5740\u65F6\u52A0\u5165\u62D2\u6536\u540D\u5355",
          (/* @__PURE__ */ new Date()).toISOString()
        ).run().catch(() => {
        });
      }
      await writeLog(env.DB, "address.delete", target.id, target.address);
      return json({
        ok: true,
        routingStatus: result.status,
        warning: result.status === "manual" ? "\u672C\u5730\u5730\u5740\u5DF2\u5220\u9664\uFF1B\u5982\u66FE\u624B\u52A8\u521B\u5EFA Email Routing \u89C4\u5219\uFF0C\u8BF7\u5728 Cloudflare \u4E2D\u4E00\u5E76\u5220\u9664\u3002" : null
      });
    }
    if (path === "/api/stats" && request.method === "GET") {
      const scope = mailScope(principal);
      const mailbox = normalizeEmail(url.searchParams.get("mailbox") || "");
      const clauses = [scope.clause];
      const values = [...scope.values];
      if (mailbox) {
        clauses.push("lower(envelope_to) = ?");
        values.push(mailbox);
      }
      const where = clauses.join(" AND ");
      const [total, unread, today] = await Promise.all([
        env.DB.prepare(`SELECT COUNT(*) AS count FROM emails WHERE ${where} AND status != 'trashed'`).bind(...values).first(),
        env.DB.prepare(`SELECT COUNT(*) AS count FROM emails WHERE ${where} AND status = 'unread'`).bind(...values).first(),
        env.DB.prepare(`SELECT COUNT(*) AS count FROM emails WHERE ${where} AND status != 'trashed' AND received_at >= ?`).bind(...values, startOfTodayShanghai()).first()
      ]);
      return json({ total: total?.count || 0, unread: unread?.count || 0, today: today?.count || 0 });
    }
    if (path === "/api/emails" && request.method === "GET") {
      if (ctx) ctx.waitUntil(purgeExpiredTrash(env).catch(() => {
      }));
      const q = (url.searchParams.get("q") || "").trim().slice(0, 200);
      const status = url.searchParams.get("status");
      const mailbox = normalizeEmail(url.searchParams.get("mailbox") || "");
      const limit = parseLimit(url.searchParams.get("limit"));
      const cursor = url.searchParams.get("before");
      const scope = mailScope(principal);
      const clauses = [scope.clause];
      const values = [...scope.values];
      if (mailbox) {
        clauses.push("lower(envelope_to) = ?");
        values.push(mailbox);
      }
      if (q) {
        clauses.push(
          "(subject LIKE ? ESCAPE '\\' OR envelope_from LIKE ? ESCAPE '\\' OR envelope_to LIKE ? ESCAPE '\\' OR text_body LIKE ? ESCAPE '\\')"
        );
        const term = `%${q.replace(/[%_\\]/g, "\\$&")}%`;
        values.push(term, term, term, term);
      }
      if (status && ["unread", "read", "archived", "spam", "trashed"].includes(status)) {
        clauses.push("status = ?");
        values.push(status);
      } else {
        clauses.push("status NOT IN ('trashed', 'spam')");
      }
      if (cursor) {
        const sep = cursor.indexOf("|");
        if (sep > 0) {
          const cursorTime = cursor.slice(0, sep);
          const cursorId = cursor.slice(sep + 1);
          clauses.push("(received_at < ? OR (received_at = ? AND id < ?))");
          values.push(cursorTime, cursorTime, cursorId);
        } else {
          clauses.push("received_at < ?");
          values.push(cursor);
        }
      }
      const result = await env.DB.prepare(
        `SELECT id, message_id, envelope_from, envelope_to, header_from, subject,
          received_at, message_date, status, processing_status, size_bytes
         FROM emails WHERE ${clauses.join(" AND ")}
         ORDER BY received_at DESC, id DESC LIMIT ?`
      ).bind(...values, limit).all();
      const emails = result.results || [];
      const last = emails[emails.length - 1];
      return json({
        emails,
        nextCursor: emails.length === limit && last ? `${last.received_at}|${last.id}` : null
      });
    }
    if (path === "/api/emails/batch" && request.method === "POST") {
      const body = await request.json().catch(() => null);
      const actions = ["read", "unread", "archived", "spam", "delete", "move", "restore", "purge"];
      if (!body || !Array.isArray(body.ids) || typeof body.action !== "string" || !actions.includes(body.action)) {
        return json({ error: "Invalid batch request" }, 400);
      }
      const ids = [...new Set(body.ids.filter(
        (id) => typeof id === "string" && id.length > 0
      ))];
      if (!ids.length || ids.length > 200) {
        return json({ error: "ids must contain 1-200 emails" }, 400);
      }
      const action = body.action;
      let target = "";
      if (action === "move") {
        target = normalizeEmail(body.target);
        const row = target ? await env.DB.prepare(
          "SELECT owner_user_id FROM email_addresses WHERE lower(address) = ?"
        ).bind(target).first() : null;
        if (!row || principal.role !== "admin" && row.owner_user_id !== principal.userId) {
          return json({ error: "\u76EE\u6807\u5730\u5740\u4E0D\u5B58\u5728\u6216\u65E0\u6743\u8F6C\u79FB\u5230\u8BE5\u5730\u5740" }, 400);
        }
      }
      let done = 0, skipped = 0;
      for (const id of ids) {
        const email = await env.DB.prepare(
          "SELECT id, envelope_to, subject, raw_key, status FROM emails WHERE id = ?"
        ).bind(id).first();
        if (!email || !await canAccessEmail(env, principal, email.envelope_to)) {
          skipped++;
          continue;
        }
        if (action === "purge" || action === "delete" && email.status === "trashed") {
          if (email.status !== "trashed") {
            skipped++;
            continue;
          }
          await purgeEmail(env, id, email.raw_key);
        } else if (action === "delete") {
          await env.DB.prepare(
            "UPDATE emails SET status = 'trashed', deleted_at = ? WHERE id = ?"
          ).bind((/* @__PURE__ */ new Date()).toISOString(), id).run();
        } else if (action === "restore") {
          if (email.status !== "trashed") {
            skipped++;
            continue;
          }
          await env.DB.prepare(
            "UPDATE emails SET status = 'read', deleted_at = NULL WHERE id = ?"
          ).bind(id).run();
        } else if (action === "move") {
          await env.DB.prepare("UPDATE emails SET envelope_to = ? WHERE id = ?").bind(target, id).run();
        } else {
          await env.DB.prepare("UPDATE emails SET status = ? WHERE id = ?").bind(action, id).run();
        }
        done++;
      }
      await writeLog(
        env.DB,
        `email.batch.${action}`,
        null,
        `done=${done} skipped=${skipped}${action === "move" ? ` target=${target}` : ""}`
      );
      return json({ ok: true, done, skipped });
    }
    const detailMatch = path.match(/^\/api\/emails\/([0-9a-f-]+)$/i);
    if (detailMatch && request.method === "GET") {
      const email = await env.DB.prepare("SELECT * FROM emails WHERE id = ?").bind(detailMatch[1]).first();
      if (!email || !await canAccessEmail(env, principal, email.envelope_to)) {
        return json({ error: "Not found" }, 404);
      }
      const attachments = await env.DB.prepare(
        "SELECT id, filename, content_type, size_bytes, inline_content_id FROM attachments WHERE email_id = ?"
      ).bind(email.id).all();
      return json({ email, attachments: attachments.results || [] });
    }
    const restoreMatch = path.match(/^\/api\/emails\/([0-9a-f-]+)\/restore$/i);
    if (restoreMatch && request.method === "POST") {
      const email = await env.DB.prepare("SELECT envelope_to, status FROM emails WHERE id = ?").bind(restoreMatch[1]).first();
      if (!email || !await canAccessEmail(env, principal, email.envelope_to)) {
        return json({ error: "Not found" }, 404);
      }
      if (email.status !== "trashed") return json({ error: "\u90AE\u4EF6\u4E0D\u5728\u56DE\u6536\u7AD9" }, 400);
      await env.DB.prepare(
        "UPDATE emails SET status = 'read', deleted_at = NULL WHERE id = ?"
      ).bind(restoreMatch[1]).run();
      await writeLog(env.DB, "email.restore", restoreMatch[1], null);
      return json({ ok: true });
    }
    if (detailMatch && request.method === "DELETE") {
      const email = await env.DB.prepare("SELECT * FROM emails WHERE id = ?").bind(detailMatch[1]).first();
      if (!email || !await canAccessEmail(env, principal, email.envelope_to)) {
        return json({ error: "Not found" }, 404);
      }
      if (email.status === "trashed") {
        await purgeEmail(env, email.id, email.raw_key);
        await writeLog(env.DB, "email.purge", email.id, email.subject);
        return json({ ok: true, purged: true });
      }
      await env.DB.prepare(
        "UPDATE emails SET status = 'trashed', deleted_at = ? WHERE id = ?"
      ).bind((/* @__PURE__ */ new Date()).toISOString(), email.id).run();
      await writeLog(env.DB, "email.delete", email.id, email.subject);
      return json({ ok: true, trashed: true });
    }
    const statusMatch = path.match(/^\/api\/emails\/([0-9a-f-]+)\/status$/i);
    if (statusMatch && request.method === "PATCH") {
      const email = await env.DB.prepare("SELECT envelope_to FROM emails WHERE id = ?").bind(statusMatch[1]).first();
      if (!email || !await canAccessEmail(env, principal, email.envelope_to)) {
        return json({ error: "Not found" }, 404);
      }
      const body = await request.json();
      if (!body.status || !["unread", "read", "archived", "spam"].includes(body.status)) {
        return json({ error: "Invalid status" }, 400);
      }
      await env.DB.prepare("UPDATE emails SET status = ?, deleted_at = NULL WHERE id = ?").bind(body.status, statusMatch[1]).run();
      await writeLog(env.DB, "email.status", statusMatch[1], body.status);
      return json({ ok: true });
    }
    const attachmentMatch = path.match(/^\/api\/attachments\/([0-9a-f-]+)$/i);
    if (attachmentMatch && request.method === "GET") {
      const row = await env.DB.prepare(
        `SELECT a.filename, a.content_type, a.r2_key, e.envelope_to
         FROM attachments a JOIN emails e ON e.id = a.email_id WHERE a.id = ?`
      ).bind(attachmentMatch[1]).first();
      if (!row || !await canAccessEmail(env, principal, row.envelope_to)) {
        return json({ error: "Not found" }, 404);
      }
      const object = await env.MAIL_BUCKET.get(row.r2_key);
      if (!object) return json({ error: "Attachment missing from storage" }, 404);
      return new Response(object.body, {
        headers: {
          "content-type": row.content_type || "application/octet-stream",
          "content-disposition": `attachment; filename*=UTF-8''${encodeURIComponent(row.filename)}`,
          "cache-control": "private, no-store",
          "x-content-type-options": "nosniff"
        }
      });
    }
    const rawMatch = path.match(/^\/api\/emails\/([0-9a-f-]+)\/raw$/i);
    if (rawMatch && request.method === "GET") {
      const row = await env.DB.prepare(
        "SELECT raw_key, envelope_to FROM emails WHERE id = ?"
      ).bind(rawMatch[1]).first();
      if (!row || !await canAccessEmail(env, principal, row.envelope_to)) {
        return json({ error: "Not found" }, 404);
      }
      const object = await env.MAIL_BUCKET.get(row.raw_key);
      if (!object) return json({ error: "Raw message missing" }, 404);
      return new Response(object.body, {
        headers: {
          "content-type": "message/rfc822",
          "content-disposition": `attachment; filename="${rawMatch[1]}.eml"`,
          "cache-control": "private, no-store",
          "x-content-type-options": "nosniff"
        }
      });
    }
    if (path === "/api/send" && request.method === "POST") {
      const body = await request.json();
      const fromAddress = normalizeEmail(body.fromAddress);
      const to = parseRecipients(body.to);
      const cc = parseRecipients(body.cc);
      const subject = (body.subject || "").trim().slice(0, 500);
      const text = (body.text || "").slice(0, 2e5);
      const html = (body.html || "").slice(0, 2e5);
      if (!EMAIL_RE2.test(fromAddress)) return json({ error: "\u53D1\u4EF6\u5730\u5740\u4E0D\u6B63\u786E" }, 400);
      if (!to.length || to.some((addr) => !EMAIL_RE2.test(addr))) {
        return json({ error: "\u6536\u4EF6\u4EBA\u5730\u5740\u4E0D\u6B63\u786E" }, 400);
      }
      if (cc.some((addr) => !EMAIL_RE2.test(addr))) return json({ error: "\u6284\u9001\u5730\u5740\u4E0D\u6B63\u786E" }, 400);
      const settings = await getSettings(env);
      if (to.length + cc.length > settings.send_max_recipients) {
        return json({ error: `\u6536\u4EF6\u4EBA\u8FC7\u591A\uFF1A\u6BCF\u5C01\u90AE\u4EF6\u6700\u591A ${settings.send_max_recipients} \u4E2A\u6536\u4EF6\u4EBA\uFF08To+Cc\uFF09` }, 429);
      }
      if (!subject) return json({ error: "\u4E3B\u9898\u4E0D\u80FD\u4E3A\u7A7A" }, 400);
      if (!text && !html) return json({ error: "\u6B63\u6587\u4E0D\u80FD\u4E3A\u7A7A" }, 400);
      const fromRow = await env.DB.prepare(
        `${ADDRESS_SELECT} WHERE lower(a.address) = ?`
      ).bind(fromAddress).first();
      if (!fromRow) return json({ error: "\u53D1\u4EF6\u5730\u5740\u672A\u767B\u8BB0\uFF0C\u8BF7\u5148\u5728\u90AE\u7BB1\u5730\u5740\u4E2D\u521B\u5EFA" }, 400);
      if (!fromRow.enabled) return json({ error: "\u53D1\u4EF6\u5730\u5740\u5DF2\u505C\u7528" }, 400);
      if (!isAdmin && fromRow.owner_user_id !== principal.userId) {
        return json({ error: "\u53EA\u80FD\u4F7F\u7528\u5206\u914D\u7ED9\u81EA\u5DF1\u7684\u90AE\u7BB1\u5730\u5740\u53D1\u4FE1" }, 403);
      }
      let inReplyTo = null;
      if (body.replyToEmailId) {
        const original = await env.DB.prepare(
          "SELECT message_id, envelope_to FROM emails WHERE id = ?"
        ).bind(body.replyToEmailId).first();
        if (!original || !await canAccessEmail(env, principal, original.envelope_to)) {
          return json({ error: "\u539F\u90AE\u4EF6\u4E0D\u5B58\u5728" }, 404);
        }
        inReplyTo = original.message_id;
      }
      const rateLimited = await checkSendRateLimit(env, principal, fromRow.address, settings);
      if (rateLimited) return json({ error: rateLimited }, 429);
      if (!env.RESEND_API_KEY) {
        return json({
          error: "\u53D1\u4FE1\u672A\u914D\u7F6E\uFF1A\u8BF7\u5148\u5728 Resend \u9A8C\u8BC1\u57DF\u540D\uFF0C\u5E76\u8FD0\u884C npx wrangler secret put RESEND_API_KEY \u8BBE\u7F6E\u5BC6\u94A5\u3002"
        }, 503);
      }
      const from = fromRow.display_name ? `${fromRow.display_name} <${fromRow.address}>` : fromRow.address;
      const sentId = getId();
      const now = (/* @__PURE__ */ new Date()).toISOString();
      let providerId = null;
      let errorMessage = null;
      try {
        const response = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            "authorization": `Bearer ${env.RESEND_API_KEY}`,
            "content-type": "application/json",
            "idempotency-key": sentId
          },
          body: JSON.stringify({
            from,
            to,
            ...cc.length ? { cc } : {},
            subject,
            ...text ? { text } : {},
            ...html ? { html } : {},
            reply_to: fromRow.address,
            ...inReplyTo ? { headers: { "In-Reply-To": inReplyTo, "References": inReplyTo } } : {}
          })
        });
        const data = await response.json().catch(() => null);
        if (!response.ok) {
          errorMessage = data?.message || `Resend HTTP ${response.status}`;
        } else {
          providerId = data?.id || null;
        }
      } catch (error) {
        errorMessage = error instanceof Error ? error.message : "Resend request failed";
      }
      await env.DB.prepare(
        `INSERT INTO sent_emails
         (id, user_id, from_address, to_addresses, cc_addresses, subject, text_body,
          html_body, provider, provider_id, status, error_message,
          in_reply_to_email_id, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'resend', ?, ?, ?, ?, ?)`
      ).bind(
        sentId,
        principal.userId,
        fromRow.address,
        JSON.stringify(to),
        cc.length ? JSON.stringify(cc) : null,
        subject,
        text || null,
        html || null,
        providerId,
        errorMessage ? "failed" : "sent",
        errorMessage,
        body.replyToEmailId || null,
        now
      ).run();
      await writeLog(env.DB, errorMessage ? "email.send_failed" : "email.send", sentId, subject);
      if (errorMessage) return json({ error: `\u53D1\u9001\u5931\u8D25\uFF1A${errorMessage}`, id: sentId }, 502);
      return json({ ok: true, id: sentId, providerId }, 201);
    }
    if (path === "/api/sent" && request.method === "GET") {
      const limit = parseLimit(url.searchParams.get("limit"));
      const mailbox = normalizeEmail(url.searchParams.get("mailbox") || "");
      const clauses = [];
      const values = [];
      if (!isAdmin) {
        clauses.push("user_id = ?");
        values.push(principal.userId);
      }
      if (mailbox) {
        clauses.push("lower(from_address) = ?");
        values.push(mailbox);
      }
      const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
      const rows = await env.DB.prepare(
        `SELECT id, user_id, from_address, to_addresses, cc_addresses, subject,
          text_body, provider, provider_id, status, error_message, created_at
         FROM sent_emails ${where} ORDER BY created_at DESC LIMIT ?`
      ).bind(...values, limit).all();
      return json({ sent: rows.results || [] });
    }
    if (path === "/api/rules" && request.method === "GET") {
      const denied = requireAdmin();
      if (denied) return denied;
      const rows = await env.DB.prepare("SELECT * FROM email_rules ORDER BY created_at DESC").all();
      return json({ rules: rows.results || [] });
    }
    if (path === "/api/rules" && request.method === "POST") {
      const denied = requireAdmin();
      if (denied) return denied;
      const body = await request.json();
      const allowed = {
        field: ["from", "to", "subject", "text"],
        operator: ["contains", "equals", "starts_with"],
        action: ["archive", "mark_read", "block"]
      };
      if (!body.name?.trim() || !allowed.field.includes(body.field) || !allowed.operator.includes(body.operator) || !allowed.action.includes(body.action) || !body.value?.trim()) return json({ error: "Invalid rule" }, 400);
      const id = getId();
      await env.DB.prepare(
        `INSERT INTO email_rules (id, name, field, operator, value, action, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      ).bind(
        id,
        body.name.slice(0, 100),
        body.field,
        body.operator,
        body.value.slice(0, 300),
        body.action,
        (/* @__PURE__ */ new Date()).toISOString()
      ).run();
      return json({ ok: true, id }, 201);
    }
    const ruleMatch = path.match(/^\/api\/rules\/([0-9a-f-]+)$/i);
    if (ruleMatch && request.method === "DELETE") {
      const denied = requireAdmin();
      if (denied) return denied;
      const result = await env.DB.prepare("DELETE FROM email_rules WHERE id = ?").bind(ruleMatch[1]).run();
      if (!result.meta.changes) return json({ error: "Not found" }, 404);
      return json({ ok: true });
    }
    return json({ error: "Not found" }, 404);
  } catch (error) {
    console.error("API error", error);
    return json({ error: "Internal error" }, 500);
  }
}

// src/fetch.ts
function withSecurityHeaders(response) {
  const headers = new Headers(response.headers);
  headers.set("x-content-type-options", "nosniff");
  headers.set("referrer-policy", "no-referrer");
  headers.set("x-frame-options", "DENY");
  headers.set(
    "content-security-policy",
    "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https: http:; connect-src 'self'; frame-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'"
  );
  return new Response(response.body, { status: response.status, headers });
}
async function fetchHandler(request, env, ctx) {
  const url = new URL(request.url);
  if (url.pathname.startsWith("/api/")) return withSecurityHeaders(await handleApi(request, env, ctx));
  return withSecurityHeaders(await env.ASSETS.fetch(request));
}

// node_modules/postal-mime/src/postal-mime.js
var postal_mime_default = "import MimeNode from './mime-node.js';\nimport { textToHtml, htmlToText, formatTextHeader, formatHtmlHeader } from './text-format.js';\nimport addressParser from './address-parser.js';\nimport { decodeWords, textEncoder, blobToArrayBuffer } from './decode-strings.js';\nimport { base64ArrayBuffer } from './base64-encoder.js';\n\nexport { addressParser, decodeWords };\n\nconst MAX_NESTING_DEPTH = 256;\nconst MAX_HEADERS_SIZE = 2 * 1024 * 1024;\n// Inline message/rfc822 parts are parsed recursively. Without a dedicated limit\n// each nesting level spawns a new parser that retains the full nested message,\n// so a small crafted email can exhaust memory (OOM crash). Cap the recursion and\n// treat deeper nested messages as regular attachments instead.\nconst MAX_RFC822_NESTING_DEPTH = 10;\n\nfunction toCamelCase(key) {\n    return key.replace(/-(.)/g, (o, c) => c.toUpperCase());\n}\n\n// Limit options must be validated rather than falsy-coalesced. `0` would silently\n// restore the default, and a string or NaN disables the limit altogether, because\n// every `size > limit` comparison against such a value is false. Callers that\n// forward a request supplied options object would otherwise hand an attacker a way\n// to turn the limits off.\nfunction parseLimitOption(value, defaultValue, name) {\n    if (value === undefined || value === null) {\n        return defaultValue;\n    }\n\n    if (typeof value !== 'number' || !Number.isInteger(value) || value < 0) {\n        throw new TypeError(`${name} must be a non-negative integer`);\n    }\n\n    return value;\n}\n\nexport default class PostalMime {\n    // async so that an invalid option rejects the returned promise instead of throwing\n    // synchronously, which would escape a `.catch()` chain\n    static async parse(buf, options) {\n        const parser = new PostalMime(options);\n        return parser.parse(buf);\n    }\n\n    // rfc822NestingDepth is internal state that nested parsers receive from their parent.\n    // It is deliberately a separate argument rather than an option, so that forwarding a\n    // caller supplied options object can not seed it and switch the recursion limit off.\n    constructor(options, rfc822NestingDepth = 0) {\n        this.options = options || {};\n        this.mimeOptions = {\n            maxNestingDepth: parseLimitOption(this.options.maxNestingDepth, MAX_NESTING_DEPTH, 'maxNestingDepth'),\n            maxHeadersSize: parseLimitOption(this.options.maxHeadersSize, MAX_HEADERS_SIZE, 'maxHeadersSize')\n        };\n\n        // A limit of 0 disables inline parsing entirely, so every message/rfc822 part\n        // becomes an attachment.\n        this.maxRfc822NestingDepth = parseLimitOption(\n            this.options.maxRfc822NestingDepth,\n            MAX_RFC822_NESTING_DEPTH,\n            'maxRfc822NestingDepth'\n        );\n        this.rfc822NestingDepth = rfc822NestingDepth;\n\n        this.root = this.currentNode = new MimeNode({\n            postalMime: this,\n            ...this.mimeOptions\n        });\n        this.boundaries = [];\n\n        this.textContent = {};\n        this.attachments = [];\n\n        this.attachmentEncoding =\n            (this.options.attachmentEncoding || '')\n                .toString()\n                .replace(/[-_\\s]/g, '')\n                .trim()\n                .toLowerCase() || 'arraybuffer';\n\n        this.started = false;\n    }\n\n    async finalize() {\n        // close all pending nodes\n        await this.root.finalize();\n    }\n\n    async processLine(line, isFinal) {\n        let boundaries = this.boundaries;\n\n        // check if this is a mime boundary\n        if (boundaries.length && line.length > 2 && line[0] === 0x2d && line[1] === 0x2d) {\n            // could be a boundary marker\n            for (let i = boundaries.length - 1; i >= 0; i--) {\n                let boundary = boundaries[i];\n\n                // Line must be at least long enough for \"--\" + boundary\n                if (line.length < boundary.value.length + 2) {\n                    continue;\n                }\n\n                // Check if boundary value matches\n                let boundaryMatches = true;\n                for (let j = 0; j < boundary.value.length; j++) {\n                    if (line[j + 2] !== boundary.value[j]) {\n                        boundaryMatches = false;\n                        break;\n                    }\n                }\n                if (!boundaryMatches) {\n                    continue;\n                }\n\n                // Check for terminator (-- after boundary) and determine where boundary ends\n                let boundaryEnd = boundary.value.length + 2;\n                let isTerminator = false;\n\n                if (\n                    line.length >= boundary.value.length + 4 &&\n                    line[boundary.value.length + 2] === 0x2d &&\n                    line[boundary.value.length + 3] === 0x2d\n                ) {\n                    isTerminator = true;\n                    boundaryEnd = boundary.value.length + 4;\n                }\n\n                // RFC 2046: boundary line may have trailing whitespace (space/tab) before CRLF\n                let hasValidTrailing = true;\n                for (let j = boundaryEnd; j < line.length; j++) {\n                    if (line[j] !== 0x20 && line[j] !== 0x09) {\n                        hasValidTrailing = false;\n                        break;\n                    }\n                }\n                if (!hasValidTrailing) {\n                    continue;\n                }\n\n                if (isTerminator) {\n                    await boundary.node.finalize();\n\n                    this.currentNode = boundary.node.parentNode || this.root;\n                } else {\n                    // finalize any open child nodes (should be just one though)\n                    await boundary.node.finalizeChildNodes();\n\n                    this.currentNode = new MimeNode({\n                        postalMime: this,\n                        parentNode: boundary.node,\n                        parentMultipartType: boundary.node.contentType.multipart,\n                        ...this.mimeOptions\n                    });\n                }\n\n                if (isFinal) {\n                    return this.finalize();\n                }\n\n                return;\n            }\n        }\n\n        this.currentNode.feed(line);\n\n        if (isFinal) {\n            return this.finalize();\n        }\n    }\n\n    readLine() {\n        let startPos = this.readPos;\n        let endPos = this.readPos;\n\n        while (this.readPos < this.av.length) {\n            const c = this.av[this.readPos++];\n\n            if (c !== 0x0d && c !== 0x0a) {\n                endPos = this.readPos;\n            }\n\n            if (c === 0x0a) {\n                return {\n                    bytes: new Uint8Array(this.buf, startPos, endPos - startPos),\n                    done: this.readPos >= this.av.length\n                };\n            }\n        }\n\n        return {\n            bytes: new Uint8Array(this.buf, startPos, endPos - startPos),\n            done: this.readPos >= this.av.length\n        };\n    }\n\n    async processNodeTree() {\n        // get text nodes\n\n        let textContent = {};\n\n        let textTypes = new Set();\n        let textMap = (this.textMap = new Map());\n\n        let forceRfc822Attachments = this.forceRfc822Attachments();\n\n        let walk = async (node, alternative, related) => {\n            alternative = alternative || false;\n            related = related || false;\n\n            if (!node.contentType.multipart) {\n                const inlineRfc822 = this.isInlineMessageRfc822(node) && !forceRfc822Attachments;\n                const rfc822DepthExceeded = inlineRfc822 && this.rfc822NestingDepth >= this.maxRfc822NestingDepth;\n\n                // is it inline message/rfc822\n                if (inlineRfc822 && !rfc822DepthExceeded) {\n                    const subParser = new PostalMime(\n                        {\n                            // Only the limits are inherited. Options that decide how a part\n                            // is classified stay with the parser that was configured.\n                            ...this.mimeOptions,\n                            maxRfc822NestingDepth: this.maxRfc822NestingDepth,\n                            // attachments are encoded by the parent parser, keep raw buffers here\n                            attachmentEncoding: 'arraybuffer'\n                        },\n                        this.rfc822NestingDepth + 1\n                    );\n                    node.subMessage = await subParser.parse(node.content);\n\n                    if (!textMap.has(node)) {\n                        textMap.set(node, {});\n                    }\n\n                    let textEntry = textMap.get(node);\n\n                    // default to text if there is no content\n                    if (node.subMessage.text || !node.subMessage.html) {\n                        textEntry.plain = textEntry.plain || [];\n                        textEntry.plain.push({ type: 'subMessage', value: node.subMessage });\n                        textTypes.add('plain');\n                    }\n\n                    if (node.subMessage.html) {\n                        textEntry.html = textEntry.html || [];\n                        textEntry.html.push({ type: 'subMessage', value: node.subMessage });\n                        textTypes.add('html');\n                    }\n\n                    if (subParser.textMap) {\n                        subParser.textMap.forEach((subTextEntry, subTextNode) => {\n                            textMap.set(subTextNode, subTextEntry);\n                        });\n                    }\n\n                    for (let attachment of node.subMessage.attachments || []) {\n                        this.attachments.push(attachment);\n                    }\n                }\n\n                // is it text?\n                else if (this.isInlineTextNode(node)) {\n                    let textType = node.contentType.parsed.value.substr(node.contentType.parsed.value.indexOf('/') + 1);\n\n                    let selectorNode = alternative || node;\n                    if (!textMap.has(selectorNode)) {\n                        textMap.set(selectorNode, {});\n                    }\n\n                    let textEntry = textMap.get(selectorNode);\n                    textEntry[textType] = textEntry[textType] || [];\n                    textEntry[textType].push({ type: 'text', value: node.getTextContent() });\n                    textTypes.add(textType);\n                }\n\n                // is it an attachment\n                else if (node.content) {\n                    const filename =\n                        node.contentDisposition?.parsed?.params?.filename ||\n                        node.contentType.parsed.params.name ||\n                        null;\n                    const attachment = {\n                        filename: filename ? decodeWords(filename) : null,\n                        mimeType: node.contentType.parsed.value,\n                        disposition: node.contentDisposition?.parsed?.value || null\n                    };\n\n                    // A nested message that was not parsed is not a renderable inline\n                    // resource, so it must not join the cid map behind an <img src>.\n                    if (related && node.contentId && !rfc822DepthExceeded) {\n                        attachment.related = true;\n                    }\n\n                    if (rfc822DepthExceeded) {\n                        // Tell the caller this part would have been parsed inline but hit\n                        // maxRfc822NestingDepth, so anything inside it is not reflected in\n                        // email.text, email.html or email.attachments.\n                        attachment.rfc822DepthExceeded = true;\n                    }\n\n                    if (node.contentDescription) {\n                        attachment.description = node.contentDescription;\n                    }\n\n                    if (node.contentId) {\n                        attachment.contentId = node.contentId;\n                    }\n\n                    switch (node.contentType.parsed.value) {\n                        // Special handling for calendar events\n                        case 'text/calendar':\n                        case 'application/ics': {\n                            if (node.contentType.parsed.params.method) {\n                                attachment.method = node.contentType.parsed.params.method\n                                    .toString()\n                                    .toUpperCase()\n                                    .trim();\n                            }\n\n                            // Enforce into unicode\n                            const decodedText = node.getTextContent().replace(/\\r?\\n/g, '\\n').replace(/\\n*$/, '\\n');\n                            attachment.content = textEncoder.encode(decodedText);\n                            break;\n                        }\n\n                        // Regular attachments\n                        default:\n                            attachment.content = node.content;\n                    }\n\n                    this.attachments.push(attachment);\n                }\n            } else if (node.contentType.multipart === 'alternative') {\n                alternative = node;\n            } else if (node.contentType.multipart === 'related') {\n                related = node;\n            }\n\n            for (let childNode of node.childNodes) {\n                await walk(childNode, alternative, related);\n            }\n        };\n\n        await walk(this.root, false, false);\n\n        textMap.forEach(mapEntry => {\n            textTypes.forEach(textType => {\n                if (!textContent[textType]) {\n                    textContent[textType] = [];\n                }\n\n                if (mapEntry[textType]) {\n                    mapEntry[textType].forEach(textEntry => {\n                        switch (textEntry.type) {\n                            case 'text':\n                                textContent[textType].push(textEntry.value);\n                                break;\n\n                            case 'subMessage':\n                                {\n                                    switch (textType) {\n                                        case 'html':\n                                            textContent[textType].push(formatHtmlHeader(textEntry.value));\n                                            break;\n                                        case 'plain':\n                                            textContent[textType].push(formatTextHeader(textEntry.value));\n                                            break;\n                                    }\n                                }\n                                break;\n                        }\n                    });\n                } else {\n                    let alternativeType;\n                    switch (textType) {\n                        case 'html':\n                            alternativeType = 'plain';\n                            break;\n                        case 'plain':\n                            alternativeType = 'html';\n                            break;\n                    }\n\n                    (mapEntry[alternativeType] || []).forEach(textEntry => {\n                        switch (textEntry.type) {\n                            case 'text':\n                                switch (textType) {\n                                    case 'html':\n                                        textContent[textType].push(textToHtml(textEntry.value));\n                                        break;\n                                    case 'plain':\n                                        textContent[textType].push(htmlToText(textEntry.value));\n                                        break;\n                                }\n                                break;\n\n                            case 'subMessage':\n                                {\n                                    switch (textType) {\n                                        case 'html':\n                                            textContent[textType].push(formatHtmlHeader(textEntry.value));\n                                            break;\n                                        case 'plain':\n                                            textContent[textType].push(formatTextHeader(textEntry.value));\n                                            break;\n                                    }\n                                }\n                                break;\n                        }\n                    });\n                }\n            });\n        });\n\n        Object.keys(textContent).forEach(textType => {\n            textContent[textType] = textContent[textType].join('\\n');\n        });\n\n        this.textContent = textContent;\n    }\n\n    isInlineTextNode(node) {\n        if (node.contentDisposition?.parsed?.value === 'attachment') {\n            // no matter the type, this is an attachment\n            return false;\n        }\n\n        switch (node.contentType.parsed?.value) {\n            case 'text/html':\n            case 'text/plain':\n                return true;\n\n            case 'text/calendar':\n            case 'text/csv':\n            default:\n                return false;\n        }\n    }\n\n    isInlineMessageRfc822(node) {\n        if (node.contentType.parsed?.value !== 'message/rfc822') {\n            return false;\n        }\n        let disposition =\n            node.contentDisposition?.parsed?.value || (this.options.rfc822Attachments ? 'attachment' : 'inline');\n        return disposition === 'inline';\n    }\n\n    // Check if this is a specially crafted report email where message/rfc822 content should not be inlined\n    forceRfc822Attachments() {\n        if (this.options.forceRfc822Attachments) {\n            return true;\n        }\n\n        let forceRfc822Attachments = false;\n        let walk = node => {\n            if (!node.contentType.multipart) {\n                if (\n                    node.contentType.parsed &&\n                    ['message/delivery-status', 'message/feedback-report'].includes(node.contentType.parsed.value)\n                ) {\n                    forceRfc822Attachments = true;\n                }\n            }\n\n            for (let childNode of node.childNodes) {\n                walk(childNode);\n            }\n        };\n        walk(this.root);\n        return forceRfc822Attachments;\n    }\n\n    async resolveStream(stream) {\n        let chunkLen = 0;\n        let chunks = [];\n        const reader = stream.getReader();\n\n        while (true) {\n            const { done, value } = await reader.read();\n            if (done) {\n                break;\n            }\n            chunks.push(value);\n            chunkLen += value.length;\n        }\n\n        const result = new Uint8Array(chunkLen);\n        let chunkPointer = 0;\n        for (let chunk of chunks) {\n            result.set(chunk, chunkPointer);\n            chunkPointer += chunk.length;\n        }\n\n        return result;\n    }\n\n    async parse(buf) {\n        if (this.started) {\n            throw new Error('Can not reuse parser, create a new PostalMime object');\n        }\n        this.started = true;\n\n        // Check if the input is a readable stream and resolve it into an ArrayBuffer\n        if (buf && typeof buf.getReader === 'function') {\n            buf = await this.resolveStream(buf);\n        }\n\n        // Should it throw for an empty value instead of defaulting to an empty ArrayBuffer?\n        buf = buf || new ArrayBuffer(0);\n\n        // Cast string input to Uint8Array\n        if (typeof buf === 'string') {\n            buf = textEncoder.encode(buf);\n        }\n\n        // Cast Blob to ArrayBuffer\n        if (buf instanceof Blob || Object.prototype.toString.call(buf) === '[object Blob]') {\n            buf = await blobToArrayBuffer(buf);\n        }\n\n        // Cast Node.js Buffer object or Uint8Array into ArrayBuffer\n        if (buf.buffer instanceof ArrayBuffer) {\n            buf = new Uint8Array(buf).buffer;\n        }\n\n        this.buf = buf;\n\n        this.av = new Uint8Array(buf);\n        this.readPos = 0;\n\n        while (this.readPos < this.av.length) {\n            const line = this.readLine();\n\n            await this.processLine(line.bytes, line.done);\n        }\n\n        await this.processNodeTree();\n\n        const message = {\n            headers: this.root.headers\n                .map(entry => ({ key: entry.key, originalKey: entry.originalKey, value: entry.value }))\n                .reverse()\n        };\n\n        for (const key of ['from', 'sender']) {\n            const addressHeader = this.root.headers.find(line => line.key === key);\n            if (addressHeader && addressHeader.value) {\n                const addresses = addressParser(addressHeader.value);\n                if (addresses && addresses.length) {\n                    message[key] = addresses[0];\n                }\n            }\n        }\n\n        for (const key of ['delivered-to', 'return-path']) {\n            const addressHeader = this.root.headers.find(line => line.key === key);\n            if (addressHeader && addressHeader.value) {\n                const addresses = addressParser(addressHeader.value);\n                if (addresses && addresses.length && addresses[0].address) {\n                    const camelKey = toCamelCase(key);\n                    message[camelKey] = addresses[0].address;\n                }\n            }\n        }\n\n        for (const key of ['to', 'cc', 'bcc', 'reply-to']) {\n            const addressHeaders = this.root.headers.filter(line => line.key === key);\n            let addresses = [];\n\n            addressHeaders\n                .filter(entry => entry && entry.value)\n                .map(entry => addressParser(entry.value))\n                .forEach(parsed => (addresses = addresses.concat(parsed || [])));\n\n            if (addresses && addresses.length) {\n                const camelKey = toCamelCase(key);\n                message[camelKey] = addresses;\n            }\n        }\n\n        for (const key of ['subject', 'message-id', 'in-reply-to', 'references']) {\n            const header = this.root.headers.find(line => line.key === key);\n            if (header && header.value) {\n                const camelKey = toCamelCase(key);\n                message[camelKey] = decodeWords(header.value);\n            }\n        }\n\n        let dateHeader = this.root.headers.find(line => line.key === 'date');\n        if (dateHeader) {\n            let date = new Date(dateHeader.value);\n            if (date.toString() === 'Invalid Date') {\n                date = dateHeader.value;\n            } else {\n                // enforce ISO format if seems to be a valid date\n                date = date.toISOString();\n            }\n            message.date = date;\n        }\n\n        if (this.textContent?.html) {\n            message.html = this.textContent.html;\n        }\n\n        if (this.textContent?.plain) {\n            message.text = this.textContent.plain;\n        }\n\n        message.attachments = this.attachments;\n\n        // Expose raw header lines (reversed to match headers array order)\n        message.headerLines = (this.root.rawHeaderLines || []).slice().reverse();\n\n        switch (this.attachmentEncoding) {\n            case 'arraybuffer':\n                break;\n\n            case 'base64':\n                for (let attachment of message.attachments || []) {\n                    if (attachment?.content) {\n                        attachment.content = base64ArrayBuffer(attachment.content);\n                        attachment.encoding = 'base64';\n                    }\n                }\n                break;\n\n            case 'utf8':\n                let attachmentDecoder = new TextDecoder('utf8');\n                for (let attachment of message.attachments || []) {\n                    if (attachment?.content) {\n                        attachment.content = attachmentDecoder.decode(attachment.content);\n                        attachment.encoding = 'utf8';\n                    }\n                }\n                break;\n\n            default:\n                throw new Error('Unknown attachment encoding');\n        }\n\n        return message;\n    }\n}\n";

// src/email/handler.ts
async function maybeForward(message, env, config) {
  const target = config?.forward_to?.trim().toLowerCase();
  if (!target || target === message.to.trim().toLowerCase() || !message.forward) return;
  try {
    await message.forward(target);
  } catch (error) {
    console.error("Forward failed", message.to, "->", target, error);
  }
}
function addressList(value) {
  if (!value) return null;
  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
}
async function handleIncomingEmail(message, env) {
  const recipient = message.to.trim().toLowerCase();
  const sender = message.from.trim().toLowerCase();
  const rejected = await env.DB.prepare(
    "SELECT id FROM rejected_addresses WHERE lower(address) = ?"
  ).bind(recipient).first().catch(() => null);
  const blockedSender = await env.DB.prepare(
    "SELECT id FROM blocked_senders WHERE lower(sender) IN (?, ?)"
  ).bind(sender, sender.includes("@") ? `@${sender.split("@").pop()}` : sender).first().catch(() => null);
  if (rejected || blockedSender) {
    message.setReject?.("Recipient rejected");
    return;
  }
  const addressConfig = await env.DB.prepare(
    "SELECT enabled, forward_to FROM email_addresses WHERE lower(address) = lower(?)"
  ).bind(message.to).first();
  if (addressConfig && !addressConfig.enabled) {
    message.setReject?.("Mailbox disabled");
    return;
  }
  const id = getId();
  const receivedAt = (/* @__PURE__ */ new Date()).toISOString();
  let effectiveConfig = addressConfig;
  if (!addressConfig) {
    const settings = await getSettings(env);
    let registered = false;
    if (settings.auto_register_enabled) {
      let allowed = true;
      if (settings.auto_register_daily_cap > 0) {
        const row = await env.DB.prepare(
          `SELECT COUNT(*) AS count FROM email_addresses
           WHERE note = ? AND substr(created_at, 1, 10) = ?`
        ).bind("\u81EA\u52A8\u53D1\u73B0\uFF08\u6536\u5230\u90AE\u4EF6\u65F6\u6DFB\u52A0\uFF09", receivedAt.slice(0, 10)).first();
        allowed = (row?.count || 0) < settings.auto_register_daily_cap;
      }
      if (allowed) {
        const forward = settings.default_forward_address && settings.default_forward_address !== recipient ? settings.default_forward_address : null;
        const result = await env.DB.prepare(
          `INSERT INTO email_addresses
             (id, address, enabled, note, created_at, routing_status, updated_at, forward_to)
           SELECT ?, ?, 1, ?, ?, 'manual', ?, ?
           WHERE NOT EXISTS (
             SELECT 1 FROM email_addresses WHERE lower(address) = lower(?)
           )`
        ).bind(
          getId(),
          recipient,
          "\u81EA\u52A8\u53D1\u73B0\uFF08\u6536\u5230\u90AE\u4EF6\u65F6\u6DFB\u52A0\uFF09",
          receivedAt,
          receivedAt,
          forward,
          recipient
        ).run();
        registered = (result.meta?.changes || 0) > 0;
        if (forward) effectiveConfig = { enabled: 1, forward_to: forward };
      }
    }
    if (!registered) {
      const cap = settings.unknown_recipient_daily_cap;
      if (cap > 0) {
        const row = await env.DB.prepare(
          `SELECT COUNT(*) AS count FROM emails
           WHERE substr(received_at, 1, 10) = ?
             AND lower(envelope_to) NOT IN (SELECT lower(address) FROM email_addresses)`
        ).bind(receivedAt.slice(0, 10)).first();
        if ((row?.count || 0) >= cap) {
          message.setReject?.("Too many messages to unknown recipients today");
          return;
        }
      }
    }
  }
  const rawKey = `raw/${receivedAt.slice(0, 10)}/${id}.eml`;
  const rawBuffer = await new Response(message.raw).arrayBuffer();
  const maxAttachmentBytes = Number(env.MAX_ATTACHMENT_BYTES || 15 * 1024 * 1024);
  const rawPut = env.MAIL_BUCKET.put(rawKey, rawBuffer, {
    httpMetadata: { contentType: "message/rfc822" },
    customMetadata: {
      envelopeFrom: message.from.slice(0, 250),
      envelopeTo: message.to.slice(0, 250)
    }
  });
  let parsed;
  try {
    parsed = await postal_mime_default.parse(rawBuffer);
  } catch (error) {
    await rawPut;
    await env.DB.prepare(
      `INSERT INTO emails
       (id, envelope_from, envelope_to, received_at, raw_key, processing_status, error_message)
       VALUES (?, ?, ?, ?, ?, 'failed', ?)`
    ).bind(
      id,
      message.from,
      message.to,
      receivedAt,
      rawKey,
      error instanceof Error ? error.message.slice(0, 1e3) : "MIME parse failed"
    ).run();
    await maybeForward(message, env, effectiveConfig);
    return;
  }
  const rawStored = await rawPut;
  const messageId = parsed.messageId?.trim() || null;
  if (messageId) {
    const existing = await env.DB.prepare(
      `SELECT id FROM emails
       WHERE message_id = ? AND lower(envelope_to) = lower(?) LIMIT 1`
    ).bind(messageId, message.to).first();
    if (existing) {
      await env.MAIL_BUCKET.delete(rawKey).catch(() => {
      });
      return;
    }
  }
  const headerFrom = parsed.from?.address || parsed.from?.name || null;
  const headerTo = addressList(parsed.to);
  const cc = addressList(parsed.cc);
  const replyTo = addressList(parsed.replyTo);
  const textBody = parsed.text || null;
  const htmlBody = typeof parsed.html === "string" ? parsed.html : null;
  let processingStatus = "stored";
  const attachmentRows = [];
  for (const attachment of parsed.attachments || []) {
    const content = attachment.content;
    const bytes = content instanceof Uint8Array ? content : new Uint8Array(content);
    const filename = safeFilename(attachment.filename || "attachment.bin");
    if (bytes.byteLength > maxAttachmentBytes) {
      processingStatus = "partial";
      continue;
    }
    const attachmentId = getId();
    const key = `attachments/${receivedAt.slice(0, 10)}/${id}/${attachmentId}-${filename}`;
    await env.MAIL_BUCKET.put(key, bytes, {
      httpMetadata: { contentType: attachment.mimeType || "application/octet-stream" }
    });
    attachmentRows.push({
      id: attachmentId,
      filename,
      contentType: attachment.mimeType || "application/octet-stream",
      size: bytes.byteLength,
      contentId: attachment.contentId || null,
      key
    });
  }
  const statements = [
    env.DB.prepare(
      `INSERT INTO emails
       (id, message_id, envelope_from, envelope_to, header_from, header_to, cc, reply_to,
        subject, text_body, html_body, received_at, message_date, raw_key, status,
        processing_status, size_bytes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'unread', ?, ?)`
    ).bind(
      id,
      messageId,
      message.from,
      message.to,
      headerFrom,
      headerTo,
      cc,
      replyTo,
      parsed.subject || "(\u65E0\u4E3B\u9898)",
      textBody,
      htmlBody,
      receivedAt,
      asIso(parsed.date),
      rawKey,
      processingStatus,
      rawStored?.size || 0
    )
  ];
  for (const attachment of attachmentRows) {
    statements.push(env.DB.prepare(
      `INSERT INTO attachments
       (id, email_id, filename, content_type, size_bytes, inline_content_id, r2_key, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    ).bind(
      attachment.id,
      id,
      attachment.filename,
      attachment.contentType,
      attachment.size,
      attachment.contentId,
      attachment.key,
      receivedAt
    ));
  }
  try {
    await env.DB.batch(statements);
  } catch (error) {
    const text = error instanceof Error ? error.message : String(error);
    if (/unique|constraint/i.test(text)) {
      await env.MAIL_BUCKET.delete(rawKey).catch(() => {
      });
      await Promise.all(
        attachmentRows.map((a) => env.MAIL_BUCKET.delete(a.key).catch(() => {
        }))
      );
      return;
    }
    throw error;
  }
  const rules = await env.DB.prepare(
    "SELECT field, operator, value, action FROM email_rules WHERE enabled = 1"
  ).all();
  let status = "unread";
  const haystacks = {
    from: message.from.toLowerCase(),
    to: message.to.toLowerCase(),
    subject: (parsed.subject || "").toLowerCase(),
    text: (parsed.text || "").toLowerCase()
  };
  for (const rule of rules.results || []) {
    const haystack = haystacks[rule.field] || "";
    const needle = rule.value.toLowerCase();
    const matched = rule.operator === "equals" ? haystack === needle : rule.operator === "starts_with" ? haystack.startsWith(needle) : haystack.includes(needle);
    if (matched && rule.action === "archive") status = "archived";
    if (matched && rule.action === "mark_read" && status === "unread") status = "read";
  }
  if (status !== "unread") {
    await env.DB.prepare("UPDATE emails SET status = ? WHERE id = ?").bind(status, id).run();
  }
  await maybeForward(message, env, effectiveConfig);
}

// ../../../../../tmp/worker-entry.ts
var ASSETS = {
  "/": [public_default, "text/html; charset=utf-8"],
  "/index.html": [public_default, "text/html; charset=utf-8"],
  "/app.js": [app_default, "text/javascript; charset=utf-8"],
  "/styles.css": [styles_default, "text/css; charset=utf-8"],
  "/appearance-init.js": [appearance_init_default, "text/javascript; charset=utf-8"]
};
var worker_entry_default = {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith("/api/") && !env.ASSETS) {
      const hit = ASSETS[url.pathname];
      if (!hit) return new Response("Not found", { status: 404 });
      return new Response(hit[0], { headers: { "content-type": hit[1] } });
    }
    return fetchHandler(request, env, ctx);
  },
  async email(message, env, ctx) {
    await handleIncomingEmail(message, env);
    ctx.waitUntil(purgeExpiredTrash(env).catch(() => {
    }));
  }
};
export {
  worker_entry_default as default
};
