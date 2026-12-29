// Dish #2: 松鼠桂鱼（苏帮名菜）
// 4 bespoke mini-games: reverse fish scaling -> diagonal criss-cross carving -> flour dusting & ladle oil basting -> S-curve sweet-sour glaze pour.

function drawMandarinFishBody(cx, cy, scale, opts = {}) {
  const {
    scaledRatio = 0,
    carveRatio = 0,
    fryLevel = 0,
    sauceRatio = 0,
    tailLift = 0,
  } = opts;
  at(cx, cy, 0, () => {
    const bodyCol = colorAt(fryLevel, 0xd8c8b4, 0xf2d99b, 0xe89c31, 0x9c4516);
    const bellyCol = colorAt(fryLevel, 0xf6ead6, 0xffe6ad, 0xf3b448, 0xb0531c);
    const finCol = colorAt(fryLevel, 0x8e9a87, 0xd89c42, 0xc46d22, 0x6f2d11);

    // Tail (lifts up as squirrel shape forms)
    at(172, -4 - tailLift * 24, -0.18 - tailLift * 0.45, () => {
      shape(
        "M0 0Q54 -48 92 -56Q72 -6 88 46Q46 32 0 10Z",
        wash(-55, 110, finCol, "#694122"),
      );
      line("M14 -4Q48 -24 76 -36M16 4Q50 14 74 28", "#fff3cf88", 2);
    });

    // Dorsal fin (hazard in stage 1)
    shape(
      "M-92 -66Q-18 -118 76 -92Q114 -72 126 -42Q40 -52 -92 -54Z",
      wash(-112, 70, opts.warnHazard ? "#c8462c" : finCol, "#5c391e"),
    );
    // Ventral fin
    shape(
      "M-16 66Q34 102 90 78Q48 64 -10 56Z",
      wash(56, 46, finCol, "#5c391e"),
    );

    // Main fish body
    shape(
      "M-196 4Q-152 -78 -18 -74Q112 -70 182 -10Q192 4 178 18Q108 78 -22 76Q-148 74 -196 4Z",
      wash(-76, 152, bodyCol, bellyCol, bodyCol),
    );
    line("M-135 -44Q-22 -64 114 -38", shine, 4.5);

    // Criss-cross diamond squirrel bloom
    if (carveRatio > 0.05) {
      const puff = 1 + fryLevel * 0.32 * carveRatio;
      at(0, 0, 0, () => {
        for (let r = -1; r <= 1; r++) {
          for (let col = -3; col <= 3; col++) {
            const px = col * 36 + (r % 2 ? 12 : 0);
            const py = r * 26;
            if (Math.hypot(px / 145, py / 58) > 0.92) continue;
            const dCol = colorAt(
              clamp(fryLevel + r * 0.06),
              0xfaf0df,
              0xffe09c,
              0xe48d28,
              0x8c3712,
            );
            shape(
              `M${px} ${py - 14 * puff}L${px + 18} ${py}L${px} ${py + 14 * puff}L${px - 18} ${py}Z`,
              dCol,
              ink,
              1.9,
            );
            line(
              `M${px - 9} ${py - 3}L${px} ${py - 9 * puff}`,
              "#fff7db88",
              1.6,
            );
          }
        }
      });
    }

    // Sweet & sour amber red glaze overlay
    if (sauceRatio > 0.02) {
      fade(clamp(sauceRatio), () => {
        shape(
          "M-112 -46Q-52 -66 12 -32Q72 -62 132 -18Q126 32 62 46Q4 24 -52 48Q-118 32 -112 -46Z",
          wash(-60, 110, "#e63c1e", "#b52113", "#7d130b"),
          null,
        );
        line(
          "M-86 -28Q-34 -46 18 -18M44 -28Q84 -38 112 -12M-64 20Q-14 34 38 18",
          "#fff5d1b8",
          5,
        );
        // Green peas & golden pine nuts
        const peas = [
          [-74, -18],
          [-26, 16],
          [24, -22],
          [78, 8],
          [12, 26],
          [104, -10],
          [-52, 24],
        ];
        peas.forEach(([x, y], i) => {
          if (i / peas.length <= sauceRatio) {
            oval(x, y, 7, 6.5, i % 2 ? "#59a841" : "#f5cf74", ink, 1.5);
            oval(x - 2, y - 2, 2, 1.6, shine);
          }
        });
      });
    }

    // Fish head & gill (kept expressive)
    shape(
      "M-196 4Q-166 -54 -116 -64Q-98 -6 -116 62Q-166 52 -196 4Z",
      wash(-60, 120, bodyCol, finCol),
    );
    // Gill arc (hazard in stage 1)
    line(
      "M-118 -56Q-94 -2 -118 54",
      opts.warnHazard ? "#cf351d" : ink,
      opts.warnHazard ? 5 : 3,
    );
    // Eye
    oval(-156, -16, 12, 12, "#fff8e8", ink, 2.2);
    oval(-158, -17, 5.5, 5.5, ink);
    oval(-160, -19, 2.2, 2.2, "#ffffff");
    // Smile mouth
    line("M-192 8Q-174 16 -160 12", ink, 2.6);
  }, scale);
}

