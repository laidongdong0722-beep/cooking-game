function digStage() {
  const A = Cinema,
    holes = Array.from({ length: 9 }, (_, i) => ({
      x: 211 + (i % 3) * 239,
      y: 237 + Math.floor(i / 3) * 143,
      ready: (i % 2) * 0.65,
    }));
  let pull,
    fly,
    mouse,
    quality = 0;
  const tier = () => (pull.t >= 1.35 ? 4 : pull.t >= 0.68 ? 2 : 1);
  function bud(x, y, s) {
    at(
      x,
      y,
      0,
      () => {
        shape(
          "M-28 0Q-33 -41 12 -89Q9 -62 24 -37Q34 -16 28 0Z",
          gradient(c.createLinearGradient(-28, 0, 28, 0), [
            "#532c13",
            "#d39334",
            "#ffe597",
            "#86561c",
          ]),
          null,
        );
        for (let k = 0; k < 3; k++)
          at(
            0,
            -k * 18,
            0,
            () =>
              shape(
                "M-27 0Q-16 -7 22 -31Q20 -8 0 0Z",
                wash(-26, 29, "#54451c", "#db973c", "#74411a"),
                null,
              ),
            1 - k * 0.18,
          );
        line("M-9 -66L15 -93L10 -65", "#9eaa4f", 4);
      },
      s,
    );
  }
  function finish(bite) {
    const { hole } = pull,
      n = tier();
    hole.ready = time + 1.85;
    if (bite) {
      mouse = { ...hole, t: time };
      chain.miss();
      shake = 12;
      sound("hit");
      moments.add("贪心被鼠咬");
      flash("嗷呜！这一口归我了");
    } else {
      fly = { ...hole, t: time, n };
      sound("dig", chain.hit());
      quality += n * (n === 4 ? 100 : n === 2 ? 85 : 62);
      runState.bambooCount += n;
      runState.bambooQuality = quality / runState.bambooCount;
      flash("啵！  +" + n + " 份", hole.x, hole.y - 94);
      if (n === 4) moments.add("野生极品雪花");
    }
    pull = null;
  }
  return {
    down(x, y) {
      if (pull) return;
      const hole = holes.find(
        (h) => time >= h.ready && Math.hypot(x - h.x, y - h.y + 25) < 67,
      );
      if (hole) pull = { hole, t: 0, limit: 0.99 + Math.random() * 1.07 };
    },
    up() {
      if (pull) finish(false);
    },
    blur() {
      pull = null;
    },
    update(dt) {
      if (pull && (pull.t += dt) >= pull.limit) finish(true);
      if (time >= R.dig.duration) enter(4);
    },
    draw() {
      c.drawImage(A.grove, 0, 0);
      box(0, 158, 900, 442, wash(158, 442, "#091d1900", "#14211a", "#090e0c"));
      at(450, 105, 0, () => {
        shape(
          "M-75 -21L-57 39H57L75 -21Z",
          wash(-23, 64, "#dbb066", "#6a3818"),
          null,
        );
        for (let j = 0; j < 8; j++)
          line(
            "M" + (-72 + j * 2) + " " + (-14 + j * 7) + "h" + (144 - j * 4),
            "#342110",
            2,
          );
        for (let j = -6; j <= 6; j++)
          line("M" + j * 11 + " -20L" + j * 9 + " 37", "#e4b05d", 2);
        oval(0, -19, 74, 15, "#302113", "#dfb263", 3);
        for (let j = 0; j < Math.min(runState.bambooCount, 6); j++)
          A.shoot(j * 18 - 44, -20, j * 0.6, 0.5);
      });
      for (const h of holes) {
        const active = pull?.hole === h,
          t = active ? pull.t : 0;
        const x = h.x + Math.sin(time * 75) * t * t * 2,
          y = h.y;
        c.drawImage(A.soil, x - 100, y - 41);
        oval(x, y, 45, 14, "#100c09");
        if (time >= h.ready) bud(x, y, 0.59 + 0.63 * t);
        if (
          mouse &&
          mouse.x === h.x &&
          mouse.y === h.y &&
          time - mouse.t < 0.85
        ) {
          for (const d of [-1, 1]) oval(x + d * 25, y - 50, 11, 12, "#af8273");
          oval(
            x,
            y - 29,
            37,
            33,
            glow(x - 8, y - 35, 39, "#ae8661", "#352520"),
          );
          for (const d of [-1, 1]) {
            oval(x + d * 14, y - 36, 6, 7, "#080605");
            oval(x + d * 14 - 1, y - 39, 2, 2, cream);
            box(x + d * 5 - 4, y - 16, 8, 13, cream, 2);
          }
          oval(x, y - 21, 9, 6, "#251214");
        }
        if (active) {
          A.ring(x, y, 46, t / 2.06, t > 0.95 ? "#ff5138" : gold);
          label(tier() + " 倍", x, y + 25, 20, cream);
        }
      }
      if (fly && time - fly.t < 0.45) {
        const p = (time - fly.t) / 0.45;
        bud(
          mix(fly.x, 450, p),
          mix(fly.y, 90, p) - 80 * Math.sin(pi * p),
          (0.6 + fly.n * 0.22) * (1 - p * 0.65),
        );
      }
      A.header(
        "拔笋  /  " + Math.ceil(R.dig.duration - time) + " 秒",
        "已收 " + runState.bambooCount + " 份   ·   目标 " + R.dig.goal + " 份",
      );
      label(
        pull
          ? "警觉度  " +
              Math.min(99, Math.round((pull.t / 2.06) * 100)) +
              "%   ·   松手收笋"
          : "按住笋芽   1 → 2 → 4 份",
        450,
        576,
        19,
        pull?.t > 0.95 ? "#ff805e" : cream,
      );
    },
  };
}
