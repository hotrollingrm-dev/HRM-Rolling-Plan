// ปกแผนการรีด: ข้อมูลกลาง (RM/FM ↔ PF) — เก็บใน Supabase ผ่านฟังก์ชัน rollplan_get / rollplan_put
// โปรโตคอลตามโปรแกรมปก: GET → {rev,data} (304 ถ้า rev ไม่เปลี่ยน) · PUT {rev,data} → 200 {rev,data,ok} หรือ 409 {rev,data}
const SB_URL = process.env.SB_URL || "https://jgkvontwkrzqfkicziqp.supabase.co";
const SB_KEY = process.env.SB_KEY || "sb_publishable_5-HLC_EK_px6F3uz6J178Q_a6d8dUoK";

async function rpc(fn, args) {
  const r = await fetch(`${SB_URL}/rest/v1/rpc/${fn}`, {
    method: "POST",
    headers: { apikey: SB_KEY, "Content-Type": "application/json" },
    body: JSON.stringify(args),
  });
  const text = await r.text();
  if (!r.ok) { const e = new Error(text); e.status = /forbidden|42501/.test(text) ? 403 : 502; e.up = r.status; throw e; }
  return JSON.parse(text);
}

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  const key = req.headers["x-plan-key"] || "";
  try {
    if (req.method === "GET") {
      const out = await rpc("rollplan_get", { p_key: key });
      const inm = (req.headers["if-none-match"] || "").replace(/"/g, "");
      if (inm && out.rev && inm === out.rev) { res.statusCode = 304; return res.end(); }
      return res.status(200).json(out);
    }
    if (req.method === "PUT") {
      let body = req.body;
      if (typeof body === "string") body = JSON.parse(body || "{}");
      if (!body || typeof body !== "object") return res.status(400).json({ error: "bad body" });
      const out = await rpc("rollplan_put", { p_key: key, p_rev: body.rev || "", p_data: body.data ?? null });
      if (out.conflict) return res.status(409).json({ rev: out.rev, data: out.data });
      return res.status(200).json(out);
    }
    res.setHeader("Allow", "GET, PUT");
    return res.status(405).end();
  } catch (e) {
    return res.status(e.status || 500).json({ error: e.status === 403 ? "forbidden" : "server", up: e.up || 0, m: String(e.message).slice(0, 200) });
  }
};
