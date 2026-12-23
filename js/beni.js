/* 2048 Versi Beni — pengaturan, tema, mode gelap, suara, getar, D-pad, statistik */
(function () {
  "use strict";
  var KEY = "beni2048Settings";
  var settings = { dark: false, theme: "klasik", sound: true, vibrate: true };
  try {
    var saved = JSON.parse(localStorage.getItem(KEY) || "null");
    if (saved) for (var k in settings) if (k in saved) settings[k] = saved[k];
  } catch (e) {}

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch (e) {}
  }

  var audioCtx = null;
  function beep(freq, dur, type, gainVal) {
    if (!settings.sound) return;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === "suspended") audioCtx.resume();
      var o = audioCtx.createOscillator();
      var g = audioCtx.createGain();
      o.type = type || "sine";
      o.frequency.value = freq;
      g.gain.setValueAtTime(gainVal || 0.06, audioCtx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + dur);
      o.connect(g); g.connect(audioCtx.destination);
      o.start(); o.stop(audioCtx.currentTime + dur);
    } catch (e) {}
  }

  window.Beni2048 = {
    onMove: function (info) {
      if (info.maxMerged > 0) {
        // nada naik mengikuti besar ubin hasil gabungan
        var step = Math.min(10, Math.round(Math.log2(info.maxMerged)));
        beep(320 + step * 55, 0.16, "triangle", 0.08);
        if (settings.vibrate && navigator.vibrate) {
          navigator.vibrate(info.maxMerged >= 512 ? [40, 30, 60] :
                            info.maxMerged >= 128 ? 35 : 15);
        }
      } else {
        beep(220, 0.07, "sine", 0.035);
      }
      updateStats();
    }
  };

  function apply() {
    document.body.classList.toggle("beni-dark", !!settings.dark);
    document.body.setAttribute("data-theme", settings.theme);
    var darkBtn = document.getElementById("beniDark");
    if (darkBtn) darkBtn.textContent = settings.dark ? "☀ Terang" : "🌙 Gelap";
    var soundBtn = document.getElementById("beniSound");
    if (soundBtn) {
      soundBtn.textContent = settings.sound ? "🔊 Suara" : "🔇 Suara";
      soundBtn.classList.toggle("off", !settings.sound);
    }
    var vibBtn = document.getElementById("beniVibrate");
    if (vibBtn) {
      vibBtn.textContent = settings.vibrate ? "📳 Getar" : "📴 Getar";
      vibBtn.classList.toggle("off", !settings.vibrate);
    }
    var sel = document.getElementById("beniTheme");
    if (sel) sel.value = settings.theme;
    save();
  }

  function fmtTime(ms) {
    var s = Math.floor(ms / 1000);
    var m = Math.floor(s / 60);
    s = s % 60;
    return m + ":" + (s < 10 ? "0" : "") + s;
  }

  function updateStats() {
    var gm = window.gameManager;
    if (!gm) return;
    var mv = document.getElementById("beniMoves");
    var mx = document.getElementById("beniMaxTile");
    var tm = document.getElementById("beniTime");
    if (mv) mv.textContent = gm.moves || 0;
    if (mx) mx.textContent = gm.maxTile ? gm.maxTile() : 0;
    if (tm) tm.textContent = fmtTime(Date.now() - (gm.startTime || Date.now()));
    var undo = document.getElementById("beniUndo");
    if (undo) undo.classList.toggle("off", !(gm.history && gm.history.length));
  }

  function init() {
    apply();
    var undo = document.getElementById("beniUndo");
    if (undo) undo.addEventListener("click", function () {
      if (window.gameManager && window.gameManager.undo()) {
        beep(180, 0.1, "sine", 0.05);
        updateStats();
      }
    });
    var darkBtn = document.getElementById("beniDark");
    if (darkBtn) darkBtn.addEventListener("click", function () {
      settings.dark = !settings.dark; apply();
    });
    var sel = document.getElementById("beniTheme");
    if (sel) sel.addEventListener("change", function () {
      settings.theme = sel.value; apply();
    });
    var soundBtn = document.getElementById("beniSound");
    if (soundBtn) soundBtn.addEventListener("click", function () {
      settings.sound = !settings.sound; apply();
      if (settings.sound) beep(440, 0.1, "triangle", 0.06);
    });
    var vibBtn = document.getElementById("beniVibrate");
    if (vibBtn) vibBtn.addEventListener("click", function () {
      settings.vibrate = !settings.vibrate; apply();
      if (settings.vibrate && navigator.vibrate) navigator.vibrate(20);
    });
    var pad = document.querySelectorAll(".beni-dpad button");
    for (var i = 0; i < pad.length; i++) {
      (function (btn) {
        btn.addEventListener("click", function () {
          if (window.gameManager) window.gameManager.move(parseInt(btn.getAttribute("data-dir"), 10));
        });
      })(pad[i]);
    }
    setInterval(updateStats, 500);
    updateStats();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
