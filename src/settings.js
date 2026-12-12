const key = 'ecos:settings';

function readSettings() {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? {};
  } catch {
    return {};
  }
}

export function bindSettings(audio) {
  const soundBtn = document.getElementById('btn-sound');
  const sound = document.getElementById('sound');
  const speed = document.getElementById('speed');
  const motion = document.getElementById('motion');
  const fps = document.getElementById('fps');
  const full = document.getElementById('btn-full');
  full.hidden = !document.fullscreenEnabled;
  full.onclick = () => document.fullscreenElement
    ? document.exitFullscreen() : document.documentElement.requestFullscreen();

  const saved = readSettings();
  motion.checked = saved.motion ?? matchMedia('(prefers-reduced-motion: reduce)').matches;
  sound.checked = saved.sound ?? true;
  if (['60', '30'].includes(saved.fps)) fps.value = saved.fps;
  if (['0', '1', '3'].includes(saved.speed)) speed.value = saved.speed;

  function update() {
    document.body.classList.toggle('reduced', motion.checked);
    soundBtn.classList.toggle('muted', !sound.checked);
    soundBtn.setAttribute('aria-label', sound.checked ? 'Mute sound' : 'Enable sound');
    audio.setMuted(!sound.checked);
    try {
      localStorage.setItem(key, JSON.stringify({
        motion: motion.checked, sound: sound.checked, fps: fps.value, speed: speed.value,
      }));
    } catch { /* The controls still work for this session. */ }
  }
  update();
  document.getElementById('options').onchange = update;
  soundBtn.onclick = () => { sound.checked = !sound.checked; update(); };
  return {
    get frameLimit() { return Number(fps.value); },
    get reducedMotion() { return motion.checked; },
  };
}
