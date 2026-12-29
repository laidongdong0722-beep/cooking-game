// Dish #4: 东坡肉（浙菜经典）
// 4 bespoke mini-games: blowtorch even pigskin searing -> sequential straw-rope cross-tying & knot tightening -> tilting Shaoxing wine jug with inertia -> pulling wooden bellows for gentle simmer + flipping twice.

function drawDongpoSquare(cx, cy, size, opts = {}) {
  const {
    sear = 0,
    tied = false,
    glaze = 0,
    flipped = false,
  } = opts;
  at(
    cx,
    cy,
    0,
    () => {
      const topCol = colorAt(
        clamp(glaze + sear * 0.35),
        0xe0a16b,
        0xc76926,
        0x8a2410,
        0x4d1007,
      );
      const fatCol = colorAt(glaze, 0xfff0d4, 0xf7cf8a, 0xd98b41);
      const leanCol = colorAt(glaze, 0xcf4f42, 0x9e3523, 0x6b1d12);
      shadow(0, 74, 128, 34);
      // 3D layered square belly block
      box(-96, -54, 192, 118, leanCol, 16, ink, 3.2);
      box(-94, -18, 188, 30, fatCol, 6, null);
      box(-94, 24, 188, 22, fatCol, 6, null);
      // Top braised skin
      box(-96, -68, 192, 46, wash(-68, 46, topCol, "#5c170b"), 14, ink, 3.2);
      // Mirror glaze highlight
      if (glaze > 0.35) {
        fade(clamp((glaze - 0.3) * 1.4), () => {
          line("M-74 -52Q-12 -62 66 -50M-58 -36H22", "#fff8dcf0", 6);
        });
      }
      // Cross-tied golden straw rope
      if (tied) {
        box(-99, -12, 198, 14, wash(-12, 14, "#f5d378", "#b58231"), 4, ink, 2);
        box(-8, -71, 16, 138, wash(-71, 138, "#f5d378", "#b58231"), 4, ink, 2);
        oval(0, -4, 16, 12, "#ebbd5b", ink, 2.2);
        line("M-6 -4L-28 16M6 -4L28 14", "#d9a243", 5);
      }
      if (flipped) label("浸卤入味中", 0, 86, 17, "#9c401d");
    },
    size,
  );
}

