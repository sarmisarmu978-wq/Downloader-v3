// RIZZ client configuration
// Paste your newly rotated YanzAPI key here. This key is visible to visitors.
const YANZ_API_KEY = "yn-le4mlm4-g0.6RmhguhVU_6aomeRPbP0N";
const $ = (s, root=document) => root.querySelector(s);
const view = $("#view");
let currentPage = "home";
let saved = JSON.parse(localStorage.getItem("rizzAnimeList") || "[]");
let lastResults = [];

async function api(path, params={}) {
  const url = new URL(path, location.origin);
  Object.entries(params).forEach(([k,v]) => url.searchParams.set(k, v));
  const res = await fetch(url);
  const data = await res.json();
  if (!res.ok || data.status === false) throw new Error(data.message || `Request failed (${res.status})`);
  return data;
}
function keyReady(){return YANZ_API_KEY && !YANZ_API_KEY.includes("PASTE_");}
function escapeHtml(v=""){return String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function setPage(page){currentPage=page;document.querySelectorAll(".nav-btn").forEach(b=>b.classList.toggle("active",b.dataset.page===page));render();}
document.querySelectorAll("[data-page]").forEach(b=>b.addEventListener("click",()=>setPage(b.dataset.page)));

function render(){
  if(currentPage==="home") return home();
  if(currentPage==="tiktok") return tiktok();
  if(currentPage==="anime") return animeLatest();
  if(currentPage==="search") return searchPage();
  if(currentPage==="list") return myList();
}
function home(){
 view.innerHTML=`<div class="section-head"><h2>Explore</h2></div><div class="grid">
 <article class="panel"><h3>⇩ TikTok Downloader</h3><p class="muted">Video, audio, thumbnail dan foto.</p><button onclick="setPage('tiktok')">Buka tool</button></article>
 <article class="panel"><h3>▣ RIZZ Anime</h3><p class="muted">Anime terbaru, pencarian, detail dan episode.</p><button onclick="setPage('anime')">Jelajahi anime</button></article></div>
 <div class="notice">Gunakan konten dan layanan streaming sesuai hak akses serta ketentuan sumbernya.</div>`;
}
function tiktok(){
 view.innerHTML=`<div class="section-head"><h2>TikTok Downloader</h2></div><div class="panel">
 <label>Link video TikTok</label><input id="tt-url" placeholder="https://www.tiktok.com/@user/video/...">
 <label>Provider</label><select id="tt-provider"><option value="yanz">YanzAPI</option><option value="tikwm">TikWM</option></select>
 <button id="tt-go">Proses link</button><div id="tt-out" class="status"></div></div>`;
 $("#tt-go").onclick=async()=>{const out=$("#tt-out");out.textContent="Memproses...";try{const provider=$("#tt-provider").value;const data=await api("/api/download",{provider,url:$("#tt-url").value.trim(),apikey:YANZ_API_KEY});out.textContent=JSON.stringify(data.result||data,null,2);}catch(e){out.textContent="Error: "+e.message;}};
}
function searchPage(){view.innerHTML=`<div class="section-head"><h2>Cari Anime</h2></div><div class="panel"><input id="anime-q" placeholder="Contoh: One Piece"><button id="anime-search">Cari</button></div><div id="anime-results" class="grid"></div>`;$("#anime-search").onclick=()=>searchAnime();}
function anime(){animeLatest();}
async function animeLatest(){
 view.innerHTML=`<div class="section-head"><h2>Anime Terbaru</h2><button id="refresh">Refresh</button></div><div id="anime-results" class="grid"><p>Memuat daftar anime...</p></div>`;
 $("#refresh").onclick=animeLatest;
 try{const data=await api("/api/anime",{action:"latest",apikey:YANZ_API_KEY});const items=data.result?.items||data.items||[];renderCards(items);}
 catch(e){$("#anime-results").innerHTML=`<div class="notice">Gagal memuat anime: ${escapeHtml(e.message)}. Periksa API key dan endpoint terbaru di api/anime.js.</div>`;}
}
async function searchAnime(){
 const q=$("#anime-q").value.trim();if(!q)return;
 $("#anime-results").innerHTML="<p>Mencari...</p>";
 try{const data=await api("/api/anime",{action:"search",q,page:1,apikey:YANZ_API_KEY});renderCards(data.result?.items||data.items||[]);}
 catch(e){$("#anime-results").innerHTML=`<p class="notice">${escapeHtml(e.message)}</p>`;}
}
function renderCards(items){
 lastResults=items;
 const root=$("#anime-results");if(!root)return;
 if(!items.length){root.innerHTML="<p>Tidak ada hasil.</p>";return;}
 root.innerHTML=items.map((x,i)=>`<article class="anime-card" data-index="${i}"><img loading="lazy" src="${escapeHtml(x.poster||"")}" alt=""><div class="meta"><h3>${escapeHtml(x.title||x.episode_title||"Anime")}</h3><div class="muted">${escapeHtml(x.episode||x.status||"Anime")}</div></div></article>`).join("");
 root.querySelectorAll(".anime-card").forEach(card=>card.onclick=()=>openDetail(items[Number(card.dataset.index)]));
}
async function openDetail(item){
 const slug=item.slug||"";
 if(item.kind==="episode" || /episode/i.test(slug)){return openEpisode(slug,item.title||item.episode_title||"Episode");}
 view.innerHTML=`<div class="section-head"><button id="back">← Kembali</button><h2>Detail Anime</h2></div><div id="detail"><p>Memuat detail...</p></div>`;
 $("#back").onclick=animeLatest;
 try{const data=await api("/api/anime",{action:"detail",slug,apikey:YANZ_API_KEY});const r=data.result||data;const episodes=r.episodes||r.episode_list||[];
 $("#detail").innerHTML=`<div class="panel"><div class="detail">${r.poster?`<img class="poster" src="${escapeHtml(r.poster)}">`:""}<div><h2>${escapeHtml(r.title||item.title)}</h2><p class="muted">${escapeHtml(r.status||"")} ${escapeHtml(r.type||"")}</p><button id="save-anime">☆ Simpan</button></div></div><p>${escapeHtml(r.synopsis||r.description||"")}</p></div><h3>Daftar Episode</h3><div id="episodes"></div>`;
 $("#save-anime").onclick=()=>saveAnime({title:r.title||item.title,slug,poster:r.poster||item.poster});
 $("#episodes").innerHTML=episodes.map((ep,i)=>`<div class="episode"><span>${escapeHtml(ep.title||ep.episode_title||ep.name||"Episode "+(i+1))}</span><button data-ep="${i}">Nonton</button></div>`).join("")||"<p>Daftar episode tidak tersedia dari respons API.</p>";
 $("#episodes").querySelectorAll("button").forEach(b=>b.onclick=()=>openEpisode(episodes[Number(b.dataset.ep)].slug||episodes[Number(b.dataset.ep)].url_slug,episodes[Number(b.dataset.ep)].title||"Episode"));
 }catch(e){$("#detail").innerHTML=`<div class="notice">Gagal mengambil detail: ${escapeHtml(e.message)}</div>`;}
}
async function openEpisode(slug,title){
 view.innerHTML=`<div class="section-head"><button id="ep-back">← Kembali</button><h2>${escapeHtml(title)}</h2></div><div class="panel"><p>Memuat episode...</p></div>`;
 $("#ep-back").onclick=animeLatest;
 try{const data=await api("/api/anime",{action:"episode",slug,apikey:YANZ_API_KEY});const r=data.result||data;
 const servers=r.servers||r.server_list||[];
 const options=servers.map((s,i)=>`<option value="${i+1}">${escapeHtml(s.name||"Server "+(i+1))}</option>`).join("");
 view.innerHTML=`<div class="section-head"><button id="ep-back">← Kembali</button><h2>${escapeHtml(title)}</h2></div><div class="panel"><div id="player-wrap"></div><label>Server player</label><select id="server">${options||'<option value="1">Server 1</option><option value="2">Server 2</option><option value="3">Server 3</option>'}</select><button id="load-player">Muat player</button><div class="notice">Jika player tidak dapat diputar, kemungkinan server sumber sedang tidak tersedia atau menolak embed.</div></div>`;
 $("#ep-back").onclick=animeLatest;
 const load=()=>{$("#player-wrap").innerHTML=`<iframe allowfullscreen referrerpolicy="no-referrer" src="/api/anime?action=embed&slug=${encodeURIComponent(slug)}&server=${$("#server").value}&apikey=${encodeURIComponent(YANZ_API_KEY)}"></iframe>`;};
 $("#load-player").onclick=load;load();
 }catch(e){view.innerHTML+=`<div class="notice">Gagal memuat episode: ${escapeHtml(e.message)}</div>`;}
}
function saveAnime(item){if(!saved.some(x=>x.slug===item.slug)){saved.push(item);localStorage.setItem("rizzAnimeList",JSON.stringify(saved));}alert("Disimpan ke My List.");}
function myList(){view.innerHTML=`<div class="section-head"><h2>My List</h2></div><div class="grid">${saved.map((x,i)=>`<article class="anime-card" data-index="${i}"><img src="${escapeHtml(x.poster||"")}" alt=""><div class="meta"><h3>${escapeHtml(x.title)}</h3></div></article>`).join("")||"<p>Belum ada anime tersimpan.</p>"}</div>`;view.querySelectorAll(".anime-card").forEach(c=>c.onclick=()=>openDetail(saved[Number(c.dataset.index)]));}
