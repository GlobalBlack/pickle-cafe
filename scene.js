/* 피클 카페 — 움직이는 사무실 장면
   순수 브라우저 애니메이션(SVG + CSS + JS). 외부 요청·토큰 없음. */
(function () {
  "use strict";

  var svg = document.getElementById("scSvg");
  if (!svg) return;

  var $ = function (id) { return document.getElementById(id); };
  var charEl = $("scChar"), shadowEl = $("scShadow"),
      eyesOpen = $("scEyesOpen"), eyesHappy = $("scEyesHappy"), eyesSleep = $("scEyesSleep"),
      mouthEl = $("scMouth"), mouthSleepEl = $("scMouthSleep"), armsUpEl = $("scArmsUp"), feetEl = $("scFeet"),
      armEl = $("scArm"), handEl = $("scHand"), mugEl = $("scMug"), mugShadowEl = $("scMugShadow"), steamEl = $("scSteam"),
      zzzEl = $("scZzz"), bangEl = $("scBang"),
      lampEl = $("scLampGlow"), screenEl = $("scScreenGlow"),
      capEl = $("sceneCap"), sceneEl = $("scene");

  /* ── 자리 좌표 (1254×1254 장면 기준) ───────────────── */
  var SLEEP = { x: 696, y: 772, sy: 0.58 };   /* 책상 위 엎드려 자기 */
  var SIT   = { x: 582, y: 582, sy: 1.0 };    /* 의자에 앉아 일하기 */
  var STAND = { x: 388, y: 918, sy: 1.0 };    /* 러그 위 스트레칭 */
  var MUG_HOME = { x: 573, y: 802 };

  var P = {
    x: 696, y: 772, sx: 1, sy: 0.58, rot: 0,
    eye: 0, sleepy: 1, happy: 0, smile: 0,
    feet: 0, arms: 0, arm: 0,
    mugX: MUG_HOME.x, mugY: MUG_HOME.y, mugRot: 0, steam: 0
  };

  var state = "sleep";     /* sleep | waking | sit | coffee | stretch | dozing */
  var busy = false;
  var waiter = null;
  var forceAction = false;

  /* ── 렌더 ─────────────────────────────────────────── */
  function render() {
    charEl.setAttribute("transform",
      "translate(" + P.x.toFixed(1) + " " + P.y.toFixed(1) + ") rotate(" +
      P.rot.toFixed(2) + ") scale(" + P.sx.toFixed(3) + " " + P.sy.toFixed(3) + ")");

    var gy = P.y + 100 * P.sy + 8;
    shadowEl.setAttribute("cx", P.x.toFixed(1));
    shadowEl.setAttribute("cy", gy.toFixed(1));
    shadowEl.setAttribute("rx", (82 * P.sx * (1 + (1 - P.sy) * 0.5)).toFixed(1));
    shadowEl.setAttribute("ry", (15 * P.sy + 5).toFixed(1));

    eyesOpen.setAttribute("opacity", (P.sleepy > 0.02 ? Math.max(0, 1 - P.sleepy * 3) : 1) * (1 - P.happy));
    eyesOpen.setAttribute("transform", "translate(0,-16) scale(1," + Math.max(0.06, P.eye).toFixed(3) + ") translate(0,16)");
    eyesHappy.setAttribute("opacity", P.happy);
    eyesSleep.setAttribute("opacity", P.sleepy);
    mouthEl.setAttribute("opacity", P.smile);
    if (mouthSleepEl) mouthSleepEl.setAttribute("opacity", P.sleepy);

    feetEl.setAttribute("opacity", P.feet);
    armsUpEl.setAttribute("opacity", P.arms);
    armsUpEl.setAttribute("transform",
      "translate(0,34) scale(" + (0.45 + 0.55 * P.arms).toFixed(3) + ") translate(0,-34)");

    mugEl.setAttribute("transform",
      "translate(" + P.mugX.toFixed(1) + " " + P.mugY.toFixed(1) + ") rotate(" + P.mugRot.toFixed(1) + ")");
    steamEl.setAttribute("opacity", P.steam.toFixed(2));

    if (mugShadowEl) {
      var d = Math.sqrt(Math.pow(P.mugX - MUG_HOME.x, 2) + Math.pow(P.mugY - MUG_HOME.y, 2));
      mugShadowEl.setAttribute("opacity", (0.9 * Math.max(0, 1 - d / 110)).toFixed(2));
    }

    if (P.arm > 0.02) {
      var sx = P.x + 30 * P.sx, sy = P.y + 48 * P.sy;
      var hx = P.mugX - 44, hy = P.mugY - 50;
      var ex = sx + (hx - sx) * P.arm, ey = sy + (hy - sy) * P.arm;
      var cx = (sx + ex) / 2 - 12, cy = (sy + ey) / 2 + 8;
      armEl.setAttribute("d", "M" + sx.toFixed(1) + " " + sy.toFixed(1) +
        "Q" + cx.toFixed(1) + " " + cy.toFixed(1) + " " + ex.toFixed(1) + " " + ey.toFixed(1));
      armEl.setAttribute("opacity", Math.min(1, P.arm * 1.8).toFixed(2));
      if (handEl) {
        handEl.setAttribute("cx", ex.toFixed(1));
        handEl.setAttribute("cy", ey.toFixed(1));
        handEl.setAttribute("opacity", Math.min(1, P.arm * 1.8).toFixed(2));
      }
    } else {
      armEl.setAttribute("opacity", 0);
      if (handEl) handEl.setAttribute("opacity", 0);
    }
  }

  /* ── 트윈 ─────────────────────────────────────────── */
  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }
  function easeInOut(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function easeBack(t) { var c = 1.70158; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); }

  function anim(dur, fn) {
    return new Promise(function (res) {
      var t0 = performance.now();
      function step(now) {
        var t = Math.min(1, (now - t0) / dur);
        fn(t);
        render();
        if (t < 1) requestAnimationFrame(step); else res();
      }
      requestAnimationFrame(step);
    });
  }

  function tween(dur, to, ease) {
    var from = {}, k;
    for (k in to) from[k] = P[k];
    return anim(dur, function (t) {
      var e = (ease || easeInOut)(t);
      for (k in to) P[k] = from[k] + (to[k] - from[k]) * e;
    });
  }

  function hop(tx, ty, height, dur) {
    var sx0 = P.x, sy0 = P.y;
    return anim(dur, function (t) {
      var e = easeInOut(t);
      P.x = sx0 + (tx - sx0) * e;
      P.y = sy0 + (ty - sy0) * e - Math.sin(Math.PI * t) * height;
    });
  }

  function wait(ms) {
    return new Promise(function (res) {
      var id = setTimeout(function () { waiter = null; res(); }, ms);
      waiter = function () { clearTimeout(id); waiter = null; res(); };
    });
  }
  function poke() { if (waiter) waiter(); }

  function say(t) { if (capEl) capEl.textContent = t; }

  function setZzz(on) { zzzEl.style.opacity = on ? "1" : "0"; }
  function setBang(on) {
    bangEl.style.opacity = on ? "1" : "0";
    if (on) { bangEl.classList.remove("pop"); void bangEl.getBBox(); bangEl.classList.add("pop"); }
  }
  function ambient(on) {
    lampEl.style.opacity = on ? "1" : "0.55";
    screenEl.style.opacity = on ? "1" : "0.6";
  }

  /* ── 동작들 ───────────────────────────────────────── */

  function wake() {
    if (state !== "sleep") return;
    state = "waking"; busy = true;
    setZzz(false);
    setTimeout(function () { setBang(true); }, 90);
    say("앗! 일해야지!");
    ambient(true);

    /* 움찔 → 벌떡 */
    tween(110, { sy: 0.52 }, easeOut)
      .then(function () { return tween(190, { sy: 1.08 }, easeBack); })
      .then(function () { return tween(150, { sy: 1.0 }, easeOut); })
      .then(function () { return tween(160, { sleepy: 0, eye: 1 }, easeOut); })
      .then(function () { return hop(SIT.x, SIT.y, 150, 620); })
      .then(function () { return tween(90, { sy: 0.9 }, easeOut); })
      .then(function () { return tween(180, { sy: 1.0 }, easeBack); })
      .then(function () {
        busy = false; state = "sit";
        setBang(false);
        say("노트북 집중 중 · 탭하면 다음 동작");
        workLoop();
      });
  }

  function workLoop() {
    if (state !== "sit" && state !== "coffee" && state !== "stretch") return;
    wait(5200 + Math.random() * 3200).then(function () {
      if (state !== "sit" || busy) { if (state === "sit") workLoop(); return; }
      var r = Math.random();
      if (!forceAction && r > 0.82) { forceAction = false; doze(); return; }
      forceAction = false;
      if (r < 0.55) coffee(); else stretch();
    });
  }

  function coffee() {
    if (state !== "sit" && state !== "coffee") return;
    state = "coffee"; busy = true;
    say("커피 한 모금 ☕");

    var mx = P.x - 6, my = P.y + 78;      /* 입 (몸 아래 가장자리) */
    var tx = mx + 36, ty = my + 86;       /* 들어올린 컵 위치 */
    tween(320, { rot: 3, x: SIT.x + 5, y: SIT.y + 6 }, easeOut)
      .then(function () { return tween(240, { arm: 1 }, easeOut); })
      .then(function () { return tween(170, { mugY: 782, mugRot: -6 }, easeInOut); })
      .then(function () { return tween(560, { mugX: tx, mugY: ty, mugRot: -24 }, easeInOut); })
      .then(function () { P.steam = 1; P.happy = 1; P.smile = 1; render(); return wait(260); })
      .then(function () { return tween(200, { mugRot: -31, mugY: ty - 4 }, easeInOut); })
      .then(function () { return wait(340); })
      .then(function () { return tween(220, { mugRot: -20, mugY: ty + 8 }, easeInOut); })
      .then(function () { return tween(220, { mugRot: -29, mugY: ty - 2 }, easeInOut); })
      .then(function () { return wait(280); })
      .then(function () { P.happy = 0; P.smile = 0; render(); return wait(120); })
      .then(function () { return tween(640, { mugX: MUG_HOME.x, mugY: MUG_HOME.y, mugRot: 0 }, easeInOut); })
      .then(function () { P.steam = 0; render(); return tween(220, { arm: 0 }, easeInOut); })
      .then(function () { return tween(320, { rot: 0, x: SIT.x, y: SIT.y }, easeOut); })
      .then(function () {
        busy = false; state = "sit";
        say("노트북 집중 중 · 탭하면 다음 동작");
        workLoop();
      });
  }

  function stretch() {
    if (state !== "sit" && state !== "stretch") return;
    state = "stretch"; busy = true;
    say("기지개 쭉~");

    tween(160, { sy: 0.9 }, easeOut)
      .then(function () { return hop(STAND.x, STAND.y, 170, 720); })
      .then(function () { return tween(80, { sy: 0.86 }, easeOut); })
      .then(function () { return tween(220, { sy: 1.0 }, easeBack); })
      .then(function () { P.feet = 1; render(); return wait(160); })
      .then(function () { return tween(520, { arms: 1, sy: 1.1, sx: 0.965 }, easeOut); })
      .then(function () { P.eye = 0.08; P.smile = 1; render(); return wait(520); })
      .then(function () { P.eye = 1; render(); return tween(240, { rot: -2 }, easeInOut); })
      .then(function () { return tween(240, { rot: 2 }, easeInOut); })
      .then(function () { return tween(300, { rot: 0 }, easeInOut); })
      .then(function () { P.smile = 0; render(); return tween(460, { arms: 0, sy: 1.0, sx: 1 }, easeInOut); })
      .then(function () { return wait(240); })
      .then(function () { return hop(SIT.x, SIT.y, 160, 700); })
      .then(function () { P.feet = 0; render(); return tween(90, { sy: 0.9 }, easeOut); })
      .then(function () { return tween(180, { sy: 1.0 }, easeBack); })
      .then(function () {
        busy = false; state = "sit";
        say("노트북 집중 중 · 탭하면 다음 동작");
        workLoop();
      });
  }

  function doze() {
    if (state !== "sit") return;
    state = "dozing"; busy = true;
    say("슬슬 졸려…");

    tween(700, { eye: 0.45 }, easeInOut)
      .then(function () { return tween(520, { eye: 0.12 }, easeInOut); })
      .then(function () { return tween(420, { y: SIT.y + 9, rot: 1.5 }, easeInOut); })
      .then(function () { return tween(340, { y: SIT.y, rot: 0 }, easeInOut); })
      .then(function () { return tween(420, { eye: 0.05 }, easeInOut); })
      .then(function () { return hop(SLEEP.x, SLEEP.y, 110, 780); })
      .then(function () { return tween(320, { sy: SLEEP.sy }, easeInOut); })
      .then(function () {
        P.sleepy = 1; P.eye = 0; render();
        busy = false; state = "sleep";
        setZzz(true);
        say("쿨쿨… 탭하면 깨워요");
        ambient(false);
      });
  }

  /* ── 입력 ─────────────────────────────────────────── */
  function tap() {
    if (state === "sleep") { wake(); return; }
    if (state === "sit" && !busy) { forceAction = true; poke(); return; }
    /* 동작 중이면 살짝 반응만 */
    if (busy) {
      var cur = P.sy;
      anim(260, function (t) { P.sy = cur * (1 + 0.035 * Math.sin(Math.PI * t)); render(); });
    }
  }

  if (sceneEl) {
    sceneEl.addEventListener("click", tap);
    sceneEl.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tap(); }
    });
  }

  /* ── 시작: 책상 위에서 쿨쿨 ───────────────────────── */
  if (charEl) charEl.setAttribute("transform", "translate(696 772) rotate(0) scale(1 0.58)");
  render();
  ambient(false);
  setZzz(true);
  say("쿨쿨… 탭하면 깨워요");

})();
