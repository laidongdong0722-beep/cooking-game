const R = RECIPE_PORK_BAMBOO,
  nav = document.querySelector("nav"),
  footer = document.querySelector("footer"),
  homeBtn = document.querySelector("#home");
var runState;
var currentDish = DISH_REGISTRY[0];
let freeze = 0,
  stage,
  level,
  time,
  shake,
  particles,
  message,
  keys = new Set();
function selectDish(dishId, startNow = false) {
  const found = DISH_REGISTRY.find((d) => d.id === dishId && d.unlocked);
  if (!found) return;
  currentDish = found;
  if (startNow) enter(1);
  else enter(0);
}
if (homeBtn) homeBtn.onclick = () => enter(0);
function enter(n) {
  if (typeof window !== "undefined" && window.Wash3D) window.Wash3D.stop();
  clock.reset();
  if (n <= 1) {
    chain.reset();
    moments.reset();
    runState = currentDish.init();
    if (currentDish.id === "pork-bamboo") runState.moment = moments.cards;
  }
  stopLoops();
  freeze = 0;
  level = n;
  time = shake = 0;
  particles = [];
  message = null;
  keys.clear();
  if (homeBtn) homeBtn.hidden = n === 0;
  if (n === 0) {
    stage = hallStage();
    const unlockedCount = DISH_REGISTRY.filter((d) => d.unlocked).length;
    nav.innerHTML =
      '<span class="on">十道名菜食谱</span><i></i><span>已解锁 ' +
      unlockedCount +
      "/10</span>";
    footer.textContent =
      "点击任意已解锁名菜开灶（10道小游戏全不重样）· 手机横屏体验更佳";
  } else {
    if (n === 5 && currentDish.id !== "pork-bamboo") {
      stage = dishResultStage(currentDish);
    } else {
      stage = currentDish.stages[n]();
    }
    nav.innerHTML = currentDish.stageNames
      .map(
        (t, i) =>
          '<span class="' +
          (n === i + 1 ? "on" : n > i + 1 ? "done" : "") +
          '">' +
          t +
          "</span>",
      )
      .join("<i></i>");
    footer.textContent = currentDish.tips[n] || "";
    if (n === 4 && currentDish.id === "pork-bamboo") loopSound("sizzle");
  }
}
function hud(...items) {
  box(0, 0, 900, 68, "#382116ee");
  box(0, 66, 900, 2, gold);
  items.forEach((v, i) =>
    label(v, (900 * (i + 0.5)) / items.length, 37, 22, cream),
  );
}
function flash(str, x = 450, y = 135) {
  message = { str, x, y, t: 0.8 };
}
function impact(power = 6) {
  freeze = 0.04;
  shake = power;
}
function bar(x, y, w, v, color, h = 13) {
  box(x, y, w, h, "#45271044", h / 2);
  box(x, y, w * clamp(v), h, color, h / 2);
}
function burst(x, y, kind, count = 15) {
  for (let i = 0; i < count; i++)
    particles.push({
      x,
      y,
      kind,
      vx: Math.random() * 400 - 200,
      vy: -90 - Math.random() * 225,
      t: 0.62,
    });
}
function effects(dt) {
  for (const p of [...particles]) {
    p.t -= dt;
    p.x += dt * p.vx;
    p.y += dt * p.vy;
    p.vy += dt * 960;
    if (p.kind === "pork" && p.y > 505 && p.vy > 0) {
      p.t = 0;
      burst(p.x, p.y, "water", 7);
      sound("wash");
      continue;
    }
    at(
      p.x,
      p.y,
      p.t * 10,
      () => {
        if (p.kind === "pork") pork(-20, -12, 40, 24);
        else if (p.kind === "dirt")
          shape("M-5 0L-2 -6L6 -3L4 4L-3 3Z", "#996137", ink, 1);
        else if (p.kind === "oil") line("M0 0L2 12", gold, 2);
        else oval(0, 0, 3, 6, p.kind === "water" ? "#e4fffd" : p.kind);
      },
      clamp(p.t * 8),
    );
  }
  particles = particles.filter((p) => p.t > 0);
  if (message && (message.t -= dt) > 0) {
    const { str, x, y, t } = message;
    const size =
      str.length * 23 + 36 > 860
        ? Math.max(14, Math.floor((860 - 36) / str.length))
        : 22;
    const w = Math.min(860, str.length * (size + 1) + 36);
    const cx = clamp(x, w / 2 + 12, 900 - w / 2 - 12);
    box(cx - w / 2, y + t * 30 - 22, w, 44, "#25382eea", 22);
    label(str, cx, y + t * 30, size, cream);
  }
}
let last = performance.now();
function frame(now) {
  const real = Math.max(0, (now - last) / 1000);
  const elapsed = Math.min(0.08, real);
  last = now;
  const dt = Math.max(0, Math.min(elapsed, clock.tick(real)) - freeze);
  freeze = Math.max(0, freeze - elapsed);
  time += dt;
  shake *= Math.exp(-13 * dt);
  stage.update?.(dt);
  c.setTransform(dpi, 0, 0, dpi, 0, 0);
  c.lineJoin = c.lineCap = "round";
  const cinematic = level && currentDish.id === "pork-bamboo";
  if (!cinematic) box(0, 0, 900, 600, wash(0, 600, "#f8eed6", "#efe0bc"));
  else if (shake > 0.01) box(0, 0, 900, 600, "#091417");
  at(shake * Math.cos(time * 155), shake * Math.sin(time * 117), 0, () => {
    stage.draw();
    effects(dt);
  });
  if (!cinematic) fade(0.07, () => box(0, 0, 900, 600, paper));
  if (time < 0.25 && !cinematic)
    fade(1 - time * 4, () => box(0, 0, 900, 600, ink));
  requestAnimationFrame(frame);
}
for (const type of ["down", "move", "up", "cancel", "lostpointercapture"]) {
  canvas.addEventListener(
    type === "lostpointercapture" ? type : "pointer" + type,
    (e) => {
      if (currentDish.id === "pork-bamboo" && e.isPrimary === false) return;
      if (type === "down") {
        unlock();
        canvas.setPointerCapture(e.pointerId);
      }
      const b = canvas.getBoundingClientRect();
      stage[type === "cancel" || type === "lostpointercapture" ? "up" : type]?.(
        ((e.clientX - b.left) * 900) / b.width,
        ((e.clientY - b.top) * 600) / b.height,
        e.pointerId,
      );
    },
  );
}
window.onkeydown = (e) => {
  if (
    ![
      "KeyA",
      "KeyD",
      "ArrowLeft",
      "ArrowRight",
      "Space",
      "KeyW",
      "ArrowUp",
      "Digit1",
      "Digit2",
      "Digit3",
      "Digit4",
    ].includes(e.code)
  )
    return;
  e.preventDefault();
  if (e.repeat) return;
  unlock();
  keys.add(e.code);
  if (e.code.startsWith("Digit")) stage.step?.(Number(e.code.slice(-1)));
  if (e.code === "Space") {
    unlock();
    stage.space?.();
  }
};
window.onkeyup = (e) => {
  if (keys.delete(e.code) && e.code === "Space") stage.releaseSpace?.();
};
window.onblur = () => {
  keys.clear();
  stage.blur?.();
};
enter(0);
requestAnimationFrame(frame);