const DISH_DONGPO_PORK = (() => {
  const weights = [20, 25, 25, 30];
  const ranks = [90, 75, 60];

  function init() {
    return {
      searScore: 0,
      tieScore: 0,
      wineScore: 0,
      wineLevel: 0,
      braiseScore: 0,
      glaze: 0.25,
    };
  }

  function rate(s) {
    const values = [
      clamp(s.searScore, 0, 100),
      clamp(s.tieScore, 0, 100),
      clamp(s.wineScore, 0, 100),
      clamp(s.braiseScore, 0, 100),
    ];
    const total = Math.round(
      values.reduce((acc, v, i) => acc + (v * weights[i]) / 100, 0),
    );
    return {
      values,
      total: clamp(total, 0, 100),
      rank: "SABC"[ranks.filter((t) => total < t).length],
      labels: ["炙皮去毛", "稻草捆扎", "黄酒控量", "文火收汁"],
      weights,
      comments: {
        S: "红亮似玛瑙、筷夹颤巍巍，苏学士点赞！",
        A: "酒香醇厚肥而不腻，配青菜绝佳！",
        B: "入味了，火候再柔和些色泽更亮！",
        C: "差点炖散或收糊，文火慢功再试一次！",
      },
    };
  }

  function drawDish(x, y, size, s, rank) {
    at(
      x,
      y,
      0,
      () => {
        const hot = rank === "S" || rank === "A";
        if (hot) oval(0, 0, 285, 220, glow(0, 0, 285, "#ffe488aa", "#ffe48800"));
        shadow(0, 48, 198, 76);
        // Celadon lidded claypot bowl
        shape(
          "M-178 -10Q-160 112 0 118Q160 112 178 -10Z",
          wash(-10, 130, "#a8cec0", "#4b7b72"),
        );
        oval(0, -10, 178, 66, "#d9ede3", ink, 3.5);
        oval(0, -4, 152, 52, glow(0, 0, 150, "#6e1b0d", "#b54917"), ink, 2.5);
        // Bok choy leaves garnish
        leaf(-118, 22, -0.4, 0.9);
        leaf(118, 22, 3.5, 0.9);
        drawDongpoSquare(0, -16, 0.88, {
          sear: clamp(s.searScore / 100),
          tied: true,
          glaze: clamp(s.glaze || 0.85, 0.25, 1),
        });
        steam(0, -82, 108, hot ? 1 : 0.35);
      },
      size,
    );
  }

  function drawIcon(x, y, s = 1) {
    at(
      x,
      y,
      0,
      () => {
        oval(0, 10, 42, 20, "#9dc5b8", ink, 1.8);
        drawDongpoSquare(0, 2, 0.24, { tied: true, glaze: 0.92 });
      },
      s,
    );
  }

  // Stage 1: Dragging blowtorch to evenly sear pigskin bristles without burning
  function searStage() {
    const s = runState;
    const spots = [];
    for (let r = 0; r < 4; r++) {
      for (let col = 0; col < 4; col++) {
        spots.push({
          x: 318 + col * 88,
          y: 238 + r * 64,
          heat: 0,
        });
      }
    }
    let dragging = null,
      tx = 680,
      ty = 260,
      doneAt = -1;

    function computeScore() {
      let sum = 0;
      for (const sp of spots) {
        if (sp.heat < 0.5) sum += sp.heat * 100;
        else if (sp.heat <= 1.25) sum += 100;
        else sum += Math.max(20, 100 - (sp.heat - 1.25) * 110);
      }
      return Math.round(sum / spots.length);
    }

    return {
      down(x, y, id) {
        dragging = id;
        tx = x;
        ty = y;
        loopSound("sizzle");
      },
      move(x, y, id) {
        if (id === dragging) {
          tx = x;
          ty = y;
        }
      },
      up(x, y, id) {
        if (id === dragging) {
          dragging = null;
          stopLoops();
        }
      },
      blur() {
        dragging = null;
        stopLoops();
      },
      space() {
        // Keyboard sweep helper
        const next = spots.find((sp) => sp.heat < 0.75);
        if (next) {
          next.heat = 0.85;
          sound("cook");
          s.searScore = computeScore();
          if (spots.every((sp) => sp.heat >= 0.55) && doneAt < 0) doneAt = time;
        }
      },
      update(dt) {
        if (doneAt >= 0) {
          if (time - doneAt > 0.7) {
            stopLoops();
            enter(2);
          }
          return;
        }
        if (dragging !== null) {
          modulate(1500, 0.14);
          for (const sp of spots) {
            const d = Math.hypot(tx - 46 - sp.x, ty + 16 - sp.y);
            if (d < 54) {
              const prev = sp.heat;
              sp.heat = Math.min(1.8, sp.heat + dt * 0.92);
              if (prev < 1.25 && sp.heat >= 1.25) {
                burst(sp.x, sp.y, "#2e241f", 8);
                flash("停留太久烤糊了！快挪开", 450, 104);
              }
            }
          }
          s.searScore = computeScore();
          if (spots.every((sp) => sp.heat >= 0.55)) {
            doneAt = time;
            stopLoops();
            flash("猪皮金黄去毛完成！", 450, 104);
          }
        }
        if (time >= 18) {
          stopLoops();
          s.searScore = computeScore();
          enter(2);
        }
      },
      draw() {
        box(0, 0, 900, 600, wash(0, 600, "#75523e", "#402a20"));
        // Wire grill grate
        for (let x = 180; x <= 720; x += 45) line(`M${x} 165V490`, "#9ba3a6", 4);
        for (let y = 175; y <= 485; y += 52) line(`M175 ${y}H725`, "#737a7d", 3);
        // Large pigskin face up
        shadow(450, 344, 214, 152);
        box(252, 188, 396, 286, wash(188, 286, "#f7dcc0", "#dfb088"), 28, ink, 4);
        // Heat spots & bristles
        for (const sp of spots) {
          const col = colorAt(
            clamp(sp.heat / 1.4),
            0xf7dcc0,
            0xe09b4a,
            0x9e4b19,
            0x2d1d17,
          );
          oval(sp.x, sp.y, 44, 32, col);
          if (sp.heat < 0.55) {
            // Tiny bristles still visible
            line(
              `M${sp.x - 10} ${sp.y - 6}L${sp.x - 14} ${sp.y - 16}M${sp.x + 8} ${sp.y + 4}L${sp.x + 12} ${sp.y - 6}M${sp.x} ${sp.y + 8}L${sp.x - 3} ${sp.y - 2}`,
              "#422a1d",
              2,
            );
          } else if (sp.heat <= 1.25) {
            star(sp.x, sp.y, 0.65);
          }
        }
        // Hand-drawn kitchen blowtorch
        at(tx, ty, -0.32, () => {
          if (dragging !== null) {
            shape(
              "M-36 6Q-92 -12 -118 8Q-90 26 -36 14Z",
              wash(-12, 36, "#ff7b1c", "#ffd647"),
              null,
            );
            shape("M-36 8Q-68 2 -78 9Q-66 16 -36 12Z", "#8cf2ff", null);
          }
          box(-38, -2, 62, 20, "#667175", 6, ink, 2.5);
          box(18, -14, 48, 84, wash(-14, 84, "#d45a2a", "#822712"), 12, ink, 3);
        });
        const okCount = spots.filter((sp) => sp.heat >= 0.55).length;
        hud(
          "剩余 " + Math.max(0, Math.ceil(18 - time)) + " 秒",
          "已炙净 " + okCount + " / 16",
          "匀速扫烤去毛，勿烤糊",
        );
      },
    };
  }

  // Stage 2: Sequential straw-rope cross-tying & knot tightening
  function tieStage() {
    const s = runState;
    const nodes = [
      { x: 296, y: 318, lbl: "1 左" },
      { x: 604, y: 318, lbl: "2 右" },
      { x: 450, y: 196, lbl: "3 上" },
      { x: 450, y: 446, lbl: "4 下" },
      { x: 450, y: 318, lbl: "5 结" },
    ];
    let step = 0,
      knots = 0,
      pointer = null,
      px = 450,
      py = 318,
      doneAt = -1;

    function hitNode(x, y) {
      if (doneAt >= 0) return;
      if (step < nodes.length) {
        const nd = nodes[step];
        if (Math.hypot(x - nd.x, y - nd.y) < 54) {
          step++;
          sound("tie");
          burst(nd.x, nd.y, gold, 8);
          if (step === nodes.length) flash("绕绳完成！连点中心 3 下拉紧打结", 450, 104);
        }
      } else if (Math.hypot(x - 450, y - 318) < 76) {
        knots++;
        impact(4);
        sound("tie", knots);
        burst(450, 318, gold, 12);
        if (knots >= 3) {
          s.tieScore = clamp(Math.round(108 - time * 2.4), 55, 100);
          doneAt = time;
          flash("方肉捆扎紧实！", 450, 104);
        }
      }
    }

    return {
      down(x, y, id) {
        pointer = id;
        px = x;
        py = y;
        hitNode(x, y);
      },
      move(x, y, id) {
        if (id !== pointer) return;
        px = x;
        py = y;
        if (step < nodes.length) hitNode(x, y);
      },
      up(x, y, id) {
        if (id === pointer) pointer = null;
      },
      space() {
        if (step < nodes.length) hitNode(nodes[step].x, nodes[step].y);
        else hitNode(450, 318);
      },
      update() {
        if (doneAt >= 0 && time - doneAt > 0.7) enter(3);
        if (time >= 16 && doneAt < 0) {
          s.tieScore = Math.round(((step + knots) / 8) * 100);
          enter(3);
        }
      },
      draw() {
        table();
        wood(120, 118, 660, 424, 24);
        const squeeze = 1 - knots * 0.025;
        at(450, 326, 0, () => {
          drawDongpoSquare(0, 0, 1.32, { sear: 0.75, tied: false });
        }, squeeze, 1 / squeeze);
        // Straw rope segments completed
        if (step >= 2)
          box(316, 311, 268, 16, wash(311, 16, "#f7d97e", "#b58231"), 5, ink, 2.2);
        if (step >= 4)
          box(442, 232, 16, 178, wash(232, 178, "#f7d97e", "#b58231"), 5, ink, 2.2);
        if (step > 0 && step < nodes.length && pointer !== null) {
          const prev = nodes[step - 1];
          line(`M${prev.x} ${prev.y}L${px} ${py}`, "#f5cf6e", 8);
        }
        // Highlight target node
        if (step < nodes.length) {
          const nd = nodes[step];
          const p = 1 + 0.14 * Math.sin(time * 8);
          oval(nd.x, nd.y, 26 * p, 26 * p, red, cream, 3);
          label(nd.lbl, nd.x, nd.y, 17, cream);
        } else {
          // Center knot tightening button
          oval(450, 318, 32 - knots * 3, 24 - knots * 2, "#f0bf54", ink, 3);
          label("拉紧 " + knots + "/3", 450, 318, 16, ink);
        }
        hud(
          "剩余 " + Math.max(0, Math.ceil(16 - time)) + " 秒",
          step < nodes.length ? "按序绕稻草 " + step + "/5" : "拉紧打结 " + knots + "/3",
          "顺红点绕绳再点中心打结",
        );
      },
    };
  }

  // Stage 3: Claypot onion/ginger bed + inertial tilting Shaoxing wine jug
  function wineStage() {
    const s = runState;
    let bedSteps = 0, // 0: add scallions/ginger, 1: place pork, 2: pour wine
      pouring = null,
      angle = 0,
      level = 0,
      doneAt = -1;

    function finishPour() {
      if (bedSteps < 2 || doneAt >= 0) return;
      stopLoops();
      const targetErr = Math.abs(level - 0.78);
      s.wineLevel = level;
      s.wineScore = clamp(Math.round(108 - targetErr * 250), 25, 100);
      doneAt = time;
      sound("cook");
      flash(
        level >= 0.68 && level <= 0.88
          ? "滴水不加 · 黄酒精准到位！"
          : level < 0.68
            ? "黄酒偏少易干锅"
            : "倒太多溢出来了！",
        450,
        104,
      );
    }

    return {
      down(x, y, id) {
        if (doneAt >= 0) return;
        if (bedSteps === 0) {
          bedSteps = 1;
          sound("dig");
          burst(370, 380, "#64a844", 12);
          flash("葱姜铺底完成，点砂锅放入方肉", 450, 104);
          return;
        }
        if (bedSteps === 1) {
          bedSteps = 2;
          sound("cut");
          flash("按住酒坛倒黄酒，在金色刻度区松手后盖盖", 450, 104);
          return;
        }
        if (x >= 638 && x <= 858 && y >= 474 && y <= 550) {
          finishPour();
          return;
        }
        pouring = id;
        loopSound("sizzle");
      },
      up(x, y, id) {
        if (id === pouring) {
          pouring = null;
          stopLoops();
        }
      },
      blur() {
        pouring = null;
        stopLoops();
      },
      space() {
        if (doneAt >= 0) return;
        if (bedSteps < 2) {
          bedSteps++;
          sound("dig");
        } else if (level < 0.76) {
          level = 0.78;
          finishPour();
        } else {
          finishPour();
        }
      },
      update(dt) {
        if (doneAt >= 0) {
          if (time - doneAt > 0.75) enter(4);
          return;
        }
        if (bedSteps === 2) {
          const targetAngle = pouring !== null ? -0.92 : 0;
          angle = mix(angle, targetAngle, clamp(dt * 6.5));
          if (angle < -0.35) {
            const flow = (-angle - 0.35) * 0.42;
            level = clamp(level + flow * dt, 0, 1.05);
            modulate(620 + level * 420, 0.12);
            if (level >= 1.04) finishPour();
          }
        }
      },
      draw() {
        table();
        // Cross-section view of traditional claypot
        shadow(370, 466, 210, 48);
        shape(
          "M184 226Q194 468 370 472Q546 468 556 226Z",
          wash(226, 250, "#b86b42", "#6b361e"),
        );
        // Inner cutaway
        box(212, 242, 316, 206, "#4d2718", 22, ink, 3);
        // Scallion & ginger bed
        if (bedSteps >= 1) {
          for (let i = 0; i < 6; i++)
            box(228 + i * 48, 412, 42, 14, i % 2 ? "#599e3d" : "#f2cf7e", 6, ink, 1.6);
        }
        // Tied Dongpo square inside pot
        if (bedSteps >= 2) {
          drawDongpoSquare(370, 354, 0.84, { sear: 0.8, tied: true, glaze: 0.2 });
        }
        // Rising amber Shaoxing wine liquid
        if (level > 0.01) {
          const h = clamp(level, 0, 1) * 184;
          box(
            216,
            444 - h,
            308,
            h,
            wash(444 - h, h, "#f0a22ecc", "#9e4810dd"),
            10,
            null,
          );
          line(`M222 ${446 - h}H518`, "#ffe8a3aa", 3);
        }
        // Target golden fill band (68% - 88%)
        const bandTop = 444 - 184 * 0.88;
        const bandH = 184 * 0.2;
        box(216, bandTop, 308, bandH, "#ffe26a28", 0, "#ffd859", 2.5);
        label("最佳黄酒线", 278, bandTop + bandH / 2, 16, "#ffe99e");

        // Shaoxing wine jug on right
        if (bedSteps === 2) {
          if (angle < -0.35) {
            line("M592 238Q520 264 466 410", "#e69624dd", 11);
          }
          at(690, 265, angle, () => {
            shadow(0, 88, 76, 22);
            shape(
              "M-36 -74H36L26 -42Q74 -16 68 54Q60 98 0 100Q-60 98 -68 54Q-74 -16 -26 -42Z",
              wash(-74, 174, "#a65c32", "#592b15"),
            );
            box(-34, -20, 68, 68, red, 6, ink, 2);
            label("花雕", 0, 14, 24, gold);
          });
          button(
            638,
            474,
            220,
            74,
            "盖盖开炖",
            level >= 0.45 ? red : "#877664",
          );
          hud(
            "绍兴花雕黄酒",
            "酒量 " + Math.round(level * 100) + "%",
            "按住倒至金线后盖盖",
          );
        } else {
          button(
            612,
            310,
            234,
            76,
            bedSteps === 0 ? "1. 铺葱姜底" : "2. 放东坡肉",
          );
          hud("砂锅码料", "步骤 " + (bedSteps + 1) + " / 3", "点击右侧按钮铺好葱姜与方肉");
        }
      },
    };
  }

  // Stage 4: Pull wooden bellows left/right for gentle simmer + flip meat twice
  function braiseStage() {
    const s = runState;
    let heat = 42,
      goodTime = 0,
      flips = 0,
      flipReadyAt = 5.5,
      rodX = 152,
      dragging = null,
      lastRodX = 152,
      lastKey = "",
      finishAt = -1;

    function pumpBellows(delta) {
      const boost = clamp(Math.abs(delta) * 0.22, 0, 10);
      if (boost > 1.2) {
        heat = clamp(heat + boost, 0, 100);
        if (Math.random() < 0.35) sound("bellows");
      }
    }

    function tryFlip() {
      if (flips < 2 && time >= flipReadyAt) {
        flips++;
        flipReadyAt = time + 5.2;
        impact(4);
        sound("splash");
        burst(536, 308, gold, 14);
        flash(
          flips === 1
            ? "第一次翻面 · 肉皮朝下浸卤！"
            : "第二次翻面 · 大火收出镜面亮汁！",
          450,
          104,
        );
        if (flips === 2) finishAt = time + 2.6;
      }
    }

    return {
      down(x, y, id) {
        if (x < 330 && y > 280) {
          dragging = id;
          lastRodX = x;
          return;
        }
        if (x >= 350 && y >= 150 && y <= 460) tryFlip();
      },
      move(x, y, id) {
        if (id !== dragging) return;
        rodX = clamp(x, 82, 232);
        pumpBellows(rodX - lastRodX);
        lastRodX = rodX;
      },
      up(x, y, id) {
        if (id === dragging) dragging = null;
      },
      space: tryFlip,
      update(dt) {
        // Keyboard alternating A/D pumps wooden bellows
        if (keys.has("KeyA") || keys.has("ArrowLeft")) {
          if (lastKey !== "L") {
            lastKey = "L";
            rodX = 96;
            pumpBellows(36);
          }
        } else if (keys.has("KeyD") || keys.has("ArrowRight")) {
          if (lastKey !== "R") {
            lastKey = "R";
            rodX = 216;
            pumpBellows(36);
          }
        }
        heat = clamp(heat - dt * 11.5, 0, 100);
        const inZone = heat >= 45 && heat <= 68;
        if (inZone) goodTime += dt;
        s.glaze = clamp(0.25 + (time / 16) * 0.55 + flips * 0.14, 0, 1);
        const simmerPart = clamp((goodTime / Math.max(1, time)) * 100, 0, 100);
        s.braiseScore = clamp(Math.round(simmerPart * 0.65 + flips * 18), 25, 100);
        if ((finishAt > 0 && time >= finishAt) || time >= 18) enter(5);
      },
      draw() {
        box(0, 0, 900, 600, wash(0, 600, "#996443", "#593524"));
        // Old wooden bellows on left
        wood(38, 344, 212, 128, 12);
        box(248, 392, 92, 24, "#593b29", 6, ink, 2.5);
        // Sliding pull rod
        box(rodX - 18, 398, 250 - (rodX - 18), 16, "#784c2a", 5, ink, 2);
        oval(rodX - 16, 406, 22, 34, wash(372, 68, "#f0c678", "#9e5c28"), ink, 3);
        label("左右拉风箱", 146, 502, 21, cream);

        // Gentle simmer flames under claypot
        fade(0.3 + 0.7 * (heat / 100), () => {
          for (let i = 0; i < 7; i++) {
            const fh = 18 + heat * 0.75 + Math.sin(time * 12 + i) * 6;
            at(436 + i * 34, 466, 0, () =>
              shape(
                `M-16 0Q0 ${-fh} 16 0Z`,
                wash(-fh, fh, "#9df4ff", "#ffb536", "#e04819"),
                null,
              ),
            );
          }
        });
        // Claypot simmering
        shadow(538, 458, 186, 44);
        shape(
          "M382 268Q398 442 538 446Q678 442 694 268Z",
          wash(268, 180, "#b86b42", "#6b361e"),
        );
        oval(538, 268, 156, 52, "#4a2215", ink, 3.5);
        oval(538, 272, 138, 42, glow(538, 272, 135, "#7d200e", "#c24c17"), null);
        drawDongpoSquare(538, 246 + Math.sin(time * 4) * 3, 0.74, {
          sear: 0.85,
          tied: true,
          glaze: s.glaze,
          flipped: flips > 0,
        });
        steam(538, 184, 118, 0.7 + (heat / 100) * 0.4);

        // Flip prompt when ready
        if (flips < 2 && time >= flipReadyAt) {
          button(420, 488, 236, 68, "点击翻面浸卤 (" + (flips + 1) + "/2)");
        }
        // Gentle simmer gauge
        box(718, 148, 152, 240, "#fff4d8", 14, ink);
        label("文火微沸", 794, 178, 20);
        box(778, 206, 32, 152, "#d8c39b", 12);
        // Gentle green band (45-68%)
        const zy = 206 + 152 * (1 - 0.68);
        box(778, zy, 32, 152 * 0.23, "#6db548", 6);
        oval(794, 206 + 152 * (1 - heat / 100), 22, 10, red, cream, 2);

        hud(
          finishAt > 0
            ? "镜面收汁中…"
            : "剩余 " + Math.max(0, Math.ceil(18 - time)) + " 秒",
          "灶温 " + Math.round(heat) + "%（文火 45–68%）",
          "翻面 " + flips + " / 2",
        );
      },
    };
  }

  return {
    id: "dongpo-pork",
    index: 4,
    name: "东坡肉",
    cuisine: "浙菜经典",
    tagline: "火枪炙皮 · 稻草十字捆 · 控角倒黄酒 · 拉风箱慢炖",
    stageNames: ["炙皮", "捆肉", "倒酒", "慢炖", "评分"],
    tips: [
      "拖动喷枪匀速炙烤猪皮去毛，别在同一处久停烤糊",
      "拖动喷枪匀速炙烤猪皮去毛，别在同一处久停烤糊",
      "顺着红点拖线绕稻草十字捆肉，最后连点中心 3 下打结",
      "先铺葱姜放方肉，再按住花雕酒坛倾倒至金色刻度线",
      "左右拖动木风箱（或交替按 A/D）保持文火微沸，亮提示时点击翻面",
      "点击再做一盘或返回菜谱挑战其他名菜",
    ],
    unlocked: true,
    init,
    rate,
    drawDish,
    drawIcon,
    stages: [null, searStage, tieStage, wineStage, braiseStage],
  };
})();
