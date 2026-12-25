# 三重おいないチェッカー

その人、三重にゆかりありますけど？
名前を入れるとWikipediaを読んで三重県とのゆかりを探し、無ければこじつけるサイトです。非公式のファンサイトです。

https://doushimasho.github.io/mie-oinai/

## さわるファイル

| やりたいこと | ファイル |
|---|---|
| こじつけのネタを足す（言葉・漢字・都道府県） | `kojitsuke.js` に1行足す |
| 広告の商品やリンクを変える | `links.js` |
| VTuber・ゆかりの人・会社を足す | `data/curated.mjs` |
| 図鑑の棚を増やす | `scripts/roles.mjs` と `build.mjs` の ORDER・INTRO |
| 見た目 | `style.css` |

保存すると GitHub Actions（update）が全ページを作り直します。図鑑の人物データは毎週月曜に自動で集め直します。
`index.html` と `zukan/` は自動で作られるので、直接書きかえないでください（上書きされます）。

人物データ: Wikipedia日本語版（CC BY-SA 4.0）
