// ปกแผนการรีด: ข้อมูลกลาง (RM/FM ↔ PF) — ส่งต่อไป Supabase edge function "rollplan" (ตรวจรหัสทีมใน SQL)
// โปรโตคอลตามโปรแกรมปก: GET → {rev,data} (304 ถ้า rev ไม่เปลี่ยน) · PUT {rev,data} → 200 {rev,data,ok} หรือ 409 {rev,data}
const FN = process.env.ROLLPLAN_FN || "https://jgkvontwkrzqfkicziqp.supabase.co/functions/v1/rollplan";

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  const key = req.headers["x-plan-key"] || (req.query && req.query.k) || "";
  if (req.method !== "GET" && req.method !== "PUT") { res.setHeader("Allow", "GET, PUT"); return res.status(405).end(); }
  try {
    let body;
    if (req.method === "PUT") {
      body = req.body;
      if (typeof body === "string") body = JSON.parse(body || "{}");
      if (!body || typeof body !== "object") return res.status(400).json({ error: "bad body" });
    }
    const r = await fetch(FN, {
      method: req.method,
      headers: { "x-plan-key": key, "Content-Type": "application/json" },
      body: body ? JSON.stringify({ rev: body.rev || "", data: body.data ?? null }) : undefined,
    });
    const out = await r.json();
    if (!r.ok) return res.status(r.status === 403 ? 403 : 502).json({ error: out.error || "server" });
    if (req.method === "GET") {
      const inm = (req.headers["if-none-match"] || "").replace(/"/g, "");
      if (inm && out.rev && inm === out.rev) { res.statusCode = 304; return res.end(); }
      return res.status(200).json({ rev: out.rev, data: out.data });
    }
    if (out.conflict) return res.status(409).json({ rev: out.rev, data: out.data });
    return res.status(200).json(out);
  } catch (e) {
    return res.status(502).json({ error: "server" });
  }
};
