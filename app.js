/* ============================================================
   Ram Varma — combined portfolio · content + UI
   (3D scene lives in scene.js and listens to the "section" events)
   ============================================================ */
(() => {
"use strict";
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const canHover = matchMedia("(hover: hover)").matches;

/* ------------------------------------------------------------------ data */
const clients = ["Amrita ENT Head & Neck Hospital", "Dr Greeshma Pulluri", "Blume Dental", "Blume Health", "IZZAVIBE Media", "Basuri Production, London", "Little Ville Preschool", "Phovix Film & Studio", "Cracku", "Money With Kishore", "Wok Unit · Dubai WTC"];

// every video from both sites
const videos = [
  { src: "ads/meta-ads-services", title: "All Services", cat: "Meta ads reel", tag: "ads" },
  { src: "ads/performance-marketing", title: "Performance Marketing", cat: "Marketing reel", tag: "ads" },
  { src: "ads/advertisements-reel", title: "Advertisements", cat: "Ad reel", tag: "ads" },
  { src: "reels/lipstick", title: "Lipstick showcase", cat: "Beauty · AI UGC", tag: "ai" },
  { src: "reels/nasal", title: "Nasal spray", cat: "Healthcare · AI UGC", tag: "ai" },
  { src: "reels/gelmask", title: "Collagen gel mask", cat: "Skincare · AI UGC", tag: "ai" },
  { src: "videos/kiran-trailer", title: "Kiran Abbavaram × Honest Townhall — trailer cut", cat: "YouTube · multicam, motion & sound", tag: "long", wide: true },
  { src: "ads/events-reel", title: "Events", cat: "Brand film", tag: "brand" },
  { src: "ads/carousel-composition", title: "Carousel composition", cat: "Brand · composition", tag: "brand" },
  { src: "videos/momentum", title: "Eye infection explainer", cat: "Healthcare · 2D motion", tag: "motion" },
  { src: "reels/ai-scholarship", title: "AI scholarship explainer", cat: "Education · motion graphics", tag: "motion" },
  { src: "ads/lion-logo-animation", title: "Lion mark", cat: "Logo animation", tag: "motion" },
  { src: "videos/insta", title: "Kinetic typography edit", cat: "Instagram · motion text & grade", tag: "long", wide: true },
  { src: "ads/assignment-reel", title: "Assignment", cat: "Showreel cut", tag: "brand" },
];
const videoFilters = [["all", "All"], ["ads", "Advertising"], ["ai", "AI UGC"], ["brand", "Brand & events"], ["motion", "Motion graphics"], ["long", "Long-form & YouTube"]];

const work = (folder, n, extra) => ({ slides: Array.from({ length: n }, (_, i) => `assets/work/${folder}/${i + 1}.jpg`), thumbs: Array.from({ length: n }, (_, i) => `assets/work/${folder}/${i + 1}_t.jpg`), ...extra });
const keyArt = ["boat-ad-poster", "peddi-poster", "gattamaneni-samrat-poster", "little-ville-rakhi", "podcast-thumbnail", "prabhas-hits-thumbnail"];
const projects = [
  work("ent", 8, { title: "Snoring & ENT awareness", client: "Amrita ENT Head & Neck Hospital", type: "post" }),
  work("dental", 6, { title: "Meet the 32 Heroes", client: "Blume Dental", type: "carousel" }),
  { title: "Campaign posters & key art", client: "boAt · Peddi · Little Ville · film tributes", type: "poster",
    slides: keyArt.map(k => `assets/key-art/${k}.jpg`), thumbs: keyArt.map(k => `assets/key-art/${k}_t.jpg`) },
  work("speech-and-language-assessment-carousel", 6, { title: "7 signs your child may need a speech assessment", client: "Amrita ENT Head & Neck Hospital", type: "carousel" }),
  work("screen-time-and-speech-development-carousel", 5, { title: "Screen time & speech development", client: "Amrita ENT Head & Neck Hospital", type: "carousel" }),
  work("banners", 4, { title: "Advanced ENT Care banners", client: "Amrita ENT Head & Neck Hospital", type: "banner", wide: true }),
  work("audiometry-hearing-assessment", 6, { title: "Everyday activities that encourage communication", client: "Hearing & speech care", type: "carousel" }),
  work("opthomology-insta-posts", 4, { title: "Tired eyes? Eye-care posts", client: "Ophthalmology clinic", type: "post" }),
  work("thumbnails", 3, { title: "Posters & YouTube thumbnails", client: "Sports, film promo & YouTube", type: "poster" }),
];
const workFilters = [["all", "All"], ["carousel", "Carousels"], ["post", "Posts"], ["banner", "Banners"], ["poster", "Posters & thumbnails"]];

const pipeline = [
  { t: "Brief, research & script", d: "I break the brief down, research the topic and draft hooks, scripts and shot lists — then rewrite them in my own voice for Telugu, Hindi or English audiences.", tools: [["ChatGPT", 1], ["Claude", 1], ["Google Docs"]] },
  { t: "Generate shots & visuals", d: "AI UGC product reels, cinematic B-roll, camera moves and key art — generated, then picked frame by frame for what actually fits the story.", tools: [["Higgsfield", 1], ["Google Flow", 1], ["AI image generation", 1], ["Photoshop"]] },
  { t: "Edit, pace & sound", d: "Selects, pacing, kinetic type, motion graphics and sound design — the part no model does for you. Retention data decides where every cut lands.", tools: [["Premiere Pro"], ["After Effects"], ["CapCut"], ["Python retention analysis"]] },
  { t: "Grade, design & deliver", d: "Colour grade, thumbnails and carousels, then platform-ready exports and review rounds over Frame.io — on agency turnaround times.", tools: [["DaVinci Resolve"], ["Illustrator"], ["Lightroom"], ["Frame.io"]] },
];
const aiTools = [
  { name: "ChatGPT", mark: "GPT", c: "#10a37f", role: "Ideas & hooks", d: "Brainstorming angles, scroll-stopping hooks, captions and quick script variations for ads and reels." },
  { name: "Claude", mark: "CL", c: "#d97757", role: "Scripts & code", d: "Long-form explainer scripts, research summaries, Telugu–English rewrites — and the Python and code behind this site." },
  { name: "Higgsfield", mark: "HF", c: "#c6ff3d", role: "AI UGC & motion", d: "AI UGC product reels and cinematic camera moves for beauty, skincare and healthcare brands." },
  { name: "Google Flow", mark: "FL", c: "#4f8df7", role: "AI filmmaking", d: "Generating and extending cinematic shots and scenes, then cutting them into finished stories." },
];

const timeline = [
  { role: "Video Editor", org: "Blume Health, Hyderabad", tag: "Full-time", when: "Sep 2026 — Now", now: true, d: "Doctor-focused educational reels and AI video content for healthcare communication." },
  { role: "Freelance Video Editor", org: "Basuri Production / Events, London", tag: "Remote", when: "2026 — Now", now: true, d: "Event and production edits for a London house, with footage handoff and revisions across time zones." },
  { role: "Video Editor", org: "IZZAVIBE Digital Media, Hyderabad", tag: "Agency", when: "2025 — 2026", d: "Performance-marketing videos, paid-social ad creatives and multi-format campaigns — selects, pacing, sound, colour and platform exports." },
  { role: "Freelance Editor & Media Professional", org: "Phovix Film and Studio", tag: "Freelance", when: "Ongoing", now: true, d: "Edits for creators on YouTube, Instagram and TikTok plus corporate clients: multicam sync, audio clean-up, colour matching and grading." },
  { role: "Video Editor", org: "Little Ville Preschool, Bangalore", tag: "Freelance", when: "Ongoing", d: "Promotional and social content, including seasonal and festival campaign creative." },
  { role: "Chef & Event Operations", org: "Wok Unit — London & Dubai World Trade Centre", when: "2022 — 2025", d: "High-volume kitchens and operations for Formula 1 Grands Prix and royal weddings. Designed menus and shot restaurant content — where the editor's eye started." },
];
const skills = [
  { h: "Video", t: ["Premiere Pro", "After Effects", "DaVinci Resolve", "Final Cut Pro", "CapCut", "Frame.io", "Motion graphics", "Kinetic typography", "Colour grading", "Sound design", "Multicam"] },
  { h: "Design", t: ["Photoshop", "Illustrator", "Lightroom", "Social carousels", "Hospital banners", "Posters & thumbnails", "Storyboarding"] },
  { h: "AI & code", t: ["ChatGPT", "Claude", "Higgsfield", "Google Flow", "AI image generation", "Python", "HTML / CSS / JS", "Blender", "Git / GitHub"], ai: ["ChatGPT", "Claude", "Higgsfield", "Google Flow", "AI image generation"] },
];

const igPages = [
  { handle: "amrita.ent_hospital", name: "Amrita ENT Head & Neck Hospital", followers: "2.9K followers" },
  { handle: "drgreeshma_ent", name: "Dr Greeshma Pulluri, ENT surgeon", followers: "5.3K followers" },
  { handle: "_blume.dental", name: "Blume Dental", followers: "Since launch" },
  { handle: "blume.health_", name: "Blume Health Hospital", followers: "Since launch" },
];
const igReels = [
  { code: "De9XoQMio2j", title: "A new tooth in 24 hours", page: "Blume Dental", views: "6.5K" },
  { code: "DfPfGmHhuT7", title: "Cochlear implants with Nucleus SmartNav", page: "Dr Greeshma × Cochlear", views: "5.9K" },
  { code: "De4YGpZvKPR", title: "Navigation-guided sinus surgery", page: "Dr Greeshma Pulluri", views: "4.5K" },
  { code: "DfBy1xMORTR", title: "Blocked nose? Nasal spray overuse", page: "Amrita ENT", views: "2.5K" },
  { code: "De9dgQLNG7s", title: "Success story: coblation adenoidectomy", page: "Dr Greeshma × Amrita ENT", views: "2.1K" },
  { code: "DfAMFCUM7Sw", title: "Stuttering is not a weakness", page: "Amrita ENT", views: "1.8K" },
  { code: "DfUoszziDLM", title: "Braces or aligners?", page: "Blume Dental", views: "1.2K" },
  { code: "DdwFfo4IDdi", title: "Stop DIY teeth whitening", page: "Blume Dental × Blume Health", views: "800" },
];
const ytChannels = [
  { handle: "moneywithkishore", name: "Money With Kishore", about: "Telugu personal finance · editing, motion graphics, thumbnails",
    videos: [{ id: "G9uWnmF1K7c", title: "AutoPay Mandate అంటే ఏంటి? ₹1 UPI Scam నిజం", note: "8:44 · UPI scam explainer" }, { id: "UCYP118WJSw", title: "పెళ్లి సీజన్ లో బంగారం ధరలు ఎందుకు ఊగిసలాడుతున్నాయి", note: "7:37 · Gold price explained" }],
    shorts: [{ id: "Rz6eBXFCwOU", title: "Petrol Bunk Scam: 4 జాగ్రత్తలు" }, { id: "HG4o8OTpWBY", title: "మంచి షేర్‌ను గుర్తించే సీక్రెట్ లెక్క" }, { id: "2N2ouX2iYQQ", title: "మీ పేరు మీద డబ్బు ఉంది… కానీ మీకే తెలియదు!" }, { id: "3KwNKbXTHuM", title: "Oracle of Omaha: Warren Buffett story" }, { id: "7gWWgmaKeC4", title: "How to Save Money: ₹20 ని 4 భాగాలు చేయండి" }, { id: "7UxDcBj1xHs", title: "స్టాక్ మార్కెట్ టిప్స్: ఈ AI ట్రిక్ వాడండి" }] },
  { handle: "ChintuTVTelugu", name: "Chintu TV Telugu", about: "My kids' channel · AI animation, Telugu voice & captions",
    videos: [{ id: "y9bseId4hDI", title: "చింటూ - అబద్ధం | Chintu and the Lie", note: "2:18 · Moral story" }, { id: "r0Y7d0dLNsY", title: "చింటూ - క్లాస్ టెస్ట్ | Chintu Class Test", note: "2:25 · Moral story" }, { id: "Ao45XG95Fuw", title: "చింటూ - మొబైల్ పిచ్చి | Chintu Mobile Phone", note: "2:18 · Moral story" }, { id: "GN0BtkVbm-E", title: "సింహం - ఎలుక | Lion and Mouse", note: "1:21 · Classic tale" }, { id: "dMQw6sCvWcg", title: "కుందేలు - తాబేలు | Hare and Tortoise", note: "1:24 · Classic tale" }, { id: "846iVu1Gths", title: "నక్క - ద్రాక్ష పండ్లు | Fox and Grapes", note: "1:06 · Classic tale" }, { id: "EMH9qYu-5Xc", title: "దాహం వేసిన కాకి | Thirsty Crow", note: "1:16 · Classic tale" }, { id: "AVMsKYyKxCo", title: "కోతి - మొసలి | Monkey and Crocodile", note: "2:25 · Classic tale" }],
    shorts: [{ id: "l950RFfb1gI", title: "వారం రోజులు బ్రష్ చేయకపోతే ఏమవుతుంది?" }, { id: "8QpGtOX6F3s", title: "మెరుపు ముందు, ఉరుము తర్వాత ఎందుకు?" }] },
];
window.SITE_DATA = { videos, projects };

/* -------------------------------------------------------------- render */
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
$("#clientTrack").innerHTML = [...clients, ...clients].map(c => `<span>${esc(c)}</span>`).join("");

// filters helper
function filters(el, list, onPick) {
  el.innerHTML = list.map(([k, l], i) => `<button class="chip ${i ? "" : "active"}" data-f="${k}" role="tab" aria-selected="${!i}">${esc(l)}</button>`).join("");
  el.addEventListener("click", e => {
    const b = e.target.closest(".chip"); if (!b) return;
    $$(".chip", el).forEach(c => { c.classList.toggle("active", c === b); c.setAttribute("aria-selected", c === b); });
    onPick(b.dataset.f);
  });
}

// reels
const playSvg = `<svg viewBox="0 0 24 24"><path d="M6 4l14 8-14 8z"/></svg>`;
const reelGrid = $("#reelGrid");
reelGrid.innerHTML = videos.map((v, i) => `
  <div class="reel tilt ${v.wide ? "landscape" : ""}" data-tag="${v.tag}" data-i="${i}" tabindex="0" role="button" aria-label="Play ${esc(v.title)} with sound">
    <video muted loop playsinline preload="none" poster="assets/${v.src}.jpg" src="assets/${v.src}.mp4"></video>
    <span class="reel-play" aria-hidden="true">${playSvg}</span>
    <div class="reel-ui"><span class="cat">${esc(v.cat)}</span><h3>${esc(v.title)}</h3></div>
  </div>`).join("");
filters($("#reelFilters"), videoFilters, f => $$(".reel", reelGrid).forEach(r => r.hidden = f !== "all" && r.dataset.tag !== f));
$$(".reel", reelGrid).forEach(card => {
  const v = $("video", card), d = videos[+card.dataset.i];
  if (canHover) {
    card.addEventListener("mouseenter", () => v.play().catch(() => {}));
    card.addEventListener("mouseleave", () => { v.pause(); });
  }
  const open = () => openVideo(`assets/${d.src}.mp4`, `${d.cat} — ${d.title}`, d.wide);
  card.addEventListener("click", open);
  card.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
});
// touch devices: autoplay muted previews while on screen
if (!canHover && "IntersectionObserver" in window) {
  const io = new IntersectionObserver(es => es.forEach(en => { const v = $("video", en.target); en.isIntersecting ? v.play().catch(() => {}) : v.pause(); }), { threshold: .6 });
  $$(".reel", reelGrid).forEach(r => io.observe(r));
}

// design work
const workGrid = $("#workGrid");
const typeLabel = { carousel: "Carousel", post: "Posts", banner: "Banners", poster: "Posters" };
workGrid.innerHTML = projects.map((p, i) => `
  <button class="card tilt ${p.wide ? "wide" : ""}" data-type="${p.type}" data-i="${i}" aria-label="Open ${esc(p.title)}, ${p.slides.length} slides">
    <div class="card-media"><img src="${p.wide ? p.slides[0] : p.thumbs[0]}" alt="${esc(p.title)} — cover for ${esc(p.client)}" loading="lazy"><span class="badge">${typeLabel[p.type]} · ${p.slides.length}</span></div>
    <div class="card-meta"><h3>${esc(p.title)}</h3><p>${esc(p.client)}</p></div>
  </button>`).join("");
filters($("#workFilters"), workFilters, f => $$(".card", workGrid).forEach(c => c.hidden = f !== "all" && c.dataset.type !== f));
workGrid.addEventListener("click", e => { const c = e.target.closest(".card"); if (c) openProject(+c.dataset.i); });

// workflow
$("#pipeline").innerHTML = pipeline.map((p, i) => `
  <li class="pipe reveal"><span class="pipe-num">0${i + 1}</span><div><h3>${esc(p.t)}</h3><p>${esc(p.d)}</p>
  <div class="tools">${p.tools.map(([t, ai]) => `<span class="tool-tag ${ai ? "ai" : ""}">${esc(t)}</span>`).join("")}</div></div></li>`).join("");
$("#aiGrid").innerHTML = aiTools.map(t => `
  <article class="ai-card tilt reveal" style="--c:${t.c}"><span class="glow"></span><span class="ai-mark" aria-hidden="true">${t.mark}</span>
  <h3>${esc(t.name)}</h3><p class="role">${esc(t.role)}</p><p>${esc(t.d)}</p></article>`).join("");

// youtube
const ytCard = (v, short) => `
  <figure class="yt-card ${short ? "short" : ""}">
    <div class="yt-frame" role="button" tabindex="0" data-id="${v.id}" aria-label="Play ${esc(v.title)}">
      <img src="https://i.ytimg.com/vi/${v.id}/hqdefault.jpg" alt="" loading="lazy"><span class="yt-play" aria-hidden="true"></span>
    </div>
    <figcaption><b>${esc(v.title)}</b>${v.note ? `<span>${esc(v.note)}</span>` : ""}</figcaption>
  </figure>`;
$("#ytChannels").innerHTML = ytChannels.map(c => `
  <div class="yt-channel reveal">
    <div class="yt-head"><a class="yt-name" href="https://www.youtube.com/@${c.handle}" target="_blank" rel="noopener"><span class="yt-icon" aria-hidden="true"></span><span><b>${esc(c.name)}</b><span>${esc(c.about)}</span></span></a>
    <a class="yt-link" href="https://www.youtube.com/@${c.handle}" target="_blank" rel="noopener">@${c.handle} ↗</a></div>
    <h4 class="yt-sub">Videos</h4><div class="yt-grid">${c.videos.map(v => ytCard(v)).join("")}</div>
    <h4 class="yt-sub">Shorts</h4><div class="yt-shorts">${c.shorts.map(v => ytCard(v, true)).join("")}</div>
  </div>`).join("");
$$(".yt-frame").forEach(box => {
  const play = () => {
    if (box.classList.contains("playing")) return;
    box.classList.add("playing"); box.removeAttribute("role"); box.removeAttribute("tabindex");
    const f = document.createElement("iframe");
    f.src = `https://www.youtube-nocookie.com/embed/${box.dataset.id}?autoplay=1&rel=0&playsinline=1`;
    f.title = "YouTube video"; f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen"; f.allowFullscreen = true;
    box.replaceChildren(f);
  };
  box.addEventListener("click", play);
  box.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); play(); } });
});

