// 10-Dish Registry, localStorage best-score persistence, Recipe Hall UI, and shared dish result screen.

const DISH_RECORDS_KEY = "shanye-kitchen-records-v1";

function loadRecords() {
  try {
    if (typeof localStorage === "undefined") return {};
    return JSON.parse(localStorage.getItem(DISH_RECORDS_KEY) || "{}") || {};
  } catch {
    return {};
  }
}

function saveRecord(dishId, total, rank) {
  try {
    if (typeof localStorage === "undefined") return;
    const all = loadRecords();
    const prev = all[dishId];
    if (!prev || total > prev.total) {
      all[dishId] = { total, rank };
      localStorage.setItem(DISH_RECORDS_KEY, JSON.stringify(all));
    }
  } catch {}
}

function drawPorkBambooIcon(x, y, s = 1) {
  at(
    x,
    y,
    0,
    () => {
      oval(0, 8, 46, 22, "#fffef0", ink, 1.8);
      oval(0, 6, 35, 14, "#b8551f");
      box(-22, -6, 22, 11, "#d9572a", 3, ink, 1.2);
      box(2, -4, 20, 10, "#ffda74", 3, ink, 1.2);
      oval(-8, 8, 12, 6, "#cf4b3f", ink, 1.2);
      oval(14, 7, 5, 3, "#4e9e3d");
    },
    s,
  );
}

function drawComingSoonIcon(kind) {
  return (x, y, s = 1) => {
    at(
      x,
      y,
      0,
      () => {
        oval(0, 8, 42, 20, "#f2e5c6", "#8c745b", 1.6);
        if (kind === "cheungfun") {
          box(-24, -4, 48, 12, "#fff8e8", 6, "#8c745b", 1.4);
          box(-20, 6, 42, 10, "#fff8e8", 5, "#8c745b", 1.4);
        } else if (kind === "duck") {
          oval(0, 2, 24, 15, "#c97b42", "#8c745b", 1.5);
        } else if (kind === "noodles") {
          oval(0, 4, 28, 16, "#e6c88a", "#8c745b", 1.5);
          line("M-18 2Q0 -6 18 2M-16 8Q0 2 16 8", "#9c7d5a", 1.8);
        } else if (kind === "tofu") {
          for (const [dx, dy] of [
            [-14, -4],
            [2, -6],
            [-6, 6],
            [10, 4],
          ])
            box(dx, dy, 12, 10, "#f7e7c4", 2, "#8c745b", 1.2);
        } else if (kind === "xiaolongbao") {
          for (const [dx, dy] of [
            [-14, 4],
            [14, 4],
            [0, -4],
          ])
            oval(dx, dy, 12, 10, "#fff8e6", "#8c745b", 1.4);
        } else {
          for (const [dx, dy] of [
            [-14, 2],
            [4, -4],
            [12, 6],
          ])
            oval(dx, dy, 12, 8, "#e6a345", "#8c745b", 1.4);
        }
      },
      s,
    );
  };
}

const DISH_PORK_BAMBOO = {
  id: "pork-bamboo",
  index: 1,
  name: RECIPE_PORK_BAMBOO.name,
  cuisine: "山野家常",
  tagline: "跃礁洄游 · 微距切肉 · 贪心拔笋 · 顶点颠锅",
  stageNames: ["洄游", "切肉", "拔笋", "颠锅", "评分"],
  tips: [
    "空格开灶",
    "第一人称 3D 开船：左下左/右舵（或 A/D、←/→）避礁 · 右下跃起（或空格）跳枯木",
    "从左向右依次切 · 快划金线，按住白色脆骨 0.35 秒 · 空格短按或长按",
    "按住笋芽长大，松手收进背篓 · 红圈越满越容易被咬",
    "食材到达金线时点击或按空格 · 每轮只有一次机会",
    "空格再做一盘",
  ],
  unlocked: true,
  init: () => State.init(RECIPE_PORK_BAMBOO),
  rate: (s) => State.rate(s, RECIPE_PORK_BAMBOO),
  drawIcon: drawPorkBambooIcon,
  stages: [null, washStage, cutStage, digStage, cookStage, resultStage],
};

