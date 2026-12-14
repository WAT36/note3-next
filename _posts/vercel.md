---
title: 'VercelでWebページをデプロイする'
excerpt: 'Webホスティングサービス「Vercel」の基本的な使い方を紹介します。CLIでの静的HTMLの公開から、Next.jsとGitHubを連携した自動デプロイまでを実践します。'
coverImage: '/assets/posts/vercel/logo.png'
date: '2026-12-14T23:48:39.000Z'
updatedAt: '2026-12-14T23:48:39.000Z'
tag: ["フロントエンド", "CI/CD"]
author:
  name: Tatsuroh Wakasugi
  picture: '/assets/blog/authors/WAT.jpg'
ogImage:
  url: ''
---

この記事では、無料プランも提供されているWebホスティングサービス「Vercel」の基本的な使い方を紹介します。

1. 静的なHTMLファイルをコマンドラインからデプロイする
2. Next.jsのアプリをGitHubと連携して自動デプロイする

所要時間は30分から40分ほどです。Node.jsとGitの基本的な使い方がわかっている方を想定しています。

# Vercelとは

Vercel[^1]は、WebサイトやWebアプリケーションのデプロイ・ホスティングを提供するクラウドプラットフォームです。

Next.jsの開発を主導するVercel社が提供しており、Next.jsをはじめとしたさまざまなフレームワークに対応しています。サーバーの構築や管理を自分で行うことなく、Webアプリケーションを公開できるのが特徴です。
主な機能は次のとおりです。

- **デプロイ**：ファイルやGitリポジトリを送ると、数十秒から数分でURLが発行されます。
- **プレビュー環境**：ブランチごとに別のURLが作られるため、本番に反映する前に確認できます。
- **自動デプロイ**：GitHubにpushすると、自動で再デプロイされます。
- **環境変数の管理**：APIキーなどの秘密情報を、コードに書かずに設定できます。
- **独自ドメインの設定**：自分で取得したドメインを接続できます。

# 事前準備

次のものを用意してください。

- **Node.js（22または24のLTS版を推奨）** ：ターミナルで node -v と入力し、バージョンを確認してください。
- **Git**：`git --version` で確認できます。
- **GitHubアカウント**：アカウントを作成し、ローカル環境からGitHubへpushできる状態にしておいてください。
- **Vercelアカウント**：vercel.com で作成します。GitHubアカウントでサインアップすると、後の連携がスムーズです。

# ハンズオン1：HTMLファイルをCLIからデプロイする

Vercel CLIを使い、1枚のHTMLファイルを公開します。

## 1. フォルダとHTMLファイルを作成する

ターミナルで次のコマンドを実行します。

```bash
mkdir vercel-handson-1
cd vercel-handson-1
```

同じフォルダに `index.html` を作成し、次の内容を保存します。

```html
<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>はじめてのVercel</title>
</head>
<body>
  <h1>Vercelで公開したページです</h1>
  <p>これは静的HTMLのテストページです。</p>
</body>
</html>
```

## 2. デプロイする

次のコマンドを実行します。

```bash
npx vercel
```

初回は、ブラウザでVercelへのログインを求められます。その後、対話形式の質問に答えます。以下は一般的な回答例です。

| 質問 | 回答例 |
| --- | --- |
| Set up and deploy? | `y` |
| Which scope? | 自分のアカウントを選ぶ |
| Link to existing project? | `n` |
| What's your project's name? | `vercel-handson-1` |
| In which directory is your code located? | `./` |
| Want to modify these settings? | `n` |

完了すると、`https://vercel-handson-1-xxxx.vercel.app` のようなPreview用のURLが表示されます。このURLをブラウザで開くと、作成したページが表示されます。なお、Deployment Protectionの設定によっては、Vercelへのログインが必要になる場合があります。

![](/assets/posts/vercel/index.png)

## 3. 本番環境に反映する

