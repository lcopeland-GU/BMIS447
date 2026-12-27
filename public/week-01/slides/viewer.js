// ---------- Slide viewer: Previous and Next buttons, or the arrow keys when the viewer has focus ----------
document.querySelectorAll('[data-deck]').forEach(el => {
  const imgs = [...el.querySelectorAll('.view img')], [prev, next] = el.querySelectorAll('[data-go]');
  let at = 0;
  const go = step => {
    const to = Math.min(imgs.length - 1, Math.max(0, at + step));
    if (to === at) return;
    imgs[at].hidden = true; imgs[at = to].hidden = false;
    if (imgs[at + 1]) imgs[at + 1].loading = 'eager';
    prev.disabled = !at; next.disabled = at === imgs.length - 1;
    el.querySelector('[aria-live]').textContent = `Slide ${at + 1} of ${imgs.length}`;
    el.querySelector('[data-full]').href = imgs[at].src;
  };
  el.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) go(+b.dataset.go); });
  el.addEventListener('keydown', e => { const s = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (s) { e.preventDefault(); go(s); } });
});
