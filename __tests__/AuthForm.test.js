import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import AuthForm from "../components/AuthForm";

beforeEach(() => {
    global.fetch = jest.fn();
});

test("ログインAPIにユーザー名とパスワードを送る", async () => {
    global.fetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ ok: true }),
    });
    const onSuccess = jest.fn();
    render(<AuthForm onSuccess={onSuccess} />);

    fireEvent.change(screen.getByLabelText("ユーザー名"), {
        target: { value: "yona_01" },
    });
    fireEvent.change(screen.getByLabelText("パスワード"), {
        target: { value: "test-pass-1234" },
    });
    fireEvent.click(screen.getByRole("button", { name: "ログイン" }));

    await waitFor(() => expect(onSuccess).toHaveBeenCalled());
    expect(global.fetch).toHaveBeenCalledWith(
        "/api/login",
        expect.objectContaining({ method: "POST" })
    );
});

test("失敗したらサーバーのエラー文を表示する", async () => {
    global.fetch.mockResolvedValue({
        ok: false,
        json: () => Promise.resolve({ error: "ユーザー名かパスワードが違います" }),
    });
    render(<AuthForm onSuccess={jest.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: "ログイン" }));
    expect(
        await screen.findByText("ユーザー名かパスワードが違います")
    ).toBeInTheDocument();
});

test("切り替えボタンで新規登録モードになる", () => {
    render(<AuthForm onSuccess={jest.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: "新規登録はこちら" }));
    expect(screen.getByRole("button", { name: "登録する" })).toBeInTheDocument();
});