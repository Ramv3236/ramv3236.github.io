/* ============================================================
   Ram Varma — combined portfolio · content + UI
   (the 3D scene lives in scene.js)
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

const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

/* ---------------------------------------------------- giant stretched words
   Each letter is an SVG glyph in a box that stretches to fill its container. */
function drawWords() {
  const ctx = document.createElement("canvas").getContext("2d");
  ctx.font = "200px Anton";
  $$("[data-word]").forEach(el => {
    const lines = (innerWidth < 760 && el.dataset.wordSm ? el.dataset.wordSm : el.dataset.word).split("|");
    el.innerHTML = lines.map(line => {
      let x = 0, end = 0; const glyphs = [...line].map(ch => { const at = x; const m = ctx.measureText(ch); end = at + m.actualBoundingBoxRight; x += m.width + (ch === " " ? -10 : 5); return ch === " " ? "" : `<text x="${at}" y="0">${esc(ch)}</text>`; }).join("");
      const first = ctx.measureText(line[0]);
      const h = ctx.measureText("H").actualBoundingBoxAscent;
      return `<svg viewBox="${-first.actualBoundingBoxLeft} ${-h - 3} ${end + first.actualBoundingBoxLeft} ${h + 6}" preserveAspectRatio="none">${glyphs}</svg>`;
    }).join("");
  });
  window.dispatchEvent(new Event("site:words"));
}
document.fonts.load("200px Anton", "RAM").finally(drawWords);
let wasSmall = innerWidth < 760;
addEventListener("resize", () => { const s = innerWidth < 760; if (s !== wasSmall) { wasSmall = s; drawWords(); } });

/* -------------------------------------------------------------- filters */
function filters(el, list, onPick) {
  el.innerHTML = list.map(([k, l], i) => `<button class="chip" data-f="${k}" aria-pressed="${!i}">${esc(l)}</button>`).join("");
  el.addEventListener("click", e => {
    const b = e.target.closest(".chip"); if (!b) return;
    $$(".chip", el).forEach(c => c.setAttribute("aria-pressed", c === b));
    onPick(b.dataset.f);
  });
}

/* ---------------------------------------------------------------- reels */
const playSvg = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l13 8-13 8z"/></svg>`;
const reelGrid = $("#reelGrid"), wideGrid = $("#wideGrid");
const reelCard = (v, i) => `
  <button class="reel" data-tag="${v.tag}" data-i="${i}" aria-label="Play ${esc(v.title)} with sound">
    <span class="reel-media"><video muted loop playsinline preload="none" poster="assets/${v.src}.jpg" src="assets/${v.src}.mp4" tabindex="-1"></video><span class="play">${playSvg}</span></span>
    <b>${esc(v.title)}</b><span class="sub">${esc(v.cat)}</span>
  </button>`;
reelGrid.innerHTML = videos.map((v, i) => v.wide ? "" : reelCard(v, i)).join("");
wideGrid.innerHTML = videos.map((v, i) => v.wide ? reelCard(v, i) : "").join("");
const reels = $$(".reel");
filters($("#reelFilters"), videoFilters, f => {
  reels.forEach(r => r.hidden = f !== "all" && r.dataset.tag !== f);
  [reelGrid, wideGrid].forEach(g => g.hidden = !$(".reel:not([hidden])", g));
});
reels.forEach(card => {
  const v = $("video", card), d = videos[+card.dataset.i];
  if (canHover) {
    card.addEventListener("pointerenter", () => v.play().catch(() => {}));
    card.addEventListener("pointerleave", () => v.pause());
  }
  card.addEventListener("click", () => openVideo(`assets/${d.src}.mp4`, `${d.title}, ${d.cat}`, d.wide));
});
if (!canHover && !reduceMotion) { // touch: muted previews while on screen
  const io = new IntersectionObserver(es => es.forEach(en => { const v = $("video", en.target); en.isIntersecting ? v.play().catch(() => {}) : v.pause(); }), { threshold: .7 });
  reels.forEach(r => io.observe(r));
}

/* --------------------------------------------------------------- design
   Moving the pointer across a cover flips through that project's slides. */
