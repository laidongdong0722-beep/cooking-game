let audio,
  master,
  noiseBuffer,
  muted = false,
  loop;
const mute = document.querySelector("#mute");
function unlock() {
  if (!window.AudioContext) return;
  if (!audio) {
    audio = new AudioContext();
    master = audio.createGain();
    master.gain.value = muted ? 0 : 0.46;
    master.connect(audio.destination);
    noiseBuffer = audio.createBuffer(1, audio.sampleRate * 2, audio.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  if (audio.state === "suspended") audio.resume();
}
mute.onclick = () => {
  muted = !muted;
  unlock();
  mute.textContent = muted ? "声音关" : "声音开";
  master?.gain.setTargetAtTime(muted ? 0 : 0.46, audio.currentTime, 0.023);
};
function voice(noise, hz) {
  const gain = audio.createGain(),
    source = noise ? audio.createBufferSource() : audio.createOscillator();
  gain.gain.value = 0;
  gain.connect(master);
  const filter = noise ? audio.createBiquadFilter() : source;
  if (noise) {
    source.buffer = noiseBuffer;
    source.loop = true;
    filter.type = "bandpass";
    source.connect(filter);
  }
  filter.frequency.value = hz;
  filter.connect(gain);
  source.start();
  return { source, gain: gain.gain, freq: filter.frequency };
}
function sound(name, combo = 0) {
  if (!audio) return;
  const pitch = 1 + 0.045 * Math.min(combo, 10);
  const profiles = {
    crack: [720, 63, 0.11, 4200],
    wash: [410, 1140, 0.19, 1900],
    hit: [148, 47, 0.23, 360],
    cut: [410 * pitch, 159 * pitch, 0.093, 1060 * pitch],
    dig: [240, 960, 0.15, 710],
    cook: [156, 358, 0.32, 2500],
    end: [175, 42, 0.36, 470],
    scrape: [640 * pitch, 1420 * pitch, 0.08, 2800],
    splash: [310, 880, 0.21, 1450],
    bellows: [190, 110, 0.22, 620],
    tie: [520 * pitch, 260 * pitch, 0.09, 1300],
  };
  const [from, to, duration, band] = profiles[name],
    now = audio.currentTime;
  for (const noise of [true, false]) {
    const v = voice(noise, noise ? band : from);
    v.freq.exponentialRampToValueAtTime(
      noise ? band * 0.36 : to,
      now + duration,
    );
    v.gain.linearRampToValueAtTime(
      noise ? 0.72 : name === "cook" ? 0.065 : 0.35,
      now + 0.006,
    );
    v.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    v.source.stop(now + duration + 0.01);
  }
}
function stopLoops() {
  if (!loop) return;
  loop.gain.setTargetAtTime(0, audio.currentTime, 0.022);
  loop.source.stop(audio.currentTime + 0.13);
  loop = null;
}
function loopSound(kind) {
  stopLoops();
  if (!audio) return;
  loop = voice(kind === "sizzle", kind === "sizzle" ? 1800 : 72);
  loop.gain.setTargetAtTime(0.13, audio.currentTime, 0.05);
}
function modulate(hz, volume) {
  if (!loop) return;
  loop.freq.setTargetAtTime(hz, audio.currentTime, 0.04);
  loop.gain.setTargetAtTime(volume, audio.currentTime, 0.04);
}
