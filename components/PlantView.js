import { getStage, getProgressToNext } from "../lib/plant";

// 絵ができたらここをSVGに差し替える（今は仮の絵文字）
const PLACEHOLDER = ["🌰", "🌱", "🌿", "🌳", "🌲"];

export default function PlantView({ totalMinutes }) {
  const stage = getStage(totalMinutes);
  const progress = getProgressToNext(totalMinutes);

  return (
    <div>
      <div
        data-testid="plant"
        data-stage={stage.stage}
        style={{ fontSize: "5rem" }}
      >
        {PLACEHOLDER[stage.stage]}
      </div>
      <p>{stage.name}（合計 {totalMinutes} 分）</p>
      {progress !== null && (
        <progress value={progress} max={1} aria-label="次の段階まで" />
      )}
    </div>
  );
}