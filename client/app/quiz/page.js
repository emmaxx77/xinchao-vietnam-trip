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
import { useState } from 'react'
import { useRouter } from 'next/navigation.js'

export default function QuizPage() {
  const [started, setStarted] = useState(false)
  const [current, setCurrent] = useState(0)
  const [answers, setAnswers] = useState([])
  const [result, setResult] = useState(null)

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
              <div>會插入mp4(待製作)</div>

              <div>
                <p>在熱鬧的越南街頭，你會是那隻獨立探險的貓貓？</p>
                <p>還是愛撒嬌，讓旅途充滿歡樂的旅伴喵呢？</p>
                <br />
                <p>
                  快來測驗，領取心橋<span> 專屬優惠券吧！</span>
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
        <div className={styles.backGround}>
          <Container className={styles.section}>
            <div className={`${styles.quiz} ${styles.result}`}>
              <h2>{r.title} </h2>
              <p>{r.desc}(會直接放對應的圖片)</p>

              <p>長按/對上方按右鍵下載圖片</p>
              <p>待加入fetch後的行程&票券</p>
              <div className={styles.resultBtn}>
                <button>領取專屬優惠券</button>
                <button onClick={again}>再測一次</button>
                <button>分享結果</button>
              </div>
            </div>
          </Container>
        </div>
      </>
    )
  }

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
                width: '400px',
                height: '24px',
                fontWeight: 'bold',
                borderRadius: '12px',
              }}
            />
            <h2 style={{ margin: '1.5rem', textAlign: 'center' }}>
              {questions[current].text}
            </h2>
            <p>會再換背景圖</p>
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
