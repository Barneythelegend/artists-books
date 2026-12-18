// 按實體書的閱讀順序排列。可在任一頁加入 story 和 annotations。
window.bookExhibit = {
  title: '藝術家之書期末作品分享',
  indexButton: '目錄',
  indexTitle: '書頁目錄',
  spreads: {
    1: {
      image: './spread-1.webp',
      alt: '藍色條紋、紅藍螺旋、彩色筆觸和右側花布的完整跨頁',
    },
    2: {
      image: './spread-2.webp',
      alt: '中間是黑線勾勒的黃色圖形，周圍有藍色筆觸，右側留白',
    },
    3: {
      image: './spread-3.webp',
      alt: '左頁為格紋拼貼和撐傘的企鵝，右頁拼貼圓形圖像、老式汽車和郵票',
    },
    4: {
      image: './spread-4.webp',
      alt: '左頁拼貼咖啡、票券與打字機，右頁是清單和手繪杯子',
    },
  },
  pages: [
    {
      label: '封面',
      title: '開心熊貓',
      image: './cover.webp',
      detail: './cover-detail.webp',
      alt: '白色布紋上，一隻張開雙手、露出紅舌頭的手繪熊貓',
      story: '可愛吧 我最喜歡的貼圖 是西村裕二的作品。',
    },
    {
      label: '內頁 1',
      title: '公園午後的記憶',
      spread: 1,
      image: './spread-1-left.webp',
      alt: '藍白條紋的圓形、藍色圓點與紅藍螺旋',
      story: '懷念小時候和父母去野餐等待日落的愜意生活。',
      
    },
    {
      label: '內頁 2',
      title: '抽象的野餐墊',
      spread: 1,
      image: './spread-1-right.webp',
      alt: '帶有多色花朵的深藍色布料，旁邊有亮綠和紅色筆觸',
    },
    {
      label: '內頁 3',
      title: '神燈精靈！',
      spread: 2,
      image: './spread-2-left.webp',
      alt: '藍色筆觸圍繞橫跨中線的黃色圖形左側',
      story: '小時候有很多願望希望長大後能實現。',
    },
    {
      label: '內頁 4',
      title: '神燈精靈！',
      spread: 2,
      image: './spread-2-right.webp',
      alt: '黑線勾勒的黃色圖形延伸到這一頁，右側留白',
      story: '雖然不一定會實現但我還是會一直許願許願許願！。',
    },
    {
      label: '內頁 5',
      title: '顏料渲染的格紋與撐傘的企鵝',
      spread: 3,
      image: './spread-3-left.webp',
      alt: '菱格紋拼貼和紫色框中的撐傘企鵝',
      story: '有時候很想變成一隻企鵝，雖然看著不太聰明但感覺可以用肚子滑冰 一定很好玩。',
    },
    {
      label: '內頁 6',
      title: '老車與郵票 以及環遊世界的夢想',
      spread: 3,
      image: './spread-3-right.webp',
      alt: '圓形金藍色圖像、斜放的老式汽車和郵票圖樣',
    },
    {
      label: '內頁 7',
      title: '咖啡、票券與打字機',
      spread: 4,
      image: './spread-4-left.webp',
      alt: '咖啡杯、紫色票券、打字機與貓咪圖像的拼貼',
      story: '在忙平凡的日子裡喝著咖啡堅持紀錄下開心的事情。',
    },
    {
      label: '內頁 8',
      title: '清單與一排杯子',
      spread: 4,
      image: './spread-4-right.webp',
      alt: '藍色頁首的空白清單、藍色小魚和一整排手繪杯子',
      story: '雖然總有做不完的事，所以我希望能有一張空白的待辦清單。 下面的杯子要提醒我多喝水，不然腎結石會變嚴重',
    },
    {
      label: '封底',
      title: '發燒的戀愛兔',
      image: './back-cover.webp',
      detail: './back-cover-detail.webp',
      alt: '封底白色布紋上畫著一個有長耳朵和大眼睛的紅色角色',
    },
  ],
};