// instagram
$("#igPages").innerHTML = igPages.map(p => `
  <a class="page-card" href="https://www.instagram.com/${p.handle}/" target="_blank" rel="noopener"><span class="ig-icon" aria-hidden="true"></span>
  <span class="page-text"><b>@${p.handle}</b><span>${esc(p.name)}</span><br><em>${esc(p.followers)}</em></span></a>`).join("");
const igRow = $("#igReels");
igRow.innerHTML = igReels.map(r => `
  <figure class="ig-card"><div class="ig-frame" data-code="${r.code}"><a class="ig-fallback" href="https://www.instagram.com/reel/${r.code}/" target="_blank" rel="noopener">Loading reel…<span>Open on Instagram ↗</span></a></div>
  <figcaption><b>${esc(r.title)}</b><span>${esc(r.page)} · ${r.views} views</span></figcaption></figure>`).join("");
const igObs = new IntersectionObserver(es => es.forEach(en => {
  if (!en.isIntersecting) return;
  const f = document.createElement("iframe");
  f.src = `https://www.instagram.com/reel/${en.target.dataset.code}/embed/`; f.title = "Instagram reel"; f.loading = "lazy";
  f.allow = "autoplay; encrypted-media; picture-in-picture"; f.setAttribute("scrolling", "no");
  en.target.appendChild(f); igObs.unobserve(en.target);
}), { rootMargin: "300px" });
$$(".ig-frame", igRow).forEach(el => igObs.observe(el));
$$(".ig-arrow").forEach(b => b.addEventListener("click", () => igRow.scrollBy({ left: +b.dataset.dir * igRow.clientWidth * .8, behavior: "smooth" })));

