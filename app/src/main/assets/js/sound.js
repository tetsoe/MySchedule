// Sounds are generated with Web Audio, no files needed
let AC;

function nada(f, t = 0, d = .08, v = .12, tipe = 'triangle') {
  try {
    AC ||= new AudioContext();
    AC.resume();
    const o = AC.createOscillator(),
      g = AC.createGain(),
      s = AC.currentTime + t;
    o.type = tipe;
    o.frequency.value = f;
    g.gain.setValueAtTime(v, s);
    g.gain.exponentialRampToValueAtTime(.001, s + d);
    o.connect(g).connect(AC.destination);
    o.start(s);
    o.stop(s + d)
  } catch (e) {}
}
const pembuka = () => [523, 659, 784, 1047].forEach((f, i) => {
  nada(f, i * .16, .9, .22);
  nada(f / 2, i * .16, .9, .1, 'sine')
});