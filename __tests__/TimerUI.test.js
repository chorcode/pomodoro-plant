import { render, screen, fireEvent, act } from "@testing-library/react";
import Timer from "../components/Timer";

beforeEach(() => {
    jest.useFakeTimers();
    global.fetch = jest.fn(() =>
        Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ totalMinutes: 25 }),
        })
    );
});
afterEach(() => jest.useRealTimers());

test("最初は 25:00 で、開始ボタンがある", () => {
    render(<Timer />);
    expect(screen.getByText("25:00")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "開始" })).toBeInTheDocument();
});

test("開始すると時間が減り、一時停止ボタンに変わる", () => {
    render(<Timer />);
    fireEvent.click(screen.getByRole("button", { name: "開始" }));
    act(() => jest.advanceTimersByTime(3000));
    expect(screen.getByText("24:57")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "一時停止" })).toBeInTheDocument();
});

test("途中でリセットしても植物は成長せず、保存もされない", () => {
    render(<Timer />);
    fireEvent.click(screen.getByRole("button", { name: "開始" }));
    act(() => jest.advanceTimersByTime(10 * 60 * 1000));
    fireEvent.click(screen.getByRole("button", { name: "リセット" }));
    expect(screen.getByText("25:00")).toBeInTheDocument();
    expect(screen.getByText("種（合計 0 分）")).toBeInTheDocument();
    expect(global.fetch).not.toHaveBeenCalled();
});

test("25分やりきると休憩に切り替わり、保存されて植物が成長する", async () => {
    render(<Timer />);
    fireEvent.click(screen.getByRole("button", { name: "開始" }));
    await act(async () => {
        jest.advanceTimersByTime(25 * 60 * 1000);
    });
    expect(screen.getByText("休憩タイム")).toBeInTheDocument();
    expect(global.fetch).toHaveBeenCalledWith("/api/sessions", {
        method: "POST",
    });
    expect(screen.getByText("芽（合計 25 分）")).toBeInTheDocument();
});

test("保存に失敗したらエラーを表示し、成長しない", async () => {
    global.fetch.mockResolvedValue({ ok: false, json: () => Promise.resolve({}) });
    render(<Timer />);
    fireEvent.click(screen.getByRole("button", { name: "開始" }));
    await act(async () => {
        jest.advanceTimersByTime(25 * 60 * 1000);
    });
    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(screen.getByText("種（合計 0 分）")).toBeInTheDocument();
});

test("保存済みの分数から表示を始められる", () => {
    render(<Timer initialMinutes={100} />);
    expect(screen.getByText("若木（合計 100 分）")).toBeInTheDocument();
});