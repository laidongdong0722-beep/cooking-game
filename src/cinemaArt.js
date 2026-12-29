const Cinema = (() => {
  const bake = BakeCache.createOffscreen;
  let seed = 493;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const grid = Float32Array.from({ length: 65536 }, rand);
  function noise(x, y) {
    const i = Math.floor(x),
      j = Math.floor(y),
      k = i + j * 257;
    const u = x - i,
      v = y - j;
    return mix(
      mix(grid[k & 65535], grid[(k + 1) & 65535], u),
      mix(grid[(k + 257) & 65535], grid[(k + 258) & 65535], u),
      v,
    );
  }
  function pixels(w, h, sample) {
    return bake(w, h, (g) => {
      const img = g.createImageData(w, h);
      if (!img) return;
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) img.data.set(sample(x, y), 4 * (x + w * y));
      g.putImageData(img, 0, 0);
    });
  }
  function flesh(mode) {
    const colors =
      mode === 1
        ? [
            [136, 55, 19],
            [233, 161, 75],
            [95, 32, 12],
            [208, 109, 42],
            [125, 42, 13],
            [237, 172, 85],
          ]
        : [
            [183, 116, 78],
            [248, 218, 193],
            [111, 24, 35],
            [227, 162, 149],
            [141, 39, 49],
            [247, 211, 184],
          ];
    return pixels(256, 128, (x, y) => {
      const v =
        y +
        9 * (noise(x / 52, y / 61) - 0.5) +
        3 * Math.sin(x / 31 + y / 22) +
        1.6 * noise(x / 9, y / 10);
      const boundaries = [
        114,
        78 + 11 * Math.sin(x / 58),
        45 + 6 * Math.sin(x / 32),
        36,
        14 + 10 * Math.cos(x / 47),
      ];
      const rim = Math.min(
        y - 3 * noise(x / 13, 1),
        126 - y - 3 * noise(x / 25, 2),
        x - 4 * noise(3, y / 22),
        253 - x - 3 * noise(4, y / 21),
      );
      if (rim < 0) return [0, 0, 0, 0];
      let i = 0;
      while (i < 5 && v < boundaries[i]) i++;
      if (mode === 2)
        return [
          255,
          118,
          42,
          i === 1 || i === 5 ? 210 * Math.exp(-rim / 14) : 0,
        ];
      const fiber =
        (noise(x / 19, v * 1.4) - 0.5) * 26 +
        (noise(x / 8, v * 0.38) - 0.5) * 21;
      const light =
        0.81 +
        0.24 * noise(x / 67, v / 23) +
        0.09 * Math.cos(x / 35) -
        0.25 * Math.exp(-rim / 4);
      const a = clamp((v - boundaries[i] + 2) / 4);
      const rgb = colors[i].map(
        (n, k) =>
          (i < 5 ? mix(colors[i + 1][k], n, a) : n) * light +
          fiber +
          (rand() - 0.5) * 12,
      );
      return [...rgb, 255];
    });
  }
  const raw = flesh(0),
    cooked = flesh(1),
    fatMaskCanvas = flesh(2);
  function blur(draw) {
    const src = bake(900, 600, draw);
    return bake(900, 600, (g) => {
      g.filter = "blur(6px)";
      g.drawImage(src, 0, 0);
    });
  }
  function leaf(g, x, y, s, a) {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.scale(s, s);
    g.fillStyle = rand() < 0.5 ? "#b53911" : "#ec8127";
    g.fill(
      new Path2D(
        "M0 7L-11 4L-8 1L-14 -7L-5 -4L0 -16L4 -5L13 -8L9 0L12 3L1 7L0 14Z",
      ),
    );
    g.fillStyle = "#ffbb65";
    g.fillRect(0, -10, 0.55, 17);
    g.restore();
  }
  const maple = bake(40, 40, (g) => leaf(g, 20, 20, 1.2, 0));
  const foreground = blur((g) => {
    for (let i = 0; i < 21; i++)
      leaf(
        g,
        rand() * 112 + (i % 2) * 785,
        rand() * 600,
        rand() * 3,
        rand() * 6,
      );
  });
  function forest(bamboo) {
    return blur((g) => {
      const sky = g.createLinearGradient(0, 0, 300, 570);
      sky.addColorStop(0, bamboo ? "#b1c4b9" : "#ffcf82");
      sky.addColorStop(1, bamboo ? "#112620" : "#462114");
      g.fillStyle = sky;
      g.fillRect(0, 0, 900, 600);
      for (let i = 0; i < 95; i++) {
        g.save();
        g.translate(rand() * 970, 0);
        g.rotate(rand() * 0.4 - 0.2);
        const w = rand() * 24 + 4;
        g.fillStyle = bamboo ? "#0b281e88" : "#47221788";
        g.fillRect(0, -100, w, 810);
        for (let j = 0; j < 11; j++) {
          g.fillStyle = "#d8ddb368";
          g.fillRect(-2, j * 74, w + 4, 3);
          if (!bamboo)
            leaf(g, rand() * 180 - 90, rand() * 350, rand() * 3, rand() * 6);
        }
        g.restore();
      }
      for (let i = 0; i < 33; i++) {
        g.fillStyle = bamboo ? "#eaffef0b" : "#ffde9630";
        const x = rand() * 580 + 180;
        g.fill(
          new Path2D(
            "M" + x + " 0l-380 600h" + rand() * 90 + "L" + (x + 8) + " 0Z",
          ),
        );
      }
    });
  }
  const grove = forest(true),
    sunset = forest(false);
  // Mist and distant banks are composited into the river once.
  const distant = blur((g) => {
    g.drawImage(grove, 0, 0, 900, 300);
    g.globalCompositeOperation = "destination-in";
    const fog = g.createLinearGradient(0, 0, 0, 216);
    fog.addColorStop(0, "#ffffff99");
    fog.addColorStop(1, "#ffffff00");
    g.fillStyle = fog;
    g.fillRect(0, 0, 900, 600);
  });
  const grade = bake(900, 600, (g) => {
    const sun = g.createRadialGradient(580, 0, 10, 580, 0, 720);
    sun.addColorStop(0, "#ffb54e");
    sun.addColorStop(0.52, "#8b441e");
    sun.addColorStop(1, "#131c28");
    g.fillStyle = sun;
    g.fillRect(0, 0, 900, 600);
    for (let i = 0; i < 18; i++) {
      const x = 470 + rand() * 240;
      g.fillStyle = "#ffd8701a";
      g.fill(new Path2D("M" + x + " 0l-420 600h60Z"));
    }
  });
  const river = pixels(900, 600, (x, y) => {
    const m = noise(x / 32, y / 83),
      n = noise(x / 7 + m * 4, y / 39),
      f = noise(x / 2 + n * 6, y / 16);
    const bank = Math.min(x, 900 - x) < 46 + 86 * m;
    const l = bank
      ? (rand() * 21 + 42 * f) * n
      : Math.max(0, f - 0.69) ** 2 * 790;
    return bank
      ? [7 + l * 0.56, 13 + l, 12 + l * 0.63, 255]
      : [12 + 12 * m + l, 40 + 29 * m + l, 46 + 32 * m + l, 255];
  });
  const water = river.getContext("2d");
  water.drawImage(distant, 0, 0);
  for (let i = 0; i < 135; i++) {
    const x = rand() * 128,
      y = rand() * 600;
    leaf(water, i % 2 ? x : 900 - x, y, rand() * 0.42, rand() * 6);
  }
  const board = pixels(900, 600, (x, y) => {
    const v = y + 22 * noise(x / 210, y / 140) + 5 * Math.sin(x / 160 + y / 91);
    const n =
      20 * noise(x / 95, v / 7) +
      14 * noise(x / 30, v) +
      rand() * 12 +
      6 * Math.sin(v * 2);
    const l = clamp(1.2 - Math.hypot(x - 385, y - 225) / 650, 0.17, 1);
    return [(47 + n) * l, (21 + n * 0.7) * l, (14 + n * 0.48) * l, 255];
  });
  const garlic = blur((g) => {
    for (let i = 0; i < 7; i++) {
      g.save();
      g.translate(94 + rand() * 170, 90 + rand() * 68);
      g.rotate(rand() * 5);
      g.fillStyle = "#c9b695";
      g.fill(new Path2D("M0 -35Q40 0 10 23Q-30 31 0 -35"));
      g.restore();
    }
    g.rotate(-0.14);
    g.fillStyle = "#bcd1d0a0";
    g.fillRect(500, 170, 350, 46);
  });
  const stone = pixels(120, 90, (x, y) => {
    const n = noise(x / 14, y / 12),
      r = Math.hypot((x - 60) / 56, (y - 45) / 39);
    const l = (1 - y / 99) * (20 + rand() * 41 + n * 50);
    return [
      l * 0.64,
      l,
      l * (n > 0.51 ? 0.48 : 0.93),
      r < 0.84 + n * 0.23 ? 255 : 0,
    ];
  });
  const soil = pixels(200, 94, (x, y) => {
    const n = noise(x / 7, y / 6),
      l = (rand() * 50 + 30 * n) * (1 - y / 99);
    return [
      24 + l,
      16 + l * 0.7,
      12 + l * 0.45,
      Math.hypot((x - 100) / 98, (y - 47) / 42) < 0.9 + n * 0.13 ? 255 : 0,
    ];
  });
  function drawRealisticPorkRibbon(
    points,
    { height = 48, z = 0, heat = 0 } = {},
  ) {
    const count = points.length - 1;
    for (let i = 0; i < count; i++) {
      const [x, y] = points[i],
        [u, v] = points[i + 1],
        w = 256 / count;
      const h = height * (0.9 + 0.1 * Math.sin((pi * i) / count));
      c.save();
      c.transform((u - x) / w, (v - y) / w, 0, h / 128, x, y);
      const strip = (tex, dy = 0) =>
        c.drawImage(tex, i * w, 0, w, 128, 0, -64 + dy, w + 0.65, 128);
      c.fillStyle = "#bb896b";
      c.fillRect(0, 46, w + 1, 29);
      c.fillStyle = "#f2c69b";
      c.fillRect(0, 57, w + 1, 11);
      if (heat < 1) strip(raw);
      if (heat) fade(heat, () => strip(cooked));
      if (z) {
        c.globalCompositeOperation = "lighter";
        fade(z * 0.58, () => strip(fatMaskCanvas));
      }
      c.restore();
      line(
        "M" + x + " " + (y - h * 0.47) + "L" + u + " " + (v - h * 0.47),
        "#ffedc48a",
        0.75,
      );
      if (i > 0 && (y - points[i - 1][1]) * (v - y) < 0)
        oval(x, y - h * 0.41, 1.6, 0.85, "#fffdef");
    }
  }
  function meat(x, y, w, h, a = 0, z = 0, heat = 0, bend = 0, phase = 0) {
    at(x, y, a, () =>
      drawRealisticPorkRibbon(
        Array.from({ length: 10 }, (_, i) => [
          w * (i / 9 - 0.5),
          bend * Math.sin(i * 0.68 + phase),
        ]),
        { height: h, z, heat },
      ),
    );
  }
  // Different cuts have different curled edges and seared ends.
  const profiles = [
    new Path2D(
      "M-36 -10Q-22 -15 -9 -12T31 -13L36 -7L33 10Q18 15 -1 12T-34 11Z",
    ),
    new Path2D("M-36 -13Q-15 -8 -3 -12T35 -11L33 13Q8 9 -16 14L-33 10Z"),
    new Path2D("M-35 -10Q-24 -15 4 -11L32 -13L36 9Q21 15 -13 11L-35 13Z"),
  ];
  function slice(x, y, a, s, heat = 1) {
    at(
      x,
      y,
      a,
      () => {
        oval(2, 7, 39, 14, "#16090390");
        const profile = profiles[Math.floor(Math.abs(a) * 4) % 3];
        c.save();
        c.translate(0, 3);
        paint(profile, heat > 0.5 ? "#71300f" : "#dfb593");
        c.restore();
        c.clip(profile);
        c.drawImage(raw, -37, -15, 74, 30);
        fade(heat, () => c.drawImage(cooked, -37, -15, 74, 30));
        paint(profile, null, heat > 0.5 ? "#6b250d" : "#ffd7b488", 2);
        line("M-27 -9L-19 -10M3 -10L7 -10M16 7l4 -1", "#fff4ce", 1.1);
        oval(-21, -7, 1.4, 0.8, "#fff5db");
      },
      s,
    );
  }
  function shoot(x, y, a, s) {
    at(
      x,
      y,
      a,
      () => {
        shape(
          "M-32 8Q-15 -9 30 -14L36 4Q12 13 -32 8",
          wash(-14, 26, "#8f4616", "#ffe395", "#ecae4b", "#793913"),
          null,
        );
        line("M-12 1L-7 7M1 -4L7 6M15 -8L21 4", "#95431280", 1.4);
      },
      s,
    );
  }
  function steam(x, y) {
    for (let i = 0; i < 22; i++) {
      const p = (time * 0.54 + i * 0.137) % 1;
      const X = x + Math.sin(i * 12 + p * 3) * 102,
        Y = y - p * 148;
      oval(
        X,
        Y,
        42,
        42,
        glow(X, Y, 42, "rgba(255,251,237," + 0.09 * (1 - p) + ")", "#fff0"),
      );
    }
  }
  function header(title, detail) {
    box(0, 0, 900, 76, wash(0, 76, "#030c10fa", "#030c1000"));
    label(title, 32, 34, 25, cream, "left");
    label(detail, 450, 35, 19, "#f6ce85");
    label(
      (chain.fever ? "微热 " : "连击 ") +
        chain.combo +
        "  ×" +
        chain.multiplier.toFixed(2),
      866,
      35,
      18,
      cream,
      "right",
    );
  }
  function ring(x, y, r, p, color = gold) {
    c.beginPath();
    c.arc(x, y, r, -pi / 2, pi * 2 * clamp(p) - pi / 2);
    c.lineWidth = 4;
    c.strokeStyle = color;
    c.stroke();
  }
  return {
    raw,
    cooked,
    fatMaskCanvas,
    meat,
    drawRealisticPorkRibbon,
    slice,
    shoot,
    steam,
    header,
    ring,
    board,
    garlic,
    river,
    foreground,
    maple,
    grade,
    grove,
    sunset,
    stone,
    soil,
  };
})();
