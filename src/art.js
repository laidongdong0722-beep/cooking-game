const canvas = document.querySelector("canvas"),
  c = canvas.getContext("2d");
const dpi = Math.min(2, window.devicePixelRatio || 1);
canvas.width = 900 * dpi;
canvas.height = 600 * dpi;
const ink = "#3b2314",
  cream = "#fff4d6",
  red = "#b33820",
  gold = "#ffbf47",
  shine = "#fff8dcbf",
  pi = Math.PI;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const mix = (a, b, t) => a + (b - a) * t;
function easeOutBack(t) {
  return 1 + 2.70158 * (t - 1) ** 3 + 1.70158 * (t - 1) ** 2;
}
function at(x, y, a, draw, s = 1, h = s) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.scale(s, h);
  draw();
  c.restore();
}
function fade(alpha, draw) {
  c.save();
  c.globalAlpha *= clamp(alpha);
  draw();
  c.restore();
}
function gradient(g, colors) {
  colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
  return g;
}
function wash(y, h, ...colors) {
  return gradient(c.createLinearGradient(0, y, 0, y + h), colors);
}
function glow(x, y, r, ...colors) {
  return gradient(c.createRadialGradient(x, y, 0, x, y, r), colors);
}
function paint(path, fill, stroke, width) {
  if (fill) {
    c.fillStyle = fill;
    c.fill(path);
  }
  if (stroke) {
    c.lineWidth = width;
    c.strokeStyle = stroke;
    c.stroke(path);
  }
}
function shape(d, fill, stroke = ink, width = 2.7) {
  paint(new Path2D(d), fill, stroke, width);
}
function line(d, color = ink, w = 2) {
  shape(d, null, color, w);
}
function oval(x, y, w, h, color, stroke = null, width = 2.6) {
  const p = new Path2D();
  p.ellipse(x, y, w, h, 0, 0, pi * 2);
  paint(p, color, stroke, width);
}
function box(x, y, w, h, color, r = 0, stroke = null, width = 2.6) {
  const p = new Path2D();
  p.roundRect(x, y, w, h, r);
  paint(p, color, stroke, width);
}
function shadow(x, y, w, h) {
  at(
    x + 5,
    y + 6,
    0,
    () =>
      oval(0, 0, w, w, glow(0, 0, w, "#3b231469", "#3b231438", "#3b231400")),
    1,
    h / w,
  );
}
function label(
  str,
  x,
  y,
  size = 22,
  color = ink,
  align = "center",
  font = "KaiTi, STKaiti, SimSun, serif",
) {
  c.font = "bold " + size + "px " + font;
  c.textAlign = align;
  c.textBaseline = "middle";
  c.fillStyle = color;
  c.fillText(str, x, y);
}
function button(x, y, w, h, title, color = red) {
  shadow(x + w / 2, y + h, w * 0.63, 19);
  box(x, y + 5, w, h, ink, 13);
  box(x, y, w, h, wash(y, h, color, "#772c19"), 13, ink);
  box(x + 5, y + 5, w - 10, h - 10, null, 9, "#f8d293", 1.5);
  label(title, x + w / 2, y + h / 2 + 2, h * 0.39, cream);
}
function texture(wood) {
  const tile = document.createElement("canvas");
  tile.width = tile.height = wood ? 512 : 256;
  const g = tile.getContext("2d");
  if (wood) {
    for (let i = 0; i < 170; i++) {
      const y = Math.random() * 512;
      g.strokeStyle = i % 4 ? "#78361124" : "#fff4bd55";
      g.lineWidth = 0.4 + Math.random() * 2;
      g.beginPath();
      for (let x = 0; x <= 512; x += 4)
        g.lineTo(
          x,
          y +
            Math.sin((x * pi) / 128 + y * 0.06) * 3 +
            18 * Math.sin(y * 0.036) * Math.exp(-(((x - 240) / 95) ** 2)),
        );
      g.stroke();
    }
    for (let i = 1; i < 9; i++) {
      g.beginPath();
      g.ellipse(240, 174, i * 8, i * 2, 0, 0, pi * 2);
      g.stroke();
    }
  } else
    for (let i = 0; i < 48000; i++) {
      g.fillStyle = i % 2 ? "#fffce4" : ink;
      g.fillRect(Math.random() * 256, Math.random() * 256, 1, 1);
    }
  return c.createPattern(tile, "repeat");
}
const paper = texture(false),
  grain = texture(true);
