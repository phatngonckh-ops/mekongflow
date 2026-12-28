// Template Supabase Edge Function: sepay-webhook
// Deploy: supabase functions deploy sepay-webhook --no-verify-jwt
// Secret cần cấu hình: SEPAY_API_KEY, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY
// Sau khi cấu hình Webhook URL bên SePay trỏ tới hàm này, mỗi khi tiền vào VPBank 0911142446
// có nội dung "MFPRO <USER> <PIN>" hoặc "MFSV <USER> <PIN>", hàm sẽ tự duyệt email lên pro_members.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("Method Not Allowed", { status: 405 });
  const auth = req.headers.get("Authorization") || "";
  const apiKey = Deno.env.get("SEPAY_API_KEY") || "";
  if (apiKey && auth !== `Apikey ${apiKey}`) {
    return new Response("Unauthorized", { status: 401 });
  }

  const body = await req.json();
  const content = String(body.content || body.description || "").toUpperCase();
  const amount = Number(body.transferAmount || body.amount || 0);

  // Kiểm tra gói & số tiền tối thiểu
  const isProPay = content.includes("MFPRO") && amount >= 59000;
  const isSvPay  = content.includes("MFSV") && amount >= 29000;
  if (!isProPay && !isSvPay) {
    return Response.json({ ok: true, ignored: true });
  }

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
  );

  // Tìm yêu cầu mới nhất đang chờ trong pro_requests khớp mã MFPRO/MFSV (hoặc bảng order_codes mở rộng)
  const { data: reqs } = await supabase
    .from("pro_requests")
    .select("email, name, receipt_name, created_at")
    .order("created_at", { ascending: false })
    .limit(50);

  const matched = (reqs || []).find((r) => {
    const clean = String(r.email || "").toLowerCase().split("@")[0].replace(/[^a-z0-9]/g, "").toUpperCase().slice(0, 10);
    return clean && content.includes(clean);
  });

  if (matched) {
    await supabase.from("pro_members").upsert({ email: matched.email });
    await supabase.from("pro_requests").delete().eq("email", matched.email);
    return Response.json({ ok: true, approved: matched.email });
  }

  return Response.json({ ok: true, unmatched_content: content });
});
