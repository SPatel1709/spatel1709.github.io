// Keep cards readable if motion, scripting or observation is unavailable.
export function initMotion() {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const glow = document.createElement('div');
  glow.className = 'pointer-light';
  glow.setAttribute('aria-hidden', 'true');
  document.body.append(glow);
  let frame = 0, active, x, y;
  function paint() {
    frame = 0;
    const next = document.elementFromPoint(x, y)?.closest('.terminal,.social');
    if (next !== active) {
      active?.classList.remove('pointed');
      active = next;
      active?.classList.add('pointed');
    }
    glow.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
    glow.classList.add('visible');
  }
  function schedule() {
    if (!frame && x != null) frame = requestAnimationFrame(paint);
  }
  function reset() {
    cancelAnimationFrame(frame);
    frame = 0;
    x = null;
    glow.classList.remove('visible');
    active?.classList.remove('pointed');
    active = null;
  }
  document.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || reduced.matches) return reset();
    x = event.clientX;
    y = event.clientY;
    schedule();
  }, {passive:true});
  document.documentElement.addEventListener('pointerleave', reset);
  window.addEventListener('blur', reset);
  reduced.addEventListener('change', reset);
  window.addEventListener('scroll', schedule, {passive:true});
  const output = document.getElementById("terminal-output");
  new MutationObserver(() => {
    if (reduced.matches || !output.animate) return;
    output.getAnimations().forEach(a => a.cancel());
    output.animate([{opacity:.55, transform:"translateY(6px)"}, {opacity:1, transform:"none"}], {duration:210, easing:"ease-out"});
  }).observe(output, {childList:true});
  if (reduced.matches || !window.IntersectionObserver || !Element.prototype.animate) return;
  const observer = new IntersectionObserver(entries => {
    let delay = 0;
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const card = entry.target;
      observer.unobserve(card);
      if (reduced.matches) continue;
      if (card.matches('.timeline-item')) {
        card.style.setProperty('--enter-delay', delay + 'ms');
        card.classList.add('entered');
        delay = Math.min(delay + 135, 270);
        continue;
      }
      if (card.matches(':focus-within, :hover')) continue;
      const animation = card.animate([
        {opacity: .35, transform:'translateY(16px)'},
        {opacity: 1, transform:'translateY(0)'}
      ], {duration: 390, delay, easing: 'cubic-bezier(.2,.75,.25,1)', fill:'backwards'});
      card.addEventListener('focusin', () => animation.finish(), {once:true});
      delay = Math.min(delay + 45, 180);
    }
  });
  document.querySelectorAll('.nav,.hero-content > *, .terminal-shell,.section-heading,.timeline-item,#stack,.preview-dock,.footer-inner').forEach(el => observer.observe(el));
}
