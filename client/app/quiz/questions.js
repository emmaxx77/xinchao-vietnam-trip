// 心理測驗題目
const questions = [
  {
    id: 1,
    text: '出門旅遊時，你最期待的是？',
    options: [
      { label: '品嚐美食', type: 'food' },
      { label: '刺激的探險或遊樂園', type: 'adventure' },
      { label: '在溫泉或海邊放鬆', type: 'relax' },
      { label: '漫步歷史街區、看博物館', type: 'culture' },
    ],
  },
  {
    id: 2,
    text: '如果朋友揪你出國，你會先查什麼？',
    options: [
      { label: '當地文化節慶', type: 'culture' },
      { label: '可以好好放鬆的飯店或SPA', type: 'relax' },
      { label: '島嶼跳島或高空纜車', type: 'adventure' },
      { label: '必吃的高人氣餐廳', type: 'food' },
    ],
  },
  {
    id: 3,
    text: '假如你抽到一張免費票，你最想去哪裡？',
    options: [
      { label: '美食市集或夜市', type: 'food' },
      { label: '動物園或水族館', type: 'relax' },
      { label: '遊樂園/海上活動', type: 'adventure' },
      { label: '歷史古蹟導覽', type: 'culture' },
    ],
  },
  {
    id: 4,
    text: '在旅行中，你最常拍照的對象是？',
    options: [
      { label: '自己悠閒的樣子', type: 'relax' },
      { label: '好吃的食物和飲料', type: 'food' },
      { label: '跳水或搭纜車的刺激瞬間', type: 'adventure' },
      { label: '古老建築或藝術品', type: 'culture' },
    ],
  },
  {
    id: 5,
    text: '你會想跟哪一種旅行伴侶一起出去玩？',
    options: [
      { label: '超會發掘美食的吃貨', type: 'food' },
      { label: 'Chill到極致的P人', type: 'relax' },
      { label: '一直補充歷史文藝知識的文青', type: 'culture' },
      { label: '超級愛冒險的瘋狂夥伴', type: 'adventure' },
    ],
  },
  {
    id: 6,
    text: '旅行中遇到「一直拖累大家」的隊友，你會怎麼辦？',
    options: [
      { label: '帶他去吃飯安撫，嘻嘻!', type: 'food' },
      { label: '拖他去參觀歷史景點學知識，嘻嘻><', type: 'culture' },
      { label: '把他丟去刺激行程訓練膽量，嘻嘻~', type: 'adventure' },
      { label: '建議他去休息不要擋路，嘻嘻...', type: 'relax' },
    ],
  },
]

export default questions
