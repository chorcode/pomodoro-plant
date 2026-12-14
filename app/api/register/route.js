import bcrypt from "bcryptjs";
import { getSql } from "@/lib/db";
import { createSession } from "@/lib/session";
import { validateUsername, validatePassword } from "@/lib/validation";

export async function POST(request) {
    let body;
    try {
        body = await request.json();
    } catch {
        return Response.json({ error: "不正なリクエストです" }, { status: 400 });
    }

    const username = String(body?.username ?? "").trim().toLowerCase();
    const password = String(body?.password ?? "");

    const error = validateUsername(username) || validatePassword(password);
    if (error) return Response.json({ error }, { status: 400 });

    const hash = await bcrypt.hash(password, 10);
    const sql = getSql();
    const rows = await sql`
        INSERT INTO users (username, password_hash)
        VALUES (${username}, ${hash})
        ON CONFLICT (username) DO NOTHING
        RETURNING id`;

    if (rows.length === 0) {
        return Response.json({ error: "そのユーザー名は使われています" }, { status:409 });
    }

    await createSession(rows[0].id);
    return Response.json({ ok: true});
}