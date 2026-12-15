# ポモドーロ植物園

ポモドーロ・タイマーで集中をやりきるたびに、植物が育っていくWebアプリです。
25分の集中を最後までやりきると植物が成長し、途中でやめると成長しません。
成長の記録はアカウントごとにデータベースへ保存されるので、別の端末からログインしても続きから育てられます。

- 公開URL：https://pomodoro-plant.vercel.app/
- リポジトリ：https://github.com/chorcode/pomodoro-plant

## 動作確認用アカウント

| 項目 | 内容 |
| --- | --- |
| ユーザー名 | test_1 |
| パスワード | password123 |

動作確認のためだけに作ったアカウントで、実際に使っている情報ではありません。
新規登録も自由にできます（メールアドレスは不要です）。

## 機能

- ユーザー登録・ログイン・ログアウト（ユーザー名とパスワード）
- ポモドーロ・タイマー（集中25分／休憩5分、開始・一時停止・リセット）
- 集中をやりきると、植物が成長する（種 → 芽 → 若木 → 木 → 大樹の5段階）
- 成長の記録をデータベースに保存し、再読み込みや再ログイン後も引き継ぐ
- 都市を選ぶと、今の天気と気温、植物からのひとことを表示する（外部の天気APIを利用）

### 植物の成長ルール

| 段階 | 名前 | 必要な集中時間（合計） |
| --- | --- | --- |
| 0 | 種 | 0分〜 |
| 1 | 芽 | 25分〜 |
| 2 | 若木 | 100分〜 |
| 3 | 木 | 250分〜 |
| 4 | 大樹 | 500分〜 |

成長するのは、集中時間を最後までやりきったときだけです。途中でリセットした場合は記録されません。

## 使った技術・サービス

| 分類 | 内容 |
| --- | --- |
| フレームワーク | Next.js（App Router）、React、JavaScript |
| データベース | Neon（PostgreSQL）、`@neondatabase/serverless` |
| 認証 | bcryptjs（パスワードのハッシュ化）、jose（署名付きトークン） |
| 外部API | Open-Meteo（天気データ。APIキー不要） |
| テスト | Jest、React Testing Library |
| CI | GitHub Actions（lint・test・build） |
| 公開 | Vercel |

## 設計の工夫

### 1. 他人のデータを読み書きできない

- ログインしたユーザーのIDは、署名付きのcookie（`httpOnly`）から**サーバー側で取り出す**。リクエストの中身に書かれたユーザーIDは使わない
- 集中記録のAPI（`/api/sessions`）は、取り出したユーザーIDで絞り込んで読み書きする。そのため、他のユーザーの記録は見られない

### 2. 記録の水増しができない

- 記録する分数は、クライアントから受け取らず、**サーバー側で25分に固定**している
- 直近25分以内に記録がある場合は、新しい記録を受け付けない（連打対策）
- 植物の段階はDBに保存せず、記録の**合計分数から都度計算**している

### 3. 認証まわり

- パスワードは bcrypt（コスト10）でハッシュ化して保存し、平文では保存しない
- セッションは HS256 で署名したトークンをcookieに入れて管理する（有効期限7日、`httpOnly`、`sameSite=lax`、本番では `secure`）
- ログイン失敗時は、ユーザー名とパスワードのどちらが違うかを教えない。ユーザーが存在しない場合もダミーのハッシュと比較して、応答時間で存在がわからないようにしている
- ユーザー名は小文字に統一し、重複登録はDB側の一意制約で防ぐ
- **メールアドレスなどの個人情報は集めない**（ユーザー名とパスワードのみ）
- パスワードは8文字以上、72バイト以下（bcryptの上限に合わせている）

### 4. 外部APIの使い方

- 天気は、ブラウザからではなく**自作API（`/api/weather`）を経由して**Open-Meteoから取得する
- 選べる都市は許可リスト方式にして、任意の座標で外部APIを呼べないようにしている
- タイムアウト（5秒）を設定し、外部APIが失敗してもアプリ全体は動き続ける（画面には「天気を取得できませんでした」と表示するだけ）
- 天気は表示だけに使い、成長には影響させていない。成長の判定をサーバー側の記録だけに保つため

