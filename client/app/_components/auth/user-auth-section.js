'use client'

/**
 * 用戶認證區域組件 (user-auth-section.js)
 *
 * 功能說明：
 * - 處理用戶登入/登出狀態的條件渲染
 * - 顯示用戶頭像、姓名和下拉選單
 * - 管理登入/註冊模態框
 * - 提供登出功能
 */

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
// import styles from './user-auth-section.scss'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faUser,
  faSignOutAlt,
  faChevronDown,
  faFileText,
  faTicket,
  faHeart,
} from '@fortawesome/free-solid-svg-icons'
import { Dropdown } from 'react-bootstrap'
import AuthModal from './auth-modal'
import { useAuth } from '@/hooks/use-auth'

/**
 * 用戶認證區域組件
 * @param {object} styles - Header的樣式對象
 * @param {string} theme - 主題 ('navLight' 或 'navDark')
 */
export default function UserAuthSection({
  styles,
  theme = 'navLight',
  mode = 'auto',
}) {
  // 從 AuthContext 獲取用戶狀態和相關函數
  const { user, logout, isLoading, getAvatarUrl } = useAuth()
  // 監看 user 狀態，有登入就存 user_id，沒登入就清掉
  useEffect(() => {
    if (user?.id) {
      localStorage.setItem('user_id', String(user.id))
    } else {
      localStorage.removeItem('user_id')
    }
  }, [user])

  // 控制認證模態框的顯示/隱藏
  const [showAuthModal, setShowAuthModal] = useState(false)

  // ========== 事件處理函數 ==========

  // 打開認證模態框(預設為登入模式)
  const openAuthModal = () => {
    setShowAuthModal(true)
  }

  // 關閉認證模態框
  const closeAuthModal = () => {
    setShowAuthModal(false)
  }

  // 處理登出功能
  const handleLogout = async () => {
    try {
      await logout()
      localStorage.removeItem('user_id')
      // 登出成功後可以重新導向到首頁或其他頁面
      // window.location.href = '/'
    } catch (error) {
      console.error('登出失敗:', error)
      alert('登出失敗，請重試')
    }
  }

  // ========== 輔助函數 ==========

  // // 獲取頭像URL的輔助函數
  // const getAvatarUrl = (user) => {
  //   return user?.avatar_url || '/user-img/avatar1.jpg'
  // }

  // 獲取顯示名稱的輔助函數
  const getDisplayName = (user) => {
    return user?.nickname || user?.name || '會員'
  }

  // ========== 渲染邏輯 ==========

  // 載入中狀態
  if (isLoading) {
    return (
      <div
        style={{
          padding: '8px 16px',
          color: '#666',
          fontSize: '14px',
        }}
      >
        載入中...
      </div>
    )
  }

  // 用戶已登入：顯示用戶資訊和下拉選單
  if (user) {
    return (
      <>
        <Dropdown align="end">
          <Dropdown.Toggle
            variant=""
            id="user-dropdown"
            className={styles['dropdown-toggle-no-caret']}
          >
            <div className={styles['user-info-container']}>
              {/* 用戶頭像 */}
              <div className={styles.avatar}>
                <Image
                  src={getAvatarUrl(user)}
                  alt={`${getDisplayName(user)}的頭像`}
                  width={35}
                  height={35}
                  className={styles['user-avatar']}
                />
              </div>

              {/* 用戶名稱 */}
              <span
                className={`user-name ${theme === 'navDark' ? 'nav-dark' : 'nav-light'}`}
              >
                {getDisplayName(user)}
              </span>

              {/* 下拉箭頭 */}
              <FontAwesomeIcon
                icon={faChevronDown}
                size="sm"
                className={`chevron-icon ${theme === 'navDark' ? 'nav-dark' : 'nav-light'}`}
              />
            </div>
            <div style={{ paddingBottom: '1px' }}>
              {mode === 'auto' && (
                <span className={styles.loginMobile}>
                  <FontAwesomeIcon icon={faUser} className="me-2" />
                </span>
              )}
            </div>
          </Dropdown.Toggle>
          {/* 登入時menu為前往會員中心連結 */}
          <Link href={'/member/profile'}>
            {mode === 'text' && (
              <span className={styles.menuMember}>
                <FontAwesomeIcon icon={faUser} />
                &nbsp;會員中心
              </span>
            )}
          </Link>
          {/* 用戶下拉選單 */}
          <Dropdown.Menu
            style={{
              minWidth: '200px',
              border: '1px solid #e0e0e0',
              borderRadius: '5px',
              boxShadow: '0 4px 20px rgba(0, 0, 0, 0.1)',
              padding: '8px 0',
              marginTop: '29px',
              backgroundColor: 'var(--info-50)',
            }}
          >
            {/* 用戶資訊標題 */}
            <Dropdown.Header>
              <strong>{getDisplayName(user)}</strong>
              <br />
              <small className="text-muted">{user.email}</small>
            </Dropdown.Header>

            <Dropdown.Divider />

            {/* 會員功能選單 */}
            <div className={styles['dropdown-item-group']}>
              <Dropdown.Item
                as={Link}
                href="/member/profile"
                className={styles['dropdown-item']}
              >
                <FontAwesomeIcon icon={faUser} className="me-2" />
                會員中心
              </Dropdown.Item>

              <Dropdown.Item
                as={Link}
                href="/member/orders"
                className={styles['dropdown-item']}
              >
                <FontAwesomeIcon icon={faFileText} className="me-2" />
                我的訂單
              </Dropdown.Item>

              <Dropdown.Item
                as={Link}
                href="/member/wishlist"
                className={styles['dropdown-item']}
              >
                <FontAwesomeIcon icon={faHeart} className="me-2" />
                我的收藏
              </Dropdown.Item>

              <Dropdown.Item
                as={Link}
                href="/member/coupons"
                className={styles['dropdown-item']}
              >
                <FontAwesomeIcon icon={faTicket} className="me-2" />
                我的優惠券
              </Dropdown.Item>

              <Dropdown.Divider />

              {/* 登出按鈕 */}
              <Dropdown.Item
                onClick={handleLogout}
                className={`text-muted ${styles['dropdown-item']}`}
                style={{ fontWeight: '500' }}
              >
                <FontAwesomeIcon icon={faSignOutAlt} className="me-2" />
                登出
              </Dropdown.Item>
            </div>
          </Dropdown.Menu>
        </Dropdown>
      </>
    )
  }

  // 用戶未登入：顯示登入/註冊按鈕
  return (
    <>
      <button className={styles.loginBtn} onClick={openAuthModal}>
        {mode === 'text' && <span>登入/註冊</span>}
        {mode === 'auto' && (
          <>
            <span className={styles.loginPc}>登入/註冊</span>
            <span className={styles.loginMobile}>
              <FontAwesomeIcon icon={faUser} />
            </span>
          </>
        )}
      </button>

      {/* 認證模態框 */}
      <AuthModal
        show={showAuthModal}
        onHide={closeAuthModal}
        defaultMode="login"
      />
    </>
  )
}
