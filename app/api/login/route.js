import bcrypt from "bcryptjs";
import { getSql } from "@/lib/db";
import { createSession } from "@/lib/session";

const DUMMY_HASH = bcrypt.hashSync("dummy-password", 10);

export async function POST(request) {
    let body;
    try {
        body = await request.json();
    } catch {
        return Response.json({ error: "不正なリクエストです" }, { status: 400 });
    }

    const username = String(body?.username ?? "").trim().toLowerCase();
    const password = String(body?.password ?? "");

    const sql = getSql();
    const rows = await sql`
        SELECT id, password_hash FROM users WHERE username = ${username}`;
    const user = rows[0];

    const ok = await bcrypt.compare(password, user?.password_hash ?? DUMMY_HASH);
    if (!user || !ok) {
        return Response.json(
            { error: "ユーザー名かパスワードが違います" },
            { status: 401 }
        );
    }

    await createSession(user.id);
    return Response.json({ ok: true });
}