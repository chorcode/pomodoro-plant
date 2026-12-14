// 選べる都市（許可リスト）
export const CITIES = {
    tokyo: { name: "東京", latitude: 35.68, longitude: 139.69 },
    sapporo: { name: "札幌", latitude: 43.06, longitude: 141.35 },
    osaka: { name: "大阪", latitude: 34.69, longitude: 135.5 },
    fukuoka: { name: "福岡", latitude: 33.59, longitude: 130.4 },
    naha: { name: "那覇", latitude: 26.21, longitude: 127.68 },
};

// 天気コードを表示用のラベルと種類に変換
export function describeWeather(code) {
    if (code === 0 || code === 1) return { label: "晴れ", kind: "sunny" };
    if (code === 2 || code === 3) return { label: "くもり", kind: "cloudy" };
    if (code === 45 || code === 48) return { label: "霧", kind: "fog" };
    if (code >= 51 && code <= 57) return { label: "霧雨", kind: "rain" };
    if (code >= 61 && code <= 67) return { label: "雨", kind: "rain" };
    if (code >= 71 && code <= 77) return { label: "雪", kind: "snow" };
    if (code >= 80 && code <= 82) return { label: "にわか雨", kind: "rain" };
    if (code === 85 || code === 86) return { label: "にわか雪", kind: "snow" };
    if (code >= 95 && code <= 99) return { label: "雷雨", kind: "storm" };
    return { label: "不明", kind: "unknown" };
}

// 天気の種類に応じた、植物からのひとこと
export function getPlantComment(kind) {
    const comments = {
        sunny: "日光たっぷり。植物もごきげんだよ。",
        cloudy: "くもり空でも、のんびり育ってるよ。",
        rain: "雨の日はお水がたっぷり。集中日和かも。",
        snow: "雪の日は、あったかくして集中しよう。",
        storm: "雷が鳴ってるよ。今日は室内でじっくりね。",
        fog: "霧でしっとり。静かに集中できそう。",
        unknown: "今日も植物と一緒にがんばろう。",
    };
    return comments[kind] ?? comments.unknown;
}