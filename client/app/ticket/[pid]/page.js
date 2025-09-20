'use client'

import { useState, useEffect, useMemo, useRef } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useParams, useRouter } from 'next/navigation'
import { useTicket } from '@/hooks/use-ticket'
import { useAuth } from '@/hooks/use-auth'

import styles from './tkpage.module.scss'
import Header from '@/app/_components/header'
import ImgCarousel from '@/app/_components/imgCarousel'
import Notice from '@/app/_components/notice.js'
import ReviewSection from '@/app/_components/review/review-section'
import Recommed from '@/app/_components/recommend'
import FavoriteButton from '@/app/_components/favoritebutton'
import { Container, Row, Col, Button, Spinner } from 'react-bootstrap'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faEarthAsia,
  faGlobe,
  faComment,
  faFlagCheckered,
} from '@fortawesome/free-solid-svg-icons'

import { Alert } from '../../_components/alert.js'
import { Toast } from '../../_components/toast.js'

export default function TicketPidPage() {
  const router = useRouter()
  const [active, setActive] = useState('intro') //商品介紹虛擬元素段落滑動
  const sections = ['intro', 'notice', 'review']
  const [isMobile, setIsMobile] = useState(false)

  const {
    ticket,
    tickets,
    reviews,
    isLoadingDetail,
    error,
    getOneTicket,
    cart,
    addToCart,
  } = useTicket()
  const { pid } = useParams()
  const { user, isLoading } = useAuth()

  const cartRef = useRef()
  const handleScroll = () => {
    cartRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    })
  }

  // ===取得單一票券===
  useEffect(() => {
    if (!pid) return
    getOneTicket(pid)
  }, [pid])

  // 手機版寬度判斷(購物按鈕RWD)
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 576)
    }
    // 初始化判斷
    handleResize()
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  // 預防報錯
  const points = ticket?.points || []
  const specs = ticket?.specs || []
  const images = ticket?.images || []
  const notices = ticket?.notices || []

  //===規格數量按鈕===
  const [quantity, setQuantity] = useState({})
  const MAX = 20 //限制最大數量

  // 當 ticket 載入完成拿到規格資料，才初始化每個規格數量
  useEffect(() => {
    if (!ticket?.specs) return
    const initialQuantity = Object.fromEntries(
      ticket.specs.map((spec) => [spec.id, 0])
    )
    setQuantity(initialQuantity)
  }, [ticket])

  // 增加數量
  const onIncrease = (specId) => {
    setQuantity((prev) => ({
      ...prev,
      [specId]: Math.min(prev[specId] + 1, MAX),
    }))
  }

  // 減少數量，最低是0
  const onDecrease = (specId) => {
    setQuantity((prev) => ({
      ...prev,
      [specId]: Math.max(prev[specId] - 1, 0),
    }))
  }

  // 計算總金額
  const total = useMemo(() => {
    if (!ticket?.specs) return 0
    return ticket.specs.reduce((sum, spec) => {
      const qty = quantity[spec.id] || 0
      return sum + spec.price * qty
    }, 0)
  }, [ticket?.specs, quantity])

  // 處理立即結帳按鈕點擊
  const handleCheckoutClick = () => {
    if (isLoading) return // 等待認證狀態載入

    if (!user) {
      // 未登入：提醒需要登入才能結帳
      Alert.info('請先登入會員才能進行結帳')
      return
    }

    // 已登入：先加入購物車再導向結帳頁面
    handleAddToCart().then((result) => {
      if (result?.success) {
        router.push('/cart')
      }
    })
  }

  // ===加入購物車，可多個規格一起加入===
  const handleAddToCart = async () => {
    // 取出有選擇數量的規格
    const itemsToAdd = ticket.specs
      .filter((spec) => quantity[spec.id] > 0)
      .map((spec) => ({
        id: ticket.id,
        specId: spec.id,
        quantity: quantity[spec.id],
        type: 'ticket',
      }))

    if (itemsToAdd.length === 0) {
      Alert.info('請選擇數量')
      if (isMobile) handleScroll()
      return
    }

    // 使用 hook 呼叫API加入購物車
    const result = await addToCart(itemsToAdd)

    // 顯示加入結果
    if (result.success) {
      Toast.success(`已加入購物車！`)
    } else {
      Toast.error(`已加入購物車！`)
      console.log(result.results)
    }

    return result
  }
  //商品介紹右側段落按鈕 ScrollSpy
  useEffect(() => {
    const handleScroll = () => {
      let current = 'intro'

      const offset = window.innerWidth <= 576 ? 140 : 112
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

  //admin上架的圖片儲存在後端，先建立的假資料圖片存在前端
  const getImageUrl = (path) => {
    if (!path) {
      return '/ticket_img/default.png' // 預設圖片
    }
    // 判斷：新上傳的圖片檔名因包含 timestamp 而較長，以此區分新舊圖片來源
    if (path.startsWith('tk_') && path.length > 25) {
      // 新圖片，來源為後端 server
      return `http://localhost:3005/uploads/ticket_img/${path}`
    } else {
      // 舊圖片，來源為前端 client/public 資料夾
      return `/ticket_img/${path}`
    }
  }

  // 載入中
  if (isLoadingDetail) {
    return (
      <>
        <Header variant="dark" />
        <Container className={styles.sec1}>
          <div className="d-flex gap-3 justify-content-start align-items-center">
            <Spinner animation="border" variant="primary" role="status" />
            <span className="text-primary">票券搜尋中~</span>
          </div>
        </Container>
      </>
    )
  }

  // 錯誤
  if (error) {
    return (
      <div className="d-flex gap-3 justify-content-start align-items-center">
        <span className="text-danger">資料載入失敗: {error.message}</span>
      </div>
    )
  }

  return (
    <>
      <Header variant="dark" />
      <Container className={styles.sec1}>
        <div className={styles.breadcrumb}>
          <Link href="/" className={styles.breadcrumbItem}>
            首頁
          </Link>
          &nbsp;/&nbsp;
          <Link href="/ticket" className={styles.breadcrumbItem}>
            精選票券
          </Link>
          &nbsp;/&nbsp;
          <div>{ticket?.region_name || '無資料'}</div>
          &nbsp;/&nbsp;
          <div>{ticket?.city_name || '無資料'}</div>
          &nbsp;/&nbsp;
          <div>{ticket?.act_name || '無資料'}</div>
        </div>

        <ImgCarousel images={images} product={ticket} imgPath="/ticket_img" />
      </Container>

      <div className={styles.sec2}>
        <Container>
          <div className={styles.breadcrumbMobile}>
            <Link href="/" className={styles.breadcrumbItem}>
              首頁
            </Link>
            &nbsp;/&nbsp;
            <Link href="/ticket" className={styles.breadcrumbItem}>
              精選票券
            </Link>
            &nbsp;/&nbsp;
            <div>{ticket?.region_name || '無資料'}</div>
            &nbsp;/&nbsp;
            <div>{ticket?.city_name || '無資料'}</div>
            &nbsp;/&nbsp;
            <div>{ticket?.act_name || '無資料'}</div>
          </div>
          <Row className="g-5 ms-0 me-0" ref={cartRef}>
            <Col md={7} className={styles.title}>
              <h4 className={styles.titleName}>{ticket?.name || '無資料'}</h4>
              <div className={styles.location}>
                {!isMobile && (
                  <FavoriteButton
                    ticketId={ticket?.id}
                    width={24}
                    height="100%"
                  />
                )}
                &nbsp;&nbsp;{ticket?.region_name || ''} -{' '}
                {ticket?.city_name || ''} - {ticket?.act_name || ''}
              </div>
              <div className={styles.point}>
                {points.map((point) => (
                  <li key={point.id} className={styles.pointLi}>
                    {point.text}
                  </li>
                ))}
              </div>
            </Col>

            <Col md={5} className={styles.order}>
              <div className="d-flex flex-column gap-3">
                <h6>
                  <FontAwesomeIcon icon={faGlobe} />
                  &nbsp;選擇方案
                </h6>
                {/* 規格按鈕 */}
                <div className="d-flex flex-column gap-2">
                  {specs.map((spec) => (
                    <div key={spec.id} className={styles.specsBtnGroup}>
                      <div className={styles.specsText}>{spec.text}</div>
                      <div className="d-flex mt-2 align-items-center">
                        <div className="text-muted">
                          NTD：
                          <span>{Number(spec.price).toLocaleString()}</span>/人
                        </div>
                        <div className={styles.quantitySelector}>
                          <Button
                            variant="outline-secondary"
                            className={styles.qtyBtn}
                            aria-label="減少數量"
                            onClick={() => onDecrease(spec.id)}
                          >
                            −
                          </Button>
                          {/* 不手動輸入 */}
                          <span className={styles.qtyNumber}>
                            {quantity[spec.id]}
                          </span>
                          <Button
                            variant="outline-secondary"
                            className={styles.qtyBtn}
                            aria-label="增加數量"
                            onClick={() => onIncrease(spec.id)}
                          >
                            ＋
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <div>
                  總金額 NTD：
                  <span
                    className="h5 fw-bold"
                    style={{ color: 'var(--warning-500)' }}
                  >
                    {total}
                  </span>
                </div>
              </div>

              {!isMobile && (
                <div>
                  <div className="d-flex flex-column gap-2 mt-2">
                    <button
                      className={styles.specsCart}
                      onClick={handleAddToCart}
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
                </div>
              )}
            </Col>
          </Row>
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
                    : id === 'notice'
                      ? '注意事項'
                      : '評論'}
                </Link>
              ))}
            </nav>
          </nav>
        </div>
        <Container>
          <Row className="g-5 ms-0 me-0">
            <Col md={7} className={styles.pdProduce}>
              <div className="mb-4">
                <h5 className={styles.pdTitle} id="intro">
                  <FontAwesomeIcon icon={faEarthAsia} />
                  &nbsp;商品介紹
                </h5>
                <p className={styles.pdIntro}>{ticket?.intro || '無資料'}</p>
              </div>

              <div className="mb-5">
                {images.map((img, idx) => (
                  <div key={img.id || idx}>
                    <div className={styles.imgWrapper}>
                      <Image
                        src={getImageUrl(img.path)}
                        className="d-block w-100"
                        alt={img.text || ticket?.name || ''}
                        fill
                        style={{ objectFit: 'cover' }}
                      />
                    </div>
                    <div className="mt-1 mb-4">{img.text}</div>
                  </div>
                ))}
              </div>

              <div className={styles.pdTitle} id="notice">
                <Notice notices={notices} />
              </div>

              <div className="mb-4 mt-4">
                <h5 className={styles.pdTitle} id="review">
                  <FontAwesomeIcon icon={faComment} />
                  &nbsp;評論
                </h5>
                <ReviewSection
                  mode="ticket"
                  itemId={ticket?.id}
                  reviews={reviews || []}
                  getOneTrip={() => getOneTicket(pid)}
                />
              </div>
            </Col>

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
          <Recommed products={tickets} type="ticket" imgPath="/ticket_img" />
        </Container>
      </div>

      {/* 手機版下方的按鈕 */}
      {isMobile && (
        <div className={styles.mobileCart}>
          <FavoriteButton ticketId={ticket?.id} width={24} height="100%" />
          <div className={styles.mobileCartBtn}>
            <button className={styles.specsCart} onClick={handleAddToCart}>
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