const DISH_REGISTRY = [
  DISH_PORK_BAMBOO,
  DISH_SQUIRREL_FISH,
  DISH_MAOXUEWANG,
  DISH_DONGPO_PORK,
  {
    id: "shrimp-cheungfun",
    index: 5,
    name: "广式鲜虾肠粉",
    cuisine: "广府茶点",
    tagline: "石磨磨米浆 → 晃盘摊薄浆 → 蒸格丢虾仁 → 刮板推卷淋豉油",
    unlocked: false,
    drawIcon: drawComingSoonIcon("cheungfun"),
  },
  {
    id: "peking-duck",
    index: 6,
    name: "北京烤鸭",
    cuisine: "京味宫廷",
    tagline: "打气筒鼓鸭皮 → 刷麦芽糖浆 → 挂炉控转上色 → 角度片鸭卷饼",
    unlocked: false,
    drawIcon: drawComingSoonIcon("duck"),
  },
  {
    id: "lanzhou-noodles",
    index: 7,
    name: "兰州牛肉面",
    cuisine: "西北面艺",
    tagline: "摔打揉弹力面 → 双手一拉二折拉面 → 沸水甩干抛碗 → 舀汤摆料",
    unlocked: false,
    drawIcon: drawComingSoonIcon("noodles"),
  },
  {
    id: "mapo-tofu",
    index: 8,
    name: "麻婆豆腐",
    cuisine: "天府经典",
    tagline: "托掌滑切嫩豆腐 → 盐水防碎焯捞 → 转磨现磨花椒 → 三遍推勺勾芡",
    unlocked: false,
    drawIcon: drawComingSoonIcon("tofu"),
  },
  {
    id: "crab-xiaolongbao",
    index: 9,
    name: "蟹粉小笼包",
    cuisine: "江南点心",
    tagline: "擀中厚边薄皮 → 定量挖蟹粉冻 → 绕圆周捏18褶 → 竹笼听蒸汽出笼",
    unlocked: false,
    drawIcon: drawComingSoonIcon("xiaolongbao"),
  },
  {
    id: "candied-sweet-potato",
    index: 10,
    name: "拔丝地瓜",
    cuisine: "鲁菜甜品",
    tagline: "旋转连贯削皮 → 滚刀切块防滚 → 熬糖变色精准停火 → 筷子拉金丝",
    unlocked: false,
    drawIcon: drawComingSoonIcon("sweetpotato"),
  },
];

const galleryStyles = ["电影写实","写意水墨","16-bit像素","2D赛璐璐","胶片港风","宫廷工笔","粗犷版画","霓虹漫画","黏土定格","琥珀折纸"];
DISH_REGISTRY.forEach((d,i)=>d.style=galleryStyles[i]);

// Shared result stage for Dish #2 ~ #10
function dishResultStage(dish) {
  const res = dish.rate(runState);
  saveRecord(dish.id, res.total, res.rank);
  let stamped = false;
  return {
    space() {
      enter(1);
    },
    down(x, y) {
      if (x >= 452 && x <= 646 && y >= 478 && y <= 546) enter(1);
      else if (x >= 664 && x <= 846 && y >= 478 && y <= 546) enter(0);
    },
    update() {
      if (!stamped && time >= 0.38) {
        stamped = true;
        impact(5);
        sound("end");
        burst(531, 126, red, 10);
      }
    },
    draw() {
      table();
      box(422, 27, 449, 542, "#fff6dd", 14, ink);
      box(431, 36, 431, 524, null, 10, "#b0844c", 1.5);
      box(25, 42, 371, 78, "#fff3d8", 12, ink);
      label(dish.name, 210, 82, 46);
      dish.drawDish(213, 310, 0.78, runState, res.rank);
      box(21, 500, 383, 59, "#fff3d8", 12, ink);
      label(res.comments[res.rank], 212, 530, 21);
      const reveal = 1 - (1 - clamp(time / 0.6)) ** 3;
      label(Math.round(res.total * reveal) + " 分", 707, 110, 54);
      res.labels.forEach((name, i) => {
        const y = 212 + i * 62;
        label(name + " " + res.weights[i] + "%", 452, y, 18, ink, "left");
        bar(598, y - 7, 186, (res.values[i] * reveal) / 100, "#669450");
        label(Math.round(res.values[i] * reveal), 826, y, 20);
      });
      button(452, 478, 194, 68, "再做一盘");
      button(664, 478, 182, 68, "回十菜大厅", "#50765a");
      fade(time * 5, () =>
        at(
          528,
          107,
          -0.16,
          () => {
            box(-48, -48, 96, 96, red, 9);
            box(-42, -42, 84, 84, null, 6, cream, 3);
            label(res.rank, 0, 4, 80, cream);
          },
          time < 0.38
            ? 1 + 2 * (1 - time / 0.38) ** 2
            : 0.8 + 0.2 * easeOutBack(clamp((time - 0.38) * 5)),
        ),
      );
    },
  };
}

