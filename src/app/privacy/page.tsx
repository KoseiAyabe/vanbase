import type { Metadata } from "next";
import PolicyPage from "@/components/PolicyPage";
import { SOURCE_CODE_URL } from "@/config/site";

export const metadata: Metadata = {
  title: "プライバシーポリシー | VanBase",
};

export default function PrivacyPage() {
  return (
    <PolicyPage title="プライバシーポリシー" updatedOn="2026年12月3日">
      <p>
        VanBase（以下「本サイト」）が集める情報と、その使い方を説明します。本サイトはポートフォリオ用のデモサイトです。
      </p>

      <h2>1. 集める情報</h2>
      <ul>
        <li>メールアドレス（ログインに使います）</li>
        <li>ユーザー名とプロフィール画像</li>
        <li>投稿の内容と写真、投稿に書いた連絡先</li>
        <li>保存した投稿の一覧</li>
      </ul>

      <h2>2. 情報の使い方</h2>
      <p>
        ログイン、投稿の表示、保存した投稿の表示など、本サイトの機能を提供するためだけに使います。広告に使ったり、第三者に販売したりすることはありません。
      </p>

      <h2>3. 公開される情報</h2>
      <ul>
        <li>
          投稿の内容と写真、投稿者のユーザー名とプロフィール画像は、誰でも見ることができます。
        </li>
        <li>
          投稿に連絡先（メールアドレス・電話番号・LINE
          ID）を書いた場合は、その連絡先も公開されます。
        </li>
        <li>ログインに使うメールアドレスは公開しません。</li>
      </ul>

      <h2>4. 利用している外部サービス</h2>
      <ul>
        <li>Supabase：データと写真の保存、ログイン</li>
        <li>Vercel：本サイトの配信</li>
      </ul>
      <p>情報はこれらのサービスのサーバーに保存されます。</p>

      <h2>5. ブラウザに保存するデータ</h2>
      <p>
        ログインの状態を保つために、ブラウザのストレージを使います。アクセス解析や広告のための
        Cookie は使っていません。
      </p>

      <h2>6. 投稿とアカウントの削除</h2>
      <p>
        自分の投稿は、マイページの「自分の投稿」から削除できます。アカウントの削除を希望する場合は、
        <a href={SOURCE_CODE_URL} target="_blank" rel="noopener noreferrer">
          GitHub のリポジトリ
        </a>
        からご連絡ください。
      </p>

      <h2>7. このポリシーの変更</h2>
      <p>
        このポリシーは必要に応じて変更します。変更後の内容は、このページに掲載した時点から適用されます。
      </p>
    </PolicyPage>
  );
}
