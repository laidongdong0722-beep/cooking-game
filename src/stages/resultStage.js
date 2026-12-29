function resultStage() {
  const A = Cinema,
    res = State.rate(runState, R);
  const count = moments.save(res.rank, res.total);
  saveRecord(currentDish.id, res.total, res.rank);
  sound("end");
  return {
    space() {
      enter(1);
    },
    down(x, y) {
      if (y < 496 || y > 560) return;
      if (x >= 467 && x <= 648) enter(1);
      else if (x >= 668 && x <= 853) enter(0);
    },
    draw() {
      c.drawImage(A.board, 0, 0);
      box(
        406,
        0,
        494,
        600,
        gradient(c.createLinearGradient(406, 0, 900, 0), [
          "#04101400",
          "#061519ed",
          "#061519",
        ]),
      );
      label("山 野 小 灶    /    01", 51, 66, 17, "#d7ae74", "left");
      label("五花肉炒笋", 48, 124, 44, cream, "left");
      oval(222, 357, 212, 151, "#060607cf");
      oval(
        222,
        337,
        210,
        150,
        wash(187, 300, "#9aada0", "#193237", "#0b1619", "#496263"),
        "#c2ab82",
        2,
      );
      oval(
        222,
        333,
        187,
        129,
        glow(220, 304, 184, "#54200e", "#231813", "#123034", "#466767"),
        "#687869",
        2,
      );
      for (let i = 0; i < 55; i++) {
        const a = i * 2.4,
          r = 155 * Math.sqrt(1 - i / 55),
          x = 222 + Math.sin(a) * r,
          y = 323 + Math.cos(a) * r * 0.64;
        if (i % 2) A.slice(x, y, Math.sin(a * 3) * 0.92, 1.13);
        else A.shoot(x, y, a, 0.99);
        if (i % 3 === 0)
          at(x + 17, y - 14, a, () =>
            oval(0, 0, 13, 3, "#87a541", "#304013", 1),
          );
        if (i % 4 === 0) oval(x - 13, y + 3, 6, 4, "#c03912");
      }
      A.steam(220, 290);
      at(377, 140, -0.18, () => {
        box(-39, -39, 78, 78, "#9f301b", 6, "#f6d598", 2);
        label(res.rank, 0, 1, 54, cream);
      });
      label("本局评分", 470, 65, 26, cream, "left");
      label(res.total + " / 100", 849, 65, 27, gold, "right");
      ["留肉", "洁净", "刀工", "春笋", "火候"].forEach((name, i) => {
        const y = 119 + i * 39,
          v = res.values[i];
        label(name, 495, y, 18, cream);
        box(542, y - 3, 250, 6, "#304244");
        if (v > 0) box(542, y - 3, 2.5 * v, 6, "#dcb372");
        label(Math.round(v), 848, y, 17, cream, "right");
      });
      line("M471 307H850", "#c8ac7355", 1);
      label("本局解锁名场面", 470, 339, 21, cream, "left");
      label("图鉴 " + count + " / 8", 848, 339, 19, gold, "right");
      runState.moment.forEach((name, i) => {
        const x = 474 + (i % 2) * 191,
          y = 378 + Math.floor(i / 2) * 28;
        label("◆  " + name, x, y, 16, "#f6c984", "left");
      });
      if (!runState.moment.length) label("本局尚未解锁", 570, 400, 18, cream);
      box(467, 496, 181, 64, "#e8bc78", 5);
      label("再做一盘", 558, 528, 22, "#27190d");
      box(668, 496, 185, 64, "#142a2e", 5, "#cbb78e", 1);
      label("回十菜大厅", 760, 528, 21, cream);
    },
  };
}
