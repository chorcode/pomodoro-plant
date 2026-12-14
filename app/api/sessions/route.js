import { getSql } from "../../../lib/db";
import { getUserId } from "../../../lib/session";
import { WORK_MINUTES } from "../../../lib/timer";

async function getTotal(sql, userId) {
    const rows = await sql`
        SELECT COALESCE(SUM(minutes), 0)::int AS total
        FROM focus_sessions
        WHERE user_id = ${userId}`;
    return rows[0].total;
}

// 自分の合計分数を返す
export async function GET() {
    const userId = await getUserId();
    if (!userId) {
        return Response.json({ error: "ログインしてね" }, { status: 401 });
    }
    const sql = getSql();
    return Response.json({ totalMinutes: await getTotal(sql, userId) });
}

// 集中1回ぶんを記録する
export async function POST() {
    const userId = await getUserId();
    if (!userId) {
        return Response.json({ error: "ログインしてね" }, { status: 401 });
    }
    const sql = getSql();

    // 直近の集中時間より短い間隔の記録は弾く
    const threshold = new Date(
        Date.now() - WORK_MINUTES * 60 * 1000
    ).toISOString();

    const rows = await sql`
        INSERT INTO focus_sessions (user_id, minutes)
        SELECT ${userId}::uuid, ${WORK_MINUTES}::int
        WHERE NOT EXISTS (
        SELECT 1 FROM focus_sessions
        WHERE user_id = ${userId}::uuid
            AND completed_at > ${threshold}::timestamptz
        )
        RETURNING id`;

    if (rows.length === 0) {
        return Response.json(
        { error: "記録が早すぎるよ" },
        { status: 429 }
        );
    }
    return Response.json({ totalMinutes: await getTotal(sql, userId) });
}