# Claude Code Guidance (VanBase)

## North Star（最重要）

- 最重要の思想は **「シンプル」** であること。
- AI に実装を任せる前提のため、**大まかな処理の流れが追える設計**を最優先する。  
  (Keep it simple. Prefer designs where the overall flow is easy to follow.)

## 優先順位 / トレードオフ

基本の優先度は以下：

1. シンプルさ（理解しやすさ、流れが追えること）
2. 堅牢性（壊れにくさ、失敗時に耐えること）
3. 保守性（変更しやすさ、適切な共通化）
4. パフォーマンス（サクサク動くこと）

ただし **性能・実装難易度・可読性・保守性がトレードオフ**になる場合、独断で最適化しない。  
**必ずオーナーに相談すること。**  
(If there's a trade-off, ask the owner before proceeding.)

---

## 技術スタック（前提）

- Next.js 15 (App Router)
- React 19 / TypeScript (strict)
- Tailwind CSS 4
- Supabase: @supabase/supabase-js（読み取り: PostgREST / 書き込み: RPC）
- Lint/Format: ESLint + Prettier (+ prettier-plugin-tailwindcss)
- Path alias: `@/*` → `./src/*`

---

## ディレクトリ責務（Where to put code）

このリポジトリは feature 単位ではなく、**役割単位**で整理されている。

- `src/app/`
  - ルーティング（page/layout）と Route Handler（`app/api/*`）
  - Server Component を中心に読み取りを行う
- `src/components/`
  - 再利用 UI コンポーネント
- `src/lib/`
  - ビジネスロジック、データアクセス、ユーティリティ
  - Supabase クライアント（client/server/authServer/types）
  - `rent.ts / job.ts / market.ts` のカテゴリ別データ取得・変換
- `src/config/`
  - 設定・定数（例: OTP 関連）
- `src/generated/`
  - 自動生成物（直接編集しない）

### 追加ルール

- **UI（components/app配下）にデータアクセスや重い変換ロジックを増やさない。** 必要なら `src/lib/` に寄せる。
- 新規ファイル追加よりも、既存の `lib` / `components` の再利用を優先する。

---

## アーキテクチャ / データフロー（現状に合わせる）

### 読み取り（Read）

- Server Component (`app/**/page.tsx`)  
  → `src/lib/{rent,job,market}.ts` の `fetchXxxListings()` / `fetchXxxDetail()`  
  → `supabaseFetch()`（PostgREST）

### 書き込み（Write）

- Client Component（`app/**/new/page.tsx`）  
  → `supabaseAuth.rpc("create_xxx_post", ...)`（Postgres Function）

### 状態管理

- Auth のみ React Context（+ SessionStorage キャッシュ）
- フィルタは URL SearchParams 同期
- その他は原則コンポーネントローカル（useState）
- Redux / Zustand 等の導入は禁止（必要なら相談）

---

## コーディング規約（既存慣習を厳守）

- コンポーネント: PascalCase（例: `PostImageUploader.tsx`）
- ライブラリ: camelCase（例: `postImages.ts`）
- 型/インターフェース: PascalCase
- 定数: UPPER_SNAKE_CASE
- import: 可能な限り `@/` エイリアスを使用（相対パスを乱用しない）
- Server 専用は `server-only`（例: `lib/supabase/server.ts`）

---

## シンプルさを守るための具体ルール（Do / Don't）

### Do

- 既存のパターンを踏襲する（特に `rent/job/market` の対称構造、`translations.ts` 等の集約方針）。
- 処理は「上から読めば分かる」流れを作る（過剰な抽象化を避ける）。
- 共通化は **明確に再利用されている**（または短期的に確実）な場合に行う。

### Don't

- 小さな変更のために、新しいアーキテクチャ・新レイヤー・新状態管理を追加しない。
- 「将来使うかも」だけで共通化しない（読みやすさを壊す共通化は禁止）。
- 依存を増やして解決しない（次章参照）。

---

## 依存パッケージ方針（Security First）

- **新規パッケージ追加は原則禁止。**
- 追加が必要に見える場合は、勝手に入れずにオーナーへ相談すること。
  - 追加したいパッケージ名
  - 解決したい課題
  - 追加しない場合の代替案
  - リスク（依存増、メンテ状況、供給元、脆弱性懸念）

※「怪しい/知名度が低い/メンテ停止」疑いがあるものは使用しない。

---

## バリデーション / セキュリティ（現状方針）

- 認証・重要操作は `app/api/*` で Bearer token により保護する方針に従う。
- OTP/ユーザ名など server-side validation は既存の route 実装に揃える。
- 新規投稿フォームは現状どおり `validate()` による client validation を維持し、
  **最終的な整合性は RPC（Postgres Function）側に委譲**する前提を崩さない。
- `SUPABASE_SERVICE_ROLE_KEY` は server-only モジュール外へ出さない。

---

## パフォーマンス方針

- 体感速度を意識し、無駄な再レンダリング・重い処理を避ける。
- ただし、複雑な最適化が必要なら独断で行わず相談する。

---

## テスト方針（現状：テストなし）

- 現時点でテスト基盤が無いため、**勝手にテストフレームワークを導入しない。**
- ただし `translations.ts` / `formatters.ts` 等の純粋関数はテスト適性が高い。  
  テスト導入を検討する場合は、依存追加を伴うため **オーナーへ提案して止める**。

---

## オーナーに相談すべき条件（必須）

次に該当する場合は、実装を進める前に質問すること：

- 新規依存追加が必要に見える
- 既存の対称構造（rent/job/market）やレイヤー責務を崩す変更が必要
- パフォーマンス vs 可読性/保守性で大きなトレードオフがある
- ルーティング構造や API 方式（PostgREST/RPC/Route Handler）を変える必要がある

---

## Git コミット規約

- コミットメッセージに `Co-Authored-By:` 行を含めない。

---

## Done の定義（受け入れチェック）

- [ ] 処理の流れが追える（シンプル）
- [ ] 既存パターン（特に lib への集約・対称構造）に沿っている
- [ ] 余計な抽象化/過剰な共通化が増えていない
- [ ] 失敗時（バリデーション/エラー）の扱いが既存方針に揃っている
- [ ] 新規依存を追加していない（必要な場合は相談済み）
- [ ] 体感パフォーマンス悪化がない（疑いがあれば相談済み）