Previewは確認用の環境です。本番のURLで公開するには、次のコマンドを実行します。

```bash
npx vercel --prod
```

この操作で、プロジェクトの本番用URL（`vercel-handson-1.vercel.app` など）が公開されます。

# ハンズオン2：Next.jsアプリをGitHubと連携して自動デプロイする

次に、GitHubにコードを置き、pushするたびに自動で公開される仕組みを作ります。

先ほど作成したHTML用のプロジェクトとは別に、Next.jsのプロジェクトを作成します。ハンズオン1から続けて操作している場合は、親ディレクトリへ移動してください。

## 1. Next.jsのプロジェクトを作成する

セットアップ時の選択肢については、TypeScriptとApp Routerを使用する構成にします。本記事ではsrc/ディレクトリを使用しない構成を前提とします。

```bash
npx create-next-app@latest my-vercel-app
cd my-vercel-app
npm run dev
```

ブラウザで `http://localhost:3000` を開き、初期画面が表示されれば成功です。`npm run dev` は開発用サーバーなので、確認が終わったら `Ctrl + C` で止めてください。

![](/assets/posts/vercel/nexttop.png)

セットアップ時の選択肢については、TypeScriptとApp Routerを使用する構成にします。本記事ではsrc/ディレクトリを使用しない構成を前提とします。

## 2. ページを編集する

`app/page.tsx` の中身を、次のコードに置き換えます。

```tsx
export default function Home() {
  return (
    <main style={{ padding: "2rem" }}>
      <h1>Vercel自動デプロイのテスト</h1>
      <p>GitHubにpushすると、Vercelが自動で再デプロイします。</p>
    </main>
  );
}
```

ビルドが通るかを、次のコマンドで確かめます。

```bash
npm run build
```

## 3. GitHubにリポジトリを作成してpushする

GitHubで新しいリポジトリを作成します。このとき、README や .gitignore は追加しないでください。空のリポジトリを作ると、後の手順で迷いにくくなります。

ローカルでは、次のコマンドを順に実行します。`create-next-app` は通常Gitの初期化も行うため、先に `git status` で状態を確認すると確実です。

```bash
git status
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/<ユーザー名>/my-vercel-app.git
git branch -M main
git push -u origin main
```

`<ユーザー名>` の部分は、自分のGitHubユーザー名に置き換えてください。

## 4. Vercelでプロジェクトをインポートする

1. vercel.com/new を開きます。
2. 「Import Git Repository」から、先ほど作成した `my-vercel-app` を選びます。
3. 初めての場合は、Vercelに GitHub へのアクセスを許可する必要があります。画面の指示に従ってください。
4. Framework Preset は自動で「Next.js」と判定されます。設定は変更せず、「Deploy」を押します。

1分ほどでビルドが終わり、公開URLが表示されます。

## 5. 変更を自動で反映させる

`app/page.tsx` の `<p>` の文章を書き換え、commitしてpushします。

```bash
git add .
git commit -m "Update text"
git push
```

Vercelのダッシュボードを開くと、新しいデプロイが自動で始まっていることを確認できます。デプロイ完了後、プロジェクトの本番用URLをリロードすると、変更が反映されています。

![](/assets/posts/vercel/redeploy.png)

## 6. ブランチごとのプレビュー環境を試す

Vercelでは、本番ブランチ（今回の例ではmain）以外のブランチにpushすると、通常は本番とは別のPreview環境が作成されます。

```bash
git checkout -b feature/hello
# app/page.tsx を編集して保存する
git add .
git commit -m "Try a new message"
git push -u origin feature/hello
```

pushしたあと、ダッシュボードのDeploymentsの一覧で、このブランチ用のデプロイを確認できます。本番に影響を与えずに、変更を確かめられるのが利点です。

![](/assets/posts/vercel/deployment.png)

Preview URLを開き、変更した文章が表示されることを確認します。一方、本番用URLを開くと、変更前の文章が表示されます。このように、開発中の変更を本番へ反映することなく、実際にデプロイされた環境で確認できます。

