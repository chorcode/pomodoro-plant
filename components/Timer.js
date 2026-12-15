"use client";

import { useEffect, useRef, useState } from "react";
import { formatTime, getNextMode, getDurationSeconds } from "../lib/timer";
import PlantView from "./PlantView";

const primaryBtn =
  "rounded-xl bg-emerald-600 px-5 py-2 font-medium text-sm text-white shadow-sm transition hover:bg-emerald-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 cursor-pointer";

const secondaryBtn =
  "rounded-xl bg-stone-100 px-3 py-2 font-medium text-sm text-stone-700 transition hover:bg-stone-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-stone-400 focus-visible:ring-offset-2 cursor-pointer";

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

  const isWork = mode === "work";

  return (
    <section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-stone-200 md:grid md:grid-cols-2 md:items-center md:gap-6">
      <div className="text-center">
        <p
          className={`inline-block rounded-full px-4 py-1 text-sm font-medium ${
            isWork
              ? "bg-emerald-100 text-emerald-800"
              : "bg-sky-100 text-sky-800"
          }`}
        >
          {isWork ? "集中タイム" : "休憩タイム"}
        </p>

        <p className="my-3 text-6xl font-bold tabular-nums text-stone-800 md:text-7xl">
          {formatTime(secondsLeft)}
        </p>

        <div className="flex justify-center gap-3">
          {running ? (
            <button onClick={handlePause} className={primaryBtn}>
              一時停止
            </button>
          ) : (
            <button onClick={handleStart} className={primaryBtn}>
              開始
            </button>
          )}
          <button onClick={handleReset} className={secondaryBtn}>
            リセット
          </button>
        </div>

        {message && (
          <p
            role="alert"
            className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800"
          >
            {message}
          </p>
        )}
      </div>

      <div className="mt-4 border-t border-stone-100 pt-4 md:mt-0 md:border-l md:border-t-0 md:pl-6 md:pt-0">
        <PlantView totalMinutes={totalMinutes} />
      </div>
    </section>
  );
}