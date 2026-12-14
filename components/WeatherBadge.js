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
        <div>
        <label htmlFor="weather-city">天気の都市</label>{" "}
        <select id="weather-city" value={cityKey} onChange={handleChange}>
            {Object.entries(CITIES).map(([key, c]) => (
            <option key={key} value={key}>
                {c.name}
            </option>
            ))}
        </select>

        {state.status === "loading" && <p>天気を確認中…</p>}
        {state.status === "error" && <p>天気を取得できませんでした</p>}
        {weather && (
            <>
            <p>{`${state.data.city}：${weather.label} ${Math.round(state.data.temperature)}℃`}</p>
            <p>{getPlantComment(weather.kind)}</p>
            </>
        )}
        <small>
            天気データ：
            <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">
            Open-Meteo
            </a>
        </small>
        </div>
    );
}