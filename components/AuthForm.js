"use client";

import { useState } from "react";

const inputCls =
    "w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-stone-800 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200";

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
        <form
            onSubmit={handleSubmit}
            className="w-full space-y-4 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-stone-200"
        >
            <h2 className="text-lg font-bold text-stone-800">
                {isLogin ? "ログイン" : "新規登録"}
            </h2>

            <label className="block">
                <span className="mb-1 block text-sm text-stone-600">ユーザー名</span>
                <input
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    autoComplete="username"
                    className={inputCls}
                />
            </label>

            <label className="block">
                <span className="mb-1 block text-sm text-stone-600">パスワード</span>
                <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete={isLogin ? "current-password" : "new-password"}
                    className={inputCls}
                />
            </label>

            {!isLogin && (
                <p className="text-xs text-stone-500">
                    ユーザー名は半角英小文字・数字・_ の3〜20文字、パスワードは8文字以上です。
                </p>
            )}

            {error && (
                <p
                    role="alert"
                    className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700"
                >
                    {error}
                </p>
            )}

            <button
                type="submit"
                disabled={busy}
                className="w-full rounded-xl bg-emerald-600 px-6 py-2.5 font-medium text-white shadow-sm transition hover:bg-emerald-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 disabled:opacity-50"
            >
                {isLogin ? "ログイン" : "登録する"}
            </button>

            <button
                type="button"
                onClick={() => setMode(isLogin ? "register" : "login")}
                className="w-full text-sm text-emerald-700 hover:underline"
            >
                {isLogin ? "新規登録はこちら" : "ログインはこちら"}
            </button>
        </form>
    );
}