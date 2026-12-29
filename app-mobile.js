/* =========================================================
   MekongFlow v29 – Giao diện app trên điện thoại
   Dùng lại sổ, đồng bộ cloud và các tính năng có sẵn trong index.html:
   danhSach, save(), renderAll(), goToPage(), formatVND(), esc(), today()
   ========================================================= */
(() => {
  "use strict";
  const root = document.documentElement;
  const mq = window.matchMedia("(max-width: 820px)");
  const isM = () => mq.matches;
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const staff = () => root.classList.contains("mf-staff-mode");
  const el = (id) => document.getElementById(id);
  const get = (k, fb) => { try { return JSON.parse(localStorage.getItem(k)) ?? fb; } catch { return fb; } };
  const set = (k, v) => localStorage.setItem(k, JSON.stringify(v));
  const buzz = (n = 8) => { try { navigator.vibrate?.(n); } catch {} };
  const K = { hide: "mf_hide_bal_v29", fav: "mf_fav_v29", skin: "mf_skin_v29", goals: "mf_goals_v29", seen: "mf_seen_v29", lock: "mf_lock_v29", hi: "mf_welcome_v29", wallets: "mf_wallet_map_v20", debts: "mf_debts_v28", bank: "mf_debt_bank_v28", budget: "mf_budgets_v26", rec: "mf_recurring_v26" };

  // ===== Biểu tượng nét =====
  const P = {
    home: '<path d="M4 10.5 12 4l8 6.5V19a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19z"/><path d="M9.5 20.5v-6h5v6"/>',
    book: '<path d="M6 3.5h11.5A1.5 1.5 0 0 1 19 5v15.5H7A2 2 0 0 1 5 18.5V4.5a1 1 0 0 1 1-1z"/><path d="M9 8.5h6M9 12.5h4"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    chart: '<path d="M4 20.5h16"/><rect x="5.5" y="11" width="3" height="6.5" rx="1"/><rect x="10.5" y="5" width="3" height="12.5" rx="1"/><rect x="15.5" y="8.5" width="3" height="9" rx="1"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c.8-4 3.8-6 7.5-6s6.7 2 7.5 6"/>',
    bell: '<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.5h-15z"/><path d="M10 20.5h4"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
    eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
    eyeoff: '<path d="M4 4l16 16M9.5 6c.8-.3 1.6-.5 2.5-.5 6 0 9.5 6.5 9.5 6.5a17 17 0 0 1-2.8 3.5M6 7.8A16 16 0 0 0 2.5 12S6 18.5 12 18.5c1.5 0 2.8-.4 4-1"/>',
    back: '<path d="M15 5l-7 7 7 7"/>', chev: '<path d="M9 5l7 7-7 7"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>',
    in: '<path d="M12 4v12M6.5 11 12 16.5 17.5 11M5 20.5h14"/>', out: '<path d="M12 16.5V4M6.5 9.5 12 4l5.5 5.5M5 20.5h14"/>',
    qr: '<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><path d="M14 14h2.5v2.5M20 14v6h-3.5M14 20h.01"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/>',
    shop: '<path d="M4.5 9.5V20h15V9.5M3 9l2-5h14l2 5a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0zM10 20v-5h4v5"/>',
    box: '<path d="M12 3 4 7v10l8 4 8-4V7zM4 7l8 4 8-4M12 11v10"/>', key: '<path d="M4 10.5 12 4l8 6.5V20H4z"/><path d="M12 12v4"/>',
    bolt: '<path d="M13 3 5 13.5h6L10 21l8-10.5h-6z"/>', dots: '<circle cx="6" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="18" cy="12" r="1.3"/>',
    del: '<path d="M8.5 5.5H20v13H8.5L3 12zM12 9.5l5 5M17 9.5l-5 5"/>', check: '<path d="M5 12.5 10 17.5 19.5 7"/>',
    lock: '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>', finger: '<path d="M6 17c1-2 1-3.5 1-5a5 5 0 0 1 10 0c0 3-.3 5.5-1.5 8M12 12c0 3.5-.6 6-2 8.5M4 13.5V12a8 8 0 0 1 13-6.2M20 10c.2 2.5 0 5-.6 7"/>',
    moon: '<path d="M20 14A8.5 8.5 0 1 1 10 4a7 7 0 0 0 10 10z"/>', text: '<path d="M4 19 9 6l5 13M5.7 15h6.6M15 19l3-8 3 8M16 16.5h4"/>', paint: '<path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.5 0 2-1 1.5-2-.7-1.5.3-2.5 1.7-2.5H18a2.5 2.5 0 0 0 2.5-2.7C20.2 7.8 16.5 3.5 12 3.5z"/><path d="M8 11h.01M12 8h.01M16 11h.01"/>',
    down: '<path d="M12 4v11M7.5 11 12 15.5 16.5 11M5 20h14"/>', up: '<path d="M12 15.5V4.5M7.5 9 12 4.5 16.5 9M5 20h14"/>', trash: '<path d="M5 7h14M10 7V4.5h4V7M7 7l1 13h8l1-13"/>', chat: '<path d="M4 5h16v11.5H10L5.5 20v-3.5H4z"/>', phone: '<path d="M6 3.5h3l1.5 4.5-2 1.5a11 11 0 0 0 6 6l1.5-2 4.5 1.5v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4 5.7 2 2 0 0 1 6 3.5z"/>',
    info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8h.01"/>', star: '<path d="m12 4 2.5 5.2 5.7.8-4.1 4 1 5.7-5.1-2.7-5.1 2.7 1-5.7-4.1-4 5.7-.8z"/>', cal: '<rect x="4" y="5.5" width="16" height="15" rx="2"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>', team: '<circle cx="9" cy="8.5" r="3.5"/><path d="M3 20c.5-3.5 2.8-5.5 6-5.5s5.5 2 6 5.5M16 5.5a3.5 3.5 0 0 1 0 6.5M17.5 15c2 .6 3.2 2.3 3.5 5"/>',
    warn: '<path d="M12 4 2.5 20h19zM12 10v4.5M12 17.3h.01"/>', cloud: '<path d="M7 18.5a4.5 4.5 0 0 1-.4-9A6 6 0 0 1 18 11a3.8 3.8 0 0 1-.5 7.5z"/>', share: '<path d="M12 15V4M8 7.5 12 3.5l4 4M6 11H4.5v9.5h15V11H18"/>', edit: '<path d="M4 20l1-4.5L16.5 4l3.5 3.5L8.5 19z"/>', redo: '<path d="M19 12a7 7 0 1 1-2.5-5.4M19 3.5v4h-4"/>'
  };
  const I = (n) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n] || P.dots}</svg>`;
  const CATS = { "Bán hàng": "shop", "Nhập hàng": "box", "Tiền nhà": "key", "Điện nước": "bolt", "Khác": "dots" };

  // ===== Số liệu =====
  const wmap = () => get(K.wallets, {});
  const walletOf = (t, m = wmap()) => {
    if (m[t.id]) return m[t.id];
    const s = (t.desc + " " + t.cat).toLowerCase();
    if (/nhập hàng|bán hàng|tạp hóa|doanh thu|khách|cửa hàng|sỉ|lẻ|mặt bằng/.test(s)) return "business";
    return /cafe|cà phê|ăn|grab|be|xăng|lương|học phí|netflix|mua sắm|gia đình|cá nhân/.test(s) ? "personal" : "business";
  };
  const sum = (list, type) => list.reduce((a, t) => a + (t.type === type ? Number(t.amount) : 0), 0);
  const net = (list) => sum(list, "thu") - sum(list, "chi");
  const signed = (n) => (n < 0 ? "-" : "") + formatVND(Math.abs(n));
  const dayStr = (d) => d.toLocaleDateString("en-CA");
  const addDays = (s, n) => { const d = new Date(s + "T12:00:00"); d.setDate(d.getDate() + n); return dayStr(d); };
  const diffDays = (a, b) => Math.round((new Date(a + "T12:00:00") - new Date(b + "T12:00:00")) / 864e5);
  const dm = (s) => { const [y, m, d] = String(s).split("-"); return y === today().slice(0, 4) ? `${d}/${m}` : `${d}/${m}/${y}`; };
  const dayName = (s) => s === today() ? "Hôm nay" : s === addDays(today(), -1) ? "Hôm qua" : ["CN", "T2", "T3", "T4", "T5", "T6", "T7"][new Date(s + "T12:00:00").getDay()] + ", " + dm(s);
  const plain = (s) => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D");
  const newest = (list) => list.slice().sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);
  const samples = new Set(defaultData.map((i) => JSON.stringify(i)));
  const isSample = (i) => samples.has(JSON.stringify(i));
  const logged = () => !el("authHeaderBadge")?.classList.contains("hidden");
  const userName = () => logged() ? (el("profileNameText")?.textContent || el("authHeaderLabel")?.textContent || "") : "";
  const press = (id) => el(id)?.click();

  // ===== Khung: thanh trên, thanh dưới =====
  const mainEl = document.querySelector("main");
  document.body.insertAdjacentHTML("beforeend", `
    <div class="m-topbar"><button type="button" class="m-ib" data-m="back" aria-label="Quay lại">${I("back")}</button><h1 id="mTitle"></h1>
      <button type="button" class="m-ib" data-m="search" aria-label="Tìm kiếm">${I("search")}</button>
      <button type="button" class="m-ib" data-m="bell" aria-label="Thông báo">${I("bell")}<span class="m-dot" hidden></span></button></div>
    <nav class="m-tabbar" aria-label="Điều hướng app">
      <button type="button" class="m-tab" data-tab="app">${I("home")}Trang chủ</button>
      <button type="button" class="m-tab" data-tab="ledger">${I("book")}Sổ</button>
      <button type="button" class="m-tab m-tab-add" data-m="add" aria-label="Ghi thu chi"><i>${I("plus")}</i>Ghi</button>
      <button type="button" class="m-tab" data-tab="stats">${I("chart")}Báo cáo</button>
      <button type="button" class="m-tab" data-tab="me">${I("user")}Tôi</button>
    </nav>
    <div class="m-sheet-wrap" hidden><div class="m-sheet" role="dialog" aria-modal="true" aria-labelledby="mSheetT" tabindex="-1">
      <header><h2 id="mSheetT"></h2><button type="button" class="m-ib" data-m="close" aria-label="Đóng">${I("x")}</button></header><div class="m-body"></div></div></div>
    <div class="m-snack" role="status" hidden><span></span><button type="button"></button></div>`);

  // Sổ: danh sách dạng thẻ nằm ngay sau bảng cũ, dùng lại bộ lọc cũ
  const table = document.querySelector("#page-ledger .tx-table");
  table.insertAdjacentHTML("afterend", '<div id="mTxList"></div>');
  table.closest(".clean-card").classList.add("m-ledger-card");
  el("form-chi-tieu").closest(".clean-card").classList.add("m-only-desktop");
  const fbar = document.querySelector("#page-ledger .filter-bar");
  el("searchInput").insertAdjacentHTML("afterend", `<button type="button" class="m-btn m-fbtn" aria-expanded="false">Lọc</button>`);
  fbar.querySelector(".m-fbtn").onclick = (e) => e.currentTarget.setAttribute("aria-expanded", fbar.classList.toggle("m-open"));
  document.querySelector("#page-stats .container").insertAdjacentHTML("afterbegin", '<div id="mReport"></div>');

  // ===== Điều hướng =====
  const TITLES = { home: "Giới thiệu", overview: "Sức khỏe tài chính", ledger: "Sổ thu chi", stats: "Báo cáo", forecast: "Dự báo", pricing: "Gói dịch vụ", me: "Tôi" };
  const TABS = ["app", "ledger", "stats", "me"];
  let page = "home", hubTitle = "";
  const chrome = () => {
    root.classList.toggle("m-on", isM());
    root.dataset.mpage = page;
    const hub = root.classList.contains("m-hub") && page === "ledger";
    el("mTitle").textContent = hub ? hubTitle : TITLES[page] || "MekongFlow";
    document.querySelector('.m-topbar [data-m="back"]').hidden = TABS.includes(page) && !hub;
    document.querySelectorAll(".m-tab[data-tab]").forEach((b) => {
      const on = b.dataset.tab === page && !hub;
      on ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current");
    });
  };
  const baseGo = window.goToPage;
  window.goToPage = (name) => {
    if (isM() && staff()) name = "ledger";
    if (!isM() && (name === "app" || name === "me")) name = "home";
    if (!el("page-" + name)) name = isM() ? "app" : "home";
    root.classList.remove("m-hub");
    page = name;
    baseGo(name);
    chrome();
    if (isM()) window.scrollTo({ top: 0, behavior: "instant" });
  };
  const go = (n) => window.goToPage(n);

  const HUB = { multibank: "Nhập sao kê", rules: "Quy tắc tự học", recurring: "Khoản định kỳ", budget: "Ngân sách tháng", debts: "Sổ công nợ", tax: "Tính thuế" };
  const showHub = (tab) => {
    if (!isM()) return;
    hubTitle = HUB[tab] || "Tự động hóa";
    const tb = document.querySelector(`.v26-tab-btn[data-v26tab="${tab}"]`);
    setTimeout(() => tb && (tb.parentElement.scrollLeft = tb.offsetLeft - tb.parentElement.offsetLeft - 60), 60);
    root.classList.add("m-hub");
    chrome();
    window.scrollTo({ top: 0, behavior: "instant" });
  };
  // Trên điện thoại tiện ích là màn hình riêng nên luôn mở từ đầu trang
  const hubEl = el("v26AutomationHub");
  hubEl.scrollIntoView = (o) => (isM() ? window.scrollTo({ top: 0, behavior: "instant" }) : Element.prototype.scrollIntoView.call(hubEl, o));
  const openHub = (tab) => { go("ledger"); document.querySelector(`.v26-tab-btn[data-v26tab="${tab}"]`)?.click(); };
  document.querySelectorAll(".v26-tab-btn").forEach((b) => b.addEventListener("click", () => showHub(b.dataset.v26tab)));
  el("megaAutomationBtn")?.addEventListener("click", () => showHub("multibank"));
  el("v26OvAlertBtn")?.addEventListener("click", () => showHub("budget"));

  // ===== Tấm trượt + nút Back của điện thoại =====
  const wrap = document.querySelector(".m-sheet-wrap"), sheet = wrap.firstElementChild, body = sheet.querySelector(".m-body");
  let sheetOn = false, popping = null, lastFocus = null, onClose = null;
  const freeze = (on) => {
    [mainEl, document.querySelector(".m-tabbar"), document.querySelector(".m-topbar")].forEach((n) => { n.inert = on; });
    document.body.style.overflow = on ? "hidden" : "";
  };
  const hideSheet = () => {
    sheetOn = false; wrap.hidden = true; sheet.style.transform = ""; body.innerHTML = "";
    root.classList.remove("m-kb"); freeze(false);
    const f = onClose; onClose = null; f?.();
    lastFocus?.focus?.({ preventScroll: true });
  };
  const openSheet = (title, html, close) => {
    const f = onClose; onClose = null; f?.();
    onClose = close || null;
    el("mSheetT").textContent = title;
    body.innerHTML = html;
    body.scrollTop = 0;
    if (!sheetOn) {
      lastFocus = document.activeElement;
      sheetOn = true; wrap.hidden = false; freeze(true);
      history.pushState({ mSheet: 1 }, "", location.href);
      sheet.focus({ preventScroll: true });
    }
    return body;
  };
  const closeSheet = () => new Promise((ok) => {
    if (!sheetOn) return ok();
    hideSheet();
    popping = () => { popping = null; ok(); };
    history.back();
    setTimeout(() => popping?.(), 400);
  });
  window.addEventListener("popstate", (e) => {
    if (popping) { e.stopImmediatePropagation(); popping(); }
    else if (sheetOn) { e.stopImmediatePropagation(); hideSheet(); }
  }, true);
  wrap.addEventListener("click", (e) => { if (e.target === wrap) closeSheet(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && sheetOn) closeSheet(); });
  let dragY = null;
  const head = sheet.querySelector("header");
  head.addEventListener("pointerdown", (e) => { if (!e.target.closest("button")) { dragY = e.clientY; head.setPointerCapture(e.pointerId); } });
  head.addEventListener("pointermove", (e) => { if (dragY !== null) sheet.style.transform = `translateY(${Math.max(0, e.clientY - dragY)}px)`; });
  const dragEnd = (e) => { if (dragY === null) return; const d = e.clientY - dragY; dragY = null; d > 90 ? closeSheet() : (sheet.style.transform = ""); };
  head.addEventListener("pointerup", dragEnd); head.addEventListener("pointercancel", dragEnd);
  const typing = (t) => t.matches?.("input:not([type=checkbox]):not([type=date]):not([type=file]):not([type=radio]), textarea");
  document.addEventListener("focusin", (e) => { if (isM() && typing(e.target)) root.classList.add("m-kb"); });
  document.addEventListener("focusout", () => setTimeout(() => { if (!typing(document.activeElement)) root.classList.remove("m-kb"); }, 60));

  let snackT;
  const snack = (msg, label, fn) => {
    const s = document.querySelector(".m-snack");
    s.firstElementChild.textContent = msg; s.lastElementChild.textContent = label;
    s.lastElementChild.onclick = () => { s.hidden = true; fn(); };
    s.hidden = false; clearTimeout(snackT); snackT = setTimeout(() => { s.hidden = true; }, 6000);
  };

  // ===== Bàn phím số có + − × =====
  const calc = (x) => {
    const tk = x.match(/\d+|[+\-×]/g) || [];
    if (/[+\-×]/.test(tk[tk.length - 1] || "")) tk.pop();
    const out = [], ops = [];
    tk.forEach((t) => {
      if (/\d/.test(t)) ops[ops.length - 1] === "×" ? (ops.pop(), out.push(out.pop() * Number(t))) : out.push(Number(t));
      else ops.push(t);
    });
    return ops.reduce((a, o, i) => (o === "+" ? a + out[i + 1] : a - out[i + 1]), out[0] || 0);
  };
  const key = (x, k) => {
    if (k === "del") return x.slice(0, -1);
    if (/[+\-×]/.test(k)) return !x ? x : /[+\-×]$/.test(x) ? x.slice(0, -1) + k : x + k;
    const last = x.split(/[+\-×]/).pop();
    if ((!last || last === "0") && /^0+$/.test(k)) return x;
    if ((last + k).length > 11) return x;
    return (last === "0" ? x.slice(0, -1) : x) + k;
  };
  const exprText = (x) => x.replace(/\d+/g, (n) => Number(n).toLocaleString("vi-VN")).replace(/[+\-×]/g, (o) => ` ${o === "-" ? "−" : o} `);
  const PAD = `<div class="m-pad">${["7", "8", "9", "del", "4", "5", "6", "×", "1", "2", "3", "+", "000", "0", "00", "-"].map((k) =>
    `<button type="button" data-k="${k}" class="${/\d/.test(k) ? "" : "op"}" ${k === "del" ? 'aria-label="Xóa một số"' : k === "×" ? 'aria-label="Nhân"' : k === "-" ? 'aria-label="Trừ"' : k === "+" ? 'aria-label="Cộng"' : ""}>${k === "del" ? I("del") : k === "-" ? "−" : k}</button>`).join("")}</div>`;
  const bindPad = (box, fn) => {
    let hold;
    box.querySelector(".m-pad").addEventListener("click", (e) => { const b = e.target.closest("[data-k]"); if (b) { buzz(); fn(b.dataset.k); } });
    const d = box.querySelector('[data-k="del"]');
    d.addEventListener("pointerdown", () => { hold = setTimeout(() => { buzz(20); fn("clear"); }, 550); });
    ["pointerup", "pointerleave", "pointercancel"].forEach((n) => d.addEventListener(n, () => clearTimeout(hold)));
    d.addEventListener("contextmenu", (e) => e.preventDefault());
  };
  const press2 = (x, k) => (k === "clear" ? "" : key(x, k));

  // ===== Ghi thu chi =====
  const store = (tx, wallet) => {
    const m = wmap(); m[tx.id] = wallet; set(K.wallets, m);
    const i = danhSach.findIndex((t) => t.id === tx.id);
    i >= 0 ? (danhSach[i] = tx) : danhSach.push(tx);
    save(); window.renderAll();
  };
  const entry = (init = {}) => {
    const s = Object.assign({ type: "chi", x: "", cat: "", wallet: "business", date: today(), desc: "", id: 0 }, init);
    const cat0 = () => (s.type === "thu" ? "Bán hàng" : "Nhập hàng");
    if (!s.cat) s.cat = cat0();
    let catTouched = !!init.cat;
    const b = openSheet(s.id ? "Sửa khoản" : "Ghi thu chi", `
      <div class="m-seg"><button type="button" class="is-out" data-type="chi">Tiền ra</button><button type="button" class="is-in" data-type="thu">Tiền vào</button></div>
      <div class="m-amt" aria-live="polite"><b></b><small></small></div>
      <div class="m-chips" data-r="sug"></div>
      <div class="m-cats">${Object.keys(CATS).map((c) => `<button type="button" data-cat="${c}">${I(CATS[c])}${c}</button>`).join("")}</div>
      <input class="m-desc" type="text" maxlength="120" enterkeyhint="done" placeholder="Nội dung, ví dụ: nhập 5 thùng nước ngọt" aria-label="Nội dung" autocomplete="off">
      <div class="m-chips" data-r="desc"></div>
      <div class="m-chips" data-r="meta" style="padding-top:0"></div>
      ${PAD}<button type="button" class="m-btn pri big" data-save></button>`);
    const q = (x) => b.querySelector(x), inp = q(".m-desc");
    inp.value = s.desc;
    const freq = () => {
      const c = {};
      danhSach.filter((t) => t.type === s.type).forEach((t) => { const k = t.desc; c[k] = c[k] || { n: 0, t }; c[k].n++; c[k].t = t; });
      return Object.values(c).sort((a, z) => z.n - a.n || z.t.id - a.t.id).slice(0, 6);
    };
    const draw = () => {
      const v = calc(s.x), op = /[+\-×]/.test(s.x);
      q(".m-amt").classList.toggle("zero", !v);
      q(".m-amt b").textContent = formatVND(Math.max(0, v));
      q(".m-amt small").textContent = op ? exprText(s.x) : "";
      b.querySelectorAll("[data-type]").forEach((n) => n.setAttribute("aria-pressed", n.dataset.type === s.type));
      b.querySelectorAll("[data-cat]").forEach((n) => n.setAttribute("aria-pressed", n.dataset.cat === s.cat));
      const n = !op && v > 0 && v < 1000 ? [1e3, 1e4, 1e5, 1e6].map((k) => v * k).filter((k) => k <= 1e9).slice(0, 4) : [];
      q('[data-r="sug"]').innerHTML = (n.length ? n : v ? [] : [20000, 50000, 100000, 200000, 500000]).map((k) => `<button type="button" data-amt="${k}">${formatVND(k)}</button>`).join("");
      const y = addDays(today(), -1);
      q('[data-r="meta"]').innerHTML = `
        <button type="button" data-date="${today()}" aria-pressed="${s.date === today()}">Hôm nay</button>
        <button type="button" data-date="${y}" aria-pressed="${s.date === y}">Hôm qua</button>
        <button type="button" data-pick aria-pressed="${s.date !== today() && s.date !== y}">${s.date !== today() && s.date !== y ? dm(s.date) : "Ngày khác"}</button>
        <button type="button" data-w="business" aria-pressed="${s.wallet === "business"}">Ví kinh doanh</button>
        <button type="button" data-w="personal" aria-pressed="${s.wallet === "personal"}">Ví cá nhân</button>`;
      const sv = q("[data-save]");
      sv.disabled = v < 1000;
      sv.textContent = s.id ? "Lưu thay đổi" : v >= 1000 ? `Ghi ${s.type === "thu" ? "thu" : "chi"} ${formatVND(v)}` : "Nhập từ 1.000đ";
    };
    const sugg = () => { q('[data-r="desc"]').innerHTML = s.id || staff() ? "" : freq().map((f, i) => `<button type="button" data-f="${i}">${esc(f.t.desc)}</button>`).join(""); q('[data-r="desc"]').hidden = !q('[data-r="desc"]').innerHTML; };
    bindPad(b, (k) => { s.x = press2(s.x, k); draw(); });
    b.onclick = (e) => {
      const t = e.target.closest("button"); if (!t) return;
      const d = t.dataset;
      if (d.type) { s.type = d.type; if (!catTouched) s.cat = cat0(); sugg(); }
      else if (d.cat) { s.cat = d.cat; catTouched = true; }
      else if (d.amt) s.x = d.amt;
      else if (d.date) s.date = d.date;
      else if (d.w) s.wallet = d.w;
      else if (d.f) { const f = freq()[d.f].t; inp.value = f.desc; s.cat = f.cat; catTouched = true; s.wallet = walletOf(f); if (!s.x) s.x = String(f.amount); }
      else if ("pick" in d) {
        const p = document.createElement("input"); p.type = "date"; p.value = s.date; p.max = today();
        p.style.cssText = "position:fixed;left:50%;bottom:30%;opacity:0;width:1px;height:1px";
        p.onchange = () => { if (p.value) s.date = p.value; p.remove(); draw(); };
        sheet.append(p); p.focus(); try { p.showPicker(); } catch { p.click(); } return;
      }
      else if ("save" in d) {
        const amount = calc(s.x); if (amount < 1000) return;
        const tx = { id: s.id || Date.now(), date: s.date, desc: inp.value.trim() || s.cat, type: s.type, cat: s.cat, amount };
        store(tx, s.wallet); buzz([12, 40, 18]);
        return s.id ? closeSheet().then(() => showToast("✓ Đã lưu thay đổi")) : done(tx, s.wallet);
      } else return;
      draw();
    };
    sugg(); draw();
  };
  const done = (tx, wallet) => {
    const ym = tx.date.slice(0, 7), caps = get(K.budget, null), cap = caps && tx.type === "chi" && Number(caps[tx.cat] || 0);
    const used = cap ? sum(danhSach.filter((t) => t.cat === tx.cat && t.date.startsWith(ym)), "chi") : 0;
    openSheet("", `<div class="m-done"><div class="m-check m-pop">${I("check")}</div>
      <b>${tx.type === "thu" ? "+" : "-"}${formatVND(tx.amount)}</b><p class="m-hint">Đã ghi vào sổ</p></div>
      <dl class="m-dl"><div><dt>Nội dung</dt><dd>${esc(tx.desc)}</dd></div><div><dt>Danh mục</dt><dd>${esc(tx.cat)}</dd></div>
      <div><dt>Ví</dt><dd>${wallet === "business" ? "Kinh doanh" : "Cá nhân"}</dd></div><div><dt>Ngày</dt><dd>${dayName(tx.date)}</dd></div>
      ${staff() ? "" : `<div><dt>Số dư trong sổ</dt><dd>${signed(net(danhSach))}</dd></div>`}</dl>
      ${used >= cap * 0.8 && cap ? `<p class="m-hint" style="margin-bottom:14px">${esc(tx.cat)} tháng này đã chi ${formatVND(used)}, ${used >= cap ? "vượt" : "gần chạm"} hạn mức ${formatVND(cap)}.</p>` : ""}
      <div class="m-two"><button type="button" class="m-btn big" data-again>Ghi khoản nữa</button><button type="button" class="m-btn pri big" data-m="close">Xong</button></div>`)
      .onclick = (e) => { if (e.target.closest("[data-again]")) entry({ type: tx.type, wallet }); };
  };
  const editOf = (t) => entry({ id: t.id, type: t.type, x: String(t.amount), cat: t.cat, date: t.date, desc: t.desc, wallet: walletOf(t) });
  const baseEdit = window.editItem;
  window.editItem = (id) => { const t = danhSach.find((i) => i.id === id); isM() && t ? editOf(t) : baseEdit(id); };
  const remove = async (id) => {
    const t = danhSach.find((i) => i.id === id); if (!t) return;
    await closeSheet();
    danhSach = danhSach.filter((i) => i.id !== id); save(); window.renderAll();
    snack("Đã xóa khoản này", "Hoàn tác", () => { danhSach.push(t); save(); window.renderAll(); });
  };
  const detail = (id) => {
    const t = danhSach.find((i) => i.id === id); if (!t) return;
    const w = walletOf(t) === "business" ? "Kinh doanh" : "Cá nhân", amt = (t.type === "thu" ? "+" : "-") + formatVND(t.amount);
    openSheet("Chi tiết khoản " + t.type, `<div class="m-done"><b class="${t.type === "thu" ? "m-pos" : ""}">${amt}</b></div>
      <dl class="m-dl"><div><dt>Nội dung</dt><dd>${esc(t.desc)}</dd></div><div><dt>Danh mục</dt><dd>${esc(t.cat)}</dd></div><div><dt>Ví</dt><dd>${w}</dd></div><div><dt>Ngày</dt><dd>${dayName(t.date)}</dd></div></dl>
      ${staff() ? "" : `<div class="m-two"><button type="button" class="m-btn big" data-a="redo">${I("redo")}Ghi lại</button><button type="button" class="m-btn big" data-a="share">${I("share")}Chia sẻ</button>
      <button type="button" class="m-btn big" data-a="edit">${I("edit")}Sửa</button><button type="button" class="m-btn big bad" data-a="del">${I("trash")}Xóa</button></div>`}`)
      .onclick = (e) => {
        const a = e.target.closest("[data-a]")?.dataset.a;
        if (a === "redo") entry({ type: t.type, x: String(t.amount), cat: t.cat, desc: t.desc, wallet: walletOf(t) });
        if (a === "edit") editOf(t);
        if (a === "del") remove(id);
        if (a === "share") share(`${t.desc}: ${amt} (${dayName(t.date)})`);
      };
  };
  const share = async (text) => {
    if (navigator.share) { try { await navigator.share({ text }); } catch {} return; }
    try { await navigator.clipboard.writeText(text); showToast("✓ Đã sao chép"); } catch { showToast("Máy này chưa hỗ trợ chia sẻ"); }
  };
  const txRow = (t, swipe) => `<div class="m-row"><button type="button" class="m-tx" data-tx="${Number(t.id)}"><span class="m-cico">${I(CATS[t.cat])}</span>
    <span><strong>${esc(t.desc)}</strong><small>${esc(t.cat)}${swipe ? "" : " · " + dayName(t.date)}</small></span><b class="${t.type === "thu" ? "m-pos" : "m-neg"}">${t.type === "thu" ? "+" : "-"}${formatVND(t.amount)}</b></button>
    ${swipe && !staff() ? `<button type="button" class="m-rowact e" data-edit="${Number(t.id)}" tabindex="-1">Sửa</button><button type="button" class="m-rowact d" data-rm="${Number(t.id)}" tabindex="-1">Xóa</button>` : ""}</div>`;

  // ===== QR nhận tiền: tạo ngay trên máy theo chuẩn VietQR, không gửi số tài khoản đi đâu =====
  const BANKS = { VPB: ["VPBank", "970432"], VCB: ["Vietcombank", "970436"], MB: ["MBBank", "970422"], TCB: ["Techcombank", "970407"], BIDV: ["BIDV", "970418"], ICB: ["VietinBank", "970415"], ACB: ["ACB", "970416"], VBA: ["Agribank", "970405"], STB: ["Sacombank", "970403"], TPB: ["TPBank", "970423"] };
  const tlv = (id, v) => id + String(v.length).padStart(2, "0") + v;
  const crc = (s) => {
    let c = 0xffff;
    for (const ch of s) { c ^= ch.charCodeAt(0) << 8; for (let i = 0; i < 8; i++) c = (c & 0x8000 ? (c << 1) ^ 0x1021 : c << 1) & 0xffff; }
    return c.toString(16).toUpperCase().padStart(4, "0");
  };
  const vietqr = (bin, stk, amount, memo) => {
    const s = tlv("00", "01") + tlv("01", amount ? "12" : "11") +
      tlv("38", tlv("00", "A000000727") + tlv("01", tlv("00", bin) + tlv("01", stk)) + tlv("02", "QRIBFTTA")) +
      tlv("53", "704") + (amount ? tlv("54", String(amount)) : "") + tlv("58", "VN") + (memo ? tlv("62", tlv("08", memo)) : "") + "6304";
    return s + crc(s);
  };
  window.mfVietQR = vietqr;
  const qrOf = (text) => { const q = qrcode(0, "M"); q.addData(text); q.make(); return q; };
  const qrSvg = (text) => {
    const q = qrOf(text), n = q.getModuleCount(); let d = "";
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += `M${c} ${r}h1v1h-1z`;
    return `<svg viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges" role="img" aria-label="Mã VietQR nhận tiền"><path fill="#000" d="${d}"/></svg>`;
  };
  const bankForm = (after) => {
    const k = get(K.bank, {});
    openSheet("Tài khoản nhận tiền", `<p class="m-hint" style="margin-top:0">Nhập một lần để tạo mã QR cho khách quét. Thông tin chỉ lưu trên máy này.</p>
      <label class="m-field">Ngân hàng<select data-b><option value="">Chọn ngân hàng</option>${Object.keys(BANKS).map((c) => `<option value="${c}" ${k.bank === c ? "selected" : ""}>${BANKS[c][0]}</option>`).join("")}</select></label>
      <label class="m-field">Số tài khoản<input data-s autocomplete="off" autocapitalize="characters" maxlength="19" value="${esc(k.stk || "")}"></label>
      <label class="m-field">Tên chủ tài khoản<input data-o autocomplete="off" maxlength="50" value="${esc(k.owner || "")}" placeholder="NGUYEN VAN A"></label>
      <button type="button" class="m-btn pri big" style="margin-top:18px" data-ok>Lưu tài khoản</button>`)
      .onclick = (e) => {
        if (!e.target.closest("[data-ok]")) return;
        const v = (x) => body.querySelector(x).value;
        const stk = v("[data-s]").replace(/[\s.-]/g, "").toUpperCase();
        if (!v("[data-b]")) return showToast("Hãy chọn ngân hàng");
        if (!/^[A-Z0-9]{5,19}$/.test(stk)) return showToast("Số tài khoản chưa đúng, hãy kiểm tra lại");
        el("v28DebtBank").value = v("[data-b]"); el("v28DebtStk").value = stk; el("v28DebtOwner").value = plain(v("[data-o]"));
        press("v28SaveBankBtn");
        after();
      };
  };
  let wake = null;
  const receive = (x = "", memo = "") => {
    const k = get(K.bank, {});
    if (!BANKS[k.bank] || !k.stk) return bankForm(() => receive(x, memo));
    const [name, bin] = BANKS[k.bank];
    let editing = !x;
    const b = openSheet("Nhận tiền bằng QR", "<div data-v></div>", () => { wake?.release?.().catch(() => {}); wake = null; });
    navigator.wakeLock?.request("screen").then((w) => { sheetOn ? (wake = w) : w.release(); }).catch(() => {});
    const v = b.firstElementChild;
    const draw = () => {
      const amt = Math.max(0, calc(x)), clean = plain(memo).replace(/[^a-zA-Z0-9 ]/g, "").trim().slice(0, 25);
      if (editing) {
        v.innerHTML = `<div class="m-amt ${amt ? "" : "zero"}"><b>${formatVND(amt)}</b><small>${/[+\-×]/.test(x) ? exprText(x) : "Nhập số tiền khách cần trả"}</small></div>
          <input class="m-desc" maxlength="25" placeholder="Nội dung chuyển khoản (không bắt buộc)" aria-label="Nội dung chuyển khoản" value="${esc(memo)}">${PAD}
          <button type="button" class="m-btn pri big" data-a="show">${amt ? "Tạo mã " + formatVND(amt) : "Tạo mã không kèm số tiền"}</button>`;
        bindPad(v, (kk) => { memo = v.querySelector(".m-desc").value; x = press2(x, kk); draw(); });
      } else {
        v.innerHTML = `<div class="m-qr">${qrSvg(vietqr(bin, k.stk, amt, clean))}</div>
          <div class="m-qrmeta">${amt ? `<b>${formatVND(amt)}</b>` : ""}${name} · ${esc(k.stk)}${k.owner ? "<br>" + esc(k.owner) : ""}${clean ? "<br>" + esc(clean) : ""}</div>
          <div class="m-two" style="margin:14px 0 10px"><button type="button" class="m-btn" data-a="amt">Đổi số tiền</button><button type="button" class="m-btn" data-a="img">Lưu hoặc gửi mã</button></div>
          ${amt >= 1000 ? `<button type="button" class="m-btn pri big" data-a="got">Đã nhận đủ, ghi thu</button><p class="m-hint">Hãy xem thông báo từ ngân hàng trước khi bấm. App chưa tự biết tiền đã vào tài khoản.</p>` : ""}
          <button type="button" class="m-link" data-a="bank">Đổi tài khoản nhận tiền</button>`;
      }
    };
    b.onclick = (e) => {
      const a = e.target.closest("[data-a]")?.dataset.a, amt = Math.max(0, calc(x));
      if (a === "show") { memo = v.querySelector(".m-desc").value; editing = false; draw(); }
      if (a === "amt") { editing = true; draw(); }
      if (a === "bank") bankForm(() => receive(x, memo));
      if (a === "got") { const tx = { id: Date.now(), date: today(), desc: memo.trim() || "Khách chuyển khoản", type: "thu", cat: "Bán hàng", amount: amt }; store(tx, "business"); buzz([12, 40, 18]); done(tx, "business"); }
      if (a === "img") qrImage(vietqr(bin, k.stk, amt, plain(memo).replace(/[^a-zA-Z0-9 ]/g, "").trim().slice(0, 25)), [amt ? formatVND(amt) : "Quét để chuyển tiền", `${name} · ${k.stk}`, k.owner || ""]);
    };
    draw();
  };
  const qrCanvas = (text, lines) => {
    const q = qrOf(text), n = q.getModuleCount(), c = document.createElement("canvas"), g = c.getContext("2d");
    c.width = 720; c.height = 900; g.fillStyle = "#fff"; g.fillRect(0, 0, 720, 900); g.fillStyle = "#000";
    const u = Math.floor(560 / n), o = Math.round((720 - u * n) / 2);
    for (let r = 0; r < n; r++) for (let i = 0; i < n; i++) if (q.isDark(r, i)) g.fillRect(o + i * u, 70 + r * u, u, u);
    g.textAlign = "center"; g.fillStyle = "#111827";
    lines.forEach((t, i) => { g.font = (i ? "500 30px" : "700 50px") + " system-ui, sans-serif"; g.fillText(t, 360, 720 + (i ? 14 + i * 46 : 0)); });
    return c;
  };
  window.mfQrPng = (text, lines) => qrCanvas(text, lines).toDataURL("image/png"); // cloud.js dùng cho QR gói PRO / Student
  const qrImage = (text, lines) => {
    qrCanvas(text, lines).toBlob(async (blob) => {
      const f = new File([blob], "ma-qr-nhan-tien.png", { type: "image/png" });
      if (navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); } catch {} return; }
      const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = f.name; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    });
  };

  // ===== Tính tiền thối =====
  const change = () => {
    const s = { bill: "", cash: "" }; let on = "bill";
    const b = openSheet("Tính tiền thối", "<div data-v></div>");
    const v = b.firstElementChild;
    const draw = () => {
      const t = Math.max(0, calc(s.bill)), g = Math.max(0, calc(s.cash)), d = g - t;
      const near = t ? [...new Set([t, ...[10000, 50000, 100000, 200000, 500000].map((n) => Math.ceil(t / n) * n)])].slice(0, 5) : [];
      let left = d; const notes = d > 0 ? [500000, 200000, 100000, 50000, 20000, 10000, 5000, 2000, 1000].map((n) => { const c = Math.floor(left / n); left -= c * n; return c ? `${c} tờ ${n / 1000}k` : ""; }).filter(Boolean).join(", ") : "";
      v.innerHTML = `<div class="m-seg"><button type="button" data-on="bill" aria-pressed="${on === "bill"}">Tiền hàng</button><button type="button" data-on="cash" aria-pressed="${on === "cash"}">Khách đưa</button></div>
        <dl class="m-dl" style="margin:12px 0 4px"><div><dt>Tiền hàng</dt><dd>${/[+\-×]/.test(s.bill) ? exprText(s.bill) + " = " : ""}${formatVND(t)}</dd></div><div><dt>Khách đưa</dt><dd>${formatVND(g)}</dd></div></dl>
        <div class="m-amt ${t && g ? "" : "zero"}" aria-live="polite"><b>${formatVND(Math.abs(t && g ? d : 0))}</b><small>${t && g ? (d > 0 ? "Thối lại: " + notes : d < 0 ? "Khách còn đưa thiếu" : "Vừa đủ, không cần thối") : "Tiền thối"}</small></div>
        <div class="m-chips">${on === "cash" ? near.map((n) => `<button type="button" data-cash="${n}">${formatVND(n)}</button>`).join("") : '<span class="m-hint" style="margin:8px 0 0">Cộng nhiều món bằng dấu + và ×, ví dụ 12000 × 3 + 5000</span>'}</div>${PAD}
        ${on === "bill" ? `<button type="button" class="m-btn pri big" data-on="cash" ${t ? "" : "disabled"}>Tiếp: khách đưa bao nhiêu?</button>` : `<button type="button" class="m-btn pri big" data-ok ${t >= 1000 && d >= 0 ? "" : "disabled"}>Ghi thu ${formatVND(t)}</button>`}`;
      bindPad(v, (k) => { s[on] = press2(s[on], k); draw(); });
    };
    b.onclick = (e) => {
      const n = e.target.closest("button"); if (!n || n.disabled) return;
      if (n.dataset.on) { on = n.dataset.on; draw(); }
      if (n.dataset.cash) { s.cash = n.dataset.cash; draw(); }
      if ("ok" in n.dataset) { const tx = { id: Date.now(), date: today(), desc: "Bán hàng tiền mặt", type: "thu", cat: "Bán hàng", amount: calc(s.bill) }; store(tx, "business"); buzz([12, 40, 18]); done(tx, "business"); }
    };
    draw();
  };

  // ===== Mục tiêu tiết kiệm =====
  const goals = () => get(K.goals, []);
  const ring = (g) => { const p = Math.min(100, Math.floor((g.saved / g.target) * 100)); return `<span class="m-ring" style="--p:${p}">${p}%</span>`; };
  const goalRow = (g) => `<button type="button" class="m-goal" data-goal="${Number(g.id)}">${ring(g)}<span><strong>${esc(g.name)}</strong><small>${formatVND(g.saved)} / ${formatVND(g.target)}</small></span></button>`;
  const goalList = () => {
    const l = goals();
    openSheet("Mục tiêu tiết kiệm", `${l.length ? `<div class="m-box">${l.map(goalRow).join("")}</div>` : '<p class="m-empty">Đặt mục tiêu như sửa quầy, mua tủ đông hoặc quỹ dự phòng, rồi góp dần mỗi ngày.</p>'}
      <button type="button" class="m-btn pri big" style="margin-top:14px" data-new>Thêm mục tiêu</button><p class="m-hint">Mục tiêu là phần tiền bạn tự đánh dấu, không làm đổi số dư trong sổ và chỉ lưu trên máy này.</p>`)
      .onclick = (e) => { const g = e.target.closest("[data-goal]"); if (g) goalOne(Number(g.dataset.goal)); if (e.target.closest("[data-new]")) goalNew(); };
  };
  const money = (inp) => inp.addEventListener("input", () => { const n = inp.value.replace(/\D/g, "").slice(0, 11); inp.value = n ? Number(n).toLocaleString("vi-VN") : ""; });
  const num = (inp) => Number(inp.value.replace(/\D/g, ""));
  const goalNew = () => {
    const b = openSheet("Mục tiêu mới", `<label class="m-field" style="margin-top:0">Tên mục tiêu<input data-n maxlength="40" placeholder="Mua tủ đông"></label>
      <label class="m-field">Cần bao nhiêu tiền<input data-t inputmode="numeric" placeholder="8.000.000"></label>
      <label class="m-field">Muốn đạt trước ngày (không bắt buộc)<input data-d type="date" min="${today()}"></label>
      <button type="button" class="m-btn pri big" style="margin-top:18px" data-ok>Tạo mục tiêu</button>`);
    money(b.querySelector("[data-t]"));
    b.onclick = (e) => {
      if (!e.target.closest("[data-ok]")) return;
      const name = b.querySelector("[data-n]").value.trim(), target = num(b.querySelector("[data-t]"));
      if (!name || target < 10000) return showToast("Nhập tên và số tiền từ 10.000đ");
      set(K.goals, [...goals(), { id: Date.now(), name, target, saved: 0, due: b.querySelector("[data-d]").value }]);
      home(); goalList();
    };
  };
  const goalOne = (id) => {
    const g = goals().find((x) => x.id === id); if (!g) return goalList();
    const left = Math.max(0, g.target - g.saved), days = g.due ? diffDays(g.due, today()) : 0;
    const tip = !left ? "Đã đủ tiền cho mục tiêu này." : `Còn thiếu ${formatVND(left)}.` + (days > 0 ? ` Góp khoảng ${formatVND(Math.ceil(left / days / 1000) * 1000)} mỗi ngày để kịp ${dm(g.due)}.` : "");
    const b = openSheet(g.name, `<div style="display:flex;align-items:center;gap:14px">${ring(g)}<div><b style="font-size:1.35rem">${formatVND(g.saved)}</b><p class="m-hint" style="margin-top:2px">trên ${formatVND(g.target)}</p></div></div>
      <p class="m-hint">${tip}</p><label class="m-field">Số tiền<input data-t inputmode="numeric" placeholder="50.000"></label>
      <div class="m-chips">${[20000, 50000, 100000, 500000].map((n) => `<button type="button" data-q="${n}">${formatVND(n)}</button>`).join("")}</div>
      <div class="m-two" style="margin-top:12px"><button type="button" class="m-btn big" data-s="-1">Rút ra</button><button type="button" class="m-btn pri big" data-s="1">Góp vào</button></div>
      <button type="button" class="m-link" style="color:var(--m-out);margin-top:8px" data-x>Xóa mục tiêu</button>`);
    const inp = b.querySelector("[data-t]"); money(inp);
    b.onclick = (e) => {
      const t = e.target.closest("button"); if (!t) return;
      if (t.dataset.q) inp.value = Number(t.dataset.q).toLocaleString("vi-VN");
      if (t.dataset.s) {
        const n = num(inp) * Number(t.dataset.s);
        if (!n) return showToast("Nhập số tiền trước");
        if (g.saved + n < 0) return showToast("Số rút lớn hơn số đã góp");
        const was = g.saved; g.saved += n;
        set(K.goals, goals().map((x) => (x.id === id ? g : x))); home(); goalOne(id); buzz(14);
        if (was < g.target && g.saved >= g.target) showToast("Bạn đã đạt mục tiêu " + g.name);
      }
      if ("x" in t.dataset && confirm(`Xóa mục tiêu "${g.name}"?`)) { set(K.goals, goals().filter((x) => x.id !== id)); home(); goalList(); }
    };
  };

  // ===== Tiện ích =====
  const after = (fn) => () => closeSheet().then(fn);
  const at = (p, id) => after(() => { go(p); setTimeout(() => { const n = el(id); if (n) window.scrollTo({ top: n.getBoundingClientRect().top + scrollY - 64, behavior: "smooth" }); }, 120); });
  const SV = {
    change: ["Tiền thối", "receipt", change], debts: ["Sổ công nợ", "scale", after(() => openHub("debts"))], budget: ["Ngân sách", "pie-chart", after(() => openHub("budget"))],
    goals: ["Mục tiêu", "vault", goalList], recurring: ["Định kỳ", "wallet-card", after(() => openHub("recurring"))], tax: ["Tính thuế", "bank", after(() => openHub("tax"))],
    forecast: ["Dự báo", "bar-chart", after(() => go("forecast")), "PRO"], import: ["Nhập sao kê", "folder-chart", after(() => openHub("multibank"))],
    qr: ["QR nhận tiền", "phone-pay", () => receive()], health: ["Sức khỏe tài chính", "wallet-coin", after(() => go("overview"))], voice: ["Nói để ghi", "megaphone", after(() => press("v28VoiceFab"))],
    calendar: ["Lịch dòng tiền", "search-doc", after(() => { go("ledger"); document.querySelector('#v20ViewTabs [data-view="calendar"]')?.click(); })],
    rules: ["Quy tắc tự học", "scale", after(() => openHub("rules"))], whatif: ["Giả lập Nếu – Thì", "pie-chart", at("forecast", "v20WhatIfCard")],
    books: ["Báo cáo kế toán", "folder-chart", at("forecast", "v21AccountingCard")], type: ["Gõ nhanh", "receipt", after(() => press("megaQuickCmdBtn"))],
    staff: ["Chế độ nhân viên", "wallet-card", after(() => press("megaStaffModeBtn"))], bot: ["Hỏi trợ lý", "megaphone", after(() => press("mfBotToggle"))]
  };
  const FAV0 = ["change", "debts", "budget", "goals", "recurring", "tax", "forecast"];
  const favs = () => { const f = get(K.fav, FAV0); return Array.isArray(f) ? f.filter((x) => SV[x]).slice(0, 7) : FAV0; };
  const svc = (k, extra = "") => `<button type="button" class="m-svc" data-svc="${k}" ${extra}><img src="assets/icons/ico-${SV[k][1]}.png" alt="" loading="lazy">${SV[k][0]}${SV[k][3] ? `<em>${SV[k][3]}</em>` : ""}</button>`;
  const allSvc = (edit = false) => {
    const f = favs();
    openSheet(edit ? "Chọn 7 tiện ích" : "Tất cả tiện ích", `${edit ? '<p class="m-hint" style="margin:0 0 6px">Chạm để thêm hoặc bỏ khỏi trang chủ.</p>' : ""}<div class="m-grid" style="padding:4px 0">${Object.keys(SV).map((k) => edit
      ? `<button type="button" class="m-svc" data-pin="${k}" aria-pressed="${f.includes(k)}"><img src="assets/icons/ico-${SV[k][1]}.png" alt="">${SV[k][0]}<u>${f.includes(k) ? "−" : "+"}</u></button>` : svc(k)).join("")}</div>
      <button type="button" class="m-btn big" style="margin-top:10px" data-ed>${edit ? "Xong" : "Chọn tiện ích ở trang chủ"}</button>`)
      .onclick = (e) => {
        const p = e.target.closest("[data-pin]")?.dataset.pin;
        if (p) {
          const has = f.includes(p);
          if (!has && f.length >= 7) return showToast("Trang chủ chứa tối đa 7 tiện ích, hãy bỏ bớt một mục");
          set(K.fav, has ? f.filter((x) => x !== p) : [...f, p]); home();
          const y = body.scrollTop; allSvc(true); body.scrollTop = y;
        }
        if (e.target.closest("[data-ed]")) edit ? closeSheet() : allSvc(true);
      };
  };
  const find = () => {
    const b = openSheet("Tìm kiếm", '<input class="m-desc" type="search" placeholder="Tìm tiện ích hoặc khoản thu chi" aria-label="Tìm kiếm" autocomplete="off"><div data-r style="margin-top:12px;min-height:46dvh"></div>');
    const inp = b.querySelector("input"), r = b.querySelector("[data-r]");
    const run = () => {
      const s = plain(inp.value).toLowerCase().trim(), hit = (t) => plain(t).toLowerCase().includes(s);
      const sv = Object.keys(SV).filter((k) => hit(SV[k][0])).slice(0, s ? 8 : 4);
      const tx = s ? newest(danhSach).filter((t) => hit(t.desc) || hit(t.cat) || String(t.amount).includes(s.replace(/\D/g, "") || "~")).slice(0, 20) : [];
      r.innerHTML = (sv.length ? `<div class="m-grid" style="padding:0">${sv.map((k) => svc(k)).join("")}</div>` : "") + (tx.length ? `<div class="m-box" style="margin-top:10px">${tx.map((t) => txRow(t)).join("")}</div>` : "") || '<p class="m-empty">Không tìm thấy. Thử từ khóa ngắn hơn.</p>';
    };
    inp.oninput = run; run(); inp.focus();
  };

  // ===== Thông báo, tính từ chính dữ liệu trong máy =====
  const notes = () => {
    const out = [], t = today(), ym = t.slice(0, 7);
    get(K.debts, []).filter((d) => d.status === "open" && d.due && diffDays(d.due, t) <= 3).forEach((d) => {
      const n = diffDays(d.due, t), who = d.kind === "ar" ? `${d.name} cần trả bạn` : `Bạn cần trả ${d.name}`;
      out.push({ id: "d" + d.id + (n < 0), tone: n < 0 ? "bad" : "warn", ico: "team", t: `${who} ${formatVND(d.amount)}`, s: n < 0 ? `Quá hẹn ${-n} ngày` : n ? `Đến hẹn sau ${n} ngày` : "Đến hẹn hôm nay", go: "debts" });
    });
    const caps = get(K.budget, null), mon = danhSach.filter((i) => i.type === "chi" && i.date.startsWith(ym));
    if (caps) Object.keys(caps).forEach((c) => {
      const v = c === "TOTAL" ? sum(mon, "chi") : sum(mon.filter((i) => i.cat === c), "chi"), p = Math.round((v / caps[c]) * 100);
      if (p >= 80) out.push({ id: "b" + c + ym + (p >= 100), tone: p >= 100 ? "bad" : "warn", ico: "warn", t: `${c === "TOTAL" ? "Tổng chi" : c} đã dùng ${p}% hạn mức`, s: `${formatVND(v)} trên ${formatVND(caps[c])} tháng này`, go: "budget" });
    });
    get(K.rec, []).filter((r) => r.active && r.freq === "monthly" && (r.lastRun || "") < ym).forEach((r) => {
      const n = Number(r.day || 1) - Number(t.slice(8));
      if (n > 0 && n <= 3) out.push({ id: "r" + r.id + ym, tone: "", ico: "cal", t: `${r.desc}: ${formatVND(r.amount)}`, s: `Sẽ tự ghi vào sổ sau ${n} ngày`, go: "recurring" });
    });
    const rev = Number(localStorage.getItem("mf_prior") || 0) + sum(danhSach.filter((i) => i.date.startsWith(t.slice(0, 4))), "thu");
    if (rev >= 8e8) out.push({ id: "t" + t.slice(0, 4) + (rev > 1e9), tone: "warn", ico: "chart", t: rev > 1e9 ? "Doanh thu năm đã vượt mốc 1 tỷ" : "Doanh thu năm sắp chạm mốc 1 tỷ", s: "Lũy kế " + formatVND(rev), go: "tax" });
    if (danhSach.length && net(danhSach) < 0) out.push({ id: "n" + ym, tone: "bad", ico: "warn", t: "Sổ đang âm " + formatVND(-net(danhSach)), s: "Tổng chi lớn hơn tổng thu đã ghi", go: "health" });
    if (!danhSach.some((i) => i.date === t)) out.push({ id: "e" + t, tone: "", ico: "book", t: "Hôm nay chưa ghi khoản nào", s: "Ghi ngay cho khỏi quên", go: "add" });
    if (!logged() && danhSach.some((i) => !isSample(i))) out.push({ id: "c", tone: "", ico: "cloud", t: "Sổ chỉ đang nằm trên máy này", s: "Đăng nhập Google để giữ sổ khi đổi máy", go: "login" });
    return out;
  };
  const noteCard = (n) => `<button type="button" class="m-note m-box" data-note="${n.go}"><span class="m-nico ${n.tone}">${I(n.ico)}</span><span><strong>${esc(n.t)}</strong><small>${esc(n.s)}</small></span></button>`;
  const noteGo = (g) => g === "add" ? entry() : g === "login" ? closeSheet().then(() => press("authHeaderBtn")) : SV[g][2]();
  const bell = () => {
    const l = notes();
    set(K.seen, l.map((n) => n.id)); dots();
    openSheet("Thông báo", l.length ? `<div style="display:grid;gap:9px">${l.map(noteCard).join("")}</div>` : '<p class="m-empty">Chưa có gì cần nhắc. Khoản nợ đến hẹn, ngân sách và mốc doanh thu sẽ hiện ở đây.</p>');
  };
  const dots = () => {
    const seen = get(K.seen, []), n = notes().filter((x) => !seen.includes(x.id)).length;
    document.querySelectorAll('[data-m="bell"] .m-dot').forEach((d) => { d.hidden = !n; d.textContent = n; });
  };

  // ===== Trang chủ =====
  let wsel = "all", lastBal = null;
  const river = (list) => {
    const t = today(), days = Array.from({ length: 14 }, (_, i) => addDays(t, i - 13));
    let acc = net(list.filter((i) => i.date < days[0]));
    const v = days.map((d) => (acc += net(list.filter((i) => i.date === d))));
    const lo = Math.min(...v), hi = Math.max(...v), W = 390, H = 96;
    const y = v.map((n) => (hi === lo ? 56 : 78 - ((n - lo) / (hi - lo)) * 58));
    const path = (dy) => y.reduce((p, b, i) => { const x = (i * W) / 13; if (!i) return `M0 ${b + dy}`; const m = x - W / 26; return `${p} C${m} ${y[i - 1] + dy} ${m} ${b + dy} ${x} ${b + dy}`; }, "") + ` V${H + 12} H0 Z`;
    return `<svg class="m-river" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="Số dư 14 ngày qua, hiện ${root.classList.contains("m-hide") ? "đang ẩn" : signed(v[13])}"><path class="r2" d="${path(-22)}"/><path class="r1" d="${path(-11)}"/><path class="r0" d="${path(0)}"/></svg><span class="m-now" style="bottom:${H - y[13] - 1}px" aria-hidden="true"></span>`;
  };
  const home = () => {
    dots();
    if (!isM() || page !== "app") return;
    const hide = get(K.hide, false), m = wmap(), ym = today().slice(0, 7);
    const list = wsel === "all" ? danhSach : danhSach.filter((t) => walletOf(t, m) === wsel), mon = list.filter((t) => t.date.startsWith(ym));
    root.classList.toggle("m-hide", hide);
    const bal = net(list), H = new Date().getHours(), nm = userName(), f = favs(), nl = notes().slice(0, 5), gl = goals();
    const mask = (s) => (hide ? "••••••" : s);
    const dates = new Set(danhSach.map((t) => t.date)), t0 = today();
    let streak = 0; for (let d = dates.has(t0) ? t0 : addDays(t0, -1); dates.has(d); d = addDays(d, -1)) streak++;
    const week = Array.from({ length: 7 }, (_, i) => addDays(t0, i - 6));
    el("page-app").innerHTML = `
      <div class="m-hero"><div class="m-hi"><button type="button" data-tab="me"><span class="m-ava">${nm ? esc(nm.trim()[0].toUpperCase()) : I("user")}</span><span style="min-width:0"><small>${H < 11 ? "Chào buổi sáng" : H < 14 ? "Chào buổi trưa" : H < 18 ? "Chào buổi chiều" : "Chào buổi tối"}</small><strong>${nm ? esc(nm) : "Chủ cửa hàng"}</strong></span></button>
        <button type="button" class="m-ib" data-m="search" aria-label="Tìm kiếm">${I("search")}</button><button type="button" class="m-ib" data-m="bell" aria-label="Thông báo">${I("bell")}<span class="m-dot" hidden></span></button></div>
        <div class="m-bal-l">Số dư trong sổ<button type="button" class="m-ib" data-m="eye" aria-pressed="${hide}" aria-label="${hide ? "Hiện" : "Ẩn"} số dư">${I(hide ? "eyeoff" : "eye")}</button></div>
        <div class="m-bal">${mask(signed(bal))}</div>
        <div class="m-io"><div><span>Thu tháng ${Number(ym.slice(5))}</span><b>${mask(formatVND(sum(mon, "thu")))}</b></div><div><span>Chi tháng ${Number(ym.slice(5))}</span><b>${mask(formatVND(sum(mon, "chi")))}</b></div></div>
        <div class="m-wsel" role="group" aria-label="Chọn ví">${[["all", "Tất cả"], ["business", "Kinh doanh"], ["personal", "Cá nhân"]].map(([k, l]) => `<button type="button" data-ws="${k}" aria-pressed="${wsel === k}">${l}</button>`).join("")}</div>
        ${river(list)}</div>
      <div class="m-sec m-acts"><button type="button" class="is-in" data-add="thu"><i>${I("in")}</i>Ghi thu</button><button type="button" class="is-out" data-add="chi"><i>${I("out")}</i>Ghi chi</button><button type="button" data-svc="qr"><i>${I("qr")}</i>QR nhận tiền</button><button type="button" data-svc="voice"><i>${I("mic")}</i>Nói để ghi</button></div>
      ${danhSach.some(isSample) ? `<div class="m-sec"><div class="m-box m-demo"><span>Đang có 4 khoản mẫu để bạn xem thử.</span><button type="button" class="m-btn" data-m="clear">Xóa mẫu</button></div></div>` : ""}
      <div class="m-sec"><div class="m-box m-grid">${f.map((k) => svc(k)).join("")}<button type="button" class="m-svc" data-m="all"><img src="assets/icons/ico-search-doc.png" alt="">Tất cả</button></div></div>
      ${nl.length ? `<div class="m-sec"><header><h2>Cần chú ý</h2></header><div class="m-rail">${nl.map(noteCard).join("")}</div></div>` : ""}
      <div class="m-sec"><div class="m-box m-week"><div><strong>${streak ? `Ghi sổ ${streak} ngày liền` : "Bắt đầu chuỗi ghi sổ"}</strong><small>${dates.has(t0) ? "Hôm nay đã ghi" : "Hôm nay chưa ghi"}</small></div><div class="m-days" aria-hidden="true">${week.map((d) => `<span class="${dates.has(d) ? "on" : ""} ${d === t0 ? "now" : ""}"><i></i>${["CN", "T2", "T3", "T4", "T5", "T6", "T7"][new Date(d + "T12:00:00").getDay()]}</span>`).join("")}</div></div></div>
      ${gl.length ? `<div class="m-sec"><header><h2>Mục tiêu</h2><button type="button" class="m-link" data-svc="goals">Tất cả</button></header><div class="m-box">${gl.slice(0, 2).map(goalRow).join("")}</div></div>` : ""}
      <div class="m-sec"><header><h2>Gần đây</h2><button type="button" class="m-link" data-tab="ledger">Xem sổ</button></header><div class="m-box">${list.length ? newest(list).slice(0, 5).map((t) => txRow(t)).join("") : `<div class="m-empty">Chưa có khoản nào. Ghi khoản đầu tiên để thấy số dư thay đổi.<br><button type="button" class="m-btn pri" data-m="add">Ghi khoản đầu tiên</button></div>`}</div></div>`;
    dots();
    const n = el("page-app").querySelector(".m-bal");
    if (!hide && !calm && lastBal !== null && lastBal !== bal) {
      const a = lastBal, s = performance.now();
      const step = (now) => { const p = Math.min(1, (now - s) / 550); n.textContent = signed(Math.round(a + (bal - a) * (1 - (1 - p) ** 3))); if (p < 1 && n.isConnected) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    }
    lastBal = bal;
  };

  // ===== Sổ dạng thẻ (đọc kết quả lọc từ bảng cũ) =====
  let shown = 50;
  const ledger = () => {
    if (!isM() || page !== "ledger") return;
    const map = new Map(danhSach.map((t) => [String(t.id), t]));
    const list = [...el("txTableBody").rows].filter((r) => r.style.display !== "none").map((r) => map.get(r.dataset.txId)).filter(Boolean).sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);
    const by = {}; list.slice(0, shown).forEach((t) => { (by[t.date] = by[t.date] || []).push(t); });
    el("mTxList").innerHTML = list.length ? `<div class="m-sums"><div class="m-box"><small>Thu trong danh sách</small><b class="m-pos">${formatVND(sum(list, "thu"))}</b></div><div class="m-box"><small>Chi trong danh sách</small><b>${formatVND(sum(list, "chi"))}</b></div></div>` +
      Object.keys(by).map((d) => `<div class="m-day"><span>${dayName(d)}</span>${staff() ? "" : `<span>${signed(net(list.filter((t) => t.date === d)))}</span>`}</div><div class="m-box">${by[d].map((t) => txRow(t, true)).join("")}</div>`).join("") +
      (list.length > shown ? `<button type="button" class="m-btn big" style="margin-top:14px" data-more>Xem thêm ${list.length - shown} khoản</button>` : staff() ? "" : '<p class="m-hint" style="text-align:center">Vuốt một dòng sang trái để sửa hoặc xóa.</p>')
      : `<div class="m-box m-empty" style="margin-top:12px">Không có khoản nào khớp bộ lọc.<br><button type="button" class="m-btn pri" data-m="add">Ghi khoản mới</button></div>`;
  };
  let ledT;
  new MutationObserver(() => { cancelAnimationFrame(ledT); ledT = requestAnimationFrame(ledger); }).observe(el("txTableBody"), { childList: true, subtree: true, attributes: true, attributeFilter: ["style"] });

  // ===== Báo cáo tháng =====
  let off = 0, rtype = "chi";
  const report = () => {
    if (!isM() || page !== "stats") return;
    const d0 = new Date(), ymOf = (o) => { const d = new Date(d0.getFullYear(), d0.getMonth() + o, 1); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`; };
    const of = (ym) => danhSach.filter((t) => t.date.startsWith(ym)), ym = ymOf(off), cur = of(ym), prev = of(ymOf(off - 1));
    const inn = sum(cur, "thu"), out = sum(cur, "chi"), po = sum(prev, "chi"), [y, mo] = ym.split("-");
    const six = Array.from({ length: 6 }, (_, i) => ymOf(off - 5 + i)).map((k) => [k, sum(of(k), "thu"), sum(of(k), "chi")]), mx = Math.max(1, ...six.flatMap((s) => [s[1], s[2]]));
    const cat = {}; cur.filter((t) => t.type === rtype).forEach((t) => { cat[t.cat] = (cat[t.cat] || 0) + t.amount; });
    const cl = Object.entries(cat).sort((a, b) => b[1] - a[1]), tot = rtype === "chi" ? out : inn;
    const cmp = !po ? "" : out === po ? "Chi bằng tháng trước." : `Chi ${out > po ? "nhiều hơn" : "ít hơn"} cả tháng trước ${formatVND(Math.abs(out - po))}.`;
    el("mReport").innerHTML = `<div class="m-mon"><button type="button" class="m-ib" data-mo="-1" aria-label="Tháng trước">${I("back")}</button><strong>Tháng ${Number(mo)}/${y}</strong><button type="button" class="m-ib" data-mo="1" aria-label="Tháng sau" ${off >= 0 ? "disabled style='opacity:.3'" : ""}>${I("chev")}</button></div>
      <div class="m-box m-rep"><h3>Còn lại trong tháng</h3><div class="m-net ${inn >= out ? "m-pos" : ""}" ${inn < out ? 'style="color:var(--m-out)"' : ""}>${signed(inn - out)}</div><p class="m-cmp">Thu ${formatVND(inn)}, chi ${formatVND(out)}. ${cmp}</p></div>
      <div class="m-box m-rep"><h3>6 tháng</h3><div class="m-bars" role="img" aria-label="${six.map((s) => `Tháng ${Number(s[0].slice(5))}: thu ${formatVND(s[1])}, chi ${formatVND(s[2])}`).join("; ")}">${six.map((s) => `<div class="${s[0] === ym ? "now" : ""}"><p><i style="height:${(s[1] / mx) * 100}%"></i><i style="height:${(s[2] / mx) * 100}%"></i></p>T${Number(s[0].slice(5))}</div>`).join("")}</div><div class="m-key"><span><i></i>Thu</span><span><i></i>Chi</span></div></div>
      <div class="m-box m-rep"><div class="m-seg" style="margin-bottom:8px"><button type="button" data-rt="chi" aria-pressed="${rtype === "chi"}">Tiền ra</button><button type="button" data-rt="thu" aria-pressed="${rtype === "thu"}">Tiền vào</button></div>
      ${cl.length ? cl.map(([c, v]) => `<button type="button" class="m-cat" data-c="${esc(c)}"><span><span>${esc(c)}</span><b>${formatVND(v)} · ${Math.round((v / tot) * 100)}%</b></span><span class="m-track"><i style="width:${(v / cl[0][1]) * 100}%"></i></span></button>`).join("") : `<p class="m-empty">Tháng này chưa ghi khoản ${rtype} nào.</p>`}</div>
      <button type="button" class="m-btn big" style="margin-top:12px" data-svc="forecast">Xem dự báo 30 ngày</button>`;
    el("mReport").onclick = (e) => {
      const b = e.target.closest("button"); if (!b || b.disabled) return;
      if (b.dataset.mo) { off += Number(b.dataset.mo); report(); }
      if (b.dataset.rt) { rtype = b.dataset.rt; report(); }
      if (b.dataset.c) { go("ledger"); ['#v20ViewTabs [data-view="table"]', '#v20WalletTabs [data-wallet="all"]', '#v20QuickChips [data-qchip="all"]'].forEach((s) => document.querySelector(s)?.click()); el("searchInput").value = b.dataset.c; el("filterType").value = rtype; el("filterMonth").value = ym; fbar.classList.add("m-open"); window.renderAll(); }
    };
  };

  // ===== Tôi =====
  let installEvt = null;
  window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); installEvt = e; me(); });
  window.addEventListener("appinstalled", () => { installEvt = null; me(); });
  const standalone = () => window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  const lockCfg = () => get(K.lock, null);
  const me = () => {
    if (!isM() || page !== "me") return;
    const row = (a, ico, t, s = "", cls = "") => `<button type="button" class="m-set ${cls}" data-me="${a}">${I(ico)}<span>${t}${s ? `<small>${s}</small>` : ""}</span>${I("chev").replace("<svg", '<svg class="chev"')}</button>`;
    const sw = (a, ico, t, on, s = "") => `<button type="button" role="switch" aria-checked="${on}" class="m-set" data-me="${a}">${I(ico)}<span>${t}${s ? `<small>${s}</small>` : ""}</span><i class="m-sw"></i></button>`;
    const nm = userName(), lk = lockCfg(), skin = root.dataset.mskin || "song";
    el("page-me").innerHTML = `<div class="m-box m-prof"><span class="m-ava">${nm ? esc(nm.trim()[0].toUpperCase()) : I("user")}</span><div><strong>${nm ? esc(nm) : "Chưa đăng nhập"}</strong><small>${logged() ? "Gói " + esc(el("authHeaderBadge").textContent) + " · Sổ đồng bộ cloud" : "Sổ chỉ lưu trên máy này"}</small></div><button type="button" class="m-btn" data-me="acc">${logged() ? "Tài khoản" : "Đăng nhập"}</button></div>
      ${!standalone() ? `<div class="m-box" style="margin-top:12px">${row("install", "down", "Cài MekongFlow lên màn hình chính", "Mở toàn màn hình như app, dùng được khi mất mạng")}</div>` : ""}
      <h2>Bảo mật</h2><div class="m-box">${sw("lock", "lock", "Khóa app bằng PIN", !!lk, "Hỏi PIN khi mở app hoặc rời app quá 1 phút")}${lk ? sw("bio", "finger", "Mở bằng vân tay hoặc khuôn mặt", !!lk.bio) + row("pin", "edit", "Đổi mã PIN") : ""}${sw("hide", "eyeoff", "Ẩn số dư trên trang chủ", get(K.hide, false))}${row("staff", "team", "Chế độ nhân viên", "Giao máy cho người bán, ẩn số dư và báo cáo")}</div>
      <h2>Giao diện</h2><div class="m-box">${sw("dark", "moon", "Nền tối", root.dataset.theme === "dark")}${sw("big", "text", "Chữ to", document.body.classList.contains("simple-mode"))}
        <div class="m-skins" role="group" aria-label="Màu app">${[["song", "Sông", "#14308f,#1e45d6"], ["lua", "Lúa", "#0c4a37,#14785a"], ["phusa", "Phù sa", "#6b2f12,#a8501f"], ["dem", "Đêm", "#0d1326,#283454"]].map(([k, l, c]) => `<button type="button" data-skin="${k}" aria-pressed="${skin === k}" style="background:linear-gradient(150deg,${c})">${l}</button>`).join("")}</div></div>
      <h2>Dữ liệu</h2><div class="m-box">${row("out", "down", "Tải sổ về máy", "File CSV, mở bằng Excel")}${row("in", "up", "Nhập sổ từ file CSV")}${row("prior", "chart", "Doanh thu trước khi dùng app", "Để tính đúng mốc 1 tỷ mỗi năm")}${row("wipe", "trash", "Xóa toàn bộ sổ", "", "danger")}</div>
      <h2>Hỗ trợ</h2><div class="m-box">${row("plan", "star", "Gói dịch vụ")}<a class="m-set" href="https://zalo.me/0911142446" target="_blank" rel="noopener">${I("chat")}<span>Nhắn Zalo hỗ trợ</span>${I("chev").replace("<svg", '<svg class="chev"')}</a><a class="m-set" href="tel:0911142446">${I("phone")}<span>Gọi 0911 142 446</span>${I("chev").replace("<svg", '<svg class="chev"')}</a>${row("bot", "info", "Hỏi trợ lý MekongFlow")}${row("about", "home", "Giới thiệu MekongFlow")}</div>
      <p class="m-hint" style="text-align:center;margin:22px 0 8px">MekongFlow 29</p>`;
  };
  const applySkin = (k) => { k && k !== "song" ? (root.dataset.mskin = k) : delete root.dataset.mskin; };
  applySkin(get(K.skin, "song"));
  const meDo = async (a) => {
    if (a === "acc") press("authHeaderBtn");
    if (a === "install") {
      if (installEvt) { installEvt.prompt(); return; }
      openSheet("Cài lên màn hình chính", `<dl class="m-dl"><div><dt>iPhone</dt><dd>Mở bằng Safari, bấm nút Chia sẻ, chọn Thêm vào MH chính</dd></div><div><dt>Android</dt><dd>Mở bằng Chrome, bấm menu 3 chấm, chọn Thêm vào màn hình chính</dd></div></dl><button type="button" class="m-btn pri big" data-m="close">Đã hiểu</button>`);
    }
    if (a === "lock") lockCfg() ? askPin("Nhập PIN để tắt khóa", () => { localStorage.removeItem(K.lock); me(); showToast("Đã tắt khóa app"); }) : newPin();
    if (a === "pin") askPin("Nhập PIN hiện tại", newPin);
    if (a === "bio") toggleBio();
    if (a === "hide") { set(K.hide, !get(K.hide, false)); me(); }
    if (a === "staff") press("megaStaffModeBtn");
    if (a === "dark") { press("themeToggleBtn"); me(); }
    if (a === "big") { document.querySelector(`[data-mega-ui="${document.body.classList.contains("simple-mode") ? "fast" : "simple"}"]`).click(); me(); }
    if (a === "out") press("csvOut");
    if (a === "in") press("csvIn");
    if (a === "prior") press("priorBtn");
    if (a === "wipe") press("wipeBtn");
    if (a === "plan") go("pricing");
    if (a === "bot") press("mfBotToggle");
    if (a === "about") go("home");
  };

  // ===== Khóa app: PIN 6 số, vân tay / khuôn mặt (WebAuthn) =====
  const hex = (b) => [...new Uint8Array(b)].map((n) => n.toString(16).padStart(2, "0")).join("");
  const unhex = (s) => Uint8Array.from(s.match(/../g), (h) => parseInt(h, 16));
  const hashPin = async (pin, salt) => {
    const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(pin), "PBKDF2", false, ["deriveBits"]);
    return hex(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: unhex(salt), iterations: 150000 }, k, 256));
  };
  let lockEl = null, lockKey = null;
  const lockUI = ({ title, sub = "", onPin, onBio, onForgot, onCancel }) => {
    lockEl?.remove(); document.removeEventListener("keydown", lockKey, true);
    lockEl = document.createElement("div"); lockEl.className = "m-lock"; lockEl.setAttribute("role", "dialog"); lockEl.setAttribute("aria-label", title);
    lockEl.innerHTML = `<img src="icon-192.png" alt=""><h1>${title}</h1><p role="status">${sub}</p><div class="m-pins" aria-hidden="true">${"<i></i>".repeat(6)}</div>
      <div class="m-keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<button type="button" data-n="${n}">${n}</button>`).join("")}${onBio ? `<button type="button" class="t" data-n="bio" aria-label="Dùng vân tay hoặc khuôn mặt">${I("finger")}</button>` : "<span></span>"}<button type="button" data-n="0">0</button><button type="button" class="t" data-n="del" aria-label="Xóa một số">${I("del")}</button></div>
      ${onCancel ? '<button type="button" data-n="cancel">Để sau</button>' : onForgot ? '<button type="button" data-n="forgot">Quên PIN?</button>' : ""}`;
    document.body.append(lockEl); root.classList.add("m-locked");
    let pin = "", busy = false;
    const paint = () => lockEl.querySelectorAll(".m-pins i").forEach((d, i) => d.classList.toggle("on", i < pin.length));
    const say = (t) => { lockEl.querySelector("p").textContent = t; const p = lockEl.querySelector(".m-pins"); p.classList.remove("m-shake"); void p.offsetWidth; p.classList.add("m-shake"); buzz(60); };
    const hit = async (n) => {
      if (busy) return;
      if (n === "cancel") return unlock();
      if (n === "forgot") return onForgot();
      if (n === "bio") return onBio();
      if (n === "del") pin = pin.slice(0, -1);
      else if (pin.length < 6) { pin += n; buzz(); }
      paint();
      if (pin.length === 6) { busy = true; const p = pin; await new Promise((r) => setTimeout(r, 90)); const err = await onPin(p); busy = false; pin = ""; if (lockEl?.isConnected) paint(); if (err) say(err); }
    };
    lockEl.onclick = (e) => { const b = e.target.closest("[data-n]"); if (b) hit(b.dataset.n); };
    lockKey = (e) => { if (/^\d$/.test(e.key)) hit(e.key); else if (e.key === "Backspace") hit("del"); else if (e.key !== "Tab" && e.key !== "Enter" && e.key !== " ") return; if (e.key === "Tab" || /^\d$/.test(e.key) || e.key === "Backspace") { if (e.key !== "Tab") { e.preventDefault(); e.stopPropagation(); } } };
    document.addEventListener("keydown", lockKey, true);
    lockEl.querySelector("button").focus({ preventScroll: true });
    return say;
  };
  const unlock = () => { lockEl?.remove(); lockEl = null; document.removeEventListener("keydown", lockKey, true); root.classList.remove("m-locked"); };
  const verify = async (pin) => {
    const c = lockCfg(), wait = Math.ceil(((c.until || 0) - Date.now()) / 1000);
    if (wait > 0) return `Nhập sai nhiều lần. Thử lại sau ${wait} giây.`;
    if ((await hashPin(pin, c.salt)) === c.hash) { set(K.lock, { ...c, fails: 0, until: 0 }); return ""; }
    const fails = (c.fails || 0) + 1, stop = fails >= 5;
    set(K.lock, { ...c, fails, until: stop ? Date.now() + 30000 * 2 ** Math.min(6, fails - 5) : 0 });
    return stop ? "Nhập sai nhiều lần. Hãy đợi một chút rồi thử lại." : `PIN chưa đúng. Còn ${5 - fails} lần thử.`;
  };
  const askPin = (title, ok) => lockUI({ title, onCancel: true, onPin: async (p) => { const e = await verify(p); if (!e) { unlock(); ok(); } return e; } });
  const newPin = () => {
    if (!window.crypto?.subtle) return showToast("Cần mở trang bằng https để dùng khóa PIN");
    let first = "";
    const ask = (title, sub) => lockUI({ title, sub, onCancel: true, onPin: async (p) => {
      if (!first) { if (/^(\d)\1{5}$/.test(p) || "0123456789876543210".includes(p)) return "PIN này dễ đoán. Hãy chọn số khác."; first = p; ask("Nhập lại PIN"); return ""; }
      if (p !== first) { first = ""; ask("Tạo PIN 6 số", "Hai lần nhập chưa giống nhau, hãy tạo lại."); return ""; }
      const salt = hex(crypto.getRandomValues(new Uint8Array(16)));
      set(K.lock, { salt, hash: await hashPin(p, salt), bio: lockCfg()?.bio || "" });
      unlock(); me(); showToast("✓ Đã bật khóa app"); return "";
    } });
    ask("Tạo PIN 6 số", "Hãy nhớ kỹ PIN. Nếu quên, bạn phải xóa dữ liệu trên máy này để vào lại.");
  };
  const toggleBio = async () => {
    const c = lockCfg();
    if (c.bio) { set(K.lock, { ...c, bio: "" }); return me(); }
    try {
      if (!(await window.PublicKeyCredential?.isUserVerifyingPlatformAuthenticatorAvailable())) return showToast("Máy hoặc trình duyệt này chưa hỗ trợ vân tay, khuôn mặt");
      const r = await navigator.credentials.create({ publicKey: { challenge: crypto.getRandomValues(new Uint8Array(32)), rp: { name: "MekongFlow" }, user: { id: crypto.getRandomValues(new Uint8Array(16)), name: "MekongFlow", displayName: "MekongFlow" }, pubKeyCredParams: [{ type: "public-key", alg: -7 }, { type: "public-key", alg: -257 }], authenticatorSelection: { authenticatorAttachment: "platform", userVerification: "required", residentKey: "discouraged" }, timeout: 60000 } });
      set(K.lock, { ...lockCfg(), bio: hex(r.rawId) }); showToast("✓ Đã bật mở khóa bằng vân tay, khuôn mặt");
    } catch { showToast("Chưa bật được, bạn vẫn dùng PIN như bình thường"); }
    me();
  };
  const lockNow = () => {
    const c = lockCfg(); if (!c || (lockEl && root.classList.contains("m-locked"))) return;
    const bio = async () => {
      try {
        await navigator.credentials.get({ publicKey: { challenge: crypto.getRandomValues(new Uint8Array(32)), allowCredentials: [{ type: "public-key", id: unhex(c.bio), transports: ["internal"] }], userVerification: "required", timeout: 60000 } });
        set(K.lock, { ...lockCfg(), fails: 0, until: 0 }); unlock();
      } catch {}
    };
    lockUI({ title: "Nhập PIN để mở sổ", onBio: c.bio ? bio : null,
      onPin: async (p) => { const e = await verify(p); if (!e) unlock(); return e; },
      onForgot: async () => {
        if (!confirm("Để vào lại khi quên PIN, app phải xóa dữ liệu trên máy này rồi đăng xuất.\n\nCác khoản thu chi đã đồng bộ sẽ trở lại khi bạn đăng nhập Google. Công nợ, mục tiêu, lịch định kỳ và khoản chưa đồng bộ sẽ mất.\n\nXóa dữ liệu trên máy này?")) return;
        try { await Promise.race([window.mfSync?.(), new Promise((r) => setTimeout(r, 4000))]); } catch {}
        Object.keys(localStorage).filter((k) => /^(mf_|mekongflow|sb-)/.test(k)).forEach((k) => localStorage.removeItem(k));
        location.reload();
      } });
    if (c.bio) setTimeout(bio, 250);
  };
  let away = 0;
  document.addEventListener("visibilitychange", () => { if (document.hidden) away = Date.now(); else if (away && Date.now() - away > 60000) lockNow(); });

  // ===== Lần đầu mở app =====
  const clearSamples = () => { danhSach = danhSach.filter((i) => !isSample(i)); save(); window.renderAll(); };
  const welcome = () => {
    if (!isM() || staff() || localStorage.getItem(K.hi) || logged() || !danhSach.length || !danhSach.every(isSample)) return;
    document.body.insertAdjacentHTML("beforeend", `<div class="m-welcome" role="dialog" aria-modal="true" aria-label="Chào mừng"><img src="assets/3d-glass-wallet.png" alt="">
      <h1>Ghi thu chi trong vài giây, biết ngay còn bao nhiêu tiền</h1><p>Nhận tiền bằng QR, nhắc nợ, đặt ngân sách và khóa sổ bằng PIN. Miễn phí, không cần tài khoản.</p>
      <button type="button" class="m-btn big a" data-wl="new">Bắt đầu sổ của tôi</button><button type="button" class="m-btn big b" data-wl="demo">Xem thử với dữ liệu mẫu</button><button type="button" class="m-btn big b" data-wl="login">Tôi đã có tài khoản</button></div>`);
    freeze(true);
    const w = document.querySelector(".m-welcome");
    w.onclick = (e) => {
      const a = e.target.closest("[data-wl]")?.dataset.wl; if (!a) return;
      localStorage.setItem(K.hi, "1"); freeze(false); w.remove();
      if (a === "new") { clearSamples(); entry({ type: "thu" }); }
      if (a === "login") press("authHeaderBtn");
    };
  };

  // ===== Bấm chung =====
  const M = { add: () => entry(), search: find, bell, close: closeSheet, all: () => allSvc(), clear: () => { clearSamples(); showToast("Đã xóa các khoản mẫu"); },
    eye: () => { set(K.hide, !get(K.hide, false)); home(); }, back: () => { if (root.classList.contains("m-hub") || page !== "app") go("app"); } };
  document.addEventListener("click", (e) => {
    const t = e.target.closest?.("[data-m],[data-tab],[data-svc],[data-add],[data-tx],[data-edit],[data-rm],[data-note],[data-ws],[data-me],[data-skin],[data-goal],[data-more]");
    if (!t || !t.closest("#page-app,#page-me,.m-topbar,.m-tabbar,.m-sheet,#mTxList,#mReport")) return;
    const d = t.dataset;
    if (d.m) M[d.m]?.();
    else if (d.tab) closeSheet().then(() => { shown = 50; go(d.tab); });
    else if (d.svc) SV[d.svc][2]();
    else if (d.add) entry({ type: d.add });
    else if (d.edit) editOf(danhSach.find((i) => i.id === Number(d.edit)));
    else if (d.rm) remove(Number(d.rm));
    else if (d.tx) detail(Number(d.tx));
    else if (d.note) noteGo(d.note);
    else if (d.ws) { wsel = d.ws; lastBal = null; home(); }
    else if (d.me) meDo(d.me);
    else if (d.skin) { set(K.skin, d.skin); applySkin(d.skin); me(); }
    else if (d.goal && !t.closest(".m-sheet")) goalOne(Number(d.goal));
    else if ("more" in d) { shown += 100; ledger(); }
  });

  // ===== Vẽ lại khi sổ, tài khoản hoặc kích thước màn hình đổi =====
  const paint = () => { home(); ledger(); report(); me(); };
  const baseRender = window.renderAll;
  window.renderAll = function () { baseRender.apply(this, arguments); paint(); };
  let badgeT;
  const mo = new MutationObserver(() => { clearTimeout(badgeT); badgeT = setTimeout(paint, 30); });
  ["authHeaderBadge", "authHeaderLabel", "profileNameText"].forEach((id) => el(id) && mo.observe(el(id), { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ["class"] }));
  mq.addEventListener("change", () => { if (sheetOn) closeSheet(); const p = location.hash.slice(1) || "home"; go(isM() && p === "home" ? "app" : p); });

  if (root.classList.contains("m-locked")) { root.classList.remove("m-locked"); lockNow(); }
  const start = location.hash.slice(1) || "home", q = new URLSearchParams(location.search), cmd = q.get("go");
  if (cmd) { q.delete("go"); history.replaceState(null, "", location.pathname + (q.size ? "?" + q : "") + location.hash); }
  if (isM()) {
    const first = start === "home" ? "app" : start;
    history.replaceState(null, "", "#" + (el("page-" + first) ? first : "app"));
    go(first);
  } else { page = start; chrome(); if (start === "app" || start === "me") go("home"); }
  root.classList.remove("m-boot");
  welcome();
  if (isM() && !document.querySelector(".m-welcome")) ({ add: () => entry(), income: () => entry({ type: "thu" }), qr: () => !staff() && receive() })[cmd]?.();
})();
