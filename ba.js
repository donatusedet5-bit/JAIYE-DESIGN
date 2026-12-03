/* Before / after compare: a native range input drives the split, so it works with mouse, touch and keyboard. */
document.querySelectorAll('.ba').forEach((ba) => {
  const r = ba.querySelector('.ba-r');
  if (!r) return;
  const set = () => ba.style.setProperty('--p', r.value + '%');
  r.addEventListener('input', set);
  set();
});
