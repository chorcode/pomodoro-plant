/** @jest-environment node */
import { validateUsername, validatePassword } from "@/lib/validation";

describe("validateUsername", () => {
    test("英小文字・数字・_の3～20文字ならOK", () => {
        expect(validateUsername("yuna_01")).toBeNull();
    });
    test("2文字は短すぎる", () => {
        expect(validateUsername("ab")).not.toBeNull();
    })
    test("大文字や記号は使えない", () => {
        expect(validateUsername("Yuna!")).not.toBeNull();
    });    
});

describe("validatePassword", () => {
    test("8文字以上ならOK", () => {
        expect(validatePassword("abcd1234")).toBeNull();
    });
    test("7文字は短すぎる", () => {
        expect(validatePassword("abc1234")).not.toBeNull();
    });
    test("72バイトを超えると弾く", () => {
        expect(validatePassword("あ".repeat(25))).not.toBeNull(); // 75バイト
    });
});