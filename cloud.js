// Đăng nhập Google, đồng bộ sổ thu chi và duyệt PRO qua Supabase
// Điền 2 giá trị lấy từ Supabase > Project Settings (khóa publishable được phép để công khai, KHÔNG dán khóa secret / service_role)
const SUPABASE_URL = "https://eiehuuyvalomhqvbhgsg.supabase.co";
const SUPABASE_KEY = "sb_publishable_Z259HvuSXwVQuhroQ8MZ9w_f8iV081n";

(() => {
  const ADMIN_EMAILS = ["ngolyhuynhphat1909a@gmail.com", "phatngo.nckh@gmail.com"];
  const sb = SUPABASE_URL && SUPABASE_KEY && window.supabase
    ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { flowType: "pkce" } })
    : null;
  const OWNER_KEY = "mf_ledger_owner";
  const normEmail = (e) => String(e || "").trim().toLowerCase();
  const isAdmin = (email) => ADMIN_EMAILS.includes(normEmail(email));
  let user = null;   // { id, email, name }
  let pro = false;
  let proUntil = null; // ngày hết hạn PRO (chuỗi ISO), null = không giới hạn
  let ready = false; // true sau khi đã tải sổ từ cloud
  let queue = Promise.resolve();

  // PRO còn hạn hay không, theo dòng trong pro_members (chưa có cột expires_at thì coi như không giới hạn)
  const alive = (until) => !until || Date.parse(until) > Date.now();
  const setPro = (row) => {
    pro = isAdmin(user.email) || (!!row && alive(row.expires_at));
    proUntil = pro && !isAdmin(user.email) ? row.expires_at || null : null;
    proUntil ? localStorage.setItem("mf_pro_until", proUntil) : localStorage.removeItem("mf_pro_until");
  };
  const proDays = () => (proUntil ? Math.max(0, Math.ceil((Date.parse(proUntil) - Date.now()) / 864e5)) : Infinity);
  const canRenew = () => pro && proDays() <= 7; // còn 7 ngày trở xuống thì cho gia hạn
  const viDate = (iso) => new Date(iso).toLocaleDateString("vi-VN");
  const fetchPro = async () => check(await sb.from("pro_members").select("*").eq("email", user.email).maybeSingle());

  const check = ({ data, error }) => { if (error) throw error; return data; };
  const snapKey = () => "mf_synced_" + user.id;
  const readSnap = () => JSON.parse(localStorage.getItem(snapKey()) || "{}");
  // Cột "wallet" (ví) chỉ có sau khi chạy supabase-setup.sql bản mới. Chưa có thì vẫn đồng bộ sổ như cũ, chỉ thiếu ví.
  let hasWallet = false;
  async function probeWallet() {
    const { error } = await sb.from("transactions").select("wallet").limit(1);
    if (error && error.code !== "42703" && error.code !== "PGRST204") throw error;
    hasWallet = !error;
  }
  const baseRow = (i) => ({ user_id: user.id, id: i.id, date: i.date, description: i.desc, type: i.type, cat: i.cat, amount: i.amount });
  const toRow = (i) => (hasWallet ? { ...baseRow(i), wallet: window.mfWalletMap()[i.id] || null } : baseRow(i));
  const fromRow = (r) => ({ id: Number(r.id), date: r.date, desc: r.description, type: r.type, cat: r.cat, amount: Number(r.amount) });
  const asMap = (list) => Object.fromEntries(list.map((i) => [i.id, JSON.stringify(toRow(i))]));
  const cacheLedger = () => localStorage.setItem(STORAGE_KEY, JSON.stringify(danhSach));
  const redraw = () => { renderAll(); renderForecastChart(); };

  // Gửi lên cloud đúng những khoản đã thêm / sửa / xóa kể từ lần đồng bộ trước
  async function push() {
    const before = readSnap(), now = asMap(danhSach);
    // Bản lưu cũ chưa có ví: chỉ thiếu ví thì chưa gửi, để không ghi đè khoản đã sửa ở máy khác
    const base = hasWallet ? Object.fromEntries(danhSach.map((i) => [i.id, JSON.stringify(baseRow(i))])) : {};
    const upserts = Object.keys(now).filter((k) => now[k] !== before[k] && !(before[k] && before[k] === base[k])).map((k) => JSON.parse(now[k]));
    const deletes = Object.keys(before).filter((k) => !(k in now));
    for (let i = 0; i < upserts.length; i += 500)
      check(await sb.from("transactions").upsert(upserts.slice(i, i + 500)));
    for (let i = 0; i < deletes.length; i += 200)
      check(await sb.from("transactions").delete().eq("user_id", user.id).in("id", deletes.slice(i, i + 200)));
    localStorage.setItem(snapKey(), JSON.stringify(now));
  }

  async function pull() {
    const rows = [];
    for (let from = 0; ; from += 1000) {
      const page = check(await sb.from("transactions").select("*").eq("user_id", user.id).order("id").range(from, from + 999));
      rows.push(...page);
      if (page.length < 1000) break;
    }
    return rows;
  }

  window.mfSync = () => {
    if (!user || !ready) return queue;
    queue = queue.then(push).catch(() => showToast("Chưa lưu được lên cloud, sẽ thử lại khi có mạng."));
    return queue;
  };
  window.mfSavePrior = async () => {
    if (!user) return;
    const { error } = await sb.from("user_settings").upsert({ user_id: user.id, prior_revenue: Number(localStorage.getItem("mf_prior") || 0) });
    if (error) showToast("Chưa lưu được doanh thu trước đó lên cloud.");
  };
  window.addEventListener("online", () => window.mfSync());

  // Dữ liệu chỉ nằm trên máy (công nợ, khoản định kỳ, ngân sách...): mỗi tài khoản một ngăn riêng, đăng nhập lại là thấy
  const ACCOUNT_KEYS = ["mf_debts_v28", "mf_debt_bank_v28", "mf_recurring_v26", "mf_budgets_v26", "mf_smart_rules_v26",
    "mf_opening_bal_v21", "mf_acct_override_v21", "mf_tax_cfg_v28", "mf_wallet_map_v20"];
  const slot = (k, who) => k + "::" + who;
  const stash = (who, keys = ACCOUNT_KEYS) => keys.forEach((k) => {
    const v = localStorage.getItem(k);
    if (v === null) return localStorage.removeItem(slot(k, who));
    localStorage.setItem(slot(k, who), v);
    localStorage.removeItem(k);
  });
  const unstash = (who, keys = ACCOUNT_KEYS) => keys.forEach((k) => {
    const v = localStorage.getItem(slot(k, who));
    if (v === null) return;
    localStorage.setItem(k, v);
    localStorage.removeItem(slot(k, who));
  });
  const readKey = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
  // Gộp dữ liệu đang có trên máy vào ngăn của tài khoản; trùng nhau thì giữ bản của tài khoản
  const adopt = (who) => ACCOUNT_KEYS.forEach((k) => {
    const mine = readKey(slot(k, who)), here = readKey(k);
    if (mine === null) return;
    let out = mine;
    if (Array.isArray(mine) && Array.isArray(here) && k !== "mf_smart_rules_v26") out = mine.concat(here.filter((h) => !mine.some((m) => m.id === h.id)));
    else if (here && (k === "mf_wallet_map_v20" || k === "mf_acct_override_v21")) out = { ...here, ...mine };
    localStorage.setItem(k, JSON.stringify(out));
    localStorage.removeItem(slot(k, who));
  });
  const accountChanged = () => window.dispatchEvent(new Event("mf-account"));

  async function loadLedger() {
    const owner = localStorage.getItem(OWNER_KEY);
    await probeWallet();
    let toUpload = [], mine = [], keep = false;
    if (owner === user.id) {
      await push(); // đẩy các thay đổi làm lúc mất mạng
    } else if (!owner) {
      // Sổ ghi trên máy trước khi đăng nhập (bỏ qua 4 dòng mẫu)
      const samples = new Set(defaultData.map((i) => JSON.stringify(i)));
      mine = danhSach.filter((i) => !samples.has(JSON.stringify(i)));
      const count = (k) => { const v = readKey(k); return Array.isArray(v) ? v.length : 0; };
      const found = [[mine.length, "khoản thu chi"], [count("mf_debts_v28"), "công nợ"], [count("mf_recurring_v26"), "khoản định kỳ"]].filter(([n]) => n).map(([n, t]) => n + " " + t);
      const other = readKey("mf_debt_bank_v28")?.stk || Object.values(readKey("mf_opening_bal_v21") || {}).some(Number);
      if (!found.length && other) found.push("số dư đầu kỳ hoặc tài khoản nhận tiền");
      keep = found.length > 0 && confirm("Máy này có " + found.join(", ") + " chưa thuộc tài khoản nào. Đưa vào tài khoản " + user.email + "?\n\nNếu không phải của bạn, hãy bấm Hủy.");
      if (keep) toUpload = mine;
    }
    if (toUpload.length) check(await sb.from("transactions").upsert(toUpload.map((i) => toRow(i))));
    const rows = await pull();
    if (owner !== user.id) {
      if (keep) adopt(user.id);
      else { stash("guest", mine.length ? [...ACCOUNT_KEYS, STORAGE_KEY] : ACCOUNT_KEYS); unstash(user.id); }
      accountChanged();
    }
    danhSach = rows.map(fromRow);
    cacheLedger();
    const wallets = { ...window.mfWalletMap() };
    rows.forEach((r) => { if (r.wallet) wallets[r.id] = r.wallet; });
    localStorage.setItem("mf_wallet_map_v20", JSON.stringify(wallets));
    localStorage.setItem(snapKey(), JSON.stringify(Object.fromEntries(rows.map((r) => [r.id, JSON.stringify({ ...baseRow(fromRow(r)), ...(hasWallet && { wallet: r.wallet || null }) })]))));
    localStorage.setItem(OWNER_KEY, user.id);

    const st = check(await sb.from("user_settings").select("prior_revenue").eq("user_id", user.id).maybeSingle());
    if (st) localStorage.setItem("mf_prior", st.prior_revenue);
    else if (!owner && localStorage.getItem("mf_prior")) await window.mfSavePrior();
    ready = true;
    redraw();
    window.mfSync(); // gửi lên các ví đã chọn trên máy này mà cloud chưa có
  }

  // Xóa sổ của tài khoản khỏi máy này (dùng khi đăng xuất hoặc đổi tài khoản)
  function clearLocal() {
    const owner = localStorage.getItem(OWNER_KEY);
    if (!owner) return;
    [STORAGE_KEY, OWNER_KEY, "mf_prior", "mf_synced_" + owner].forEach((k) => localStorage.removeItem(k));
    stash(owner); // cất vào ngăn của tài khoản, không xóa, vì các mục này không có bản trên cloud
    unstash("guest", [...ACCOUNT_KEYS, STORAGE_KEY]);
    danhSach = readKey(STORAGE_KEY) || defaultData.slice();
    accountChanged();
    redraw();
  }

  const authModal = document.getElementById("authModal");
  const adminModal = document.getElementById("adminModal");
  const payModal = document.getElementById("payModal");
  const qrZoomModal = document.getElementById("qrZoomModal");

  const copyText = async (txt, msg = "Đã sao chép!") => {
    try {
      await navigator.clipboard.writeText(txt);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = txt;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    if (typeof showToast === "function") showToast("✓ " + msg);
  };

  // Gói đang chọn để thanh toán; tích hợp VietQR động tự điền số tiền + mã đơn (sẵn sàng nối SePay/PayOS)
  const PLANS = {
    pro:     { name: "PRO", price: "59.000đ", amount: 59000, prefix: "MFPRO" },
    student: { name: "Student", price: "29.000đ", amount: 29000, prefix: "MFSV" }
  };
  let payPlan = "pro";
  let payPollTimer = null;

  // Nội dung chuyển khoản: mã gói + 4 số kiểm tra + Gmail. Ngân hàng không nhận @ và dấu chấm nên đổi thành khoảng trắng.
  // Nhiều ngân hàng cắt phần sau 40 ký tự nên 4 số đứng trước. Đổi cách tính 4 số thì đổi cả trong sepay-webhook-template.ts.
  const payPin = (email, prefix) => {
    const src = email + ":" + prefix;
    let h = 0;
    for (let i = 0; i < src.length; i++) h = ((h * 31) + src.charCodeAt(i)) % 9000;
    return String(1000 + h);
  };
  const makeOrderCode = (email, prefix) =>
    `${prefix} ${payPin(email, prefix)} ${email.replace(/[^a-z0-9]+/g, " ").trim()}`.slice(0, 40).trim();

  const stopPayPolling = () => {
    if (payPollTimer) { clearInterval(payPollTimer); payPollTimer = null; }
    document.getElementById("payAutoPollBox")?.classList.add("hidden");
  };

  const checkProStatusOnce = async (silent = true) => {
    if (!sb || !user) return false;
    try {
      const wasPro = pro, before = proUntil, row = await fetchPro();
      const ok = isAdmin(user.email) || (!!row && alive(row.expires_at) && (!wasPro || row.expires_at !== before)); // đang gia hạn: chờ ngày hết hạn đổi
      if (ok) {
        setPro(row);
        stopPayPolling();
        payModal?.classList.add("hidden");
        syncAuthUI();
        if (typeof showToast === "function") showToast("Thanh toán đã được duyệt! Tài khoản PRO đã tự động mở khóa!");
        return true;
      }
      if (!silent && typeof showToast === "function") showToast("Chưa thấy xác nhận mới. Hệ thống vẫn đang tự kiểm tra mỗi 5 giây.");
    } catch {}
    return false;
  };

  const startPayPolling = () => {
    stopPayPolling();
    if (!sb || !user || (pro && !canRenew())) return;
    document.getElementById("payAutoPollBox")?.classList.remove("hidden");
    payPollTimer = setInterval(() => {
      if (!payModal || payModal.classList.contains("hidden")) { stopPayPolling(); return; }
      checkProStatusOnce(true);
    }, 5000);
  };

  // Mã dự phòng vẽ ngay trên máy theo chuẩn VietQR (thư viện qrcode.js)
  const tlv = (id, v) => id + String(v.length).padStart(2, "0") + v;
  const crc = (s) => {
    let c = 0xffff;
    for (const ch of s) { c ^= ch.charCodeAt(0) << 8; for (let i = 0; i < 8; i++) c = (c & 0x8000 ? (c << 1) ^ 0x1021 : c << 1) & 0xffff; }
    return c.toString(16).toUpperCase().padStart(4, "0");
  };
  const vietQrText = (bin, stk, amount, memo) => {
    const s = tlv("00", "01") + tlv("01", amount ? "12" : "11") +
      tlv("38", tlv("00", "A000000727") + tlv("01", tlv("00", bin) + tlv("01", stk)) + tlv("02", "QRIBFTTA")) +
      tlv("53", "704") + (amount ? tlv("54", String(amount)) : "") + tlv("58", "VN") + (memo ? tlv("62", tlv("08", memo)) : "") + "6304";
    return s + crc(s);
  };
  const qrOf = (text) => { const q = qrcode(0, "M"); q.addData(text); q.make(); return q; };
  const qrCanvas = (text, lines) => {
    const q = qrOf(text), n = q.getModuleCount(), c = document.createElement("canvas"), g = c.getContext("2d");
    c.width = 720; c.height = 900; g.fillStyle = "#fff"; g.fillRect(0, 0, 720, 900); g.fillStyle = "#000";
    const u = Math.floor(560 / n), o = Math.round((720 - u * n) / 2);
    for (let r = 0; r < n; r++) for (let i = 0; i < n; i++) if (q.isDark(r, i)) g.fillRect(o + i * u, 70 + r * u, u, u);
    g.textAlign = "center"; g.fillStyle = "#111827";
    lines.forEach((t, i) => { g.font = (i ? "500 30px" : "700 50px") + " system-ui, sans-serif"; g.fillText(t, 360, 720 + (i ? 14 + i * 46 : 0)); });
    return c;
  };

  // Ảnh VietQR đúng mẫu, điền sẵn giá gói. Không tải được ảnh (mất mạng, bị chặn) thì tự vẽ mã ngay trên máy.
  const showVietQR = (img, plan, memo = "") => {
    const { name, price, amount } = PLANS[plan];
    img.alt = `VietQR gói ${name} ${price}`;
    img.onerror = () => {
      img.onerror = null;
      const draw = () => { if (window.qrcode) img.src = qrCanvas(vietQrText("970432", "0911142446", amount, memo), [price, "VPBank · 0911142446", "NGO LY HUYNH PHAT", memo || `Gói ${name} 1 tháng`]).toDataURL("image/png"); };
      window.qrcode ? draw() : window.addEventListener("load", draw, { once: true });
    };
    const url = `https://img.vietqr.io/image/970432-0911142446-compact2.svg?amount=${amount}${memo ? "&addInfo=" + encodeURIComponent(memo) : ""}&accountName=NGO%20LY%20HUYNH%20PHAT`;
    if (img.src !== url) img.src = url; // VietQR giới hạn số lần gọi, không tải lại ảnh đang có
  };
  const syncPayPlan = () => {
    if (!PAY_ON) return; // đang tắt thanh toán: không tạo mã QR
    const codeOf = (plan) => (user ? makeOrderCode(user.email, PLANS[plan].prefix) : "");
    const { name, price } = PLANS[payPlan];
    // Trang giá: mỗi gói một mã riêng có sẵn Gmail; chưa đăng nhập thì làm mờ để không ai chuyển tiền thiếu Gmail
    document.querySelectorAll("img[data-plan-qr]").forEach((img) => showVietQR(img, img.dataset.planQr, codeOf(img.dataset.planQr)));
    document.querySelectorAll("[data-plan-code]").forEach((el) => { el.textContent = codeOf(el.dataset.planCode); });
    document.querySelector(".qr-two")?.classList.toggle("is-locked", !user);
    document.getElementById("pricingCodes")?.classList.toggle("hidden", !user);
    document.getElementById("pricingLoginBox")?.classList.toggle("hidden", !!user);

    document.getElementById("payPlanName").textContent = name;
    document.querySelectorAll(".pay-price").forEach((el) => { el.textContent = price; });
    document.getElementById("studentProofNote")?.classList.toggle("hidden", payPlan !== "student");
    document.getElementById("modalTransferSyntax").textContent = codeOf(payPlan);
    if (user) showVietQR(document.getElementById("payQrImg"), payPlan, codeOf(payPlan));
  };
  const askLogin = () => { syncAuthUI(); authModal.classList.remove("hidden"); };
  document.getElementById("pricingLoginBtn")?.addEventListener("click", askLogin);
  document.querySelector(".qr-two")?.addEventListener("click", (e) => { if (!user) { e.stopPropagation(); askLogin(); } }, true);
  document.getElementById("payCheckNowBtn")?.addEventListener("click", () => checkProStatusOnce(false));
  document.getElementById("closePayBtn")?.addEventListener("click", stopPayPolling);

  const syncAuthUI = () => {
    const label = document.getElementById("authHeaderLabel");
    const badge = document.getElementById("authHeaderBadge");
    const admin = !!user && isAdmin(user.email);
    syncPayPlan();
    if (label) label.textContent = user ? user.email.split("@")[0].slice(0, 14) : "Đăng nhập";
    if (badge) {
      badge.classList.remove("is-pro", "is-admin");
      badge.classList.toggle("hidden", !user);
      badge.textContent = admin ? "ADMIN" : pro ? "PRO" : trialLeft() > 0 ? "DÙNG THỬ" : "FREE";
      if (admin) badge.classList.add("is-admin"); else if (pro) badge.classList.add("is-pro");
    }
    document.getElementById("adminHeaderBtn")?.classList.toggle("hidden", !admin);
    document.getElementById("profileAdminBtn")?.classList.toggle("hidden", !admin);
    document.getElementById("authLoggedOutView")?.classList.toggle("hidden", !!user);
    document.getElementById("authLoggedInView")?.classList.toggle("hidden", !user);
    if (user) {
      document.getElementById("profileEmailText").textContent = user.email;
      document.getElementById("profileNameText").textContent = user.name || "Hộ kinh doanh MekongFlow";
      document.getElementById("profilePlanText").textContent = admin
        ? "ADMIN (Toàn quyền PRO)"
        : pro
        ? proUntil ? `Gói PRO (Còn ${proDays()} ngày, đến ${viDate(proUntil)})` : "Gói PRO (Đã duyệt)"
        : trialLeft() > 0 ? `Dùng thử PRO (còn ${trialLeft()} ngày)` : "Gói FREE";
    }
    setPlan(pro);
  };

  async function loadPlan() {
    const old = localStorage.getItem("mf_pro_until");
    setPro(await fetchPro());
    if (!pro && old && !alive(old)) showToast("Gói PRO đã hết hạn. Sổ của bạn vẫn còn nguyên và dùng miễn phí.");
    syncAuthUI();
    const note = document.getElementById("payPendingNote");
    const req = pro && !canRenew() ? null : check(await sb.from("pro_requests").select("email").eq("email", user.email).maybeSingle());
    note.textContent = "Yêu cầu của " + user.email + " đang chờ Admin duyệt.";
    note.classList.toggle("hidden", !req);
  }

  // true khi còn chờ biết đã đăng nhập chưa hoặc sổ cloud chưa tải xong: khoản định kỳ phải đợi
  window.mfCloudPending = !!sb;
  const cloudSettled = () => { window.mfCloudPending = false; window.mfRunRecurring?.(); };

  // Trang mở lâu: tới giờ hết hạn thì hỏi lại cloud
  const tickPro = () => { if (user && pro && !alive(proUntil)) loadPlan().catch(() => { pro = false; syncAuthUI(); }); };
  document.addEventListener("visibilitychange", () => { if (!document.hidden) tickPro(); });
  setInterval(tickPro, 36e5);

  async function onSession(session) {
    const u = session?.user;
    if (u && user?.id === u.id) return;
    ready = false;
    if (!u) { user = null; pro = false; proUntil = null; localStorage.removeItem("mf_pro_until"); clearLocal(); syncAuthUI(); return cloudSettled(); }
    window.mfCloudPending = true;
    if (localStorage.getItem(OWNER_KEY) && localStorage.getItem(OWNER_KEY) !== u.id) clearLocal();
    user = { id: u.id, email: normEmail(u.email), name: u.user_metadata?.full_name || "" };
    proUntil = localStorage.getItem("mf_pro_until"); // dùng tạm bản lưu trên máy tới khi hỏi được cloud
    pro = isAdmin(user.email) || (localStorage.getItem("mf_pro") === "1" && alive(proUntil));
    syncAuthUI();
    try { await loadLedger(); cloudSettled(); await loadPlan(); }
    catch (e) { console.error(e); showToast("Lỗi cloud: " + (e?.message || e?.code || "Kiểm tra mạng rồi tải lại trang.")); }
  }

  document.getElementById("authHeaderBtn")?.addEventListener("click", () => { syncAuthUI(); authModal.classList.remove("hidden"); });
  document.getElementById("closeAuthBtn")?.addEventListener("click", () => authModal.classList.add("hidden"));

  document.getElementById("googleSignInBtn")?.addEventListener("click", async () => {
    if (!sb) return showToast("Chưa cấu hình được kết nối cloud.");
    const { error } = await sb.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: location.origin + location.pathname, queryParams: { prompt: "select_account" } }
    });
    if (error) showToast("Không đăng nhập được Google, vui lòng thử lại.");
  });

  document.getElementById("logoutBtn")?.addEventListener("click", async () => {
    await window.mfSync();
    const unsaved = ready && JSON.stringify(asMap(danhSach)) !== JSON.stringify(readSnap());
    if (unsaved && !confirm("Còn thay đổi chưa lưu lên cloud. Đăng xuất sẽ mất các thay đổi đó. Vẫn đăng xuất?")) return;
    await sb.auth.signOut({ scope: "local" });
    authModal.classList.add("hidden");
    showToast("Đã đăng xuất tài khoản");
  });

  const openProUpgrade = (plan = "pro") => {
    if (pro && !canRenew()) return showToast("Tài khoản của bạn đã ở gói PRO!");
    if (!PAY_ON) return showToast("MekongFlow đang tạm dừng thu phí, bạn không cần chuyển khoản.");
    if (!user) {
      showToast("Vui lòng đăng nhập Google trước khi đăng ký gói PRO!");
      authModal.classList.remove("hidden");
      return;
    }
    payPlan = plan;
    syncPayPlan();
    payModal.classList.remove("hidden");
    startPayPolling();
  };
  document.getElementById("openPayModalBtn")?.addEventListener("click", () => openProUpgrade("pro"));
  document.getElementById("openStudentModalBtn")?.addEventListener("click", () => openProUpgrade("student"));
  document.getElementById("profileUpgradeBtn")?.addEventListener("click", () => { authModal.classList.add("hidden"); openProUpgrade(); });
  document.querySelectorAll("[data-copy-plan]").forEach((b) => b.addEventListener("click", () =>
    copyText(document.querySelector(`[data-plan-code="${b.dataset.copyPlan}"]`).textContent, "Đã sao chép nội dung chuyển khoản!")));
  document.getElementById("copyModalSyntaxBtn")?.addEventListener("click", () =>
    copyText(document.getElementById("modalTransferSyntax").textContent, "Đã sao chép nội dung chuyển khoản!"));

  // Xử lý tải lên & nén ảnh hóa đơn chuyển khoản
  let pendingReceiptData = "";
  let pendingReceiptName = "";
  const receiptDropZone = document.getElementById("receiptDropZone");
  const receiptFileInput = document.getElementById("receiptFileInput");
  const receiptPreviewWrap = document.getElementById("receiptPreviewWrap");
  const receiptPreviewImg = document.getElementById("receiptPreviewImg");
  const receiptFileNameEl = document.getElementById("receiptFileName");

  const clearReceiptUI = () => {
    pendingReceiptData = "";
    pendingReceiptName = "";
    if (receiptFileInput) receiptFileInput.value = "";
    receiptPreviewWrap?.classList.add("hidden");
  };

  const handleReceiptFile = (file) => {
    if (!file || !file.type.startsWith("image/")) {
      return showToast("Vui lòng chọn đúng tệp hình ảnh (JPG, PNG, WebP)!");
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const maxW = 900;
        const scale = img.width > maxW ? maxW / img.width : 1;
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
        pendingReceiptData = canvas.toDataURL("image/jpeg", 0.72);
        pendingReceiptName = file.name || "hoa-don-chuyen-khoan.jpg";
        if (receiptPreviewImg) receiptPreviewImg.src = pendingReceiptData;
        if (receiptFileNameEl) receiptFileNameEl.textContent = pendingReceiptName;
        receiptPreviewWrap?.classList.remove("hidden");
        showToast("✓ Đã tải ảnh hóa đơn chuyển khoản!");
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  };

  receiptDropZone?.addEventListener("click", (e) => {
    if (e.target.closest("#removeReceiptBtn") || e.target.closest("#receiptPreviewImg")) return;
    receiptFileInput?.click();
  });
  receiptDropZone?.addEventListener("dragover", (e) => {
    e.preventDefault();
    receiptDropZone.classList.add("is-dragover");
  });
  receiptDropZone?.addEventListener("dragleave", () => receiptDropZone.classList.remove("is-dragover"));
  receiptDropZone?.addEventListener("drop", (e) => {
    e.preventDefault();
    receiptDropZone.classList.remove("is-dragover");
    if (e.dataTransfer?.files?.[0]) handleReceiptFile(e.dataTransfer.files[0]);
  });
  receiptFileInput?.addEventListener("change", (e) => {
    if (e.target.files?.[0]) handleReceiptFile(e.target.files[0]);
  });
  document.getElementById("removeReceiptBtn")?.addEventListener("click", (e) => {
    e.stopPropagation();
    clearReceiptUI();
  });
  receiptPreviewImg?.addEventListener("click", (e) => {
    e.stopPropagation();
    if (!pendingReceiptData) return;
    document.getElementById("qrZoomImg").src = pendingReceiptData;
    document.getElementById("qrZoomTitle").textContent = "Hóa đơn chuyển khoản";
    qrZoomModal.classList.remove("hidden");
  });

  document.getElementById("confirmPayBtn")?.addEventListener("click", async () => {
    if (!PAY_ON || !user) return openProUpgrade(payPlan);
    if (pro && !canRenew()) { payModal.classList.add("hidden"); return showToast("Tài khoản của bạn đã ở gói PRO!"); }
    if (!pendingReceiptData) {
      showToast("Vui lòng tải lên ảnh hóa đơn chuyển khoản trước khi gửi yêu cầu!");
      return receiptFileInput?.click();
    }
    const { error } = await sb.from("pro_requests").upsert({
      email: user.email, name: user.name, receipt: pendingReceiptData,
      receipt_name: `[${PLANS[payPlan].name}] ${pendingReceiptName}`, created_at: new Date().toISOString()
    });
    if (error) return showToast("Gửi yêu cầu chưa thành công, vui lòng thử lại.");
    showToast("✓ Đã gửi hóa đơn & yêu cầu duyệt PRO!");
    loadPlan().catch(console.error);
  });

  // ===== ĐÁNH GIÁ KHÁCH HÀNG (chỉ hiện đánh giá đã duyệt) =====
  const starText = (n) => "★".repeat(n) + "☆".repeat(5 - n);
  let reviewRating = 0;
  const paintStars = () => document.querySelectorAll("#reviewStars button").forEach((b) => {
    b.classList.toggle("on", Number(b.dataset.star) <= reviewRating);
    b.setAttribute("aria-pressed", String(Number(b.dataset.star) === reviewRating));
  });
  document.querySelectorAll("#reviewStars button").forEach((b) =>
    b.addEventListener("click", () => { reviewRating = Number(b.dataset.star); paintStars(); }));

  async function renderReviews() {
    if (!sb) return;
    const rows = check(await sb.from("reviews").select("name,rating,comment,created_at")
      .eq("status", "approved").order("created_at", { ascending: false }).limit(50));
    document.getElementById("reviewList").innerHTML = rows.map((r) => `
      <li class="review-item">
        <div><strong>${esc(r.name)}</strong><small>${esc(new Date(r.created_at).toLocaleDateString("vi-VN"))}</small></div>
        <div class="review-stars" aria-label="${Number(r.rating)} trên 5 sao">${starText(Number(r.rating))}</div>
        <p>${esc(r.comment)}</p>
      </li>`).join("");
    document.getElementById("reviewEmptyMsg").classList.toggle("hidden", rows.length > 0);
    if (rows.length) document.getElementById("reviewHeading").innerHTML = "Khách hàng <em>nói gì?</em>";
    const summary = document.getElementById("reviewSummary");
    const avg = rows.reduce((s, r) => s + Number(r.rating), 0) / (rows.length || 1);
    summary.textContent = "★ " + avg.toFixed(1).replace(".", ",") + " / 5 từ " + rows.length + " đánh giá gần nhất";
    summary.classList.toggle("hidden", rows.length === 0);
  }

  document.getElementById("reviewForm")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = document.getElementById("reviewName").value.trim();
    const comment = document.getElementById("reviewComment").value.trim();
    if (!sb) return showToast("Chưa cấu hình được kết nối cloud.");
    if (!name || !comment) return showToast("Vui lòng nhập tên và bình luận.");
    if (!reviewRating) return showToast("Vui lòng chọn số sao.");
    const btn = document.getElementById("reviewSubmitBtn");
    btn.disabled = true;
    const { error } = await sb.from("reviews").insert({ name, rating: reviewRating, comment });
    btn.disabled = false;
    if (error) return showToast("Gửi đánh giá chưa thành công, vui lòng thử lại.");
    e.target.reset();
    reviewRating = 0;
    paintStars();
    showToast("✓ Cảm ơn bạn! Đánh giá đang chờ duyệt.");
  });

  async function renderAdminReviews() {
    const listEl = document.getElementById("adminReviewList");
    const rows = check(await sb.from("reviews").select("*").order("status", { ascending: false }).order("created_at", { ascending: false }).limit(200));
    listEl.innerHTML = "";
    document.getElementById("adminReviewEmptyMsg").classList.toggle("hidden", rows.length > 0);
    rows.forEach((r) => {
      const isApp = r.status === "approved";
      const li = document.createElement("li");
      li.className = "admin-req-item";
      li.innerHTML = `
        <div style="min-width:0; overflow-wrap:anywhere;">
          <strong>${esc(r.name)}</strong> <span class="review-stars">${starText(Number(r.rating))}</span>
          <small>${esc(r.comment)}</small>
        </div>
        <div style="display:flex; align-items:center; gap:0.4rem;">
          <span class="status-chip ${isApp ? "status-approved" : "status-pending"}">${isApp ? "Đã duyệt" : "Chờ duyệt"}</span>
          <button type="button" data-act="toggle" class="${isApp ? "act-btn" : "btn-cobalt"}">${isApp ? "Ẩn" : "Duyệt"}</button>
          <button type="button" data-act="del" class="act-btn act-del">Xóa</button>
        </div>`;
      li.querySelector('[data-act="toggle"]').addEventListener("click", () =>
        moderate(sb.from("reviews").update({ status: isApp ? "pending" : "approved" }).eq("id", r.id)));
      li.querySelector('[data-act="del"]').addEventListener("click", () => {
        if (confirm("Xóa hẳn đánh giá của " + r.name + "?")) moderate(sb.from("reviews").delete().eq("id", r.id));
      });
      listEl.appendChild(li);
    });
  }

  async function moderate(query) {
    const { error } = await query;
    if (error) return showToast("Không thực hiện được, vui lòng thử lại.");
    renderAdminReviews().catch(console.error);
    renderReviews().catch(console.error);
  }

  // ===== BẢNG ADMIN (quyền thật được kiểm tra ở database) =====
  async function renderAdminList() {
    const listEl = document.getElementById("adminReqList");
    const reqs = check(await sb.from("pro_requests").select("email,name,created_at,receipt_name").order("created_at", { ascending: false }));
    const members = check(await sb.from("pro_members").select("*"));
    const until = new Map(members.map((m) => [m.email, m.expires_at || null]));
    const map = new Map(reqs.map((r) => [r.email, r]));
    until.forEach((_, e) => { if (!map.has(e)) map.set(e, { email: e }); });

    listEl.innerHTML = "";
    document.getElementById("adminEmptyMsg").classList.toggle("hidden", map.size > 0);
    map.forEach((item) => {
      const had = until.has(item.email), end = until.get(item.email), isApp = had && alive(end);
      const li = document.createElement("li");
      li.className = "admin-req-item";
      li.innerHTML = `
        <div>
          <strong>${esc(item.email)}</strong>
          <small>${item.created_at ? esc(new Date(item.created_at).toLocaleString("vi-VN")) : "Duyệt trực tiếp"}${item.receipt_name?.startsWith("[Student]") ? " • Gói Student" : ""}</small>
          ${had ? `<small style="display:block">${!end ? "Không giới hạn thời gian" : (isApp ? "Hết hạn: " : "Đã hết hạn: ") + esc(viDate(end))}</small>` : ""}
          ${item.created_at ? `<small style="display:block">Nội dung CK: ${esc(makeOrderCode(normEmail(item.email), PLANS[item.receipt_name?.startsWith("[Student]") ? "student" : "pro"].prefix))}</small>` : ""}
        </div>
        <div style="display:flex; align-items:center; gap:0.4rem;">
          <span class="status-chip ${isApp ? "status-approved" : "status-pending"}">${isApp ? "Đã lên PRO" : had ? "Hết hạn" : "Chờ duyệt"}</span>
          ${isApp && end ? `<button type="button" class="btn-cobalt" data-act="more">+30 ngày</button>` : ""}
          <button type="button" data-act="toggle" class="${isApp ? "act-btn act-del" : "btn-cobalt"}">${isApp ? "Thu hồi" : "Duyệt PRO"}</button>
          ${item.created_at ? `<button type="button" class="act-btn" data-act="receipt">Xem hóa đơn</button>` : ""}
        </div>`;
      li.querySelector('[data-act="toggle"]').addEventListener("click", () => setMember(item.email, !isApp));
      li.querySelector('[data-act="more"]')?.addEventListener("click", () => setMember(item.email, true));
      li.querySelector('[data-act="receipt"]')?.addEventListener("click", () => showReceipt(item.email));
      listEl.appendChild(li);
    });
  }

  async function setMember(email, approve) {
    const { data, error } = approve ? await sb.rpc("mf_extend_pro", { p_email: email, p_days: 30 }) : await sb.from("pro_members").delete().eq("email", email);
    if (error) { console.error(error); return showToast(approve && error.code === "PGRST202" ? "Hãy chạy supabase-setup.sql bản mới trong Supabase trước." : "Không thực hiện được, vui lòng thử lại."); }
    showToast((approve ? "✓ Đã duyệt PRO cho " + email + (data ? " đến " + viDate(data) : "") : "Đã thu hồi PRO của " + email));
    renderAdminList().catch(console.error);
  }

  async function showReceipt(email) {
    const { data } = await sb.from("pro_requests").select("receipt").eq("email", email).maybeSingle();
    if (!data?.receipt?.startsWith("data:image/")) return showToast("Không tìm thấy ảnh hóa đơn!");
    document.getElementById("qrZoomImg").src = data.receipt;
    document.getElementById("qrZoomTitle").textContent = "Hóa đơn của " + email;
    qrZoomModal.classList.remove("hidden");
  }

  const openAdminPanel = () => {
    if (!user || !isAdmin(user.email)) return showToast("Chỉ tài khoản Admin mới có quyền duyệt PRO!");
    adminModal.classList.remove("hidden");
    renderAdminList().catch(() => showToast("Không tải được danh sách."));
    renderAdminReviews().catch(() => showToast("Không tải được đánh giá."));
  };
  document.getElementById("adminHeaderBtn")?.addEventListener("click", openAdminPanel);
  document.getElementById("profileAdminBtn")?.addEventListener("click", () => { authModal.classList.add("hidden"); openAdminPanel(); });
  document.getElementById("closeAdminBtn")?.addEventListener("click", () => adminModal.classList.add("hidden"));
  document.getElementById("adminApproveDirectBtn")?.addEventListener("click", () => {
    const input = document.getElementById("adminApproveEmailInput");
    const email = normEmail(input.value);
    if (!email.includes("@")) return showToast("Nhập đúng địa chỉ Gmail của khách!");
    input.value = "";
    setMember(email, true);
  });

  // Phóng to mã QR Zalo / VPBank khi bấm vào
  document.querySelectorAll(".zoomable-qr").forEach((img) => {
    img.addEventListener("click", () => {
      document.getElementById("qrZoomImg").src = img.src;
      document.getElementById("qrZoomTitle").textContent = img.alt || "Quét mã QR";
      qrZoomModal.classList.remove("hidden");
    });
  });
  document.getElementById("closeQrZoomBtn")?.addEventListener("click", () => qrZoomModal.classList.add("hidden"));
  qrZoomModal?.addEventListener("click", (e) => { if (e.target === qrZoomModal) qrZoomModal.classList.add("hidden"); });

  // Xóa dữ liệu đăng nhập giả của bản cũ
  ["mf_current_user_v4", "mf_pro_requests_v4", "mf_pro_approved_v4"].forEach((k) => localStorage.removeItem(k));
  syncAuthUI();
  renderReviews().catch(console.error);
  // setTimeout: tránh gọi Supabase ngay bên trong callback đăng nhập (dễ bị treo)
  sb?.auth.onAuthStateChange((_event, session) => setTimeout(() => onSession(session), 0));
})();
