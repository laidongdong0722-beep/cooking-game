// Dish #3: 重庆毛血旺（川渝江湖）
// 4 bespoke mini-games: swaying water-basin duck blood slicing -> slippery tripe catch + 7-beat "七上八下" blanching -> rotating wooden spice wheel -> heating & sweeping sizzling chili oil pour.

function drawTripePiece(x, y, a, s = 1, cooked = 0) {
  at(
    x,
    y,
    a,
    () => {
      const col = colorAt(cooked, 0x5c5750, 0x7a5c47, 0xb8582c);
      shape(
        "M-34 -8Q-22 -24 0 -18Q24 -24 36 -4Q28 18 4 16Q-22 22 -34 -8Z",
        wash(-20, 42, col, "#3a2d24"),
      );
      for (let i = -22; i <= 22; i += 11)
        oval(i, Math.sin(i) * 4, 4, 2.6, "#fff2d944");
    },
    s,
  );
}

const DISH_MAOXUEWANG = (() => {
  const weights = [20, 30, 25, 25];
  const ranks = [90, 75, 60];

  function init() {
    return {
      bloodIntact: 0,
      bloodScore: 0,
      tripeCount: 0,
      tripeScore: 0,
      spiceScore: 0,
      oilScore: 0,
      oilPoured: 0,
    };
  }

  function rate(s) {
    const values = [
      clamp(s.bloodScore, 0, 100),
      clamp(s.tripeScore, 0, 100),
      clamp(s.spiceScore, 0, 100),
      clamp(s.oilScore, 0, 100),
    ];
    const total = Math.round(
      values.reduce((acc, v, i) => acc + (v * weights[i]) / 100, 0),
    );
    return {
      values,
      total: clamp(total, 0, 100),
      rank: "SABC"[ranks.filter((t) => total < t).length],
      labels: ["鸭血完整", "毛肚脆嫩", "底料配比", "滚油激香"],
      weights,
      comments: {
        S: "麻辣鲜香红油滚，正宗山城江湖味！",
        A: "毛肚脆鸭血嫩，配两碗米饭刚好！",
        B: "香是香，再拿捏准七上八下会更脆！",
        C: "鸭血切碎底料乱了，重新开一盆吧！",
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
        if (hot) oval(0, 0, 290, 220, glow(0, 0, 290, "#ff994a77", "#ff662200"));
        shadow(0, 26, 256, 150);
        // Red glazed clay basin
        oval(0, 12, 236, 146, "#8c1d13", ink, 4);
        oval(0, 0, 236, 142, wash(-140, 280, "#d93d24", "#8c1d13"), ink, 4);
        oval(
          0,
          4,
          212,
          122,
          glow(0, 10, 210, "#e63c17", "#a61c0e", "#610f09"),
          ink,
          3,
        );
        // Duck blood cubes (reflects bloodIntact)
        const blocks = Math.max(2, s.bloodIntact || 5);
        for (let i = 0; i < blocks; i++) {
          const a = i * 1.15 - 1.4;
          const bx = Math.cos(a) * 105;
          const by = Math.sin(a) * 52;
          at(bx, by, a * 0.25, () => {
            box(-24, -14, 48, 28, wash(-14, 28, "#8c1b1d", "#4f0b0e"), 5, ink, 2);
            line("M-16 -8H12", "#ffb9b977", 2.5);
          });
        }
        // Tripe pieces
        const tripes = Math.max(2, s.tripeCount || 4);
        for (let i = 0; i < tripes; i++) {
          const a = i * 1.4 + 0.5;
          drawTripePiece(Math.cos(a) * 62, Math.sin(a) * 36, a, 0.85, 0.85);
        }
        // Dried red chilies, sesame, scallions
        for (let i = 0; i < 16; i++) {
          const a = i * 2.39,
            r = 28 + (i * 19) % 145;
          at(Math.cos(a) * r, Math.sin(a) * r * 0.54, a, () => {
            if (i % 3 === 0)
              shape(
                "M-16 0Q0 -9 16 2Q2 8 -16 0Z",
                "#d62413",
                ink,
                1.4,
              );
            else if (i % 3 === 1) oval(0, 0, 5, 4, "#4b9e38", ink, 1);
            else oval(0, 0, 3.2, 2.4, "#ffe9a8");
          });
        }
        // Oil sheen arcs
        line("M-150 20Q-110 74 -30 82M90 -56Q144 -34 166 2", "#fff2c299", 4.5);
        steam(0, -48, 128, hot ? 1 : 0.4);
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
        oval(0, 6, 48, 28, "#b82516", ink, 2);
        oval(0, 4, 41, 22, "#e03a16", ink, 1.5);
        box(-18, -5, 16, 11, "#6b1115", 2, ink, 1.2);
        box(4, 1, 16, 11, "#6b1115", 2, ink, 1.2);
        oval(-6, 7, 9, 5, "#6b5444", ink, 1.2);
        oval(12, -7, 4, 3, "#54a83b");
      },
      s,
    );
  }

  // Stage 1: Swaying water basin duck blood slicing
  function bloodStage() {
    const s = runState;
    let cuts = 0,
      intact = 0,
      scoreSum = 0,
      lastCut = -1,
      knifeY = 178,
      doneAt = -1;

    function swayAngle() {
      return Math.sin(time * 2.55) * 0.29;
    }

    function slice() {
      if (cuts >= 7 || time - lastCut < 0.25) return;
      lastCut = time;
      cuts++;
      const tilt = Math.abs(swayAngle());
      const perfect = tilt <= 0.065;
      const good = tilt <= 0.135;
      if (perfect || good) {
        intact++;
        scoreSum += perfect ? 100 : 74;
        sound("cut", intact);
        burst(450, 340, "#c8262b", 10);
        flash(perfect ? "稳准整块！" : "轻切完整", 450, 104);
      } else {
        scoreSum += 22;
        impact(6);
        sound("hit");
        burst(450, 340, "#851317", 22);
        flash("水盆太晃，鸭血切碎了！", 450, 104);
      }
      s.bloodIntact = intact;
      s.bloodScore = Math.round(scoreSum / cuts);
      if (cuts >= 7) doneAt = time;
    }

    return {
      down: slice,
      space: slice,
      update() {
        knifeY =
          time - lastCut < 0.18
            ? mix(310, 178, (time - lastCut) / 0.18)
            : 178 + Math.sin(time * 5) * 5;
        if (doneAt >= 0 && time - doneAt > 0.7) enter(2);
      },
      draw() {
        table();
        const a = swayAngle();
        // Swaying porcelain water basin
        at(450, 368, a, () => {
          shadow(0, 62, 236, 48);
          shape(
            "M-228 -30Q-210 92 0 96Q210 92 228 -30Z",
            wash(-30, 130, "#fffdf0", "#b8d5ce"),
          );
          oval(0, -30, 228, 62, "#eaf6f3", ink, 3.5);
          oval(0, -24, 206, 48, "#7fd0d499", "#4f9ca8", 2);
          // Remaining duck blood slab
          const remW = 240 * ((7 - cuts) / 7);
          if (remW > 8) {
            box(
              -remW / 2,
              -48,
              remW,
              54,
              wash(-48, 54, "#9e1c22", "#590c11"),
              8,
              ink,
              3,
            );
            line(`M${-remW / 2 + 12} -38H${remW / 2 - 14}`, "#ffaeae77", 4);
          }
        });
        // Thin slicing knife overhead
        at(450, knifeY, 0, () => {
          shape(
            "M-12 -64H12V36L0 52L-12 36Z",
            wash(-64, 116, "#eef4f0", "#8e9a96"),
          );
          wood(-14, -124, 28, 66, 8);
        });
        // Water-level balance meter
        box(270, 500, 360, 28, "#fff3d6", 14, ink);
        box(450 - 44, 504, 88, 20, "#6db548", 8);
        const px = 450 + (a / 0.29) * 155;
        oval(px, 514, 10, 14, Math.abs(a) <= 0.08 ? "#3f8c30" : red, cream, 2);
        label("等水盆摆回中间绿区点击或按空格切鸭血", 450, 554, 21);
        hud(
          "切块 " + cuts + " / 7",
          "完整鸭血 " + intact + " 块",
          "刀工 " + s.bloodScore + " 分",
        );
      },
    };
  }

  // Stage 2: Catch slippery tripe + 7-beat "七上八下" hotpot blanching
  function tripeStage() {
    const s = runState;
    let phase = "catch", // "catch" -> "blanch"
      caught = 0,
      phaseTime = 0,
      beats = 0,
      beatScoreSum = 0,
      beatTimer = 0,
      dipT = -1,
      doneAt = -1;
    const period = 1.12;
    const fishes = Array.from({ length: 6 }, (_, i) => ({
      x: 260 + (i % 3) * 185,
      y: 250 + Math.floor(i / 3) * 140,
      vx: (i % 2 ? 1 : -1) * (135 + i * 24),
      vy: (i % 3 ? 1 : -1) * (95 + i * 18),
      caught: false,
    }));

    function startBlanch() {
      phase = "blanch";
      phaseTime = 0;
      beatTimer = 0;
      s.tripeCount = Math.max(2, caught);
      loopSound("sizzle");
      flash("红汤滚了！看光圈节奏「七上八下」", 450, 104);
    }

    function doBlanchTap() {
      if (phase !== "blanch" || beats >= 7) return;
      const cycle = (beatTimer % period) / period; // ideal near 0.78..0.95 or 0..0.12
      const err = Math.min(Math.abs(cycle - 0.84), Math.abs(cycle - 0.84 + 1));
      const sc = err <= 0.14 ? 100 : err <= 0.25 ? 72 : 35;
      beats++;
      beatScoreSum += sc;
      dipT = time;
      sound("splash");
      burst(450, 340, "#ff6830", 12);
      flash(
        (sc === 100 ? "七上八下 · 脆嫩！" : sc >= 70 ? "节拍不错" : "稍偏节拍") +
          " " +
          beats +
          "/7",
        450,
        104,
      );
      const catchPart = Math.min(100, (caught / 5) * 100);
      s.tripeScore = Math.round(catchPart * 0.35 + (beatScoreSum / beats) * 0.65);
      if (beats >= 7) {
        doneAt = time;
        stopLoops();
      }
    }

    return {
      down(x, y) {
        if (doneAt >= 0) return;
        if (phase === "catch") {
          let hit = false;
          for (const f of fishes) {
            if (!f.caught && Math.hypot(x - f.x, y - f.y) < 58) {
              f.caught = true;
              caught++;
              hit = true;
              sound("splash");
              burst(f.x, f.y, "water", 12);
              flash("抓到脆毛肚 " + caught + "/5", 450, 104);
              break;
            }
          }
          if (!hit) {
            sound("wash");
            burst(x, y, "water", 6);
          }
          if (caught >= 5) startBlanch();
        } else {
          doBlanchTap();
        }
      },
      space() {
        if (doneAt >= 0) return;
        if (phase === "catch") {
          const f = fishes.find((it) => !it.caught);
          if (f) {
            f.caught = true;
            caught++;
            sound("splash");
            if (caught >= 5) startBlanch();
          }
        } else {
          doBlanchTap();
        }
      },
      update(dt) {
        if (doneAt >= 0) {
          if (time - doneAt > 0.7) enter(3);
          return;
        }
        phaseTime += dt;
        if (phase === "catch") {
          for (const f of fishes) {
            if (f.caught) continue;
            f.x += f.vx * dt;
            f.y += f.vy * dt;
            if (f.x < 210 || f.x > 690) f.vx *= -1;
            if (f.y < 190 || f.y > 460) f.vy *= -1;
          }
          if (phaseTime >= 8) startBlanch();
        } else {
          beatTimer += dt;
          modulate(1350, 0.12);
          if (phaseTime >= 11) {
            stopLoops();
            s.tripeScore = Math.round(
              Math.min(100, (caught / 5) * 100) * 0.35 +
                (beats ? beatScoreSum / beats : 35) * 0.65,
            );
            enter(3);
          }
        }
      },
      draw() {
        table();
        if (phase === "catch") {
          // Wooden water tub
          shadow(450, 344, 290, 180);
          oval(450, 330, 286, 174, wash(156, 348, "#cc8c4b", "#7d4924"), ink, 4);
          oval(450, 330, 260, 152, glow(450, 320, 260, "#a8e6e2", "#4aa6ab"), ink, 3);
          for (const f of fishes) {
            if (f.caught) continue;
            drawTripePiece(
              f.x,
              f.y,
              Math.atan2(f.vy, f.vx) + Math.sin(time * 8) * 0.2,
              1.1,
              0,
            );
          }
          hud(
            "剩余 " + Math.max(0, Math.ceil(8 - phaseTime)) + " 秒",
            "抓到毛肚 " + caught + " / 5",
            "点抓水桶里打滑的脆毛肚",
          );
        } else {
          // Boiling Chongqing 9-grid red hotpot
          shadow(450, 360, 255, 145);
          oval(450, 348, 248, 138, "#474c4f", ink, 4);
          oval(450, 348, 224, 118, glow(450, 348, 220, "#f24c1b", "#99170b"), ink, 3);
          // Grid bars
          line("M375 240V456M525 240V456M245 312H655M245 384H655", "#9ea6a3", 5);
          // Shrinking rhythm ring
          const cycle = (beatTimer % period) / period;
          const r = mix(118, 26, cycle);
          oval(450, 348, 44, 28, null, "#73e05c", 5);
          oval(450, 348, r, r * 0.62, null, "#fff5cc", 4);
          // Chopsticks holding tripe dipping in & up
          const dip = time - dipT < 0.34 ? Math.sin(((time - dipT) / 0.34) * pi) : 0;
          const ty = 235 + dip * 115;
          drawTripePiece(450, ty, 0.12, 1.25, beats / 7);
          line(`M454 ${ty - 6}L635 ${ty - 140}M444 ${ty - 2}L618 ${ty - 152}`, "#733719", 7);
          steam(450, 280, 140, 0.9);
          label("光圈缩入绿环瞬间点击或按空格「七上八下」", 450, 526, 22);
          hud("七上八下 " + beats + " / 7", "毛肚份量 " + s.tripeCount + " 片", "脆嫩度 " + s.tripeScore);
        }
      },
    };
  }

  // Stage 3: Rotating wooden spice wheel recipe picking
  function spiceStage() {
    const s = runState;
    const wheelItems = [
      { id: "chili", name: "干辣椒", col: "#cf2614", good: true },
      { id: "pepper", name: "青花椒", col: "#5b8f38", good: true },
      { id: "bad1", name: "焦糊渣", col: "#2e2927", good: false },
      { id: "bean", name: "郫县豆瓣", col: "#9e2514", good: true },
      { id: "garlic", name: "老姜蒜", col: "#f0d484", good: true },
      { id: "chili", name: "干辣椒", col: "#cf2614", good: true },
      { id: "bad2", name: "过量八角", col: "#523523", good: false },
      { id: "pepper", name: "青花椒", col: "#5b8f38", good: true },
    ];
    const need = { chili: 2, pepper: 2, bean: 1, garlic: 1 };
    const got = { chili: 0, pepper: 0, bean: 0, garlic: 0 };
    let mistakes = 0,
      doneAt = -1;

    function itemPos(i) {
      const a = time * 0.92 + (i * pi * 2) / wheelItems.length;
      return { x: 350 + Math.cos(a) * 145, y: 344 + Math.sin(a) * 145, a };
    }

    function totalGot() {
      return got.chili + got.pepper + got.bean + got.garlic;
    }

    function pickItem(item, px, py) {
      if (doneAt >= 0) return;
      if (!item.good || got[item.id] >= need[item.id]) {
        mistakes++;
        impact(5);
        sound("hit");
        burst(px, py, "#362b26", 12);
        flash(!item.good ? "抓到焦糊杂料！" : item.name + "已经够了！", 450, 104);
      } else {
        got[item.id]++;
        sound("cook");
        burst(735, 344, gold, 12);
        flash("投入 " + item.name + " 爆香！", 450, 104);
      }
      s.spiceScore = clamp(
        Math.round((totalGot() / 6) * 100 - mistakes * 14),
        15,
        100,
      );
      if (totalGot() >= 6) doneAt = time;
    }

    return {
      down(x, y) {
        for (let i = 0; i < wheelItems.length; i++) {
          const p = itemPos(i);
          if (Math.hypot(x - p.x, y - p.y) < 48) {
            pickItem(wheelItems[i], p.x, p.y);
            return;
          }
        }
      },
      space() {
        const neededIdx = wheelItems.findIndex(
          (it) => it.good && got[it.id] < need[it.id],
        );
        if (neededIdx >= 0) {
          const p = itemPos(neededIdx);
          pickItem(wheelItems[neededIdx], p.x, p.y);
        }
      },
      update() {
        if (doneAt >= 0 && time - doneAt > 0.7) {
          enter(4);
          return;
        }
        if (time >= 18) enter(4);
      },
      draw() {
        table();
        // Rotating wooden spice wheel
        shadow(350, 358, 212, 212);
        oval(350, 344, 206, 206, wash(138, 412, "#e5b473", "#9b6030"), ink, 4);
        oval(350, 344, 52, 52, "#734221", ink, 3);
        for (let i = 0; i < wheelItems.length; i++) {
          const p = itemPos(i);
          const it = wheelItems[i];
          oval(p.x, p.y, 42, 42, "#fff5db", ink, 2.5);
          oval(p.x, p.y - 6, 18, 13, it.col, ink, 1.8);
          label(it.name, p.x, p.y + 18, 15, ink);
        }
        // Right side oil wok + recipe checklist
        box(612, 114, 250, 152, "#fff5db", 14, ink);
        label("本锅底料配方", 737, 140, 20, red);
        [
          ["干辣椒", "chili"],
          ["青花椒", "pepper"],
          ["郫县豆瓣", "bean"],
          ["老姜蒜", "garlic"],
        ].forEach(([lbl, k], idx) => {
          const y = 172 + idx * 24;
          const ok = got[k] >= need[k];
          label(
            `${lbl} ${got[k]}/${need[k]}`,
            737,
            y,
            17,
            ok ? "#488538" : ink,
          );
        });
        oval(735, 392, 115, 76, "#3a3e40", ink, 3.5);
        oval(735, 392, 98, 62, glow(735, 392, 95, "#e63b17", "#85180c"), ink);
        steam(735, 340, 72, 0.4 + totalGot() * 0.1);
        hud(
          "剩余 " + Math.max(0, Math.ceil(18 - time)) + " 秒",
          "配料 " + totalGot() + " / 6",
          "点转盘抓所需底料",
        );
      },
    };
  }

  // Stage 4: Heat hot oil & sweep sizzling pour across chili basin
  function oilPourStage() {
    const s = runState;
    let phase = "heat", // "heat" -> "pour"
      oilTemp = 25,
      heating = null,
      pouring = null,
      spoonX = 450,
      zones = [false, false, false, false],
      doneAt = -1;

    function sweep(x) {
      spoonX = clamp(x, 220, 680);
      const zi = Math.floor(((spoonX - 220) / 460) * 4);
      if (zi >= 0 && zi < 4 && !zones[zi]) {
        zones[zi] = true;
        impact(4);
        sound("cook");
        burst(278 + zi * 115, 340, "#ff5c26", 18);
        const cnt = zones.filter(Boolean).length;
        s.oilPoured = cnt / 4;
        const tempQuality = clamp(100 - Math.abs(oilTemp - 82) * 2.2, 45, 100);
        s.oilScore = Math.round(tempQuality * 0.45 + (cnt / 4) * 55);
        if (cnt === 4 && doneAt < 0) {
          doneAt = time;
          stopLoops();
          flash("滋啦——滚油激香出盆！", 450, 104);
        }
      }
    }

    return {
      down(x, y, id) {
        if (doneAt >= 0) return;
        if (phase === "heat") {
          heating = id;
          loopSound("sizzle");
        } else {
          pouring = id;
          sweep(x);
        }
      },
      move(x, y, id) {
        if (phase === "pour" && id === pouring && doneAt < 0) sweep(x);
      },
      up(x, y, id) {
        if (phase === "heat" && id === heating) {
          heating = null;
          if (oilTemp >= 64) {
            phase = "pour";
            flash("油温滚烫！左右滑动均匀泼满辣子", 450, 104);
          } else {
            flash("油还不够烫，再按住烧一会儿", 450, 104);
          }
        }
        if (id === pouring) pouring = null;
      },
      space() {
        if (doneAt >= 0) return;
        if (phase === "heat") {
          oilTemp = 82;
          phase = "pour";
          loopSound("sizzle");
        } else {
          const next = zones.findIndex((z) => !z);
          if (next >= 0) sweep(278 + next * 115);
        }
      },
      update(dt) {
        if (doneAt >= 0) {
          if (time - doneAt > 0.9) enter(5);
          return;
        }
        if (phase === "heat" && heating !== null) {
          oilTemp = clamp(oilTemp + dt * 36, 0, 100);
          modulate(1100 + oilTemp * 22, 0.14);
          if (oilTemp >= 95) {
            heating = null;
            phase = "pour";
            flash("油温已满！左右滑动泼油", 450, 104);
          }
        }
      },
      draw() {
        table();
        drawDish(450, 355, 0.96, s, s.oilPoured >= 1 ? "S" : "B");
        if (phase === "heat") {
          // Oil temp gauge + hold button
          box(640, 128, 224, 118, "#fff4d8", 14, ink);
          label("滚油温度 " + Math.round(oilTemp) + "%", 752, 158, 20);
          box(662, 188, 180, 20, "#d8c49a", 10);
          box(662 + 180 * 0.68, 188, 180 * 0.24, 20, "#6db548", 6);
          oval(662 + 180 * (oilTemp / 100), 198, 9, 14, red, cream, 2);
          button(
            640,
            280,
            224,
            78,
            heating !== null ? "烧油中…" : "按住烧热滚油",
            heating !== null ? "#e0551d" : red,
          );
          hud("第一步：烧滚热油", "油温 " + Math.round(oilTemp) + "%", "按住升温至绿区松手泼油");
        } else {
          // 4 pour zones across the chili surface
          zones.forEach((z, i) => {
            const zx = 278 + i * 115;
            if (!z) oval(zx, 344, 34, 22, "#ffdf6644", "#fff5cc", 2.5);
          });
          // Oil ladle sweeping above basin
          at(spoonX, 198, -0.52, () => {
            wood(24, -8, 112, 18, 7);
            oval(0, 0, 38, 26, wash(-24, 48, "#edb354", "#91531c"), ink, 3);
            oval(0, -3, 28, 15, "#ff7d1a");
          });
          if (pouring !== null) {
            line(`M${spoonX - 24} 214L${spoonX - 18} 342`, "#ff9d26dd", 9);
          }
          hud(
            "第二步：滚油泼辣子",
            "已泼 " + zones.filter(Boolean).length + " / 4 区",
            "左右滑动把滚油泼遍干辣椒",
          );
        }
      },
    };
  }

  return {
    id: "maoxuewang",
    index: 3,
    name: "重庆毛血旺",
    cuisine: "川渝江湖",
    tagline: "水盆抖切鸭血 · 七上八下毛肚 · 转盘底料 · 滚油泼辣",
    stageNames: ["切血", "涮肚", "炒料", "泼油", "评分"],
    tips: [
      "等水盆晃回绿区再落刀切完整鸭血",
      "等水盆晃回绿区时点击或按空格切出完整鸭血",
      "先点抓木桶里的脆毛肚，再按红汤光圈节奏「七上八下」点 7 次",
      "点旋转木盘抓取配方所需底料，避开焦糊渣和过量八角",
      "先按住把热油烧至绿区，松手后左右滑动泼遍整盆辣椒",
      "点击再做一盘或返回菜谱挑战其他名菜",
    ],
    unlocked: true,
    init,
    rate,
    drawDish,
    drawIcon,
    stages: [null, bloodStage, tripeStage, spiceStage, oilPourStage],
  };
})();