// about
$("#timeline").innerHTML = timeline.map(t => `
  <li class="tl reveal ${t.now ? "now" : ""}"><div class="tl-top"><span class="tl-role">${esc(t.role)}</span><span class="tl-when">${esc(t.when)}</span></div>
  <div class="tl-org">${esc(t.org)}${t.tag ? `<span class="tag">${esc(t.tag)}</span>` : ""}</div><p>${esc(t.d)}</p></li>`).join("");
$("#skills").innerHTML = skills.map(g => `<div class="skill-group"><h4>${g.h}</h4><div class="tools">${g.t.map(t => `<span class="tool-tag ${(g.ai || []).includes(t) ? "ai" : ""}">${esc(t)}</span>`).join("")}</div></div>`).join("");

/* --------------------------------------------------------- video modal */
const modal = $("#modal"), modalInner = $("#modalInner"), modalContent = $("#modalContent"), modalCap = $("#modalCap");
let lastFocus = null;
function openVideo(src, cap, wide) {
  lastFocus = document.activeElement;
  $("#mainReel")?.pause();
  modalInner.classList.toggle("wide", !!wide);
  modalContent.innerHTML = `<video src="${src}" controls autoplay playsinline></video>`;
  modalCap.textContent = cap || "";
  modal.hidden = false; document.body.style.overflow = "hidden";
  $("#modalClose").focus();
  window.dispatchEvent(new CustomEvent("site:video", { detail: { open: true } }));
}
function closeVideo() {
  modal.hidden = true; modalContent.innerHTML = ""; document.body.style.overflow = "";
  lastFocus?.focus();
  window.dispatchEvent(new CustomEvent("site:video", { detail: { open: false } }));
}
window.openVideo = openVideo;
$("#modalClose").addEventListener("click", closeVideo);
modal.addEventListener("click", e => { if (e.target === modal) closeVideo(); });