const ratio = { ent: .8, dental: 1, "speech-and-language-assessment-carousel": 1, banners: 2, thumbnails: .87 };
const workGrid = $("#workGrid");
const order = [0, 1, 3, 5, 4, 2, 6, 7, 8];
workGrid.innerHTML = order.map(i => {
  const p = projects[i], dir = p.slides[0].split("/")[2], r = p.type === "poster" && dir !== "thumbnails" ? .8 : ratio[dir] || .8;
  return `<button class="card ${p.type === "poster" ? "fit" : ""}" style="--r:${r}" data-type="${p.type}" data-i="${i}" aria-label="Open ${esc(p.title)}, ${p.slides.length} slides">
    <span class="card-media"><img src="${p.wide ? p.slides[0] : p.thumbs[0]}" alt="" loading="lazy"><span class="pips">${p.slides.map((_, k) => `<i class="${k ? "" : "on"}"></i>`).join("")}</span></span>
    <b>${esc(p.title)}</b><span class="sub">${esc(p.client)}, ${p.slides.length} pieces</span></button>`;
}).join("");
filters($("#workFilters"), workFilters, f => $$(".card", workGrid).forEach(c => c.hidden = f !== "all" && c.dataset.type !== f));
$$(".card", workGrid).forEach(card => {
  const p = projects[+card.dataset.i], src = p.wide ? p.slides : p.thumbs, img = $("img", card), pips = $$(".pips i", card), media = $(".card-media", card);
  let at = 0, warm = false;
  const set = k => { if (k === at) return; at = k; img.src = src[k]; pips.forEach((s, n) => s.classList.toggle("on", n === k)); };
  if (canHover) {
    card.addEventListener("pointerenter", () => { if (!warm) { warm = true; src.forEach(s => { new Image().src = s; }); } });
    media.addEventListener("pointermove", e => { const b = media.getBoundingClientRect(); set(Math.max(0, Math.min(src.length - 1, Math.floor((e.clientX - b.left) / b.width * src.length)))); });
    card.addEventListener("pointerleave", () => set(0));
  }
  card.addEventListener("click", e => openProject(+card.dataset.i, e.detail ? at : 0));
});

/* ------------------------------------------------------------- workflow */
$("#pipeline").innerHTML = pipeline.map(p => `<li><div><h3>${esc(p.t)}</h3><p>${esc(p.d)}</p><p class="tools">${p.tools.map(([t]) => esc(t)).join(", ")}</p></div></li>`).join("");
$("#aiGrid").innerHTML = aiTools.map(t => `<div><dt>${esc(t.name)}</dt><dd>${esc(t.d)}</dd></div>`).join("");
$("#clientList").textContent = clients.slice(0, -1).join(", ") + " and " + clients.at(-1).replace(" · ", ", ") + ".";

/* -------------------------------------------------------------- youtube */
const ytCard = (v, short) => `
  <figure class="yt-card ${short ? "short" : ""}">
    <div class="yt-frame" role="button" tabindex="0" data-id="${v.id}" aria-label="Play ${esc(v.title)}">
      <img src="https://i.ytimg.com/vi/${v.id}/${short ? "oar2" : "hqdefault"}.jpg" ${short ? `onerror="this.onerror=()=>this.remove();this.src='https://i.ytimg.com/vi/${v.id}/hqdefault.jpg'"` : 'onerror="this.remove()"'} alt="" loading="lazy"><span class="play">${playSvg}</span>
    </div>
    <figcaption><b>${esc(v.title)}</b>${v.note ? `<span class="sub">${esc(v.note.replace(" · ", ", "))}</span>` : ""}</figcaption>
  </figure>`;