const DISH_SQUIRREL_FISH = (() => {
  const weights = [20, 25, 30, 25];
  const ranks = [90, 75, 60];

  function init() {
    return {
      scaleClean: 0,
      scalePenalty: 0,
      carveScore: 0,
      carveCount: 0,
      fryScore: 0,
      fryLevel: 0.55,
      sauceScore: 0,
      sauceCoverage: 0,
    };
  }

  function rate(s) {
    const values = [
      clamp(s.scaleClean - s.scalePenalty, 0, 100),
      clamp(s.carveScore, 0, 100),
      clamp(s.fryScore, 0, 100),
      clamp(s.sauceScore, 0, 100),
    ];
    const total = Math.round(
      values.reduce((acc, v, i) => acc + (v * weights[i]) / 100, 0),
    );
    return {
      values,
      total: clamp(total, 0, 100),
      rank: "SABC"[ranks.filter((t) => total < t).length],
      labels: ["逆鳞去净", "菱形花刀", "油炸定型", "糖醋淋汁"],
      weights,
      comments: {
        S: "外酥里嫩吱啦响，苏帮大厨直呼内行！",
        A: "松鼠翘尾造型绝，酸甜挂汁真下饭！",
        B: "色泽不错，花刀和浇油再稳点就完美了！",
        C: "差点把松鼠炸成黑炭，再练一盘！",
      },
    };
  }

  function drawDish(x, y, size, s, rank) {
    at(
      x,
      y,
      -0.06,
      () => {
        const hot = rank === "S" || rank === "A";
        if (hot) oval(0, 0, 310, 230, glow(0, 0, 310, "#fff785", "#fff08e00"));
        porcelain(0, 0, 278, 152);
        drawMandarinFishBody(0, 4, 0.94, {
          scaledRatio: 1,
          carveRatio: clamp(s.carveScore / 100, 0.25, 1),
          fryLevel: clamp(s.fryLevel || 0.65, 0.2, 1),
          sauceRatio: clamp(s.sauceCoverage || s.sauceScore / 100, 0.2, 1),
          tailLift: clamp(s.fryScore / 100, 0.2, 1),
        });
        steam(0, -56, 130, hot ? 1 : 0.35);
      },
      size,
    );
  }

  function drawIcon(x, y, s = 1) {
    at(
      x,
      y,
      -0.08,
      () => {
        oval(0, 8, 52, 24, "#fffef0", ink, 1.8);
        drawMandarinFishBody(0, 2, 0.22, {
          carveRatio: 1,
          fryLevel: 0.68,
          sauceRatio: 0.9,
          tailLift: 0.85,
        });
      },
      s,
    );
  }

  // Stage 1: Reverse scrubbing fish scales
  function scaleStage() {
    const s = runState;
    const scales = [];
    for (let row = -2; row <= 2; row++) {
      for (let col = -3; col <= 3; col++) {
        const sx = 456 + col * 37 + (row % 2 ? 16 : 0);
        const sy = 326 + row * 24;
        if (Math.hypot((sx - 455) / 146, (sy - 326) / 60) < 0.92) {
          scales.push({ x: sx, y: sy, gone: false, pop: 0 });
        }
      }
    }
    let pointer = null,
      lastX = 0,
      lastY = 0,
      toolX = 640,
      toolY = 320,
      warnCooldown = 0,
      doneAt = -1;

    function scrub(x, y) {
      const dx = x - lastX;
      toolX = x;
      toolY = y;
      // Hazard: gill (-118) or dorsal fin (y < 252)
      const hitGill = Math.hypot(x - 332, y - 326) < 34;
      const hitFin = x > 360 && x < 580 && y > 218 && y < 262;
      if ((hitGill || hitFin) && warnCooldown <= 0 && Math.abs(dx) > 2) {
        warnCooldown = 0.55;
        s.scalePenalty = Math.min(30, s.scalePenalty + 8);
        impact(5);
        sound("hit");
        flash("刮到鱼鳃/鱼鳍 −8", 450, 108);
      }
      // Reverse direction (right -> left) removes scales fast; forward removes slower
      const reverse = dx < -1.2;
      let removed = 0;
      for (const sc of scales) {
        if (sc.gone) continue;
        if (Math.hypot(x - sc.x, y - sc.y) < (reverse ? 36 : 18)) {
          sc.gone = true;
          removed++;
          burst(sc.x, sc.y, "#e8f8ff", 5);
        }
      }
      if (removed) {
        sound("scrape");
        const cleanCount = scales.filter((sc) => sc.gone).length;
        s.scaleClean = Math.round((cleanCount / scales.length) * 100);
        if (cleanCount === scales.length && doneAt < 0) {
          doneAt = time;
          flash("鱼鳞刮净！", 450, 108);
        }
      }
      lastX = x;
      lastY = y;
    }

    return {
      down(x, y, id) {
        pointer = id;
        lastX = x;
        lastY = y;
        scrub(x, y);
      },
      move(x, y, id) {
        if (id === pointer) scrub(x, y);
      },
      up(x, y, id) {
        if (id === pointer) pointer = null;
      },
      blur() {
        pointer = null;
      },
      update(dt) {
        warnCooldown = Math.max(0, warnCooldown - dt);
        if (doneAt >= 0 && time - doneAt > 0.65) {
          enter(2);
          return;
        }
        if (time >= 18) enter(2);
      },
      draw() {
        table();
        // Wet wooden chopping table
        wood(70, 118, 760, 424, 24);
        oval(450, 344, 286, 134, "#79b9b833");
        drawMandarinFishBody(455, 326, 1.02, {
          warnHazard: true,
        });
        // Draw remaining scales with pearlescent sheen
        for (const sc of scales) {
          if (sc.gone) continue;
          at(sc.x, sc.y, 0, () => {
            shape(
              "M-14 -8Q4 -16 14 0Q4 16 -14 8Q-6 0 -14 -8Z",
              wash(-12, 24, "#eef7f5", "#9db4b2", "#6e8789"),
              ink,
              1.6,
            );
            oval(2, -4, 4, 2.2, "#ffffffb0");
          });
        }
        // Subtle direction guide arrows (right -> left)
        if (s.scaleClean < 25) {
          fade(0.65 + 0.25 * Math.sin(time * 5), () => {
            line("M596 438H324M348 424L320 438L348 452", red, 4.5);
            label("按住从尾向头逆鳞搓刮", 460, 474, 22, ink);
          });
        }
        // Hand-drawn brass fish scaler
        at(toolX, toolY, pointer ? -0.42 : -0.2, () => {
          shadow(8, 18, 42, 14);
          wood(14, -10, 74, 20, 8);
          shape(
            "M-32 -14H18V14H-32Q-44 0 -32 -14Z",
            wash(-14, 28, "#f0d07a", "#b07d2f"),
          );
          for (let i = -24; i <= 6; i += 8) oval(i, 0, 2.6, 5, "#6b4719");
        });
        hud(
          "剩余 " + Math.max(0, Math.ceil(18 - time)) + " 秒",
          "刮净度 " + s.scaleClean + "%",
          "避开红鳃与背鳍",
        );
      },
    };
  }

  // Stage 2: Diagonal criss-cross diamond scoring trace
  function carveStage() {
    const s = runState;
    const guides = [
      { x1: 355, y1: 278, x2: 432, y2: 378 },
      { x1: 425, y1: 274, x2: 502, y2: 378 },
      { x1: 495, y1: 278, x2: 568, y2: 372 },
      { x1: 432, y1: 278, x2: 355, y2: 378 },
      { x1: 502, y1: 274, x2: 425, y2: 378 },
      { x1: 568, y1: 278, x2: 495, y2: 372 },
    ];
    let idx = 0,
      tracing = null,
      points = [],
      scoreSum = 0,
      slashT = -1,
      slashSeg = null,
      doneAt = -1;

    function distToSeg(px, py, g) {
      const dx = g.x2 - g.x1,
        dy = g.y2 - g.y1;
      const len2 = dx * dx + dy * dy || 1;
      const t = clamp(((px - g.x1) * dx + (py - g.y1) * dy) / len2);
      return Math.hypot(px - (g.x1 + t * dx), py - (g.y1 + t * dy));
    }

    function commitTrace() {
      if (idx >= guides.length || points.length < 2) {
        points = [];
        return;
      }
      const g = guides[idx];
      const first = points[0],
        last = points[points.length - 1];
      const len = Math.hypot(last.x - first.x, last.y - first.y);
      if (len < 36) {
        points = [];
        return;
      }
      const avgErr =
        points.reduce((sum, pt) => sum + distToSeg(pt.x, pt.y, g), 0) /
        points.length;
      const endErr = Math.min(
        Math.hypot(first.x - g.x1, first.y - g.y1) +
          Math.hypot(last.x - g.x2, last.y - g.y2),
        Math.hypot(first.x - g.x2, first.y - g.y2) +
          Math.hypot(last.x - g.x1, last.y - g.y1),
      );
      const sc = clamp(Math.round(108 - avgErr * 1.65 - endErr * 0.25), 35, 100);
      scoreSum += sc;
      idx++;
      s.carveCount = idx;
      s.carveScore = Math.round(scoreSum / idx);
      slashT = time;
      slashSeg = g;
      impact(4);
      sound("cut", idx);
      burst((g.x1 + g.x2) / 2, (g.y1 + g.y2) / 2, "#fff3df", 10);
      flash(sc >= 88 ? "完美花刀！" : sc >= 65 ? "花刀工整" : "稍有歪斜", 450, 106);
      points = [];
      if (idx >= guides.length) doneAt = time;
    }

    return {
      down(x, y, id) {
        if (idx >= guides.length) return;
        tracing = id;
        points = [{ x, y }];
      },
      move(x, y, id) {
        if (id !== tracing || idx >= guides.length) return;
        points.push({ x, y });
        const g = guides[idx];
        const dEnd = Math.hypot(x - g.x2, y - g.y2);
        const dStart = Math.hypot(points[0].x - g.x1, points[0].y - g.y1);
        if (points.length > 5 && dStart < 54 && dEnd < 30) {
          tracing = null;
          commitTrace();
        }
      },
      up(x, y, id) {
        if (id !== tracing) return;
        tracing = null;
        commitTrace();
      },
      space() {
        // Keyboard accessibility: auto-trace current guide cleanly
        if (idx >= guides.length) return;
        const g = guides[idx];
        points = [
          { x: g.x1, y: g.y1 },
          { x: (g.x1 + g.x2) / 2, y: (g.y1 + g.y2) / 2 },
          { x: g.x2, y: g.y2 },
        ];
        commitTrace();
      },
      update() {
        if (doneAt >= 0 && time - doneAt > 0.7) enter(3);
      },
      draw() {
        table();
        wood(66, 118, 768, 424, 24);
        drawMandarinFishBody(455, 326, 1.06, {
          scaledRatio: 1,
          carveRatio: idx / guides.length,
        });
        // Draw completed cuts
        for (let i = 0; i < idx; i++) {
          const g = guides[i];
          line(`M${g.x1} ${g.y1}L${g.x2} ${g.y2}`, "#8a2f22", 4.5);
          line(`M${g.x1 + 2} ${g.y1}L${g.x2 + 2} ${g.y2}`, "#ffebd1aa", 1.8);
        }
        // Active guide dashed line + glowing start dot
        if (idx < guides.length) {
          const g = guides[idx];
          c.save();
          c.setLineDash([10, 8]);
          line(`M${g.x1} ${g.y1}L${g.x2} ${g.y2}`, "#e3841f", 4.5);
          c.restore();
          const pulse = 1 + 0.16 * Math.sin(time * 7);
          oval(g.x1, g.y1, 13 * pulse, 13 * pulse, red, cream, 2.5);
          oval(g.x2, g.y2, 9, 9, gold, ink, 2);
        }
        // User trace line
        if (points.length > 1) {
          const d =
            "M" +
            points
              .map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
              .join("L");
          line(d, "#fffef0", 5);
        }
        // Slash gleam
        if (slashSeg && time - slashT < 0.2) {
          fade(1 - (time - slashT) / 0.2, () =>
            line(
              `M${slashSeg.x1} ${slashSeg.y1}L${slashSeg.x2} ${slashSeg.y2}`,
              "#ffffff",
              10,
            ),
          );
        }
        label("沿金色虚线从红点一笔划切出菱形花刀（或按空格）", 450, 502, 21);
        hud(
          "花刀 " + idx + " / " + guides.length,
          "刀工 " + s.carveScore + " 分",
          "松鼠蓬松基础",
        );
      },
    };
  }

  // Stage 3: Flour dusting + ladle pull-to-baste hot oil & crisp lift
  function fryStage() {
    const s = runState;
    let phase = "dust", // "dust" -> "fry"
      dustCount = 0,
      bastes = 0,
      fryLevel = 0.08,
      ladleDrag = null,
      dragStartY = 0,
      pullAmt = 0,
      pourT = -1,
      doneAt = -1;

    function doDust() {
      if (phase !== "dust") return;
      dustCount++;
      impact(3);
      sound("scrape");
      burst(450, 310, "#fffdf5", 18);
      if (dustCount >= 6) {
        phase = "fry";
        loopSound("sizzle");
        flash("下热油锅！下拉铜勺浇油定型", 450, 106);
      }
    }

    function doBaste() {
      bastes++;
      pourT = time;
      fryLevel = clamp(fryLevel + 0.14, 0, 1);
      impact(4);
      sound("cook");
      burst(450, 290, "oil", 18);
      flash("热油浇头 " + bastes + " / 4", 450, 106);
    }

    function liftFish() {
      if (phase !== "fry" || doneAt >= 0) return;
      stopLoops();
      const targetDist = Math.abs(fryLevel - 0.68);
      const colorScore = clamp(Math.round(105 - targetDist * 190), 25, 100);
      const basteBonus = Math.min(4, bastes) * 6;
      s.fryLevel = fryLevel;
      s.fryScore = clamp(Math.round(colorScore * 0.76 + basteBonus), 25, 100);
      doneAt = time;
      sound("cook");
      flash(
        fryLevel >= 0.54 && fryLevel <= 0.8
          ? "金黄酥脆 · 完美起锅！"
          : fryLevel < 0.54
            ? "略欠火候"
            : "稍稍炸过头了",
        450,
        106,
      );
    }

    return {
      down(x, y, id) {
        if (doneAt >= 0) return;
        if (phase === "dust") {
          doDust();
          return;
        }
        // Lift button
        if (x >= 662 && x <= 864 && y >= 472 && y <= 552) {
          liftFish();
          return;
        }
        // Ladle pull
        if (x >= 640 && y >= 150 && y <= 440) {
          ladleDrag = id;
          dragStartY = y;
          pullAmt = 0;
        } else {
          // Convenient click on oil pot also triggers a baste if user taps
          doBaste();
        }
      },
      move(x, y, id) {
        if (id !== ladleDrag) return;
        pullAmt = clamp((y - dragStartY) / 110, 0, 1);
      },
      up(x, y, id) {
        if (id !== ladleDrag) return;
        ladleDrag = null;
        if (pullAmt >= 0.35) doBaste();
        pullAmt = 0;
      },
      space() {
        if (doneAt >= 0) return;
        if (phase === "dust") doDust();
        else if (bastes < 4) doBaste();
        else liftFish();
      },
      update(dt) {
        if (doneAt >= 0) {
          if (time - doneAt > 0.75) enter(4);
          return;
        }
        if (phase === "fry") {
          fryLevel = clamp(fryLevel + dt * 0.042, 0, 1);
          modulate(1400 + fryLevel * 900, 0.14);
          if (Math.random() < dt * 12)
            burst(290 + Math.random() * 280, 310, "oil", 1);
          if (fryLevel >= 0.99) liftFish();
        }
      },
      draw() {
        box(0, 0, 900, 600, wash(0, 600, "#bc8154", "#f8dca6", "#8c4f2b"));
        if (phase === "dust") {
          wood(80, 130, 740, 400, 24);
          drawMandarinFishBody(450, 325, 1.04, {
            scaledRatio: 1,
            carveRatio: 1,
            fryLevel: 0,
          });
          // White flour coat overlay
          fade((dustCount / 6) * 0.65, () =>
            oval(450, 325, 170, 76, "#fffef8"),
          );
          button(320, 466, 260, 64, "拍匀干淀粉 " + dustCount + "/6");
          hud("拍粉裹衣", "裹粉进度 " + dustCount + " / 6", "点击或按空格抖粉");
        } else {
          // Deep amber oil wok
          shadow(410, 342, 285, 155);
          oval(410, 326, 276, 146, "#3a3d40", ink, 4);
          oval(
            410,
            326,
            254,
            128,
            glow(410, 320, 250, "#ffd45b", "#e88d1d", "#9e4914"),
            ink,
          );
          // Bubbling oil rings
          for (let i = 0; i < 12; i++) {
            const bx = 220 + ((i * 87 + time * 24) % 380);
            const by = 248 + ((i * 53) % 150);
            const br = 5 + 6 * Math.abs(Math.sin(time * 5 + i));
            oval(bx, by, br, br * 0.6, "#fff7cb80", "#f5a53080", 1.5);
          }
          drawMandarinFishBody(410, 316, 0.92, {
            scaledRatio: 1,
            carveRatio: 1,
            fryLevel,
            tailLift: clamp(bastes / 4, 0, 1),
          });
          // Oil pouring arc animation
          if (time - pourT < 0.4) {
            const p = (time - pourT) / 0.4;
            fade(1 - p, () => {
              shape(
                `M685 240Q540 160 ${410 + (p - 0.5) * 90} 312`,
                null,
                "#ffbe2e",
                14 * (1 - p * 0.5),
              );
            });
          }
          steam(410, 210, 130, 0.85);

          // Copper oil ladle (pull down to baste)
          const ly = 250 + pullAmt * 110;
          at(758, ly, -0.35 - pullAmt * 0.35, () => {
            wood(10, -8, 120, 18, 7);
            oval(-14, 0, 36, 26, wash(-24, 48, "#f0b95b", "#9e5c21"), ink, 3);
            oval(-14, -3, 25, 16, "#ffbe2e");
          });
          label("下拉铜勺浇油", 760, 412, 20);

          // Golden crispness meter
          box(662, 108, 202, 86, "#fff4d8", 14, ink);
          label("金黄酥脆度", 763, 134, 19);
          box(680, 158, 166, 18, "#e6d2a4", 9);
          box(680 + 166 * 0.54, 158, 166 * 0.26, 18, "#6db548", 5);
          oval(680 + 166 * fryLevel, 167, 8, 13, red, cream, 2);

          button(
            662,
            472,
            202,
            76,
            "起锅捞鱼",
            fryLevel >= 0.52 ? red : "#8a7865",
          );
          hud(
            "浇油定型 " + bastes + " / 4",
            "油炸金黄 " + Math.round(fryLevel * 100) + "%",
            "金黄区点击起锅",
          );
        }
      },
    };
  }

  // Stage 4: S-curve sweet & sour amber glaze pouring
  function sauceStage() {
    const s = runState;
    const nodes = [];
    for (let i = 0; i < 12; i++) {
      const t = i / 11;
      nodes.push({
        x: 280 + t * 340,
        y: 324 + Math.sin(t * pi * 2.2) * 58,
        hit: false,
      });
    }
    let pouring = null,
      spoonX = 280,
      spoonY = 260,
      trail = [],
      doneAt = -1;

    function pourAt(x, y) {
      spoonX = x;
      spoonY = y;
      trail.push({ x, y });
      if (trail.length > 140) trail.shift();
      let newHit = false;
      for (const nd of nodes) {
        if (!nd.hit && Math.hypot(x - nd.x, y - nd.y) < 42) {
          nd.hit = true;
          newHit = true;
          burst(nd.x, nd.y, "#ff5533", 6);
        }
      }
      if (newHit) {
        sound("cook");
        const count = nodes.filter((n) => n.hit).length;
        s.sauceCoverage = count / nodes.length;
        s.sauceScore = Math.round(s.sauceCoverage * 100);
        if (count === nodes.length && doneAt < 0) {
          doneAt = time;
          impact(4);
          flash("吱啦挂汁 · 撒松子青豆！", 450, 106);
        }
      }
    }

    return {
      down(x, y, id) {
        if (doneAt >= 0) return;
        pouring = id;
        pourAt(x, y);
      },
      move(x, y, id) {
        if (id === pouring && doneAt < 0) pourAt(x, y);
      },
      up(x, y, id) {
        if (id === pouring) pouring = null;
      },
      space() {
        // Auto-advance next node for keyboard users
        const next = nodes.find((n) => !n.hit);
        if (next) pourAt(next.x, next.y);
      },
      update() {
        if (doneAt >= 0 && time - doneAt > 0.9) {
          enter(5);
          return;
        }
        if (time >= 16) {
          const count = nodes.filter((n) => n.hit).length;
          s.sauceCoverage = count / nodes.length;
          s.sauceScore = Math.round(s.sauceCoverage * 100);
          enter(5);
        }
      },
      draw() {
        table();
        porcelain(450, 326, 290, 162);
        drawMandarinFishBody(450, 324, 1.0, {
          scaledRatio: 1,
          carveRatio: clamp(s.carveScore / 100, 0.3, 1),
          fryLevel: s.fryLevel || 0.68,
          sauceRatio: s.sauceCoverage,
          tailLift: clamp(s.fryScore / 100, 0.3, 1),
        });
        // S-curve guide dots
        c.save();
        c.setLineDash([8, 8]);
        const d =
          "M" + nodes.map((n) => `${n.x.toFixed(0)} ${n.y.toFixed(0)}`).join("L");
        line(d, "#fff4cf99", 4);
        c.restore();
        for (const nd of nodes) {
          if (nd.hit) continue;
          oval(nd.x, nd.y, 11, 11, "#e63c1eaa", cream, 2);
        }
        // Glossy poured sauce trail
        if (trail.length > 1) {
          const td =
            "M" + trail.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join("L");
          line(td, "#c92412cc", 18);
          line(td, "#ff8b5ea0", 6);
        }
        if (s.sauceCoverage > 0.15) steam(450, 260, 150, s.sauceCoverage);

        // Sauce ladle
        at(spoonX + 26, spoonY - 34, pouring ? -0.58 : -0.22, () => {
          wood(16, -6, 98, 16, 7);
          oval(-8, 0, 30, 22, wash(-20, 40, "#e2a246", "#8c4c1c"), ink, 2.6);
          oval(-8, -2, 21, 13, "#cf2815");
        });
        label("按住铜勺沿 S 形曲线浇满糖醋汁", 450, 528, 22);
        hud(
          "剩余 " + Math.max(0, Math.ceil(16 - time)) + " 秒",
          "糖醋覆盖 " + s.sauceScore + "%",
          "浇满自动撒松子青豆",
        );
      },
    };
  }

  return {
    id: "squirrel-fish",
    index: 2,
    name: "松鼠桂鱼",
    cuisine: "苏帮名菜",
    tagline: "逆鳞刮净 · 十字花刀 · 淋油定型 · 糖醋吱啦",
    stageNames: ["刮鳞", "花刀", "油炸", "淋汁", "评分"],
    tips: [
      "按住从鱼尾向鱼头逆向搓刮去鳞，避开红鳃与背鳍",
      "按住从鱼尾向鱼头逆向搓刮去鳞，避开红鳃与背鳍",
      "按住从红点沿金色虚线一笔划过，刻出菱形花刀（或按空格）",
      "先点击拍粉 6 次，下锅后下拉铜勺浇热油 4 次，金黄区点起锅",
      "按住铜勺沿 S 形曲线均匀浇淋糖醋汁",
      "点击再做一盘或返回菜谱挑战其他名菜",
    ],
    unlocked: true,
    init,
    rate,
    drawDish,
    drawIcon,
    stages: [null, scaleStage, carveStage, fryStage, sauceStage],
  };
})();
