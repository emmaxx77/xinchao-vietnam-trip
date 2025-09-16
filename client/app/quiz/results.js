const results = {
  food: {
    img: '/quiz-img/quiz_result_01.png',
    tripApi: 'http://localhost:3005/api/trips?subcate=5',
    ticketApi: 'http://localhost:3005/api/tickets?search=美食',
    text: '充滿當地小吃與特色料理的「在地美食之旅」，邊走邊吃才是你最幸福的旅行方式！',
  },
  relax: {
    img: '/quiz-img/quiz_result_02.png',
    tripApi:
      'http://localhost:3005/api/trips?subcate=6&subcate=7&subcate=8&subcate=9&subcate=10',
    ticketApi: 'http://localhost:3005/api/tickets?act=5%2C1',
    text: '對你來說，「放鬆比衝刺更重要」！你最享受的，是在大自然或舒適空間中，讓身心都慢慢沉澱。',
  },
  adventure: {
    img: '/quiz-img/quiz_result_03.png',
    tripApi: 'http://localhost:3005/api/trips?search=富國島',
    ticketApi: 'http://localhost:3005/api/tickets?act=2%2C3',
    text: '你的人生態度就是「要玩就要玩到瘋狂！」，富國島的跳島、浮潛，或驚險刺激的樂園，才符合你的節奏。',
  },
  culture: {
    img: '/quiz-img/quiz_result_04.png',
    tripApi: 'http://localhost:3005/api/trips?search=歷史',
    ticketApi: 'http://localhost:3005/api/tickets?act=8%2C6',
    text: '你是一個「走到哪都要找故事」的人，喜歡在古老的街道、博物館裡細細探索，讓旅行不只是放鬆，更是一場知識與靈感的冒險。',
  },
}

export default results
