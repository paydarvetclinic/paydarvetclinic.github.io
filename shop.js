(function () {
  'use strict';
  var FA = '۰۱۲۳۴۵۶۷۸۹';
  function fa(n) { return String(n).replace(/\d/g, function (d) { return FA.charAt(d); }); }
  function norm(t) { return String(t || '').replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/[‌\s]+/g, ' ').toLowerCase().trim(); }
  var list = document.getElementById('plist'); if (!list) return;
  var items = Array.prototype.slice.call(list.querySelectorAll('.prod'));
  var empty = document.getElementById('pempty'), count = document.getElementById('fcount');
  var sCat = document.getElementById('fcat'), sBrand = document.getElementById('fbrand'), sAn = document.getElementById('fanimal'), q = document.getElementById('fq');

  /* ---------- لیست کشویی با جستجو ---------- */
  var openBox = null;
  function closeAll() { if (openBox) { openBox.classList.remove('open'); openBox.querySelector('.sd-btn').setAttribute('aria-expanded', 'false'); openBox = null; } }
  function enhance(sel) {
    var box = document.createElement('div'); box.className = 'sd-box';
    var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'sd-btn'; btn.setAttribute('aria-haspopup', 'listbox'); btn.setAttribute('aria-expanded', 'false');
    var lab = document.createElement('span'); lab.className = 'sd-label'; var chev = document.createElement('span'); chev.className = 'sd-chev'; chev.setAttribute('aria-hidden', 'true'); chev.textContent = '▾';
    btn.appendChild(lab); btn.appendChild(chev);
    var panel = document.createElement('div'); panel.className = 'sd-panel';
    var inp = document.createElement('input'); inp.type = 'search'; inp.className = 'sd-search'; inp.placeholder = 'جستجو…'; inp.setAttribute('aria-label', 'جستجو در گزینه‌ها'); inp.autocomplete = 'off';
    var ul = document.createElement('ul'); ul.className = 'sd-list'; ul.setAttribute('role', 'listbox');
    panel.appendChild(inp); panel.appendChild(ul);
    var opts = Array.prototype.slice.call(sel.options);
    function sync() { var o = sel.options[sel.selectedIndex]; lab.textContent = o ? o.textContent : ''; btn.classList.toggle('set', !!sel.value); }
    function fill(term) {
      ul.innerHTML = ''; var t = norm(term), n = 0;
      opts.forEach(function (o) {
        if (t && norm(o.textContent).indexOf(t) < 0) return;
        var li = document.createElement('li'); li.setAttribute('role', 'option'); li.textContent = o.textContent; li.setAttribute('data-v', o.value);
        if (o.value === sel.value) li.className = 'on';
        ul.appendChild(li); n++;
      });
      if (!n) { var e = document.createElement('li'); e.className = 'none'; e.textContent = 'موردی پیدا نشد'; ul.appendChild(e); }
    }
    btn.addEventListener('click', function (ev) {
      ev.stopPropagation();
      if (box.classList.contains('open')) { closeAll(); return; }
      closeAll(); fill(''); inp.value = ''; box.classList.add('open'); btn.setAttribute('aria-expanded', 'true'); openBox = box;
      if (opts.length > 6) setTimeout(function () { try { inp.focus(); } catch (e) {} }, 30);
    });
    panel.addEventListener('click', function (ev) { ev.stopPropagation(); });
    inp.addEventListener('input', function () { fill(inp.value); });
    ul.addEventListener('click', function (ev) {
      var li = ev.target.closest ? ev.target.closest('li[data-v]') : null; if (!li) return;
      sel.value = li.getAttribute('data-v'); sync(); closeAll();
      var e = document.createEvent('Event'); e.initEvent('change', true, true); sel.dispatchEvent(e);
    });
    sel.style.display = 'none'; sel.parentNode.appendChild(box); box.appendChild(btn); box.appendChild(panel);
    sel.addEventListener('change', sync); sync();
    sel.__sync = sync;
  }
  Array.prototype.forEach.call(document.querySelectorAll('select.sd'), enhance);
  document.addEventListener('click', closeAll);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeAll(); });

  /* ---------- فیلتر محصولات ---------- */
  function apply() {
    var c = sCat.value, b = sBrand.value, a = sAn.value, t = norm(q.value), n = 0;
    items.forEach(function (it) {
      var an = it.getAttribute('data-animal');
      var ok = (!c || it.getAttribute('data-cat') === c) && (!b || it.getAttribute('data-brand') === b) &&
        (!a || an === a || an.indexOf(a) >= 0) && (!t || norm(it.getAttribute('data-q')).indexOf(t) >= 0);
      it.hidden = !ok; if (ok) { n++; if (it.className.indexOf(' in') < 0) it.className += ' in'; }
    });
    empty.hidden = n > 0; count.textContent = fa(n) + ' محصول';
  }
  [sCat, sBrand, sAn].forEach(function (s) { s.addEventListener('change', apply); });
  q.addEventListener('input', apply);
  document.getElementById('freset').addEventListener('click', function () {
    [sCat, sBrand, sAn].forEach(function (s) { s.value = ''; if (s.__sync) s.__sync(); }); q.value = ''; apply();
  });
  apply();
})();
