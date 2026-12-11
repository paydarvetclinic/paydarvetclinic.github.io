(function () {
  // تشخیص پشتیبانی gap در flex (آیپدهای قدیمی ندارند): کلاس no-flex-gap برای جایگزین با margin
  try {
    var f = document.createElement('div');
    f.style.display = 'flex'; f.style.flexDirection = 'column'; f.style.gap = '1px';
    f.appendChild(document.createElement('div')); f.appendChild(document.createElement('div'));
    document.documentElement.appendChild(f);
    var ok = f.scrollHeight === 1;
    document.documentElement.removeChild(f);
    if (!ok) document.documentElement.className += ' no-flex-gap';
  } catch (e) {}
})();
(function () {
  'use strict';

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- کپی آیدی (واتساپ) ---------- */
  Array.prototype.forEach.call(document.querySelectorAll('[data-copy]'), function (a) {
    var idEl = a.querySelector('.id');
    var orig = idEl ? idEl.textContent : '';
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var txt = a.getAttribute('data-copy');
      var done = function () {
        if (!idEl) return;
        idEl.textContent = 'کپی شد ✓';
        setTimeout(function () { idEl.textContent = orig; }, 1800);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(done, function () { fallback(txt, done); });
      } else { fallback(txt, done); }
    });
  });
  function fallback(txt, done) {
    var ta = document.createElement('textarea');
    ta.value = txt; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); done(); } catch (e) {}
    document.body.removeChild(ta);
  }

  /* ---------- سربرگ: هنگام اسکرول کمرنگ‌تر و جمع‌تر می‌شود ---------- */
  (function () {
    var bar = document.querySelector('.topbar');
    if (!bar) return;
    var compact = false, fullH = 0, ticking = false;
    var measure = function () {
      var was = bar.classList.contains('compact');
      bar.classList.remove('compact');
      bar.style.marginBottom = '0px';
      fullH = bar.offsetHeight;
      if (was) apply(true);
    };
    var apply = function (on) {
      compact = on;
      bar.classList.toggle('compact', on);
      // ارتفاع صفحه ثابت می‌ماند تا محتوا نپرد
      bar.style.marginBottom = on ? Math.max(0, fullH - bar.offsetHeight) + 'px' : '0px';
    };
    var onScroll = function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        ticking = false;
        var y = window.pageYOffset || document.documentElement.scrollTop;
        if (!compact && y > 70) apply(true);
        else if (compact && y < 12) apply(false);
      });
    };
    measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', measure);
    window.addEventListener('load', measure);
    onScroll();
  })();

  /* ---------- دکمهٔ «راهنمایی یا مشاوره»: وقتی پاورقی دیده شود کنار می‌رود ---------- */
  (function () {
    var fab = document.querySelector('.fab');
    var foot = document.querySelector('.site-footer');
    if (!fab) return;
    // اول ۵ ثانیه باز است، بعد کوچک می‌شود؛ لمسِ حالت کوچک دوباره بازش می‌کند
    var t;
    function shrink() { clearTimeout(t); t = setTimeout(function () { fab.classList.add('mini'); }, 5000); }
    fab.addEventListener('click', function (e) {
      if (fab.classList.contains('mini')) { e.preventDefault(); fab.classList.remove('mini'); shrink(); }
    });
    shrink();
    if (!foot || !('IntersectionObserver' in window)) return;
    new IntersectionObserver(function (e) {
      fab.classList.toggle('away', e[0].isIntersecting);
    }, { threshold: 0.05 }).observe(foot);
  })();

  /* ---------- نوار تاریخ، ساعت و شعار روز ----------
     سه مورد پشت‌سرهم روی یک ریل کنار هم‌اند. هر مورد وسط نوار مکث می‌کند و بعد ریل
     آرام به راست می‌رود: مورد قبلی از راست بیرون می‌رود و همان لحظه بعدی از چپ می‌آید،
     پس هیچ لحظه‌ای نوار خالی نیست. */
  var ticker = document.getElementById('ticker');
  if (ticker) {
    var track = document.getElementById('tickerTrack');
    var sr = document.getElementById('tickerSr');
    var tz = 'Asia/Tehran';
    var slogans = [
      "سلامت حیوان خانگی با مراقبت منظم شروع می‌شود.",
      "چکاپ دوره‌ای، پیشگیری را آسان‌تر می‌کند.",
      "واکسن به‌موقع، یکی از ساده‌ترین مراقبت‌ها است.",
      "معاینهٔ زودهنگام، درمان را ساده‌تر می‌کند.",
      "تغذیهٔ درست، پایهٔ سلامت حیوان خانگی است.",
      "حیوان شما حرف نمی‌زند؛ رفتارش را جدی بگیرید.",
      "بهداشت و نظافت، بخشی از سلامت است.",
      "هر حیوان، نیاز مراقبتی مخصوص خودش را دارد.",
      "پرنده‌ها هم به معاینهٔ منظم نیاز دارند.",
      "پیگیری بعد از درمان، نیمی از درمان است."
    ];
    var SERVICES = 'داخلی دام کوچک · جراحی · گرومینگ · پت‌شاپ · پرندگان';
    var dateFmt = null, timeFmt = null;
    try {
      dateFmt = new Intl.DateTimeFormat('fa-IR-u-ca-persian', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: tz });
      timeFmt = new Intl.DateTimeFormat('fa-IR', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false, timeZone: tz });
    } catch (e) {}

    var part = function (parts, type) {
      for (var i = 0; i < parts.length; i++) if (parts[i].type === type) return parts[i].value;
      return '';
    };
    var sloganOfToday = function () {
      var day;
      try {
        day = Math.floor(Date.parse(new Date().toLocaleDateString('en-CA', { timeZone: tz }) + 'T00:00:00Z') / 86400000);
      } catch (e) { day = Math.floor(Date.now() / 86400000); }
      return slogans[((day % slogans.length) + slogans.length) % slogans.length];
    };
    var dateText = function () {
      if (!dateFmt) return '';
      var now = new Date();
      var p = dateFmt.formatToParts(now);
      return '\u200Fامروز ' + [part(p, 'weekday'), part(p, 'day'), part(p, 'month'), part(p, 'year')].join(' ') + ' \u200F· ساعت ' + timeFmt.format(now);
    };

    // ترتیب نمایش: تاریخ و ساعت ← شعار ← خدمات
    var kinds = ['dt', 'quote', 'svc'];
    var make = function (kind) {
      var el = document.createElement('span');
      el.className = 'tk tk-' + kind;
      el.setAttribute('dir', 'rtl');
      el.setAttribute('data-kind', kind);
      return el;
    };
    // ریل (از چپ به راست): [نسخهٔ تکراری تاریخ] ‌ خدمات ‌ شعار ‌ تاریخ
    var order = ['dt', 'svc', 'quote', 'dt'];
    var els = order.map(make);
    els.forEach(function (el) { track.appendChild(el); });

    var fill = function () {
      var d = dateText(), q = sloganOfToday();
      els.forEach(function (el) {
        var k = el.getAttribute('data-kind');
        el.textContent = k === 'dt' ? d : (k === 'quote' ? q : SERVICES);
      });
      if (sr) sr.textContent = d + '. ' + q + '. ' + SERVICES;
    };
    fill();
    setInterval(fill, 1000);

    var HOLD = 4500, MOVE = 2600;
    var anim = null;
    var build = function () {
      if (anim) { anim.cancel(); anim = null; }
      var cw = ticker.clientWidth;
      // مقیاس هر مورد (متن بلند کمی کوچک می‌شود تا کامل جا شود)
      els.forEach(function (el) {
        el.style.transform = 'none';
        var w = el.offsetWidth;
        var k = Math.min(1, Math.max(0.78, (cw - 8) / w));
        el.style.transform = 'scale(' + k + ')';
      });
      var tx = function (el) { return cw / 2 - (el.offsetLeft + el.offsetWidth / 2); };
      // نقطه‌ها: تاریخ (راست‌ترین) ← شعار ← خدمات ← نسخهٔ تکراری تاریخ
      var P = [tx(els[3]), tx(els[2]), tx(els[1]), tx(els[0])];
      var T = 3 * (HOLD + MOVE);
      var at = function (ms) { return ms / T; };
      var f = function (x) { return 'translateX(' + x + 'px)'; };
      var ease = 'cubic-bezier(.45,0,.55,1)';
      var frames = [
        { transform: f(P[0]), offset: 0 },
        { transform: f(P[0]), offset: at(HOLD), easing: ease },
        { transform: f(P[1]), offset: at(HOLD + MOVE) },
        { transform: f(P[1]), offset: at(2 * HOLD + MOVE), easing: ease },
        { transform: f(P[2]), offset: at(2 * HOLD + 2 * MOVE) },
        { transform: f(P[2]), offset: at(3 * HOLD + 2 * MOVE), easing: ease },
        { transform: f(P[3]), offset: 1 }
      ];
      track.style.transform = f(P[0]);
      // پایان دور = همان نمای ابتدای دور (نسخهٔ تکراری)، پس تکرار بی‌پرش است
      anim = track.animate(frames, { duration: T, iterations: Infinity });
    };

    if (reduce || !track.animate) {
      ticker.classList.add('static');
      // بدون حرکت: سه مورد کنار هم، بدون نسخهٔ تکراری
      track.removeChild(els[0]);
      track.style.transform = 'none';
    } else {
      (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(build);
      var rt = null;
      window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(build, 200); });
    }
  }

  /* ---------- گالری: حرکت از راست به چپ، تصویر وسط واضح و بقیه مات ----------
     بدون اسکرول بومی (که در آیپد و iOS قدیمی ناپایدار است): تصویرها داخل یک ردیف‌اند و
     ردیف با transform جابه‌جا می‌شود. کشیدن با انگشت و ماوس هم با رویدادهای ساده کار می‌کند.
     ترتیب تصویرها برعکس می‌شود تا تصویر اول سمت راست باشد و حرکت به سمت چپ. */
  var gal = document.getElementById('galTrack');
  if (!gal) return;

  var orig = Array.prototype.slice.call(gal.querySelectorAll('.slide'));
  var N = orig.length;
  function cl(s) { var c = s.cloneNode(true); c.setAttribute('aria-hidden', 'true'); var im = c.querySelector('img'); if (im) im.removeAttribute('loading'); return c; }
  var slides = orig.map(cl).concat(orig, orig.map(cl));
  var inner = document.createElement('div');
  inner.className = 'gal-inner';
  for (var r = slides.length - 1; r >= 0; r--) inner.appendChild(slides[r]);
  gal.appendChild(inner);
  var dots = Array.prototype.slice.call(document.querySelectorAll('#galDots .gal-dot'));
  var next = document.getElementById('galNext');
  var prev = document.getElementById('galPrev');
  var active = 0;
  var timer = null;
  var resumeTimer = null;
  var cur = 0;              // جابه‌جایی فعلی ردیف (px)
  var dragging = false;

  function setX(x, animate) {
    cur = x;
    var d = animate && !reduce ? '.5s' : '0s';
    inner.style.webkitTransitionDuration = d;
    inner.style.transitionDuration = d;
    var t = 'translate3d(' + x + 'px,0,0)';
    inner.style.webkitTransform = t;
    inner.style.transform = t;
  }

  function xFor(i) {
    var el = slides[i];
    return Math.round(gal.clientWidth / 2 - (el.offsetLeft + el.offsetWidth / 2));
  }

  function setActive(i) {
    active = i;
    var di = ((i % N) + N) % N;
    for (var k = 0; k < slides.length; k++) {
      if (k === i) slides[k].classList.add('is-active'); else slides[k].classList.remove('is-active');
    }
    for (var d = 0; d < dots.length; d++) {
      var on = d === di;
      if (on) dots[d].classList.add('on'); else dots[d].classList.remove('on');
      dots[d].setAttribute('aria-current', on ? 'true' : 'false');
    }
  }

  function nearestTo(x) {
    var best = 0, bestD = 1e9;
    for (var k = 0; k < slides.length; k++) {
      var d = Math.abs(xFor(k) - x);
      if (d < bestD) { bestD = d; best = k; }
    }
    return best;
  }

  var recTimer = null;
  function recenter() {
    if (dragging) return;
    if (active >= 2 * N) { setActive(active - N); setX(xFor(active), false); }
    else if (active < N) { setActive(active + N); setX(xFor(active), false); }
  }
  function goTo(i, animate) {
    i = Math.max(0, Math.min(slides.length - 1, i));
    setActive(i);
    setX(xFor(i), animate !== false);
    clearTimeout(recTimer);
    recTimer = setTimeout(recenter, animate !== false && !reduce ? 560 : 0);
  }

  // عرض هر اسلاید و کل ردیف را از نسبت تصویر حساب می‌کنیم (مرورگر قدیمی عرض صفر نمی‌دهد)
  function sizeSlides() {
    var total = 0;
    for (var k = 0; k < slides.length; k++) {
      var im = slides[k].querySelector('img');
      var iw = im ? parseInt(im.getAttribute('width'), 10) : 0;
      var ih = im ? parseInt(im.getAttribute('height'), 10) : 0;
      var sh = slides[k].offsetHeight;
      if (iw && ih && sh) slides[k].style.width = Math.round(sh * iw / ih) + 'px';
      var cs = window.getComputedStyle ? getComputedStyle(slides[k]) : null;
      var mr = cs ? (parseFloat(cs.marginLeft) || 0) + (parseFloat(cs.marginRight) || 0) : 10;
      total += slides[k].offsetWidth + mr;
    }
    inner.style.width = total + 'px';
  }

  function step(dir) { goTo(active + dir); }

  function start() {
    if (reduce || timer) return;
    timer = setInterval(function () { step(1); }, 3500);
  }
  function stop() {
    clearInterval(timer);
    timer = null;
  }
  function pause() {
    stop();
    clearTimeout(resumeTimer);
    resumeTimer = setTimeout(start, 7000);
  }

  if (next) next.addEventListener('click', function () { pause(); step(1); });
  if (prev) prev.addEventListener('click', function () { pause(); step(-1); });
  dots.forEach(function (d, i) { d.addEventListener('click', function () { pause(); var cur0 = ((active % N) + N) % N; goTo(active + (i - cur0)); }); });

  // کشیدن با انگشت یا ماوس
  var sx = 0, sy = 0, sx0 = 0, moved = false, decided = false, horiz = false;
  function pt(e) { return e.touches && e.touches.length ? e.touches[0] : (e.changedTouches && e.changedTouches.length ? e.changedTouches[0] : e); }
  function down(e) {
    var p = pt(e);
    sx = p.clientX; sy = p.clientY; sx0 = cur; moved = false; decided = false; horiz = false; dragging = true;
    pause();
    inner.style.webkitTransitionDuration = '0s'; inner.style.transitionDuration = '0s';
  }
  function move(e) {
    if (!dragging) return;
    var p = pt(e), dx = p.clientX - sx, dy = p.clientY - sy;
    if (!decided && (Math.abs(dx) > 6 || Math.abs(dy) > 6)) { decided = true; horiz = Math.abs(dx) > Math.abs(dy); }
    if (decided && horiz) {
      moved = true;
      if (e.cancelable) e.preventDefault();
      setX(sx0 + dx, false);
      var n = nearestTo(cur);
      if (n !== active) setActive(n);
    }
  }
  function up(e) {
    if (!dragging) return;
    dragging = false;
    if (!moved) return;
    var p = pt(e), dx = p.clientX - sx;
    var n = nearestTo(cur);
    if (n === active && Math.abs(dx) > 40) n = active + (dx > 0 ? 1 : -1);
    goTo(n);
  }
  gal.addEventListener('touchstart', down, false);
  gal.addEventListener('touchmove', move, false);
  gal.addEventListener('touchend', up, false);
  gal.addEventListener('touchcancel', up, false);
  gal.addEventListener('mousedown', function (e) { down(e); });
  document.addEventListener('mousemove', move, false);
  document.addEventListener('mouseup', up, false);
  gal.addEventListener('keydown', function (e) {
    var k = e.key || e.keyCode;
    if (k === 'ArrowLeft' || k === 37) { pause(); step(1); e.preventDefault(); }
    if (k === 'ArrowRight' || k === 39) { pause(); step(-1); e.preventDefault(); }
  });
  document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else start(); });

  slides.forEach(function (s, i) {
    s.addEventListener('click', function () { if (!moved && i !== active) { pause(); goTo(i); } });
  });

  function relayout() { sizeSlides(); goTo(active, false); }
  sizeSlides();
  setActive(N);
  goTo(N, false);
  window.addEventListener('load', relayout);
  window.addEventListener('resize', relayout);
  window.addEventListener('orientationchange', function () { setTimeout(relayout, 250); });
  slides.forEach(function (s) {
    var im = s.querySelector('img');
    if (im && !im.complete) im.addEventListener('load', relayout);
  });
  start();
})();
