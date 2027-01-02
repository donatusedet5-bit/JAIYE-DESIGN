(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // home card: play the app video while it is on screen
  document.querySelectorAll('video[data-loop]').forEach((v) => {
    if (still || !('IntersectionObserver' in window) || (navigator.connection && navigator.connection.saveData)) return;
    v.addEventListener('playing', () => v.classList.add('on'));
    new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { if (!v.src) v.src = v.dataset.loop; v.play().catch(() => {}); } else v.pause();
    }), { threshold: .35 }).observe(v);
  });
  // the film: one press starts it from the top, with sound
  document.querySelectorAll('[data-film]').forEach((w) => { const v = w.querySelector('video'), l = w.querySelector('.cv-v'), b = w.querySelector('button');
    b.addEventListener('click', () => { v.src = v.dataset.src; v.controls = true; w.classList.add('on'); if (l) { l.pause(); l.remove(); } v.play().catch(() => {}); v.focus({ preventScroll: true }); }); });
  const d = document.querySelector('[data-demo]'); if (!d) return;
  const f = d.querySelector('iframe'), cap = d.querySelector('[data-cap]'), note = d.querySelector('[data-note]'), pb = d.querySelector('[data-pause]'), bs = [...d.querySelectorAll('[data-flow]')];
  let flow = null, dur = {}, on = false, seen = false, ready = false, user = false, bar = null, ct = 0;
  const send = (m) => f.contentWindow.postMessage(m, location.origin);
  const say = (t) => { clearTimeout(ct); cap.classList.add('out'); ct = setTimeout(() => { cap.textContent = t; cap.classList.remove('out'); }, 130); };
  const mark = (k) => bs.forEach((b) => { const x = b.dataset.flow === k; b.setAttribute('aria-pressed', x); const i = b.querySelector('i'); i.getAnimations().forEach((a) => a.cancel());
    if (x && on && !still) bar = i.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: dur[k] || 20000, fill: 'forwards' }); });
  const set = (v, t) => { on = v; pb.textContent = v ? 'Pause' : 'Play'; note.textContent = t; };
  const go = (k) => { user = false; set(true, 'Playing by itself. Tap the phone to take over.'); send({ play: k }); };
  const halt = (t) => { set(false, t); send({ stop: 1 }); mark(flow); };
  addEventListener('message', (e) => { if (e.origin !== location.origin || !e.data || !e.data.everturn) return; const m = e.data;
    if (m.ready && !ready) { dur = m.dur; ready = true; if (still) set(false, 'Tap the phone to use the app, or press Play.'); else if (seen) go('join'); }
    if (m.flow) { flow = m.flow; mark(flow); }
    if (m.say) say(m.say);
    if (m.user && (on || !user)) { user = true; set(false, 'You’re in control. Press Play to watch again.'); mark(flow); say('Your turn. Tap around.'); } });
  bs.forEach((b) => b.addEventListener('click', () => go(b.dataset.flow)));
  pb.addEventListener('click', () => on ? halt('Paused. Tap the phone to use it yourself.') : go(flow || 'join'));
  new IntersectionObserver((es) => es.forEach((e) => { const was = seen; seen = e.isIntersecting; if (!ready || still || user) return; if (seen && !was && (!flow || d.dataset.off)) { delete d.dataset.off; go(flow || 'join'); } else if (!seen && on) { d.dataset.off = 1; halt('Paused.'); } }), { threshold: .25 }).observe(d);
  // the frame may have finished loading before this script ran
  send({ hi: 1 });
})();
