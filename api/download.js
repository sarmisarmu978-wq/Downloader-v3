// Minimal YanzAPI/TikWM proxy. Replace TikWM behavior as needed for your provider contract.
module.exports = async (req, res) => {
  const { provider = "yanz", url, apikey } = req.query || {};
  if (!url) return res.status(400).json({status:false,message:"URL TikTok wajib diisi"});
  try {
    if (provider === "yanz") {
      if (!apikey) return res.status(400).json({status:false,message:"Isi YANZ_API_KEY di app.js"});
      const target = new URL("https://www.yanzapi.my.id/api/downloader/tiktok");
      target.searchParams.set("url",url); target.searchParams.set("apikey",apikey);
      const r = await fetch(target);
      return res.status(r.status).send(await r.text());
    }
    const body = new URLSearchParams({url,hd:"1"});
    const r = await fetch("https://www.tikwm.com/api/",{method:"POST",headers:{"content-type":"application/x-www-form-urlencoded"},body});
    return res.status(r.status).send(await r.text());
  } catch(e) { return res.status(502).json({status:false,message:e.message}); }
};