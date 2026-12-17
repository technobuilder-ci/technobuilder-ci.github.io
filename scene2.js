/* =========================================================
   مشهد المكتب الواقعي — صورة/فيديو + هوت سبوتس + دليل الأوض
   ========================================================= */
window.HQScene = (function () {
  'use strict';

  const DEPTS = [
    { id: 'education', name: 'التعليم', icon: '🎓', members: ['hala', 'karim', 'somaya'],
      note: 'المحتوى والحصص ومتابعة الطلبة' },
    { id: 'social', name: 'السوشيال', icon: '📱', members: ['youssef', 'hazem', 'noor', 'salma'],
      note: 'السكريبت والمونتاج والجدولة والتحليلات' },
    { id: 'youtube', name: 'الكورة والمحتوى', icon: '▶️', members: ['youtube'],
      note: 'قناة يوتيوب: العناوين والوصف والـSEO' },
    { id: 'meeting', name: 'غرفة الاجتماعات', icon: '👔', members: ['manager'],
      note: 'اجتماع الفريق مع مستر أحمد عبد الفتاح' },
    { id: 'reception', name: 'الاستقبال', icon: '🛎️', members: ['manager'],
      note: 'أول مكان بيشوفه أي حد داخل' },
    { id: 'coffee', name: 'ركن القهوة', icon: '☕', members: [],
      note: 'قهوة الفريق — بنشتغل من هنا كتير' }
  ];

  let root = null, opts = null, byId = {};

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function motionOn() {
    try { return document.documentElement.classList.contains('hq-motion'); } catch (e) { return false; }
  }
  function reduced() {
    try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches && !motionOn(); } catch (e) { return false; }
  }
  function isMobile() {
    try { return window.matchMedia('(max-width: 620px)').matches; } catch (e) { return false; }
  }

  function canPlay(type) {
    try { return !!document.createElement('video').canPlayType(type); } catch (e) { return false; }
  }

  function markup() {
    const hs = DEPTS.map(function (d, i) {
      return '<button class="hs hs-' + d.id + '" type="button" data-dept="' + d.id + '" aria-label="' + esc(d.name) + '">' +
        '<span class="hs-dot" aria-hidden="true"></span>' +
        '<span class="hs-lbl">' + esc(d.name) + '</span>' +
        '</button>';
    }).join('');
    const guide = DEPTS.map(function (d) {
      return '<button class="gd" type="button" data-dept="' + d.id + '">' +
        '<span class="gd-i" aria-hidden="true">' + d.icon + '</span>' +
        '<span class="gd-t"><b>' + esc(d.name) + '</b><em>' + esc(d.note) + '</em></span>' +
        '</button>';
    }).join('');
    return '' +
      '<div class="hq-stage">' +
        '<video class="hq-vid" muted loop playsinline preload="none" aria-hidden="true"></video>' +
        '<picture class="hq-pic"><source media="(max-width:620px)" srcset="img/office-mobile.webp" width="720" height="960">' +
        '<img class="hq-img" src="img/office-wide-1280.webp" width="1280" height="720" alt="مقر أكاديمية تكنو: مكتب بدورين فيه مكاتب الفريق وغرفة الاجتماعات وركن القهوة ومكتب المدير" fetchpriority="high"></picture>' +
        hs +
        '<button class="hq-play" type="button" hidden aria-label="شغّل حركة الخلفية"><span aria-hidden="true">▶</span><span>شغّل الحركة</span></button>' +
        '<button class="hq-360" type="button" data-tour="1">' +
          '<span class="hq-360-i" aria-hidden="true">⟳</span><span>لف في المكتب ٣٦٠°</span></button>' +
        '<div class="hq-dept" hidden></div>' +
      '</div>' +
      '<div class="hq-guide" aria-label="دليل الأوض"><div class="gd-h">دليل الأوض</div>' + guide + '</div>';
  }

  function memberBtn(id) {
    const m = byId[id];
    if (!m) return '';
    return '<button class="dm" type="button" data-talk="' + esc(id) + '">' +
      '<span class="dm-a" style="background:' + esc(m.color || '#0F28BF') + '">' + esc(initials(m.name)) + '</span>' +
      '<span class="dm-t"><b>' + esc(m.name) + '</b><em>' + esc(m.role) + '</em></span>' +
      '<span class="dm-go">كلّمه</span></button>';
  }
  function initials(name) {
    const p = String(name || '').replace(/^(مستر|مس)\s+/, '').trim().split(/\s+/);
    return (p[0] ? p[0][0] : '') + (p[1] ? p[1][0] : '');
  }

  function openDept(id) {
    const d = DEPTS.filter(function (x) { return x.id === id; })[0];
    const box = root.querySelector('.hq-dept');
    if (!d || !box) return;
    const members = d.members.map(memberBtn).join('');
    box.innerHTML = '<div class="dp-h"><b>' + d.icon + ' ' + esc(d.name) + '</b>' +
      '<button class="dp-x" type="button" aria-label="إغلاق">×</button></div>' +
      '<p class="dp-n">' + esc(d.note) + '</p>' +
      (members ? '<div class="dp-m">' + members + '</div>' : '') +
      '<div class="dp-f"><button class="btn ghost sm" type="button" data-dept-tasks="1">شوف مهام القسم</button></div>';
    box.hidden = false;
    box.setAttribute('data-open', d.id);
    root.querySelectorAll('.hs').forEach(function (b) {
      b.classList.toggle('is-on', b.getAttribute('data-dept') === d.id);
    });
  }
  function closeDept() {
    const box = root.querySelector('.hq-dept');
    if (box) { box.hidden = true; box.innerHTML = ''; box.removeAttribute('data-open'); }
    root.querySelectorAll('.hs').forEach(function (b) { b.classList.remove('is-on'); });
  }

  function showPlay() {
    const b = root && root.querySelector('.hq-play');
    if (b) b.hidden = false;
  }
  function hidePlay() {
    const b = root && root.querySelector('.hq-play');
    if (b) b.hidden = true;
  }

  function startVideo() {
    if (!root) return;
    const v = root.querySelector('.hq-vid');
    if (!v) return;
    if (reduced()) { showPlay(); return; }   /* «تقليل الحركة»: مفيش تشغيل تلقائي، زرار بدل السكوت */
    const webm = isMobile()
      ? 'https://aalam-alrehlat.surge.sh/media/office-loop-mobile.webm'
      : 'https://aalam-alrehlat.surge.sh/media/office-loop.webm';
    const mp4 = isMobile()
      ? 'https://aalam-alrehlat.surge.sh/media/office-loop-mobile.mp4'
      : 'https://aalam-alrehlat.surge.sh/media/office-loop.mp4';
    v.src = canPlay('video/webm; codecs="vp9"') || canPlay('video/webm') ? webm : mp4;
    v.addEventListener('loadeddata', function () {
      v.classList.add('is-ready');
      const img = root.querySelector('.hq-img');
      if (img) img.classList.add('is-under');
      const p = v.play();
      if (p && p.catch) p.catch(function () { v.classList.remove('is-ready'); if (img) img.classList.remove('is-under'); showPlay(); });
      hidePlay();
    }, { once: true });
    v.addEventListener('error', function () {
      v.classList.remove('is-ready');
      const im = root.querySelector('.hq-img');
      if (im) im.classList.remove('is-under');
      showPlay();
    }, { once: true });
    v.load();
  }

  /* المستخدم دوس «شغّل الحركة»: نشغّل الحركة في الزيارة دي بس */
  function enableMotion() {
    try { document.documentElement.classList.add('hq-motion'); } catch (e) { }
    hidePlay();
    startVideo();
    if (window.HQTour && window.HQTour.enableMotion) { try { window.HQTour.enableMotion(); } catch (e) { } }
  }

  /* فتح الجولة — ولو الملف مش متحمّل بنحمّله تاني بدل ما الزرار يبقى ميّت */
  function tourErr(msg) {
    var st = root && root.querySelector('.hq-stage');
    if (!st) return;
    var n = st.querySelector('.hq-err');
    if (!n) { n = document.createElement('div'); n.className = 'hq-err'; st.appendChild(n); }
    n.textContent = 'الجولة مش بتفتح على المتصفح ده: ' + msg;
    setTimeout(function () { if (n && n.parentNode) n.parentNode.removeChild(n); }, 7000);
  }
  function openTour() {
    if (window.HQTour) {
      try { window.HQTour.open(opts); } catch (err) { tourErr((err && err.message) || 'خطأ'); }
      return;
    }
    var s = document.createElement('script');
    s.src = 'tour.js?v=22';
    s.onload = function () {
      if (window.HQTour) { try { window.HQTour.open(opts); } catch (err) { tourErr((err && err.message) || 'خطأ'); } }
      else tourErr('الملف اتحمّل بس الدالة مش موجودة');
    };
    s.onerror = function () { tourErr('ملف الجولة مش بيتحمّل'); };
    document.head.appendChild(s);
  }

  function mount(el, o) {
    root = el; opts = o || {};
    (opts.team || []).concat(opts.manager ? [opts.manager] : []).forEach(function (m) { byId[m.id] = m; });
    el.className = 'hq';
    el.innerHTML = markup();

    el.addEventListener('click', function (e) {
      if (e.target.closest('[data-tour]')) { openTour(); return; }
      const d = e.target.closest('[data-dept]');
      if (d) {
        const id = d.getAttribute('data-dept');
        const box = root.querySelector('.hq-dept');
        if (box && box.getAttribute('data-open') === id && !box.hidden) closeDept();
        else openDept(id);
        return;
      }
      if (e.target.closest('.dp-x')) { closeDept(); return; }
      if (e.target.closest('.hq-play')) { enableMotion(); return; }
      if (e.target.closest('[data-dept-tasks]')) {
        closeDept();
        if (opts.onDeptTasks) opts.onDeptTasks();
        else { const t = document.querySelector('[data-tab="tasks"]'); if (t) t.click(); }
        return;
      }
      const talk = e.target.closest('[data-talk]');
      if (talk && opts.onSelect) { closeDept(); opts.onSelect(talk.getAttribute('data-talk')); }
    });

    /* الفيديو بيتحمّل بعد ما الصفحة تبان، ومش بيتحمّل خالص لو «تقليل الحركة» مفعّل */
    const idle = window.requestIdleCallback || function (fn) { return setTimeout(fn, 1200); };
    idle(function () { setTimeout(startVideo, 300); });
    try {
      const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
      if (mq.addEventListener) mq.addEventListener('change', function () {
        if (mq.matches && !motionOn()) {
          const v = root && root.querySelector('.hq-vid');
          if (v) v.remove();
          showPlay();
        }
      });
    } catch (e) { }
  }

  function highlight(id) {
    if (!root) return;
    root.querySelectorAll('.hs').forEach(function (b) {
      b.classList.toggle('is-hit', b.getAttribute('data-dept') === id);
    });
  }
  function focus(id) { highlight(id); }
  function reset() { if (root) { closeDept(); highlight(null); } }

  return { mount: mount, highlight: highlight, focus: focus, reset: reset, enableMotion: enableMotion, depts: DEPTS };
})();
