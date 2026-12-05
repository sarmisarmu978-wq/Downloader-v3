const $ = (id) => document.getElementById(id);

// Tempel API key YanzAPI BARU milikmu di sini.
// Key akan terlihat oleh siapa pun yang membuka source JavaScript website.
const YANZ_API_KEY = "yn-le4mlm4-g0.6RmhguhVU_6aomeRPbP0N";

let current = null;

function setStatus(message, type="") {
  $("status").textContent = message;
  $("status").className = `status ${type}`;
}
function safeUrl(value) {
  try { const u = new URL(value); return ["https:","http:"].includes(u.protocol) ? u.href : ""; }
  catch { return ""; }
}
function addDownload(label, url, detail="") {
  const clean = safeUrl(url);
  if (!clean) return;
  const row = document.createElement("div");
  row.className = "download-item";
  const info = document.createElement("div");
  const strong = document.createElement("strong"); strong.textContent = label;
  const small = document.createElement("small"); small.textContent = detail;
  info.append(strong, small);
  const button = document.createElement("button");
  button.className = "btn btn-dark"; button.type = "button"; button.textContent = "UNDUH ↓";
  button.addEventListener("click", () => downloadFile(clean, label));
  row.append(info, button); $("downloads").append(row);
}
async function downloadFile(url, name) {
  // Open the original media URL directly; CDN hosts may enforce their own download behavior.
  const a = document.createElement("a"); a.href = url; a.target = "_blank"; a.rel = "noopener";
  a.download = name.toLowerCase().replace(/[^a-z0-9]+/g,"-");
  document.body.append(a); a.click(); a.remove();
}
function clearResult() {
  $("result").classList.add("hidden"); $("downloads").replaceChildren(); $("photoGallery").replaceChildren();
  ["thumbnail","videoPreview","avatar"].forEach(id => { $(id).classList.add("hidden"); $(id).removeAttribute("src"); });
}
function render(data) {
  current = data;
  const r = data.result || data.data || data;
  $("result").classList.remove("hidden");
  $("author").textContent = r.author_name || r.author || r.author?.nickname || "TikTok creator";
  $("title").textContent = r.title || r.desc || "TikTok media";
  $("music").textContent = r.music_title || r.music || "";
  $("mediaType").textContent = (r.type || "media").toUpperCase();

  const avatar = safeUrl(r.author_avatar || r.author?.avatar);
  if (avatar) { $("avatar").src = avatar; $("avatar").classList.remove("hidden"); }
  const thumb = safeUrl(r.thumbnail || r.cover);
  if (thumb) { $("thumbnail").src = thumb; $("thumbnail").classList.remove("hidden"); }
  const gallery = Array.isArray(r.images) ? r.images : [];
  gallery.forEach((item, i) => {
    const url = safeUrl(typeof item === "string" ? item : item.url || item.src);
    if (!url) return;
    const img = document.createElement("img"); img.src = url; img.alt = `Foto ${i+1}`;
    $("photoGallery").append(img); addDownload(`FOTO ${i+1}`, url, "Gambar slideshow");
  });

  const video = safeUrl(r.video || r.play || r.hdplay);
  if (video && (r.type === "video" || !gallery.length)) {
    $("videoPreview").src = video; $("videoPreview").classList.remove("hidden");
  }
  $("stats").replaceChildren();
  const stats = r.stats || r;
  [["VIEWS",stats.views],["LIKES",stats.likes],["COMMENTS",stats.comments],["SHARES",stats.shares]].forEach(([k,v])=>{
    if (v !== undefined && v !== null) { const el=document.createElement("span");el.className="stat";el.textContent=`${k} · ${Number(v).toLocaleString("id-ID")}`;$("stats").append(el); }
  });

  $("downloads").replaceChildren();
  const media = Array.isArray(r.media) ? r.media : [];
  const videos = media.filter(x => x.type === "video");
  const audios = media.filter(x => x.type === "audio");
  videos.forEach((x,i)=>addDownload(`VIDEO ${String(x.quality || `OPSI ${i+1}`).toUpperCase()}`,x.url,`Format MP4 · ${x.quality || "kualitas tersedia"}`));
  if (!videos.length && video) addDownload("VIDEO",video,"Video TikTok");
  const audio = safeUrl(r.audio) || safeUrl(audios[0]?.url) || safeUrl(r.music);
  if (audio) addDownload("AUDIO / MP3",audio,"Audio dari konten");
  if (thumb) addDownload("THUMBNAIL",thumb,"Cover video");
  if (avatar) addDownload("FOTO PROFIL",avatar,"Avatar kreator");
  if (!gallery.length && !videos.length && !video && !audio) {
    const fallback = safeUrl(r.url);
    if (fallback) addDownload("MEDIA",fallback,"File media");
  }
  $("copyCaption").onclick = async () => {
    try { await navigator.clipboard.writeText(r.title || r.desc || ""); setStatus("Judul berhasil disalin.","ok"); }
    catch { setStatus("Clipboard tidak tersedia di browser ini.","error"); }
  };
  $("downloadThumb").onclick = () => thumb ? downloadFile(thumb,"thumbnail") : setStatus("Thumbnail tidak tersedia.","error");
  $("downloadAvatar").onclick = () => avatar ? downloadFile(avatar,"foto-profil") : setStatus("Foto profil tidak tersedia.","error");
  $("result").scrollIntoView({behavior:"smooth",block:"start"});
}
async function processUrl() {
  const url = $("urlInput").value.trim();
  if (!/^https?:\/\/(www\.)?(vm\.tiktok\.com|vt\.tiktok\.com|tiktok\.com)\//i.test(url)) {
    setStatus("Masukkan URL TikTok yang valid.","error"); return;
  }
  $("fetchBtn").disabled = true; $("fetchBtn").textContent = "MEMPROSES…";
  clearResult(); setStatus("Menghubungi provider API…");
  try {
    const provider = $("provider").value;
    const endpoint = new URL("/api/download", window.location.origin);
    endpoint.searchParams.set("provider", provider);
    endpoint.searchParams.set("url", url);

    if (provider === "yanz") {
      if (!YANZ_API_KEY || YANZ_API_KEY === "PASTE_YANZ_API_KEY_HERE") {
        throw new Error("Isi API key YanzAPI terlebih dahulu di bagian atas file app.js.");
      }
      endpoint.searchParams.set("apikey", YANZ_API_KEY);
    }

    const response = await fetch(endpoint);
    const json = await response.json();
    if (!response.ok || json.status === false || json.success === false) throw new Error(json.message || json.msg || "Provider gagal memproses tautan.");
    const payload = json.result || json.data || json;
    if (!payload || (!payload.video && !payload.media && !payload.images && !payload.play && !payload.thumbnail && !payload.cover)) {
      throw new Error("Respons API tidak berisi media yang dikenali.");
    }
    render(json); setStatus("Media berhasil ditemukan. Pilih opsi unduhan di bawah.","ok");
  } catch (err) { setStatus(err.message || "Terjadi kesalahan saat memproses URL.","error"); }
  finally { $("fetchBtn").disabled = false; $("fetchBtn").textContent = "PROSES →"; }
}
$("fetchBtn").addEventListener("click",processUrl);
$("urlInput").addEventListener("keydown",e=>{if(e.key==="Enter")processUrl();});
$("pasteBtn").addEventListener("click",async()=>{try{$("urlInput").value=await navigator.clipboard.readText();setStatus("Tautan ditempel.");}catch{setStatus("Izinkan akses clipboard atau tempel tautan secara manual.","error");}});
