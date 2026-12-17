/* =========================================================
   جولة ٣٦٠° في مقر أكاديمية تكنو — مبنية بـCSS 3D + صور الجدران
   مفيش أي مكتبة خارجية ولا خدمة مدفوعة.
   ========================================================= */
window.HQTour = (function () {
  'use strict';

  var RW = 1500, RH = 1000, RD = 1500;      /* أبعاد الأوضة بالبكسل */
  var CAM_Y = -70;                          /* الكاميرا أعلى من نص الأوضة شوية */
  var MINZ = 0.55, MAXZ = 2.3;               /* حدود التقريب */
  var WALLS = [
    { id: 'front', src: 'img/wall-front.webp', w: RW, h: RH, t: 'translateZ(' + (-RD / 2) + 'px)' },
    { id: 'back',  src: 'img/wall-back.webp',  w: RW, h: RH, t: 'rotateY(180deg) translateZ(' + (-RD / 2) + 'px)' },
    { id: 'right', src: 'img/wall-right.webp', w: RD, h: RH, t: 'rotateY(-90deg) translateZ(' + (-RW / 2) + 'px)' },
    { id: 'left',  src: 'img/wall-left.webp',  w: RD, h: RH, t: 'rotateY(90deg) translateZ(' + (-RW / 2) + 'px)' }
  ];
  /* مكان كل قسم على جداره: u من الشمال لليمين، v من فوق لتحت */
  var SPOTS = {
    meeting:   { wall: 'front', u: 0.20, v: 0.40 },
    reception: { wall: 'front', u: 0.50, v: 0.56 },
    education: { wall: 'back',  u: 0.23, v: 0.34 },
    social:    { wall: 'back',  u: 0.79, v: 0.34 },
    coffee:    { wall: 'right', u: 0.50, v: 0.60 },
    youtube:   { wall: 'left',  u: 0.11, v: 0.42 }
  };

  var DEPTS = [];
  var opts = {};
  var el, vp, world, labels = {}, cardEl, hudEl, loadEl, hintEl, autoBtn;
  var yaw = 0, pitch = -0.01, zoom = 1, P = 500, vw = 0, vh = 0;
  var dirty = true, raf = 0, auto = false, hintSeen = false;
  var drag = null, vYaw = 0, lastT = 0, resumeVideo = null, built = false, loaded = 0;
  var autoUntil = 0, noClick = 0;
  var crowdEl = null, people = [], liveEl = null, liveT = 0, alive = false, liveWho = [];
  var lastFrame = 0, pframe = 0, lastWorld = '', lastSig = '';

  function motionOn() {
    try { return document.documentElement.classList.contains('hq-motion'); } catch (e) { return false; }
  }
  function reduced() {
    try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches && !motionOn(); } catch (e) { return false; }
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }

  /* ---------- الإحداثيات: من (u,v) على الجدار لإحداثيات الأوضة ---------- */
  function spotPos(id) {
    var s = SPOTS[id]; if (!s) return null;
    var y = -RH / 2 + s.v * RH, x, z;
    if (s.wall === 'front') { x = -RW / 2 + s.u * RW; z = -RD / 2; }
    else if (s.wall === 'back') { x = RW / 2 - s.u * RW; z = RD / 2; }
    else if (s.wall === 'right') { z = -RD / 2 + s.u * RD; x = RW / 2; }
    else { z = RD / 2 - s.u * RD; x = -RW / 2; }
    return { x: x, y: y, z: z };
  }
  /* نفس ترتيب CSS: rotateX(pitch) rotateY(yaw) */
  function project(p) {
    var Pp = P * zoom;
    var cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    var x1 = p.x * cy + p.z * sy;
    var z1 = -p.x * sy + p.z * cy;
    var yr = p.y - CAM_Y;
    var y1 = yr * cp - z1 * sp;
    var z2 = yr * sp + z1 * cp;
    var d = Pp - z2;
    if (d < 60) return null;
    var s = Pp / d;
    return { x: vw / 2 + x1 * s, y: vh / 2 + y1 * s, s: s, z: z2 };
  }

  /* ---------------------------- البناء ---------------------------- */
  function build() {
    if (built) return;
    built = true;
    el = document.createElement('div');
    el.className = 't-wrap';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-label', 'جولة ٣٦٠ درجة في مقر الأكاديمية');

    var walls = WALLS.map(function (w) {
      return '<div class="t-wall t-' + w.id + '" style="width:' + w.w + 'px;height:' + w.h + 'px;' +
        'margin-left:' + (-w.w / 2) + 'px;margin-top:' + (-w.h / 2) + 'px;transform:' + w.t + '">' +
        '<img alt="" decoding="async" src="' + w.src + '">' +
        '<div class="t-mir" style="width:' + w.w + 'px;height:' + w.h + 'px;margin-left:' + (-w.w / 2) + 'px;margin-top:' + (-w.h / 2) + 'px;background-image:url(' + w.src + ');transform:' + w.t + ' translateY(' + RH + 'px) scaleY(-1)"></div></div>';
    }).join('');

    el.innerHTML = '' +
      '<div class="t-vp" tabindex="0" role="application" aria-label="اسحب بإيدك للفة، وقرّب بصباعين">' +
        '<div class="t-world">' +
          walls +
          '<div class="t-floor"></div>' +
          '<div class="t-ceil"></div>' +
        '</div>' +
        '<div class="t-labels"></div>' +
      '</div>' +
      '<div class="t-top">' +
        '<div class="t-compass" aria-hidden="true"><span class="t-needle"></span></div>' +
        '<div class="t-title"><b>مقر أكاديمية تكنو</b><em>جولة ٣٦٠°</em></div>' +
        '<button class="t-x" type="button" aria-label="اقفل الجولة">✕</button>' +
      '</div>' +
      '<div class="t-hint" hidden>اسحب للفة · قرّب بصباعين · الفريق جوّه بيتحرك</div>' +
      '<div class="t-ctl">' +
        '<button class="t-b" type="button" data-t="in" aria-label="تقريب">+</button>' +
        '<button class="t-b" type="button" data-t="out" aria-label="تبعيد">−</button>' +
        '<button class="t-b t-auto" type="button" data-t="auto" aria-pressed="false" aria-label="جولة تلقائية">⟳</button>' +
        '<button class="t-b" type="button" data-t="reset" aria-label="إعادة الضبط">⌂</button>' +
      '</div>' +
      '<div class="t-dock"></div>' +
      '<div class="t-live" hidden><i class="t-live-d"></i><span></span></div>' +
      '<div class="t-card" hidden></div>' +
      '<div class="t-load"><div class="t-spin"></div><p>بنجهّز الجولة…</p></div>';

    document.body.appendChild(el);
    vp = el.querySelector('.t-vp');
    world = el.querySelector('.t-world');
    hudEl = el.querySelector('.t-dock');
    cardEl = el.querySelector('.t-card');
    loadEl = el.querySelector('.t-load');
    hintEl = el.querySelector('.t-hint');
    autoBtn = el.querySelector('.t-auto');

    /* أزرار الأقسام تحت */
    hudEl.innerHTML = DEPTS.map(function (d) {
      return '<button class="t-chip" type="button" data-go="' + esc(d.id) + '">' +
        '<span aria-hidden="true">' + d.icon + '</span>' + esc(d.name) + '</button>';
    }).join('');

    /* اللافتات في الفضاء */
    var lab = el.querySelector('.t-labels');
    DEPTS.forEach(function (d) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 't-hs';
      b.setAttribute('data-dept', d.id);
      b.innerHTML = '<span class="t-hs-dot" aria-hidden="true"></span><span class="t-hs-l">' + esc(d.name) + '</span>';
      lab.appendChild(b);
      labels[d.id] = b;
    });

    buildCrowd();
    wire();
    resize();
  }

  function wire() {
    el.addEventListener('click', function (e) {
      if (e.target.closest('.t-x')) { close(); return; }
      var b = e.target.closest('[data-t]');
      if (b) {
        var t = b.getAttribute('data-t');
        if (t === 'in') setZoom(zoom * 1.25);
        else if (t === 'out') setZoom(zoom / 1.25);
        else if (t === 'reset') { yaw = 0; pitch = -0.01; setZoom(1); }
        else if (t === 'auto') { auto = !auto; autoBtn.setAttribute('aria-pressed', String(auto)); dirty = true; kick(); }
        return;
      }
      var go = e.target.closest('[data-go]');
      if (go) { faceDept(go.getAttribute('data-go')); return; }
      var hs = e.target.closest('.t-hs');
      if (hs) {
        if (noClick && performance.now() < noClick) { noClick = 0; return; }
        openCard(hs.getAttribute('data-dept')); return;
      }
      if (e.target.closest('.t-card-x')) { cardEl.hidden = true; return; }
      if (e.target.closest('[data-tasks]')) {
        cardEl.hidden = true;
        close();
        if (opts.onDeptTasks) opts.onDeptTasks();
        return;
      }
      var talk = e.target.closest('[data-talk]');
      if (talk) {
        cardEl.hidden = true;
        close();
        if (opts.onSelect) opts.onSelect(talk.getAttribute('data-talk'));
        return;
      }
      if (e.target.closest('.t-vp')) { /* سحب بس */ }
    });

    vp.addEventListener('pointerdown', function (e) {
      auto = false; autoUntil = 0; autoBtn.setAttribute('aria-pressed', 'false');
      drag = { x: e.clientX, y: e.clientY, id: e.pointerId, t: performance.now(), vx: 0, moved: 0 };
      vYaw = 0;
      if (e.pointerType !== 'mouse') { try { vp.setPointerCapture(e.pointerId); } catch (err) { } }
      vp.classList.add('is-drag');
      hideHint();
    });
    vp.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      drag.moved += Math.abs(dx) + Math.abs(dy);
      drag.x = e.clientX; drag.y = e.clientY;
      var k = 0.0034 * (1 / zoom);
      yaw -= dx * k;
      pitch = clamp(pitch + dy * 0.0042, -0.22, 0.22);
      vYaw = -dx * k;
      dirty = true; kick();
    });
    function up(e) {
      if (!drag || (e && e.pointerId !== drag.id)) return;
      if (drag.moved > 12) { noClick = performance.now() + 400; }
      drag = null;
      vp.classList.remove('is-drag');
      vYaw *= 0.34;
      if (!reduced() && Math.abs(vYaw) > 0.0012) { dirty = true; kick(); }
    }
    vp.addEventListener('pointerup', up);
    vp.addEventListener('pointercancel', up);
    vp.addEventListener('lostpointercapture', up);

    /* تقريب باللمس بصباعين */
    var pts = {};
    vp.addEventListener('pointerdown', function (e) { pts[e.pointerId] = { x: e.clientX, y: e.clientY }; });
    vp.addEventListener('pointerup', function (e) { delete pts[e.pointerId]; });
    vp.addEventListener('pointercancel', function (e) { delete pts[e.pointerId]; });
    vp.addEventListener('pointermove', function (e) {
      if (!pts[e.pointerId]) return;
      var before = pinchDist(pts);
      pts[e.pointerId] = { x: e.clientX, y: e.clientY };
      var after = pinchDist(pts);
      if (before && after) {
        drag = null;
        setZoom(zoom * (after / before));
      }
    });
    function pinchDist(o) {
      var k = Object.keys(o); if (k.length < 2) return 0;
      var a = o[k[0]], b = o[k[1]];
      return Math.hypot(a.x - b.x, a.y - b.y);
    }

    vp.addEventListener('wheel', function (e) {
      e.preventDefault();
      setZoom(zoom * (e.deltaY > 0 ? 0.92 : 1.08));
    }, { passive: false });

    vp.addEventListener('keydown', function (e) {
      var step = e.shiftKey ? 0.25 : 0.09;
      if (e.key === 'ArrowLeft') { yaw += step; }
      else if (e.key === 'ArrowRight') { yaw -= step; }
      else if (e.key === 'ArrowUp') { pitch = clamp(pitch - step, -0.22, 0.22); }
      else if (e.key === 'ArrowDown') { pitch = clamp(pitch + step, -0.22, 0.22); }
      else if (e.key === '+' || e.key === '=') { setZoom(zoom * 1.2); }
      else if (e.key === '-') { setZoom(zoom / 1.2); }
      else if (e.key === 'Escape') { close(); return; }
      else return;
      e.preventDefault(); auto = false; dirty = true; kick();
    });

    document.addEventListener('keydown', onDocKey);
    window.addEventListener('resize', resize);
  }

  function onDocKey(e) {
    if (!el || el.hidden) return;
    if (e.key === 'Escape') { close(); return; }
    if (vp && e.target && vp.contains(e.target)) return;
    var tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    var st = e.shiftKey ? 0.25 : 0.09;
    if (e.key === 'ArrowLeft') yaw += st;
    else if (e.key === 'ArrowRight') yaw -= st;
    else if (e.key === 'ArrowUp') pitch = clamp(pitch - st, -0.22, 0.22);
    else if (e.key === 'ArrowDown') pitch = clamp(pitch + st, -0.22, 0.22);
    else if (e.key === '+' || e.key === '=') setZoom(zoom * 1.2);
    else if (e.key === '-') setZoom(zoom / 1.2);
    else return;
    e.preventDefault(); auto = false; dirty = true; kick();
  }

  function pinchOk() { return true; }

  /* ---------------------------- الحالة ---------------------------- */
  function resize() {
    if (!el) return;
    vw = el.clientWidth; vh = el.clientHeight;
    var fovY = vw < 620 ? 80 : (vw < 1100 ? 72 : 68);
    P = (vh / 2) / Math.tan((fovY * Math.PI / 180) / 2);
    dirty = true; kick();
  }

  function setZoom(z) {
    zoom = clamp(z, MINZ, MAXZ);
    dirty = true; kick();
  }

  function faceDept(id) {
    var p = spotPos(id); if (!p) return;
    /* الزاويه اللي بتخلي القسم قصاد الكاميرا */
    var target = Math.atan2(p.x, -p.z);
    if (reduced()) { yaw = target; pitch = clamp(p.y / 1400, -0.2, 0.2); dirty = true; kick(); return; }
    var from = yaw, delta = ((target - from + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
    var t0 = performance.now(), dur = 620;
    auto = false; autoBtn.setAttribute('aria-pressed', 'false');
    (function step() {
      var k = clamp((performance.now() - t0) / dur, 0, 1);
      var e = 1 - Math.pow(1 - k, 3);
      yaw = from + delta * e;
      pitch = -0.04 + (clamp(p.y / 1400, -0.2, 0.2) + 0.04) * e;
      dirty = true; render();
      if (k < 1) requestAnimationFrame(step);
    })();
  }

  function openCard(id) {
    var d = DEPTS.filter(function (x) { return x.id === id; })[0];
    if (!d) return;
    var team = opts.team || [], mgr = opts.manager;
    var byId = {};
    team.forEach(function (m) { byId[m.id] = m; });
    if (mgr) byId[mgr.id] = mgr;
    var members = (d.members || []).map(function (mid) {
      var m = byId[mid]; if (!m) return '';
      var ini = String(m.name || '').replace(/^(مستر|مس)\s+/, '').trim().split(/\s+/);
      var av = (ini[0] ? ini[0][0] : '') + (ini[1] ? ini[1][0] : '');
      return '<button class="t-m" type="button" data-talk="' + esc(mid) + '">' +
        '<span class="t-m-a" style="background:' + esc(m.color || '#0F28BF') + '">' + esc(av) + '</span>' +
        '<span class="t-m-t"><b>' + esc(m.name) + '</b><em>' + esc(m.role) + '</em></span>' +
        '<span class="t-m-go">كلّمه</span></button>';
    }).join('');
    cardEl.innerHTML = '<div class="t-card-h"><b>' + d.icon + ' ' + esc(d.name) + '</b>' +
      '<button class="t-card-x" type="button" aria-label="إغلاق">✕</button></div>' +
      '<p class="t-card-n">' + esc(d.note) + '</p>' +
      (members ? '<div class="t-card-m">' + members + '</div>' : '') +
      '<div class="t-card-f"><button class="t-btn" type="button" data-tasks="1">شوف مهام القسم</button></div>';
    cardEl.hidden = false;
  }

  function hideHint() {
    if (hintSeen) return;
    hintSeen = true;
    if (hintEl) hintEl.hidden = true;
  }

  /* ---------------------------- الرسم ---------------------------- */
  function kick() {
    if (raf) return;
    raf = requestAnimationFrame(loop);
  }
  function loop(t) {
    raf = 0;
    var now = performance.now();
    var dt = lastFrame ? Math.min(90, now - lastFrame) : 16;
    lastFrame = now;
    var moved = false;
    if (auto && !reduced()) {
      yaw += 0.0022; dirty = true;
      if (autoUntil && performance.now() > autoUntil) {
        auto = false; autoUntil = 0;
        if (autoBtn) autoBtn.setAttribute('aria-pressed', 'false');
      }
    }
    if (!drag && Math.abs(vYaw) > 0.0004) {
      yaw += vYaw; vYaw *= 0.93; dirty = true; moved = true;
    }
    var live = alive && !reduced();
    if (live) {
      pframe++;
      var heavy = dt > 26;
      if (!heavy || (pframe % 2 === 0)) tickPeople(heavy ? dt * 2 : dt);
      dirty = true;
    }
    if (dirty) { render(); dirty = false; }
    if (auto || moved || (Math.abs(vYaw) > 0.0004) || live) kick();
  }

  function render() {
    if (!vp) return;
    var p = P * zoom;
    vp.style.perspective = p + 'px';
    var wT = 'translate3d(0,' + (-CAM_Y) + 'px,0) rotateX(' + pitch.toFixed(4) + 'rad) rotateY(' + yaw.toFixed(4) + 'rad)';
    if (wT !== lastWorld) { world.style.transform = wT; lastWorld = wT; }
    var sig = yaw.toFixed(4) + '|' + pitch.toFixed(4) + '|' + zoom.toFixed(3) + '|' + vw + '|' + vh;
    if (sig === lastSig) { renderCrowd(); return; }
    lastSig = sig;
    var best = null, bestd = 1e9;
    DEPTS.forEach(function (d) {
      var b = labels[d.id]; if (!b) return;
      var pos = spotPos(d.id);
      var pr = pos ? project(pos) : null;
      if (!pr || pr.x < 64 || pr.x > vw - 64 || pr.y < 70 || pr.y > vh - 90) {
        b.classList.add('is-off');
        return;
      }
      b.classList.remove('is-off');
      var sc = clamp(pr.s * 2.4, 0.88, 1.18);
      b.style.transform = 'translate(-50%,-50%) translate(' + pr.x.toFixed(1) + 'px,' + pr.y.toFixed(1) + 'px) scale(' + sc.toFixed(3) + ')';
      b.style.zIndex = String(1000 - Math.round(pr.z / 10));
      var dd = Math.abs(pr.x - vw / 2);
      if (dd < bestd) { bestd = dd; best = d.id; }
    });
    var chips = hudEl ? hudEl.querySelectorAll('.t-chip') : [];
    for (var i = 0; i < chips.length; i++) {
      chips[i].classList.toggle('is-on', chips[i].getAttribute('data-go') === best);
    }
    var needle = el.querySelector('.t-needle');
    if (needle) needle.style.transform = 'rotate(' + (-yaw * 180 / Math.PI).toFixed(1) + 'deg)';
    renderCrowd();
  }


  /* ================= الفريق بيعيش جوه المكتب ================= */
  var FLOOR_Y = 140, FIG_H = 290;
  var SPREAD = [[-30, 10], [34, -22], [-14, 26], [26, 14], [-40, -18], [8, -6], [40, 18], [-22, -26], [16, 4]];
  var HAIR = ['#2B2B35', '#3A2A22', '#1E1B23', '#4A3A2C', '#26232B'];
  var ZONES = {
    edu:    { x:  300, z:  260 },
    social: { x: -300, z:  260 },
    yt:     { x: -450, z:   40 },
    coffee: { x:  350, z: -600 },
    recep:  { x:   70, z: -660 },
    meet:   { x: -330, z: -610 },
    f1:     { x: -175, z: -575 },
    f2:     { x:  205, z: -580 },
    mid:    { x:  -45, z: -575 }
  };
  var CREW = [
    { id: 'hala', name: 'هالة', color: '#F6B93B', home: 'edu', f: 1, start: 'edu', sm: 'work',
      work: 'بتكتب المحتوى', done: 'البوست خلص ✓',
      plan: ['w:11000', 'to:coffee', 'c:7000', 'to:edu', 'w:9000', 'to:mid', 't:4000', 'to:edu'] },
    { id: 'karim', name: 'مستر كريم', color: '#7C5CFF', home: 'edu', start: 'meet', sm: 'talk',
      work: 'بيشرف على الحصص', done: 'التقرير جاهز ✓',
      plan: ['w:8000', 'to:meet', 't:6000', 'to:recep', 't:5000', 'to:meet', 'w:7000', 'to:edu'] },
    { id: 'somaya', name: 'مس سمية', color: '#22C1C3', home: 'edu', f: 1, start: 'edu', sm: 'work',
      work: 'بتتابع الطلبة', done: 'الواجبات خلصت ✓',
      plan: ['w:12000', 'to:recep', 't:5000', 'to:edu', 'w:8000', 'to:coffee', 'c:5000', 'to:edu'] },
    { id: 'youssef', name: 'يوسف', color: '#5B8DEF', home: 'social', start: 'coffee', sm: 'coffee',
      work: 'بيكتب سكريبت', done: 'السكريبت خلص ✓',
      plan: ['w:10000', 'to:coffee', 'c:8000', 'to:social', 'w:9000', 'to:mid', 't:5000', 'to:social'] },
    { id: 'hazem', name: 'حازم', color: '#FF7A8A', home: 'social', start: 'f1', sm: 'talk',
      work: 'بيمنتج فيديو', done: 'الفيديو خلص ✓',
      plan: ['w:9000', 'to:yt', 't:5000', 'to:social', 'w:11000', 'to:coffee', 'c:6000', 'to:social'] },
    { id: 'noor', name: 'نور', color: '#2ECC71', home: 'social', f: 1, start: 'f2', sm: 'work',
      work: 'بتجهّز النشر', done: 'النشر اتظبط ✓',
      plan: ['w:7000', 'to:recep', 't:6000', 'to:social', 'w:8000', 'to:coffee', 'c:5000', 'to:social'] },
    { id: 'salma', name: 'سلمى', color: '#A78BFA', home: 'social', f: 1, start: 'social', sm: 'work',
      work: 'بتحلّل الأرقام', done: 'التحليل جاهز ✓',
      plan: ['w:10000', 'to:mid', 't:4000', 'to:social', 'w:12000', 'to:coffee', 'c:6000', 'to:social'] },
    { id: 'youtube', name: 'Skill YouTube', color: '#0EA5A5', home: 'yt', start: 'yt', sm: 'work',
      work: 'بيظبط عناوين القناة', done: 'العنوان جاهز ✓',
      plan: ['w:12000', 'to:mid', 't:5000', 'to:yt', 'w:9000', 'to:coffee', 'c:6000', 'to:yt'] },
    { id: 'manager', name: 'جون', color: '#0F28BF', home: 'meet', start: 'recep', sm: 'talk',
      work: 'بيدير الشغل', done: 'اجتماع خلص ✓',
      plan: ['t:8000', 'to:recep', 't:7000', 'to:mid', 't:6000', 'to:meet', 'w:6000', 'to:recep'] }
  ];

  var WALKERS = { youssef: 1, hazem: 1, noor: 1, karim: 1 };

  function buildCrowd() {
    if (crowdEl) return;
    crowdEl = document.createElement('div');
    crowdEl.className = 't-crowd';
    crowdEl.setAttribute('aria-hidden', 'true');
    var html = '';
    CREW.forEach(function (c) {
      html += '<div class="t-p" data-p="' + c.id + '" style="--c:' + c.color + '">' +
        '<span class="t-p-fig">' +
          '<i class="t-p-sh"></i>' +
          '<img class="t-p-im" data-src="img/crew/' + c.id + '.webp" alt="" decoding="async" loading="lazy" draggable="false">' +
          (WALKERS[c.id] ? [1, 2, 3, 4].map(function (f) {
            return '<img class="t-p-fr" data-src="img/crew/' + c.id + '-' + f + '.webp" alt="" decoding="async" loading="lazy" draggable="false">';
          }).join('') : '') +
        '</span>' +
        '<span class="t-p-n">' + esc(c.name) + '</span>' +
        '<span class="t-p-bub"></span>' +
      '</div>';
    });
    crowdEl.innerHTML = html;
    el.appendChild(crowdEl);
    people = CREW.map(function (c, i) {
      var node = crowdEl.querySelector('[data-p="' + c.id + '"]');
      return {
        id: c.id, name: c.name, work: c.work, done: c.done, plan: c.plan, home: c.home,
        start: c.start || c.home, sm: c.sm || 'work',
        ox: SPREAD[i][0], oz: SPREAD[i][1], hair: HAIR[i % HAIR.length],
        el: node, fig: node.querySelector('.t-p-fig'),
        im: node.querySelector('.t-p-im'),
        frames: WALKERS[c.id] ? Array.prototype.slice.call(node.querySelectorAll('.t-p-fr')) : null,
        frOn: -1,
        nm: node.querySelector('.t-p-n'), bub: node.querySelector('.t-p-bub'),
        x: ZONES[c.home].x, z: ZONES[c.home].z, x0: 0, z0: 0, x1: 0, z1: 0,
        mode: 'idle', i: 0, t: 0, dur: 4000, ph: 0, seed: i * 1.73,
        bubT: 0, vis: -1, nameOn: -1, legA: 99, armA: 99, cupOn: -1, bubO: '-'
      };
    });
    people.forEach(function (p) {
      var hd = p.el.querySelector('.t-p-hd');
      if (hd) hd.style.setProperty('--h', p.hair || '#2B2B35');
    });
    liveEl = el.querySelector('.t-live span');
  }

  function bubble(p, txt) { p.bub.textContent = txt; p.bubT = performance.now() + 3800; }

  function applyStep(p) {
    var s = p.plan[p.i] || 'w:6000';
    var c = s.indexOf(':'), k = s.slice(0, c), a = s.slice(c + 1);
    p.t = 0;
    if (k === 'to') {
      var z = ZONES[a] || ZONES.mid;
      p.x0 = p.x; p.z0 = p.z; p.x1 = z.x + p.ox; p.z1 = z.z + p.oz;
      p.dur = Math.max(1100, Math.hypot(p.x1 - p.x0, p.z1 - p.z0) / 0.19);
      if (p.mode === 'work' && p.done) bubble(p, p.done);
      p.mode = 'walk';
    } else {
      p.mode = k === 'c' ? 'coffee' : (k === 't' ? 'talk' : 'work');
      p.dur = parseInt(a, 10) || 5000;
      if (p.mode === 'coffee') bubble(p, '☕ قهوة سريعة');
    }
  }

  function resetCrowd() {
    if (!people.length) return;
    people.forEach(function (p, idx) {
      var z = ZONES[p.start] || ZONES[p.home] || ZONES.mid;
      p.x = z.x + p.ox; p.z = z.z + p.oz; p.ph = 0; p.bubT = 0;
      p.mode = p.sm;
      if (idx < 4) {
        for (var k = 0; k < p.plan.length; k++) {
          if (p.plan[k].indexOf('to:') === 0) { p.i = k; break; }
        }
      } else {
        p.i = Math.floor(Math.random() * p.plan.length);
      }
      applyStep(p);
      p.t = Math.random() * Math.min(p.dur, 3200);
      if (p.mode === 'walk') {
        var kk = Math.min(1, p.t / p.dur), e = kk * kk * (3 - 2 * kk);
        p.x = p.x0 + (p.x1 - p.x0) * e; p.z = p.z0 + (p.z1 - p.z0) * e;
      }
    });
    liveT = 0;
  }

  function tickPeople(dt) {
    var now = performance.now();
    for (var i = 0; i < people.length; i++) {
      var p = people[i];
      p.t += dt;
      if (p.mode === 'walk') {
        var k = Math.min(1, p.t / p.dur), e = k * k * (3 - 2 * k);
        p.x = p.x0 + (p.x1 - p.x0) * e;
        p.z = p.z0 + (p.z1 - p.z0) * e;
        p.ph += dt / 95;
      } else if (p.mode === 'work') {
        p.ph += dt / 430;
      }
      if (p.t >= p.dur) { p.i = (p.i + 1) % p.plan.length; applyStep(p); }
      if (p.bubT && now > p.bubT) p.bubT = 0;
    }
    if (liveWho.length) {
      for (var w = 0; w < liveWho.length; w++) {
        if (liveWho[w].vis !== 1) { liveT = 0; break; }   /* اللي بيتكلم عنه الشريط خرج من الشاشة */
      }
    }
    if (liveEl && (!liveT || now > liveT)) {
      liveT = now + 4600;
      var work = [], rest = [];
      for (var j = 0; j < people.length; j++) {
        var q = people[j];
        if (q.vis !== 1) continue;
        if (q.mode === 'work') work.push(q);
        else if (q.mode === 'coffee' || q.mode === 'talk') rest.push(q);
      }
      var parts = work.slice(0, 1).map(function (q) { return q.name + ' ' + q.work; });
      liveWho = work.slice(0, 1);
      if (rest[0]) {
        parts.push(rest[0].name + (rest[0].mode === 'coffee' ? ' في ركن القهوة' : ' بيناقش'));
        liveWho.push(rest[0]);
      }
      var liveBox = liveEl.parentNode;
      if (parts.length) {
        liveEl.textContent = parts.join(' · ');
        liveBox.hidden = false;
      } else {
        liveEl.textContent = '';
        liveBox.hidden = true;
      }
    }
  }

  var ORDER = [];
  function renderCrowd() {
    if (!people.length || !crowdEl) return;
    var now = performance.now();
    ORDER.length = 0;
    for (var q = 0; q < people.length; q++) ORDER.push(q);
    ORDER.sort(function (a, b) { return people[b].z - people[a].z; });
    var taken = [];
    for (var oi = 0; oi < ORDER.length; oi++) {
      var i = ORDER[oi];
      var p = people[i];
      var pos = project({ x: p.x, y: FLOOR_Y, z: p.z });
      var blocked = false;
      if (pos) {
        var hp = FIG_H * pos.s;
        for (var t = 0; t < taken.length; t++) {
          var tk = taken[t];
          if (Math.abs(tk[0] - pos.x) < tk[2] * 0.34 && Math.abs(tk[1] - pos.y) < tk[2] * 0.86) { blocked = true; break; }
        }
        if (!blocked) taken.push([pos.x, pos.y, hp]);
      }
      if (!pos || blocked || pos.z > -120 || pos.x < -80 || pos.x > vw + 80 || pos.y < 40 || pos.y > vh + 90) {
        if (p.vis !== 0) { p.el.style.opacity = '0'; p.vis = 0; }
        continue;
      }
      p.vis = 1;
      var k = pos.s * (FIG_H / 100);
      p.el.style.transform = 'translate3d(' + pos.x.toFixed(1) + 'px,' + pos.y.toFixed(1) + 'px,0)';
      p.el.style.opacity = clamp(0.52 + pos.s * 0.9, 0.45, 1).toFixed(2);
      p.el.style.zIndex = String(430 - Math.round(pos.z / 12));
      var bob = 0;
      if (p.mode === 'walk') bob = -Math.abs(Math.sin(p.ph)) * (p.frames ? 1.6 : 3.4);
      else if (p.mode === 'work') bob = Math.sin(p.ph) * 0.9;
      var sway = 0;
      if (p.mode === 'walk') sway = p.frames ? 0 : Math.sin(p.ph) * 1.5;
      else if (p.mode === 'talk') sway = Math.sin(now / 950 + p.seed) * 0.8;
      else if (p.mode === 'coffee') sway = Math.sin(now / 1400 + p.seed) * 0.5;
      p.fig.style.transform = 'translateX(-50%) translateY(' + bob.toFixed(2) + 'px) rotate(' + sway.toFixed(2) + 'deg) scale(' + k.toFixed(3) + ')';
      if (p.frames) {
        var fi = p.mode === 'walk' ? 1 + (Math.floor(now / 130) % 4) : 0;
        if (fi !== p.frOn) {
          p.frOn = fi;
          p.im.style.opacity = fi === 0 ? '1' : '0';
          for (var ff = 0; ff < p.frames.length; ff++) p.frames[ff].style.opacity = (ff + 1 === fi) ? '1' : '0';
        }
      }
      var ty = -k * 100 - 6;
      p.nm.style.transform = 'translate(-50%,' + ty.toFixed(1) + 'px)';
      var showN = k > 0.55 ? 1 : 0;
      if (showN !== p.nameOn) { p.nm.style.opacity = String(showN); p.nameOn = showN; }
      var bOn = (p.bubT && k > 0.45) ? '1' : '0';
      p.bub.style.transform = 'translate(-50%,' + (ty - 20).toFixed(1) + 'px)';
      if (bOn !== p.bubO) { p.bub.style.opacity = bOn; p.bubO = bOn; }
    }
  }

  /* ---------------------------- فتح/قفل ---------------------------- */
  function preload(done) {
    var total = WALLS.length, n = 0, failed = 0, finished = false;
    function finish() {
      if (finished) return;
      finished = true;
      if (loadEl) loadEl.hidden = true;
      done(failed);
    }
    /* مش بنستنى كل الحيطان: أول حيطتين كفاية، وبعد ١.٥ ثانية نفتح على أي حال */
    var guard = setTimeout(finish, 1500);
    WALLS.forEach(function (w) {
      var im = new Image();
      im.decoding = 'async';
      im.onload = im.onerror = function () {
        n++;
        if (im.naturalWidth === 0) failed++;
        if (loadEl && loadEl.querySelector('p')) loadEl.querySelector('p').textContent = 'بنجهّز الجولة… ' + n + '/' + total;
        if (n >= 2) finish();
        if (n === total) { clearTimeout(guard); finish(); }
      };
      im.src = w.src;
    });
  }

  var crewHydrated = false;
  function hydrateCrew() {
    if (crewHydrated || !crowdEl) return;
    crewHydrated = true;
    var imgs = [].slice.call(crowdEl.querySelectorAll('img[data-src]'));
    var i = 0;
    (function step() {
      var end = Math.min(i + 4, imgs.length);
      for (; i < end; i++) {
        var im = imgs[i];
        im.onerror = function () { this.style.visibility = 'hidden'; };
        im.src = im.getAttribute('data-src');
      }
      if (i < imgs.length) setTimeout(step, 200);
    })();
  }

  function open(o) {
    opts = o || {};
    DEPTS = (window.HQScene && (window.HQScene.depts || window.HQScene.departments)) || DEPTS;
    build();
    el.hidden = false;
    document.body.classList.add('t-open');
    yaw = 0; pitch = -0.01; zoom = 1; auto = !reduced(); autoUntil = performance.now() + 5200;
    if (autoBtn) autoBtn.setAttribute('aria-pressed', 'false');
    cardEl.hidden = true;
    if (hintEl) hintEl.hidden = hintSeen || reduced();
    resetCrowd();
    alive = !reduced() && people.length > 0;
    lastFrame = 0; lastWorld = ''; lastSig = '';
    resumeVideo = null;
    var v = document.querySelector('.hq-vid');
    if (v && !v.paused) { resumeVideo = v; v.pause(); }
    resize();
    if (loaded === WALLS.length) { loadEl.hidden = true; }
    else {
      loadEl.hidden = false;
      preload(function () { loaded = WALLS.length; loadEl.hidden = true; });
    }
    setTimeout(function () { try { vp.focus({ preventScroll: true }); } catch (e) { } }, 60);
    setTimeout(hydrateCrew, 400);
    dirty = true; kick();
  }

  function close() {
    if (!el) return;
    el.hidden = true;
    document.body.classList.remove('t-open');
    auto = false; alive = false;
    if (resumeVideo) { var p = resumeVideo.play(); if (p && p.catch) p.catch(function () { }); resumeVideo = null; }
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
  }

  /* المستخدم فعّل الحركة بنفسه من زرار «شغّل الحركة» */
  function enableMotion() {
    try { document.documentElement.classList.add('hq-motion'); } catch (e) { }
    if (hintEl) hintEl.hidden = true;
    if (people.length && !el.hidden) { alive = true; dirty = true; kick(); }
  }

  return { open: open, close: close, enableMotion: enableMotion };
})();
