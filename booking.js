/* نوبت‌دهی نمایشی: فقط ظاهر است؛ هیچ داده‌ای ذخیره یا ارسال نمی‌شود. */
(function () {
  var root = document.getElementById('bk'); if (!root) return;
  var SERVICES = [{ id: 'visit', name: 'ویزیت', min: 30 }, { id: 'groom', name: 'گرومینگ', min: 60 }];
  var OPEN = 10 * 60, CLOSE = 22 * 60, DAYS = 7;
  var st = { svc: SERVICES[0], day: 0, slot: null };
  var fa = function (n) { return Number(n).toLocaleString('fa-IR', { useGrouping: false }); };
  var dayFmt = new Intl.DateTimeFormat('fa-IR-u-ca-persian', { weekday: 'long', day: 'numeric', month: 'long' });
  var wdFmt = new Intl.DateTimeFormat('fa-IR-u-ca-persian', { weekday: 'short' });
  var dnFmt = new Intl.DateTimeFormat('fa-IR-u-ca-persian', { day: 'numeric', month: 'short' });
  function dateOf(i) { var d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + i); return d; }
  function fd(str) { return String(str).replace(/[0-9]/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'.charAt(d); }); }
  function hm(m) { return fd(String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0')); }
  function taken(i, m) { var k = Math.floor(m / 30), h = ((i + 1) * 17 + k * 29 + (st.svc.id === 'groom' ? 11 : 5)) * 37 % 10; return h < 3; } // نمایشی
  function el(t, c, txt) { var e = document.createElement(t); if (c) e.className = c; if (txt != null) e.textContent = txt; return e; }

  var svcBox = document.getElementById('bkSvc'), dayBox = document.getElementById('bkDays'),
      slotBox = document.getElementById('bkSlots'), sum = document.getElementById('bkSum'),
      form = document.getElementById('bkForm'), msg = document.getElementById('bkMsg');

  function drawSvc() {
    svcBox.innerHTML = '';
    SERVICES.forEach(function (s) {
      var b = el('button', 'bk-chip' + (s === st.svc ? ' on' : ''), s.name + ' · ' + fa(s.min) + ' دقیقه');
      b.type = 'button'; b.setAttribute('aria-pressed', s === st.svc);
      b.onclick = function () { st.svc = s; st.slot = null; drawAll(); };
      svcBox.appendChild(b);
    });
  }
  function drawDays() {
    dayBox.innerHTML = '';
    for (var i = 0; i < DAYS; i++) (function (i) {
      var d = dateOf(i), b = el('button', 'bk-day' + (i === st.day ? ' on' : ''));
      b.type = 'button'; b.setAttribute('aria-pressed', i === st.day);
      b.appendChild(el('span', 'bk-wd', i === 0 ? 'امروز' : wdFmt.format(d)));
      b.appendChild(el('span', 'bk-dn', dnFmt.format(d)));
      b.onclick = function () { st.day = i; st.slot = null; drawAll(); };
      dayBox.appendChild(b);
    })(i);
  }
  function drawSlots() {
    slotBox.innerHTML = '';
    var now = new Date(), nowM = now.getHours() * 60 + now.getMinutes();
    for (var m = OPEN; m + st.svc.min <= CLOSE; m += st.svc.min) (function (m) {
      var past = st.day === 0 && m <= nowM, isT = past || taken(st.day, m);
      var b = el('button', 'bk-slot' + (isT ? ' off' : '') + (st.slot === m ? ' on' : ''), hm(m));
      b.type = 'button'; b.disabled = isT; b.setAttribute('aria-pressed', st.slot === m);
      if (isT) b.title = past ? 'گذشته' : 'پر شده';
      b.onclick = function () { st.slot = m; drawAll(); };
      slotBox.appendChild(b);
    })(m);
  }
  function drawSum() {
    if (st.slot == null) { sum.textContent = 'یک ساعت انتخاب کنید.'; form.hidden = true; return; }
    sum.textContent = st.svc.name + ' · ' + dayFmt.format(dateOf(st.day)) + ' · ساعت ' + hm(st.slot);
    form.hidden = false;
  }
  function drawAll() { drawSvc(); drawDays(); drawSlots(); drawSum(); msg.hidden = true; }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    msg.hidden = false;
    msg.textContent = 'این بخش فعلاً نمایشی است و نوبتی ثبت نشد. برای گرفتن نوبت با کلینیک تماس بگیرید یا در اینستاگرام پیام بدهید.';
    msg.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  });
  drawAll();
})();
