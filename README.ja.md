<p align="center">
  <img src="public/images/vanbase-logo-red.svg" alt="VanBase" width="320" />
</p>

<p align="center">
  バンクーバーに住む日本人向けの掲示板サイトです。賃貸・仕事・売買の投稿を探したり、載せたりできます。<br />
  Next.js と Supabase で作ったポートフォリオ用のプロジェクトです。
</p>

<p align="center">
  <a href="https://vanbase.vercel.app">デモサイト</a> ·
  <a href="README.md">English</a>
</p>

> デモサイトに載っている投稿は、すべて架空のサンプルデータです。

![デスクトップでの表示](docs/screenshots/desktop.jpg)

<p>
  <img src="docs/screenshots/mobile-list.jpg" alt="スマホでの売買一覧" width="32%" />
  <img src="docs/screenshots/mobile-rent.jpg" alt="スマホでの賃貸の詳細ページ" width="32%" />
  <img src="docs/screenshots/mobile-job.jpg" alt="スマホでの仕事の詳細ページ" width="32%" />
</p>

## できること

- **3つのカテゴリを同じ作りで:** 賃貸・仕事・売買の一覧、詳細、投稿フォームは同じパターンでできています。
- **検索と絞り込み:** キーワード、価格の範囲、11のエリア、募集中のみ、並び替え。絞り込みの状態は URL に入るので、共有でき、ブラウザの「戻る」も効きます。
- **無限スクロール:** 検索結果の総数も表示します。
- **パスワードなしのログイン:** メールに届く8桁のコードでログインします。コードを続けて間違えると、そのアドレスは1日ロックされます。
- **写真付きの投稿:** 1投稿に5枚まで。ブラウザで 4:3 に切り抜いて縮小し、ドラッグで並べ替えられます。新規投稿と編集は同じフォームです。
- **マイページ:** 自分の投稿を状態ごと（公開中・下書き・削除済み）に一覧でき、成約・再開・非公開・削除ができます。保存した投稿の一覧、アバター付きのプロフィールもあります。
- **カテゴリごとの終了表示:** 終了した投稿は、賃貸なら「成約済み」、仕事なら「募集終了」、売買なら「SOLD」と表示します。
- **記事:** MDX で書いています。
- **レスポンシブ:** スマホではチップ、デスクトップではサイドバーで絞り込みます。

## 技術スタック

| 分野           | 使っているもの                                                    |
| -------------- | ----------------------------------------------------------------- |
| フレームワーク | Next.js 16（App Router）、React 19、TypeScript                    |
| スタイル       | Tailwind CSS 4                                                    |
| バックエンド   | Supabase：Postgres（RLS と関数）、Auth（メールのコード）、Storage |
| ホスティング   | Vercel                                                            |
| 品質           | ESLint、Prettier、Vitest、GitHub Actions                          |

## 構成

```mermaid
flowchart LR
  subgraph Browser[ブラウザ]
    UI[Client Components]
  end
  subgraph Vercel[Vercel 上の Next.js]
    Pages[Server Components]
    API[Route Handlers<br/>app/api]
  end
  subgraph Supabase
    REST[PostgREST]
    RPC[Postgres の関数]
    DB[(Postgres + RLS)]
    Auth[Auth]
    Storage[Storage]
  end

  Pages -- "1. 公開データの読み取り（anon キー）" --> REST --> DB
  UI -- "2. 投稿の作成・編集（ユーザーのセッション）" --> RPC --> DB
  UI -- "3. 本人のデータとログインコード（Bearer トークン）" --> API
  API -- "service role、本人の分だけ" --> DB
  API --> Auth
  UI -- "4. 写真のアップロード" --> Storage
```

### Supabase への接続は、処理の種類ごとに1つ

| 処理                                                              | 経路                                                                                                                             |
| ----------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| 1. 公開データの読み取り（一覧・詳細）                             | ページと無限スクロールが `lib/{rent,job,market}.ts` を呼び、anon キーで PostgREST を読みます。RLS が公開中の投稿だけを返します。 |
| 2. 投稿の作成・編集                                               | ブラウザがユーザーのセッションで `create_*_post`・`update_*_post` 関数を呼びます。関数は投稿者を `auth.uid()` から決めます。     |
| 3. ログイン中のユーザーのデータ（プロフィール、保存、自分の投稿） | `app/api` の Route Handler が Bearer トークンからユーザーを特定し、service role キーで、そのユーザーの分だけを読み書きします。   |
| 4. 写真                                                           | ブラウザが Storage に直接アップロードします。Storage のポリシーで、置ける場所・ファイルの種類・サイズを制限しています。          |

