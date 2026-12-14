import { getSql } from "@/lib/db";
import { getUserId } from "@/lib/session";

export async function GET() {
    const userId = await getUserId();
    if (!userId) return Response.json({ user: null });

    const sql = getSql();
    const rows = await sql`SELECT id, username FROM users WHERE id = ${userId}`;
    return Response.json({ user: rows[0] ?? null });
}