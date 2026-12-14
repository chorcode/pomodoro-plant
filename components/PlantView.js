import Image from "next/image";
import { getStage, getProgressToNext } from "../lib/plant";

export default function PlantView({ totalMinutes }) {
  const stage = getStage(totalMinutes);
  const progress = getProgressToNext(totalMinutes);

  return (
    <div>
      <div data-testid="plant" data-stage={stage.stage}>
        <Image
          src={`/plants/stage-${stage.stage}.svg`}
          alt={`${stage.name}の段階の植物`}
          width={240}
          height={240}
          style={{ display: "block", marginInline: "auto" }}
          unoptimized
        />
      </div>
      <p>{stage.name}（合計 {totalMinutes} 分）</p>
      {progress !== null && (
        <progress value={progress} max={1} aria-label="次の段階まで" />
      )}
    </div>
  );
}