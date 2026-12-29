function washStage() {
  if (typeof window !== "undefined" && window.Wash3D && window.Wash3D.ready && window.Wash3D.start()) {
    return {
      space() {
        window.Wash3D.triggerJump();
      },
      update(dt) {
        window.Wash3D.update(dt, keys);
      },
      draw() {},
    };
  }
  const A = Cinema,
    s = () => runState;
  let x = 450,
    y = 390,
    drag,
    jump,
    boost = 0,
    squash = 0,
    ripple = 0,
    travel = 0;
  const trail = [],
    items = [],
    lost = [];
  for (let i = 0; i < 36; i++) {
    items.push({
      x: 450 + 210 * Math.sin(i * 1.8),
      d: 100 + i * 166,
      ice: true,
    });
    items.push({ x: 450 + 244 * Math.sin(i * 2.3 + 0.5), d: 184 + i * 166 });
  }
  function aim() {
    return {
      dx: clamp(drag.x - drag.u, -205, 205),
      dist: clamp((drag.v - drag.y) * 1.5, 0, 220),
    };
  }
  function release() {
    if (!drag) return;
    const { dx, dist } = aim();
    drag = null;
    if (dist < 22 || time >= R.wash.duration) return;
    jump = { start: x, from: y, dx, dist, t: 0, duration: 0.47 + dist / 470 };
    sound("splash");
    burst(x, y, "water", 7);
  }
  function finale() {
    const p = clamp((time - R.wash.duration) / 1.6),
      arc = Math.sin(pi * p);
    c.drawImage(A.sunset, 0, 0);
    oval(
      565,
      205,
      200,
      200,
      glow(565, 205, 200, "#fffadb", "#ffb43280", "#ffad2800"),
    );
    box(0, 390, 900, 210, wash(390, 210, "#75ab95", "#164c4d", "#051e27"));
    const X = 220 + 445 * p,
      Y = 427 - 222 * arc;
    for (let i = 0; i < 18; i++) {
      const u = X - 125 + i * 14;
      line(
        "M" + u + " " + Y + "q-25 86 -42 " + (393 - Y),
        "#fcffeb55",
        1 + (i % 3),
      );
      oval(u - 15, Y + 58 + ((i * 37 + p * 130) % 125), 1.6, 4, "#fff4c5b0");
    }
    c.save();
    c.beginPath();
    c.rect(0, 390, 900, 210);
    c.clip();
    fade(0.36, () => A.meat(X + 27, 439, 330, 54, 0.05, 0, 0, 9, p * 7));
    for (let i = 0; i < 55; i++) {
      const u = (i * 97 + time * 16) % 900,
        v = 600 - ((i * 71 + p * 120) % 210);
      oval(u, v, 1 + (i % 3), 1 + (i % 3), null, "#d9fff940", 0.8);
    }
    c.restore();
    c.save();
    c.beginPath();
    c.rect(0, 0, 900, 390);
    c.clip();
    A.meat(X, Y, 330, 114, (p - 0.5) * 1.14, 1, 0, 32, 1.5);
    c.restore();
    c.save();
    c.beginPath();
    c.rect(0, 390, 900, 210);
    c.clip();
    fade(0.62, () =>
      A.meat(X + 12, Y + 6, 355, 101, (p - 0.5) * 1.14, 0, 0, 29, 1.5),
    );
    c.restore();
    for (let i = 0; i < 34; i++)
      oval(
        (i * 139 + time * 34) % 930,
        390 + Math.sin(i + time * 6) * 7,
        37,
        1.6,
        "#ffe6ad9c",
      );
    c.drawImage(A.foreground, 0, 0);
  }
  return {
    down(u, v) {
      if (!jump && !drag) drag = { x: u, y: v, u, v };
    },
    move(u, v) {
      if (drag && !drag.key) Object.assign(drag, { u, v });
    },
    up(u, v) {
      if (drag && !drag.key) {
        this.move(u, v);
        release();
      }
    },
    space() {
      if (!jump && !drag) drag = { x: 0, y: 0, u: 0, v: 64, key: true };
    },
    releaseSpace() {
      if (drag?.key) release();
    },
    blur() {
      drag = null;
    },
    update(dt) {
      if (time >= R.wash.duration) {
        if (time >= R.wash.duration + 1.6) enter(2);
        return;
      }
      const steer = +keys.has("ArrowRight") - keys.has("ArrowLeft");
      if (drag?.key) drag.v = Math.min(145, drag.v + dt * 170);
      boost = Math.max(0, boost - dt);
      squash = Math.max(0, squash - dt);
      ripple = Math.max(0, ripple - dt);
      travel += dt * (162 + boost * 385);
      if (jump) {
        jump.t = Math.min(1, jump.t + dt / jump.duration);
        x = clamp(jump.start + jump.dx * jump.t, 145, 755);
        y = mix(jump.from, 390 - jump.dist, jump.t);
        if (jump.t === 1) {
          const error = Math.hypot(x - jump.start - jump.dx, 238 - y);
          s().bestJump = Math.max(s().bestJump, Math.round(jump.dist));
          if (error < 17) {
            boost = 0.64;
            chain.hit();
            flash("完美压水花！");
            moments.add("飞跃压水花");
          }
          ripple = 0.55;
          burst(x, y, "water", boost ? 21 : 8);
          sound("wash");
          jump = null;
        }
      } else {
        if (!drag || drag.key) x = clamp(x + steer * dt * 310, 145, 755);
        y = Math.min(390, y + dt * 176);
      }
      for (const item of items) {
        item.y = 390 + travel - item.d;
        if (
          item.done ||
          Math.hypot(x - item.x, y - item.y) > 49 ||
          (jump && jump.t < 0.93)
        )
          continue;
        item.done = true;
        if (item.ice) {
          s().squadCount = Math.min(6, s().squadCount + 1);
          s().maxSquad = Math.max(s().maxSquad, s().squadCount);
          s().cleanliness = Math.min(
            100,
            s().cleanliness +
              Math.round(
                R.wash.gain * chain.hit() * (1 + s().squadCount * 0.1),
              ),
          );
          if (s().squadCount >= 3) moments.add("鱼群洄游领队");
          sound("dig");
          burst(x, y, "water", 5);
        } else if (!squash) {
          if (s().squadCount) {
            s().squadCount--;
            moments.add("暗礁贴脸王");
          } else {
            runState = State.collide(s(), R);
            moments.add("孤胆五花肉");
          }
          lost.push({ x, y, t: 0 });
          squash = 0.32;
          shake = 8;
          chain.miss();
          sound("hit");
          flash("啪叽！", x, y - 98);
        }
      }
      trail.unshift({ x, y, t: time });
      while (trail.at(-1).t < time - 1.1) trail.pop();
      for (const l of lost)
        if (l.t < 0.56 && (l.t += dt) >= 0.56)
          burst(l.x + 116, l.y + 57, "water", 8);
    },
    draw() {
      if (time >= R.wash.duration) return finale();
      c.drawImage(A.river, 0, 0);
      for (let i = 0; i < 98; i++) {
        const u = 113 + ((i * 193) % 675),
          v = (i * 71 + travel * 1.34) % 640;
        line("M" + u + " " + v + "l-3 " + ((i % 25) + 5), "#c3f6ed38", 0.8);
        if (i % 13 === 0)
          at(u, v, time + i, () => c.drawImage(A.maple, -16, -16, 32, 32));
      }
      for (const o of items)
        if (!o.done && o.y > -70 && o.y < 670) {
          if (o.ice)
            at(o.x, o.y, 0.28, () => {
              oval(0, 0, 42, 42, glow(0, 0, 42, "#74ffffb0", "#67faff00"));
              shape(
                "M0 -20L13 -3L5 15L-9 12L-13 -6Z",
                wash(-20, 35, "#fff", "#5ce4de", "#236887"),
                "#bfffff",
                1,
              );
              line("M0 -20L-4 3L5 15M-4 3L13 -3", "#fff", 1);
            });
          else {
            oval(o.x, o.y + 6, 52, 38, null, "#abc7ba77", 2);
            c.drawImage(A.stone, o.x - 60, o.y - 45);
          }
        }
      c.drawImage(A.foreground, 0, 0);
      c.save();
      c.globalCompositeOperation = "screen";
      fade(0.06 + 0.78 * clamp((time / R.wash.duration - 0.75) * 4), () =>
        c.drawImage(A.grade, 0, 0),
      );
      c.restore();
      for (let i = s().squadCount; i; i--) {
        const q = trail.find((p) => p.t <= time - i * 0.14) || trail.at(-1);
        A.meat(
          q.x + 15 * Math.sin(time * 6 - i),
          q.y + 47 + i * 25,
          39,
          17,
          -pi / 2,
          0,
          0,
          4,
          time * 7 - i,
        );
      }
      if (drag || jump) {
        const a = jump || aim(),
          start = jump ? jump.start : x;
        const u = start + a.dx;
        A.ring(u, 238, 17 + 29 * (1 - (jump?.t || 0)), 1);
        oval(u, 238, 5, 5, gold);
        if (drag) {
          for (let i = 1; i <= 14; i++) {
            const p = i / 14;
            oval(
              x + p * a.dx,
              y + (390 - y - a.dist) * p - 42 * Math.sin(pi * p),
              2,
              2,
              cream,
            );
          }
          oval(u, 390 - a.dist, 23, 11, null, cream, 2);
        }
      }
      if (!jump) {
        for (let k = -1; k <= 1; k += 2) {
          for (let j = 0; j < 4; j++)
            at(x + k * (23 + j * 3), y - 27 + j * 7, -k * 0.22, () => {
              line("M0 0Q" + k * 8 + " 28 0 " + (66 + j * 14), "#c3f6ed55", 1);
            });
        }
      }
      const z = jump ? Math.sin(pi * jump.t) : 0;
      if (ripple)
        oval(x, y, 82 - ripple * 91, 44 - ripple * 48, null, "#c8ffff99", 2);
      oval(
        x + z * 30,
        y + 15 + z * 40,
        26 - z * 7,
        57 - z * 15,
        z ? "#001a2060" : "#001315bb",
      );
      A.meat(
        x,
        y,
        108 + z * 46 - squash * 155,
        44 + z * 16 + squash * 64,
        -pi / 2 + (jump ? jump.dx / 380 : 0),
        z,
        0,
        9 + z * 8,
        time * 6,
      );
      for (const l of lost)
        if (l.t < 0.56)
          A.meat(
            l.x + l.t * 207,
            l.y + 102 * l.t - 82 * Math.sin(l.t * 5.61),
            48,
            19,
            l.t * 13,
          );
      A.header(
        "洄游  /  " + s().remainingMeat + " g",
        "洁净 " + s().cleanliness + "   ·   尾队 " + s().squadCount + " / 6",
      );
      box(0, 597, (900 * time) / R.wash.duration, 3, gold);
      if (time < 4 && !drag && !jump)
        label("向下拉弓  ·  让白圈对准金心", 450, 535, 21, cream);
    },
  };
}
