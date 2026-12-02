/* =========================================================
   js/script.js  |  IMD318 Personal Website
   Fungsi: 1) jam masa nyata      2) salam ikut waktu
           3) kesan menaip        4) HUD & kiraan "rendering"
           5) notifikasi (toast)  6) kaunter lawatan & tarikh ubah suai
           7) carian halaman      8) pilihan aksesibiliti
           9) lightbox galeri
   ========================================================= */
(function () {
  "use strict";

  /* ---------- Pembantu ---------- */
  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }

  // localStorage boleh gagal (mod peribadi dll.), jadi bungkus dengan try/catch
  function load(k, d) { try { var v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  // masa mengikut zon Malaysia (UTC+8)
  function myTime(opts) {
    var o = { timeZone: "Asia/Kuala_Lumpur" };
    for (var k in opts) { o[k] = opts[k]; }
    return new Date().toLocaleString("en-GB", o);
  }

  var body = document.body;

  /* ---------- 1) JAM ---------- */
  function tick() {
    var el = $("#clock");
    if (el) { el.textContent = myTime({ hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }); }
  }
  tick();
  setInterval(tick, 1000);

  /* ---------- 2) SALAM IKUT WAKTU ---------- */
  var greet = $("#greeting");
  if (greet) {
    var h = parseInt(myTime({ hour: "2-digit", hour12: false }), 10) % 24;
    var s = h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
    greet.textContent = s + ", visitor!";
  }

  /* ---------- 3) KESAN MENAIP ---------- */
  var typed = $("#typed");
  if (typed) {
    var txt = typed.getAttribute("data-type") || "", i = 0;
    if (body.classList.contains("no-motion")) {
      typed.textContent = txt;
    } else {
      typed.textContent = "";
      (function type() {
        if (i <= txt.length) { typed.textContent = txt.slice(0, i++); setTimeout(type, 55); }
      })();
    }
  }

  /* ---------- 4) HUD & RENDERING ---------- */
  var render = $("#render");
  if (render) {
    var p = 0;
    var timer = setInterval(function () {
      p += 3;
      if (p >= 87) { p = 87; clearInterval(timer); }
      render.textContent = p;
    }, 40);
  }
  var hx = $("#hx"), hy = $("#hy"), hz = $("#hz");
  if (hx && hy && hz) {
    setInterval(function () {
      hx.textContent = (Math.random() * 90).toFixed(4);
      hy.textContent = "-" + (Math.random() * 90).toFixed(4);
      hz.textContent = (Math.random() * 90).toFixed(4);
    }, 1500);
  }

  /* ---------- 5) NOTIFIKASI ---------- */
  function toast(msg) {
    var d = document.createElement("div");
    d.className = "toast";
    d.setAttribute("role", "status");
    d.textContent = msg;
    document.body.appendChild(d);
    setTimeout(function () { d.classList.add("out"); }, 3200);
    setTimeout(function () { if (d.parentNode) { d.parentNode.removeChild(d); } }, 3800);
  }
  $$("[data-toast]").forEach(function (b) {
    b.addEventListener("click", function () { toast(b.getAttribute("data-toast")); });
  });
  // notifikasi selamat datang sekali setiap sesi
  try {
    if ($("#greeting") && !sessionStorage.getItem("imd318_welcome")) {
      sessionStorage.setItem("imd318_welcome", "1");
      setTimeout(function () { toast("System started. Welcome to my website!"); }, 900);
    }
  } catch (e) {}

  /* ---------- 6) KAUNTER LAWATAN & TARIKH UBAH SUAI ---------- */
  var visits = $("#visits");
  if (visits) {
    var n = parseInt(load("imd318_visits", "0"), 10) + 1;
    save("imd318_visits", String(n));
    visits.textContent = n;
  }
  var lastmod = $("#lastmod");
  if (lastmod) {
    var d = new Date(document.lastModified);
    lastmod.textContent = isNaN(d) ? "-" : d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  }

  /* ---------- 7) CARIAN HALAMAN ---------- */
  var PAGES = [
    { t: "Home",       u: "index.html",      k: "home main hero about skills map status links" },
    { t: "Biodata",    u: "biodata.html",    k: "personal name age interests hobbies skills goals" },
    { t: "Experience", u: "experience.html", k: "experience work projects volunteering jobs roles" },
    { t: "Education",  u: "education.html",  k: "education school university timetable results cgpa subjects" },
    { t: "Family",     u: "family.html",     k: "family father mother siblings family tree" },
    { t: "Gallery",    u: "gallery.html",    k: "gallery photos pictures audio video animation multimedia" },
    { t: "Sitemap",    u: "sitemap.html",    k: "sitemap author contact references links" }
  ];
  var input = $("#q"), list = $("#results");
  if (input && list) {
    input.addEventListener("input", function () {
      var q = input.value.trim().toLowerCase();
      list.innerHTML = "";
      if (!q) { list.classList.remove("show"); return; }
      var hits = PAGES.filter(function (pg) { return (pg.t + " " + pg.k).toLowerCase().indexOf(q) !== -1; });
      if (!hits.length) {
        var none = document.createElement("li");
        var sp = document.createElement("span");
        sp.textContent = "No results";
        none.appendChild(sp); list.appendChild(none);
      }
      hits.forEach(function (pg) {
        var li = document.createElement("li"), a = document.createElement("a");
        a.href = pg.u; a.textContent = pg.t;
        li.appendChild(a); list.appendChild(li);
      });
      list.classList.add("show");
    });
    document.addEventListener("click", function (e) {
      if (!e.target.closest(".search")) { list.classList.remove("show"); }
    });
  }

  /* ---------- 8) AKSESIBILITI ---------- */
  var size = parseInt(load("imd318_size", "100"), 10) || 100;
  var flags = { contrast: "hc", textonly: "text-only", motion: "no-motion" };

  function applySize() {
    document.documentElement.style.fontSize = size + "%";
    save("imd318_size", String(size));
  }
  function syncButtons() {
    $$("[data-a11y]").forEach(function (b) {
      var k = b.getAttribute("data-a11y");
      if (flags[k]) { b.setAttribute("aria-pressed", body.classList.contains(flags[k]) ? "true" : "false"); }
    });
  }
  applySize();
  Object.keys(flags).forEach(function (k) {
    if (load("imd318_" + k, "0") === "1") { body.classList.add(flags[k]); }
  });
  syncButtons();

  $$("[data-a11y]").forEach(function (b) {
    b.addEventListener("click", function () {
      var k = b.getAttribute("data-a11y");
      if (k === "font-up")   { size = Math.min(150, size + 10); applySize(); }
      if (k === "font-down") { size = Math.max(80, size - 10); applySize(); }
      if (flags[k]) {
        var on = body.classList.toggle(flags[k]);
        save("imd318_" + k, on ? "1" : "0");
      }
      if (k === "reset") {
        size = 100; applySize();
        Object.keys(flags).forEach(function (f) { body.classList.remove(flags[f]); save("imd318_" + f, "0"); });
      }
      syncButtons();
    });
  });

  /* ---------- 9) LIGHTBOX GALERI ---------- */
  var zooms = $$("a.zoom");
  if (zooms.length) {
    var box = document.createElement("div");
    box.className = "lightbox";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-label", "Enlarged image view");
    box.innerHTML = '<button type="button" class="btn">Close [Esc]</button><figure><img alt=""><figcaption></figcaption></figure>';
    document.body.appendChild(box);
    var bigImg = $("img", box), cap = $("figcaption", box);
    function close() { box.classList.remove("open"); }
    zooms.forEach(function (a) {
      a.addEventListener("click", function (e) {
        e.preventDefault();
        bigImg.src = a.href;
        bigImg.alt = $("img", a).alt;
        cap.textContent = a.getAttribute("data-caption") || "";
        box.classList.add("open");
      });
    });
    box.addEventListener("click", close);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") { close(); } });
  }
})();