/* ------------------------------------------------------------ lightbox */
const lb = $("#lightbox"), lbImg = $("#lbImg"), lbThumbs = $("#lbThumbs");
let cur = null, slide = 0;
function openProject(i, start = 0) {
  cur = projects[i]; lastFocus = document.activeElement;
  lbThumbs.innerHTML = cur.thumbs.map((t, k) => `<button data-n="${k}" aria-label="Slide ${k + 1}"><img src="${t}" alt=""></button>`).join("");
  lb.hidden = false; document.body.style.overflow = "hidden"; show(start); $(".lb-close", lb).focus();
}
window.openProject = openProject;
function show(n) {
  const c = cur.slides.length; slide = (n + c) % c;
  lbImg.src = cur.slides[slide]; lbImg.alt = `${cur.title}, slide ${slide + 1}`;
  $("#lbTitle").textContent = cur.title; $("#lbCount").textContent = `${slide + 1} / ${c}`;
  $$("button", lbThumbs).forEach(b => b.classList.toggle("on", +b.dataset.n === slide));
  new Image().src = cur.slides[(slide + 1) % c];
}
function closeLb() { lb.hidden = true; document.body.style.overflow = ""; lastFocus?.focus(); }
$(".lb-prev", lb).onclick = () => show(slide - 1);
$(".lb-next", lb).onclick = () => show(slide + 1);
$(".lb-close", lb).onclick = closeLb;
lbThumbs.addEventListener("click", e => { const b = e.target.closest("button"); if (b) show(+b.dataset.n); });
lb.addEventListener("click", e => { if (e.target === lb || e.target.classList.contains("lb-stage")) closeLb(); });
let tx = null;
lb.addEventListener("touchstart", e => { tx = e.touches[0].clientX; }, { passive: true });
lb.addEventListener("touchend", e => { if (tx === null) return; const dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 40) show(slide + (dx < 0 ? 1 : -1)); tx = null; });
document.addEventListener("keydown", e => {
  if (!modal.hidden && e.key === "Escape") closeVideo();
  if (lb.hidden) return;
  if (e.key === "Escape") closeLb(); if (e.key === "ArrowRight") show(slide + 1); if (e.key === "ArrowLeft") show(slide - 1);
});

