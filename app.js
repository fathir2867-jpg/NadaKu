/* ===== NadaKu — app.js =====
   Website satu halaman (tanpa database). Data lagu ada di data/songs.js.
   Halaman diatur lewat alamat "#/...":
     #/                    Home
     #/cari                Pilih genre (Pop, Dangdut, Tradisional)
     #/kebutuhan?genre=    Pilih kebutuhan pakai
     #/lagu?genre=&pakai=  Daftar lagu
     #/lagu/:id            Detail lagu
     #/tersalin/:id        Kredit tersalin
     #/cari-lagu?q=        Hasil pencarian
     #/cara-pakai          Cara pakai
*/
(function () {
  "use strict";

  const SONGS = window.NADAKU_SONGS || [];
  const app = document.getElementById("app");

  const GENRES = [
    { id: "pop", nama: "Pop", ket: "Pop & indie pop dari musisi Indonesia" },
    { id: "dangdut", nama: "Dangdut", ket: "Dangdut, koplo, dan funkot" },
    { id: "tradisional", nama: "Tradisional", ket: "Gamelan, angklung, dan bunyi daerah" },
  ];

  const USES = [
    { id: "yt", nama: "YouTube", ket: "Termasuk video yang dimonetisasi", komersial: true, icon: "yt", kurasi: "Untuk vlog & video panjang: lagu yang enak jadi latar dan tidak menutupi suara narasi." },
    { id: "tiktok", nama: "TikTok / Reels", ket: "Video pendek, termasuk yang menghasilkan uang", komersial: true, icon: "phone", kurasi: "Untuk video pendek: tempo cepat atau ketukan jelas, enak dipotong 15–60 detik." },
    { id: "live", nama: "Live streaming", ket: "Siaran langsung dengan donasi/iklan", komersial: true, icon: "live", kurasi: "Untuk latar siaran: musik yang tenang atau panjang, tidak mengganggu obrolan." },
    { id: "tugas", nama: "Tugas kuliah", ket: "Presentasi & video tugas (non-komersial)", komersial: false, icon: "edu", kurasi: "Untuk presentasi & video tugas: musik tenang atau yang punya cerita budaya dan sejarah." },
  ];

  const LABEL = {
    cc0: {
      pill: "Bebas dipakai",
      judul: "Bebas dipakai",
      isi: "Boleh dipakai di YouTube, TikTok, live, dan tugas. Kredit tidak wajib, tapi tetap dianjurkan.",
      boleh: ["Dipakai di video yang dimonetisasi", "Dipotong atau diulang (loop)", "Dipakai tanpa menulis kredit"],
      tidak: ["Mengaku sebagai pencipta lagu", "Mendaftarkan lagu ke Content ID", "Menjual ulang file lagunya saja"],
    },
    by: {
      pill: "Wajib tulis kredit",
      judul: "Boleh dipakai, asal tulis kredit",
      isi: "Aman untuk YouTube (termasuk monetisasi), TikTok, live, dan tugas kuliah. Cukup tempel teks kredit ke deskripsi videomu.",
      boleh: ["Dipakai di video yang dimonetisasi", "Dipotong atau diulang (loop)", "Dipakai untuk tugas dan presentasi"],
      tidak: ["Dipakai tanpa menulis kredit", "Mengaku sebagai pencipta lagu", "Menjual ulang file lagunya saja"],
    },
    nc: {
      pill: "Bukan untuk monetisasi",
      judul: "Hanya untuk konten non-komersial",
      isi: "Boleh untuk tugas kuliah dan konten yang tidak menghasilkan uang. Tetap wajib tulis kredit.",
      boleh: ["Dipakai untuk tugas dan presentasi", "Dipakai di konten yang tidak dimonetisasi", "Dipotong atau diulang (loop)"],
      tidak: ["Dipakai di video yang dimonetisasi", "Dipakai tanpa menulis kredit", "Menjual ulang file lagunya saja"],
    },
  };
  LABEL.cc0.isi = "Boleh dipakai di YouTube (termasuk monetisasi), TikTok, live, dan tugas. Kredit tidak wajib, tapi tetap dianjurkan.";

  /* ---------- helpers ---------- */
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const byId = (id) => SONGS.find((s) => s.id === id);
  const genreName = (id) => (GENRES.find((m) => m.id === id) || {}).nama || id;
  const useOf = (id) => USES.find((u) => u.id === id);
  const allowed = (song, pakai) => !(useOf(pakai) && useOf(pakai).komersial && song.label === "nc");
  const ext = (href, html, cls) => `<a class="${cls}" href="${esc(href)}" target="_blank" rel="noopener noreferrer">${html}</a>`;
  const dlBtn = (s, cls) => s.freesound
    ? ext(s.linkSumber, `${ICON.dl} Unduh di Freesound <span aria-hidden="true">↗</span><span class="sr-only"> (membuka Freesound di tab baru, perlu akun gratis)</span>`, cls)
    : ext(s.audio, `${ICON.dl} Unduh MP3 resmi <span aria-hidden="true">↗</span><span class="sr-only"> (file resmi Yes No Wave di Archive.org, tab baru)</span>`, cls);
  const dlNote = (s) => s.freesound
    ? `<p class="src">File asli diunduh di Freesound (daftar akun gratis). Bukti lisensi: <a href="${s.linkSumber}" target="_blank" rel="noopener">halaman rekaman</a>.</p>`
    : `<p class="src">File MP3 dibuka di tab baru, klik ⋮ lalu <b>Download</b>. Simpan juga link <a href="${s.linkSumber}" target="_blank" rel="noopener">halaman rilis Yes No Wave</a> sebagai bukti lisensi. Pakai file ini, bukan versi YouTube/Spotify.</p>`;

  const ICON = {
    pin: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
    back: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>',
    play: '<svg width="18" height="18" viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M7 4.5v15l13-7.5z"/></svg>',
    pause: '<svg width="18" height="18" viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>',
    wave: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M3 12h2M7 8v8M11 5v14M15 9v6M19 11v2"/></svg>',
    check: (c) => `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 5 5 9-10"/></svg>`,
    copy: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/></svg>',
    dl: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11m0 0-4-4m4 4 4-4M5 20h14"/></svg>',
    ok: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#7BE3A1" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 5 5 9-10"/></svg>',
    no: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FF9EB1" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    yt: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="6" width="18" height="12" rx="3"/><path d="M10 9.5v5l4.5-2.5z" fill="currentColor"/></svg>',
    phone: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="3" width="12" height="18" rx="2.5"/><path d="M11 17h2"/></svg>',
    live: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="2.5"/><path d="M7.5 7.5a6.5 6.5 0 0 0 0 9M16.5 7.5a6.5 6.5 0 0 1 0 9"/></svg>',
    edu: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9l9-4 9 4-9 4z"/><path d="M7 11v4c3 2 7 2 10 0v-4"/></svg>',
    list: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M4 12h10M4 17h7"/><circle cx="18" cy="16" r="3"/></svg>',
  };

  const WAVE = [0.2, 0.48, 0.8, 0.4, 0.64, 0.32, 0.52, 0.2];
  function cover(song, cls = "") {
    const bars = WAVE.map((h) => `<i style="height:${Math.round(h * 90)}%"></i>`).join("");
    const daerah = song.daerah ? `<span class="daerah">${ICON.pin}${esc(song.daerah.replace(/^(DKI|DI) /, ""))}</span>` : "";
    return `<div class="cover ${cls}" style="--c1:${song.warna[0]};--c2:${song.warna[1]}" aria-hidden="true">${bars}${daerah}</div>`;
  }
  const pill = (label) => `<span class="pill pill--${label}" tabindex="0" data-bs-toggle="tooltip" data-bs-title="${esc(LABEL[label].isi)}">${LABEL[label].pill}</span>`;
  const back = (href, text = "Kembali") =>
    `<a class="back" href="${href}"><span class="back__circle">${ICON.back}</span>${text}</a>`;

  function creditText(song) {
    const lic = `Lisensi: ${song.lisensi} (${song.linkLisensi.replace(/^https?:\/\//, "").replace(/\/$/, "")})`;
    const lines = song.freesound
      ? [`Music: "${song.judul}" by ${song.artis} of Freesound.org`, `Sumber: ${song.linkSumber}`, lic, "via NadaKu"]
      : [`Music: "${song.judul}" by ${song.artis}`, `Album: ${song.album} (${song.sumber})`, `Sumber: ${song.linkSumber}`, lic, "via NadaKu"];
    return lines.join("\n");
  }

  function parseHash() {
    const raw = location.hash.replace(/^#/, "") || "/";
    const [path, query = ""] = raw.split("?");
    return { parts: path.split("/").filter(Boolean), q: new URLSearchParams(query) };
  }

  /* ---------- audio (satu pemutar untuk semua) ---------- */
  const audio = new Audio();
  audio.preload = "none";
  let currentId = null;

  function togglePlay(id) {
    const song = byId(id);
    if (!song) return;
    if (currentId === id && !audio.paused) {
      audio.pause();
    } else {
      if (currentId !== id) {
        audio.src = song.audio;
        currentId = id;
      }
      toast(song.freesound ? "Memuat pratinjau dari Freesound…" : "Memuat pratinjau dari Archive.org…");
      audio.play().catch(() => toast("Pratinjau belum bisa diputar. Coba buka situs resminya."));
    }
  }
  function syncPlayButtons() {
    document.querySelectorAll("[data-play]").forEach((b) => {
      const on = b.dataset.play === currentId && !audio.paused;
      b.classList.toggle("is-playing", on);
      b.innerHTML = on ? ICON.pause : ICON.play;
      if (b.classList.contains("play--white")) b.querySelector("svg").setAttribute("fill", "#D61850");
      const s = byId(b.dataset.play);
      b.setAttribute("aria-label", (on ? "Jeda " : "Putar pratinjau ") + (s ? s.judul : ""));
    });
  }
  const fmt = (t) => (isFinite(t) ? Math.floor(t / 60) + ":" + String(Math.floor(t % 60)).padStart(2, "0") : "0:00");
  function syncProgress() {
    const fill = document.querySelector(".player__fill");
    if (!fill || fill.dataset.id !== currentId) return;
    const pct = audio.duration ? (audio.currentTime / audio.duration) * 100 : 0;
    fill.style.width = pct + "%";
    const now = document.querySelector("[data-time-now]");
    const dur = document.querySelector("[data-time-dur]");
    if (now) now.textContent = fmt(audio.currentTime);
    if (dur && audio.duration) dur.textContent = fmt(audio.duration);
  }
  ["play", "pause", "ended"].forEach((ev) => audio.addEventListener(ev, syncPlayButtons));
  audio.addEventListener("timeupdate", syncProgress);
  audio.addEventListener("error", () => { if (currentId) toast("Pratinjau gagal dimuat. Coba lagi, atau buka situs resminya."); syncPlayButtons(); });
  audio.addEventListener("loadedmetadata", syncProgress);

  /* ---------- salin kredit ---------- */
  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (e) {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      let ok = false;
      try { ok = document.execCommand("copy"); } catch (_) {}
      ta.remove();
      return ok;
    }
  }

  function toast(msg) {
    const el = document.getElementById("toast");
    el.querySelector(".toast-body").textContent = msg;
    if (window.bootstrap) bootstrap.Toast.getOrCreateInstance(el, { delay: 2400 }).show();
  }

  /* ---------- Bootstrap: tooltip, filter, modal ---------- */
  function initBootstrap() {
    document.querySelectorAll(".tooltip").forEach((t) => t.remove());
    if (!window.bootstrap) return;
    app.querySelectorAll('[data-bs-toggle="tooltip"]').forEach((el) => new bootstrap.Tooltip(el));
  }
  function applyFilter(btn) {
    const f = btn.dataset.filter;
    btn.closest(".nk-filter").querySelectorAll(".nav-link").forEach((b) => b.classList.toggle("active", b === btn));
    app.querySelectorAll(".songs > .song").forEach((c) => c.classList.toggle("d-none", f !== "all" && c.dataset.ok !== f));
  }
  function openLicense(id) {
    const s = byId(id);
    const m = document.getElementById("licModal");
    if (!s || !m || !window.bootstrap) return;
    const L = LABEL[s.label];
    m.querySelector(".modal-title").textContent = s.lisensi;
    m.querySelector(".modal-body").innerHTML = `
      <p class="mb-3">${pill(s.label)}</p>
      <p>${esc(L.isi)}</p>
      <div class="row g-3">
        <div class="col-sm-6"><b class="ok">Boleh</b><ul>${L.boleh.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>
        <div class="col-sm-6"><b class="no">Tidak boleh</b><ul>${L.tidak.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>
      </div>
      <p class="small mb-0">Teks lisensi lengkap: <a href="${esc(s.linkLisensi)}" target="_blank" rel="noopener">${esc(s.linkLisensi.replace(/^https?:\/\//, ""))}</a></p>`;
    bootstrap.Modal.getOrCreateInstance(m).show();
  }

  /* ---------- halaman ---------- */
  // Bendera Merah Putih berkibar: dibuat dari irisan tipis yang bergerak bergantian.
  function flag(cls) {
    const n = 40;
    const strips = Array.from({ length: n }, (_, i) =>
      `<i style="--i:${i};--k:${(i / (n - 1)).toFixed(3)}"></i>`).join("");
    return `<div class="flag ${cls}"><span class="flag__pole"></span><div class="flag__cloth">${strips}</div></div>`;
  }

  function viewHome() {
    const top = SONGS.filter((s) => s.trending > 0).sort((a, b) => a.trending - b.trending).slice(0, 5);
    return `
      <section class="hero">
        <div class="hero__flags" aria-hidden="true">${flag("flag--lg")}${flag("flag--sm")}</div>
        <div class="hero__body">
          <div class="eyebrow">Selamat datang di NadaKu</div>
          <h1>Musik aman untuk kontenmu</h1>
          <p>Lagu musisi Indonesia, lengkap dengan aturan pakainya.</p>
          <a class="btn btn--white" href="#/cari">Mulai cari musik</a>
        </div>
      </section>
      <div class="section-head">
        <div>
          <h2 class="h3">Sedang ramai dipakai</h2>
          <p>Lagu yang paling sering dipakai kreator minggu ini</p>
        </div>
        <span class="tagnote">Contoh data</span>
      </div>
      <div class="top5">
        ${top.map((s) => `
          <article class="card top">
            <div class="top__art">
              ${cover(s)}
              <span class="rank">${s.trending}</span>
              <button class="play play--white" data-play="${s.id}" aria-label="Putar pratinjau ${esc(s.judul)}">${ICON.play}</button>
            </div>
            <h3><a href="#/lagu/${s.id}" style="text-decoration:none">${esc(s.judul)}</a></h3>
            <div class="artist">${esc(s.artis)} · ${genreName(s.genre)}</div>
            ${pill(s.label)}
          </article>`).join("")}
      </div>`;
  }

  function viewGenre(q) {
    const pilih = q.get("genre") || "";
    return `
      <section class="split">
        <div>
          <h1 class="h1">Musik aman<br>untuk kontenmu</h1>
          <p class="lead">Pilih genre dulu, sisanya kami bantu.</p>
          <p class="note">Semua lagu karya musisi dan rekaman Indonesia berlisensi Creative Commons, dengan label aturan pakai yang jelas.</p>
        </div>
        <div>
          <p class="ask" id="ask-genre">Mau genre musik apa?</p>
          <div class="moods moods--3" role="group" aria-labelledby="ask-genre">
            ${GENRES.map((m) => `
              <button class="mood" type="button" data-genre="${m.id}" aria-pressed="${pilih === m.id}">
                <span class="mood__icon">${ICON.wave}</span>
                <span class="mood__check">${ICON.check("#D61850")}</span>
                <span class="mood__name">${m.nama}</span>
                <span class="mood__ket">${m.ket} · ${SONGS.filter((x) => x.genre === m.id).length} lagu</span>
              </button>`).join("")}
          </div>
          <a class="btn btn--primary full" id="nextMood" href="#/kebutuhan?genre=${pilih}" ${pilih ? "" : 'aria-disabled="true" tabindex="-1" style="opacity:.45;pointer-events:none"'}>Lanjut</a>
        </div>
      </section>`;
  }

  function viewKebutuhan(q) {
    const genre = q.get("genre") || "pop";
    const pakai = q.get("pakai") || "";
    return `
      ${back("#/cari?genre=" + genre)}
      <h1 class="h2">Mau dipakai di mana?</h1>
      <p class="lead">Lagu yang tidak boleh dimonetisasi tetap tampil, dengan tanda merah.</p>
      <div class="uses" role="group" aria-label="Kebutuhan pakai">
        ${USES.map((u) => `
          <button class="use" type="button" data-use="${u.id}" aria-pressed="${pakai === u.id}">
            <span class="use__icon">${ICON[u.icon]}</span>
            <span class="use__text"><b>${u.nama}</b><span>${esc(u.ket)}</span></span>
            <span class="radio">${pakai === u.id ? ICON.check("#fff") : ""}</span>
          </button>`).join("")}
      </div>
      <div class="actions-end">
        <a class="btn btn--primary" id="nextUse" style="min-width:300px;${pakai ? "" : "opacity:.45;pointer-events:none"}" href="#/lagu?genre=${genre}&pakai=${pakai}" ${pakai ? "" : 'aria-disabled="true" tabindex="-1"'}>Tampilkan lagu</a>
      </div>`;
  }

  function songCard(s, pakai) {
    const u = useOf(pakai);
    const warn = pakai && !allowed(s, pakai) ? `<div class="warn">Tidak boleh untuk ${esc(u.nama)} yang dimonetisasi</div>` : "";
    return `
      <div class="card song ${warn ? "song--nc" : ""}" data-ok="${pakai ? (allowed(s, pakai) ? 1 : 0) : 1}">
        <a class="song__link" href="#/lagu/${s.id}${pakai ? "?pakai=" + pakai : ""}" aria-label="${esc(s.judul)} oleh ${esc(s.artis)}"></a>
        <div class="song__art">${cover(s)}<button class="play play--mini" data-play="${s.id}" aria-label="Putar pratinjau ${esc(s.judul)}">${ICON.play}</button></div>
        <div class="song__info">
          <h3>${esc(s.judul)}</h3>
          <div class="artist">${esc(s.artis)} · ${esc(s.sumber.replace(" Music", ""))}</div>
          <div class="song__tags">${pill(s.label)}<span class="gaya">${esc(s.gaya || "")}</span><span class="gaya daerah--tag">${ICON.pin} ${esc(s.daerah || "")}</span></div>
          ${warn}
        </div>
      </div>`;
  }

  function viewDaftar(q) {
    const genre = q.get("genre") || "pop";
    const pakai = q.get("pakai") || "yt";
    const u = useOf(pakai) || USES[0];
    const list = SONGS.filter((s) => s.genre === genre && (s.cocok || []).includes(u.id))
      .sort((a, b) => allowed(b, u.id) - allowed(a, u.id));
    const ok = list.filter((s) => allowed(s, u.id)).length;
    const info = u.komersial
      ? ok
        ? `${ok} dari ${list.length} lagu boleh dipakai di ${u.nama} yang dimonetisasi. Lagu bertanda merah hanya untuk konten non-komersial.`
        : `Lagu ${genreName(genre)} di NadaKu berlisensi non-komersial (CC BY-NC): boleh untuk konten yang tidak dimonetisasi, wajib tulis kredit. Butuh yang boleh dimonetisasi? Coba genre <a href="#/lagu?genre=tradisional&pakai=${u.id}">Tradisional</a>.`
      : `Semua lagu ini boleh dipakai untuk ${u.nama.toLowerCase()}, asal kreditnya ditulis.`;
    const filters = u.komersial && ok && ok < list.length ? `
      <ul class="nav nav-pills nk-filter" role="tablist" aria-label="Saring lagu">
        <li class="nav-item"><button class="nav-link active" type="button" data-filter="all">Semua <span class="badge rounded-pill">${list.length}</span></button></li>
        <li class="nav-item"><button class="nav-link" type="button" data-filter="1">Boleh dimonetisasi <span class="badge rounded-pill">${ok}</span></button></li>
        <li class="nav-item"><button class="nav-link" type="button" data-filter="0">Non-komersial <span class="badge rounded-pill">${list.length - ok}</span></button></li>
      </ul>` : "";
    return `
      ${back("#/kebutuhan?genre=" + genre + "&pakai=" + u.id)}
      <h1 class="h2">Lagu ${genreName(genre)} untuk ${u.nama}</h1>
      <p class="lead">${esc(u.kurasi)}</p>
      <div class="infobar">${info}</div>
      ${filters}
      <div class="songs">${list.map((s) => songCard(s, u.id)).join("")}</div>
      <p class="hint">Klik lagu untuk melihat aturan pakainya. Arahkan kursor ke label untuk penjelasan singkat.</p>`;
  }
  function viewCari(q) {
    const term = (q.get("q") || "").trim();
    const ALIAS = { jogja: "yogyakarta", jogjakarta: "yogyakarta", yogya: "yogyakarta", padang: "sumatera barat", minang: "minangkabau" };
    const t = ALIAS[term.toLowerCase()] || term.toLowerCase();
    // Cari di judul & daerah dulu. Artis atau genre hanya dipakai kalau tidak ada yang cocok.
    const has = (v) => (v || "").toLowerCase().includes(t);
    // Daerah (provinsi atau kota di keterangan, mis. "Jakarta", "Bandung") ikut dicari bersama judul.
    const byTitle = t ? SONGS.filter((s) => has(s.judul) || has(s.daerah) || has(s.ket)) : [];
    const list = byTitle.length ? byTitle : t ? SONGS.filter((s) => has(s.artis) || has(genreName(s.genre))) : [];
    return `
      ${back("#/")}
      <h1 class="h2">Hasil pencarian</h1>
      <p class="lead">${term ? `Untuk “${esc(term)}”` : "Ketik judul lagu, artis, genre, atau daerah di kolom pencarian."}</p>
      ${term
        ? list.length
          ? `<div class="songs">${list.map((s) => songCard(s)).join("")}</div>`
          : `<div class="card empty">Tidak ada lagu yang cocok. Coba kata lain, atau <a href="#/cari">cari lewat genre</a>.</div>`
        : ""}`;
  }

  function viewDetail(id, q) {
    const s = byId(id);
    if (!s) return viewNotFound();
    const pakai = q.get("pakai") || "";
    const L = LABEL[s.label];
    const backHref = pakai ? `#/lagu?genre=${s.genre}&pakai=${pakai}` : "#/";
    const playing = currentId === s.id && !audio.paused;
    return `
      ${back(backHref)}
      <section class="detail">
        ${cover(s, "cover--hero")}
        <div>
          <h1>${esc(s.judul)}</h1>
          <p class="meta">${esc(s.artis)} · ${s.freesound ? "Freesound" : esc(s.album) + " · Yes No Wave"} · ${esc(s.lisensi)}</p>
          ${s.ket ? `<p class="ket">${esc(s.ket)}</p>` : ""}
          <div class="cocok"><span>Cocok untuk:</span>${(s.cocok || []).map((c) => `<a class="badge rounded-pill cocok__item" href="#/lagu?genre=${s.genre}&pakai=${c}">${esc(useOf(c).nama)}</a>`).join("")}<span class="gaya">${esc(s.gaya || "")}</span><span class="gaya">${ICON.pin} ${esc(s.daerah || "")}</span></div>
          <div class="card player">
            <button class="play ${playing ? "is-playing" : ""}" data-play="${s.id}" aria-label="Putar pratinjau ${esc(s.judul)}">${playing ? ICON.pause : ICON.play}</button>
            <span class="time" data-time-now>${currentId === s.id ? fmt(audio.currentTime) : "0:00"}</span>
            <div class="player__bar" data-seek="${s.id}" role="slider" aria-label="Posisi lagu" aria-valuemin="0" aria-valuemax="100" tabindex="0"><div class="player__fill" data-id="${s.id}"></div></div>
            <span class="time" data-time-dur>–:––</span>
          </div>
          <p class="src">${s.freesound ? "Pratinjau diputar langsung dari server resmi Freesound." : "Pratinjau diputar langsung dari arsip resmi Yes No Wave di Archive.org."}</p>
          <div class="status status--${s.label}">
            <span class="status__icon">${s.label === "cc0" ? ICON.check("#120E16") : "!"}</span>
            <div><b>${L.judul}</b><p>${L.isi}</p><button class="linkbtn" type="button" data-lic="${s.id}">Apa arti lisensi ${esc(s.lisensi)}?</button></div>
          </div>
          <div class="row-btns">
            <button class="btn btn--soft" type="button" data-copy="${s.id}">${ICON.copy} Salin kredit</button>
            ${dlBtn(s, "btn btn--ghost")}
          </div>
          ${dlNote(s)}
        </div>
      </section>
      <section class="rules">
        <div class="rule rule--ok"><h3>Boleh</h3><ul>${L.boleh.map((x) => `<li>${ICON.ok}${x}</li>`).join("")}</ul></div>
        <div class="rule rule--no"><h3>Tidak boleh</h3><ul>${L.tidak.map((x) => `<li>${ICON.no}${x}</li>`).join("")}</ul></div>
      </section>`;
  }

  function viewTersalin(id) {
    const s = byId(id);
    if (!s) return viewNotFound();
    return `
      <section class="done">
        <div class="done__check"><span><svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#0F2A1F" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 5 5 9-10"/></svg></span></div>
        <h1>Kredit tersalin!</h1>
        <p class="lead">Tinggal tempel di deskripsi videomu, lalu unduh lagunya dari situs resmi.</p>
        <div class="card credit">
          <small>TEKS KREDIT</small>
          <pre>${esc(creditText(s))}</pre>
        </div>
        <div class="row-btns">
          ${dlBtn(s, "btn btn--primary")}
          <a class="btn btn--ghost" href="#/cari">Cari lagu lain</a>
        </div>
        ${dlNote(s)}
        <p class="hint"><button class="back" style="margin:0;display:inline;text-decoration:underline" type="button" data-copy="${s.id}" data-stay="1">Salin lagi</button></p>
      </section>`;
  }

  function viewCaraPakai() {
    const steps = [
      ["wave", "Pilih genre & tempat pakai", "Pilih Pop, Dangdut, atau Tradisional, lalu di mana videomu akan diunggah."],
      ["list", "Cek label, lalu dengarkan", "Warna label langsung memberi tahu aturan pakai lagu itu."],
      ["copy", "Salin kredit & unduh resmi", "Tempel kredit di deskripsi, lalu unduh lagu dari situs resmi musisi."],
    ];
    const labels = [
      ["cc0", "Boleh dipakai di mana saja,", "tanpa wajib menulis kredit."],
      ["by", "Boleh dipakai, termasuk monetisasi,", "asal teks kreditnya ditulis."],
      ["nc", "Hanya untuk konten yang tidak", "menghasilkan uang, seperti tugas."],
    ];
    return `
      <h1 class="h2">Cara pakai NadaKu</h1>
      <p class="lead">Lagu musisi Indonesia dengan aturan pakai yang jelas.</p>
      <div class="steps">
        ${steps.map(([ic, t, d], i) => `
          <div class="card step">
            <span class="step__icon">${ICON[ic]}</span>
            <span class="step__num" aria-hidden="true">${i + 1}</span>
            <h3>${t}</h3><p>${d}</p>
          </div>`).join("")}
      </div>
      <h2 class="h3" style="font-size:24px;margin-top:56px">Arti label</h2>
      <div class="labels">
        ${labels.map(([k, a, b]) => `<div class="card labelcard">${pill(k)}<p>${a} <span>${b}</span></p></div>`).join("")}
      </div>
      <h2 class="h3" style="font-size:24px;margin-top:56px">Sumber lagu</h2>
      <div class="labels">
        <div class="card labelcard"><b>Yes No Wave Music</b><p>Netlabel pertama di Indonesia (Yogyakarta, 2007). Semua rilisan berlisensi CC BY-NC 4.0. <a href="https://yesnowave.com/about" target="_blank" rel="noopener">yesnowave.com</a></p></div>
        <div class="card labelcard"><b>Freesound</b><p>Rekaman alat musik tradisional Indonesia berlisensi CC0 dan CC BY 4.0. <a href="https://freesound.org" target="_blank" rel="noopener">freesound.org</a></p></div>
        <div class="card labelcard"><b>Unduh selalu dari sumbernya</b><p>NadaKu tidak menyimpan file lagu. Tombol unduh membawamu ke halaman resmi musisi atau perekam.</p></div>
      </div>
      <h2 class="h3" style="font-size:24px;margin-top:56px">Pertanyaan yang sering muncul</h2>
      <div class="accordion nk-faq" id="faq">
          <div class="accordion-item">
            <h3 class="accordion-header"><button class="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#faq0" aria-expanded="false" aria-controls="faq0">Kenapa daftar lagu berbeda untuk YouTube, TikTok, live, dan tugas?</button></h3>
            <div id="faq0" class="accordion-collapse collapse" data-bs-parent="#faq"><div class="accordion-body">Setiap tempat pakai punya kebutuhan berbeda. Video pendek butuh tempo cepat, siaran langsung butuh musik latar yang tenang, dan tugas kuliah cocok dengan musik yang punya cerita budaya. NadaKu memilihkan lagu sesuai kebutuhan itu, lalu memberi label aturan pakainya.</div></div>
          </div>
          <div class="accordion-item">
            <h3 class="accordion-header"><button class="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#faq1" aria-expanded="false" aria-controls="faq1">Kenapa lagu yang sama bisa beda lisensi di YouTube atau Spotify?</button></h3>
            <div id="faq1" class="accordion-collapse collapse" data-bs-parent="#faq"><div class="accordion-body">Lisensi melekat pada jalur rilisnya, bukan pada judul lagunya. Musisi bisa membagikan satu lagu gratis lewat netlabel dengan lisensi Creative Commons, lalu menjual versi lain lewat distributor yang mendaftarkannya ke Content ID. Pakai file dari sumber yang ditautkan NadaKu, dan simpan link halaman rilisnya.</div></div>
          </div>
          <div class="accordion-item">
            <h3 class="accordion-header"><button class="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#faq2" aria-expanded="false" aria-controls="faq2">Videoku kena klaim Content ID, padahal sudah pakai lagu dari NadaKu. Bagaimana?</button></h3>
            <div id="faq2" class="accordion-collapse collapse" data-bs-parent="#faq"><div class="accordion-body">Ajukan banding (dispute) di YouTube Studio. Lampirkan link halaman rilis resmi dan link lisensinya sebagai bukti. Pastikan juga kredit sudah tertulis di deskripsi video.</div></div>
          </div>
          <div class="accordion-item">
            <h3 class="accordion-header"><button class="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#faq3" aria-expanded="false" aria-controls="faq3">Apa bedanya CC0, CC BY, dan CC BY-NC?</button></h3>
            <div id="faq3" class="accordion-collapse collapse" data-bs-parent="#faq"><div class="accordion-body">CC0 berarti bebas dipakai tanpa syarat. CC BY boleh dipakai termasuk untuk konten yang dimonetisasi, asal kredit ditulis. CC BY-NC hanya untuk konten yang tidak menghasilkan uang, dan kredit tetap wajib ditulis.</div></div>
          </div>
          <div class="accordion-item">
            <h3 class="accordion-header"><button class="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#faq4" aria-expanded="false" aria-controls="faq4">Kenapa harus unduh dari situs resmi?</button></h3>
            <div id="faq4" class="accordion-collapse collapse" data-bs-parent="#faq"><div class="accordion-body">NadaKu tidak menyimpan file lagu. Mengunduh dari sumber resmi memastikan file yang kamu pakai adalah versi yang memang dibagikan dengan lisensi tersebut, bukan unggahan ulang orang lain.</div></div>
          </div>
      </div>
      <a class="btn btn--primary" style="margin-top:40px" href="#/cari">Mulai cari musik</a>`;
  }

  function viewNotFound() {
    return `<div class="card empty">Halaman tidak ditemukan. <a href="#/">Kembali ke Home</a></div>`;
  }

  /* ---------- router ---------- */
  function render() {
    const { parts, q } = parseHash();
    const [a, b] = parts;
    let html, nav = "";
    if (!a) { html = viewHome(); nav = "home"; }
    else if (a === "cari") { html = viewGenre(q); nav = "cari"; }
    else if (a === "kebutuhan") { html = viewKebutuhan(q); nav = "cari"; }
    else if (a === "lagu" && b) { html = viewDetail(b, q); nav = "cari"; }
    else if (a === "lagu") { html = viewDaftar(q); nav = "cari"; }
    else if (a === "tersalin" && b) { html = viewTersalin(b); nav = "cari"; }
    else if (a === "cari-lagu") { html = viewCari(q); nav = ""; }
    else if (a === "cara-pakai") { html = viewCaraPakai(); nav = "cara"; }
    else html = viewNotFound();

    app.innerHTML = `<div class="page-in">${html}</div>`;
    initBootstrap();
    document.querySelectorAll("[data-nav]").forEach((l) => {
      const on = l.dataset.nav === nav;
      l.classList.toggle("is-active", on);
      if (on) l.setAttribute("aria-current", "page"); else l.removeAttribute("aria-current");
    });
    const input = document.getElementById("searchInput");
    if (a !== "cari-lagu") input.value = "";
    else input.value = q.get("q") || "";
    syncPlayButtons();
    syncProgress();
    window.scrollTo(0, 0);
    const title = { home: "Home", cari: "Cari musik", cara: "Cara pakai" }[nav] || "Cari lagu";
    document.title = `NadaKu — ${title}`;
  }

  /* ---------- klik & interaksi ---------- */
  app.addEventListener("click", async (e) => {
    const play = e.target.closest("[data-play]");
    if (play) { e.preventDefault(); togglePlay(play.dataset.play); return; }

    const flt = e.target.closest("[data-filter]");
    if (flt) { applyFilter(flt); return; }

    const lic = e.target.closest("[data-lic]");
    if (lic) { openLicense(lic.dataset.lic); return; }

    const gen = e.target.closest("[data-genre]");
    if (gen) {
      location.hash = "#/cari?genre=" + gen.dataset.genre;
      return;
    }

    const use = e.target.closest("[data-use]");
    if (use) {
      const { q } = parseHash();
      location.hash = `#/kebutuhan?genre=${q.get("genre") || "pop"}&pakai=${use.dataset.use}`;
      return;
    }

    const copy = e.target.closest("[data-copy]");
    if (copy) {
      const s = byId(copy.dataset.copy);
      const ok = await copyText(creditText(s));
      if (copy.dataset.stay) { toast(ok ? "Kredit tersalin lagi" : "Gagal menyalin, salin manual dari kotak kredit"); return; }
      if (ok) location.hash = "#/tersalin/" + s.id;
      else { location.hash = "#/tersalin/" + s.id; setTimeout(() => toast("Salin manual dari kotak kredit"), 300); }
      return;
    }

    const bar = e.target.closest("[data-seek]");
    if (bar && bar.dataset.seek === currentId && audio.duration) {
      const r = bar.getBoundingClientRect();
      audio.currentTime = ((e.clientX - r.left) / r.width) * audio.duration;
    }
  });

  app.addEventListener("keydown", (e) => {
    const bar = e.target.closest && e.target.closest("[data-seek]");
    if (!bar || bar.dataset.seek !== currentId || !audio.duration) return;
    if (e.key === "ArrowRight") audio.currentTime = Math.min(audio.duration, audio.currentTime + 5);
    if (e.key === "ArrowLeft") audio.currentTime = Math.max(0, audio.currentTime - 5);
  });

  document.getElementById("searchForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const v = document.getElementById("searchInput").value.trim();
    location.hash = "#/cari-lagu?q=" + encodeURIComponent(v);
  });

  // pemilihan genre/kebutuhan tidak perlu lompat ke atas halaman
  let lastRoute = parseHash().parts[0] || "";
  window.addEventListener("hashchange", () => {
    const y = window.scrollY;
    const route = parseHash().parts[0] || "";
    const keepScroll = route === lastRoute && (route === "cari" || route === "kebutuhan");
    lastRoute = route;
    render();
    if (keepScroll) window.scrollTo(0, y);
  });

  render();
})();
