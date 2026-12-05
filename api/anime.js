// Vercel serverless proxy for YanzAPI anime endpoints.
const BASE = "https://www.yanzapi.my.id/api/anime";
module.exports = async (req, res) => {
  const { action, apikey, q, page = "1", slug, server = "1" } = req.query || {};
  if (!apikey) return res.status(400).json({ status:false, message:"API key belum diisi di app.js" });
  const routes = {
    latest: `${BASE}/latest`,
    search: `${BASE}/search`,
    detail: `${BASE}/detail`,
    episode: `${BASE}/episode`,
    embed: `${BASE}/embed`
  };
  if (!routes[action]) return res.status(400).json({status:false,message:"Action tidak dikenal"});
  const target = new URL(routes[action]);
  target.searchParams.set("apikey", apikey);
  if (action === "search") { if (!q) return res.status(400).json({status:false,message:"Query pencarian wajib diisi"}); target.searchParams.set("q",q); target.searchParams.set("page",page); }
  if (["detail","episode","embed"].includes(action)) { if (!slug) return res.status(400).json({status:false,message:"Slug wajib diisi"}); target.searchParams.set("slug",slug); }
  if (action === "embed") target.searchParams.set("server",server);
  try {
    const upstream = await fetch(target.toString(), { headers: { "accept":"application/json" } });
    const body = await upstream.text();
    res.setHeader("Content-Type", upstream.headers.get("content-type") || "application/json");
    res.setHeader("Cache-Control","s-maxage=60, stale-while-revalidate=300");
    return res.status(upstream.status).send(body);
  } catch (e) { return res.status(502).json({status:false,message:"YanzAPI tidak dapat dihubungi",detail:e.message}); }
};