### 5. 秘密情報の管理

- DBの接続情報と、セッションの署名用の鍵は、環境変数で管理している
- `.env.local` はGitHubにアップロードしていない。公開環境ではVercelの環境変数に設定している
- 環境変数には `NEXT_PUBLIC_` を付けていないので、ブラウザには出ない
- 環境変数は、使う時点で読み込む作りにしている。そのため、環境変数のないCI上でもビルドが通る

### 6. テストしやすい作り

- 時間の表示・モード切り替え・植物の成長・入力チェック・天気コードの変換は、画面から切り離した**純粋関数**にしている

## API一覧

| メソッド | パス | 内容 | ログイン |
| --- | --- | --- | --- |
| POST | `/api/register` | ユーザー登録（成功するとログイン状態になる） | 不要 |
| POST | `/api/login` | ログイン | 不要 |
| POST | `/api/logout` | ログアウト | 不要 |
| GET | `/api/me` | ログイン中のユーザー情報を取得 | 不要 |
| GET | `/api/sessions` | 自分の集中時間の合計を取得 | 必要 |
| POST | `/api/sessions` | 集中1回分（25分）を記録 | 必要 |
| GET | `/api/weather?city=` | 天気と気温を取得（外部APIを利用） | 不要 |

## データベース

```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE focus_sessions (
  id SERIAL PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  minutes INTEGER NOT NULL,
  completed_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_focus_sessions_user ON focus_sessions(user_id);
```

## テストとCI

- テストは `__tests__/` にあり、ロジックのテストと画面のテストの両方がある（合計41件）
- GitHub Actions（`.github/workflows/ci.yml`）が、`main` へのpushとプルリクエストのたびに、lint・test・build を自動実行する
- DBや外部APIを使う画面のテストでは、`fetch` をモックにして、通信なしで確認している

```bash
npm test
npm run lint
npm run build
```

## ローカルでの動かし方

```bash
npm install
```

プロジェクト直下に `.env.local` を作り、次の2つを設定します（値は公開しないでください）。

```
DATABASE_URL=（NeonのDB接続文字列）
SESSION_SECRET=（ランダムな文字列。例：node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"）
```

NeonのSQLエディタで、上の「データベース」のSQLを実行してテーブルを作ってから、起動します。

```bash
npm run dev
```

## ディレクトリ構成

```
app/
  api/            Web API（register / login / logout / me / sessions / weather）
  page.js         トップページ
components/       画面のコンポーネント（App / AuthForm / Timer / PlantView / WeatherBadge）
lib/              ロジック（timer / plant / weather / validation / session / db）
__tests__/        テスト
public/plants/    植物のイラスト（SVG）
.github/workflows/ci.yml   GitHub Actions
```

## 画像・素材の出典

- 植物のイラスト（`public/plants/` のSVG）は、すべて自作です
- 天気データは [Open-Meteo](https://open-meteo.com/) を利用しています

## 生成AIの使用について

レイアウトやデザイン面は、生成AI（Claude）に相談しながら作成しました。

## 今後の改善点

- ログインの試行回数制限（今はブルートフォース対策が未実装）
- セッションをサーバー側で無効化する仕組み（今のログアウトはcookieを消すだけで、トークン自体は有効期限まで残る）
- パスワードの再設定機能
- 植物の種類を増やす、集中の履歴をグラフで見られるようにする

## 課題の達成項目

| 項目 | 内容 |
| --- | --- |
| Next.js（App Router） | `app/` 以下で構成 |
| 自分で考えた機能 | 集中をやりきると育つ植物、天気に合わせた植物のひとこと |
| テスト5件以上（ロジック＋画面） | `__tests__/` に41件 |
| GitHub Actions（lint・test・build） | `.github/workflows/ci.yml` |
| WebAPIを使ったシステム | 自作API（`app/api/`）と、外部API（Open-Meteo） |
| DB連携 | Neon（PostgreSQL）に、ユーザーと集中記録を保存 |
| ログイン機能 | ユーザー名とパスワードによる認証 |
| 秘密情報の管理 | 環境変数で管理し、GitHubには上げていない |
| README | この文書 |
