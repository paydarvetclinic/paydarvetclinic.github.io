(function () {
  'use strict';
  var KEY = 'pc_cart';
  function load() { try { var v = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
  function save(c) { try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {} badge(); }
  function fa(n) { return String(n).replace(/\d/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'.charAt(d); }); }
  function count(c) { var n = 0; for (var i = 0; i < c.length; i++) n += c[i].qty; return n; }
  function badge() {
    var n = count(load());
    var els = document.querySelectorAll('.cart-n');
    for (var i = 0; i < els.length; i++) { els[i].textContent = fa(n); els[i].hidden = !n; }
  }
  function toast(t) {
    var e = document.createElement('div'); e.className = 'toast-mini'; e.textContent = t; e.setAttribute('role', 'status');
    document.body.appendChild(e); setTimeout(function () { if (e.parentNode) e.parentNode.removeChild(e); }, 1600);
  }
  document.addEventListener('click', function (ev) {
    var b = ev.target && ev.target.closest ? ev.target.closest('.add') : null;
    if (!b) return;
    var c = load(), id = b.getAttribute('data-id'), nm = b.getAttribute('data-name'), f = false;
    for (var i = 0; i < c.length; i++) if (c[i].id === id) { c[i].qty++; f = true; }
    if (!f) c.push({ id: id, name: nm, qty: 1 });
    save(c); toast('به سبد اضافه شد');
  });
  function render() {
    var box = document.getElementById('cartbox'); if (!box) return;
    var c = load();
    if (!c.length) { box.innerHTML = '<p class="muted">سبد خرید خالی است.</p><p style="margin-top:12px"><a class="btn-link" href="shop.html">دیدن پت‌شاپ ←</a></p>'; return; }
    var h = '';
    for (var i = 0; i < c.length; i++) {
      h += '<div class="cart-row"><span class="nm"></span><span class="qt"><button type="button" data-a="dec" data-i="' + i + '" aria-label="کم">−</button><b>' + fa(c[i].qty) + '</b><button type="button" data-a="inc" data-i="' + i + '" aria-label="زیاد">+</button></span><button type="button" class="rm" data-a="rm" data-i="' + i + '">حذف</button></div>';
    }
    h += '<p class="note-soon" style="margin-top:12px">قیمت و موجودی را کلینیک اعلام می‌کند. ارسال خودکار سفارش به‌زودی فعال می‌شود؛ فعلاً متن سفارش را کپی کنید و به کلینیک بدهید.</p>';
    h += '<textarea class="cart-text" id="ctext" readonly></textarea><div class="cart-actions"><button type="button" class="btn btn-primary" data-a="copy">کپی متن سفارش</button><a class="btn" href="consult.html">مشاوره و تماس</a><button type="button" class="btn" data-a="clear">خالی کردن سبد</button></div>';
    box.innerHTML = h;
    var nm = box.querySelectorAll('.nm'); for (var j = 0; j < nm.length; j++) nm[j].textContent = c[j].name;
    var t = 'درخواست خرید از پت‌شاپ کلینیک پایدار:\n'; for (var k = 0; k < c.length; k++) t += (k + 1) + '. ' + c[k].name + ' × ' + c[k].qty + '\n';
    document.getElementById('ctext').value = t;
  }
  document.addEventListener('click', function (ev) {
    var b = ev.target && ev.target.closest ? ev.target.closest('[data-a]') : null; if (!b) return;
    var a = b.getAttribute('data-a'), i = +b.getAttribute('data-i'), c = load();
    if (a === 'inc') c[i].qty++; else if (a === 'dec') { c[i].qty = Math.max(1, c[i].qty - 1); } else if (a === 'rm') c.splice(i, 1); else if (a === 'clear') c = [];
    else if (a === 'copy') { var t = document.getElementById('ctext'); t.select(); try { document.execCommand('copy'); toast('کپی شد'); } catch (e) {} return; }
    save(c); render();
  });
  badge(); render();
})();

/* navScroll: صفحهٔ فعلی در منوی کشیدنی دیده شود */
(function () {
  function go() {
    var n = document.querySelector('.topbar .nav'), a = n && n.querySelector('a.active');
    if (!n || !a || n.scrollWidth <= n.clientWidth + 2) return;
    var target = a.offsetLeft - (n.clientWidth - a.offsetWidth) / 2;
    try { n.scrollLeft = target; } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  window.addEventListener('load', go);
})();

/* revealOn: ظاهر شدن نرم بخش‌ها هنگام باز شدن صفحه و اسکرول */
(function () {
  var root = document.documentElement;
  if (root.className.indexOf('rv-on') < 0) return;
  function show(el) { el.className += ' in'; }
  try {
    var main = document.querySelector('main'); if (!main || !('IntersectionObserver' in window)) { root.className = root.className.replace(' rv-on', ''); return; }
    var tops = [].slice.call(main.children);
    var nested = [].slice.call(main.querySelectorAll('.pgrid > *, .quick-grid > .quick, .steps > .step, .svc-list > .svc, .do-list > li, .catnav > a'));
    var all = tops.concat(nested.filter(function (e) { return tops.indexOf(e) < 0; }));
    nested.forEach(function (e) { e.className += ' rvn'; });
    function grp(e) { var p = e.parentNode, i = 0, n = e; while ((n = n.previousElementSibling)) i++; return Math.min(i, 8); }
    all.forEach(function (e) { e.style.setProperty('--d', (grp(e) * 0.07) + 's'); });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { show(en.target); io.unobserve(en.target); } });
    }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });
    all.forEach(function (e) { io.observe(e); });
    root.className += ' rv-ready';
    // اگر چیزی از قلم افتاد، بعد از چند ثانیه همه را نشان بده
    setTimeout(function () { all.forEach(function (e) { if (e.className.indexOf(' in') < 0) show(e); }); }, 6000);
  } catch (err) { root.className = root.className.replace(' rv-on', ''); }
})();

