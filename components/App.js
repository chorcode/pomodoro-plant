"use client";

import { useEffect, useState } from "react";
import AuthForm from "./AuthForm";
import Timer from "./Timer";
import WeatherBadge from "./WeatherBadge";

async function fetchSession() {
    const me = await fetch("/api/me").then((r) => r.json());
    if (!me.user) return { user: null, total: 0 };
    const s = await fetch("/api/sessions").then((r) => r.json());
    return { user: me.user, total: s.totalMinutes ?? 0 };
    }

    export default function App() {
    const [user, setUser] = useState(undefined);
    const [total, setTotal] = useState(0);

    useEffect(() => {
        let cancelled = false;
        fetchSession()
        .then(({ user, total }) => {
            if (cancelled) return;
            setUser(user);
            setTotal(total);
        })
        .catch(() => {
            if (!cancelled) setUser(null);
        });
        return () => {
        cancelled = true;
        };
    }, []);

    // ログイン・登録に成功したあとに呼ばれる
    async function handleAuthSuccess() {
        const session = await fetchSession();
        setUser(session.user);
        setTotal(session.total);
    }

    async function handleLogout() {
        await fetch("/api/logout", { method: "POST" });
        setUser(null);
    }

    if (user === undefined) return <p>読み込み中…</p>;
    if (user === null) return <AuthForm onSuccess={handleAuthSuccess} />;

    return (
        <>
        <p>
            {user.username} さん <button onClick={handleLogout}>ログアウト</button>
        </p>
        <Timer initialMinutes={total} />
        <WeatherBadge />
        </>
    );
}