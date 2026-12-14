const USERNAME_RE = /^[a-z0-9_]{3,20}$/;

export function validateUsername(username) {
    if (!USERNAME_RE.test(username)) {
        return "ユーザー名は半角英小文字・数字・_で3～20文字にしてね";
    }
    return null;
}

export function validatePassword(password) {
    if (password.length < 8) return "パスワードは8文字以上にしてね";
    if (Buffer.byteLength(password, "utf8") > 72) {
        return "パスワードが長すぎるよ（72バイトまで）";
    }
    return null;
}