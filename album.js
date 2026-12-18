/* آلبوم: نمایش بزرگ تصویر با لمس */
(function () {
  var box = document.getElementById('alBox'); if (!box) return;
  var img = document.getElementById('alImg'), x = document.getElementById('alX'), last = null;
  function open(b) { last = b; img.src = b.getAttribute('data-full'); img.alt = b.getAttribute('data-alt') || ''; box.hidden = false; document.body.style.overflow = 'hidden'; x.focus(); }
  function close() { box.hidden = true; img.removeAttribute('src'); document.body.style.overflow = ''; if (last) last.focus(); }
  document.querySelectorAll('.al-btn').forEach(function (b) { b.addEventListener('click', function () { open(b); }); });
  x.addEventListener('click', close);
  box.addEventListener('click', function (e) { if (e.target === box) close(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !box.hidden) close(); });
})();
