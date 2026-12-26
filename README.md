# 三重おいないチェッカー

その人、三重にゆかりありますけど？
名前を入れるとWikipediaを読んで三重県とのゆかりを探し、無ければこじつけるサイトです。非公式のファンサイトです。

https://doushimasho.github.io/mie-oinai/

## さわるファイル

| やりたいこと | ファイル |
|---|---|
| こじつけのネタを足す（好物 FOODS・言葉・漢字・都道府県） | `kojitsuke.js` に1行足す |
| 作品・会社・商品のゆかりを足す | `kojitsuke.js` の THINGS（モノ図鑑にも自動で載る） |
| 図鑑の先頭に出す方を変える | `data/curated.mjs` の PIN |
| 広告の商品やリンクを変える | `links.js` |
| VTuber・ゆかりの人を足す | `data/curated.mjs` |
| 図鑑の棚を増やす | `scripts/roles.mjs` と `build.mjs` の ORDER・INTRO |
| イラスト | `art.js` |
| ツッコミのセリフ | `engine.js` の TSU、好物は `kojitsuke.js` |
| 見た目 | `style.css` |

保存すると GitHub Actions（update）が全ページを作り直します。図鑑の人物データは毎週月曜に自動で集め直します。
`index.html` と `zukan/` は自動で作られるので、直接書きかえないでください（上書きされます）。

## ネタの決まり

- 他の人をネタにするのは、相方・家族・師弟・親友など強いつながりが記事に書いてあるときだけ
- 交際・事件・病気・訃報には触れない
- 事実は曲げない。曲げるのは解釈だけ
- 人の名前には「様」をつける

人物データ: Wikipedia日本語版（CC BY-SA 4.0）
