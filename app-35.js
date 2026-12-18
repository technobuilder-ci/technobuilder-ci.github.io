/* =========================================================
   مقر الشركة — منطق الصفحة (مهام، تقارير، فريق، شات، إعدادات)
   ========================================================= */
(function () {
  'use strict';

  const C = window.HQ_COMPANY || { team: [], services: [], demo: { tasks: [] } };
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.prototype.slice.call((r || document).querySelectorAll(s));
  const num = v => String(v).replace(/[0-9]/g, d => '٠١٢٣٤٥٦٧٨٩'[+d]);
  const GATE = 'hq.unlocked.v1';
  const TEAM = 'hq.team.session.v1';
  const GATEAPI = ((C.teamGate && C.teamGate.api) || '').replace(/\/+$/, '');
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- تنسيق آمن لردود الشات (escape الأول، بعدها تنسيق بسيط) ---------- */
  function mdInline(s) {
    var t = esc(s);
    t = t.replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
    t = t.replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<i>$2</i>');
    t = t.replace(/`([^`]+)`/g, '<code>$1</code>');
    return t;
  }
  function md(src) {
    var lines = String(src == null ? '' : src).split(/\r?\n/);
    var out = '', list = null, prevPlain = false;
    function closeList() { if (list) { out += '</' + list + '>'; list = null; } }
    lines.forEach(function (raw) {
      var line = raw.replace(/[ \t]+$/, '');
      var mm;
      if (!line.trim()) { closeList(); if (prevPlain) { out += '\n'; prevPlain = false; } return; }
      if ((mm = line.match(/^\s{0,3}(#{1,6})\s+(.+)$/))) {
        closeList(); out += '<div class="md-h">' + mdInline(mm[2]) + '</div>'; prevPlain = false; return;
      }
      if ((mm = line.match(/^\s{0,3}[-*•]\s+(.+)$/))) {
        if (list !== 'ul') { closeList(); out += '<ul class="md-ul">'; list = 'ul'; }
        out += '<li>' + mdInline(mm[1]) + '</li>'; prevPlain = false; return;
      }
      if ((mm = line.match(/^\s{0,3}(\d{1,2})[.)]\s+(.+)$/))) {
        if (list !== 'ol') { closeList(); out += '<ol class="md-ol">'; list = 'ol'; }
        out += '<li>' + mdInline(mm[2]) + '</li>'; prevPlain = false; return;
      }
      closeList();
      if (prevPlain) out += '\n';
      out += mdInline(line);
      prevPlain = true;
    });
    closeList();
    return out;
  }


  const LS = { tasks: 'hq.tasks.v2', chat: 'hq.chat.v1', key: 'hq.key.v1', set: 'hq.settings.v1', seed: 'hq.seeded.v1', out: 'hq.outputs.v1', course: 'hq.course.v1', lessonTasks: 'hq.lessonTasks.v1' };
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } },
    del(k) { try { localStorage.removeItem(k); } catch (e) { } }
  };

  /* ---------- تنظيف المفتاح ---------- */
  function cleanKey(k) {
    return String(k == null ? '' : k).replace(/[\s\u200B-\u200F\uFEFF]+/g, '');
  }

  /* ---------- الحالة ---------- */
  const manager = {
    id: 'manager',
    name: C.manager && C.manager.name ? C.manager.name : 'المدير',
    role: (C.manager && C.manager.title) || 'مدير الشركة',
    color: '#0F28BF',
    job: 'بياخد الطلب منك ويوزّع الشغل على الفريق ويتابع التقارير.',
    voice: (C.manager && C.manager.voice) || 'Orus',
    pitch: (C.manager && C.manager.pitch) || 0.9,
    rate: (C.manager && C.manager.rate) || 0.97
  };
  const team = (C.team || []).slice();
  const byId = {};
  team.forEach(m => byId[m.id] = m);
  byId.manager = manager;

  /* ---------- الفرق (تعليم / سوشيال) ---------- */
  const teamsList = (C.teams || []).slice();
  const teamOf = id => teamsList.filter(t => t.id === id)[0] || null;
  function byTeam() {
    const out = teamsList.map(t => ({ id: t.id, name: t.name, members: team.filter(m => m.team === t.id) }))
      .filter(g => g.members.length);
    const loose = team.filter(m => !teamOf(m.team));
    if (loose.length) out.push({ id: '_', name: 'من غير فريق', members: loose });
    return out;
  }

  /* ---------- الكورس (محتوى محلي في course.js) ---------- */
  const COURSE = window.HQ_COURSE || { lessons: [], teamTasks: [] };
  const courseLessons = (COURSE.lessons || []).slice().sort((a, b) => (a.order || 0) - (b.order || 0));
  const lessonById = {};
  courseLessons.forEach(l => { lessonById[l.id] = l; });
  function courseProgress() {
    const done = (state.courseDone || []).filter(id => lessonById[id]);
    return { done: done.length, total: courseLessons.length };
  }
  function lessonTaskIds(id) { return (state.lessonTasks || {})[id] || []; }
  function lessonTaskTotal() {
    const map = state.lessonTasks || {};
    return Object.keys(map).reduce((n, k) => n + (map[k] || []).length, 0);
  }
  function nextLesson() {
    const open = courseLessons.filter(l => state.courseDone.indexOf(l.id) === -1);
    return open[0] || courseLessons[courseLessons.length - 1] || null;
  }
  /* كل درس بيفتح أول مرة: ٤ مهام للفريق بتتضاف لوحدها */
  function ensureLessonTasks(l) {
    const map = state.lessonTasks || (state.lessonTasks = {});
    if (map[l.id] && map[l.id].length) return 0;
    const made = [];
    (COURSE.teamTasks || []).forEach(t => {
      if (!byId[t.member]) return;
      const task = {
        id: uid(), title: String(t.title || '{t}').replace('{t}', l.title), member: t.member,
        status: 'waiting', created: todayISO(), due: plusDays(3),
        lessonId: l.id, lessonTitle: 'درس ' + num(l.order) + ': ' + l.title
      };
      state.tasks.push(task); made.push(task.id);
    });
    map[l.id] = made;
    store.set(LS.lessonTasks, map); persistTasks();
    return made.length;
  }

  const todayISO = () => new Date().toISOString().slice(0, 10);
  const plusDays = d => { const t = new Date(); t.setDate(t.getDate() + d); return t.toISOString().slice(0, 10); };
  const uid = () => 't' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  const state = {
    tab: 'tasks',
    filter: 'all',
    sel: null,
    tasks: store.get(LS.tasks, null),
    chat: store.get(LS.chat, []),
    key: cleanKey(store.get(LS.key, '')),
    sound: store.get(LS.set, {}).sound !== false,
    tts: store.get(LS.set, {}).tts || 'gemini',
    devFallback: store.get(LS.set, {}).devFallback === false ? false : true,
    managerName: store.get(LS.set, {}).managerName || manager.name,
    who: 'manager',
    lastVoice: store.get(LS.set, {}).lastVoice || '',
    outputs: store.get('hq.outputs.v1', []),
    courseDone: store.get(LS.course, []),
    lessonTasks: store.get(LS.lessonTasks, {}),
    lesson: null,
    busy: false,
    busySince: 0,
    team: false,
    teamData: null,
    lastErr: ''
  };
  manager.name = state.managerName;

  if (!state.tasks) {
    const seeds = (C.demo && C.demo.tasks) || [];
    state.tasks = seeds.map((t, i) => ({
      id: uid(), title: t.title, member: t.member || 'manager', status: t.status || 'waiting',
      created: todayISO(), due: i < 2 ? plusDays(-1) : plusDays(2 + i), demo: true
    }));
    persistTasks();
  }

  /* ---------- أدوات ---------- */
  function abortSignal(ms) {
    try {
      const c = new AbortController();
      setTimeout(function () { try { c.abort(); } catch (e) { } }, ms);
      return c.signal;
    } catch (e) { return undefined; }
  }

  /* ---------- وسيط Cloudflare (راوتر مجاني) ---------- */
  const RELAY_URL = 'https://academy-gemini-relay.wl2t01.workers.dev';
  const GEM_TIMEOUT = 45000;

  /* بيحوّل رابط جوجل المباشر لطلب راوتر؛ بيرجع null لو الرابط مش بتاع جوجل */
  function geminiRelayRequest(url, opts) {
    let u;
    try { u = new URL(url, location.href); } catch (e) { return null; }
    if (u.hostname !== 'generativelanguage.googleapis.com') return null;
    const hdrs = (opts && opts.headers) || {};
    const key = u.searchParams.get('key') || hdrs['x-goog-api-key'] || hdrs['X-Goog-Api-Key'] || '';
    if (!key) return null;
    const vm = u.pathname.match(/^\/(v1beta|v1)(\/.*)$/);
    if (!vm) return null;
    const api = vm[1];
    const path = vm[2];
    if (path === '/models') return { mode: 'list', api: api, key: key };
    const m = path.match(/^\/models\/([^:\/]+):(generateContent|streamGenerateContent)$/);
    if (!m) return null;
    let body = {};
    try { body = opts && opts.body ? JSON.parse(opts.body) : {}; } catch (e) { return null; }
    return { mode: m[2] === 'streamGenerateContent' ? 'stream' : 'generate', api: api, model: decodeURIComponent(m[1]), key: key, body: body };
  }

  /* الراوتر الأول، محاولة تانية، وبعدها المباشر. بترجع Response عادي. */
  async function geminiFetch(url, opts) {
    const req = geminiRelayRequest(url, opts);
    const base = opts || {};
    const sig = function () { return base.signal || abortSignal(GEM_TIMEOUT); };
    if (!req) {
      const r = await fetch(url, Object.assign({}, base, { signal: sig() }));
      try { r.__via = 'direct'; } catch (e) { }
      return r;
    }
    const tried = [];
    const relayOnce = async function (label) {
      tried.push(label);
      const r = await fetch(RELAY_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(req),
        signal: sig()
      });
      if (r.status >= 500) {
        let t = '';
        try { t = await r.text(); } catch (e) { t = ''; }
        const err = new Error('relay5xx|HTTP ' + r.status + ' · ' + t.slice(0, 160));
        err.status = r.status; err.gmsg = t.slice(0, 160); err.model = req.model || '';
        throw err;
      }
      try { r.__via = 'relay'; } catch (e) { }
      return r;
    };
    let lastErr = null;
    for (const label of ['الراوتر', 'الراوتر (محاولة تانية)']) {
      try { return await relayOnce(label); } catch (e) { lastErr = e; }
    }
    tried.push('مباشر');
    try {
      const r = await fetch(url, Object.assign({}, base, { signal: sig() }));
      try { r.__via = 'direct'; } catch (e) { }
      return r;
    } catch (e) { lastErr = e; }
    const nm = (lastErr && lastErr.name) || 'Error';
    const ms = (lastErr && lastErr.message) || 'فشل غير معروف';
    const what = nm === 'AbortError' ? ('مفيش رد في الوقت المناسب (' + Math.round(GEM_TIMEOUT / 1000) + ' ثانية)') : (nm + ': ' + ms);
    const err = new Error('net|مش قادر أوصل لـ Gemini — ' + what + ' · جرّبت: ' + tried.join('، '));
    err.paths = tried;
    throw err;
  }

  /* بيحوّل أي خطأ شبكة لرسالة فيها المسار اللي وقع */
  function netPathError(e, model) {
    const msg = String((e && e.message) || '');
    const tail = model ? (' · الموديل: ' + model) : '';
    if (msg.indexOf('net|') === 0) {
      const err = new Error(msg + tail);
      err.paths = e && e.paths;
      return err;
    }
    const nm = (e && e.name) || 'Error';
    return new Error('net|مش قادر أوصل لـ Gemini. ' + nm + ': ' + msg + tail);
  }
  function withTimeout(p, ms) {
    return new Promise(function (resolve, reject) {
      const t = setTimeout(function () { reject(new Error('timeout')); }, ms);
      p.then(function (v) { clearTimeout(t); resolve(v); }, function (e) { clearTimeout(t); reject(e); });
    });
  }

  let toastT = 0;
  function toast(msg) {
    const el = $('#toast'); el.textContent = msg; el.hidden = false;
    clearTimeout(toastT); toastT = setTimeout(() => { el.hidden = true; }, 2400);
  }
  const fmtDate = iso => {
    if (!iso) return '';
    const d = new Date(iso + 'T00:00:00');
    return d.toLocaleDateString('ar-EG', { day: 'numeric', month: 'short' });
  };
  function dueInfo(t) {
    if (!t.due) return null;
    const today = new Date(todayISO() + 'T00:00:00');
    const due = new Date(t.due + 'T00:00:00');
    const days = Math.round((due - today) / 86400000);
    if (t.status === 'done') return { txt: 'اتعمل', cls: 'done' };
    if (days < 0) return { txt: 'متأخر ' + num(Math.abs(days)) + ' يوم', cls: 'late' };
    if (days === 0) return { txt: 'النهاردة', cls: 'waiting' };
    return { txt: 'باقي ' + num(days) + ' يوم', cls: 'waiting' };
  }
  const statusLabel = { working: 'شغال', waiting: 'مستني', done: 'خلص' };
  const initials = n => (n || '؟').trim().charAt(0);

  /* ===================== المهام ===================== */
  function renderTasks() {
    const all = state.tasks;
    const counts = {
      all: all.length,
      working: all.filter(t => t.status === 'working').length,
      waiting: all.filter(t => t.status === 'waiting').length,
      done: all.filter(t => t.status === 'done').length
    };
    const list = state.filter === 'all' ? all : all.filter(t => t.status === state.filter);
    const opts = byTeam().map(g => '<optgroup label="' + esc(g.name) + '">' +
      g.members.map(m => '<option value="' + m.id + '">' + esc(m.name) + ' · ' + esc(m.role) + '</option>').join('') +
      '</optgroup>').join('');

    let html = demoBanner() +
      '<h2 class="sec-title">لوحة المهام <span>' + num(counts.all) + ' مهمة</span></h2>' +
      '<div class="addbar">' +
        '<input id="newTitle" type="text" placeholder="مهمة جديدة… مثال: عرض سعر لعيلة ٤ أفراد" aria-label="عنوان المهمة">' +
        '<select id="newWho" aria-label="مين المسؤول">' + opts + '</select>' +
        '<button class="btn primary" id="addBtn" type="button">أضف</button>' +
      '</div>' +
      '<div class="filters">' +
        ['all', 'working', 'waiting', 'done'].map(f =>
          '<button class="chip' + (state.filter === f ? ' is-on' : '') + '" data-filter="' + f + '" type="button">' +
          (f === 'all' ? 'الكل' : statusLabel[f]) + '<b>' + num(counts[f]) + '</b></button>').join('') +
      '</div>';

    if (!list.length) {
      html += '<div class="empty">مفيش مهام هنا.<br>اكتب مهمة فوق، أو دوس «وزّع شغل» وخلي المدير يوزّع.</div>';
    } else {
      html += '<div class="tlist">' + list.map(t => {
        const m = byId[t.member] || byId.manager;
        const d = dueInfo(t);
        return '<article class="tcard' + (t.status === 'done' ? ' is-done' : '') + '" data-id="' + t.id + '">' +
          '<button class="t-del" data-del="' + t.id + '" type="button" aria-label="حذف المهمة">' +
            '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button>' +
          '<p class="t-title">' + esc(t.title) + '</p>' +
          (t.lessonTitle ? '<span class="t-chip">' + esc(t.lessonTitle) + '</span>' : '') +
          '<div class="t-meta">' +
            '<span class="who"><i style="background:' + m.color + '"></i>' + esc(m.name) + '</span>' +
            '<button class="st ' + t.status + '" data-cycle="' + t.id + '" type="button">' + statusLabel[t.status] + '</button>' +
            (d ? '<span class="st ' + d.cls + '" style="pointer-events:none">' + esc(d.txt) + '</span>' : '') +
          '</div>' +
          '<div class="t-acts"><button class="btn primary sm run" data-run="' + t.id + '" type="button">' +
            (RUNNING[t.id] ? 'بيشتغل…' : 'نفّذ') + '</button></div></article>';
      }).join('') + '</div>';
    }
    $('#panel-tasks').innerHTML = html;
    const badge = $('#badgeTasks');
    badge.textContent = (counts.working + counts.waiting) ? num(counts.working + counts.waiting) : '';
  }

  function demoBanner() {
    if (state.team) return teamBar();
    const anyDemo = state.tasks.some(t => t.demo);
    if (!anyDemo) return '';
    return '<div class="demo-flag">بيانات تجريبية — المهام اللي تحت مش شغل حقيقي. امسحها من الإعدادات أو ضيف مهامك.</div>';
  }

  /* ===================== التقارير ===================== */
  function renderReports() {
    const all = state.tasks;
    const done = all.filter(t => t.status === 'done');
    const working = all.filter(t => t.status === 'working');
    const waiting = all.filter(t => t.status === 'waiting');
    const late = all.filter(t => t.status !== 'done' && t.due && t.due < todayISO());
    const outs = state.outputs || [];
    const today = todayISO();
    const outsToday = outs.filter(o => (o.at || '').slice(0, 10) === today);
    const p = courseProgress();
    const pct = Math.round(p.done / Math.max(1, p.total) * 100);

    let html = teamPanel() + (state.team ? '' : (state.tasks.some(t => t.demo) ? '<div class="demo-flag">محسوبة على بيانات تجريبية — مفيش شغل حقيقي متسجل لسه.</div>' : '')) +
      '<h2 class="sec-title">التقارير <span>أرقام من المهام والمخرجات</span></h2>' +
      '<div class="stats four">' +
        '<div class="stat ok"><b>' + num(done.length) + '</b><span>خلص</span></div>' +
        '<div class="stat work"><b>' + num(working.length) + '</b><span>شغال</span></div>' +
        '<div class="stat wait"><b>' + num(waiting.length) + '</b><span>مستني</span></div>' +
        '<div class="stat late"><b>' + num(late.length) + '</b><span>متأخر</span></div>' +
      '</div>' +
      '<div class="stats four">' +
        '<div class="stat"><b>' + num(all.length) + '</b><span>إجمالي المهام</span></div>' +
        '<div class="stat"><b>' + num(outs.length) + '</b><span>مخرجات</span></div>' +
        '<div class="stat"><b>' + num(outs.filter(o => o.status === 'approved').length) + '</b><span>موافق عليها</span></div>' +
        '<div class="stat"><b>' + num(outsToday.length) + '</b><span>مخرجات النهاردة</span></div>' +
      '</div>' +

      '<div class="card cr-mini"><div class="cr-mini-h"><b>الكورس</b><span>' + num(p.done) + ' من ' + num(p.total) + ' دروس</span></div>' +
        '<div class="cr-bar"><i style="width:' + pct + '%"></i></div>' +
        '<p class="mono-sm">' + num(pct) + '٪ من ' + esc(COURSE.title || 'الكورس') + ' · ' + num(lessonTaskTotal()) + ' مهمة فريق مربوطة بالدروس</p></div>' +

      '<div class="sec-title" style="font-size:12.5px;margin:14px 0 6px">كل واحد عمل إيه</div>' +
      '<div class="mtable">' +
        '<div class="mtr mtr-h"><span>الاسم</span><span>شغال</span><span>خلص</span><span>مخرجات</span></div>' +
        team.map(m => {
          const open = all.filter(t => t.member === m.id && t.status !== 'done').length;
          const dn = all.filter(t => t.member === m.id && t.status === 'done').length;
          const oc = outs.filter(o => o.member === m.id).length;
          return '<div class="mtr"><span class="who"><i style="background:' + m.color + '"></i>' + esc(m.name) + '</span>' +
            '<span>' + num(open) + '</span><span>' + num(dn) + '</span><span>' + num(oc) + '</span></div>';
        }).join('') +
      '</div>';

    if (late.length) {
      html += '<div class="sec-title" style="font-size:12.5px;margin:14px 0 6px">متأخر</div><div class="tlist">' +
        late.map(t => {
          const m = byId[t.member] || byId.manager;
          return '<article class="tcard"><p class="t-title">' + esc(t.title) + '</p><div class="t-meta">' +
            '<span class="who"><i style="background:' + m.color + '"></i>' + esc(m.name) + '</span>' +
            '<span class="st late" style="pointer-events:none">' + esc(dueInfo(t).txt) + '</span></div></article>';
        }).join('') + '</div>';
    }
    if (done.length) {
      html += '<div class="sec-title" style="font-size:12.5px;margin:14px 0 6px">آخر اللي خلص</div><div class="tlist">' +
        done.slice(-4).reverse().map(t => {
          const m = byId[t.member] || byId.manager;
          return '<article class="tcard is-done"><p class="t-title">' + esc(t.title) + '</p><div class="t-meta">' +
            '<span class="who"><i style="background:' + m.color + '"></i>' + esc(m.name) + '</span>' +
            '<span class="st done" style="pointer-events:none">خلص</span></div></article>';
        }).join('') + '</div>';
    }
    html += '<div class="card"><h3>تقرير مخرجات النهارده</h3>' +
      '<p>يجمع كل اللي اتنفّذ النهارده في نص واحد: مين عمل إيه، والموافق والمستني.</p>' +
      '<div class="row"><button class="btn primary sm" id="dayReport" type="button">اعمل تقرير النهارده</button></div></div>' +
      '<p class="rep-note">كل الأرقام دي محسوبة من المهام والمخرجات نفسها، مش من حركة الناس في المكتب.</p>';
    $('#panel-reports').innerHTML = html;
  }

  /* ===================== الفريق ===================== */
  function renderTeam() {
    let html = '<h2 class="sec-title">الفريق <span>' + num(team.length + 1) + ' وكلاء</span></h2>' +
      '<button class="mrow" data-who="manager" type="button">' +
        '<span class="avatar" style="background:' + manager.color + '">' + esc(initials(manager.name)) + '</span>' +
        '<span class="m-main"><span class="m-name">' + esc(manager.name) + '</span>' +
        '<span class="m-role">' + esc(manager.role) + '</span>' +
        '<span class="m-job">' + esc(manager.job) + '</span></span>' +
        '<span class="m-count">' + num(state.tasks.filter(t => t.status !== 'done').length) + '</span>' +
      '</button>' +
      byTeam().map(g => '<div class="grp">فريق ' + esc(g.name) + ' <b>' + num(g.members.length) + '</b></div>' +
        g.members.map(m => {
          const open = state.tasks.filter(t => t.member === m.id && t.status !== 'done').length;
          return '<div class="mrow-wrap">' +
            '<button class="mrow" data-who="' + m.id + '" type="button">' +
              '<span class="avatar" style="background:' + m.color + '">' + esc(initials(m.name)) + '</span>' +
              '<span class="m-main"><span class="m-name">' + esc(m.name) + '</span>' +
              '<span class="m-role">' + esc(m.role) + '</span>' +
              '<span class="m-job">' + esc(m.job) + '</span></span>' +
              '<span class="m-count">' + num(open) + '</span></button>' +
            '<button class="talk-btn" data-talk="' + m.id + '" type="button" aria-label="كلّم ' + esc(m.name) + '">كلّمه</button></div>';
        }).join('')).join('');
    $('#panel-team').innerHTML = html;
  }

  /* ===================== الكورس ===================== */
  function renderCourse() {
    const el = $('#panel-course'); if (!el) return;
    if (state.lesson && lessonById[state.lesson]) { renderLesson(lessonById[state.lesson]); return; }
    const p = courseProgress();
    const pct = Math.round(p.done / Math.max(1, p.total) * 100);
    const nxt = nextLesson();
    let html = '<h2 class="sec-title">الكورس <span>' + esc(COURSE.title || '') + ' · ' + num(p.total) + ' دروس</span></h2>' +
      piStrip() +
      '<div class="card cr-hero">' +
        '<div class="cr-hero-h"><b>' + esc(COURSE.title || 'الكورس') + '</b><span>' + esc(COURSE.subtitle || '') + '</span></div>' +
        '<p>' + esc(COURSE.intro || '') + '</p>' +
        '<div class="cr-bar"><i style="width:' + pct + '%"></i></div>' +
        '<div class="cr-meta"><span>خلصت ' + num(p.done) + ' من ' + num(p.total) + '</span><span>' + num(pct) + '٪</span></div>' +
        (nxt ? '<div class="row"><button class="btn primary sm" data-lesson="' + nxt.id + '" type="button">' +
          (p.done ? 'كمّل من الدرس ' + num(nxt.order) : 'ابدأ من الدرس ' + num(nxt.order)) + '</button></div>' : '') +
        '<p class="mono-sm">الكورس كله محفوظ جوه التطبيق — بيفتح من غير نت ومن غير مفتاح.</p>' +
      '</div>' +
      '<div class="lesson-list">' +
      courseLessons.map(l => {
        const isDone = state.courseDone.indexOf(l.id) > -1;
        const linked = lessonTaskIds(l.id).length;
        return '<button class="lesson-row' + (isDone ? ' is-done' : '') + '" data-lesson="' + l.id + '" type="button">' +
          '<span class="ls-num">' + num(l.order) + '</span>' +
          '<span class="ls-main"><b>' + esc(l.title) + '</b><em>' + esc(l.goal) + '</em></span>' +
          '<span class="ls-meta">' + num(l.minutes || COURSE.lessonMinutes || 10) + ' د' +
            (isDone ? ' · ✓' : '') + (linked ? ' · ' + num(linked) + ' مهمة' : '') + '</span>' +
        '</button>';
      }).join('') + '</div>';
    el.innerHTML = html;
    const b = $('#badgeCourse');
    if (b) b.textContent = p.done < p.total ? num(p.total - p.done) : '';
  }

  let CODE_TEXTS = [];
  function renderLesson(l) {
    CODE_TEXTS = [];
    const el = $('#panel-course'); if (!el) return;
    const idx = courseLessons.indexOf(l);
    const prev = courseLessons[idx - 1], next = courseLessons[idx + 1];
    let html = '<button class="btn ghost sm cr-back" data-course-back type="button">فهرس الدروس</button>' +
      '<div class="cr-head"><span class="ls-num lg">' + num(l.order) + '</span><div>' +
        '<h2 class="cr-title">' + esc(l.title) + '</h2>' +
        '<p class="cr-goal"><b>الهدف:</b> ' + esc(l.goal) + '</p></div></div>';
    (l.body || []).forEach(sec => {
      html += '<h3 class="cr-h">' + esc(sec.h) + '</h3><p class="cr-p">' + esc(sec.p) + '</p>';
    });
    const codes = l.codes && l.codes.length ? l.codes : (l.code ? [l.code] : []);
    codes.forEach(c => {
      const ci = CODE_TEXTS.length;
      CODE_TEXTS.push(c.text || '');
      html += '<div class="code">' +
        '<div class="code-h"><span class="code-cap">' + esc(c.caption || 'كود') + '</span>' +
        '<span class="code-lang">' + esc(c.lang || '') + '</span>' +
        '<button class="code-copy" data-code-copy="' + ci + '" type="button">نسخ الكود</button></div>' +
        '<pre class="code-body" dir="ltr"><code>' + esc(c.text) + '</code></pre></div>';
      if (c.notes && c.notes.length) {
        html += '<div class="code-notes"><b>شرح الكود سطر بسطر</b><ol>' +
          c.notes.map(t => '<li>' + esc(t) + '</li>').join('') + '</ol></div>';
      }
    });
    if (l.exercise) {
      html += '<div class="ex"><h3>تمرين</h3><p>' + esc(l.exercise) + '</p></div>';
    }
    if (l.solution) {
      html += '<div class="sol-wrap"><button class="btn ghost sm" data-sol="1" type="button">شوف الحل</button>' +
        '<div class="sol" hidden><b>الحل</b><pre class="sol-body" dir="ltr"><code>' + esc(l.solution) + '</code></pre></div></div>';
    }
    if (l.quiz) {
      html += '<div class="quiz" data-quiz="' + l.id + '"><h3>سؤال سريع</h3><p class="q">' + esc(l.quiz.q) + '</p>' +
        '<div class="q-choices">' + l.quiz.choices.map((c, i) =>
          '<button class="q-choice" data-answer="' + i + '" type="button">' + esc(c) + '</button>').join('') +
        '</div><div class="q-fb" hidden></div></div>';
    }
    const ids = lessonTaskIds(l.id);
    html += '<div class="team-note">' + (ids.length
        ? '<b>الفريق شغال على الدرس.</b> ' + num(ids.length) + ' مهام في اللوحة: سكريبت ليوسف، مشاهد لحازم، بوستات لنور، عنوان وSEO لـ Skill YouTube.'
        : '<b>الفريق.</b> أول ما الدرس يتفتح، ٤ مهام بتتضاف تلقائي: سكريبت ليوسف، مشاهد لحازم، بوستات لنور، عنوان وSEO لـ Skill YouTube.') +
      '<div class="row"><button class="btn ghost sm" data-goto-tasks type="button">شوف المهام</button></div></div>';
    html += '<div class="cr-nav">' +
      (prev ? '<button class="btn ghost sm" data-lesson="' + prev.id + '" type="button">السابق: ' + esc(prev.title) + '</button>' : '') +
      (next ? '<button class="btn primary sm" data-lesson="' + next.id + '" type="button">التالي: ' + esc(next.title) + '</button>'
            : '<button class="btn primary sm" data-course-back type="button">خلصت المسار — رجوع للفهرس</button>') +
      '</div>';
    el.innerHTML = html;
  }

  function openLesson(id) {
    const l = lessonById[id]; if (!l) return;
    state.lesson = id;
    const n = ensureLessonTasks(l);
    renderCourse();
    $$('.tab').forEach(b => b.classList.toggle('is-on', b.getAttribute('data-tab') === 'course'));
    $$('.panel').forEach(pn => pn.classList.toggle('is-on', pn.id === 'panel-course'));
    const box = $('.panels'); if (box) box.scrollTop = 0;
    if (n) {
      renderTasks(); renderTeam(); renderReports();
      toast('اتضافت ' + num(n) + ' مهام للفريق من الدرس');
    }
  }

  function markLessonDone(id) {
    if (state.courseDone.indexOf(id) === -1) {
      state.courseDone.push(id);
      store.set(LS.course, state.courseDone);
      toast('الدرس اتحسب خلص');
      const p = courseProgress();
      const b = $('#badgeCourse');
      if (b) b.textContent = p.done < p.total ? num(p.total - p.done) : '';
    }
  }

  function answerQuiz(id, i, btn) {
    const l = lessonById[id]; if (!l || !l.quiz) return;
    const box = btn.closest('.quiz'); if (!box) return;
    const fb = box.querySelector('.q-fb');
    const right = i === l.quiz.answer;
    $$('.q-choice', box).forEach((b, k) => {
      b.classList.toggle('ok', k === l.quiz.answer);
      b.classList.toggle('no', k === i && !right);
      b.disabled = true;
    });
    if (fb) {
      fb.hidden = false;
      fb.className = 'q-fb ' + (right ? 'ok' : 'no');
      fb.textContent = (right ? 'صح. ' : 'مش بالظبط. ') + (l.quiz.why || '');
    }
    if (right) markLessonDone(l.id);
  }

  function currentLessonCode() {
    const l = lessonById[state.lesson];
    return l && l.code ? l.code.text : '';
  }

  /* ===================== الأكاديمية (محتوى الشركة) ===================== */
  function intlPhone(v) {
    var d = String(v || '').replace(/[^0-9]/g, '');
    if (/^0[0-9]{10}$/.test(d)) return '20' + d.slice(1);   /* رقم مصري محلي */
    return d;
  }
  function renderCompany() {
    const el = $('#panel-company'); if (!el) return;
    const cur = C.currency || '';
    const contact = C.contact || {};
    const val = (v) => (v && v !== '—') ? v : '';
    const svc = (C.services || []).map(s => {
      const price = s.price ? ('يبدأ من ' + num(s.price) + ' ' + esc(cur)) : 'السعر بيتحدد مع صاحب الأكاديمية';
      return '<div class="svc' + (s.price ? '' : ' is-open') + '">' +
        '<div class="svc-h"><b>' + esc(s.name) + '</b><span class="svc-price">' + price + '</span></div>' +
        (s.unit ? '<em>' + esc(s.unit) + '</em>' : '') +
        (s.note ? '<p>' + esc(s.note) + '</p>' : '') + '</div>';
    }).join('');
    const flow = (C.workflow || []).map((w, i) =>
      '<div class="flow-row"><span class="flow-n">' + num(i + 1) + '</span><p>' + esc(w) + '</p></div>').join('');
    const rules = Object.keys(C.policies || {}).map(k => '<li>' + esc(C.policies[k]) + '</li>').join('');
    const faq = (C.faq || []).map(f => '<div class="faq"><b>' + esc(f.q) + '</b><p>' + esc(f.a) + '</p></div>').join('');

    let html = '<h2 class="sec-title">الأكاديمية <span>محتوى ثابت عن الشغل</span></h2>' +
      '<div class="card"><h3>من إحنا</h3><p>' + esc(C.about || '') + '</p>' +
        '<p class="mono-sm">' + esc(C.name || '') + ' · ' + esc(C.tagline || '') + '</p></div>' +

      '<div class="card"><h3>الخدمات</h3>' + (svc || '<p>مفيش خدمات متسجلة.</p>') +
        '<p class="mono-sm">السعر مش مكتوب غير لما يتحدد فعليًا. مفيش أرقام مخترعة هنا.</p></div>' +

      '<div class="card"><h3>إزاي نشتغل</h3>' + (flow || '<p>مفيش خطوات متسجلة.</p>') +
        (rules ? '<div class="rules"><b>قواعدنا</b><ul>' + rules + '</ul></div>' : '') + '</div>' +

      '<div class="card"><h3>الأسعار</h3>' +
        '<p class="price-note">الأسعار اللي فوق <b>بداية</b> مش رقم نهائي. السعر النهائي بيتفق عليه حسب الكورس أو عدد الطلبة أو حجم الشغل.</p>' +
        '<p class="mono-sm">كل رقم مكتوب في ملف البيانات، ومفيش رقم بيتولد لوحده.</p></div>' +

      '<div class="card"><h3>التواصل</h3>' +
        '<div class="kv"><span>تليفون</span><b dir="ltr">' + (val(contact.phone) ? esc(contact.phone) : 'لسه مش متسجل') + '</b></div>' +
        '<div class="kv"><span>واتساب</span><b dir="ltr">' + (val(contact.whatsapp) ? esc(contact.whatsapp) : 'لسه مش متسجل') + '</b></div>' +
        '<div class="kv"><span>مواعيد</span><b>' + (val(contact.hours) ? esc(contact.hours) : 'لسه مش متسجل') + '</b></div>' +
        (val(contact.phone) ? '<div class="row"><a class="btn primary sm" href="tel:' + esc(String(contact.phone).replace(/[^0-9+]/g, '')) + '">اتصل بينا</a></div>' : '') +
        (val(contact.whatsapp) ? '<div class="row"><a class="btn primary sm" href="https://wa.me/' + esc(intlPhone(contact.whatsapp)) + '" target="_blank" rel="noopener">كلّمنا على واتساب</a></div>' : '') +
      '</div>' +

      (faq ? '<div class="card"><h3>أسئلة متكررة</h3>' + faq + '</div>' : '');
    el.innerHTML = html;
  }

  /* ===================== Pi (دخول ودفع testnet) ===================== */
  const PI = window.HQ_PI || null;
  var piNote = '';

  function piButtons(st) {
    if (!PI) return '';
    if (st.busy) return '<button class="btn ghost sm" type="button" disabled>لحظة…</button>';
    if (!st.user) return '<button class="btn primary sm" data-pi-signin type="button">دخول بـ Pi</button>';
    var out = '<button class="btn ghost sm" data-pi-signout type="button">خروج من Pi</button>';
    if (st.paid) out += '<span class="pi-paid">المسار مفتوح ✓</span>';
    else out += '<button class="btn primary sm" data-pi-pay type="button">ادفع ' + num(PI.cfg.pricePi || 1) + ' π لفتح المسار</button>';
    return out;
  }

  function piCard() {
    if (!PI) return '';
    const st = PI.get();
    const d = PI.describe();
    const tone = d.tone === 'ok' ? 'ok' : d.tone === 'warn' ? 'warn' : d.tone === 'busy' ? 'busy' : '';
    const env = PI.inPiBrowser() ? 'جوه Pi Browser' : 'متصفح عادي';
    return '<div class="card pi-card">' +
      '<div class="pi-h"><h3>Pi Network</h3><span class="pi-tag">' + (PI.cfg.sandbox ? 'testnet' : 'mainnet') + '</span></div>' +
      '<div class="pi-box ' + tone + '"><b>' + esc(d.text) + '</b><span class="pi-env">' + esc(env) + '</span></div>' +
      (st.err ? '<p class="pi-e">' + esc(st.err) + '</p>' : '') +
      (piNote ? '<p class="pi-e">' + esc(piNote) + '</p>' : '') +
      '<div class="row">' + piButtons(st) + '</div>' +
      '<p class="mono-sm">' + (PI.configured()
        ? 'الدفع مفعّل عن طريق سيرفر الموافقة. المفتاح السرّي على السيرفر بس، مش في الكود.'
        : 'الدفع مش مفعّل لسه: محتاج رابط سيرفر الموافقة في بيانات الإعداد. الدخول بـ Pi شغال من غير سيرفر.') + '</p>' +
      '<p class="mono-sm">لو فتحت التطبيق في متصفح عادي، كل حاجة بتشتغل من غير Pi: الكورس والمهام والشات.</p>' +
    '</div>';
  }

  function piStrip() {
    if (!PI) return '';
    const st = PI.get();
    if (st.user) return '';
    const inPi = PI.inPiBrowser();
    var html = '';
    if (!inPi) {
      html = '<div class="pi-strip dim">الدخول بحساب Pi شغال جوه <b>Pi Browser</b> بس. والدفع لسه مش مفعّل (محتاج سيرفر الموافقة).</div>';
    } else if (st.sdk === 'ready') {
      html = '<div class="pi-strip">Pi جاهز هنا. <button class="btn ghost sm" data-pi-signin type="button">دخول بـ Pi</button></div>';
    } else {
      html = '<div class="pi-strip dim">مكتبة Pi لسه بتحمّل. لو مظهرتش، حدّث الصفحة.</div>';
    }
    if (piNote) html += '<div class="pi-strip warn">' + esc(piNote) + '</div>';
    return html;
  }

  function refreshPi() {
    renderSettings(); renderCourse();
  }

  /* ===================== الإعدادات ===================== */
  function renderSettings() {
    const hasKey = !!state.key;
    const voiceOK = !!arVoice();
    $('#panel-settings').innerHTML = '' +
      '<h2 class="sec-title">الإعدادات <span>كل حاجة على الجهاز ده بس</span></h2>' +

      '<div class="card"><h3>مفتاح Gemini</h3>' +
        '<p>المفتاح بيتجاب مجانًا من Google AI Studio، وبتدخله انت بنفسك هنا. بيتخزن في المتصفح على جهازك بس، ومش بيتبعت لأي حد، ومش بيظهر في الكود ولا في السجل.</p>' +
        '<div class="kstatus' + (hasKey ? ' ok' : '') + '">' +
          '<svg viewBox="0 0 24 24"><path d="M5 13l4 4L19 7" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
          (hasKey ? 'مفتاح محفوظ على الجهاز ده' : 'مفيش مفتاح — الشات شغال ببيانات تجريبية') +
        '</div>' +
        '<div class="field"><label for="keyIn">' + (hasKey ? 'استبدل المفتاح' : 'الصق المفتاح هنا') + '</label>' +
          '<input id="keyIn" class="mono" type="password" autocomplete="off" spellcheck="false" placeholder="AIza…" dir="ltr"></div>' +
        '<div class="row"><button class="btn primary sm" id="saveKey" type="button">حفظ المفتاح</button>' +
          '<button class="btn ghost sm" id="testKey" type="button">اختبر المفتاح</button>' +
          (hasKey ? '<button class="btn ghost sm" id="delKey" type="button">مسح المفتاح</button>' : '') +
          '<a class="link" href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">هات مفتاح مجاني ↗</a></div>' +
        '<div id="keyTestOut" class="ktest" hidden></div>' +
        (state.lastErr ? '<p class="mono-sm" style="color:#b42318">آخر خطأ من جوجل: ' + esc(state.lastErr) + '</p>' : '') +
      '</div>' +

      '<div class="card"><h3>اسم المدير</h3>' +
        '<p>الاسم اللي بيتنادى بيه في الشات وعلى مكتبه في النص.</p>' +
        '<div class="field"><label for="mgrIn">الاسم</label>' +
          '<input id="mgrIn" type="text" value="' + esc(manager.name) + '"></div>' +
        '<button class="btn ghost sm" id="saveMgr" type="button">حفظ الاسم</button></div>' +

      '<div class="card"><h3>الصوت</h3>' +
        '<p>الرد بيتقرا بصوت <b>Gemini</b> الطبيعي بنفس المفتاح اللي فوق. التطبيق بيختار موديل الصوت من قايمة الموديلات المتاحة على مفتاحك، ولو المفتاح مش مسموح له بالصوت بيرجع لصوت الجهاز ويقولك.</p>' +
        '<div class="field"><label for="ttsSel">مين يقرا الرد؟</label>' +
          '<select id="ttsSel">' +
            '<option value="gemini"' + (state.tts === 'gemini' ? ' selected' : '') + '>صوت Gemini الطبيعي</option>' +
            '<option value="device"' + (state.tts === 'device' ? ' selected' : '') + '>صوت الجهاز</option>' +
          '</select></div>' +
        '<div class="switch"><span>اقرا الرد بصوت</span>' +
          '<button class="toggle' + (state.sound ? ' on' : '') + '" id="soundToggle" type="button" aria-label="تشغيل صوت الرد" aria-pressed="' + state.sound + '"><i></i></button></div>' +
        '<div class="switch"><span>صوت الجهاز لما الطبيعي يفشل</span>' +
          '<button class="toggle' + (state.devFallback ? ' on' : '') + '" id="devFallbackToggle" type="button" aria-label="صوت الجهاز بدل الطبيعي" aria-pressed="' + state.devFallback + '"><i></i></button></div>' +
        '<p class="mono-sm">' + (state.devFallback ? 'لو صوت Gemini وقف (حد مجاني/خطأ)، هيقرا بصوت الجهاز العربي ويقولك.' : 'لو صوت Gemini وقف، مش هيقرا خالص — هيعرض النص بس ويقولك.') + '</p>' +
        '<div class="row"><button class="btn ghost sm" id="testVoice" type="button">جرّب الصوت</button></div>' +
        '<p class="mono-sm">' + (hasKey ? 'المفتاح موجود — دوس «جرّب الصوت» واسمع الفرق.' : 'من غير مفتاح، الصوت هيبقى صوت الجهاز بس.') + '</p>' +
        '<div class="vlist"><div class="vlist-h">صوت كل واحد</div>' +
          [manager].concat(team).map(m => '<div class="vrow"><span class="vname">' + esc(m.name) + '</span>' +
            '<span class="vtag">' + (state.tts === 'device' ? 'جهاز · ' + esc(String(m.pitch || 1)) : esc(m.voice || '—')) + '</span></div>').join('') +
          '<p class="mono-sm">' + (state.tts === 'device' ? 'في وضع صوت الجهاز كل واحد له درجة وسرعة مختلفة عشان يبانوا مختلفين.' : 'الأصوات دي من قايمة Gemini الرسمية، وكل واحد له صوت مختلف.') + '</p>' +
        '</div>' +
        (state.lastVoice ? '<p class="mono-sm">آخر صوت استخدمته: ' + esc(state.lastVoice) + '</p>' : '') +
      '</div>' +

      '<div class="card"><h3>بيانات الشركة</h3>' +
        '<p>الاسم والخدمات والفريق وطريقة الشغل كلها في ملف واحد اسمه <span class="mono-sm">company.js</span>. عدّل فيه وبس، وباقي الصفحة بتتحدث لوحدها.</p>' +
        '<p class="mono-sm">' + esc(C.name || '') + ' · ' + num((C.services || []).length) + ' خدمة · ' + num(team.length) + ' وكلاء</p></div>' +

      '<div class="card"><h3>بوابة الفريق</h3>' +
        '<p>كلمة سر واحدة للفريق كله، والسيرفر هو اللي بيتحقق منها. الكلمة نفسها مش موجودة في الصفحة ولا في الكود — محفوظة مشفّرة على السيرفر، وشغل الفريق (المهام والملاحظات) مبيوصلش للصفحة غير لما تكون داخل بكلمة السر الصح.</p>' +
        '<div class="row"><button class="btn ghost sm" id="lockNow" type="button">اقفل الصفحة دلوقتي</button></div></div>' +

      '<div class="card"><h3>المايك</h3>' +
        '<p>' + (micSupported() ? 'المتصفح ده بيدعم الكتابة بالصوت بالعربي.' : 'المتصفح ده مش بيدعم الكتابة بالصوت — استخدم Chrome على أندرويد أو الكمبيوتر.') + '</p>' +
        '<p>صوت الرد مش محتاج صوت عربي على الجهاز، لأن الصوت جاي من Gemini.</p></div>' +

      piCard() +

      '<div class="card"><h3>البيانات</h3>' +
        '<p>المهام والشات محفوظين في المتصفح على الجهاز ده. مسح بيانات المتصفح بيمسحهم.</p>' +
        '<button class="btn ghost sm" id="resetAll" type="button">مسح المهام والشات</button></div>';
  }

  /* ===================== الشات ===================== */
  function renderChat() {
    const box = $('#msgs');
    const who = state.who || 'manager';
    const person = byId[who] || manager;
    const mine = state.chat.filter(m => (m.who || 'manager') === who);
    let html = '';
    if (!state.key) {
      html += '<div class="banner"><b>الشات محتاج مفتاح Gemini.</b> ضيفه من الإعدادات (بيتخزن على جهازك بس) و' + esc(person.name) + ' هيرد عليك على طول.</div>';
    }
    if (who !== 'manager') {
      html += '<div class="sugs"><button class="sug" data-talk="manager" type="button">كلّم ' + esc(manager.name) + ' المدير</button></div>';
    }
    if (!mine.length) {
      html += '<div class="msg mgr"><div class="bub">أهلاً. أنا ' + esc(person.name) + '، ' + esc(person.role) + ' في ' + esc(C.name || 'الشركة') + '.' +
        (person.job ? '\n' + esc(person.job) : '') + '\nاسألني عن شغلي وأنا أجاوب من زاويتي.</div>' +
        '<div class="meta">' + esc(person.role) + '</div></div>' +
        (who === 'manager'
          ? '<div class="sugs">' + ['عايز خطة محتوى للأسبوع', 'الخدمات والباكدجات إيه؟', 'وزّع شغل على الفريق', 'مين في الفريق؟']
              .map(t => '<button class="sug" data-sug="' + esc(t) + '" type="button">' + esc(t) + '</button>').join('') + '</div>'
          : '');
    }
    const idxOf = new Map();
    state.chat.forEach((m, i) => idxOf.set(m, i));
    mine.forEach(m => {
      html += '<div class="msg ' + (m.role === 'user' ? 'me' : 'mgr') + '"><div class="bub">' + (m.role === 'user' ? esc(m.text) : md(m.text)) + '</div>' +
        (m.cut ? '<div class="msg-cut"><b>الرد اتقطع</b> قبل ما يخلص.' +
          (state.busy ? '' : ' <button class="btn ghost sm" type="button" data-continue="' + idxOf.get(m) + '">كمّل الرد</button>') + '</div>' : '') +
        (m.action && m.action.type === 'settings' ? '<div class="row"><button class="btn primary sm" type="button" data-open-settings="1">افتح الإعدادات</button></div>' : '') +
        (m.action && m.action.type === 'retry' ? '<div class="row"><button class="btn ghost sm" type="button" data-retry="' + idxOf.get(m) + '">حاول تاني</button></div>' : '') +
        '<div class="meta">' + (m.demo ? '<span class="tag-demo">تجريبي</span>' : '') + esc(m.time || '') + (m.model ? ' · ' + esc(m.model) : '') + '</div></div>';
    });
    if (state.busy) html += '<div class="msg mgr"><div class="typing"><i></i><i></i><i></i></div><div class="meta">' + esc(busyNote()) + '</div></div>';
    box.innerHTML = html;
    box.scrollTop = box.scrollHeight;
    const nm = $('#mgrName'), av = $('#mgrAvatar'), st = $('#mgrState');
    if (nm) nm.textContent = person.name;
    if (av) { av.textContent = initials(person.name); av.style.background = person.color || ''; }
    if (st) st.textContent = person.role;
  }

  function pushMsg(role, text, demo, cut, action) {
    state.chat.push({ who: state.who || 'manager', role: role, text: text, time: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }), demo: !!demo, cut: !!cut, action: action || null });
    if (state.chat.length > 120) state.chat = state.chat.slice(-120);
    store.set(LS.chat, state.chat);
    renderChat();
  }

  /* ---------- صوت ---------- */
  let voices = [];
  function loadVoices() { try { voices = window.speechSynthesis.getVoices() || []; } catch (e) { voices = []; } }
  function arVoice() {
    if (!('speechSynthesis' in window)) return null;
    if (!voices.length) loadVoices();
    return voices.find(v => /^ar[-_]?EG/i.test(v.lang)) || voices.find(v => /^ar/i.test(v.lang)) || null;
  }
  /* ملاحظة صوت ثابتة في الشات — أي تبديل صوت لازم يبان للمستخدم */
  function voiceNote(msg) {
    const el = document.getElementById('voiceNote');
    if (!el) { if (msg) toast(msg); return; }
    if (!msg) { el.hidden = true; el.textContent = ''; return; }
    el.textContent = msg;
    el.hidden = false;
    console.warn('[hq] voice', msg);
  }
  /* صوت Gemini الطبيعي: مفيش أسماء ثابتة — بناخد أي موديل فيه tts من قايمة جوجل */
  const TTS_VOICE = 'Kore';
  let ttsAudio = null, ttsBusy = false;

  function cleanSpeech(text) {
    return String(text).replace(/<tasks>[\s\S]*?<\/tasks>/g, '').replace(/[*_#`>]/g, '').replace(/\s+/g, ' ').trim();
  }
  function stopAudio() {
    if (ttsAudio) { try { ttsAudio.pause(); } catch (e) { } ttsAudio = null; }
    try { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); } catch (e) { }
  }

  /* تحويل PCM خام (L16) لملف WAV — من غير أي مكتبة */
  function pcmToWavBlob(b64, rate) {
    const bin = atob(b64), len = bin.length;
    const buf = new ArrayBuffer(44 + len), v = new DataView(buf);
    const wr = (o, str) => { for (let i = 0; i < str.length; i++) v.setUint8(o + i, str.charCodeAt(i)); };
    wr(0, 'RIFF'); v.setUint32(4, 36 + len, true); wr(8, 'WAVE');
    wr(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
    wr(36, 'data'); v.setUint32(40, len, true);
    const bytes = new Uint8Array(buf, 44);
    for (let i = 0; i < len; i++) bytes[i] = bin.charCodeAt(i);
    return new Blob([buf], { type: 'audio/wav' });
  }
  function urlFromPart(part) {
    const inl = part.inlineData || part.inline_data;
    if (!inl || !inl.data) return null;
    const mt = String(inl.mimeType || inl.mime_type || '');
    if (/wav|mpeg|mp3|ogg|webm|aac/i.test(mt)) {
      const bin = atob(inl.data), u = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
      return URL.createObjectURL(new Blob([u], { type: mt.split(';')[0] || 'audio/wav' }));
    }
    const m = mt.match(/rate=(\d+)/);
    return URL.createObjectURL(pcmToWavBlob(inl.data, m ? +m[1] : 24000));
  }

  async function geminiSpeak(text, voice) {
    if (!state.key) throw new Error('nokey');
    const vName = voice || TTS_VOICE;
    const body = {
      contents: [{ parts: [{ text: text }] }],
      generationConfig: {
        responseModalities: ['AUDIO'],
        speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: vName } } }
      }
    };
    let last = 'other';
    const ttsList = await resolveTtsModels(cleanKey(state.key));
    if (!ttsList.length) throw new Error('model|مفيش موديل صوت (tts) في قايمة مفتاحك — هستخدم صوت الجهاز.');
    for (const model of ttsList) {
      let r;
      try {
        r = await geminiFetch('https://generativelanguage.googleapis.com/v1beta/models/' + model + ':generateContent', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-goog-api-key': cleanKey(state.key) },
          body: JSON.stringify(body)
        });
      } catch (e) {
        throw netPathError(e, model);
      }
      if (r.ok) {
        const j = await r.json();
        const cand = (j.candidates || [])[0] || {};
        const parts = (cand.content && cand.content.parts) || [];
        for (const p of parts) { const u = urlFromPart(p); if (u) return u; }
        throw new Error('empty');
      }
      if (r.status === 400 || r.status === 403) {
        let raw = '';
        let gm = '';
        try { const ej = await r.json(); gm = (ej && ej.error && ej.error.message) || ''; raw = JSON.stringify(ej).slice(0, 400); } catch (e) { }
        console.warn('[hq] tts error', r.status, raw);
        const det = 'HTTP ' + r.status + ' · ' + (gm || raw.slice(0, 160)) + ' · الموديل: ' + model;
        if (/API_KEY_INVALID|API key not valid|invalid api key/i.test(raw)) throw new Error('badkey|' + det);
        throw new Error('noperm|' + det);
      }
      if (r.status === 429) { last = 'quota|HTTP 429 · الموديل: ' + model; continue; }
      if (r.status === 404) { last = 'model|HTTP 404 · الموديل: ' + model; continue; }
      last = 'other|HTTP ' + r.status + ' · الموديل: ' + model;
    }
    throw new Error(last);
  }

  function deviceSpeak(clean, who) {
    if (!('speechSynthesis' in window)) return { ok: false, reason: 'nosynth' };
    const v = arVoice();
    if (!v) return { ok: false, reason: 'novoice' };
    try {
      const person = byId[who] || manager;
      const u = new SpeechSynthesisUtterance(clean.slice(0, 700));
      u.voice = v;
      u.lang = 'ar-EG';
      u.rate = person.rate || 1.0;
      u.pitch = person.pitch || 1.0;
      window.speechSynthesis.speak(u);
      return { ok: true, voice: v.name || v.lang };
    } catch (e) { return { ok: false, reason: 'error' }; }
  }

  const TTS_ERR = {
    nokey: 'مفيش مفتاح Gemini',
    badkey: 'المفتاح مش مقبول من جوجل',
    noperm: 'المفتاح مش مسموح له بصوت Gemini',
    quota: 'خلص الحد المجاني للصوت',
    model: 'موديل صوت Gemini مش متاح لحسابك',
    empty: 'Gemini رجع من غير صوت',
    net: 'مش قادر أوصل لـ Gemini',
    other: 'صوت Gemini مش راضي يشتغل'
  };

  async function speak(text, who) {
    if (!state.sound) return;
    const clean = cleanSpeech(text);
    if (!clean) return;
    const person = byId[who] || byId[state.who] || manager;
    stopAudio();
    if (person.voice) {
      const st = store.get(LS.set, {}); st.lastVoice = person.voice + ' (' + person.name + ')';
      store.set(LS.set, st); state.lastVoice = st.lastVoice;
    }
    if (state.tts === 'device' || !state.key) {
      const r0 = deviceSpeak(clean, person.id);
      if (r0.ok) voiceNote('بقرا بصوت الجهاز (' + r0.voice + ').');
      else if (r0.reason === 'novoice') voiceNote('مفيش صوت عربي على الجهاز — النص بس.');
      else voiceNote('صوت الجهاز مش شغال على المتصفح ده — النص بس.');
      return;
    }
    if (ttsBusy) return;
    ttsBusy = true;
    try {
      const url = await geminiSpeak(clean.slice(0, 900), person.voice || TTS_VOICE);
      ttsAudio = new Audio(url);
      ttsAudio.addEventListener('ended', () => { try { URL.revokeObjectURL(url); } catch (e) { } });
      await ttsAudio.play();
      voiceNote('');
    } catch (e) {
      const rm = (e && e.message) || 'other';
      const bpos = rm.indexOf('|');
      const rcode = bpos > -1 ? rm.slice(0, bpos) : rm;
      const why = TTS_ERR[rcode] || TTS_ERR.other;
      if (!state.devFallback) {
        voiceNote('الصوت الطبيعي مش متاح دلوقتي (' + why + ') — وصوت الجهاز مقفول من الإعدادات، فالنص بس.');
      } else {
        const r = deviceSpeak(clean, person.id);
        if (r.ok) voiceNote('الصوت الطبيعي مش متاح دلوقتي (' + why + ') — هستخدم صوت الجهاز (' + r.voice + ').');
        else if (r.reason === 'novoice') voiceNote('الصوت الطبيعي مش متاح دلوقتي (' + why + ') — ومفيش صوت عربي على الجهاز، فالنص بس.');
        else voiceNote('الصوت الطبيعي مش متاح دلوقتي (' + why + ') — وصوت الجهاز مش شغال هنا، فالنص بس.');
      }
    } finally { ttsBusy = false; }
  }

  /* ---------- السجل ---------- */
  function copyLog() {
    const lines = ['سجل المحادثة مع ' + manager.name + ' — ' + new Date().toLocaleString('ar-EG')];
    if (!state.chat.length) lines.push('(مفيش رسايل لسه)');
    state.chat.forEach(m => lines.push((m.role === 'user' ? 'أنا: ' : manager.name + ': ') + m.text));
    const txt = lines.join('\n');
    const done = () => toast('السجل اتنسخ');
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(done, () => fallbackCopy(txt, done));
    } else fallbackCopy(txt, done);
  }
  function fallbackCopy(txt, done) {
    const ta = document.createElement('textarea');
    ta.value = txt; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); done(); } catch (e) { toast('مش قادر أنسخ — علّم على النص وانسخه بإيدك'); }
    document.body.removeChild(ta);
  }

  const TONE_RULE = 'أسلوب الكتابة لكل الفريق (المرجعي، زي بوست هالة اللي اتوافق عليه): عربي بسيط، جمل قصيرة، من غير مبالغة ولا كلام دعائي، ومفيش صفات كبيرة على الفاضي. أي محتوى للنشر لازم ينتهي بطلب واضح للقارئ (سجّل من اللينك / اكتب رأيك في كومنت / شير لو مفيد).';

  /* ---------- برومبت أي حد في الفريق ---------- */
  function memberPrompt(m) {
    const g = teamOf(m.team);
    const mine = state.tasks.filter(t => t.member === m.id);
    return [
      'انت ' + m.name + '، ' + m.role + ' في «' + (C.name || '') + '» — تعليم ومحتوى. فريقك: ' + (g ? g.name : '—') + '.',
      'شغلك انت بالظبط: ' + (m.job || ''),
      'بتكلم صاحب الأكاديمية، وناديه دايماً «يا مستر أحمد» في أول كل رد.',
      'الرد بالعربي المصري، من زاوية شغلك انت بس، قصير ومباشر (٢-٥ سطور) من غير مقدمات ولا حشو.',
      'متتكلمش بلسان حد تاني ومتوزّعش شغل على الفريق — التوزيع شغل ' + manager.name + ' المدير. لو الطلب محتاج حد تاني قول: «ده ' + manager.name + ' يوزّعه على الفريق».',
      'ممنوع تخترع أرقام: أسعار، مشاهدات، أرباح، مواعيد. لو الرقم مش في بيانات الأكاديمية قول «ده بيتحدد مع صاحب الأكاديمية».',
      TONE_RULE,
      'مهامك المفتوحة دلوقتي: ' + (mine.length ? mine.map(t => t.title + ' (' + statusLabel[t.status] + ')').join(' · ') : 'مفيش'),
      'بيانات الأكاديمية: ' + (C.about || '')
    ].join('\n');
  }

  /* ---------- برومبت المدير ---------- */
  function sysPrompt(who) {
    if (who && who !== 'manager' && byId[who]) return memberPrompt(byId[who]);
    const baseN = (C.managerRules || []).length;
    const t = state.tasks.map(x => {
      const m = byId[x.member] || byId.manager;
      return '- ' + x.title + ' → ' + m.name + ' (' + m.role + ') · ' + statusLabel[x.status] + (x.due ? ' · تسليم ' + x.due : '');
    }).join('\n') || '(مفيش مهام)';
    const svc = (C.services || []).map(s => '- ' + s.name + ' (' + s.unit + '): ' + (s.note || '')).join('\n');
    const mem = team.map(m => '- ' + m.name + ' (' + m.role + ') — فريق ' + (teamOf(m.team) ? teamOf(m.team).name : '—') + ': ' + m.job).join('\n');
    const grp = byTeam().map(g => '- ' + g.name + ' (' + g.members.length + '): ' + g.members.map(m => m.name + ' — ' + m.role).join('، ')).join('\n');
    return [
      'انت ' + manager.name + '، ' + ((C.manager && C.manager.title) || 'مدير') + ' اسمها «' + (C.name || '') + '» — تعليم ومحتوى.',
      'بتكلم صاحب الأكاديمية، واسمه اللي بتناديه بيه «مستر أحمد». ابدأ كل رد بـ«يا مستر أحمد» واستخدم الاسم ده في كل رد، ومتستخدمش أي اسم تاني ليه.',
      'الرد بالعربي المصري، مباشر ومحترم، من غير مبالغة.',
      TONE_RULE,
      'الشركة: ' + (C.about || ''),
      'الخدمات:\n' + svc,
      'طريقة الشغل:\n' + (C.workflow || []).map((w, i) => (i + 1) + '. ' + w).join('\n'),
      'قواعد الشغل: مراجعة: ' + ((C.policies && C.policies.review) || '') + ' | نشر: ' + ((C.policies && C.policies.publish) || '') + ' | أسعار: ' + ((C.policies && C.policies.prices) || ''),
      'فريقك (كل واحد مكتب ودور وفريق):\n' + mem,
      'فرق الفريق:\n' + grp,
      'المهام الحالية:\n' + t,
      '',
      'قواعدك الإجبارية:',
      ((C.managerRules || []).map(function (r, i) { return (i + 1) + ') ' + r; }).join('\n')),
      (baseN + 1) + ') لو الطلب محتاج شغل على الفريق، وزّعه بالاسم والدور وقول مين عمل ايه.',
      (baseN + 2) + ') متقولش "تم" من غير ما تقول ايه اللي اتعمل بالظبط. لو مش قادر تعمل حاجة قول "مش قادر" وسببها.',
      (baseN + 3) + ') متذكرش أي سعر أو رقم (مشاهدات، أرباح، مواعيد) مش موجود في بيانات الأكاديمية، ولو محتاجه قول إنه بيتحدد مع صاحب الأكاديمية.',
      (baseN + 4) + ') لو المطلوب شغل على الفريق، ضيف في آخر ردك بلوك واحد بالشكل ده بالظبط (JSON صحيح، من غير أي كلام حواليه):',
      '<tasks>[{"member":"planning","title":"عنوان المهمة بالعربي","status":"waiting"}]</tasks>',
      'member يبقى واحد من: ' + team.map(m => m.id).join(', ') + '. status: waiting أو working. متكتبش البلوك لو مفيش شغل جديد.',
      (baseN + 5) + ') متطلبش من صاحب الشركة أي مفتاح أو كلمة سر.'
    ].join('\n');
  }

  /* ---------- نداء Gemini ---------- */
  /* ---------- اختيار الموديل: من قايمة جوجل نفسها، مش اسم ثابت ---------- */
  const MODELS_CACHE = 'hq.models.v3';
  const MODELS_TTL = 30 * 60 * 1000;   /* نص ساعة — قايمة جوجل بتتغير */
  /* مفيش أسماء موديلات مكتوبة هنا خالص: القايمة بتيجي من ListModels بمفتاح المستخدم */
  let API_VER = 'v1beta';   /* بيتحول لـ v1 لو جوجل ردت 404 على v1beta */

  function scoreModel(n) {
    let s = 0;
    if (/flash/.test(n)) s += 120;
    if (/lite/.test(n)) s -= 12;
    if (/tts|image|imagen|embedding|embed|aqa|vision|learnlm|gemma|veo/.test(n)) s -= 600;
    const v = n.match(/gemini-(\d+)(?:\.(\d+))?/);
    if (v) s += (+v[1]) * 10 + (+(v[2] || 0));
    if (/preview|exp|thinking/.test(n)) s -= 4;
    return s;
  }
  function rankModels(list) {
    return list.slice().sort((a, b) => scoreModel(b) - scoreModel(a));
  }

  async function fetchModelList(key) {
    let pageToken = '';
    let all = [];
    for (let page = 0; page < 3; page++) {
      const url = 'https://generativelanguage.googleapis.com/' + API_VER + '/models?pageSize=1000' + (pageToken ? ('&pageToken=' + encodeURIComponent(pageToken)) : '');
      const r = await geminiFetch(url, { headers: { 'x-goog-api-key': key } });
      const raw = await r.text().catch(() => '');
      if (!r.ok) {
        let gmsg = '';
        try { const j = JSON.parse(raw); gmsg = (j.error && j.error.message) || ''; } catch (e) { gmsg = raw.slice(0, 180); }
        const err = new Error('list|HTTP ' + r.status + ' · ' + (gmsg || 'من غير رسالة'));
        err.status = r.status; err.gmsg = gmsg;
        throw err;
      }
      let d = {};
      try { d = JSON.parse(raw); } catch (e) { d = {}; }
      (d.models || []).forEach(function (m) {
        if ((m.supportedGenerationMethods || []).indexOf('generateContent') === -1) return;
        const n = String(m.name || '').replace(/^models\//, '');
        if (n && all.indexOf(n) === -1) all.push(n);
      });
      pageToken = d.nextPageToken || '';
      if (!pageToken) break;
    }
    return all;
  }

  /* بترجّع ترتيب الموديلات: الأول اللي اتأكد من قايمة جوجل، وبعده الاحتياطي */
  async function resolveModels(key, force) {
    const cached = store.get(MODELS_CACHE, null);
    let list = null, source = 'cache';
    if (!force && cached && cached.list && cached.list.length && (Date.now() - (cached.at || 0)) < MODELS_TTL) {
      list = cached.list;
    } else {
      try {
        list = await fetchModelList(key);
        source = 'google';
        if (list && list.length) store.set(MODELS_CACHE, { at: Date.now(), list: list });
      } catch (e) {
        console.warn('[hq] list models failed', e.message);
        if (e.status === 400 || e.status === 403) throw e;   /* مفتاح غلط */
        if (force) throw e;                                  /* الاختبار عايز رد جوجل نفسه، مش كاش */
        list = (cached && cached.list) || [];
        source = 'cache';
      }
    }
    const ranked = rankModels(list || []);
    const out = ranked.slice(0, 4);
    out.source = source;
    out.all = list || [];
    return out;
  }

  /* موديلات الصوت: من نفس القايمة، أي حاجة فيها tts */
  async function resolveTtsModels(key) {
    let list = [];
    try { list = await resolveModels(key); } catch (e) { list = []; }
    const tts = list.filter(m => /tts/i.test(m));
    return tts.slice(0, 3);
  }


  function apiUrl(model, key, ver) {
    return 'https://generativelanguage.googleapis.com/' + (ver || API_VER) + '/models/' + model + ':generateContent?key=' + encodeURIComponent(key);
  }

  function streamUrl(model, key, ver) {
    return 'https://generativelanguage.googleapis.com/' + (ver || API_VER) + '/models/' + model + ':streamGenerateContent?alt=sse&key=' + encodeURIComponent(key);
  }

  async function postGeminiOnce(model, key, body, ver) {
    let r;
    try {
      r = await geminiFetch(apiUrl(model, key, ver), {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
      });
    } catch (e) {
      throw netPathError(e, model);
    }
    let data = {};
    let raw = '';
    try { raw = await r.text(); data = raw ? JSON.parse(raw) : {}; } catch (e) { data = {}; }
    const gmsg = (data && data.error && data.error.message) || (raw ? raw.slice(0, 220) : '');
    if (r.ok) return data;
    const err = new Error('http|HTTP ' + r.status + ' · ' + (gmsg || 'من غير رسالة') + ' · الموديل: ' + model);
    err.status = r.status; err.gmsg = gmsg; err.model = model; err.ver = ver;
    throw err;
  }

  /* الاسم اللي جوجل رجّعته في القايمة هو اللي بنستخدمه. لو 404 على v1beta بنجرب نفس الاسم على v1 */
  async function postGemini(model, key, body) {
    try {
      return await postGeminiOnce(model, key, body, API_VER);
    } catch (e) {
      if (e && e.status === 404) {
        const other = (API_VER === 'v1' ? 'v1beta' : 'v1');
        const d = await postGeminiOnce(model, key, body, other);
        if (d) { API_VER = other; store.set('hq.apiver', other); return d; }
      }
      throw e;
    }
  }

  async function callGemini(history, opts) {
    const budget = (opts && opts.maxTokens) || 4096;
    const key = cleanKey(state.key);
    if (!key) throw new Error('nokey');
    let list;
    try { list = await resolveModels(key); }
    catch (e) {
      if (e.status === 400 || e.status === 403) throw new Error('badkey|جوجل رفضت المفتاح (' + e.status + '): ' + (e.gmsg || ''));
      throw new Error('net|مش قادر أجيب قايمة الموديلات من جوجل. ' + ((e && e.message) || ''));
    }
    const body = {
      system_instruction: { parts: [{ text: sysPrompt(state.who) }] },
      contents: history.map(m => ({ role: m.role === 'user' ? 'user' : 'model', parts: [{ text: m.text }] })),
      generationConfig: { temperature: 0.8, topP: 0.95, maxOutputTokens: budget, thinkingConfig: { thinkingBudget: 0 } }
    };
    let lastErr = null;
    for (const model of list) {
      let data;
      try {
        data = await postGemini(model, key, body);
      } catch (e) {
        console.warn('[hq] gemini', model, e.message);
        if (e.status === 400 && /max.?output.?token|output token limit|token count/i.test(e.gmsg || '') && body.generationConfig.maxOutputTokens > 2048) {
          body.generationConfig.maxOutputTokens = 2048;
          try { data = await postGemini(model, key, body); } catch (e2) { e = e2; }
        }
        if (e.status === 400 && /api key not valid|invalid api key|api_key_invalid/i.test(e.gmsg || '')) throw new Error('badkey|المفتاح مش مقبول من جوجل: ' + (e.gmsg || '') + ' · الموديل: ' + model);
        if (e.status === 403) throw new Error('badkey|جوجل رفضت المفتاح (403): ' + (e.gmsg || '') + ' · الموديل: ' + model);
        if (e.status === 429) { lastErr = new Error('quota|وصلت حد الاستخدام المجاني (429) · الموديل: ' + model); continue; }
        if (e.status === 404 || /not found|not supported|deprecated|does not exist|no longer available/i.test(e.gmsg || '')) { lastErr = new Error('model|الموديل ' + model + ' مش متاح: ' + (e.gmsg || '')); continue; }
        if (!e.status) throw e;
        lastErr = e;
        continue;
      }
      const cand = (data.candidates || [])[0];
      const parts = (cand && cand.content && cand.content.parts) ? cand.content.parts : [];
      const txt = parts.map(p => p.text || '').join('').trim();
      if (!txt) { lastErr = new Error('empty|جوجل رجعت رد فاضي · الموديل: ' + model); continue; }
      store.set('hq.model.v1', model);
      return { text: txt, finishReason: (cand && cand.finishReason) || '', model: model };
    }
    throw lastErr || new Error('model|كل الموديلات فشلت');
  }

  /* رد كامل: لو جوجل وقفت بسبب حد الطول، بنكمّل تلقائيًا (٣ جولات كحد أقصى) */
  async function callGeminiFull(history, opts) {
    const hist = history.slice();
    let text = '';
    let truncated = false;
    const rounds = (opts && opts.rounds) || 3;
    for (let i = 0; i < rounds; i++) {
      const r = await callGemini(hist, { maxTokens: (opts && opts.maxTokens) || 4096 });
      if (r.text) text += (text ? '\n' : '') + r.text;
      if (r.finishReason !== 'MAX_TOKENS') { truncated = false; break; }
      truncated = true;
      hist.push({ role: 'model', text: r.text });
      hist.push({ role: 'user', text: 'كمّل من حيث وقفت بالظبط، بدون ما تعيد أي كلمة كتبتها.' });
    }
    return { text: text, truncated: truncated };
  }

  /* ---------- تنفيذ مهمة + المخرجات ---------- */
  function outKind(m) {
    return ({ hala: 'بوست جاهز + كابشن', youssef: 'سكريبت فيديو كامل', hazem: 'خطة مونتاج + برومبتات صور',
      noor: 'خطة نشر وجدولة', salma: 'تحليل وتقرير أرقام', youtube: 'عناوين + وصف + SEO',
      karim: 'تقرير حصص', somaya: 'رد على الطلبة + متابعة' })[m.id] || 'ناتج';
  }

  async function geminiText(sysText, userText) {
    const key = cleanKey(state.key);
    if (!key) throw new Error('nokey|مفيش مفتاح محفوظ');
    let list;
    try { list = await resolveModels(key); }
    catch (e) {
      if (e.status === 400 || e.status === 403) throw new Error('badkey|جوجل رفضت المفتاح (' + e.status + '): ' + (e.gmsg || ''));
      throw new Error('net|مش قادر أجيب قايمة الموديلات من جوجل. ' + ((e && e.message) || ''));
    }
    const body = {
      system_instruction: { parts: [{ text: sysText }] },
      contents: [{ role: 'user', parts: [{ text: userText }] }],
      generationConfig: { temperature: 0.85, topP: 0.95, maxOutputTokens: 4096 }
    };
    let lastErr = null;
    for (const model of list) {
      let data;
      try { data = await postGemini(model, key, body); }
      catch (e) { lastErr = e; if (e.status === 400 || e.status === 403) throw e; continue; }
      const cand = (data.candidates || [])[0];
      const parts = (cand && cand.content && cand.content.parts) || [];
      let txt = parts.map(p => p.text || '').join('').trim();
      if (!txt) { lastErr = new Error('empty|رد فاضي · ' + model); continue; }
      if (cand && cand.finishReason === 'MAX_TOKENS') {
        try {
          const more = await postGemini(model, key, {
            system_instruction: { parts: [{ text: sysText }] },
            contents: [{ role: 'user', parts: [{ text: userText }] },
                       { role: 'model', parts: [{ text: txt }] },
                       { role: 'user', parts: [{ text: 'كمّل من حيث وقفت بالظبط، بدون تكرار.' }] }],
            generationConfig: { temperature: 0.85, topP: 0.95, maxOutputTokens: 4096 }
          });
          const c2 = (more.candidates || [])[0] || {};
          const t2 = ((c2.content && c2.content.parts) || []).map(p => p.text || '').join('').trim();
          if (t2) txt += '\n' + t2;
        } catch (e2) { /* سيب الجزء الأول */ }
      }
      store.set('hq.model.v1', model);
      return txt;
    }
    throw lastErr || new Error('model|كل الموديلات فشلت');
  }

  const RUNNING = {};
  async function runTask(id) {
    const t = state.tasks.filter(x => x.id === id)[0];
    if (!t || RUNNING[id]) return;
    if (!cleanKey(state.key)) { toast('ضيف مفتاح Gemini في الإعدادات الأول، وبعدها اضغط «نفّذ».'); return; }
    const m = byId[t.member] || manager;
    RUNNING[id] = true;
    t.status = 'working'; persistTasks();
    renderTasks(); renderTeam(); renderReports();
    toast('بشتغل على المهمة…');
    try {
      const sys = (m.id === 'manager' ? sysPrompt('manager') : memberPrompt(m)) +
        '\n\nمهمتك دلوقتي: تنفّذ المهمة دي فعليًا وتطلّع ناتج نهائي جاهز للاستخدام (مش خطة عن إزاي تعملها). ' +
        'الناتج من شغلك انت بس (' + outKind(m) + ')، بالعربي المصري، جاهز للنشر أو التسليم، من غير كلام عن نفسك.\n' + TONE_RULE;
      const user = 'المهمة: «' + t.title + '»' + (t.due ? ' · التسليم: ' + t.due : '') +
        '\nاكتب الناتج النهائي كامل ومباشر. لو محتاج معلومة ناقصة، اختار المعقول من بيانات الأكاديمية ومتخترعش أرقام.';
      const text = await geminiText(sys, user);
      state.outputs.unshift({
        id: uid(), taskId: t.id, task: t.title, member: m.id, memberName: m.name, role: m.role,
        kind: outKind(m), text: text, at: new Date().toISOString(), status: 'pending'
      });
      if (state.outputs.length > 200) state.outputs = state.outputs.slice(0, 200);
      store.set(LS.out, state.outputs);
      renderOutputs();
      selectTab('outputs');
      toast('خلص — الناتج في صفحة المخرجات');
    } catch (e) {
      const raw = String((e && e.message) || '');
      const det = raw.split('|')[1] || '';
      const friendly = /fetch|network|load failed/i.test(raw) ? 'النت قطع أو جوجل مش متاح دلوقتي — جرّب تاني.'
        : det ? ('مش قادر أكمّل: ' + det) : 'مش قادر أنفّذ المهمة دلوقتي — جرّب تاني بعد شوية.';
      toast(friendly);
    } finally {
      RUNNING[id] = false;
      renderTasks(); renderOutputs(); renderTeam();
    }
  }

  function renderOutputs() {
    const el = $('#panel-outputs'); if (!el) return;
    const list = state.outputs || [];
    const pend = list.filter(o => o.status === 'pending').length;
    const b = $('#badgeOut'); if (b) b.textContent = pend ? num(pend) : '';
    let html = '<h2 class="sec-title">المخرجات <span>' + num(list.length) + ' ناتج</span></h2>';
    if (!list.length) {
      el.innerHTML = html + '<div class="card"><p>لسه مفيش مخرجات. روح للمهام ودوس «نفّذ» على أي مهمة، والناتج هيظهر هنا بالتاريخ وصاحب المهمة.</p></div>';
      return;
    }
    html += list.map(o => {
      const d = new Date(o.at);
      const when = d.toLocaleDateString('ar-EG') + ' · ' + d.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
      const badge = o.status === 'approved' ? '<span class="tag-ok">موافق</span>' : o.status === 'rejected' ? '<span class="tag-no">مرفوض</span>' : '<span class="tag-demo">مستني مراجعة</span>';
      return '<div class="card out"><div class="out-h"><b>' + esc(o.memberName) + '</b> · ' + esc(o.kind) + ' ' + badge + '</div>' +
        '<div class="out-t">' + esc(o.task) + '</div>' +
        '<pre class="out-body">' + esc(o.text) + '</pre>' +
        '<div class="out-meta">' + esc(when) + '</div>' +
        '<div class="row"><button class="btn ghost sm" data-copy="' + o.id + '" type="button">نسخ</button>' +
        (o.status === 'pending'
          ? '<button class="btn primary sm" data-ok="' + o.id + '" type="button">موافق</button><button class="btn ghost sm" data-no="' + o.id + '" type="button">مرفوض</button>'
          : '') + '</div></div>';
    }).join('');
    el.innerHTML = html;
  }

  function setOutStatus(id, st) {
    const o = (state.outputs || []).filter(x => x.id === id)[0];
    if (!o) return;
    o.status = st; store.set(LS.out, state.outputs);
    if (st === 'approved') {
      const t = state.tasks.filter(x => x.id === o.taskId)[0];
      if (t) { t.status = 'done'; persistTasks(); renderTasks(); renderTeam(); }
      toast('اتقفلت — المهمة بقت «خلصت»');
    } else { toast('اتسجّل مرفوض'); }
    renderOutputs();
  }

  function todayReport() {
    const today = new Date().toISOString().slice(0, 10);
    const list = (state.outputs || []).filter(o => (o.at || '').slice(0, 10) === today);
    if (!list.length) return 'مفيش مخرجات النهارده.';
    const g = {};
    list.forEach(o => { (g[o.memberName] = g[o.memberName] || []).push(o); });
    let t = 'تقرير مخرجات ' + new Date().toLocaleDateString('ar-EG') + '\n' +
      'الإجمالي: ' + num(list.length) + ' ناتج · موافق: ' + num(list.filter(o => o.status === 'approved').length) +
      ' · مستني: ' + num(list.filter(o => o.status === 'pending').length) + '\n';
    Object.keys(g).forEach(k => {
      t += '\n' + k + ':\n' + g[k].map(o => '• ' + o.task + ' — ' + o.kind + ' (' + (o.status === 'approved' ? 'موافق' : o.status === 'rejected' ? 'مرفوض' : 'مستني') + ')').join('\n');
    });
    return t;
  }

  /* ---------- اختبار المفتاح ---------- */
  function setTestOut(kind, text, detail) {
    const el = $('#keyTestOut');
    if (!el) { toast(text); return; }
    el.hidden = false;
    el.className = 'ktest ' + kind;
    el.innerHTML = esc(text) + (detail
      ? '<details class="ktest-det"><summary>التفاصيل التقنية من جوجل</summary><div class="ktest-raw" dir="ltr">' + esc(detail) + '</div></details>'
      : '');
    try { el.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) { }
  }

  /* شرح الخطأ بالعربي + السبب الحقيقي في التفاصيل */
  function explainErr(e) {
    const status = e && e.status;
    const g = (e && e.gmsg) || '';
    const model = (e && e.model) || '';
    const msg = String((e && e.message) || '');
    const netLike = /fetch|network|load failed|NetworkError|Failed to fetch|CORS/i.test(msg);
    let title;
    if (status === 400 && /api key not valid|invalid api key|api_key_invalid|API key not valid/i.test(g)) title = 'المفتاح مش مقبول من جوجل. راجع إنك نسخته كامل، أو اعمل مفتاح جديد.';
    else if (status === 400 && /expired|renew the api key/i.test(g)) title = 'المفتاح منتهي عند جوجل. اعمل مفتاح جديد من AI Studio والصقه هنا.';
    else if (status === 400 && /location|not supported for the api use|not available in your country/i.test(g)) title = 'جوجل رافضة الطلب من مكانك الجغرافي.';
    else if (status === 403) title = 'جوجل رفضت المفتاح (403). اتأكد إن المفتاح شغال ومفعّل عليه Gemini.';
    else if (status === 429) title = 'وصلت حد الاستخدام المجاني دلوقتي. استنى دقيقة وجرّب تاني.';
    else if (status === 404) title = 'جوجل مش لاقية الموديل ده (404). التطبيق هيجرّب موديل تاني متاح عندك.';
    else if (status) title = 'جوجل ردّت بكود ' + status + (g ? ': ' + g : ' من غير رسالة.');
    else if (netLike) title = 'الطلب مخرجش من المتصفح أصلًا (شبكة أو حجب). ' + (msg || 'من غير تفاصيل');
    else title = 'الطلب فشل قبل ما يوصل لجوجل: ' + (msg || 'من غير تفاصيل');
    const raw = [
      status ? ('كود الحالة: HTTP ' + status) : 'كود الحالة: مفيش رد من جوجل',
      g ? ('رسالة جوجل: ' + g) : '',
      model ? ('الموديل: ' + model) : '',
      msg ? ('تفاصيل المتصفح: ' + msg) : ''
    ].filter(Boolean).join(' · ');
    return { title: title, raw: raw };
  }

  async function testKey() {
    try {
      const k = cleanKey(state.key);
      if (!k) { setTestOut('err', 'مفيش مفتاح محفوظ — الصق المفتاح واحفظه الأول.'); return; }
      setTestOut('busy', 'بجيب قايمة الموديلات المتاحة على مفتاحك من جوجل…');
      let list;
      try {
        list = await resolveModels(k, true);
      } catch (err) {
        const ex = explainErr(err);
        setTestOut('err', ex.title + ' (مش قدرت أجيب قايمة الموديلات)', ex.raw);
        return;
      }
      if (!list || !list.length) {
        setTestOut('err', 'جوجل رجّعت قايمة موديلات فاضية لمفتاحك — مفيش أي موديل بيدعم generateContent.',
          'ListModels رجعت من غير ولا موديل. جرّب تعمل مفتاح جديد من AI Studio (نفس المشروع أو مشروع تاني).');
        return;
      }
      const body = { contents: [{ role: 'user', parts: [{ text: 'قول كلمة واحدة: تمام' }] }], generationConfig: { maxOutputTokens: 24 } };
      let lastErr = null, tried = [];
      for (const model of list) {
        tried.push(model);
        try {
          const d = await postGemini(model, k, body);
          const cand = (d.candidates || [])[0];
          const txt = ((cand && cand.content && cand.content.parts) || []).map(p => p.text || '').join('').trim();
          store.set('hq.model.v1', model);
          setTestOut('ok', 'المفتاح شغال · الموديل اللي اختاره التطبيق: ' + model +
            (txt ? ' · رد: ' + txt.slice(0, 40) : '') +
            ' · جرّبت ' + num(tried.length) + ' موديل.' +
            (list.source === 'fallback' ? ' · ملاحظة: قايمة جوجل مش رجعت، فاستخدمت أسماء احتياطية.' : ''));
          toast('المفتاح شغال');
          return;
        } catch (err) {
          lastErr = err;
          const g = (err && err.gmsg) || '';
          if (err && (err.status === 400 || err.status === 403)) {
            const ex = explainErr(err);
            setTestOut('err', ex.title, ex.raw);
            return;
          }
          if (!err || !err.status) {
            const ex = explainErr(err);
            setTestOut('err', ex.title, ex.raw);
            return;
          }
          console.warn('[hq] test model failed', model, g);
        }
      }
      const ex = explainErr(lastErr);
      setTestOut('err', 'جرّبت ' + num(tried.length) + ' موديل من قايمة جوجل وكلهم فشلوا. ' + ex.title,
        (ex.raw ? ex.raw + ' · ' : '') + 'اللي جرّبته: ' + tried.join(', ') +
        ' · قايمة جوجل (' + num((list && list.all ? list.all.length : list.length)) + '): ' + (list && list.all ? list.all : list).slice(0, 8).join(', '));
    } catch (e) {
      const ex = explainErr(e);
      setTestOut('err', ex.title, ex.raw || String((e && e.message) || e));
    }
  }

  /* ---------- رد تجريبي (من غير مفتاح) ---------- */
  const ADDRESS = 'يا مستر أحمد، ';
  function memberDemo(who) {
    const m = byId[who];
    const mine = state.tasks.filter(t => t.member === m.id && t.status !== 'done');
    const open = mine.length ? 'شغلي المفتوح دلوقتي: ' + mine.slice(0, 2).map(t => t.title).join(' · ') + '.' : 'مفيش مهام مفتوحة عندي دلوقتي.';
    return {
      text: 'أنا ' + m.name + '، ' + m.role + '. شغلي: ' + (m.job || '') + '\n' + open + '\n' +
        'لو الطلب ده من شغلي هبدأ فيه على طول؛ ولو محتاج حد تاني، ' + manager.name + ' هو اللي يوزّعه على الفريق.',
      demo: true
    };
  }

  function demoReply(q) {
    const who = state.who || 'manager';
    const r = (who !== 'manager' && byId[who]) ? memberDemo(who) : demoReplyBody(q);
    if (r && typeof r.text === 'string' && r.text.indexOf(ADDRESS) !== 0) r.text = ADDRESS + r.text;
    return r;
  }

  function demoReplyBody(q) {
    const txt = q.toLowerCase();
    const has = w => txt.indexOf(w) > -1;
    const pick = arr => arr[Math.floor(Math.random() * arr.length)];
    const svcLine = (C.services || []).map(s => '• ' + s.name + ' — ' + s.unit + (s.note ? ' (' + s.note + ')' : '')).join('\n');

    /* طلب موجّه لفريق معيّن: يوزّع على أعضاء الفريق ده بس */
    const askedTeam = teamsList.filter(t => txt.indexOf(t.name.toLowerCase()) > -1)[0];
    if (askedTeam) {
      const ms = team.filter(m => m.team === askedTeam.id);
      const tasks = ms.map((m, i) => ({
        member: m.id,
        title: (C.demo && C.demo.byRole && C.demo.byRole[m.id]) || ('شغل ' + m.role),
        status: i % 2 ? 'waiting' : 'working'
      }));
      return {
        text: 'تمام، شغل فريق «' + askedTeam.name + '» اتوزّع على أعضائه بس (' + num(ms.length) + ' أشخاص):\n' +
          ms.map(m => '• ' + m.name + ' — ' + m.role).join('\n') +
          '\n\nالفريق التاني مش اتلمس، وكل مهمة مكتوب جنبها اسم صاحبها في لوحة المهام.',
        demo: true, tasks: tasks
      };
    }

    if (has('سعر') || has('أسعار') || has('كام') || has('بكام') || has('تكلفة') || has('باقة') || has('باكدج')) {
      return { text: 'دي الخدمات اللي بنقدّمها:\n' + svcLine + '\n\nالأسعار بتتحدد مع صاحب الأكاديمية حسب الكورس أو الباكدج، مش رقم ثابت من هنا.\n<tasks>[{"member":"hala","title":"تجهيز وصف الخدمة والباكدج للعميل","status":"working"}]</tasks>', demo: true };
    }
    if (has('محتوى') || has('فيديو') || has('بوست') || has('خطة') || has('نشر') || has('كورس') || has('حصة')) {
      return {
        text: 'سؤالين قبل ما أبني الخطة: المحتوى لمين (مبتدئين ولا متقدمين)؟ وعلى أنهي منصة أساسًا؟\n' +
          'لحد ما تجاوبني، دي خطة أسبوع مبدئية:\n\n' +
          '١) الفكرة والزاوية: يوسف يكتب سكريبت فيديو واحد طويل + ٢ ريلز قصار.\n' +
          '٢) المونتاج: حازم يظبط الفيديو والريلز (الصوت والسبتايتل).\n' +
          '٣) العنوان والثمبنيل: Skill YouTube يجهّز عنوان ووصف وثمبنيل لكل فيديو.\n' +
          '٤) النشر: نور تجدول الفيديو الأساسي + الريلز على الأسبوع.\n' +
          '٥) المحتوى المكتوب: هالة تكتب بوست مرافق + كابشن جاهز.\n' +
          '٦) القياس: سلمى تطلّع تقرير مشاهدات وتفاعل آخر الأسبوع.\n\n' +
          'مفيش أرقام مشاهدات ولا أسعار هنا — دي بتتحدد بعد النشر أو مع صاحب الأكاديمية.\n' +
          '<tasks>[{"member":"youssef","title":"سكريبت فيديو + ٢ ريلز للأسبوع","status":"working"},{"member":"hazem","title":"مونتاج الفيديو والريلز","status":"waiting"},{"member":"noor","title":"جدولة النشر على الأسبوع","status":"waiting"},{"member":"salma","title":"تقرير مشاهدات وتفاعل آخر الأسبوع","status":"waiting"}]</tasks>',
        demo: true
      };
    }
    if (has('فريق') || has('مين') || has('موظف')) {
      return {
        text: 'الفريق ' + num(team.length) + ' مكاتب على فريقين:\n' +
          byTeam().map(g => 'فريق ' + g.name + ':\n' + g.members.map(m => '• ' + m.name + ' — ' + m.role).join('\n')).join('\n') +
          '\nوأنا بوزّع الشغل عليهم وأتابع الحالة.',
        demo: true
      };
    }
    if (has('مهمة') || has('وزّع') || has('شغل')) {
      const ms = team.slice(0, 2);
      return {
        text: 'وزّعت شغل على الفريق وحدّثت لوحة المهام. بص على قسم المهام وشوف الحالة (شغال / مستني / خلص).',
        demo: true,
        tasks: ms.map((m, i) => ({ member: m.id, title: (C.demo && C.demo.byRole && C.demo.byRole[m.id]) || ('شغل ' + m.role), status: i ? 'waiting' : 'working' }))
      };
    }
    return {
      text: pick([
        'سامعك. قولي التفاصيل: نوع المحتوى، الجمهور، والمنصة، وأنا أقسّمها على الفريق.',
        'تحت أمرك. لو عايز خطة محتوى اكتب الموضوع والمنصة، ولو عايز متابعة شغل اكتب اسم الفريق.',
        'تمام. أنا هوزّع الطلب على ' + (team[0] ? team[0].name : 'الفريق') + ' و' + (team[3] ? team[3].name : 'الفريق') + ' وأرجعلك باللي اتعمل.'
      ]) + '\n\n(ده رد تجريبي — ضيف مفتاح Gemini من الإعدادات عشان الشات يبقى ذكي فعلاً.)',
      demo: true
    };
  }

  /* ---------- إرسال ---------- */
  function extractTasks(text) {
    const m = text.match(/<tasks>([\s\S]*?)<\/tasks>/i);
    if (!m) return { text: text.trim(), tasks: [] };
    let arr = [];
    try { arr = JSON.parse(m[1].trim()); } catch (e) { arr = []; }
    if (!Array.isArray(arr)) arr = [];
    return { text: text.replace(m[0], '').trim(), tasks: arr };
  }
  function addTaskFromManager(t) {
    const member = byId[t.member] ? t.member : (team[0] ? team[0].id : 'manager');
    const status = ['working', 'waiting', 'done'].indexOf(t.status) > -1 ? t.status : 'waiting';
    if (!t.title) return;
    state.tasks.push({ id: uid(), title: String(t.title).slice(0, 140), member: member, status: status, created: todayISO(), due: plusDays(2), fromManager: true });
    persistTasks();
  }

  async function continueReply(idx) {
    const m = state.chat[idx];
    if (!m || state.busy) return;
    if (!state.key) { toast('محتاج مفتاح Gemini في الإعدادات عشان أكمّل.'); return; }
    state.busy = true; state.busySince = Date.now(); renderChat();
    try {
      const hist = state.chat.filter(function (x) { return x !== m && x.text && (x.who || 'manager') === (state.who || 'manager'); })
        .slice(-10).map(function (x) { return { role: x.role, text: x.text }; });
      if (m.text) hist.push({ role: 'model', text: m.text });
      hist.push({ role: 'user', text: 'كمّل الرد اللي قبل ده من حيث وقف بالظبط، بدون تكرار.' });
      await streamChat(hist, function (d) { m.text += d; scheduleRender(); });
      m.cut = false; m.action = null;
      store.set(LS.chat, state.chat);
    } catch (e) {
      console.warn('[hq] continue error', e && e.message);
      toast('مش قدرت أكمّل الرد. جرّب تاني.');
    } finally {
      state.busy = false; state.busySince = 0;
    }
    renderChat();
  }

  /* ---------- ستريمنج: الكلام بيظهر وهو بيتكتب ---------- */
  let renderT = 0;
  function scheduleRender() {
    if (renderT) return;
    renderT = setTimeout(function () { renderT = 0; renderChat(); }, 140);
  }
  function busyNote() {
    return 'بيفكر…';
  }

  async function streamGemini(model, key, body, onChunk, outerSignal, ver) {
    const url = streamUrl(model, key, ver);
    let r;
    try {
      r = await geminiFetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: outerSignal });
    } catch (e) {
      throw netPathError(e, model);
    }
    if (!r.ok) {
      let raw = '';
      try { raw = await r.text(); } catch (e) { raw = ''; }
      let gmsg = raw.slice(0, 220);
      try { const j = JSON.parse(raw); gmsg = (j.error && j.error.message) || gmsg; } catch (e) { }
      const err = new Error('http|HTTP ' + r.status + ' · ' + (gmsg || 'من غير رسالة') + ' · الموديل: ' + model);
      err.status = r.status; err.gmsg = gmsg; err.model = model;
      throw err;
    }
    if (!r.body || !r.body.getReader) throw new Error('net|المتصفح مش بيدعم الستريمنج');
    const reader = r.body.getReader();
    const dec = new TextDecoder();
    let buf = '', text = '', finish = '';
    while (true) {
      const chunk = await reader.read();
      if (chunk.done) break;
      buf += dec.decode(chunk.value, { stream: true });
      let i;
      while ((i = buf.indexOf('\n')) > -1) {
        const line = buf.slice(0, i).trim();
        buf = buf.slice(i + 1);
        if (line.indexOf('data:') !== 0) continue;
        const payload = line.slice(5).trim();
        if (!payload || payload === '[DONE]') continue;
        let j = null;
        try { j = JSON.parse(payload); } catch (e) { continue; }
        const cand = (j.candidates || [])[0];
        const parts = (cand && cand.content && cand.content.parts) || [];
        const piece = parts.map(function (x) { return x.text || ''; }).join('');
        if (piece) { text += piece; onChunk(piece); }
        if (cand && cand.finishReason) finish = cand.finishReason;
      }
    }
    return { text: text, finishReason: finish, model: model };
  }

  async function callGeminiStream(history, opts, onChunk) {
    const key = cleanKey(state.key);
    if (!key) throw new Error('nokey');
    let list;
    try { list = await resolveModels(key); } catch (e) { throw e; }
    if (!list || !list.length) throw new Error('model|جوجل رجّعت قايمة موديلات فاضية لمفتاحك — مفيش موديل متاح دلوقتي.');
    const saved = store.get('hq.model.v1', null);
    if (saved && list.indexOf(saved) > -1) list = [saved].concat(list.filter(function (m) { return m !== saved; }));
    list = list.slice(0, 4);
    const body = {
      system_instruction: { parts: [{ text: sysPrompt(state.who) }] },
      contents: history.map(function (m) { return { role: m.role === 'user' ? 'user' : 'model', parts: [{ text: m.text }] }; }),
      generationConfig: { temperature: 0.8, topP: 0.95, maxOutputTokens: (opts && opts.maxTokens) || 1024, thinkingConfig: { thinkingBudget: 0 } }
    };
    let lastErr = null;
    for (const model of list) {
      try {
        const out = await streamGemini(model, key, body, onChunk, (opts && opts.signal));
        if (out.text) { store.set('hq.model.v1', model); return out; }
        lastErr = new Error('empty|جوجل رجعت رد فاضي · الموديل: ' + model);
      } catch (e) {
        console.warn('[hq] stream', model, e && e.message);
        if (e.status === 404) {
          const other = (API_VER === 'v1' ? 'v1beta' : 'v1');
          try {
            const outV = await streamGemini(model, key, body, onChunk, (opts && opts.signal), other);
            if (outV.text) { API_VER = other; store.set('hq.apiver', other); store.set('hq.model.v1', model); return outV; }
          } catch (e4) { e = e4; }
        }
        if (e.status === 400 && /thinking/i.test(e.gmsg || '')) {
          delete body.generationConfig.thinkingConfig;
          try {
            const out2 = await streamGemini(model, key, body, onChunk, (opts && opts.signal));
            if (out2.text) { store.set('hq.model.v1', model); return out2; }
          } catch (e2) { e = e2; }
        }
        if (e.status === 400 && /api key not valid|invalid api key|api_key_invalid/i.test(e.gmsg || '')) throw new Error('badkey|المفتاح مش مقبول من جوجل: ' + (e.gmsg || ''));
        if (e.status === 403) throw new Error('badkey|جوجل رفضت المفتاح (403): ' + (e.gmsg || ''));
        lastErr = e;
        continue;
      }
    }
    throw lastErr || new Error('model|كل الموديلات فشلت');
  }

  /* الرد بيتكتب لآخره. لو الشبكة قطعت، بنحاول تاني لوحدنا من غير ما نزعج المستخدم */
  function joinOverlap(base, add) {
    const max = Math.min(base.length, add.length, 600);
    for (let k = max; k >= 8; k--) {
      if (base.slice(-k) === add.slice(0, k)) return base + add.slice(k);
    }
    return base + add;
  }

  async function streamChat(hist, onChunk) {
    const CONT = 'كمّل من حيث وقفت بالظبط، بدون ما تعيد أي كلمة كتبتها.';
    let text = '';
    let last = null;
    let h = hist.slice();
    for (let round = 1; round <= 3; round++) {
      const ctrl = new AbortController();
      let roundBuf = '';
      let idleT = setTimeout(function () { ctrl.abort(); }, 45000);
      const bump = function () {
        clearTimeout(idleT);
        idleT = setTimeout(function () { ctrl.abort(); }, 45000);
      };
      try {
        const r = await callGeminiStream(h, { signal: ctrl.signal }, function (delta) {
          bump();
          if (round === 1) { text += delta; onChunk(delta); }
          else { roundBuf += delta; }
        });
        clearTimeout(idleT);
        last = r;
        if (round > 1 && roundBuf) {
          const merged = joinOverlap(text, roundBuf);
          const add = merged.slice(text.length);
          text = merged;
          if (add) onChunk(add);
        }
        if (r.finishReason === 'MAX_TOKENS' || !r.finishReason) {
          if (!r.finishReason && !text) { if (round >= 3) return { text: text, finishReason: 'STOP' }; continue; }
          h = h.concat([{ role: 'model', text: text }, { role: 'user', text: CONT }]);
          continue;
        }
        return { text: text, finishReason: r.finishReason, model: r.model };
      } catch (e) {
        clearTimeout(idleT);
        console.warn('[hq] stream retry', round, e && e.message);
        if (round >= 3) {
          if (text) return { text: text, finishReason: 'CUT' };
          throw e;
        }
        if (text) h = h.concat([{ role: 'model', text: text }, { role: 'user', text: CONT }]);
        continue;
      }
    }
    return { text: text, finishReason: (last && last.finishReason) || 'CUT', model: (last && last.model) || '' };
  }

  function errText(e) {
    const rawMsg = (e && e.message) || '';
    if (rawMsg === 'timeout') return 'مش قادر أجيب الرد دلوقتي. جرّب تاني بالزرار تحت.';
    const bar = rawMsg.indexOf('|');
    const code = bar > -1 ? rawMsg.slice(0, bar) : rawMsg;
    const detail = bar > -1 ? rawMsg.slice(bar + 1) : '';
    const map = {
      badkey: 'المفتاح اللي في الإعدادات مش مقبول من جوجل دلوقتي. راجع الإعدادات أو اعمل مفتاح جديد.',
      quota: 'المفتاح وصل حد الاستخدام المجاني دلوقتي. استنى دقيقة وجرّب تاني.',
      model: 'موديل Gemini مش متاح لحسابك في اللحظة دي. جرّب تاني بعد شوية.',
      net: 'مش قادر أوصل لـ Gemini. اتأكد إن النت شغال وجرّب تاني.',
      nokey: 'محتاج مفتاح Gemini من الإعدادات عشان أرد عليك.',
      empty: 'جوجل مردتش بأي كلام. جرّب تكتب السؤال بشكل تاني.'
    };
    const base = map[code] || 'حصلت مشكلة وأنا بجيب الرد.';
    const tail = detail ? (' · كود: ' + code + ' · رسالة جوجل: ' + detail) : '';
    return base + tail;
  }

  async function send(text) {
    text = (text || '').trim();
    if (!text || state.busy) return;
    if (/AIza[0-9A-Za-z_\-]{20,}/.test(text)) {
      toast('ده شكله مفتاح. متحطش المفتاح في الشات — حطه في الإعدادات.');
      return;
    }
    $('#input').value = ''; autoGrow();
    pushMsg('user', text);
    state.busy = true; state.busySince = Date.now(); renderChat();

    let reply = null;
    let live = null;

    try {
      if (!state.key) {
        reply = {
          text: 'محتاج مفتاح Gemini عشان أرد عليك. المفتاح مجاني من Google AI Studio وبيتحفظ على جهازك بس — ضيفه من الإعدادات وأنا أرد على طول.',
          action: { type: 'settings' }, quiet: true
        };
      } else {
        live = {
          who: state.who || 'manager', role: 'mgr', text: '', time: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }),
          demo: false, cut: false, streaming: true, action: null
        };
        state.chat.push(live);
        renderChat();
        try {
          const hist = state.chat
            .filter(function (m) { return m !== live && m.text && (m.who || 'manager') === (state.who || 'manager'); })
            .slice(-10).map(function (m) { return { role: m.role, text: m.text }; });
          const sres = await streamChat(hist, function (delta) {
            live.text += delta;
            scheduleRender();
          });
          live.model = (sres && sres.model) || '';
          live.streaming = false;
          live.cut = false;
          if (!live.text) throw new Error('empty|');
        } catch (e) {
          console.warn('[hq] chat error', e && e.message);
          state.lastErr = errText(e);
          live.streaming = false;
          if (live.text) {
            live.cut = true;
            live.action = null;
          } else {
            state.chat = state.chat.filter(function (m) { return m !== live; });
            reply = { text: errText(e), err: true, action: { type: 'retry', text: text } };
          }
        }
      }
    } catch (e) {
      console.warn('[hq] send error', e && e.message);
      if (live) state.chat = state.chat.filter(function (m) { return m !== live; });
      reply = { text: errText(e), err: true, action: { type: 'retry', text: text } };
    } finally {
      state.busy = false; state.busySince = 0;
    }

    if (live && !reply) {
      const parsedLive = extractTasks(live.text || '');
      live.text = parsedLive.text || live.text;
      parsedLive.tasks.forEach(addTaskFromManager);
      store.set(LS.chat, state.chat);
      renderChat();
      if (parsedLive.tasks.length) { renderTasks(); renderReports(); renderTeam(); toast(manager.name + ' وزّع ' + num(parsedLive.tasks.length) + ' مهمة على الفريق'); }
      speak(parsedLive.text, state.who);
      return;
    }

    if (!reply) reply = { text: 'حصلت مشكلة وأنا بجهز الرد. جرّب تاني بالزرار تحت.', err: true, action: { type: 'retry', text: text } };
    const parsed = extractTasks(reply.text || '');
    (reply.tasks || []).concat(parsed.tasks).forEach(addTaskFromManager);
    pushMsg('mgr', parsed.text || '…', reply.demo, reply.cut, reply.action);
    if (parsed.tasks.length || (reply.tasks || []).length) {
      renderTasks(); renderReports(); renderTeam();
      toast(manager.name + ' وزّع ' + num((reply.tasks || []).length + parsed.tasks.length) + ' مهمة على الفريق');
    }
    if (!reply.quiet) speak(parsed.text, state.who);
  }

  /* ===================== أحداث ===================== */
  function autoGrow() {
    const ta = $('#input');
    ta.style.height = 'auto';
    ta.style.height = Math.min(110, ta.scrollHeight) + 'px';
  }

  function selectTab(tab) {
    state.tab = tab;
    if (tab === 'outputs') renderOutputs();
    if (tab === 'course') { state.lesson = null; renderCourse(); }
    if (tab === 'company') renderCompany();
    $$('.tab').forEach(b => b.classList.toggle('is-on', b.getAttribute('data-tab') === tab));
    $$('.panel').forEach(p => p.classList.toggle('is-on', p.id === 'panel-' + tab));
  }

  function openChat(who) {
    const sheet = $('#sheet');
    state.who = (who && byId[who]) ? who : 'manager';
    sheet.hidden = false;
    $('#chatFab').classList.add('hide');
    renderChat();
    setTimeout(() => { const i = $('#input'); if (i) i.focus(); }, 120);
  }
  function closeChat() {
    $('#sheet').hidden = true;
    $('#chatFab').classList.remove('hide');
    try { window.speechSynthesis.cancel(); } catch (e) { }
  }

  function showDeskCard(id) {
    const el = $('#deskCard');
    if (!id) { el.hidden = true; state.sel = null; window.HQScene && HQScene.highlight(null); window.HQScene && HQScene.reset(); return; }
    const m = byId[id]; if (!m) return;
    state.sel = id;
    const open = state.tasks.filter(t => t.member === id && t.status !== 'done').length;
    const mine = state.tasks.filter(t => t.member === id && t.status !== 'done').slice(0, 2);
    el.innerHTML = '<span class="avatar" style="background:' + m.color + '">' + esc(initials(m.name)) + '</span>' +
      '<div class="dc-main"><div class="dc-name">' + esc(m.name) + '</div>' +
      '<div class="dc-role">' + esc(m.role) + '</div>' +
      '<div class="dc-job">' + esc(m.job || '') + '</div>' +
      '<div class="dc-tasks">' + (open ? num(open) + ' مهمة مفتوحة: ' + esc(mine.map(t => t.title).join(' · ')) : 'مفيش مهام مفتوحة') + '</div></div>' +
      '<div class="dc-acts"><button class="btn primary sm" data-act="talk" data-id="' + id + '" type="button">كلّمه</button>' +
      '<button class="btn ghost sm" data-act="task" data-id="' + id + '" type="button">مهمة له</button>' +
      '<button class="btn ghost sm" data-act="close" type="button">إغلاق</button></div>';
    el.hidden = false;
    window.HQScene && HQScene.highlight(id);
    window.HQScene && HQScene.focus(id);
  }

  function wire() {
    // تابات
    $$('.tab').forEach(b => b.addEventListener('click', () => selectTab(b.getAttribute('data-tab'))));
    // المهام (تفويض)
    document.addEventListener('click', e => {
      const f = e.target.closest('[data-filter]');
      if (f) { state.filter = f.getAttribute('data-filter'); renderTasks(); return; }
      const cy = e.target.closest('[data-cycle]');
      if (cy) {
        const id = cy.getAttribute('data-cycle');
        const t = state.tasks.find(x => x.id === id); if (!t) return;
        t.status = t.status === 'waiting' ? 'working' : t.status === 'working' ? 'done' : 'waiting';
        persistTasks(); renderTasks(); renderReports(); renderTeam(); return;
      }
      const del = e.target.closest('[data-del]');
      if (del) {
        const id = del.getAttribute('data-del');
        state.tasks = state.tasks.filter(x => x.id !== id);
        persistTasks(); renderTasks(); renderReports(); renderTeam(); return;
      }
      const add = e.target.closest('#addBtn');
      if (add) { addFromForm(); return; }
      const run = e.target.closest('[data-run]');
      if (run) { runTask(run.getAttribute('data-run')); return; }
      const ls = e.target.closest('[data-lesson]');
      if (ls) { openLesson(ls.getAttribute('data-lesson')); return; }
      const back = e.target.closest('[data-course-back]');
      if (back) { state.lesson = null; renderCourse(); return; }
      const ans = e.target.closest('[data-answer]');
      if (ans) {
        const q = ans.closest('[data-quiz]');
        if (q) answerQuiz(q.getAttribute('data-quiz'), +ans.getAttribute('data-answer'), ans);
        return;
      }
      const cc = e.target.closest('[data-code-copy]');
      if (cc) {
        const idx = +cc.getAttribute('data-code-copy') || 0;
        const code = CODE_TEXTS[idx] || currentLessonCode();
        if (code) fallbackCopy(code, function () { toast('الكود اتنسخ'); });
        return;
      }
      const sol = e.target.closest('[data-sol]');
      if (sol) {
        const box = sol.parentNode.querySelector('.sol');
        if (box) {
          box.hidden = !box.hidden;
          sol.textContent = box.hidden ? 'شوف الحل' : 'إخفاء الحل';
        }
        return;
      }
      if (e.target.closest('[data-continue]')) {
        const idx = parseInt(e.target.getAttribute('data-continue'), 10);
        continueReply(idx);
        return;
      }
      if (e.target.closest('[data-goto-tasks]')) { selectTab('tasks'); return; }
      if (e.target.closest('[data-pi-signin]')) {
        if (!PI) { toast('مكتبة Pi مش محمّلة'); return; }
        if (!PI.inPiBrowser()) {
          piNote = 'الدخول بحساب Pi بيشتغل جوه Pi Browser بس. افتح التطبيق من Pi Browser الأول، وبعدها اضغط «دخول بـ Pi».';
          refreshPi();
          toast('افتح التطبيق من Pi Browser عشان تدخل بحسابك');
          return;
        }
        toast('بفتح تسجيل الدخول بـ Pi…');
        PI.signIn().then(function (u) { piNote = u ? '' : piNote; refreshPi(); toast(u ? ('أهلاً ' + u.username) : 'اتسجل الدخول'); })
          .catch(function (err) { piNote = 'تسجيل الدخول محتاج المتصفح بتاع Pi. ' + (err && err.message ? err.message : ''); refreshPi(); });
        return;
      }
      if (e.target.closest('[data-pi-signout]')) { if (PI) PI.signOut(); refreshPi(); toast('خرجت من Pi'); return; }
      if (e.target.closest('[data-pi-pay]')) {
        if (!PI) return;
        PI.pay().then(function () { refreshPi(); toast('الدفع تم — المسار مفتوح'); })
          .catch(function () { refreshPi(); });
        return;
      }
      const cp = e.target.closest('[data-copy]');
      if (cp) {
        const o = (state.outputs || []).filter(x => x.id === cp.getAttribute('data-copy'))[0];
        if (o) fallbackCopy(o.text, function () { toast('اتنسخ'); });
        return;
      }
      const okB = e.target.closest('[data-ok]');
      if (okB) { setOutStatus(okB.getAttribute('data-ok'), 'approved'); return; }
      const noB = e.target.closest('[data-no]');
      if (noB) { setOutStatus(noB.getAttribute('data-no'), 'rejected'); return; }
      const talk = e.target.closest('[data-talk]');
      if (talk) { openChat(talk.getAttribute('data-talk')); return; }
      const who = e.target.closest('[data-who]');
      if (who) {
        const id = who.getAttribute('data-who');
        if (id === 'manager') { openChat('manager'); return; }
        selectTab('team');
        showDeskCard(id);
        const st = $('#stage'); if (st) st.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }
      const sug = e.target.closest('[data-sug]');
      if (sug) { send(sug.getAttribute('data-sug')); return; }
      const op = e.target.closest('[data-open-settings]');
      if (op) { closeChat(); selectTab('settings'); const ki = $('#keyIn'); if (ki) { ki.scrollIntoView({ behavior: 'smooth', block: 'center' }); ki.focus(); } return; }
      const rt = e.target.closest('[data-retry]');
      if (rt) { const mi = state.chat[+rt.getAttribute('data-retry')]; if (mi && mi.action && mi.action.text) send(mi.action.text); return; }
      const act = e.target.closest('[data-act]');
      if (act) {
        if (act.getAttribute('data-act') === 'close') { showDeskCard(null); return; }
        if (act.getAttribute('data-act') === 'talk') { openChat(act.getAttribute('data-id')); return; }
        if (act.getAttribute('data-act') === 'task') {
          selectTab('tasks');
          const sel = $('#newWho'); if (sel) sel.value = act.getAttribute('data-id');
          const inp = $('#newTitle'); if (inp) { inp.focus(); inp.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
          return;
        }
      }
    });
    // إضافة مهمة بزر Enter
    document.addEventListener('keydown', e => {
      if (e.key === 'Enter' && e.target && e.target.id === 'newTitle') { e.preventDefault(); addFromForm(); }
    });
    // الشات
    $('#chatFab').addEventListener('click', function () { openChat('manager'); });
    $('#sheetClose').addEventListener('click', closeChat);
    $('#logBtn').addEventListener('click', copyLog);
    $('#sendBtn').addEventListener('click', () => send($('#input').value));
    $('#input').addEventListener('input', autoGrow);
    $('#input').addEventListener('keydown', e => {
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send($('#input').value); }
    });
    $('#soundBtn').addEventListener('click', () => {
      state.sound = !state.sound;
      const s = store.get(LS.set, {}); s.sound = state.sound; store.set(LS.set, s);
      $('#soundBtn').setAttribute('aria-pressed', String(state.sound));
      if (!state.sound) { try { window.speechSynthesis.cancel(); } catch (e) { } }
      toast(state.sound ? 'الصوت شغال' : 'الصوت اتقفل');
    });
    $('#settingsBtn').addEventListener('click', () => {
      selectTab('settings');
      const rail = $('.rail'); if (rail) rail.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    $('#autoBtn').addEventListener('click', autoDistribute);
    const gb = $('#gateBtn'); if (gb) gb.addEventListener('click', gateCheck);
    const gg = $('#gateGuest'); if (gg) gg.addEventListener('click', function () { store.set(GATE, 1); gateClose(); toast('أهلاً — دخلت كزائر'); });
    const gp = $('#gatePass');
    if (gp) gp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); gateCheck(); } });
    const mb = $('#micBtn'); if (mb) mb.addEventListener('click', toggleMic);

    // إعدادات (تفويض)
    const devTog = $('#devFallbackToggle');
    if (devTog) devTog.addEventListener('click', function () {
      state.devFallback = !state.devFallback;
      const s = store.get(LS.set, {}); s.devFallback = state.devFallback; store.set(LS.set, s);
      this.classList.toggle('on', state.devFallback);
      this.setAttribute('aria-pressed', String(state.devFallback));
      toast(state.devFallback ? 'صوت الجهاز شغال كبديل' : 'صوت الجهاز مقفول — النص بس');
      renderSettings();
    });
    const ttsSel = $('#ttsSel');
    if (ttsSel) ttsSel.addEventListener('change', function () {
      state.tts = this.value === 'device' ? 'device' : 'gemini';
      const s = store.get(LS.set, {}); s.tts = state.tts; store.set(LS.set, s);
      stopAudio();
      toast(state.tts === 'gemini' ? 'الصوت بقى Gemini' : 'الصوت بقى صوت الجهاز');
    });

    document.addEventListener('click', e => {
      if (e.target.closest('#saveKey')) {
        const rawIn = $('#keyIn').value || '';
        const v = cleanKey(rawIn);
        if (v.length < 20) { toast('المفتاح قصير — راجع إنك نسخته كامل'); return; }
        if (v !== rawIn.trim()) toast('شلت مسافات/سطور زيادة من المفتاح');
        state.key = v; store.set(LS.key, v);
        $('#keyIn').value = '';
        renderSettings(); renderChat(); toast('المفتاح اتحفظ على الجهاز ده');
        return;
      }
      if (e.target.closest('#dayReport')) {
        const txt = todayReport();
        fallbackCopy(txt, function () { toast('التقرير اتنسخ'); });
        toast(txt.slice(0, 140));
        return;
      }
      if (e.target.closest('#testKey')) { try { testKey(); } catch (err) { toast('حصل خطأ في اختبار المفتاح — التفاصيل تحت.'); } return; }
      if (e.target.closest('#delKey')) {
        state.key = ''; store.del(LS.key); renderSettings(); renderChat(); toast('المفتاح اتمسح');
        return;
      }
      if (e.target.closest('#saveMgr')) {
        const v = ($('#mgrIn').value || '').trim() || 'المدير';
        manager.name = v;
        const s = store.get(LS.set, {}); s.managerName = v; store.set(LS.set, s);
        $('#mgrName').textContent = v;
        remountScene();
        renderTeam(); renderSettings(); renderChat(); toast('اسم المدير اتغيّر');
        return;
      }
      if (e.target.closest('#testVoice')) {
        speak('أهلاً، أنا ' + manager.name + ' مدير ' + (C.name || 'الأكاديمية') + '. الصوت ده جاي من Gemini، ولو مش شغال هسمعك صوت الجهاز.');
        return;
      }
      if (e.target.closest('#soundToggle')) {
        state.sound = !state.sound;
        const s = store.get(LS.set, {}); s.sound = state.sound; store.set(LS.set, s);
        renderSettings(); return;
      }
      if (e.target.closest('#lockNow')) { store.del(GATE); store.del(TEAM); state.team = false; state.teamData = null; gateOpen(); return; }
      if (e.target.closest('#teamLock') || e.target.closest('#teamLock2')) { store.del(GATE); store.del(TEAM); state.team = false; state.teamData = null; location.reload(); return; }
      if (e.target.closest('#resetAll')) {
        state.tasks = []; state.chat = [];
        store.set(LS.tasks, []); store.del(LS.chat);
        renderTasks(); renderReports(); renderTeam(); renderChat(); toast('اتمسح');
        return;
      }
    });
  }

  function addFromForm() {
    const title = ($('#newTitle').value || '').trim();
    if (!title) { toast('اكتب عنوان المهمة الأول'); return; }
    const member = $('#newWho').value || (team[0] && team[0].id);
    state.tasks.push({ id: uid(), title: title, member: member, status: 'waiting', created: todayISO(), due: plusDays(2) });
    persistTasks();
    $('#newTitle').value = '';
    renderTasks(); renderReports(); renderTeam();
    toast('المهمة اتضافت على ' + (byId[member] ? byId[member].name : 'الفريق'));
  }

  function autoDistribute() {
    const pool = ((C.demo && C.demo.tasks) || []).concat((C.demo && C.demo.extras) || []);
    const existing = state.tasks.map(t => t.title);
    const fresh = pool.filter(t => existing.indexOf(t.title) === -1).slice(0, 3);
    if (!fresh.length) { toast('كل مهام العيّنة موجودة على اللوحة بالفعل'); return; }
    fresh.forEach(t => state.tasks.push({
      id: uid(), title: t.title, member: t.member, status: t.status,
      created: todayISO(), due: plusDays(2), fromManager: true
    }));
    persistTasks();
    renderTasks(); renderReports(); renderTeam();
    toast(manager.name + ' وزّع ' + num(fresh.length) + ' مهام على الفريق');
  }

  function remountScene() {
    const box = $('#scene');
    if (!box || !window.HQScene) return;
    HQScene.mount(box, {
      team: team, manager: manager, boss: C.boss || null, companyName: C.name || 'HQ',
      onSelect: showDeskCard,
      onDeptTasks: function () { selectTab('tasks'); }
    });
  }

  /* ===================== بوابة الفريق ===================== */
  function gateOpen() {
    const g = $('#gate');
    if (!g) return;
    $('#gateName').textContent = C.name || '';
    g.hidden = false;
    const inp = $('#gatePass'); if (inp) { inp.value = ''; setTimeout(function () { inp.focus(); }, 120); }
  }
  function gateClose() { const g = $('#gate'); if (g) g.hidden = true; }
  function normPass(x) {
    return String(x == null ? '' : x)
      .replace(/[\u0660-\u0669]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); })
      .replace(/[\u06F0-\u06F9]/g, function (d) { return String(d.charCodeAt(0) - 0x06F0); })
      .replace(/[\u2010-\u2015\u2212\u00A0]/g, '-')
      .replace(/[\s\u200B-\u200F\uFEFF]+/g, '')
      .toLowerCase();
  }

  function gateMsg(txt, isErr) {
    const e = $('#gateErr'); if (!e) return;
    e.textContent = txt || '';
    e.className = 'gate-note' + (txt ? (isErr ? ' err' : '') : '');
  }
  function gateBusy(on) {
    const b = $('#gateBtn'); if (b) { b.disabled = !!on; b.textContent = on ? 'بنتحقق…' : 'دخول وضع الفريق'; }
  }

  /* ---- جلسة الفريق: التوكن جاي من السيرفر، والشغل بيتحفظ عليه ---- */
  async function gateCheck() {
    const v = ($('#gatePass') && $('#gatePass').value) || '';
    if (!GATEAPI) { gateMsg('بوابة الفريق مش متظبطة — كلم المدير.', true); return; }
    if (!v.trim()) { gateMsg('اكتب كلمة السر الأول.', true); return; }
    gateBusy(true); gateMsg('بنتحقق من السيرفر…', false);
    try {
      const r = await fetch(GATEAPI + '/api/login', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: v })
      });
      const d = await r.json().catch(function () { return {}; });
      if (r.ok && d && d.ok && d.token) {
        store.set(TEAM, { token: d.token, exp: d.exp || 0 });
        store.set(GATE, 1);
        const ok = await teamLoad();
        gateBusy(false); gateMsg('', false); gateClose();
        toast(ok ? 'أهلاً — دخلت وضع الفريق' : 'دخلت، بس شغل الفريق مش راضي ينزل من السيرفر');
        return;
      }
      gateBusy(false);
      const why = (d && d.error) || '';
      gateMsg(r.status === 429 ? 'محاولات كتير — استنى ربع ساعة وجرب تاني.' :
        (why === 'not_configured' ? 'وضع الفريق لسه مش متفعّل — لازم صاحب الأكاديمية يحط كلمة السر الأول.' : 'كلمة السر غلط.'), true);
      if ($('#gatePass')) $('#gatePass').value = '';
    } catch (e) {
      gateBusy(false);
      gateMsg('مش قادر أوصل للسيرفر — اتأكد من النت وجرب تاني.', true);
    }
  }

  async function teamLoad() {
    const s = store.get(TEAM, null);
    if (!s || !s.token || !GATEAPI) return false;
    try {
      const r = await fetch(GATEAPI + '/api/team', { headers: { 'Authorization': 'Bearer ' + s.token } });
      if (!r.ok) { if (r.status === 401) store.del(TEAM); return false; }
      const d = await r.json();
      if (!d || !d.ok || !d.team) return false;
      state.team = true;
      state.teamData = d.team;
      if (Array.isArray(d.team.tasks)) {
        state.tasks = d.team.tasks.map(function (t) {
          return { id: t.id, title: t.title, member: t.member, status: t.status, created: t.created, due: t.due, server: true };
        });
      }
      renderTasks(); renderReports(); renderTeam();
      return true;
    } catch (e) { return false; }
  }

  let syncTimer = 0;
  function syncTeamTasks() {
    const s = store.get(TEAM, null);
    if (!state.team || !s || !s.token || !GATEAPI) return;
    clearTimeout(syncTimer);
    syncTimer = setTimeout(function () {
      fetch(GATEAPI + '/api/tasks', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + s.token },
        body: JSON.stringify({ tasks: state.tasks.map(function (t) {
          return { id: t.id, title: t.title, member: t.member, status: t.status, created: t.created, due: t.due };
        }) })
      }).catch(function () {});
    }, 400);
  }

  function persistTasks() {
    store.set(LS.tasks, state.tasks);
    syncTeamTasks();
  }

  function teamBar() {
    if (!state.team) return '';
    return '<div class="demo-flag" style="background:#e8f7ee;border-color:#9fd9b4;color:#14663a">وضع الفريق — الشغل محفوظ على السيرفر ومتزامن لكل الفريق. ' +
      '<button class="btn ghost sm" id="teamLock" type="button" style="margin-inline-start:8px">اقفل</button></div>';
  }

  function teamPanel() {
    if (!state.team) return '';
    const d = state.teamData || {};
    const notes = (d.notes || []).slice(-5).map(function (n) { return '<li>' + esc(n.text) + '</li>'; }).join('');
    return '<div class="card"><h3>وضع الفريق</h3>' +
      '<p class="mono-sm">داخل بكلمة سر الفريق. المهام والملاحظات هنا جاية من السيرفر، مش من الجهاز.</p>' +
      (notes ? '<ul class="md-ul">' + notes + '</ul>' : '') +
      (d.numbers ? '<p class="mono-sm">الأرقام الداخلية: ' + esc(JSON.stringify(d.numbers)) + '</p>' : '') +
      '<div class="row"><button class="btn ghost sm" id="teamLock2" type="button">اقفل وضع الفريق</button></div></div>';
  }

  /* ===================== المايك ===================== */
  let rec = null, recOn = false;
  function micSupported() { return !!(window.SpeechRecognition || window.webkitSpeechRecognition); }
  function toggleMic() {
    if (!micSupported()) { toast('المايك مش مدعوم في المتصفح ده'); return; }
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (recOn) { try { rec.stop(); } catch (e) { } return; }
    rec = new SR();
    rec.lang = 'ar-EG'; rec.interimResults = true; rec.continuous = false;
    rec.onstart = function () { recOn = true; $('#micBtn').classList.add('rec'); };
    rec.onresult = function (ev) {
      let txt = '';
      for (let i = ev.resultIndex; i < ev.results.length; i++) txt += ev.results[i][0].transcript;
      $('#input').value = txt; autoGrow();
      if (ev.results[ev.results.length - 1].isFinal) { try { rec.stop(); } catch (e) { } }
    };
    rec.onerror = function (e) { toast(e.error === 'not-allowed' ? 'لازم تسمح للمتصفح بالمايك' : 'مش سامع — جرّب تاني'); };
    rec.onend = function () { recOn = false; const b = $('#micBtn'); if (b) b.classList.remove('rec'); };
    try { rec.start(); } catch (e) { toast('مش قادر أشغّل المايك'); }
  }

  /* ===================== إقلاع ===================== */
  function boot() {
    setInterval(function () { if (state.busy) renderChat(); }, 2000);
    $('#coName').textContent = C.name || 'الشركة';
    $('#coTag').textContent = C.tagline || 'مقر الوكلاء';
    $('#mgrName').textContent = manager.name;
    $('#mgrState').textContent = manager.role;
    $('#mgrAvatar').textContent = initials(manager.name);
    const fab = $('#fabTxt'); if (fab) fab.textContent = 'كلّم ' + manager.name;
    const ci = $('#input'); if (ci) ci.placeholder = 'اكتب لـ' + manager.name + '… مثلاً: عايز خطة محتوى للأسبوع';
    $('#soundBtn').setAttribute('aria-pressed', String(state.sound));

    const isApp = /(?:^|[?&])app=1(?:&|$)/.test(location.search || '');
    if (isApp) store.set(GATE, 1);
    if (!store.get(GATE, 0)) gateOpen();
    else if (store.get(TEAM, null)) teamLoad().then(function (ok) {
      if (!ok) { store.del(GATE); gateOpen(); toast('جلسة الفريق انتهت — ادخل كلمة السر تاني'); }
    });
    if (!micSupported()) { const mb = $('#micBtn'); if (mb) mb.hidden = true; }
    renderTasks(); renderCourse(); renderReports(); renderTeam(); renderCompany(); renderSettings(); renderChat(); renderOutputs();
    remountScene();
    wire();

    if ('speechSynthesis' in window) {
      loadVoices();
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }

    // روابط للشاشات (تفيد المعاينة والاختبار)
    const h = (location.hash || '').replace('#', '');
    if (h === 'chat') openChat();
    else if (['tasks', 'course', 'reports', 'outputs', 'team', 'company', 'settings'].indexOf(h) > -1) selectTab(h);
    else if (h.indexOf('lesson-') === 0) setTimeout(() => openLesson(h.slice(7)), 120);
    else if (h.indexOf('desk-') === 0) setTimeout(() => showDeskCard(h.slice(5)), 200);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