/* deptStrip: نوار بخش‌ها؛ اسکرول دستی و حرکت خودکار بی‌پایان */
(function () {
  var st = document.getElementById('deptStrip'); if (!st) return;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var w = 0, view = 0, paused = false, resumeT = null, visible = true, busy = false;
  function measure() { w = st.scrollWidth / 3; view = st.clientWidth; }
  function start() { measure(); st.scrollLeft = 2 * w - view; }
  function wrap() {
    if (busy || !w) return; busy = true;
    var x = st.scrollLeft;
    if (x < w - view + 2) st.scrollLeft = x + w; else if (x > 2 * w - view + 2) st.scrollLeft = x - w;
    busy = false;
  }
  function pause() { paused = true; clearTimeout(resumeT); resumeT = setTimeout(function () { paused = false; }, 2800); }
  ['touchstart', 'mousedown', 'wheel', 'keydown', 'focusin'].forEach(function (ev) { st.addEventListener(ev, pause, { passive: true }); });
  st.addEventListener('mouseenter', function () { paused = true; clearTimeout(resumeT); });
  st.addEventListener('mouseleave', function () { clearTimeout(resumeT); resumeT = setTimeout(function () { paused = false; }, 600); });
  st.addEventListener('scroll', wrap, { passive: true });
  window.addEventListener('resize', function () { var r = st.scrollLeft / (w || 1); measure(); st.scrollLeft = r * w; });
  window.addEventListener('load', start);
  start();
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }).observe(st);
  document.addEventListener('visibilitychange', function () { visible = !document.hidden; });
  // حرکت پله‌ای: هر حرکت حداکثر ۱ ثانیه، بعد مکث کوتاه و دوباره حرکت
  function stepOnce() {
    var c = st.querySelector('.pcard'); if (!c) return;
    var d = c.getBoundingClientRect().width + 14, from = st.scrollLeft, t0 = null, dur = 900;
    function f(ts) {
      if (t0 === null) t0 = ts;
      var k = Math.min(1, (ts - t0) / dur), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      st.scrollLeft = from - d * e;
      if (k < 1 && !paused) requestAnimationFrame(f);
    }
    requestAnimationFrame(f);
  }
  setInterval(function () { if (!paused && visible && !document.hidden) stepOnce(); }, 2600);
  // کشیدن با ماوس
  var down = false, sx = 0, s0 = 0;
  st.addEventListener('mousedown', function (e) { down = true; sx = e.clientX; s0 = st.scrollLeft; st.style.cursor = 'grabbing'; });
  document.addEventListener('mouseup', function () { down = false; st.style.cursor = ''; });
  document.addEventListener('mousemove', function (e) { if (down) st.scrollLeft = s0 - (e.clientX - sx); });
})();