このルールは [`src/lib/supabase/client.ts`](src/lib/supabase/client.ts) の先頭にも書いてあります。

## 設計で工夫したところ

- **書き込みは1つのトランザクション:** 投稿・詳細・写真の行を1つの Postgres 関数で保存するので、失敗しても中途半端な行が残りません。投稿者・状態・有効期限は関数が決めるので、ブラウザから他人になりすまして投稿することはできません。
- **データベースが自分を守る:** RLS により、誰でも読めるのは募集中と終了済みの投稿だけです。下書きと削除済みは本人以外に見えません。スキーマ・ポリシー・関数は [`supabase/migrations`](supabase/migrations) にあります。
- **カテゴリの対称性:** 各カテゴリに `lib/<category>.ts`（読み取りと、行から表示用データへの変換）、`lib/<category>Form.ts`（フォームの値、検証、関数に渡すデータ）、`components/<Category>PostForm.tsx`（新規と編集で共通）があります。共通部分は `lib/posts.ts` と `lib/postForm.ts` にまとめています。
- **状態管理ライブラリなし:** 絞り込みは URL、ログイン中のユーザーは1つの React Context、それ以外はコンポーネントの state で持ちます。
- **時刻のずれなし:** 日時はサーバーでもブラウザでもバンクーバー時間で表示します。
- **ロジックはテスト済み:** 表示用の整形、データの変換、検証、クエリの組み立ては純粋関数にして、Vitest でテストしています。

## フォルダ構成

```
src/
  app/          ページ、レイアウト、Route Handler（app/api）
  components/   UI コンポーネント
  config/       設定と定数
  lib/          データの取得、変換、検証、整形（テスト付き）
supabase/
  migrations/   スキーマ、RLS ポリシー、関数、Storage のルール
  seed.sql      デモデータ（ユーザー3人、投稿40件）
  templates/    ログインメールのテンプレート
content/blog/   記事（MDX）
```

## ローカルで動かす

Node 24、Docker、[Supabase CLI](https://supabase.com/docs/guides/local-development) が必要です。

```bash
npm install
supabase start        # Docker でローカルの Supabase を起動
supabase db reset     # migrations を流してから seed.sql を入れる
cp .env.example .env.local
npm run dev
```

`.env.local` には、`supabase status` が表示する API の URL とキーを入れてください。http://localhost:3000 を開き、`demo1@example.com`（seed のユーザー）などのアドレスでログインします。ログインコードは、ローカルのメール受信箱 http://localhost:54324 に届きます。

| コマンド            | 内容                    |
| ------------------- | ----------------------- |
| `npm run dev`       | 開発サーバーを起動      |
| `npm run build`     | 本番用にビルド          |
| `npm run lint`      | ESLint                  |
| `npm run format`    | Prettier で整形         |
| `npm run typecheck` | TypeScript の型チェック |
| `npm test`          | Vitest のテスト         |

GitHub Actions が、push と pull request のたびに lint・整形チェック・型チェック・テスト・ビルドを実行します。

## デプロイ

1. Supabase のプロジェクトを作り、`supabase/migrations` のファイルを順に実行します（SQL Editor か `supabase db push`）。
2. Authentication で、メールのコードの桁数を8、有効期限を600秒にし、`supabase/templates` のテンプレートを設定します。どのアドレスにもコードを送るには、カスタム SMTP を設定してください。
3. `.env.example` の環境変数を設定して、Vercel にデプロイします。

## クレジットとライセンス

- コードは [MIT ライセンス](LICENSE)です。
- デモの写真は [Pexels](https://www.pexels.com/) のもので、Pexels License に従います。MIT ライセンスの対象ではありません。出典は [`public/demo/CREDITS.md`](public/demo/CREDITS.md) にあります。
