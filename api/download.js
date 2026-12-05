const TIKWM_ENDPOINT = "https://www.tikwm.com/api/";
const YANZ_ENDPOINT = "https://www.yanzapi.my.id/api/downloader/tiktok";

module.exports = async (req, res) => {
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "GET") {
    res.status(405).json({ status: false, message: "Method not allowed" });
    return;
  }

  const provider = String(req.query.provider || "yanz").toLowerCase();
  const url = String(req.query.url || "");
  let parsed;
  try { parsed = new URL(url); } catch {
    res.status(400).json({ status: false, message: "URL tidak valid" }); return;
  }
  if (!["tiktok.com", "www.tiktok.com", "vm.tiktok.com", "vt.tiktok.com"].includes(parsed.hostname)) {
    res.status(400).json({ status: false, message: "Hanya URL TikTok yang didukung" }); return;
  }

  try {
    let upstream;
    if (provider === "yanz") {
      // Key dikirim dari app.js sesuai permintaan pemilik proyek.
      // Karena berada di frontend, key bukan rahasia dan dapat dilihat pengunjung.
      const key = String(req.query.apikey || "");
      if (!key || key.length > 300) {
        res.status(400).json({ status: false, message: "API key YanzAPI belum diisi di app.js" }); return;
      }
      const endpoint = new URL(YANZ_ENDPOINT);
      endpoint.searchParams.set("url", url);
      endpoint.searchParams.set("apikey", key);
      upstream = await fetch(endpoint, { headers: { "Accept": "application/json" } });
    } else if (provider === "tikwm") {
      const body = new URLSearchParams({ url, hd: "1" });
      upstream = await fetch(TIKWM_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded", "Accept": "application/json" },
        body
      });
    } else {
      res.status(400).json({ status: false, message: "Provider tidak dikenal" }); return;
    }

    const raw = await upstream.text();
    let data;
    try { data = JSON.parse(raw); } catch { data = { status: false, message: "Provider mengirim respons non-JSON" }; }
    if (!upstream.ok) {
      res.status(502).json({ status: false, message: `Provider merespons HTTP ${upstream.status}`, details: data }); return;
    }
    res.status(200).json(data);
  } catch (error) {
    res.status(502).json({ status: false, message: "Tidak dapat menghubungi provider", details: error.message });
  }
};
