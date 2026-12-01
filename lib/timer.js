export const WORK_MINUTES = 25;
export const BREAK_MINUTES = 5;

// 秒数を"MM:SS"の文字列にする
export function formatTime(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds));
  const mm = String(Math.floor(s / 60)).padStart(2, "0");
  const ss = String(s % 60).padStart(2, "0");
  return `${mm}:${ss}`;
}

// 作業 ⇔ 休憩 を切り替える
export function getNextMode(mode) {
  return mode === "work" ? "break" : "work";
}

// モードごとの秒数
export function getDurationSeconds(mode) {
  return (mode === "work" ? WORK_MINUTES : BREAK_MINUTES) * 60;
}