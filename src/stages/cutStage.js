function cutStage() {
  const A = Cinema,
    n = runState.targetCuts;
  const width = (665 * runState.remainingMeat) / R.meat,
    left = 450 - width / 2,
    step = width / (n + 1);
  const bones = new Set([Math.floor(n * 0.28), Math.floor(n * 0.74)]);
  if (n >= 9) bones.add(Math.floor(n * 0.5));
  let i = 0,
    press,
    score = 0,
    penalty = 0,
    flight = 0,
    blade = 0;
  const pos = (j) => left + step * (j + 1);
  function cut() {
    const hard = bones.has(i);
    score += hard ? 2 : 1;
    blade = pos(i++);
    flight = 0.46;
    press = null;
    runState.meatSlices = i;
    runState.cutScore = Math.round(
      (100 * Math.max(0, score - penalty)) / (n + bones.size),
    );
    chain.hit();
    clock.hitstop(0.035);
    sound(hard ? "crack" : "cut", chain.combo);
    if (hard) {
      moments.add("脆骨一刀断");
      shake = 9;
      flash("咔嚓！  刀工 ×2");
    }
  }
  function cancel() {
    if (press?.bone) {
      penalty += 0.5;
      chain.miss();
      shake = 7;
      sound("hit");
      flash("崩刀！按住白节再切");
      moments.add("脆骨崩刀");
    }
    press = null;
  }
  return {
    down(x, y) {
      if (i === n || press) return;
      press = {
        x,
        y,
        t: 0,
        bone:
          bones.has(i) && Math.abs(x - pos(i)) < 46 && Math.abs(y - 300) < 125,
      };
    },
    move(x, y) {
      if (!press || press.key) return;
      const dx = x - press.x,
        dy = y - press.y,
        d = Math.hypot(dx, dy);
      const t = clamp(
        ((pos(i) - press.x) * dx + (300 - press.y) * dy) / (d * d || 1),
      );
      const crossed =
        Math.abs(press.x + t * dx - pos(i)) < 23 &&
        Math.abs(press.y + t * dy - 300) < 96;
      if (bones.has(i)) {
        if (crossed && !press.bone) {
          press.bone = true;
          press.t = 0;
        }
        if (
          press.bone &&
          (Math.abs(x - pos(i)) > 48 || Math.abs(y - 300) > 130)
        )
          cancel();
        else if (!press.bone) Object.assign(press, { x, y, t: 0 });
      } else if (crossed && d > 30 && d / Math.max(0.016, press.t) > 180) cut();
    },
    up(x, y) {
      this.move(x, y);
      cancel();
    },
    space() {
      if (i === n || press) return;
      if (bones.has(i)) press = { key: true, bone: true, t: 0 };
      else cut();
    },
    releaseSpace() {
      if (press?.key) cancel();
    },
    blur() {
      press = null;
    },
    update(dt) {
      flight = Math.max(0, flight - dt);
      if (press) {
        press.t += dt;
        if (press.bone && press.t >= 0.35) cut();
      }
      if (i === n && !flight) enter(3);
    },
    draw() {
      c.drawImage(A.board, 0, 0);
      c.drawImage(A.garlic, 0, 0);
      A.header(
        "刀工  /  " + i + "  ·  " + n,
        i === n
          ? "切片完成"
          : bones.has(i)
            ? "白节  ·  按住 0.35 秒"
            : "软肉  ·  快划金线",
      );
      const start = left + i * step,
        w = width - i * step;
      oval(450, 368, width * 0.59, 49, "#0c060478");
      c.drawImage(
        A.raw,
        (256 * i) / (n + 1),
        0,
        (256 * w) / width,
        128,
        start,
        209,
        w,
        175,
      );
      shape("M" + start + " 216l-14 17v137l14 9Z", "#e7b795", null);
      for (let j = i; j < n; j++) {
        const x = pos(j);
        for (let y = 194; y < 398; y += 16)
          box(x - 1, y, j === i ? 4 : 2, 9, j === i ? gold : "#fff9");
        if (bones.has(j)) {
          oval(
            x,
            300,
            15,
            23,
            glow(x - 5, 293, 29, "#fffef2", "#e7d7b7", "#946548"),
          );
          line("M" + (x - 6) + " 286l8 13 -5 5 6 11", "#957654", 1);
        }
      }
      if (i < n) {
        const x = pos(i);
        shape("M" + (x - 10) + " 175h20l-10 13Z", gold, null);
        if (press?.bone) {
          A.ring(x, 300, 34, press.t / 0.35);
          for (let k = 0; k < press.t * 24; k++)
            at(x, 300, k * 0.8, () => line("M0 3L5 9L2 19", "#63392c", 1));
        } else if (bones.has(i)) {
          const pulse = 24 + 4 * Math.sin(time * 7);
          oval(x, 300, pulse, pulse * 1.2, null, "#ffbf4788", 2);
        }
      }
      oval(
        450,
        507,
        152,
        69,
        wash(438, 138, "#c1d4d3", "#173740", "#081420"),
        "#aac0ba",
        3,
      );
      oval(450, 488, 147, 48, wash(440, 96, "#091a25", "#70949a"));
      for (let j = 0; j < i; j++) {
        const p = j === i - 1 ? 1 - flight / 0.46 : 1;
        A.slice(
          mix(pos(j), 371 + ((j * 53) % 163), p),
          mix(300, 477 + (j % 3) * 13, p) - 90 * Math.sin(p * pi),
          p * pi * 2 + j * 0.47,
          1.22,
          0,
        );
      }
      if (flight > 0.31)
        fade((flight - 0.31) / 0.15, () =>
          at(blade, 265, 0.12, () =>
            shape(
              "M-3 -128L10 -170L3 154L-4 139Z",
              wash(-128, 290, "#7198b0", "#ffffff", "#bbdaf2"),
              null,
            ),
          ),
        );
    },
  };
}
