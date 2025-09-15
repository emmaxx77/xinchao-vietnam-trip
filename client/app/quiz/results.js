const results = {
  food: {
    img: '/quiz-img/quiz_result_01.png',
    tripApi: 'http://localhost:3005/api/trips?subcate=5',
    ticketApi: 'http://localhost:3005/api/tickets?search=美食',
    text: '充滿當地小吃與特色料理的「在地美食之旅」，邊走邊吃才是你最幸福的旅行方式！'
  },
  relax: {
    img: '/quiz-img/quiz_result_02.png',
    tripApi:
      'http://localhost:3005/api/trips?subcate=6&subcate=7&subcate=8&subcate=9&subcate=10',
    ticketApi: 'http://localhost:3005/api/tickets?act=5%2C1',
  },
  adventure: {
    img: '/quiz-img/quiz_result_03.png',
    tripApi: 'http://localhost:3005/api/trips?search=富國島',
    ticketApi: 'http://localhost:3005/api/tickets?act=2%2C3',
  },
  culture: {
    img: '/quiz-img/quiz_result_04.png',
    tripApi: 'http://localhost:3005/api/trips?search=歷史',
    ticketApi: 'http://localhost:3005/api/tickets?act=8%2C6',
  },
}

export default results