$("#ytChannels").innerHTML = ytChannels.map((c, i) => `
  <div class="yt-channel">
    <div class="yt-head"><h3>${esc(c.name)}</h3><p>${esc(c.about.replace(" · ", ": "))}</p><a href="https://www.youtube.com/@${c.handle}" target="_blank" rel="noopener">@${c.handle}</a></div>
    <div class="yt-grid ${i ? "many" : "few"}">${c.videos.map(v => ytCard(v)).join("")}${c.shorts.map(v => ytCard(v, true)).join("")}</div>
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

/* ------------------------------------------------------------ instagram */
$("#igPages").innerHTML = igPages.map(p => `
  <li><a href="https://www.instagram.com/${p.handle}/" target="_blank" rel="noopener"><b>@${p.handle}</b><span>${esc(p.name)}</span><span>${/^\d/.test(p.followers) ? esc(p.followers) : "Running since launch"}</span></a></li>`).join("");
const igRow = $("#igReels");
igRow.innerHTML = igReels.map(r => `
  <figure class="ig-card"><div class="ig-frame" data-code="${r.code}"><a href="https://www.instagram.com/reel/${r.code}/" target="_blank" rel="noopener">Open this reel on Instagram</a></div>
  <figcaption><b>${esc(r.title)}</b><span class="sub">${esc(r.page)}, ${r.views} views</span></figcaption></figure>`).join("");
const igObs = new IntersectionObserver(es => es.forEach(en => {
  if (!en.isIntersecting) return;
  const f = document.createElement("iframe");
  f.src = `https://www.instagram.com/reel/${en.target.dataset.code}/embed/`; f.title = "Instagram reel"; f.loading = "lazy";
  f.allow = "autoplay; encrypted-media; picture-in-picture"; f.setAttribute("scrolling", "no");
  en.target.appendChild(f); igObs.unobserve(en.target);
}), { rootMargin: "300px" });
$$(".ig-frame", igRow).forEach(el => igObs.observe(el));
$$(".ig-arrow").forEach(b => b.addEventListener("click", () => igRow.scrollBy({ left: +b.dataset.dir * igRow.clientWidth * .8, behavior: reduceMotion ? "auto" : "smooth" })));

/* ---------------------------------------------------------------- about */
$("#timeline").innerHTML = timeline.map(t => `<li><span class="when">${esc(t.when.replace(" — ", " to ").replace("Now", "now"))}</span><div><h4>${esc(t.role)}</h4><p class="org">${esc(t.org)}</p></div><p>${esc(t.d)}</p></li>`).join("");
$("#skills").innerHTML = skills.map(g => `<div><h4>${g.h}</h4><p>${g.t.map(esc).join(", ")}</p></div>`).join("");

/* --------------------------------------------------------- video modal */
const modal = $("#modal"), modalInner = $("#modalInner"), modalContent = $("#modalContent"), modalCap = $("#modalCap");
let lastFocus = null;
const lock = on => { document.documentElement.classList.toggle("locked", on); };
function openVideo(src, cap, wide) {
  lastFocus = document.activeElement;
  $("#mainReel")?.pause();
  modalInner.classList.toggle("wide", !!wide);
  modalContent.innerHTML = `<video src="${src}" controls autoplay playsinline></video>`;
  modalCap.textContent = cap || "";
  modal.hidden = false; lock(true); $("#modalClose").focus();
}
function closeVideo() { modal.hidden = true; modalContent.innerHTML = ""; lock(false); lastFocus?.focus({ preventScroll: true }); }
window.openVideo = openVideo;
$("#modalClose").addEventListener("click", closeVideo);
modal.addEventListener("click", e => { if (e.target === modal) closeVideo(); });

/* ------------------------------------------------------------ lightbox */
const lb = $("#lightbox"), lbImg = $("#lbImg"), lbThumbs = $("#lbThumbs");
let cur = null, slide = 0;
function openProject(i, start = 0) {
  cur = projects[i]; lastFocus = document.activeElement;
  lbThumbs.innerHTML = cur.thumbs.map((t, k) => `<button data-n="${k}" aria-label="Slide ${k + 1}"><img src="${t}" alt=""></button>`).join("");
  lb.hidden = false; lock(true); show(start); $(".lb-close", lb).focus();
}
window.openProject = openProject;
function show(n) {
  const c = cur.slides.length; slide = (n + c) % c;
  lbImg.src = cur.slides[slide]; lbImg.alt = `${cur.title}, slide ${slide + 1}`;
  $("#lbTitle").textContent = cur.title; $("#lbCount").textContent = `${slide + 1} of ${c}`;
  $$("button", lbThumbs).forEach(b => b.classList.toggle("on", +b.dataset.n === slide));
  new Image().src = cur.slides[(slide + 1) % c];
}
function closeLb() { lb.hidden = true; lock(false); lastFocus?.focus({ preventScroll: true }); }
$(".lb-prev", lb).onclick = () => show(slide - 1);
$(".lb-next", lb).onclick = () => show(slide + 1);
$(".lb-close", lb).onclick = closeLb;
lbThumbs.addEventListener("click", e => { const b = e.target.closest("button"); if (b) show(+b.dataset.n); });
lb.addEventListener("click", e => { if (e.target === lb || e.target.classList.contains("lb-stage")) closeLb(); });
let tx = null;
lb.addEventListener("touchstart", e => { tx = e.touches[0].clientX; }, { passive: true });
lb.addEventListener("touchend", e => { if (tx === null) return; const dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 40) show(slide + (dx < 0 ? 1 : -1)); tx = null; });
document.addEventListener("keydown", e => {
  const dlg = !modal.hidden ? modal : !lb.hidden ? lb : null; if (!dlg) return;
  if (e.key === "Escape") return dlg === modal ? closeVideo() : closeLb();
  if (e.key === "Tab") { // keep focus inside the open dialog
    const f = $$("button,video,a", dlg), a = f[0], z = f.at(-1);
    if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
    else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
  }
  if (dlg === lb) { if (e.key === "ArrowRight") show(slide + 1); if (e.key === "ArrowLeft") show(slide - 1); }
});

