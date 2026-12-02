/* TerraFlow Auth — shared behaviour for /login and /register.
   Animated bubble canvas, card tilt, droplet progress gauge,
   password strength, ripple button, demo session handling.
   No changes to the main TerraFlow page. */
(function () {
  "use strict";
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- toast ---------- */
  var toastEl = $("#toast"), toastTimer = null;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("show"); }, 3200);
  }

  /* ---------- bubble canvas ---------- */
  var canvas = $("#drops"), ctx = canvas.getContext("2d"), bubbles = [], W = 0, H = 0, mx = 0.5, my = 0.5;
  function resize() {
    W = canvas.width = window.innerWidth; H = canvas.height = window.innerHeight;
  }
  function spawn(n) {
    bubbles = [];
    for (var i = 0; i < n; i++) bubbles.push(newBubble(true));
  }
  function newBubble(anywhere) {
    var r = 1.5 + Math.random() * 7;
    return {
      x: Math.random() * W,
      y: anywhere ? Math.random() * H : H + r + Math.random() * 40,
      r: r, vy: 0.12 + Math.random() * 0.45, sway: Math.random() * Math.PI * 2,
      swaySpeed: 0.004 + Math.random() * 0.01, a: 0.05 + Math.random() * 0.22,
      hue: Math.random() < 0.75 ? "101,198,157" : "120,190,220"
    };
  }
  function tick() {
    ctx.clearRect(0, 0, W, H);
    var px = (mx - 0.5) * 18, py = (my - 0.5) * 12;
    for (var i = 0; i < bubbles.length; i++) {
      var b = bubbles[i];
      b.y -= b.vy; b.sway += b.swaySpeed;
      var x = b.x + Math.sin(b.sway) * 14 + px * (b.r / 8), y = b.y + py * (b.r / 8);
      if (b.y < -12) bubbles[i] = newBubble(false);
      ctx.beginPath(); ctx.arc(x, y, b.r, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(" + b.hue + "," + b.a + ")"; ctx.fill();
      ctx.beginPath(); ctx.arc(x - b.r * 0.3, y - b.r * 0.3, b.r * 0.28, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255,255,255," + (b.a + 0.12) + ")"; ctx.fill();
    }
    if (!reduceMotion) requestAnimationFrame(tick);
  }
  window.addEventListener("resize", function () { resize(); spawn(bubbles.length || 46); });
  window.addEventListener("pointermove", function (e) { mx = e.clientX / W; my = e.clientY / H; }, { passive: true });
  resize(); spawn(46);
  if (reduceMotion) { ctx.clearRect(0, 0, W, H); } else { tick(); }

  /* ---------- card tilt (desktop, motion-safe) ---------- */
  var card = $("#authCard");
  if (card && !reduceMotion && window.matchMedia("(pointer: fine)").matches) {
    var stage = card.parentElement;
    stage.addEventListener("pointermove", function (e) {
      var r = card.getBoundingClientRect();
      var rx = ((e.clientY - r.top) / r.height - 0.5) * -5;
      var ry = ((e.clientX - r.left) / r.width - 0.5) * 6;
      card.style.setProperty("--rx", rx.toFixed(2) + "deg");
      card.style.setProperty("--ry", ry.toFixed(2) + "deg");
    });
    stage.addEventListener("pointerleave", function () {
      card.style.setProperty("--rx", "0deg"); card.style.setProperty("--ry", "0deg");
    });
  }

  /* ---------- droplet gauge ---------- */
  var dropLevel = $("#dropLevel"), dropPct = $("#dropPct");
  var form = $("form[data-mode]");
  var mode = form ? form.getAttribute("data-mode") : "login";
  function updateGauge() {
    if (!dropLevel) return;
    var fields = $$("form[data-mode] input[required]");
    var valid = 0;
    fields.forEach(function (f) { if (f.value.trim() && !f.classList.contains("invalid")) valid++; });
    var pct = fields.length ? Math.round((valid / fields.length) * 100) : 0;
    dropLevel.style.transform = "translateY(" + (118 - pct * 1.18) + "px)";
    if (dropPct) dropPct.textContent = pct + "%";
  }

  /* ---------- password strength ---------- */
  var pw = $("#password"), strengthBox = $("#strength");
  function scorePw(v) {
    var s = 0;
    if (v.length >= 8) s++;
    if (/[a-z]/.test(v) && /[A-Z]/.test(v)) s++;
    if (/\d/.test(v)) s++;
    if (/[^A-Za-z0-9]/.test(v)) s++;
    return s;
  }
  function updateStrength() {
    if (!pw || !strengthBox) return;
    var v = pw.value, s = v ? scorePw(v) : 0;
    var labels = ["", "Weak", "Fair", "Good", "Strong"];
    var colors = ["", "#d28a28", "#d28a28", "#3aa981", "#087f65"];
    $$(".seg", strengthBox).forEach(function (seg, i) {
      seg.classList.toggle("lit", i < s);
      var fill = $("i", seg); if (fill) fill.style.background = colors[s] || "#087f65";
    });
    var lbl = $(".lbl", strengthBox);
    if (lbl) { lbl.textContent = v ? labels[s] : "Strength"; lbl.style.color = colors[s] || ""; }
  }

  /* ---------- eye toggles ---------- */
  $$(".eye").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var input = document.getElementById(btn.getAttribute("data-for"));
      if (!input) return;
      var show = input.type === "password";
      input.type = show ? "text" : "password";
      btn.setAttribute("aria-label", show ? "Hide password" : "Show password");
      btn.innerHTML = show ? eyeOffSvg() : eyeSvg();
      input.focus();
    });
  });
  function eyeSvg() {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>';
  }
  function eyeOffSvg() {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.6 10.6 0 0 1 12 19c-6.5 0-10-7-10-7a17.6 17.6 0 0 1 4.06-4.94M9.9 4.24A9.5 9.5 0 0 1 12 5c6.5 0 10 7 10 7a17.7 17.7 0 0 1-2.16 3.19M14.12 14.12a3 3 0 1 1-4.24-4.24"/><line x1="2" y1="2" x2="22" y2="22"/></svg>';
  }

  /* ---------- live validation ---------- */
  function markField(input, ok, msg) {
    input.classList.toggle("valid", ok);
    input.classList.toggle("invalid", !ok);
    var m = input.closest(".field").querySelector(".msg");
    if (m) { m.textContent = msg || ""; m.classList.toggle("show", !ok && !!msg); }
  }
  $$("form[data-mode] input").forEach(function (input) {
    input.addEventListener("input", function () {
      input.classList.remove("invalid");
      var m = input.closest(".field").querySelector(".msg");
      if (m) m.classList.remove("show");
      if (input === pw) updateStrength();
      if (input.id === "confirm" && pw) {
        markField(input, input.value === pw.value, input.value ? "Passwords do not match" : "");
      }
      updateGauge();
    });
    input.addEventListener("blur", function () {
      if (input.type === "email" && input.value) {
        markField(input, /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(input.value), "Enter a valid email address");
      }
      updateGauge();
    });
  });
  updateGauge();

  /* ---------- ripple on submit button ---------- */
  $$(".btn-auth").forEach(function (btn) {
    btn.addEventListener("click", function (e) {
      if (btn.disabled) return;
      var r = btn.getBoundingClientRect(), d = Math.max(r.width, r.height) * 2.1;
      var s = document.createElement("span");
      s.className = "ripple";
      s.style.width = s.style.height = d + "px";
      s.style.left = (e.clientX - r.left - d / 2) + "px";
      s.style.top = (e.clientY - r.top - d / 2) + "px";
      btn.appendChild(s);
      setTimeout(function () { s.remove(); }, 700);
    });
  });

  /* ---------- submit ---------- */
  var errBox = $("#formError"), doneBox = $("#doneBox"), submitBtn = $("#submitBtn");
  function showError(msg) {
    errBox.textContent = msg;
    errBox.classList.add("show");
    card.classList.remove("shake"); void card.offsetWidth; card.classList.add("shake");
  }
  function setBusy(busy, label) {
    submitBtn.disabled = busy;
    submitBtn.innerHTML = busy
      ? '<span class="spin"></span><span class="lbl">' + label + '</span>'
      : '<span class="lbl">' + label + '</span>';
  }
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      errBox.classList.remove("show");
      var data = {};
      $$("input", form).forEach(function (i) {
        if (i.type === "checkbox") data[i.name] = i.checked; else data[i.name] = i.value.trim();
      });
      if (mode === "register") {
        if (data.password !== data.confirm) { showError("Passwords do not match."); return; }
        if (data.password.length < 8) { showError("Password must be at least 8 characters."); return; }
        if (!data.terms) { showError("Please accept the terms to create an account."); return; }
      }
      setBusy(true, mode === "register" ? "Creating your account…" : "Signing you in…");
      fetch("/api/auth/" + mode, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      }).then(function (r) { return r.json().then(function (j) { return { ok: r.ok, status: r.status, body: j }; }); })
      .then(function (res) {
        if (!res.ok) {
          setBusy(false, mode === "register" ? "Create account" : "Sign in");
          showError(res.body.detail || "Something went wrong. Please try again.");
          return;
        }
        try { localStorage.setItem("tf_token", res.body.token); } catch (e) {}
        if (data.remember) { try { localStorage.setItem("tf_email", data.email); } catch (e) {} }
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<svg class="check" viewBox="0 0 24 24"><path d="M4 12.5 9.5 18 20 6.5"/></svg><span class="lbl">' +
          (mode === "register" ? "Account created" : "Welcome back") + '</span>';
        $("#doneName").textContent = res.body.name || data.email;
        doneBox.classList.add("show");
        toast(mode === "register" ? "Account created — welcome to TerraFlow." : "Signed in — welcome back.");
        form.querySelectorAll("input,button").forEach(function (el) { if (el !== submitBtn) el.disabled = true; });
      })
      .catch(function () {
        setBusy(false, mode === "register" ? "Create account" : "Sign in");
        showError("Could not reach the server. Check your connection and try again.");
      });
    });
  }

  /* ---------- demo extras ---------- */
  var forgot = $("#forgotBtn");
  if (forgot) forgot.addEventListener("click", function () {
    toast("Demo auth — password reset is not wired up in this demo.");
  });
  var gBtn = $("#googleBtn");
  if (gBtn) gBtn.addEventListener("click", function () {
    toast("Demo auth — Google sign-in is not connected. Use email instead.");
  });

  /* ---------- remembered email + existing session ---------- */
  try {
    var savedEmail = localStorage.getItem("tf_email");
    var emailInput = $("#email");
    if (savedEmail && emailInput && !emailInput.value) { emailInput.value = savedEmail; updateGauge(); }
  } catch (e) {}
  var banner = $("#sessionBanner");
  try {
    var token = localStorage.getItem("tf_token");
    if (token && banner) {
      fetch("/api/auth/me", { headers: { "Authorization": "Bearer " + token } })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (me) {
          if (!me) return;
          $("#sessionName").textContent = me.name || me.email;
          banner.classList.add("show");
        })
        .catch(function () {});
    }
  } catch (e) {}
  var signOut = $("#signOutBtn");
  if (signOut) signOut.addEventListener("click", function () {
    try { localStorage.removeItem("tf_token"); } catch (e) {}
    banner.classList.remove("show");
    toast("Signed out.");
  });
})();
