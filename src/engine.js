class TimeClock {
  constructor() {
    this.reset();
  }
  reset() {
    this.timeScale = 1;
    this.stop = this.slow = 0;
  }
  hitstop(seconds) {
    this.stop = Math.max(this.stop, seconds);
  }
  slowMo(scale = 0.26) {
    this.timeScale = scale;
    this.slow = 0.35;
  }
  tick(real) {
    const frozen = Math.min(real, this.stop);
    this.stop -= frozen;
    const scaled = Math.max(0, Math.min(real, this.slow) - frozen);
    const dt = real - frozen - scaled * (1 - this.timeScale);
    this.slow = Math.max(0, this.slow - real);
    if (this.slow < 1e-8) this.timeScale = 1;
    else if (this.slow < 0.06)
      this.timeScale = mix(this.timeScale, 1, 1 - this.slow / 0.06);
    return dt;
  }
}
class ComboSystem {
  constructor() {
    this.reset();
  }
  reset() {
    this.combo = this.maxCombo = 0;
  }
  hit() {
    this.maxCombo = Math.max(this.maxCombo, ++this.combo);
    return this.multiplier;
  }
  miss() {
    this.combo = 0;
  }
  get fever() {
    return this.combo >= 5;
  }
  get multiplier() {
    return 1 + Math.min(10, this.combo) * 0.05 + (this.fever ? 0.2 : 0);
  }
}
class MomentCards {
  constructor(key = "shanye-kitchen-moments-v1") {
    this.key = key;
    this.reset();
  }
  reset() {
    this.cards = [];
  }
  add(name) {
    if (!this.cards.includes(name)) this.cards.push(name);
  }
  save(rank, total) {
    let collection = {};
    try {
      const saved = JSON.parse(localStorage.getItem(this.key));
      if (saved && typeof saved === "object" && !Array.isArray(saved))
        collection = saved;
    } catch {}
    for (const name of this.cards) {
      if (!(collection[name]?.total >= total))
        collection[name] = { rank, total };
    }
    try {
      localStorage.setItem(this.key, JSON.stringify(collection));
    } catch {}
    return Object.keys(collection).length;
  }
}
const BakeCache = {
  createOffscreen(w, h, drawFn) {
    const surface = document.createElement("canvas");
    surface.width = w;
    surface.height = h;
    drawFn(surface.getContext("2d"), w, h);
    return surface;
  },
};
const clock = new TimeClock(),
  chain = new ComboSystem(),
  moments = new MomentCards();
