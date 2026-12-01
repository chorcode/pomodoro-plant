import { formatTime, getNextMode, getDurationSeconds } from "../lib/timer";

describe("formatTime", () => {
  test("1500秒は 25:00", () => {
    expect(formatTime(1500)).toBe("25:00");
  });
  test("5秒は 00:05", () => {
    expect(formatTime(5)).toBe("00:05");
  });
  test("マイナスは 00:00 になる", () => {
    expect(formatTime(-10)).toBe("00:00");
  });
});

describe("getNextMode", () => {
  test("work の次は break", () => {
    expect(getNextMode("work")).toBe("break");
  });
  test("break の次は work", () => {
    expect(getNextMode("break")).toBe("work");
  });
});

test("getDurationSeconds: 作業は25分、休憩は5分", () => {
  expect(getDurationSeconds("work")).toBe(1500);
  expect(getDurationSeconds("break")).toBe(300);
});