/* ------------------------------------------------------- nav / scroll */
const nav = $("#nav"), burger = $("#burger"), links = $("#navLinks");
burger.addEventListener("click", () => { const o = !links.classList.contains("open"); links.classList.toggle("open", o); burger.setAttribute("aria-expanded", o); });
links.addEventListener("click", e => { if (e.target.closest("a")) { links.classList.remove("open"); burger.setAttribute("aria-expanded", false); } });

const sections = $$("main section[id]").filter(s => s.dataset.label);
const ticks = $("#ticks"), fill = $("#scrubFill"), head = $("#scrubHead"), label = $("#scrubLabel"), tc = $("#tcCode");
const fmtTc = sec => { const f = Math.floor((sec % 1) * 24), s = Math.floor(sec); return [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60, f].map(n => String(n).padStart(2, "0")).join(":"); };
let current = "";
function onScroll() {
  const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
  const p = max > 0 ? y / max : 0;
  nav.classList.toggle("scrolled", y > 40);
  fill.style.width = p * 100 + "%"; head.style.left = p * 100 + "%";
  tc.textContent = fmtTc(p * 180);
  let sec = sections[0];
  for (const s of sections) if (s.getBoundingClientRect().top < innerHeight * .45) sec = s;
  if (sec && sec.id !== current) {
    current = sec.id; label.textContent = sec.dataset.label;
    $$(".nav-links a").forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + current));
    window.dispatchEvent(new CustomEvent("site:section", { detail: { id: current } }));
  }
  const hero = $("#hero");
  window.__heroProgress = Math.min(1, Math.max(0, y / (hero.offsetHeight * .8)));
}
addEventListener("scroll", onScroll, { passive: true });
addEventListener("resize", onScroll);
onScroll();
window.__currentSection = () => current;

