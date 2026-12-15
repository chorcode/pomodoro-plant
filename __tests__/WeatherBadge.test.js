import { render, screen, fireEvent } from "@testing-library/react";
import WeatherBadge from "@/components/WeatherBadge";

beforeEach(() => {
    global.fetch = jest.fn();
});

test("天気を取得して、都市・天気・気温を表示する", async () => {
    global.fetch.mockResolvedValue({
        ok: true,
        json: () =>
        Promise.resolve({ city: "東京", temperature: 12.4, weatherCode: 61 }),
    });
    render(<WeatherBadge />);
    expect(await screen.findByText("東京：雨 12℃")).toBeInTheDocument();
});

test("取得に失敗しても、エラー文を出すだけで落ちない", async () => {
    global.fetch.mockResolvedValue({
        ok: false,
        json: () => Promise.resolve({}),
    });
    render(<WeatherBadge />);
    expect(
        await screen.findByText("天気を取得できませんでした")
    ).toBeInTheDocument();
});

test("都市を変えると、その都市で天気を取り直す", async () => {
    global.fetch.mockResolvedValue({
        ok: true,
        json: () =>
        Promise.resolve({ city: "札幌", temperature: -2, weatherCode: 71 }),
    });
    render(<WeatherBadge />);
    fireEvent.change(screen.getByLabelText("表示する都市"), {
        target: { value: "sapporo" },
    });
    expect(await screen.findByText("札幌：雪 -2℃")).toBeInTheDocument();
    expect(global.fetch).toHaveBeenCalledWith("/api/weather?city=sapporo");
});