// Illustrated 2x5 Ten-Dish Recipe Hall
function hallStage() {
  const records = loadRecords();
  const cardW = 160,
    cardH = 212,
    gapX = 14,
    gapY = 18,
    startX = 22,
    startY = 122;

  function cardRect(i) {
    const col = i % 5,
      row = Math.floor(i / 5);
    return {
      x: startX + col * (cardW + gapX),
      y: startY + row * (cardH + gapY),
      w: cardW,
      h: cardH,
    };
  }

  return {
    space() {
      selectDish(currentDish ? currentDish.id : "pork-bamboo", true);
    },
    down(x, y) {
      for (let i = 0; i < DISH_REGISTRY.length; i++) {
        const r = cardRect(i);
        if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
          const d = DISH_REGISTRY[i];
          if (d.unlocked) {
            sound("dig");
            selectDish(d.id, true);
          } else {
            sound("hit");
            flash(d.name + "（即将上线）：" + d.tagline, 450, 86);
          }
          return;
        }
      }
    },
    draw() {
      table();
      // Header banner
      shadow(450, 62, 410, 44);
      box(46, 22, 808, 78, wash(22, 78, "#fff8e0", "#eed8a8"), 16, ink, 3);
      box(54, 30, 792, 62, null, 11, "#bd8753", 1.5);
      label("山 野 小 灶  ·  十 道 名 菜 食 谱", 340, 62, 34, ink);
      const unlockedCount = DISH_REGISTRY.filter((d) => d.unlocked).length;
      box(646, 41, 178, 40, red, 20, ink, 2);
      label("已解锁 " + unlockedCount + " / 10 道", 735, 62, 19, cream);

      // 2x5 recipe cards
      DISH_REGISTRY.forEach((d, i) => {
        const r = cardRect(i);
        const rec = records[d.id];
        shadow(r.x + r.w / 2, r.y + r.h - 4, r.w * 0.52, 16);
        box(
          r.x,
          r.y,
          r.w,
          r.h,
          d.unlocked
            ? wash(r.y, r.h, "#fff9e4", "#f0dbb0")
            : wash(r.y, r.h, "#e6dcc5", "#cfc2a6"),
          14,
          d.unlocked ? ink : "#786452",
          d.unlocked ? 2.8 : 2,
        );
        box(
          r.x + 6,
          r.y + 6,
          r.w - 12,
          r.h - 12,
          null,
          10,
          d.unlocked ? "#c7995e" : "#a89880",
          1.2,
        );
        // Dish number + cuisine pill
        label("第" + d.index + "道 · " + d.style, r.x + r.w / 2, r.y + 24, 13, d.unlocked ? "#914325" : "#786a5a");
        // Mini hand-drawn dish icon
        d.drawIcon(r.x + r.w / 2, r.y + 78, 1.05);
        if(!i){
          box(r.x+22,r.y+36,r.w-44,21,"#613411",4,gold,1);
          label("V3 写实标杆",r.x+r.w/2,r.y+47,14,gold);
        }
        // Dish title
        label(d.name, r.x + r.w / 2, r.y + 132, 21, d.unlocked ? ink : "#6e6154");
        // Action / status pill
        if (d.unlocked) {
          box(r.x + 22, r.y + 158, r.w - 44, 34, wash(r.y + 158, 34, red, "#7d2715"), 17, ink, 2);
          label(rec ? "最高 " + rec.total + "分" : "开灶做菜", r.x + r.w / 2, r.y + 176, 15, cream);
          if (rec) {
            at(r.x + r.w - 24, r.y + 95, -0.15, () => {
              box(-15, -15, 30, 30, red, 5, cream, 1.8);
              label(rec.rank, 0, 1, 21, cream);
            });
          }
        } else {
          box(r.x + 28, r.y + 160, r.w - 56, 30, "#a89882", 15);
          label("即将上线", r.x + r.w / 2, r.y + 175, 14, "#f7f0e0");
        }
      });
    },
  };
}
