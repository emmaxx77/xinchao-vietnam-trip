'use client'

import React from 'react'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import styles from './header.module.scss'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
// RWD: 導入 faBars icon
import {
  faCartShopping,
  faBars,
  faXmark,
  faMagnifyingGlass,
} from '@fortawesome/free-solid-svg-icons'
import UserAuthSection from './auth/user-auth-section'
import { useCart } from '../../hooks/use-cart'
import { useAuth } from '../../hooks/use-auth'
import { Offcanvas } from 'react-bootstrap'
import { Alert } from './alert'
import SearchBar from './searchBar'
import DogPlane from './dogplane'

export default function Header({ variant = 'dynamic' }) {
  // activeTheme 狀態用來控制當前要套用的 class (navLight 或 navDark)
  const [activeTheme, setActiveTheme] = useState('navLight')
  // RWD: 來控制手機版 漢堡menu 的開合
  const [menuOpen, setMenuOpen] = useState(false)
  // RWD: 來控制手機版 searchbar 的開合
  const [searchOpen, setSearchOpen] = useState(false)

  // 使用 Cart Context 和 Auth Context
  const { cartData, getCartStats } = useCart()
  const cartStats = getCartStats()
  const { user, isLoading } = useAuth()

  // 區分前後台照片位置
  const imageConfig = {
    trip: {
      new: (path) => `http://localhost:3005/uploads/${path}`,
      old: (path) => `${path}`,
    },
    ticket: {
      new: (path) => `http://localhost:3005/uploads/${path}`,
      old: (path) => `${path}`,
    },
  }

  const getImageUrl = (path) => {
    if (!path) return '/ticket_img/default.png' // 預設圖片

    // 目前設長度 50 大小需客製化調整
    const isNew = path.length > 50

    // 判斷類型：看 path 內容
    const type = path.includes('trip') ? 'trip' : 'ticket'

    return isNew ? imageConfig[type].new(path) : imageConfig[type].old(path)
  }

  useEffect(() => {
    // 如果 variant 是 'dark'，直接設定為 navDark 並返回，不需監聽滾動
    if (variant === 'dark') {
      setActiveTheme('navDark')
      return
    }

    // 如果 variant 是 'light'，直接設定為 navLight 並返回，不需監聽滾動
    if (variant === 'light') {
      setActiveTheme('navLight')
      return
    }

    // --- 以下是 variant 為 'dynamic' 時的滾動監聽邏輯 ---
    const handleScroll = () => {
      // 當滾動距離超過 50px 時，設定為 navDark，否則為 navLight
      setActiveTheme(window.scrollY > 400 ? 'navDark' : 'navLight')
    }

    // 首次載入時執行一次，以確定初始狀態
    handleScroll()

    // 新增滾動事件監聽器
    window.addEventListener('scroll', handleScroll)

    // Cleanup: 元件卸載時移除監聽器，避免記憶體洩漏
    return () => window.removeEventListener('scroll', handleScroll)
  }, [variant]) // 當 variant 屬性改變時，重新執行此 effect

  // RWD 手機版 漢堡menu 開關
  const handleClose = () => setMenuOpen(false)
  const handleShow = () => setMenuOpen(true)

  // RWD 手機版 searchbar頁面 開關
  const handleSearchClose = () => setSearchOpen(false)
  const handleSearchShow = () => setSearchOpen(true)

  // 處理前往結帳按鈕點擊
  const handleCheckoutClick = (e) => {
    e.preventDefault()

    if (isLoading) return // 等待認證狀態載入

    if (!user) {
      // 未登入：提醒需要登入才能結帳
      Alert.info('請先登入會員才能進行結帳')
    } else {
      // 已登入：導向購物車頁面
      window.location.href = '/cart'
    }
  }

  return (
    <>
      <header>
        <nav className={`${styles.nav} ${styles[activeTheme]}`}>
          <Link href="/">
            <Image
              src={
                activeTheme === 'navLight'
                  ? '/logo-pc-light.png'
                  : '/logo-pc-dark.png'
              }
              alt="xin-chao logo"
              width={100}
              height={45}
              style={{ objectFit: 'contain' }}
            />
          </Link>
          <div className={styles.headerRight}>
            {/* searchbar PC版*/}
            <div className={styles.searchbarWrapper}>
              <SearchBar className="me-2 ms-2" />
            </div>
            {/* searchbar手機版 彈出頁面按鈕 */}
            <button
              className={styles.searchbarMobile}
              onClick={handleSearchShow}
            >
              <FontAwesomeIcon icon={faMagnifyingGlass} />
            </button>
            <div className={styles.item}>
              <div>
                <Link href="/trip">越南探索</Link>
              </div>
              <div>
                <Link href="/ticket">精選票券</Link>
              </div>
              <div>
                <Link href="/coupons">優惠專區</Link>
              </div>
            </div>
            <div className={styles.login}>
              <div className={styles.shopCartContainer}>
                {/* 先不放herf(/cart) */}
                <Link href="" className={styles.shopCart}>
                  <FontAwesomeIcon icon={faCartShopping} />
                  {/* 購物車數量徽章（badge） */}
                  {cartStats.itemCount > 0 && (
                    <span className={styles.cartBadge}>
                      {cartStats.itemCount > 99 ? '99+' : cartStats.itemCount}
                    </span>
                  )}
                </Link>
                {/* 隱藏的購物車hover小頁面 */}
                <div className={styles.cartPanel}>
                  {cartStats.isEmpty ? (
                    // 空購物車狀態
                    <div className={styles.emptyCart}>
                      <p>購物車是空的</p>
                      <Link href="/trip">開始購物</Link>
                    </div>
                  ) : (
                    // 有商品的狀態
                    <>
                      {/* 可滾動的商品列表區域 */}
                      <div className={styles.cartItemsContainer}>
                        <div className="card-group">
                          {cartData.items.map((item) => (
                            <div
                              key={`${item.type}-${item.id}-${item.selectedDate || item.specId}`}
                              className={styles.card}
                            >
                              <div style={{ display: 'flex', gap: '10px' }}>
                                <Image
                                  // src={item.image || '/default-product.jpg'}
                                  src={getImageUrl(item.image)}
                                  alt={item.name}
                                  width={119}
                                  height={147}
                                  style={{ objectFit: 'cover' }}
                                />
                                <div className={styles.cardBody}>
                                  <div className={styles.cardBody1}>
                                    <div className={styles.title}>
                                      {item.name}
                                    </div>
                                    <div className={styles.pText}>
                                      {item.location}
                                    </div>
                                    <div className={styles.specs}>
                                      {item.type === 'trip' &&
                                        item.selectedDate &&
                                        `出發日期：${item.selectedDate}`}
                                      {item.type === 'ticket' &&
                                        item.specText &&
                                        `${item.specText} × ${item.quantity}`}
                                      <br></br>
                                      {item.type === 'trip' &&
                                        item.selectedDate &&
                                        `數量：${item.quantity}`}
                                    </div>
                                  </div>
                                  <div className={styles.cardBody2}>
                                    NT${' '}
                                    {(
                                      (Number(item.price) || 0) * item.quantity
                                    ).toLocaleString()}
                                  </div>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* 固定在底部的合計區域 */}
                      <div className={styles.cartSummary}>
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                          }}
                        >
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '10px',
                            }}
                          >
                            <div className={styles.total1}>
                              {cartStats.totalQuantity}件商品合計
                            </div>
                            <div className={styles.total2}>
                              NT${' '}
                              {(Number(cartStats.total) || 0).toLocaleString()}
                            </div>
                          </div>
                          <a href="#" onClick={handleCheckoutClick}>
                            前往結帳
                          </a>
                        </div>
                      </div>
                    </>
                  )}
                </div>
                {/* 隱藏的購物車hover小頁面 end*/}
              </div>
              {/* 點擊開啟認證模態框 */}

              {/* ========== 用戶認證區域組件 ========== */}
              <div className="">
                <UserAuthSection
                  styles={styles}
                  theme={activeTheme}
                  mode="auto"
                />
              </div>
            </div>
            {/* RWD: 三明治選單 (漢堡按鈕)，只在手機版顯示 */}
            <button className={styles.hamburgerMenu} onClick={handleShow}>
              <FontAwesomeIcon icon={faBars} />
            </button>
          </div>
          {/* RWD: 手機版彈出菜單 */}
          <Offcanvas
            show={menuOpen}
            onHide={handleClose}
            placement="start"
            className={styles.mobileMenu}
          >
            <div className={styles.menuHeader}>
              <Link href="/" onClick={handleClose}>
                <Image
                  src="/logo-mobile-dark.png"
                  alt="xin-chao logo"
                  width={100}
                  height={45}
                  style={{ objectFit: 'contain' }}
                />
              </Link>

              <button className={styles.btnClose} onClick={handleClose}>
                <FontAwesomeIcon icon={faXmark} />
              </button>
            </div>

            <div className={styles.menuItem}>
              <Link href="/trip" onClick={handleClose}>
                越南探索
                <div className={styles.enname}>Trips</div>
              </Link>
              <Link href="/ticket" onClick={handleClose}>
                精選票券
                <div className={styles.enname}>Tickets</div>
              </Link>
              <Link href="/coupons" onClick={handleClose}>
                優惠專區
                <div className={styles.enname}>Coupons</div>
              </Link>
            </div>

            {/* 手機版菜單的用戶認證區塊 */}
            <div className={styles.menuLogin}>
              <UserAuthSection
                styles={styles}
                theme={activeTheme}
                mode="text"
              />
            </div>
          </Offcanvas>
          {/* RWD: 手機版 searchbar彈出頁面 */}
          <Offcanvas
            show={searchOpen}
            onHide={handleSearchClose}
            placement="end"
            className={styles.mobileSearchPage}
          >
            <button
              className={styles.btnCloseSearch}
              onClick={handleSearchClose}
            >
              <FontAwesomeIcon icon={faXmark} />
            </button>
            <div className="mb-5">
              <SearchBar height="60px" />
            </div>
            <span className="text-center text-muted mb-3">
              快來搜尋喜愛的關鍵字吧 !
            </span>
            <DogPlane />
          </Offcanvas>
        </nav>
      </header>
    </>
  )
}
