'use client'

import { useState, useEffect, useRef } from 'react'
import { useTrip } from '@/hooks/use-trip.js'
import { useAuth } from '@/hooks/use-auth'
import { useParams } from 'next/navigation'
import { useRouter } from 'next/navigation'

import Image from 'next/image'
import Link from 'next/link'
import styles from './trip-detail.module.scss'
import ImgCarousel from '@/app/_components/imgCarousel'

import React from 'react'
import ReviewSection from '../../_components/review/review-section.js'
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
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faEarthAsia,
  faGlobe,
  faCartFlatbedSuitcase,
  faComment,
  faFlagCheckered,
  faLocationDot,
  faClock,
} from '@fortawesome/free-solid-svg-icons'

// 共同組件
import Header from '../../_components/header.js'
import Recommed from '../../_components/recommend.js'
import Notice from '../../_components/notice.js'
import FavoriteButton from '@/app/_components/favoritebutton'
import { Alert } from '../../_components/alert.js'

// 行程組件
import Calender from '../_components/calender.js'
import Schedule from '../_components/schedule.js'

export default function TripDetailPage() {
  const { pid } = useParams() // 要跟資料夾名字一樣
  const [active, setActive] = useState('intro') //商品介紹虛擬元素區塊滑動
  const sections = ['intro', 'schedule', 'notice', 'review']
  const {
    trip,
    trips,
    img,
    notices,
    reviews,
    setTrips,
    isLoading,
    getOneTrip,
    getAllTrips,
    addTripToCart,
  } = useTrip()
  const { user, isLoading: authLoading } = useAuth()

  // 一開始先不選日期(用來判斷選了才可以送出購物車)
  const [date, setDate] = useState(null)
  const [amount, setAmount] = useState(1)
  const [isMobile, setIsMobile] = useState(false)

  const router = useRouter()
  const cartRef = useRef()

  const handleScroll = () => {
    cartRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    })
  }

  useEffect(() => {
    if (!pid) return // 確保 page 有值再執行
    getOneTrip(pid)
    getAllTrips()
  }, [pid])

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 576)
    }
    // 初始化判斷
    handleResize()
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  const onIncrease = () => {
    setAmount(amount + 1)
  }

  const onDecrease = () => {
    if (amount > 1) {
      setAmount(amount - 1)
    }
  }

  // 加入購物車
  const addToCart = () => {
    if (date) {
      addTripToCart(trip, amount, date)
    } else {
      Alert.info('尚未選擇出發日期')
      if (isMobile) handleScroll()
    }
  }

  // 處理立即結帳按鈕點擊
  const handleCheckoutClick = () => {
    if (authLoading) return // 等待認證狀態載入

    if (!user) {
      // 未登入：提醒需要登入才能結帳
      Alert.info('請先登入會員才能進行結帳')
      return
    }

    // 已登入：檢查是否選擇日期，然後加入購物車並導向結帳頁面
    if (date) {
      addTripToCart(trip, amount, date)
      router.push('/cart')
    } else {
      Alert.info('尚未選擇出發日期')
      if (isMobile) handleScroll()
    }
  }

  const today = new Date()

  //商品介紹右側 ScrollSpy
  useEffect(() => {
    const handleScroll = () => {
      let current = 'intro'

      const offset = window.innerWidth <= 576 ? 136 : 120
      sections.forEach((id) => {
        const section = document.getElementById(id)
        if (section && window.scrollY >= section.offsetTop - offset) {
          current = id
        }
      })
      setActive(current)
    }
    handleScroll() //確保第一次呼叫 handleScroll 判斷正確的 active
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // 載入中畫面
  if (isLoading)
    return (
      <>
        <Header variant="dark" />
        <Container className={styles.sec1}>
          <div className="d-flex gap-3 justify-content-center align-items-center">
            <Spinner animation="border" variant="primary" role="status" />
            <span className="text-primary">取得此筆行程中</span>
          </div>
        </Container>
      </>
    )

  if (!isLoading)
    return (
      <>
        <Header variant="dark" />
        <Container className={styles.sec1}>
          <div className={styles.breadcrumb}>
            <Link href="/" className={styles.breadcrumbItem}>
              首頁
            </Link>
            &nbsp;/&nbsp;
            <Link href="/trip" className={styles.breadcrumbItem}>
              越南探索
            </Link>
            &nbsp;/&nbsp;
            <div>{trip?.region || '無資料'}</div>
            &nbsp;/&nbsp;
            <div>{trip?.city}</div>
            &nbsp;/&nbsp;
            <div>{trip?.sub_cate}</div>
          </div>
          <ImgCarousel
            images={img}
            product={trip}
            imgPath="/trip_img/cover_images"
          />
        </Container>
        <div className={styles.sec2}>
          <Container>
            <div className={styles.breadcrumbMobile}>
              <Link href="/" className={styles.breadcrumbItem}>
                首頁
              </Link>
              &nbsp;/&nbsp;
              <Link href="/ticket" className={styles.breadcrumbItem}>
                越南探索
              </Link>
              &nbsp;/&nbsp;
              <div>{trip?.region || '無資料'}</div>
              &nbsp;/&nbsp;
              <div>{trip?.city || '無資料'}</div>
              &nbsp;/&nbsp;
              <div>{trip?.main_cate || '無資料'}</div>
            </div>
            <div className="d-flex flex-column g-5" ref={cartRef}>
              <div className={styles.title}>
                <h4 className={styles.titleName}>{trip?.name}</h4>
                <div className={styles.addInfo}>
                  {!isMobile && (
                    <FavoriteButton
                      ticketId={trip?.id}
                      width={24}
                      height="100%"
                    />
                  )}
                  <div>
                    <FontAwesomeIcon icon={faLocationDot} className="me-2" />
                    {trip?.region} - {trip?.city} - {trip?.sub_cate}
                  </div>
                  <div>
                    <FontAwesomeIcon icon={faClock} className="me-2" />
                    行程天數: {trip?.duration}天
                  </div>
                </div>
              </div>
              <div className={styles.order}>
                <Calender
                  value={date}
                  startDate={
                    new Date(trip?.booking_start_at) <= today
                      ? today
                      : new Date(trip?.booking_start_at)
                  }
                  endDate={new Date(trip?.booking_end_at)}
                  onChange={(d) => setDate(d)}
                />
                <div
                  className={`d-flex flex-column justify-content-between ${styles.orderContent}`}
                >
                  <div className={styles.selectDate}>
                    <div>
                      <FontAwesomeIcon icon={faClock} className="me-1" />
                      選擇出發日期：{' '}
                      <span>{date?.toLocaleDateString('zh-TW')}</span>
                    </div>
                    <p style={{ color: 'gray' }}>(NTD: {trip?.price})</p>
                  </div>

                  <div>
                    <div>
                      總金額 NTD :
                      <span
                        className="h5 fw-bold ms-3"
                        style={{ color: 'var(--warning-500)' }}
                      >
                        {Number(trip?.price || 0) * Number(amount || 0)}
                      </span>
                    </div>
                    <div className="d-flex flex-column gap-2 mt-lg-5">
                      <span style={{ color: '#828282' }}>數量</span>
                      <InputGroup className={styles.quantitySelector}>
                        <Button
                          variant="outline-secondary"
                          className={styles.qtyBtn}
                          aria-label="減少數量"
                          onClick={() => {
                            onDecrease()
                          }}
                        >
                          −
                        </Button>
                        <Form.Control
                          type="number"
                          className={styles.qtyInput}
                          value={amount}
                          min="1"
                          aria-label="商品數量"
                          onChange={(e) => {
                            const value = Math.max(
                              1,
                              parseInt(e.target.value) || 1
                            )
                            setAmount(value)
                          }}
                        />
                        <Button
                          variant="outline-secondary"
                          className={styles.qtyBtn}
                          aria-label="增加數量"
                          onClick={() => {
                            onIncrease()
                          }}
                        >
                          ＋
                        </Button>
                      </InputGroup>
                      {!isMobile && (
                        <div className={styles.cartBtn}>
                          <button
                            className={styles.specsCart}
                            onClick={() => addToCart()}
                          >
                            加入購物車
                          </button>
                          <button
                            className={styles.specsAccount}
                            onClick={handleCheckoutClick}
                          >
                            立即結帳
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Container>
        </div>
        <div className={styles.sec3}>
          {/* 手機版 段落連結按鈕 */}
          <div className={styles.partBtngroupMobile}>
            <nav id="navbar-example3" className="w-100">
              <nav className="nav nav-pills d-flex justify-content-between align-items-center">
                {sections.map((id) => (
                  <Link
                    key={id}
                    href={`#${id}`}
                    className={`${styles.partBtn} ${active === id ? styles.active : ''}`}
                  >
                    {id === 'intro'
                      ? '商品介紹'
                      : id === 'schedule'
                        ? '行程安排'
                        : id === 'notice'
                          ? '注意事項'
                          : '評論'}
                  </Link>
                ))}
              </nav>
            </nav>
          </div>
          <Container>
            <Row className="d-flex ms-0 me-0">
              <Col md={7} className={styles.main}>
                <div className="mb-md-4">
                  <h5
                    className={styles.pdTitle}
                    id="intro"
                  >
                    <FontAwesomeIcon icon={faEarthAsia} />
                    &nbsp;商品介紹
                  </h5>
                  <p className={styles.pdText}>{trip?.info}</p>
                </div>

                <div className="mb-4">
                  <h5
                    className={styles.pdTitle}
                    id="schedule"
                  >
                    <FontAwesomeIcon icon={faEarthAsia} />
                    &nbsp;行程安排
                  </h5>
                  <Schedule />
                </div>
                <div className={styles.pdTitle} id="notice">
                  <Notice notices={notices} />
                </div>

                <div className="mb-4">
                  <h5
                    className={styles.pdTitle}
                    id="review"
                  >
                    <FontAwesomeIcon icon={faComment} />
                    &nbsp;評論
                  </h5>
                  <ReviewSection
                    mode="trip"
                    itemId={trip?.id}
                    reviews={reviews || []}
                    getOneTrip={() => getOneTrip(pid)}
                  />
                </div>
              </Col>
              {/* pc版段落按鈕 */}
              <Col md={5} className={styles.partBtnArea}>
                <div className={styles.partBtngroup}>
                  <nav
                    id="navbar-example3"
                    className="h-100 flex-column align-items-stretch pe-4"
                  >
                    <nav className="nav nav-pills flex-column">
                      {sections.map((id) => (
                        <Link
                          key={id}
                          href={`#${id}`}
                          className={`${styles.partBtn} ${active === id ? styles.active : ''}`}
                        >
                          {id === 'intro'
                            ? '商品介紹'
                            : id === 'schedule'
                              ? '行程安排'
                              : id === 'notice'
                                ? '注意事項'
                                : '評論'}
                        </Link>
                      ))}
                    </nav>
                  </nav>
                </div>
              </Col>
            </Row>
          </Container>
        </div>

        <div className={styles.sec4}>
          <Container>
            <h5 className={styles.recTitle}>
              <FontAwesomeIcon icon={faFlagCheckered} />
              &nbsp;推薦商品
            </h5>
            <Recommed
              products={trips}
              type="trip"
              imgPath="/trip_img/cover_images"
            />
          </Container>
        </div>

        {/* 手機版下方的按鈕 */}
        {isMobile && (
          <div className={styles.mobileCart}>
            <FavoriteButton ticketId={trip?.id} width={24} height="100%" />
            <div className={styles.mobileCartBtn}>
              <button className={styles.specsCart} onClick={() => addToCart()}>
                加入購物車
              </button>
              <button
                className={styles.specsAccount}
                onClick={handleCheckoutClick}
              >
                立即結帳
              </button>
            </div>
          </div>
        )}
      </>
    )
}
