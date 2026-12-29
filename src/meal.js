function garlic() {
  shape(
    "M-14 6C-21 -7 -3 -7 0 -21Q2 -12 11 -8C29 6 0 21 -14 6Z",
    wash(-15, 29, "#fffbea", "#ebca93"),
    "#865531",
    2,
  );
  line("M-10 3Q-11 -4 -4 -7", shine, 4);
}
function garnish(i) {
  if (i % 4 === 0) {
    garlic();
    return;
  }
  const chili = i % 3 === 0;
  oval(0, 0, 15, 10, null, chili ? "#811f0b" : "#28461a", 10);
  oval(0, -2, 15, 10, null, chili ? "#ee4219" : "#68a737", 6);
  line("M-14 -5Q-10 -12 0 -12", shine, 3);
  if (chili) oval(6, 4, 3, 2, cream);
}
function bambooSlice(t) {
  const rim = colorAt(t, 0xf5d47b, 0xf2a83e, 0x9b4213);
  shape(
    "M-48 8Q-22 -9 31 -24L44 -6L42 12Q-10 29 -48 8Z",
    wash(-18, 39, "#fff4be", rim),
  );
  shape("M-45 7Q-16 2 32 -22L38 1Q-9 19 -45 7Z", "#fff1ad", "#bf7831", 1.6);
  for (let j = 0; j < 5; j++)
    line(
      "M" + (-12 + j * 10) + " " + (7 - j * 2) + "q-5 -3 -4 -6",
      "#bb792b",
      1.6,
    );
  line("M-26 6Q-7 2 9 -7", shine, 3);
}
// Keep individual pieces stable between frames and redistribute on each toss.
function meal(meat, bamboo, t, seasoned, jump = 0, turn = 0) {
  const count = meat + bamboo;
  const pieces = Array.from({ length: count }, (_, i) => {
    const a = i * 2.4 + turn * 0.86,
      r = Math.sqrt((i + 0.5) / count);
    return { i, x: Math.cos(a) * r * 160, y: Math.sin(a) * r * 78 };
  }).sort((a, b) => a.y - b.y);
  for (const { i, x, y } of pieces) {
    const lift = jump * (92 + (i % 5) * 15);
    shadow(x, y + 10, 57, 23);
    at(
      x,
      y - lift,
      0.52 * Math.sin(i * 8 + turn) + jump * (i % 2 ? 2 : -2),
      () => {
        if (i < meat) {
          const curl = clamp(t) * 12;
          c.transform(1, 0, -0.17, 1, 0, 0);
          pork(-48, -25, 96, 49, t * 0.75);
          at(
            34,
            -14,
            -0.27,
            () => {
              oval(
                0,
                0,
                14,
                10,
                colorAt(t * 0.75, 0xee9981, 0xffcb77, 0xbc531e),
                "#7d3217",
                2,
              );
              line("M-9 1Q-6 -9 5 -5Q14 1 2 4", cream, 2);
            },
            0.6 + curl / 27,
          );
          line("M-46 13q-9 " + -curl + " -3 -24", "#863219", 3);
        } else bambooSlice(t * 0.75);
      },
      1 + Math.max(0, -jump),
      1 + Math.min(0, jump),
    );
  }
  if (seasoned && count)
    for (let i = 0; i < Math.min(29, count * 2); i++) {
      const a = i * 4.13 + turn * 0.86,
        r = 28 + ((i * 73) % 145);
      at(
        Math.sin(a) * r,
        Math.cos(a) * r * 0.48 - jump * (108 + (i % 6) * 12),
        i + jump * 4,
        () => garnish(i),
        0.48 + (i % 5) * 0.095,
      );
    }
}
function porcelain(x, y, w, h) {
  shadow(x, y + 18, w * 1.18, h * 1.15);
  oval(x, y + 10, w, h, wash(y, h, "#c4e0d6", "#64888a"), ink);
  oval(x, y, w, h, wash(y - h, h * 2, "#fffef2", "#b8dcd6", "#fffdf1"), ink);
  for (const r of [0.96, 0.81, 0.78])
    oval(x, y, w * r, h * r, null, "#305975", r === 0.81 ? 4 : 2);
  for (let i = 0; i < 32; i++) {
    const a = (i * pi) / 16;
    at(
      x + w * 0.89 * Math.cos(a),
      y + h * 0.89 * Math.sin(a),
      Math.atan2(h * Math.cos(a), -w * Math.sin(a)),
      () => {
        shape("M-16 0Q-7 -9 0 0Q7 -9 16 0Q5 0 0 7Q-5 0 -16 0", "#39658a", null);
      },
      w / 260,
    );
  }
}
function plate(x, y, size, s, rank) {
  at(
    x,
    y,
    -0.12,
    () => {
      const hot = rank === "S" || rank === "A";
      if (hot) oval(0, 0, 320, 320, glow(0, 0, 320, "#fff785", "#fff08e00"));
      porcelain(0, 0, 263, 175);
      oval(
        0,
        4,
        188,
        114,
        glow(0, 0, 190, "#852d13", "#d98325aa", "#e8ae4c33"),
      );
      meal(
        s.meatSlices,
        s.bambooCount,
        s.doneness == null
          ? 0.93
          : clamp(
              s.doneness * 0.45 + (hot ? 0.52 : rank === "B" ? 0.72 : 0.95),
              0,
              1.32,
            ),
        s.seasoned,
      );
      steam(0, -54, 122, hot ? 1 : 0.32);
    },
    size,
  );
}
function menu() {
  table();
  at(496, 425, 0.27, () => {
    shadow(140, 14, 210, 35);
    box(60, -10, 43, 82, "#94bbae", 13, ink);
    for (const y of [5, 35])
      at(0, y, 0.02, () => {
        shape("M0 0L374 -6V9L0 5Z", wash(-5, 14, "#a9502a", "#521f14"));
        line("M280 -2H362", shine, 2);
        for (const j of [307, 318, 358]) box(j, -4, 4, 12, gold);
      });
  });
  plate(
    609,
    267,
    1.04,
    { meatSlices: 10, bambooCount: 9, seasoned: true },
    "S",
  );
  at(22, 48, -0.038, () => {
    shadow(174, 223, 220, 310);
    box(0, 0, 337, 445, wash(0, 445, "#fff8df", "#f1d9aa"), 9, ink);
    box(10, 10, 317, 425, null, 5, "#a66037", 1.6);
    label("山 野 小 灶   ·   春 日 食 谱", 169, 57, 19, "#914325");
    line("M40 87H297", "#bd8753");
    label("五花肉", 167, 158, 85);
    label("炒笋", 151, 255, 99);
    box(259, 219, 42, 77, red, 6);
    label("春", 280, 240, 27, cream);
    label("鲜", 280, 274, 27, cream);
    button(45, 336, 250, 72, "开始做菜");
  });
  for (let i = 0; i < 6; i++) leaf(15, 563, -1.1 + i * 0.24, 1.8);
  at(172, 555, -1.1, () => shoot(), 1.22);
  at(265, 572, -0.86, () => shoot(), 0.94);
  for (let i = 0; i < 5; i++) leaf(899, 10, 1.9 + i * 0.31, 1.8);
}
