const State = (() => {
  function prepare(s, r) {
    return {
      ...s,
      targetCuts: Math.max(r.minCuts, Math.round(s.remainingMeat / r.grams)),
    };
  }
  function init(r) {
    return prepare(
      {
        squadCount: 0,
        maxSquad: 0,
        bestJump: 0,
        moment: [],
        initialMeat: r.meat,
        remainingMeat: r.meat,
        cleanliness: r.wash.clean,
        meatSlices: 0,
        cutScore: 0,
        bambooCount: 0,
        bambooQuality: 0,
        cookScore: 0,
      },
      r,
    );
  }
  function collide(s, r) {
    return prepare(
      { ...s, remainingMeat: Math.max(r.min, s.remainingMeat - r.loss) },
      r,
    );
  }
  function rate(s, r) {
    const values = [
      (100 * s.remainingMeat) / s.initialMeat,
      s.cleanliness,
      s.cutScore,
      s.bambooQuality * Math.min(1, s.bambooCount / r.dig.goal),
      s.cookScore,
    ];
    const total = Math.min(
      100,
      Math.max(
        0,
        Math.round(
          values.reduce((sum, v, i) => sum + (v * r.weights[i]) / 100, 0),
        ),
      ),
    );
    return {
      values,
      total,
      rank: "SABC"[r.ranks.filter((t) => total < t).length],
    };
  }
  return { init, prepare, collide, rate };
})();
if (typeof module !== "undefined") module.exports = State;
