// xX_jzume_Xx's profile scripts. everything here is optional decoration:
// the page reads fine without any of it.
(function () {
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };
  var $ = function (id) { return document.getElementById(id); };

  /* ---------------------------------------------------------- profile pic */
  var cv = $("pfp");
  if (cv && cv.getContext) {
    var g = cv.getContext("2d");
    var draw = function (glitch) {
      var N = 32, x, y;
      for (y = 0; y < N; y++) {               // background: purple to pink
        var t = y / N;
        g.fillStyle = "rgb(" + Math.round(70 + 170 * t) + "," + Math.round(20 + 20 * t) + "," + Math.round(120 - 20 * t) + ")";
        g.fillRect(0, y, N, 1);
      }
      for (y = 0; y < N; y++) for (x = 0; x < N; x++) {   // face
        var dx = x - 15.5, dy = y - 15.5, r = Math.sqrt(dx * dx + dy * dy);
        if (r < 11.5) { g.fillStyle = r > 10.3 ? "#2ee6ff" : "#ffd84d"; g.fillRect(x, y, 1, 1); }
      }
      g.fillStyle = "#1a0826";
      g.fillRect(11, 11, 2, 4); g.fillRect(19, 11, 2, 4);              // eyes
      [[10, 18], [11, 19], [12, 20], [13, 20], [14, 21], [15, 21], [16, 21], [17, 21], [18, 20], [19, 20], [20, 19], [21, 18]]
        .forEach(function (p) { g.fillRect(p[0], p[1], 1, 1); });       // smile
      g.fillStyle = "#ff2e88"; g.fillRect(9, 16, 2, 1); g.fillRect(21, 16, 2, 1); // blush
      g.fillStyle = "rgba(0,0,0,.18)";
      for (y = 0; y < N; y += 2) g.fillRect(0, y, N, 1);                // scanlines
      if (glitch) {
        for (var i = 0; i < 4; i++) {
          var row = Math.floor(Math.random() * N), h = 1 + Math.floor(Math.random() * 3);
          var off = Math.floor(Math.random() * 7) - 3;
          var strip = g.getImageData(0, row, N, h);
          g.putImageData(strip, off, row);
          g.fillStyle = Math.random() > .5 ? "rgba(46,230,255,.5)" : "rgba(255,46,136,.5)";
          g.fillRect(0, row, N, 1);
        }
      }
    };
    draw(false);
    if (!reduce) {
      setInterval(function () {
        draw(true);
        setTimeout(function () { draw(false); }, 140);
      }, 2600);
    }
  }

  /* ---------------------------------------------------------- layouts */
  var themes = [["emo", "emo night"], ["scene", "scene kid"], ["nt", "NT 4.0 tribute"]];
  var ti = Math.max(0, themes.map(function (t) { return t[0]; }).indexOf(store.get("jz-theme")));
  var applyTheme = function () {
    document.body.setAttribute("data-theme", themes[ti][0]);
    var n = $("theme-name"); if (n) n.textContent = themes[ti][1];
  };
  applyTheme();
  var tb = $("theme");
  if (tb) tb.addEventListener("click", function () {
    ti = (ti + 1) % themes.length; applyTheme(); store.set("jz-theme", themes[ti][0]);
  });

  /* ---------------------------------------------------------- sparkles */
  var sparkOn = !reduce && store.get("jz-sparkles") !== "off" && window.matchMedia("(pointer: fine)").matches;
  var sb = $("sparkles");
  var showSpark = function () {
    if (!sb) return;
    sb.setAttribute("aria-pressed", String(sparkOn));
    sb.querySelector("span").textContent = sparkOn ? "on" : "off";
  };
  showSpark();
  if (sb) sb.addEventListener("click", function () {
    sparkOn = !sparkOn; store.set("jz-sparkles", sparkOn ? "on" : "off"); showSpark();
  });
  var glyphs = ["✦", "✧", "★", "⋆", "♥"];
  var cols = ["#ff2e88", "#9b5cff", "#2ee6ff", "#fff200", "#ffffff"];
  var last = 0;
  document.addEventListener("pointermove", function (e) {
    if (!sparkOn || e.pointerType !== "mouse") return;
    var now = performance.now();
    if (now - last < 45) return;
    last = now;
    var s = document.createElement("span");
    s.className = "sparkle";
    s.setAttribute("aria-hidden", "true");
    s.textContent = glyphs[Math.floor(Math.random() * glyphs.length)];
    s.style.left = e.clientX + "px"; s.style.top = e.clientY + "px";
    s.style.color = cols[Math.floor(Math.random() * cols.length)];
    s.style.setProperty("--dx", (Math.random() * 30 - 15) + "px");
    document.body.appendChild(s);
    setTimeout(function () { s.remove(); }, 950);
  }, { passive: true });

  /* ---------------------------------------------------------- forward */
  var share = $("share");
  if (share) share.addEventListener("click", function () {
    var out = $("share-out");
    var done = function (msg) { if (out) out.textContent = msg; };
    if (navigator.clipboard) navigator.clipboard.writeText("https://jzu.me/").then(function () { done("(copied! ✨)"); }, function () { done("(copy failed. it's jzu.me)"); });
    else done("(it's jzu.me)");
  });

  /* ---------------------------------------------------------- profile song */
  // merge_conflict (8-bit). A minor, four chords, 132 bpm.
  var play = $("play"), ctx = null, timer = null, step = 0, nextT = 0, analyser = null, raf = 0;
  var hz = function (m) { return 440 * Math.pow(2, (m - 69) / 12); };
  var chords = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]; // Am F C G
  var lead = [76, 0, 76, 74, 72, 0, 69, 0,   72, 0, 72, 74, 76, 0, 77, 76,
              79, 0, 76, 0, 72, 74, 76, 0,   74, 0, 71, 0, 67, 0, 71, 74];
  var E = 60 / 132 / 2; // one eighth note
  var tone = function (type, f, t, len, vol) {
    var o = ctx.createOscillator(), a = ctx.createGain();
    o.type = type; o.frequency.value = f;
    a.gain.setValueAtTime(vol, t);
    a.gain.exponentialRampToValueAtTime(0.0008, t + len);
    o.connect(a); a.connect(analyser);
    o.start(t); o.stop(t + len + 0.02);
  };
  var schedule = function () {
    while (nextT < ctx.currentTime + 0.15) {
      var bar = Math.floor(step / 8) % 4, s = step % 32, c = chords[bar];
      if (lead[s]) tone("square", hz(lead[s]), nextT, E * 0.9, 0.07);
      tone("square", hz(c[step % 3] + 12), nextT, E * 0.5, 0.025);           // arpeggio
      if (step % 2 === 0) tone("triangle", hz(c[0] - 12), nextT, E * 1.8, 0.22); // bass
      if (step % 4 === 2) {                                                    // snare-ish noise
        var b = ctx.createBuffer(1, ctx.sampleRate * 0.06, ctx.sampleRate), d = b.getChannelData(0);
        for (var i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
        var n = ctx.createBufferSource(), ng = ctx.createGain(); ng.gain.value = 0.08;
        n.buffer = b; n.connect(ng); ng.connect(analyser); n.start(nextT);
      }
      nextT += E; step++;
    }
  };
  var bars = document.querySelectorAll(".eq i");
  var meter = function () {
    var data = new Uint8Array(analyser.frequencyBinCount);
    analyser.getByteFrequencyData(data);
    for (var i = 0; i < bars.length; i++) bars[i].style.height = (4 + data[2 + i * 5] / 255 * 18) + "px";
    raf = requestAnimationFrame(meter);
  };
  var setPlaying = function (on) {
    play.setAttribute("aria-pressed", String(on));
    play.querySelector(".play-ico").textContent = on ? "■" : "▶";
    play.querySelector(".play-label").textContent = on ? "Stop" : "Play";
  };
  if (play) play.addEventListener("click", function () {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (timer) {
      clearInterval(timer); timer = null; cancelAnimationFrame(raf);
      bars.forEach(function (b) { b.style.height = "4px"; });
      ctx.suspend(); setPlaying(false); return;
    }
    if (!ctx) {
      ctx = new AC();
      analyser = ctx.createAnalyser(); analyser.fftSize = 128;
      var master = ctx.createGain(); master.gain.value = 0.6;
      analyser.connect(master); master.connect(ctx.destination);
    }
    ctx.resume();
    step = 0; nextT = ctx.currentTime + 0.05;
    timer = setInterval(schedule, 40); schedule();
    if (!reduce) meter();
    setPlaying(true);
  });

  /* ---------------------------------------------------------- guestbook */
  // giscus, themed to match whichever layout is on.
  var gbTheme = function () {
    return { emo: "noborder_light", scene: "noborder_dark", nt: "light" }[themes[ti][0]] || "preferred_color_scheme";
  };
  var gb = $("guestbook");
  var loadGuestbook = function () {
    if (!gb || gb.getAttribute("data-loaded")) return;
    gb.setAttribute("data-loaded", "1");
    var s = document.createElement("script");
    s.src = "https://giscus.app/client.js";
    s.async = true;
    s.crossOrigin = "anonymous";
    var cfg = {
      "data-repo": gb.dataset.repo, "data-repo-id": gb.dataset.repoId,
      "data-category": gb.dataset.category, "data-category-id": gb.dataset.categoryId,
      "data-mapping": "specific", "data-term": "Guestbook", "data-strict": "1",
      "data-reactions-enabled": "1", "data-emit-metadata": "0",
      "data-input-position": "top", "data-theme": gbTheme(), "data-lang": "en", "data-loading": "lazy"
    };
    Object.keys(cfg).forEach(function (k) { s.setAttribute(k, cfg[k]); });
    gb.appendChild(s);
    var w = gb.querySelector(".gb-wait");
    window.addEventListener("message", function (e) {
      if (e.origin === "https://giscus.app" && w) { w.remove(); w = null; }
    });
  };
  if (gb) {
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (es) {
        if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); loadGuestbook(); }
      }, { rootMargin: "400px" });
      io.observe(gb);
    } else loadGuestbook();
  }
  if (tb) tb.addEventListener("click", function () {
    var f = document.querySelector("iframe.giscus-frame");
    if (f) f.contentWindow.postMessage({ giscus: { setConfig: { theme: gbTheme() } } }, "https://giscus.app");
  });

  /* ---------------------------------------------------------- live facts */
  var get = function (url) {
    return fetch(url, { headers: { Accept: "application/vnd.github+json" } })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
  };
  var fmt = function (iso) {
    return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
  };

  get("https://api.github.com/repos/JZUME/daytona/commits?per_page=5").then(function (list) {
    var ul = $("blog-list");
    if (!ul || !list.length) return;
    ul.textContent = "";
    list.forEach(function (c) {
      var title = c.commit.message.split("\n")[0].replace(/(\s*\(#\d+\))+$/, "");
      var li = document.createElement("li");
      var w = document.createElement("span"); w.className = "when"; w.textContent = fmt(c.commit.author.date);
      var a = document.createElement("a"); a.href = c.html_url; a.textContent = "(view more)";
      li.appendChild(w); li.appendChild(document.createTextNode(title + " ")); li.appendChild(a);
      ul.appendChild(li);
    });
  }).catch(function () {});

  get("https://api.github.com/repos/JZUME/daytona/commits/main/check-runs?per_page=50").then(function (r) {
    var runs = r.check_runs || [];
    if (!runs.length) return;
    var pending = runs.some(function (c) { return c.status !== "completed"; });
    var bad = runs.some(function (c) { return c.conclusion === "failure" || c.conclusion === "timed_out"; });
    var mood = pending ? "😬 waiting on CI. don't talk to me"
             : bad ? "😭 Daytona's CI is red. it's fine. i'm fine"
             : "😌 Daytona's CI is green. thriving";
    $("mood").textContent = mood;
    $("mood-note").textContent = "Live from Daytona's CI on main, as of just now.";
  }).catch(function () {});
})();
