"use client";

import { useEffect, useRef, useState } from "react";
import {
  formatTime,
  getNextMode,
  getDurationSeconds,
  WORK_MINUTES,
} from "../lib/timer";
import PlantView from "./PlantView";

export default function Timer() {
  const [mode, setMode] = useState("work");
  const [secondsLeft, setSecondsLeft] = useState(getDurationSeconds("work"));
  const [running, setRunning] = useState(false);
  const [totalMinutes, setTotalMinutes] = useState(0);
  const endTimeRef = useRef(null);

  useEffect(() => {
    if (!running) return;

    const id = setInterval(() => {
      const left = Math.ceil((endTimeRef.current - Date.now()) / 1000);

      if (left > 0) {
        setSecondsLeft(left);
        return;
      }

      // 時間切れ：作業をやりきったときだけ成長する
      if (mode === "work") {
        setTotalMinutes((t) => t + WORK_MINUTES);
      }
      const next = getNextMode(mode);
      setMode(next);
      setSecondsLeft(getDurationSeconds(next));
      setRunning(false);
    }, 250);

    return () => clearInterval(id);
  }, [running, mode]);

  function handleStart() {
    endTimeRef.current = Date.now() + secondsLeft * 1000;
    setRunning(true);
  }

  function handlePause() {
    setRunning(false);
  }

  function handleReset() {
    setRunning(false);
    setSecondsLeft(getDurationSeconds(mode));
  }

  return (
    <section>
      <p>{mode === "work" ? "集中タイム" : "休憩タイム"}</p>
      <p style={{ fontSize: "4rem" }}>{formatTime(secondsLeft)}</p>

      {running ? (
        <button onClick={handlePause}>一時停止</button>
      ) : (
        <button onClick={handleStart}>開始</button>
      )}
      <button onClick={handleReset}>リセット</button>

      <PlantView totalMinutes={totalMinutes} />
    </section>
  );
}