// reveal on scroll
const rio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); rio.unobserve(e.target); } }), { threshold: .12 });
$$(".reveal").forEach(el => rio.observe(el));

// count-up stats
const cio = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return; cio.unobserve(e.target);
  const el = e.target, to = +el.dataset.count, suf = el.dataset.suffix || "", t0 = performance.now();
  const step = t => { const k = Math.min(1, (t - t0) / 1400); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))) + suf; if (k < 1) requestAnimationFrame(step); };
  reduceMotion ? (el.textContent = to + suf) : requestAnimationFrame(step);
}), { threshold: .5 });
$$("[data-count]").forEach(el => cio.observe(el));

// 3D tilt on cards
if (canHover && !reduceMotion) {
  document.addEventListener("pointermove", e => {
    const el = e.target.closest?.(".tilt"); if (!el) return;
    const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    el.style.transform = `perspective(900px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg) translateZ(0)`;
  });
  document.addEventListener("pointerout", e => { const el = e.target.closest?.(".tilt"); if (el && !el.contains(e.relatedTarget)) el.style.transform = ""; });
  // magnetic buttons
  $$(".btn").forEach(b => {
    b.addEventListener("pointermove", e => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .15}px,${(e.clientY - r.top - r.height / 2) * .25}px)`; });
    b.addEventListener("pointerleave", () => b.style.transform = "");
  });
}

// showreel timecode
const main = $("#mainReel"), rtc = $("#reelTc");
main.addEventListener("timeupdate", () => rtc.textContent = fmtTc(main.currentTime));
})();