function wood(x, y, w, h, r = 0) {
  box(x, y, w, h, wash(y, h, "#efbf80", "#d99653", "#a86632"), r, ink);
  box(x, y, w, h, grain, r);
}
function table() {
  wood(-3, -3, 906, 606);
  for (let y = 90; y < 600; y += 148) {
    box(0, y, 900, 3, "#78401f");
    box(0, y + 3, 900, 2, shine);
  }
  at(335, -150, 0.19, () => {
    box(0, 0, 670, 850, "#f6e4ba");
    for (let i = 0; i < 850; i += 44) {
      box(i, 0, 14, 850, "#a748342b");
      box(0, i, 670, 14, "#a748342b");
    }
    line("M12 0V850 M18 0V850", "#ab5140", 2);
  });
}
function leaf(x, y, a, s = 1) {
  at(
    x,
    y,
    a,
    () => {
      shape(
        "M0 0Q24 -30 86 -10Q58 -13 37 0Q20 9 0 0Z",
        wash(-18, 23, "#aec85d", "#477037"),
        "#354d24",
        1.6,
      );
      line("M0 0Q38 -15 72 -11", "#e4dc80", 1.3);
    },
    s,
  );
}
function star(x, y, s) {
  at(
    x,
    y,
    0,
    () =>
      shape(
        "M0 -14Q1 -2 10 0Q1 2 0 14Q-1 2 -10 0Q-1 -2 0 -14",
        "#fff9cf",
        null,
      ),
    s,
  );
}
function steam(x, y, w, intensity = 1) {
  for (let i = 0; i < 12; i++) {
    const t = (time * 0.46 + i * 0.317) % 1,
      r = 18 + 39 * t;
    at(
      x + w * Math.sin(7 * i) + Math.sin(t * 7 + i) * 18,
      y - t * 155,
      0,
      () =>
        fade(intensity * Math.sin(pi * t), () =>
          oval(0, 0, r, r, glow(0, 0, r, "#fffdf8ae", "#fff9eb00")),
        ),
      0.73,
      1.45,
    );
  }
}
function colorAt(t, ...colors) {
  const v = clamp(t) * (colors.length - 1),
    i = Math.min(colors.length - 2, Math.floor(v));
  return (
    "rgb(" +
    [16, 8, 0]
      .map((b) =>
        Math.round(
          mix((colors[i] >> b) & 255, (colors[i + 1] >> b) & 255, v - i),
        ),
      )
      .join(",") +
    ")"
  );
}
// Build the cut face in local coordinates so short pieces retain their outline.
function pork(x, y, w, h, t = 0, chipped = false) {
  at(
    x,
    y,
    0,
    () => {
      const fat = colorAt(t, 0xfff2d7, 0xffda87, 0xf7b756, 0x984321),
        lean = colorAt(t, 0xcf4b3f, 0xc86134, 0x8b2d13, 0x511f12);
      const edge = chipped ? "L99 31L90 39L100 45" : "Q102 35 99 45";
      const face =
        "M1 17Q27 12 52 18T99 14 " + edge + " Q100 60 92 60Q60 66 32 59T1 57Z";
      shape(
        "M1 17L12 2Q43 -2 97 2L99 14L53 23Z",
        wash(0, 20, "#ffe3a0", colorAt(t, 0xd8935d, 0xab491b, 0x662616)),
      );
      line("M13 6Q42 3 79 7", shine, 3);
      shape(face, wash(15, 48, fat, lean));
      c.save();
      c.clip(new Path2D(face));
      for (const j of [0, 20])
        at(0, j, 0, () => {
          shape(
            "M-3 21C19 12 40 29 63 22S91 23 106 17V30C80 26 72 39 46 33S19 27 -3 34Z",
            lean,
            null,
          );
          line("M4 33Q17 27 38 33T78 33L101 30", fat, 6);
          line("M9 23L20 22M43 28Q53 30 62 26", shine, 1.8);
        });
      c.restore();
      shape(face, null);
    },
    w / 100,
    h / 64,
  );
}
function shoot(golden = false) {
  if (golden) {
    oval(0, -43, 87, 87, glow(0, -43, 87, "#fff8af", "#ffcf4988", "#ffda4500"));
    for (let i = 0; i < 6; i++)
      star(
        45 * Math.cos(i * 3),
        -49 + 43 * Math.sin(i * 3),
        0.75 + 0.4 * Math.sin(time * 7 + i),
      );
  }
  at(
    0,
    0,
    0,
    () => {
      shape(
        "M-9 -66L-14 -103L-4 -94L4 -115L7 -94L18 -101L12 -67Z",
        wash(-110, 40, "#bbcf58", "#466832"),
      );
      for (let i = 0; i < 4; i++)
        at(
          0,
          -59 + i * 19,
          0,
          () => {
            shape(
              "M-35 0Q-34 -24 -26 -41Q-6 -20 27 -47Q39 -19 35 0Q7 18 -35 0Z",
              wash(
                -44,
                52,
                golden ? "#fff499" : "#ebc777",
                golden ? "#ffb31c" : "#b37739",
                golden ? "#dc7515" : "#70422b",
              ),
            );
            for (let j = -26; j < 32; j += 7)
              line("M" + j + " 0l-2 -14", "#62351266", 1.3);
            line("M-29 -12Q-30 -22 -26 -31", shine, 4);
          },
          0.48 + i * 0.18,
        );
    },
    golden ? 1.24 : 1,
    golden ? 0.83 : 1,
  );
}
function rock() {
  shadow(0, 15, 54, 18);
  shape(
    "M-40 15L-31 -14L-6 -33L25 -24L40 8L23 22L-16 24Z",
    wash(-30, 54, "#a59b80", "#414543"),
  );
  shape("M-37 10L-14 -9L14 -8L6 9L-18 17Z", "#858677", null);
  shape(
    "M-35 -9Q-35 -24 -21 -24Q-14 -39 3 -33Q23 -36 29 -19L17 -12Q9 4 -5 -10Q-13 -5 -19 -13Z",
    wash(-34, 29, "#acbc58", "#50622f"),
  );
  line("M-22 -23L-10 -29M2 -26L11 -24", shine, 3);
}
