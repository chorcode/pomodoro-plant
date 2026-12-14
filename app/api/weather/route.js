import { CITIES } from "../../../lib/weather";

export async function GET(request) {
    const { searchParams } = new URL(request.url);
    const key = searchParams.get("city") ?? "tokyo";

    // 許可リストにある都市だけ受け付ける
    if (!Object.hasOwn(CITIES, key)) {
        return Response.json({ error: "未対応の都市です" }, { status: 400 });
    }
    const city = CITIES[key];

    const url = new URL("https://api.open-meteo.com/v1/forecast");
    url.searchParams.set("latitude", String(city.latitude));
    url.searchParams.set("longitude", String(city.longitude));
    url.searchParams.set("current", "temperature_2m,weather_code");
    url.searchParams.set("timezone", "Asia/Tokyo");

    try {
        const res = await fetch(url, { signal: AbortSignal.timeout(5000) });
        if (!res.ok) throw new Error("外部APIがエラーを返した");
        const data = await res.json();

        return Response.json(
        {
            city: city.name,
            temperature: data.current.temperature_2m,
            weatherCode: data.current.weather_code,
        },
        {
            headers: {
            "Cache-Control": "public, s-maxage=600, stale-while-revalidate=300",
            },
        }
        );
    } catch {
        return Response.json(
        { error: "天気を取得できませんでした" },
        { status: 502 }
        );
    }
}