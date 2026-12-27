# KUSOGE LAB / クソゲー観測研究所

「クソゲーあるある」を、80本の架空のゲームで体験できる非公式サイトです。RPG、横スクロール、レース、格闘、恋愛ものなどを普通に遊んでいると、いちばん嫌なところで不具合や困った仕様が起きます。

- [遊ぶ（GitHub Pages）](https://garashia.github.io/kusoge-lab/)
- [調査・再現台帳](ARUARU.md)

80本すべてに「クソ版」と「まとも版」があります。まとも版は、同じお題を不具合なしで最後まで遊べます。

## 遊びかた

| | スマホ | キーボード |
|---|---|---|
| 移動 | スティック（初期設定）か十字ボタン | 矢印、WASD |
| Ａ | Ａボタン、画面をタップ | Z、スペース、Enter |
| Ｂ | Ｂボタン | X |
| 最初から | 「最初から」 | R |

スティックは倒す深さで速さが変わります。十字ボタンは2方向の同時押しで斜めに進みます。操作方法、音のあり・なし、遊んだ印は、ブラウザーのローカルストレージに保存します。

## しくみ

外部ライブラリは使っていません。HTML、CSS、JavaScriptだけで動きます。

| 場所 | 中身 |
|---|---|
| `ARUARU.md` | 80項目の文章の元データ |
| `build.py` | 台帳から `assets/data.js`、`index.html`、`lab/*/index.html` を作る |
| `engine/core.js` | 固定60Hzのループ、台本の進行、入力、会話窓、演出 |
| `engine/art.js` | コードで描くドット絵、背景、床や壁のタイル |
| `engine/r3d.js` | 320×240のソフトウェア3D（Zバッファ、テクスチャ、霧） |
| `engine/sound.js` | 曲と効果音をその場で鳴らす小さなシンセ |
| `engine/kits.js` | 町、横スクロール、戦闘など、ジャンルごとの普通に動く土台 |
| `scenes/1.js`〜`8.js` | 80本のゲーム。不具合はここだけに書く |
| `assets/site.js`、`assets/play.js` | 一覧ページと、試遊台 |

フリーズや強制終了は、ゲーム画面の中だけの演技です。ページやブラウザーは止まりません。セーブ、通信、買い物も架空で、外部には何も送りません。

## 開発

```sh
python3 -m http.server 8000      # http://localhost:8000/ を開く
python3 build.py                 # ARUARU.md を直したあとに実行
node --test tests/*.cjs          # 80本を両方の版で自動プレイし、操作部品も確かめる
node tools/shots.cjs thumbs      # サムネイルを撮り直す（Playwrightが必要）
node tools/shots.cjs ogp         # SNS用の画像を作り直す
python3 tools/fonts.py <TTFの場所>  # 文字を増やしたあと、フォントを作り直す（fonttoolsとbrotliが必要）
```

`engine/`、`scenes/`、`assets/` を変えたら、`build.py` の `VERSION` を上げてください。古いキャッシュが使われるのを防ぎます。

ゲームを足すときは `KL.scene(slug, { goal, demo, … }, setup)` を書きます。`demo` は自動プレイの台本で、テスト、サムネイル、トップページの店頭デモの3か所で使います。

## 権利について

実在作品の素材、コード、文章は使っていません。ゲーム名、人物、絵、曲はすべてこのサイトのために作ったものです。実在作品での原因は分からないため、解説の「なぜ起きる」は仮説です。

同梱のフォントは DotGothic16、Dela Gothic One、Yusei Magic です。いずれも SIL Open Font License 1.1 で、使う文字だけに減らしています。ライセンス文は `assets/fonts/` にあります。
