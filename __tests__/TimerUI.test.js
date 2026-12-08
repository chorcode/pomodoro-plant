import { render, screen, fireEvent, act } from '@testing-library/react';
import Timer from '../components/Timer';

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

test("最初は 25:00 で、開始ボタンがある", () => {
    render(<Timer />);
    expect(screen.getByText("25:00")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "開始" })).toBeInTheDocument();
});

test("開始すると時間が減り、一次停止ボタンに変わる", () => {
    render(<Timer />);
    fireEvent.click(screen.getByRole("button", { name: "開始" }));
    act(() => jest.advanceTimersByTime(3000));
    expect(screen.getByText("24:57")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "一時停止" })).toBeInTheDocument();
});

test("途中でリセットしても植物は成長しない", () => {
    render(<Timer />);
    fireEvent.click(screen.getByRole("button", { name: "開始" }));
    act(() => jest.advanceTimersByTime(10 * 60 * 1000));
    fireEvent.click(screen.getByRole("button", { name: "リセット" }));
    expect(screen.getByText("25:00")).toBeInTheDocument();
    expect(screen.getByText("種（合計 0 分）")).toBeInTheDocument();
});

test("25分やりきると休憩に切り替わり、植物が成長する", () => {
    render(<Timer />);
    fireEvent.click(screen.getByRole("button", { name: "開始" }));
    act(() => jest.advanceTimersByTime(25 * 60 * 1000));
    expect(screen.getByText("休憩タイム")).toBeInTheDocument();
    expect(screen.getByText("芽（合計 25 分）")).toBeInTheDocument();
});