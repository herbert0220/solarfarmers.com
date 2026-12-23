(() => {
  const gallery = document.querySelector('.binbin-gallery');
  if (!gallery) return;
  const slides = [...gallery.querySelectorAll('.binbin-slide')];
  if (slides.length < 2) return;
  const controls = gallery.querySelector('.binbin-controls');
  const status = gallery.querySelector('.binbin-status');
  const pause = gallery.querySelector('.binbin-pause');
  const count = gallery.querySelector('.binbin-count');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let active = 0, timer, paused = reduced.matches, hovered = false, inView = true;
  const sync = () => {
    clearInterval(timer);
    pause.textContent = paused ? '播放' : '暫停';
    pause.setAttribute('aria-label', paused ? '開始自動輪播' : '暫停自動輪播');
    if (!paused && !hovered && inView && !document.hidden) {
      timer = setInterval(() => show(active + 1), 2000);
    }
  };
  function show(index) {
    active = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      slide.classList.toggle('is-active', i === active);
      slide.setAttribute('aria-hidden', String(i !== active));
    });
    count.textContent = `${active + 1} / ${slides.length}`;
  }
  function manual(index) { show(index); sync(); }
  gallery.querySelector('.binbin-prev').addEventListener('click', () => manual(active - 1));
  gallery.querySelector('.binbin-next').addEventListener('click', () => manual(active + 1));
  pause.addEventListener('click', () => { paused = !paused; sync(); });
  gallery.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { hovered = true; sync(); } });
  gallery.addEventListener('pointerleave', () => { hovered = false; sync(); });
  gallery.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault(); manual(active + (e.key === 'ArrowLeft' ? -1 : 1));
    }
  });
  document.addEventListener('visibilitychange', sync);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; sync(); }, {threshold: .1}).observe(gallery);
  }
  reduced.addEventListener?.('change', e => { paused = e.matches; sync(); });
  controls.hidden = status.hidden = false;
  show(0);
  sync();
})();
