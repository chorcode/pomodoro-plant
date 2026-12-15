import Image from "next/image";
import { getStage, getProgressToNext } from "@/lib/plant";

export default function PlantView({ totalMinutes }) {
  const stage = getStage(totalMinutes);
  const progress = getProgressToNext(totalMinutes);
  const percent = progress === null ? 100 : Math.round(progress * 100);

  return (
    <div className="flex flex-col items-center gap-2">
      <div
        data-testid="plant"
        data-stage={stage.stage}
        className="flex h-40 w-40 items-center justify-center rounded-2xl bg-emerald-50 md:h-56 md:w-56"
      >
        <Image
          src={`/plants/stage-${stage.stage}.svg`}
          alt={`${stage.name}の段階の植物`}
          width={224}
          height={224}
          unoptimized
          className="h-full w-full object-contain"
        />
      </div>

      <p className="font-medium text-stone-700">
        {stage.name}（合計 {totalMinutes} 分）
      </p>

      {progress !== null ? (
        <div className="w-full max-w-xs">
          <div
            role="progressbar"
            aria-label="次の段階まで"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percent}
            className="h-2 w-full overflow-hidden rounded-full bg-stone-200"
          >
            <div
              className="h-full rounded-full bg-emerald-500 transition-all"
              style={{ width: `${percent}%` }}
            />
          </div>
          <p className="mt-1 text-center text-xs text-stone-500">
            次の段階まで {percent}%
          </p>
        </div>
      ) : (
        <p className="text-sm text-emerald-700">最大まで育ったよ！</p>
      )}
    </div>
  );
}