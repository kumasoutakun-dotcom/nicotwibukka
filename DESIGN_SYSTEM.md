# UIデザインシステム方針

この文書はnicotwi-bukkaのUIを変更する際の設計規約です。今後の実装・レビューでは、本書を参照してください。

## 1. 基本方針

- Material 3のコンポーネントは、Google公式の `@material/web` を優先して使用する。
- 単にCSSでMaterial 3風に見せるのではなく、ボタン・入力欄・選択欄・タブなど、対応する操作部品はMaterial WebのWeb Componentsに置き換える。
- 投稿カード、引用カード、ランキングなどアプリ固有の表示は、無理に既製コンポーネントへ押し込まず、通常のHTML/CSSとMaterial 3 System Tokenで構成する。
- 既存の投稿、引用、投票、Firebase、画面スケーリングの挙動を維持し、部品単位で段階的に移行する。

## 2. ライブラリと読み込み

- 現在の固定バージョンは `@material/web@2.5.0`。
- このリポジトリはGitHub PagesでHTMLを直接配信し、npmのビルド工程を持たない。そのため、Import Mapでesm.runのバージョン固定URLを指定する。
- `app-loader.js` が必要なMaterial Webコンポーネントを先にimportし、`customElements.whenDefined()` で登録完了を確認してから、既存のclassic scriptを従来の依存順で読み込む。
- `settings.js` や `firebase.js` はフォーム部品の `.value`、`.disabled`、イベントを初期化時から操作する。Material Web登録前に実行してはいけない。
- 新しいMaterial Web部品を使う場合は、対応する定義ファイルを `app-loader.js` に追加し、不要な `all.js` 一括importは避ける。
- npmとビルド工程を導入する場合は、CDN参照をnpm依存へ移し、GitHub Pagesの公開方法も同時に見直す。

## 3. テーマトークン

- 色の一次定義は `--md-sys-color-*`。
- 形状の一次定義は `--md-sys-shape-*`。
- 文字の一次定義は `--md-sys-typescale-*` とする。
- Material Webの各コンポーネントは、公式の `--md-<component>-*` Component Tokenで調整する。
- トークンが存在する箇所に、色・角丸・フォントを直接ハードコードしない。
- `--m3-*` は旧CSSとの互換エイリアスに限る。新しいCSSで使用せず、既存コードを移行する際に削除する。

## 4. コンポーネントの選び方

| 用途 | 優先する部品 |
|---|---|
| 主要アクション | `<md-filled-button>` |
| 補助アクション | `<md-filled-tonal-button>` |
| 控えめなアクション | `<md-outlined-button>` / `<md-text-button>` |
| 1行入力 | `<md-outlined-text-field>` |
| 選択メニュー | `<md-outlined-select>` と `<md-select-option>` |
| 排他的な選択肢 | `<md-radio>`（同じ `name` でグループ化） |
| ON/OFF設定 | `<md-checkbox>` |
| 主要ナビゲーション | `<md-tabs>` と `<md-primary-tab>` |

アクションの重要度に応じてfilled / tonal / outlined / textを選ぶ。見た目だけを理由に全ボタンを同じ種類にしない。

## 5. 形状・階層・状態

- ボタンは原則カプセル形状（corner-full）。
- 入力欄・選択欄は用途に応じてsmall〜mediumの角丸を使う。
- カードは12〜16px程度の角丸を基本とする。
- FABは角丸四角形とする。
- 階層は原則Surface Containerの明度段階で表現する。
- Elevationは全面禁止にしない。Material Web標準の部品が必要とするElevationや状態表現を尊重する。
- フォーカス、hover、pressed、disabled状態は、まず公式コンポーネントの状態表現とトークンを使う。

## 6. Shadow DOMと独自UI

- Material WebコンポーネントのShadow DOM内部要素を、外部CSSセレクターで直接操作しない。
- 見た目の調整は公式Component Tokenを使用する。
- 独自カードのようにMaterial Webコンポーネントではない要素は、通常のCSSで実装してよい。ただし色・Surface・shapeはSystem Tokenを参照する。
- `box-shadow: none !important` のような広範囲の上書きで、部品の状態や機能を壊さない。

## 7. フォント

既存のフォント方針を維持する。

- UI全般・操作部品・モーダル：`k8x12S`
- 投稿本文・投稿者名・投稿タイトル・選択肢：`Akshar` → `GenZenGothicKaiC`
- Material Webコンポーネントには、必要に応じて公式のComponent Tokenからこのフォントを渡す。
- 投稿色や表示モード（ドット・五千兆など）の機能を、フォント変更で壊さない。

## 8. アクセシビリティと既存機能

- 入力欄にはlabelまたはaria-labelを設定する。
- タブにはaria-controlsを設定し、対応するtabpanelと関連付ける。
- Web Componentの `value`、`disabled`、`required`、`input`、`change`、フォーム送信の仕様を公式APIで確認する。
- 既存JSがnative input/select/buttonのAPIを前提にしている場合、Web ComponentのAPIとの差を吸収してから置き換える。
- 変更後は少なくとも投稿入力・名前保存・形式切替・サイズ切替・文字色切替・クリア・タブ切替・投票作成を確認する。

## 9. 保守上の注意

`@material/web` は現在メンテナンスモードです。導入バージョンを固定し、更新時は公式のリリースノートとコンポーネントAPIを確認する。依存更新を自動で最新版へ追従させない。
