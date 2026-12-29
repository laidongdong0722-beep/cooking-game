const RECIPE_PORK_BAMBOO = {
  name: "五花肉炒笋",
  meat: 500,
  min: 120,
  loss: 55,
  grams: 45,
  minCuts: 4,
  wash: { duration: 30, clean: 40, gain: 10, immune: 0.8 },
  dig: { duration: 22, goal: 5 },
  cook: { steps: ["煸油", "爆笋", "淋生抽", "撒蒜椒", "颠锅收汁", "终极出锅"] },
  weights: [20, 15, 20, 20, 25],
  ranks: [90, 75, 60],
};
if (typeof module !== "undefined") module.exports = { RECIPE_PORK_BAMBOO };
