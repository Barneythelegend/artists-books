# 藝術家之書期末作品分享

解壓縮後，用瀏覽器開啟 `index.html`。鍵盤左右方向鍵和「上一頁／下一頁」都能翻頁。手機上可以左右滑動。點選單頁可看該頁的創作筆記。「放大書頁」裡的「跨頁原圖」會顯示完整掃描。

## 自己改網站文字

用 VS Code 或純文字編輯器打開 `book.js`。文字欄位用引號包住，每筆欄位後保留逗號。存檔後重新整理瀏覽器。

### 左上角和目錄

| 想改的地方 | 在 `book.js` 改哪一欄 |
| --- | --- |
| 左上角標題和瀏覽器分頁名稱 | 檔案開頭的 `title` |
| 書頁下方的「目錄」按鈕 | 檔案開頭的 `indexButton` |
| 點開目錄後的標題 | 檔案開頭的 `indexTitle` |
| 目錄中的某一列 | 在 `pages` 找到該頁，加上 `indexLabel` |
| 書頁位置名稱、創作筆記小標題 | 該頁的 `label`、`title` |

沒有設定 `indexLabel` 時，目錄會把該頁的 `label` 和 `title` 合併顯示，目錄依 `pages` 裡的書頁順序排列。

### 每一頁的故事和註解

在 `pages` 裡搜尋頁名，例如 `label: '內頁 1'`。修改現有的 `title`，並在同一組大括號內加入 `indexLabel`、`story` 或 `annotations`。完整的一筆資料可以長這樣：

```js
{
  label: '內頁 1',
  title: '條紋與螺旋',
  indexLabel: '01｜條紋與螺旋',
  story: '在這裡寫這一頁的創作故事。',
  annotations: [
    { label: '材料', text: '在這裡寫想讓同學注意的細節。' },
  ],
  spread: 1,
  image: './spread-1-left.webp',
  alt: '藍白條紋的圓形、藍色圓點與紅藍螺旋',
},
```

`indexLabel`、`story`、`annotations` 都是選填。如果故事需要分段，可以用反引號包住整段文字，在反引號中直接換行。只改文字時，照上例保留原本的 `spread` 和 `image` 欄位即可。

## 調整筆電上的書本尺寸

用 VS Code 打開 `styles.css`，在開頭的 `:root` 找到這三個設定。存檔後重新整理網頁。

| 設定 | 用途 |
| --- | --- |
| `--book-max-width: 800px` | 書本的寬度上限。 |
| `--book-max-height: 485px` | 書本的高度上限。 |
| `--reader-vertical-space: 230px` | 一般筆電留給標題、按鈕和留白的高度。需要在較矮的視窗再多留一點空間時，可以把這個值調大。 |

視窗寬度達 `900px` 時，創作筆記固定在閱讀區右側，翻頁時會自動更新。點同一跨頁的左頁或右頁，可以切換那一頁的筆記。較窄的視窗會把筆記排在書下方。

## 放到 GitHub Pages

將解壓後的檔案一起放到 GitHub repository 根目錄，讓所有 WebP 圖片與 `index.html`、`book.js` 同層。在 repository 的 **Settings → Pages** 裡選 **Deploy from a branch**、網站所在分支（例如 `main`）和 **/ (root)**，再儲存。發布完成後，Pages 設定頁會顯示可分享的網址。
