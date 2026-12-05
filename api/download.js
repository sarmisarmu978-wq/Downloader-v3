// TikTok downloader proxy. Set YANZ_API_KEY in Vercel Environment Variables.
module.exports = async (req, res) => {
  const { provider = "yanz", url } = req.query || {};
  if (!url) return res.status(400).json({status:false,message:"URL TikTok wajib diisi."});
  let parsed;
  try {
    parsed = new URL(url);
    if (!["tiktok.com","www.tiktok.com","vm.tiktok.com","vt.tiktok.com"].includes(parsed.hostname))
      return res.status(400).json({status:false,message:"URL harus berasal dari TikTok."});
  } catch { return res.status(400).json({status:false,message:"Format URL tidak valid."}); }

  try {
    let upstream;
    if (provider === "yanz") {
      const key = process.env.YANZ_API_KEY;
      if (!key) return res.status(500).json({status:false,message:"YANZ_API_KEY belum dipasang di Vercel Environment Variables."});
      const target = new URL("https://www.yanzapi.my.id/api/downloader/tiktok");
      target.searchParams.set("url",parsed.href);
      target.searchParams.set("apikey",key);
      upstream = await fetch(target,{headers:{"Accept":"application/json"}});
    } else if (provider === "tikwm") {
      upstream = await fetch("https://www.tikwm.com/api/",{
        method:"POST",
        headers:{"content-type":"application/x-www-form-urlencoded","accept":"application/json"},
        body:new URLSearchParams({url:parsed.href,hd:"1"})
      });
    } else return res.status(400).json({status:false,message:"Provider tidak dikenal."});

    const raw = await upstream.text();
    let data;
    try { data = raw ? JSON.parse(raw) : {}; }
    catch { return res.status(502).json({status:false,message:"Provider mengirim respons yang bukan JSON."}); }
    if (upstream.status === 429)
      return res.status(429).json({status:false,message:"Provider membatasi request (429). Tunggu sebentar sebelum mencoba lagi.",provider});
    if (!upstream.ok)
      return res.status(upstream.status).json({status:false,message:data.message || data.msg || `Provider gagal (HTTP ${upstream.status}).`});
    return res.status(200).json(data);
  } catch(e) {
    return res.status(502).json({status:false,message:"Tidak dapat menghubungi provider: "+e.message});
  }
};
                                                                                  
