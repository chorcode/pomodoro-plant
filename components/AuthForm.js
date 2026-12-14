"use client";

import { useState } from "react";

export default function AuthForm({ onSuccess }) {
    const [mode, setMode] = useState("login");
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);

    async function handleSubmit(e) {
        e.preventDefault();
        setBusy(true);
        setError("");
        try {
        const res = await fetch(`/api/${mode}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username, password }),
        });
        const data = await res.json();
        if (!res.ok) {
            setError(data.error ?? "失敗したよ");
            return;
        }
        onSuccess();
        } catch {
        setError("通信に失敗したよ");
        } finally {
        setBusy(false);
        }
    }

    const isLogin = mode === "login";

    return (
        <form onSubmit={handleSubmit}>
        <h2>{isLogin ? "ログイン" : "新規登録"}</h2>
        <p>
            <label>
            ユーザー名
            <input
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
            />
            </label>
        </p>
        <p>
            <label>
            パスワード
            <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={isLogin ? "current-password" : "new-password"}
            />
            </label>
        </p>
        {error && <p role="alert">{error}</p>}
        <button type="submit" disabled={busy}>
            {isLogin ? "ログイン" : "登録する"}
        </button>
        <button
            type="button"
            onClick={() => setMode(isLogin ? "register" : "login")}
        >
            {isLogin ? "新規登録はこちら" : "ログインはこちら"}
        </button>
        </form>
    );
}