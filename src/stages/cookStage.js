function cookStage() {
  const A = Cinema,
    steps = R.cook.steps;
  let round = 0,
    t = 0,
    verdict = "",
    points = 0,
    perfect = 0;
  const duration = () => [2, 1.8, 1.65, 1.9, 1.55, 1.4][round];
  function tap() {
    if (verdict) return;
    const error = Math.abs(t - duration() / 2);
    if (error <= 0.075) {
      verdict = "完美顶点";
      clock.slowMo(0.25);
      points += 100;
      perfect++;
      chain.hit();
      if (perfect >= 3) moments.add("慢镜锅气宗师");
      burst(450, 206, "oil", 15);
      sound("cook");
    } else if (error <= 0.21) {
      verdict = "良好";
      points += 70;
      chain.hit();
      sound("cut");
    } else {
      verdict = t < duration() / 2 ? "太早了" : "漏拍";
      chain.miss();
      sound("hit");
      shake = 5;
    }
    runState.cookScore = Math.round(points / steps.length);
  }
  return {
    down: tap,
    space: tap,
    update(dt) {
      t += dt;
      if (!verdict && t > duration() / 2 + 0.21) tap();
      if (t >= duration()) {
        t = 0;
        verdict = "";
        if (++round === steps.length) enter(5);
      }
    },
    draw() {
      const p = t / duration(),
        h = 4 * p * (1 - p),
        z = clock.slow / 0.35;
      const miss = ["太早了", "漏拍"].includes(verdict);
      box(
        0,
        0,
        900,
        600,
        glow(450, 525, 570, "#ff9427", "#65260d", "#190f0b", "#060909"),
      );
      at(
        450,
        300,
        0,
        () => {
          c.translate(-450, -300);
          for (let i = 0; i < 54; i++) {
            const v = (time * 207 + i * 91) % 350;
            oval(450 + Math.sin(i * 62) * 321, 608 - v, 1, 3, "#ffac52ab");
          }
          shape(
            "M107 422Q450 781 793 422Z",
            wash(419, 185, "#72645a", "#100f0f", "#241410", "#ffa343"),
            null,
          );
          oval(
            450,
            416,
            343,
            94,
            wash(
              320,
              189,
              "#191617",
              "#47403a",
              "#171516",
              "#080807",
              "#51453b",
            ),
            "#978e80",
            3,
          );
          for (let i = 0; i < 9; i++)
            oval(450, 432, 242 + i * 9, 45 + i * 4, null, "#cda78219", 1);
          A.steam(450, 422);
          if (miss) A.steam(708, 403);
          line("M140 177H760", "#ffcd6999", 1);
          label("顶点", 790, 177, 17, gold);
          for (let i = 0; i < 20; i++) {
            const a = i * 2.4,
              u =
                450 +
                Math.sin(a) * (127 + 65 * h) +
                (miss ? Math.sign(Math.sin(a)) * 105 * p : 0);
            const v = 429 - 252 * h + Math.cos(a * 4) * (20 + 23 * h);
            if (z && i % 4 === 0)
              line("M" + u + " " + v + "q-4 40 24 99", "#ffc76eab", 1.2);
            if (i % 2) A.slice(u, v, a + p * 4, 0.94, (round + p) / 6);
            else if (round) A.shoot(u, v, a - p * 5, 0.91);
            if (round === 2 && verdict && !miss && i < 4)
              line(
                "M" + (410 + i * 19) + " 108Q423 142 " + u + " " + v,
                "#7a340ce0",
                2,
              );
            if (round >= 3)
              oval(u + 17, v - 13, 5, 3, i % 3 ? "#b73413" : "#f5d7a2");
          }
          A.ring(450, 429 - 252 * h, 14, 1, "#fff6c4");
        },
        1 + 0.075 * z,
      );
      A.header("颠锅  /  " + (round + 1) + " · 6", steps[round]);
      label(
        verdict || "白圈到达金线时点击",
        450,
        99,
        26,
        miss ? "#ff8968" : cream,
      );
      for (let i = 0; i < 6; i++)
        box(238 + i * 72, 557, 61, 4, i <= round ? gold : "#fffa");
    },
  };
}
