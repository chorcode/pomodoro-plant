import { describeWeather, getPlantComment, CITIES } from "@/lib/weather";

describe("describeWeather", () => {
    test("コード0は晴れ", () => {
        expect(describeWeather(0)).toEqual({ label: "晴れ", kind: "sunny" });
    });
    test("コード61は雨", () => {
        expect(describeWeather(61).kind).toBe("rain");
    });
    test("コード73は雪", () => {
        expect(describeWeather(73).kind).toBe("snow");
    });
    test("コード95は雷雨", () => {
        expect(describeWeather(95).kind).toBe("storm");
    });
    test("知らないコードは unknown になる", () => {
        expect(describeWeather(999).kind).toBe("unknown");
    });
});

describe("getPlantComment", () => {
    test("雨の日のコメントを返す", () => {
        expect(getPlantComment("rain")).toContain("雨");
    });
    test("知らない種類でも落ちずにデフォルトを返す", () => {
        expect(getPlantComment("???")).toBe(getPlantComment("unknown"));
    });
});

test("すべての都市に名前と座標がある", () => {
    for (const city of Object.values(CITIES)) {
        expect(city.name).toBeTruthy();
        expect(typeof city.latitude).toBe("number");
        expect(typeof city.longitude).toBe("number");
    }
});