"use client";

import { useEffect, useRef, useState } from "react";
import { formatTime, getNextMode, getDurationSeconds } from "../lib/timer";
import PlantView from "./PlantView";

export default function Timer({ initialMinutes = 0 }) {
  const [mode, setMode] = useState("work");
  const [secondsLeft, setSecondsLeft] = useState(getDurationSeconds("work"));
  const [running, setRunning] = useState(false);
  const [totalMinutes, setTotalMinutes] = useState(initialMinutes);
  const [message, setMessage] = useState("");
  const endTimeRef = useRef(null);

  useEffect(() => {
    if (!running) return;

    const id = setInterval(() => {
      const left = Math.ceil((endTimeRef.current - Date.now()) / 1000);

      if (left > 0) {
        setSecondsLeft(left);
        return;
      }

      // 作業をやりきったときだけ、サーバーに記録して成長させる
      if (mode === "work") {
        fetch("/api/sessions", { method: "POST" })
          .then((res) => {
            if (!res.ok) throw new Error("save failed");
            return res.json();
          })
          .then((data) => setTotalMinutes(data.totalMinutes))
          .catch(() =>
            setMessage("記録の保存に失敗したよ（成長は反映されないよ）")
          );
      }

      const next = getNextMode(mode);
      setMode(next);
      setSecondsLeft(getDurationSeconds(next));
      setRunning(false);
    }, 250);

    return () => clearInterval(id);
  }, [running, mode]);

  function handleStart() {
    setMessage("");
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

      {message && <p role="alert">{message}</p>}

      <PlantView totalMinutes={totalMinutes} />
    </section>
  );
}