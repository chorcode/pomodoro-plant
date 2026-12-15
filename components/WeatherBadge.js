"use client";

import { useEffect, useState } from "react";
import { CITIES, describeWeather, getPlantComment } from "../lib/weather";

export default function WeatherBadge() {
    const [cityKey, setCityKey] = useState("tokyo");
    const [state, setState] = useState({ status: "loading" });

    useEffect(() => {
        let cancelled = false;
        fetch(`/api/weather?city=${cityKey}`)
        .then((res) => {
            if (!res.ok) throw new Error("failed");
            return res.json();
        })
        .then((data) => {
            if (!cancelled) setState({ status: "ok", data });
        })
        .catch(() => {
            if (!cancelled) setState({ status: "error" });
        });
        return () => {
        cancelled = true;
        };
    }, [cityKey]);

    function handleChange(e) {
        setState({ status: "loading" });
        setCityKey(e.target.value);
    }

    const weather =
        state.status === "ok" ? describeWeather(state.data.weatherCode) : null;

    return (
        <section className="rounded-2xl bg-white px-4 py-3 text-center shadow-sm ring-1 ring-stone-200">
            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-sm text-stone-600">
                <div className="flex items-center gap-2">
                    <label htmlFor="weather-city">表示する都市</label>
                    <select
                        id="weather-city"
                        value={cityKey}
                        onChange={handleChange}
                        className="rounded-lg border border-stone-300 bg-white px-2 py-1 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200 cursor-pointer"
                    >
                        {Object.entries(CITIES).map(([key, c]) => (
                            <option key={key} value={key}>
                                {c.name}
                            </option>
                        ))}
                    </select>
                </div>

                {state.status === "loading" && (
                    <p className="text-stone-500">天気を確認中…</p>
                )}
                {state.status === "error" && (
                    <p className="text-amber-700">天気を取得できませんでした</p>
                )}
                {weather && (
                    <p className="font-medium text-stone-800">
                        {`${state.data.city}：${weather.label} ${Math.round(state.data.temperature)}℃`}
                    </p>
                )}
            </div>

            {weather && (
                <p className="mt-1 text-sm text-stone-600">
                    {getPlantComment(weather.kind)}
                </p>
            )}

            <p className="mt-1 text-xs text-stone-500">
                天気データ：
                <a
                    href="https://open-meteo.com/"
                    target="_blank"
                    rel="noreferrer"
                    className="underline"
                >
                    Open-Meteo
                </a>
            </p>
        </section>
    );
}