'use client'

import { useRef, useEffect, useState } from 'react'
import Header from './_components/header'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faMagnifyingGlass,
  faArrowRight,
} from '@fortawesome/free-solid-svg-icons'
import gsap from 'gsap'
import RankItem from './_components/home/ranking-item.js'
import Subtitle from './_components/home/subtitle.js'
import HorizontalScroller from './_components/home/horizontal-scroller.js'
import CityCard from './_components/home/city-card.js'
import CategoryCard from './_components/home/category-card.js'
import CouponCard from './_components/home/coupon-card.js'
import WeatherSection from './_components/home/weather/weather-section.js'
import QuizModal from './_components/home/quiz-modal.js'
import SearchBar from './_components/searchBar'
import Link from 'next/link.js'
import NorthMap from './_components/region_icon/north-map.js'
import Intro from './_components/home/intro.js'

export default function HomePage() {
  const [showIntro, setShowIntro] = useState(false)

  const [trips, setTrips] = useState([])
  const [tickets, setTickets] = useState([])
  const [coupons, setCoupons] = useState([])
  const [data, setData] = useState({ trips: [], tickets: [] })
  // 要做按鈕切換狀態，取得不同類別的主題卡片
  const [tab, setTab] = useState('trips') // "trips" | "tickets"
  const [cities, setCities] = useState([])

  const [quizModal, setQuizModal] = useState(false)
  const ref = useRef(null)

  const placeholders = [
    '攝影之旅',
    '郵輪',
    '會安古鎮',
    '富國島',
    '太陽世界',
    '戰爭遺跡博物館',
  ]

  const [placeholderText, setPlaceholderText] = useState(placeholders[0])

  // 心理測驗modal
  useEffect(() => {
    setQuizModal(true)
  }, [])

  // 搜尋框文字轉換
  useEffect(() => {
    const intervql = setInterval(() => {
      setPlaceholderText(
        placeholders[Math.floor(Math.random() * placeholders.length)]
      )
    }, 3000)

    return () => clearInterval(intervql)
  }, [])

  // 第一次進瀏覽器才有動畫
  useEffect(() => {
    // 判斷 sessionStorage 裡有沒有記錄
    const hasPlayed = sessionStorage.getItem('introPlayed')
    if (!hasPlayed) {
      setShowIntro(true)
      sessionStorage.setItem('introPlayed', 'true')
    }
  }, [])

  useEffect(() => {
    fetch('http://localhost:3005/api/trips/hot')
      .then((res) => res.json())
      .then((result) => {
        if (result.status === 'success') {
          setTrips(result.data)
        } else {
          console.error('後端回傳錯誤:', result.message)
        }
      })
      .catch((err) => console.error('抓取熱門行程失敗:', err))

    fetch('http://localhost:3005/api/tickets/hot')
      .then((res) => res.json())
      .then((result) => {
        if (result.status === 'success') {
          setTickets(result.data)
        } else {
          console.error('後端回傳錯誤:', result.message)
        }
      })
      .catch((err) => console.error('抓取熱門票券失敗:', err))

    fetch('/data/home/coupon_card.json')
      .then((res) => res.json())
      .then((data) => setCoupons(data))
      .catch((err) => console.error('抓取失敗:', err))

    fetch('/data/home/theme_categories.json')
      .then((res) => res.json())
      .then((data) => setData(data))
      .catch((err) => console.error('抓取失敗:', err))

    fetch('/data/home/cities.json')
      .then((res) => res.json())
      .then((data) => setCities(data))
      .catch((err) => console.error('抓取失敗:', err))
  }, [])

  useEffect(() => {
    gsap.fromTo(
      '.banner',
      { filter: 'brightness(1)' },
      {
        filter: 'brightness(1.2)',
        duration: 3,
        repeat: -1, //無限循環
        yoyo: true,
        ease: 'sine.inOut',
      }
    )
  }, [])

  useEffect(() => {
    if (ref.current) {
      gsap.fromTo(
        ref.current,
        { autoAlpha: 0, y: 30 },
        { autoAlpha: 1, y: 0, duration: 0.8, ease: 'power3.out' }
      )
    }
  }, [tab])

  // 決定渲染的是data.trips還是data.tickets
  const items = data[tab] ?? []

  return (
    <>
      <div className="page-container">
        <Header theme="navLight" scrollToDark={true} />
        <div className="home">
          {/* 主視覺區 */}

          <div className="banner">
            <div className="title">
              <h1>心橋，越南輕旅行的溫暖選擇</h1>
              <h2>為你的下一趟越南旅程，找到靈感！</h2>
              <SearchBar
                placeholder={placeholderText}
                width="550px"
                height="50px"
                iconTop="50%"
                iconRight="16px"
              />
            </div>
          </div>
          {/* main */}
          <div className="home-container">
            {/* 熱門排行榜 */}
            <div className="section">
              <Subtitle>熱門排行榜：小資族最愛的輕旅行</Subtitle>
              <div className="row rank-box">
                <div className="col-12 col-lg-6 mb-3">
                  <section className="ranking">
                    <header className="ranking-header px-3 py-2 px-md-4 py-md-3">
                      越南行程玩樂榜
                    </header>
                    <div className="ranking-body scroll-container px-3 px-md-5">
                      {trips.map((trip, i) => (
                        <RankItem
                          key={i}
                          href={`/trip/${trip.id}`}
                          num={i + 1}
                          img={`/trip_img/cover_images/${trip.file_name}`}
                          name={trip.name}
                          text={trip.info}
                          score={trip.avg_rating}
                          count={trip.review_count}
                          price={trip.price}
                          subCate={trip.subCate}
                          region={trip.region}
                          city={trip.city}
                          duration={trip.duration}
                        />
                      ))}
                    </div>
                  </section>
                </div>
                <div className="col-12 col-lg-6 mb-3">
                  <section className="ranking">
                    <header className="ranking-header px-3 py-2 px-md-4 py-md-3">
                      景點票券最熱賣
                    </header>
                    <div className="ranking-body scroll-container px-3 px-md-5">
                      {tickets.map((ticket, i) => (
                        <RankItem
                          key={i}
                          href={`/ticket/${ticket.id}`}
                          num={i + 1}
                          img={`/ticket_img/${ticket.path}`}
                          name={ticket.name}
                          text={ticket.intro}
                          score={ticket.avg_rating}
                          count={ticket.review_count}
                          price={ticket.price}
                          act={ticket.act}
                          region={ticket.region}
                          city={ticket.city}
                        />
                      ))}
                    </div>
                  </section>
                </div>
              </div>
            </div>
            {/* 優惠專區 */}
            <div className="section">
              <Subtitle>優惠專區：玩越南不爆預算！</Subtitle>
              <HorizontalScroller
                items={coupons}
                renderItem={(coupon, i) => <CouponCard key={i} {...coupon} />}
                step={320}
              />
            </div>
            {/* 主題精選 */}
            <div className="section">
              <div className="theme-title">
                <Subtitle>主題精選：今天想要什麼樣的旅行？</Subtitle>
                <div
                  className="btn-group btn-block"
                  role="tablist"
                  aria-label="主題切換"
                >
                  <button
                    type="button"
                    className={`btn-theme ${tab === 'trips' ? 'active' : ''}`}
                    onClick={() => setTab('trips')}
                  >
                    行程
                  </button>
                  <button
                    type="button"
                    className={`btn-theme ${tab === 'tickets' ? 'active' : ''}`}
                    onClick={() => setTab('tickets')}
                  >
                    票券
                  </button>
                </div>
              </div>

              <div ref={ref}>
                <HorizontalScroller
                  title={tab === 'trips'}
                  items={items}
                  renderItem={(theme, i) => <CategoryCard key={i} {...theme} />}
                  step={320}
                />
              </div>
            </div>
            {/* 必去城市 */}
            <div className="section">
              <Subtitle>探索越南必去城市</Subtitle>
              <HorizontalScroller
                items={cities}
                renderItem={(city, i) => <CityCard key={i} {...city} />}
                step={320}
              />
            </div>
            {/* 一週天氣 */}
            <div className="section">
              <div className="weather-block">
                <div className="weather-text">
                  <Subtitle>越南一週天氣</Subtitle>
                  <p>
                    心橋為你即時更新一週各地氣象資訊，整合天氣預報與旅遊地點，無論晴雨都能安心出遊，盡情享受每一刻旅行時光！
                  </p>
                </div>
                {/* 天氣元件 */}
                <WeatherSection />
              </div>
            </div>
          </div>
          {/* 地區介紹 */}
          <div className="region-sec">
            <div className="region-container">
              <div>
                <NorthMap className="w-64 h-64 text-red-500" />
              </div>
              <div className="region-text">
                <div className="title">
                  <h2>北越</h2>
                  <h3>Northern Vietnam</h3>
                </div>
                <p>
                  北越擁有壯麗的山城梯田、寧靜的古老村落與充滿法式風情的河內老城區。無論是搭船遊覽下龍灣的奇岩美景，還是在沙壩感受雲霧繚繞的山間步道，這裡結合了自然壯闊與歷史文化的深度，是感受越南傳統與大地之美的最佳選擇。
                </p>
                <div className="p-btn">
                  <Link href="/">
                    <button>
                      查看北越行程
                      <div className="arrow">
                        <FontAwesomeIcon
                          icon={faArrowRight}
                          className="arrow-icon"
                        />
                      </div>
                    </button>
                  </Link>

                  <Link href="/">
                    <button>
                      查看北越票券
                      <div className="arrow">
                        <FontAwesomeIcon
                          icon={faArrowRight}
                          className="arrow-icon"
                        />
                      </div>
                    </button>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>

        {quizModal && <QuizModal setQuizModal={setQuizModal} />}
      </div>

      {/* Intro 蓋在最上面，動畫結束後才移除 */}
      {showIntro && (
        <div className="intro-layer">
          <Intro onComplete={() => setShowIntro(false)} />
        </div>
      )}
    </>
  )
}
