'use client'
import Header from '../_components/header.js'
import {
  Carousel,
  Col,
  Container,
  Row,
  InputGroup,
  Button,
  Form,
  Spinner,
} from 'react-bootstrap'
import ProgressBar from 'react-bootstrap/ProgressBar'
import styles from './quiz.module.scss'
import questions from './questions.js'
import results from './results.js'
import Link from 'next/link.js'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation.js'
import Image from 'next/image.js'
import useCoupons from '@/hooks/use-coupons.js'
import { Alert } from '../_components/alert.js'

export default function QuizPage() {
  const [started, setStarted] = useState(false)
  const [current, setCurrent] = useState(0)
  const [answers, setAnswers] = useState([])
  const [result, setResult] = useState(null)

  const [trip, setTrip] = useState(null)
  const [ticket, setTicket] = useState(null)

  const { claimPsychCoupon } = useCoupons()

  const router = useRouter()

  const handleAnswer = (type) => {
    const newAnswers = [...answers, type]
    setAnswers(newAnswers)

    if (current < questions.length - 1) {
      setCurrent(current + 1)
    } else {
      calculateResult(newAnswers)
    }
  }

  const calculateResult = (ans) => {
    const counts = ans.reduce((acc, t) => {
      acc[t] = (acc[t] || 0) + 1
      return acc
    }, {})
    const topType = Object.keys(counts).reduce((a, b) =>
      counts[a] > counts[b] ? a : b
    )
    setResult(topType)
  }

  const getTripImageUrl = (path) => {
    if (path.length > 25) {
      // 新圖片，來源為後端 server
      return `http://localhost:3005/uploads/trip_img/cover_images/${path}`
    } else {
      return `/trip_img/cover_images/${path}`
    }
  }

  const getTicketImageUrl = (path) => {
    if (path.length > 15) {
      return `http://localhost:3005/uploads/ticket_img/${path}`
    } else {
      return `/ticket_img/${path}`
    }
  }

  const handleClaim = async () => {
    const couponResult = await claimPsychCoupon(result)

    if (couponResult.success) {
      Alert.success('成功領取心理測驗專屬優惠券！')
    } else {
      Alert.info(couponResult.message)
    }
  }

  useEffect(() => {
    if (!result) return

    const fetchData = async () => {
      const { tripApi, ticketApi } = results[result]

      try {
        // 抓取旅遊商品
        const tripRes = await fetch(tripApi)
        const tripData = await tripRes.json()
        console.log(tripData)

        if (tripData.data.length > 0) {
          const randomTrip =
            tripData.data[Math.floor(Math.random() * tripData.data.length)]
          console.log('randomTrip', randomTrip)
          setTrip(randomTrip)
        }

        // 抓取票券商品
        const ticketRes = await fetch(ticketApi)
        const ticketData = await ticketRes.json()
        if (ticketData.data.length > 0) {
          const randomTicket =
            ticketData.data[Math.floor(Math.random() * ticketData.data.length)]
          setTicket(randomTicket)
        }
      } catch (err) {
        console.error('API 錯誤:', err)
      }
    }

    fetchData()
  }, [result])

  const again = () => {
    window.location.reload()
  }

  // 開始頁
  if (!started) {
    return (
      <>
        <Header variant="dark" />
        <div className={styles.backGround}>
          <Container className={styles.section}>
            <div className={styles.quiz}>
              <h1>你是哪一種旅行貓咪？</h1>
              <div className={styles.slideshow}>
                <img src="/quiz-img/cat1.png" alt="貓1" />
                <img src="/quiz-img/cat2.png" alt="貓2" />
                <img src="/quiz-img/cat3.png" alt="貓3" />
                <img src="/quiz-img/cat4.png" alt="貓4" />
              </div>

              <div>
                <p>在熱鬧的越南街頭，你會是那隻獨立探險的貓貓？</p>
                <p>還是愛撒嬌，讓旅途充滿歡樂的旅伴喵呢？</p>
                <br />
                <p>
                  快來測驗，領取心橋<span> 專屬優惠券 </span>吧！
                </p>
              </div>

              <button
                className={styles.quizBtn}
                onClick={() => setStarted(true)}
              >
                開始測驗
              </button>
            </div>
          </Container>
        </div>
      </>
    )
  }

  // 結果頁
  if (result) {
    const r = results[result]
    return (
      <>
        <Header variant="dark" />
        <div className={styles.ResultbackGround}>
          <Container className={styles.section}>
            <div className={styles.result}>
              <div className={styles.img}>
                <Image src={r.img} alt="結果圖" width={400} height={644} />
                <p>＊長按/對上方按右鍵下載圖片</p>
              </div>
              <div className={styles.recommend}>
                <h4 style={{ marginBottom: '20px' }}>心橋建議旅遊風格</h4>
                <p
                  className={styles.resultText}
                  style={{ marginBottom: '30px' }}
                >
                  {r.text}
                </p>

                <div className={styles.recommendSec}>
                  <div>
                    {trip && (
                      <Link href={`http://localhost:3000/trip/${trip.id}`}>
                        <div className={styles.recommendCard}>
                          <Image
                            src={getTripImageUrl(trip.file_name)}
                            alt="推薦行程圖"
                            width={270}
                            height={150}
                          />
                          <div className={styles.text}>
                            <h6>{trip.name}</h6>
                            <div
                              style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                              }}
                            >
                              <p>
                                {trip.city} - {trip.sub_cate}
                              </p>
                              <p style={{ marginBottom: '5px' }}>
                                NTD <span>{trip.price}</span>
                              </p>
                            </div>
                          </div>
                        </div>
                      </Link>
                    )}
                  </div>
                  <div>
                    {ticket && (
                      <Link href={`http://localhost:3000/ticket/${trip.id}`}>
                        <div className={styles.recommendCard}>
                          <Image
                            src={getTicketImageUrl(ticket.img_path)}
                            alt="推薦行程圖"
                            width={270}
                            height={150}
                          />
                          <div className={styles.text}>
                            <h6>{ticket.name}</h6>
                            <div
                              style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                              }}
                            >
                              <p>
                                {ticket.city_name} - {ticket.act_name}
                              </p>
                              <p style={{ marginBottom: '5px' }}>
                                NTD <span>{ticket.price}</span>
                              </p>
                            </div>
                          </div>
                        </div>
                      </Link>
                    )}
                  </div>
                </div>

                <div className={styles.resultBtn}>
                  <button onClick={handleClaim}>領取專屬優惠券</button>
                  <button onClick={again}>再測一次</button>
                  <button
                    onClick={() => {
                      const quizUrl = 'http://localhost:3000/quiz' // 你的測驗首頁網址
                      navigator.clipboard.writeText(quizUrl)
                      Alert.success('測驗連結已複製！快分享給朋友吧～')
                    }}
                  >
                    分享測驗
                  </button>
                </div>
              </div>
            </div>
          </Container>
        </div>
      </>
    )
  }

  // 題目頁
  return (
    <>
      <Header variant="dark" />
      <div className={styles.backGround}>
        <Container className={styles.section}>
          <div className={styles.quiz}>
            <ProgressBar
              now={((current + 1) / questions.length) * 100}
              label={`${current + 1}/${questions.length}`}
              variant="warning"
              style={{
                width: '340px',
                height: '24px',
                fontWeight: 'bold',
                borderRadius: '12px',
              }}
            />
            <h2 style={{ margin: '1.5rem', textAlign: 'center' }}>
              {questions[current].text}
            </h2>
            <div
              style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}
            >
              {questions[current].options.map((opt, i) => (
                <button
                  key={i}
                  onClick={() => handleAnswer(opt.type)}
                  className={styles.optionBtn}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </Container>
      </div>
    </>
  )
}
