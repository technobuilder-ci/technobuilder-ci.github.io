/* ============================================================
   Pi Network — دخول ودفع (testnet).
   كل حاجة هنا بتفشل بأمان: لو Pi مش موجود، التطبيق بيكمل عادي.
   المفتاح السرّي مش هنا ولا في أي ملف واجهة — مكانه سيرفر الموافقة بس.
   ============================================================ */
window.HQ_PI = (function () {
  'use strict';

  var CFG = (window.HQ_COMPANY && window.HQ_COMPANY.pi) || {};
  var LS = { user: 'hq.pi.user.v1', paid: 'hq.pi.paid.v1', pending: 'hq.pi.pending.v1' };

  var state = { sdk: 'idle', err: '', user: null, paid: false, busy: false };
  var listeners = [];

  function read(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
  function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }

  function emit() {
    listeners.forEach(function (f) { try { f(state); } catch (e) { } });
  }
  function set(p) {
    Object.keys(p).forEach(function (k) { state[k] = p[k]; });
    emit();
  }

  function inPiBrowser() { return /PiBrowser/i.test(navigator.userAgent || ''); }
  function hasSdk() { return !!window.Pi; }
  function configured() { return !!CFG.backendUrl; }

  function loadSdk() {
    return new Promise(function (resolve, reject) {
      if (window.Pi) { resolve(window.Pi); return; }
      var s = document.createElement('script');
      s.src = 'https://sdk.minepi.com/pi-sdk.js';
      s.async = true;
      var done = false;
      var t = setTimeout(function () {
        if (done) return; done = true;
        reject(new Error('timeout'));
      }, 8000);
      s.onload = function () {
        if (done) return; done = true;
        clearTimeout(t);
        if (window.Pi) resolve(window.Pi); else reject(new Error('nosdk'));
      };
      s.onerror = function () {
        if (done) return; done = true;
        clearTimeout(t);
        reject(new Error('net'));
      };
      document.head.appendChild(s);
    });
  }

  /* تهيئة SDK — بتتنفّذ مرة واحدة */
  function init() {
    if (state.sdk === 'ready') return Promise.resolve(true);
    if (state.sdk === 'loading') return Promise.resolve(false);
    set({ sdk: 'loading', err: '' });
    return loadSdk().then(function (Pi) {
      try {
        Pi.init({ version: '2.0', sandbox: CFG.sandbox !== false });
      } catch (e) {
        set({ sdk: 'unavailable', err: 'تهيئة Pi فشلت: ' + (e && e.message || '') });
        return false;
      }
      var saved = read(LS.user, null);
      set({ sdk: 'ready', user: saved, paid: read(LS.paid, false) === true });
      return true;
    }).catch(function (e) {
      set({
        sdk: 'unavailable',
        err: e.message === 'net'
          ? 'مش قادر أوصل لـ Pi SDK — اتأكد من النت أو افتح التطبيق من Pi Browser.'
          : 'مش لاقي Pi SDK في الصفحة دي.'
      });
      return false;
    });
  }

  function onIncomplete(payment) {
    try {
      var id = payment && (payment.identifier || payment.paymentId);
      if (id) write(LS.pending, id);
    } catch (e) { }
  }

  function signIn() {
    return init().then(function (ok) {
      if (!ok || !window.Pi) throw new Error('Pi مش متاح في المتصفح ده');
      set({ busy: true, err: '' });
      return window.Pi.authenticate(['username', 'payments'], onIncomplete);
    }).then(function (auth) {
      var u = auth && auth.user ? { uid: auth.user.uid, username: auth.user.username } : null;
      write(LS.user, u);
      set({ busy: false, user: u, paid: read(LS.paid, false) === true });
      return u;
    }).catch(function (e) {
      set({
        busy: false,
        err: (e && /cancel|denied|closed/i.test(e.message || ''))
          ? 'الدخول اتلغى من ناحية المستخدم.'
          : ('الدخول بـ Pi مش ناجح: ' + ((e && e.message) || 'خطأ غير معروف'))
      });
      throw e;
    });
  }

  function signOut() {
    write(LS.user, null);
    set({ user: null });
  }

  /* الدفع: testnet. محتاج سيرفر موافقة بيحتفظ بالمفتاح السرّي. */
  function pay() {
    if (!configured()) {
      set({ err: 'الدفع مش مفعّل لسه: محتاج رابط سيرفر الموافقة (Worker) في بيانات الإعداد.' });
      return Promise.reject(new Error('nobackend'));
    }
    if (!state.user) {
      set({ err: 'سجّل الدخول بـ Pi الأول.' });
      return Promise.reject(new Error('nouser'));
    }
    set({ busy: true, err: '' });
    var data = {
      amount: Number(CFG.pricePi || 1),
      memo: String(CFG.memo || 'فتح الكورس'),
      metadata: { course: (window.HQ_COURSE && window.HQ_COURSE.id) || 'web', user: state.user.uid }
    };
    return new Promise(function (resolve, reject) {
      var settled = false;
      function done(err, res) {
        if (settled) return;
        settled = true;
        if (err) {
          set({ busy: false, err: err });
          reject(new Error(err));
        } else {
          write(LS.paid, true);
          write(LS.pending, null);
          set({ busy: false, paid: true });
          resolve(res);
        }
      }
      try {
        window.Pi.createPayment(data, {
          onReadyForServerApproval: function (paymentId) {
            fetch(CFG.backendUrl.replace(/\/$/, '') + '/approve', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ paymentId: paymentId })
            }).then(function (r) {
              if (!r.ok) throw new Error('سيرفر الموافقة رد بـ ' + r.status);
            }).catch(function (e) {
              done('الموافقة على الدفع فشلت: ' + ((e && e.message) || ''));
            });
          },
          onReadyForServerCompletion: function (paymentId, txid) {
            fetch(CFG.backendUrl.replace(/\/$/, '') + '/complete', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ paymentId: paymentId, txid: txid })
            }).then(function (r) {
              if (!r.ok) throw new Error('سيرفر الإكمال رد بـ ' + r.status);
              done(null, { paymentId: paymentId, txid: txid });
            }).catch(function (e) {
              done('إكمال الدفع فشل: ' + ((e && e.message) || ''));
            });
          },
          onCancel: function () { done('الدفع اتلغى.'); },
          onError: function (e) { done('الدفع فيه مشكلة: ' + ((e && e.message) || '')); }
        });
      } catch (e) {
        done('مش قادر أبدأ الدفع: ' + ((e && e.message) || ''));
      }
    });
  }

  /* وصف مختصر للحالة — بيستخدم في الإعدادات وفي تاب الكورس */
  function describe() {
    if (state.sdk === 'loading') return { tone: 'busy', text: 'بجهّز Pi…' };
    if (state.sdk === 'unavailable') return { tone: 'warn', text: state.err || 'Pi مش متاح هنا' };
    if (state.user) return { tone: 'ok', text: 'داخل باسم ' + state.user.username };
    if (state.sdk === 'ready') return { tone: 'idle', text: 'Pi جاهز — تقدر تسجّل الدخول' };
    return { tone: 'idle', text: 'Pi لسه ما اشتغلش' };
  }

  return {
    init: init, signIn: signIn, signOut: signOut, pay: pay,
    describe: describe, onChange: function (f) { listeners.push(f); },
    get: function () { return state; },
    inPiBrowser: inPiBrowser, hasSdk: hasSdk, configured: configured,
    cfg: CFG
  };
})();