/* soonBar: بنر «به‌زودی» با لمس بیرون از آن جمع می‌شود و به نوار بالای صفحه تبدیل می‌شود */
(function () {
  var bar = document.getElementById('soonBar'); if (!bar) return;
  var K1 = 'pv_soon_dismissed', K2 = 'pv_soon_closed';
  function get(k) { try { return sessionStorage.getItem(k) === '1'; } catch (e) { return false; } }
  function set(k) { try { sessionStorage.setItem(k, '1'); } catch (e) {} }
  var closed = get(K2);
  function showBar() {
    if (closed) return;
    bar.hidden = false;
    setTimeout(function () { bar.className += ' on'; }, 30);
  }
  bar.querySelector('.sb-x').addEventListener('click', function (e) { e.stopPropagation(); closed = true; set(K2); bar.className = bar.className.replace(' on', ''); setTimeout(function () { bar.hidden = true; }, 520); });
  var banner = document.querySelector('.soon-banner');
  if (!banner) { showBar(); return; }
  if (get(K1)) { banner.parentNode.removeChild(banner); showBar(); return; }
  var done = false;
  function collapse() {
    if (done) return; done = true; set(K1);
    document.removeEventListener('pointerdown', onOut, true); document.removeEventListener('touchstart', onOut, true); document.removeEventListener('mousedown', onOut, true);
    var gap = 0; try { gap = parseFloat(getComputedStyle(banner.parentNode).rowGap) || 0; } catch (e) {}
    var st = banner.style, h = banner.offsetHeight;
    st.transition = 'none'; st.maxHeight = h + 'px'; st.overflow = 'hidden';
    void banner.offsetHeight;
    st.transition = 'max-height .55s ease, opacity .45s ease, transform .55s ease, margin .55s ease, padding .55s ease';
    st.maxHeight = '0px'; st.opacity = '0'; st.transform = 'translateY(-24px) scale(.96)'; st.paddingTop = '0'; st.paddingBottom = '0'; st.marginBottom = (-gap) + 'px'; st.borderWidth = '0';
    showBar();
    setTimeout(function () { if (banner.parentNode) banner.parentNode.removeChild(banner); }, 650);
  }
  function onOut(e) { if (banner.contains(e.target) || bar.contains(e.target)) return; collapse(); }
  document.addEventListener('pointerdown', onOut, true);
  document.addEventListener('touchstart', onOut, true);
  document.addEventListener('mousedown', onOut, true);
})();

/* openingLink: کلیک روی بنر (جز دکمه‌ها و لینک‌ها) صفحهٔ افتتاح را باز می‌کند */
(function () {
  var b = document.querySelector('.soon-banner:not(.op-hero)'); if (!b) return;
  b.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('a,button')) return;
    window.location.href = 'opening.html';
  });
})();

/* pawDeco: چند پنجهٔ تصادفی (پررنگ و کم‌رنگ) داخل باکس‌های سفید */
(function () {
  var cards = document.querySelectorAll('.card,.panel');
  var PAW = '<ellipse cx="12" cy="16" rx="5.2" ry="4.2"/><circle cx="5" cy="11" r="2.3"/><circle cx="9.5" cy="6" r="2.3"/><circle cx="14.5" cy="6" r="2.3"/><circle cx="19" cy="11" r="2.3"/>';
  var COLORS = ['#6d28d9', '#7c3aed', '#1f2937', '#64748b', '#be185d', '#3b82f6'];
  function r(a, b) { return a + Math.random() * (b - a); }
  for (var i = 0; i < cards.length; i++) {
    var cd = cards[i];
    if (cd.matches && cd.matches('.topbar,.soon-banner,.gallery-card')) continue;
    var h = cd.offsetHeight || 200, n = Math.max(5, Math.min(9, Math.round(h / 140) + 2));
    for (var k = 0; k < n; k++) {
      var w = Math.round(r(20, 46)), o1 = r(0.04, 0.12), o2 = o1 + r(0.08, 0.2);
      var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); s.setAttribute('class', 'paw-deco'); s.setAttribute('focusable', 'false');
      s.innerHTML = PAW;
      s.style.fill = COLORS[Math.floor(Math.random() * COLORS.length)];
      s.style.width = w + 'px';
      s.style.top = r(2, 88) + '%'; s.style.left = r(2, 90) + '%';
      s.style.transform = 'rotate(' + Math.round(r(-40, 40)) + 'deg)';
      s.style.setProperty('--o1', o1.toFixed(2)); s.style.setProperty('--o2', o2.toFixed(2));
      s.style.setProperty('--d', r(4, 9).toFixed(1) + 's'); s.style.setProperty('--dl', (-r(0, 6)).toFixed(1) + 's');
      cd.insertBefore(s, cd.firstChild);
    }
  }
})();