/* ------------------------------------------------------- nav + hero scroll */
const nav = $("#nav"), burger = $("#burger"), links = $("#navLinks");
const menu = o => { links.classList.toggle("open", o); burger.setAttribute("aria-expanded", o); burger.textContent = o ? "Close" : "Menu"; };
burger.addEventListener("click", () => menu(!links.classList.contains("open")));
links.addEventListener("click", e => { if (e.target.closest("a")) menu(false); });
document.addEventListener("keydown", e => { if (e.key === "Escape") menu(false); });

const sections = $$("main > section[id]"), hero = $("#hero"), contact = $("#contact"), word = $("#heroWord"), capA = $("#capA"), capB = $("#capB");
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
let letters = [];
function onScroll() {
  const vh = innerHeight, run = hero.offsetHeight - vh;
  const p = run > 10 ? clamp(scrollY / run) : 0;
  window.__heroP = p;
  letters.forEach((l, i) => { // letters lift out one after another
    const k = clamp((p * 5.2) - ((i * 5) % letters.length) * .045), e = k * k;
    l.style.transform = `translateY(${-e * 130}%)`; l.style.opacity = 1 - e;
  });
  const swap = clamp((p - .16) / .06);
  capA.style.opacity = 1 - swap; capA.style.visibility = swap >= 1 ? "hidden" : "";
  capB.style.opacity = swap; capB.style.visibility = swap <= 0 ? "hidden" : "visible";
  nav.classList.toggle("solid", scrollY > vh * .06); nav.classList.toggle("in-hero", scrollY < hero.offsetHeight - 40);
  nav.classList.toggle("on-violet", contact.getBoundingClientRect().top < 60);
  let sec = sections[0];
  for (const s of sections) if (s.getBoundingClientRect().top < vh * .45) sec = s;
  $$("a", links).forEach(a => a.getAttribute("href") === "#" + sec.id ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"));
}
/* hero slider: the 3D stage says which character is in front, the page follows */
const slides = [
  { role: "Video editor", text: "Ads, brand films and reels, cut in Hyderabad.", bg: "#6a3df5", word: "#8d6bff", ink: "#ffffff" },
  { role: "Graphic designer", text: "Carousels, posters and thumbnails people stop for.", bg: "#f6b92f", word: "#ffd56b", ink: "#17131f" },
  { role: "AI filmmaker", text: "AI UGC reels and generated shots, finished by hand.", bg: "#f2603b", word: "#ff8867", ink: "#ffffff" },
];
let slideI = 0;
function setSlide(i) {
  slideI = i; const s = slides[i], st = document.documentElement.style;
  st.setProperty("--hero", s.bg); st.setProperty("--hero-word", s.word); st.setProperty("--hero-ink", s.ink);
  $("#role").textContent = s.role; $("#roleText").textContent = s.text;
}
setSlide(0);
addEventListener("site:slide", e => setSlide(e.detail.i));
const turnBy = d => window.__go ? window.__go(d) : setSlide((slideI + d + 3) % 3);
$("#prev").onclick = () => turnBy(-1); $("#next").onclick = () => turnBy(1);
addEventListener("site:words", () => { letters = $$("text", word); onScroll(); });
addEventListener("scroll", onScroll, { passive: true });
addEventListener("resize", onScroll);
onScroll();
})();
