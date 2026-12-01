// 集中した合計時間（分）で成長段階が決まる
export const STAGES = [
  { stage: 0, name: "種", minMinutes: 0 },
  { stage: 1, name: "芽", minMinutes: 25 },
  { stage: 2, name: "若木", minMinutes: 100 },
  { stage: 3, name: "木", minMinutes: 250 },
  { stage: 4, name: "大樹", minMinutes: 500 },
];

export function getStage(totalMinutes) {
  const m = Math.max(0, totalMinutes);
  let current = STAGES[0];
  for (const s of STAGES) {
    if (m >= s.minMinutes) current = s;
  }
  return current;
}

// 次の段階までの進み具合（0〜1）。最大段階なら null
export function getProgressToNext(totalMinutes) {
  const m = Math.max(0, totalMinutes);
  const current = getStage(m);
  const next = STAGES.find((s) => s.stage === current.stage + 1);
  if (!next) return null;
  return (m - current.minMinutes) / (next.minMinutes - current.minMinutes);
}