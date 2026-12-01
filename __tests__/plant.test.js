import { getStage, getProgressToNext } from "../lib/plant";

describe("getStage", () => {
  test("0分は種", () => {
    expect(getStage(0).name).toBe("種");
  });
  test("25分で芽になる", () => {
    expect(getStage(25).name).toBe("芽");
  });
  test("24分ならまだ種", () => {
    expect(getStage(24).stage).toBe(0);
  });
  test("1000分でも最大段階の大樹", () => {
    expect(getStage(1000).name).toBe("大樹");
  });
});

describe("getProgressToNext", () => {
  test("62.5分は芽→若木の半分（0.5）", () => {
    expect(getProgressToNext(62.5)).toBeCloseTo(0.5);
  });
  test("最大段階では null", () => {
    expect(getProgressToNext(500)).toBeNull();
  });
});