# 補足：環境変数を設定する

APIキーなどの秘密情報は、コードに直接書かず、環境変数として設定します。

ここでは本番環境で環境変数を利用するため、作業ブランチをmainに戻します。

```bash
git checkout main
```

まず、ローカルで試すために `.env.local` を作成します。このファイルは `create-next-app` が作る `.gitignore` によってGitの管理対象から外れます。

```bash
SITE_NAME="My Vercel Site"
```

次に、`app/page.tsx` で読み込みます。

```tsx
export default function Home() {
  const siteName = process.env.SITE_NAME ?? "未設定";
  return (
    <main style={{ padding: "2rem" }}>
      <h1>{siteName}</h1>
      <p>GitHubにpushすると、Vercelが自動で再デプロイします。</p>
    </main>
  );
}
```

変更が完了したら、開発用サーバーを起動します。

```bash
npm run dev
```

ブラウザで `http://localhost:3000` を開き、見出しに「My Vercel Site」と表示されることを確認します。確認が終わったら Ctrl + C で停止します。

そしたらそれをプッシュしましょう。

```bash
git add app/page.tsx
git commit -m "Use environment variable"
git push
```

Vercelのプロジェクトの「Settings」から「Environment Variables」を開き、以下の内容を登録します。

|設定項目|設定値|
|:---|:---|
|Key|SITE_NAME|
|Value|My Vercel Site|
|Environment|Production|

環境変数はProduction、Preview、Developmentといった環境ごとに設定できます。今回は本番環境で確認するため、Productionを選択します。

登録が完了したら、先ほど変更したコードをGitHubへpushします。

```bash
git add app/page.tsx
git commit -m "Use environment variable"
git push
```

自動デプロイの完了後、本番用URLを開き、見出しに「My Vercel Site」と表示されることを確認します。

なお、Vercelで環境変数を登録・変更した場合、既存のデプロイには反映されないため、再デプロイが必要になります。

注意点があります。`NEXT_PUBLIC_` で始まる環境変数は、ブラウザ側のJavaScriptから参照できるようになります。そのため、パスワードや秘密のAPIキーには付けないでください。また、`NEXT_PUBLIC_` を付けていない場合でも、HTMLやAPIレスポンスなどに値を出力すると外部に公開されるため注意が必要です。

# 補足：独自ドメインを設定する

自分で取得したドメインを使う場合は、プロジェクトの「Settings」から「Domains」を開き、ドメイン名を追加します。画面に表示されるDNSの設定値を、ドメインの管理画面に登録します。設定の反映には時間がかかることがあります。

# 注意点

- Vercelの無料プラン（Hobby）は、個人の非商用利用が対象です。商用サービスで使う場合は、料金プランと利用規約を確認してください。
- 無料プランには、ビルド時間や転送量などの上限があります。最新の内容は公式の料金ページ[^2]で確認してください。
- APIキーやパスワードを、コードやGitHubリポジトリに含めないでください。
- 画面の文言や手順は、今後変わることがあります。困ったときは公式ドキュメント[^3]を確認してください。

# まとめ

今回は、Vercelを使って次のことを試しました。

- CLIで静的HTMLを公開する
- GitHubと連携し、pushで自動デプロイする
- ブランチごとのプレビュー環境を確認する
- 環境変数を設定する

Vercelを利用することで、サーバーの構築や管理を行うことなく、Webアプリケーションを手軽に公開できます。個人開発のアプリケーションやポートフォリオ、技術ブログなどを公開する際にも活用できるため、まずは簡単なWebページのデプロイから試してみてください。

---

[^1]: [Vercel 公式サイト](https://vercel.com/)
[^2]: [Vercel 料金プラン](https://vercel.com/pricing)
[^3]: [Vercel 公式ドキュメント](https://vercel.com/docs)
