// Supabase Edge Function: sepay-webhook – tự duyệt PRO khi tiền vào VPBank
// Chạy supabase-setup.sql bản mới TRƯỚC, vì hàm này cần cột expires_at và hàm mf_pro_paid.
// Dán toàn bộ file này vào Supabase > Edge Functions > sepay-webhook > Code rồi bấm Deploy.
// "Verify JWT" phải TẮT. Secret cần có: SEPAY_API_KEY (SUPABASE_URL và SUPABASE_SERVICE_ROLE_KEY có sẵn).
//
// MFPRO <4 số> <GMAIL> từ 59.000đ: duyệt ngay 30 ngày (còn hạn thì cộng tiếp), khách không cần tải hóa đơn.
// MFSV (gói Student): không tự duyệt, vì admin phải xem thẻ sinh viên trước rồi bấm duyệt trong bảng Duyệt PRO.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

// 4 số kiểm tra, phải tính giống hệt payPin trong cloud.js
const payPin = (email: string, prefix: string) => {
  const src = email + ":" + prefix;
  let h = 0;
  for (let i = 0; i < src.length; i++) h = ((h * 31) + src.charCodeAt(i)) % 9000;
  return String(1000 + h);
};
// Mỗi ngân hàng ghi khoảng trắng, chữ hoa/thường mỗi khác nên chỉ so chữ và số
const squash = (s: string) => s.toUpperCase().replace(/[^A-Z0-9]/g, "");
// SePay chỉ tính là thành công khi nhận đúng nội dung này
const done = (note: string) => { console.log(note); return Response.json({ success: true }); };

// Tìm chủ giao dịch. Ngân hàng hay cắt phần cuối (khoảng 40 ký tự) rồi chèn thêm chữ của họ, nên so từ đầu tới chỗ còn giống:
// - mã mới "MFPRO 1234 GMAIL": đủ 4 số và ít nhất 8 ký tự đầu của Gmail
// - mã cũ  "MFPRO GMAIL 1234": đủ cả Gmail, 4 số cuối có thể đã bị cắt
// Hai Gmail giống nhau như nhau thì không tự duyệt.
const samePrefix = (a: string, b: string) => { let n = 0; while (n < a.length && a[n] === b[n]) n++; return n; };
const findPayer = (paid: string, emails: string[]) => {
  const tail = paid.slice(paid.indexOf("MFPRO") + 5);
  let best = 0, found: string[] = [];
  for (const email of emails) {
    const mail = squash(email), pin = payPin(email, "MFPRO");
    const isNew = samePrefix(pin + mail, tail), isOld = samePrefix(mail + pin, tail);
    const score = isNew >= 4 + Math.min(8, mail.length) ? isNew : isOld >= mail.length ? isOld : 0;
    if (score > best) { best = score; found = [email]; } else if (score && score === best) found.push(email);
  }
  return found.length === 1 ? found[0] : undefined;
};

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("Method Not Allowed", { status: 405 });
  const apiKey = Deno.env.get("SEPAY_API_KEY") || "";
  if (!apiKey) return new Response("Missing SEPAY_API_KEY", { status: 500 }); // thiếu khóa thì không nhận ai cả
  if (req.headers.get("Authorization") !== `Apikey ${apiKey}`) return new Response("Unauthorized", { status: 401 });

  const body = await req.json().catch(() => ({}));
  if (body.transferType && body.transferType !== "in") return done("Bỏ qua: không phải tiền vào");
  const paid = squash(String(body.content || body.description || ""));
  const amount = Number(body.transferAmount || 0);
  if (paid.includes("MFSV")) return done(`Gói Student, cần xem thẻ sinh viên rồi duyệt tay: giao dịch ${body.id}`);
  if (!paid.includes("MFPRO") || amount < 59000) return done(`Bỏ qua: giao dịch ${body.id} không phải mua gói PRO hoặc thiếu tiền`);

  const txId = String(body.id || body.referenceCode || "");
  if (!txId) return done("Thiếu mã giao dịch, cần duyệt tay");

  const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

  try {
    // Tìm trong mọi tài khoản đã đăng nhập, vì tiền thường vào trước khi khách kịp gửi hóa đơn
    const emails: string[] = [];
    for (let page = 1; ; page++) {
      const { data, error } = await supabase.auth.admin.listUsers({ page, perPage: 1000 });
      if (error) throw error;
      data.users.forEach((u) => { if (u.email) emails.push(u.email.trim().toLowerCase()); });
      if (data.users.length < 1000) break;
    }
    const email = findPayer(paid, emails);
    if (!email) return done(`Chưa khớp Gmail nào, cần duyệt tay: giao dịch ${body.id}`);

    // Cộng 30 ngày; cùng một giao dịch gửi lại thì không cộng thêm
    const paidUp = await supabase.rpc("mf_pro_paid", { p_tx: txId, p_email: email, p_amount: amount });
    if (paidUp.error) throw paidUp.error;
    if (!paidUp.data) return done(`Giao dịch ${txId} đã được cộng trước đó`);
    const del = await supabase.from("pro_requests").delete().eq("email", email);
    if (del.error) console.error("Đã duyệt nhưng chưa xóa được yêu cầu cũ", del.error);
    return done(`Đã duyệt ${email}`);
  } catch (e) {
    console.error(e);
    return new Response("Server error", { status: 500 }); // báo lỗi để SePay tự gửi lại
  }
});
