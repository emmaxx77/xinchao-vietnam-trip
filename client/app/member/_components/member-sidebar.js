/**
 * 會員中心側邊欄組件 (member-sidebar.js)
 *
 * 功能說明：
 * - 顯示會員基本資料（頭像、暱稱、Email）
 * - 提供會員中心各功能頁面的導航選單
 * - 支援響應式設計，適配不同螢幕尺寸
 * - 分為兩個獨立卡片：會員資料卡 + 功能選單卡
 *
 * 使用方式：
 * <MemberSidebar user={userInfo} activeKey="profile" />
 */
import { useState, useEffect } from 'react'
import { Card, Nav, Image } from 'react-bootstrap'
import styles from './member-sidebar.module.scss'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faCog, // 齒輪圖示 - 帳號設定
  faFileText, // 文件圖示 - 訂單管理
  faHeart, // 愛心圖示 - 我的收藏
  faTicket, // 票券圖示 - 我的優惠券
} from '@fortawesome/free-solid-svg-icons'
import Link from 'next/link'
import { useAuth } from '@/hooks/use-auth'
import MemberAvatarUpload from './member-avatar-upload'

/**
 * 會員中心側邊欄主組件
 * @param {Object} user - 會員資料物件
 * @param {string} user.name - 會員真實姓名
 * @param {string} user.nickname - 會員暱稱
 * @param {string} user.email - 會員 Email
 * @param {string} user.avatar_url - 會員頭像 URL
 * @param {string} activeKey - 當前活躍的導航項目
 */
export default function MemberSidebar({ user, activeKey = 'profile' }) {
  const [isMobile, setIsMobile] = useState(false)

  // 從 AuthContext 取得功能
  const { setUser } = useAuth()

  // 頭像更新callback function
  const handleAvatarUpdate = (updatedUser) => {
    console.log('頭像更新成功，更新本地用戶資料:', updatedUser)
    setUser(updatedUser) // 更新 AuthContext 中的用戶資料
  }

  // 檢測螢幕尺寸
  useEffect(() => {
    const checkIsMobile = () => {
      setIsMobile(window.innerWidth < 768)
    }

    checkIsMobile()
    window.addEventListener('resize', checkIsMobile)

    return () => {
      window.removeEventListener('resize', checkIsMobile)
    }
  }, [])

  return (
    <div className="d-flex flex-column gap-3">
      {/* ========== 會員資料卡片 ========== */}
      <Card className={styles.headsec}>
        <Card.Body className={styles.headname}>
          {/* 會員頭像 */}
          <div className="mb-3">
            {/* 頭像上傳區域 */}
            {user ? (
              <MemberAvatarUpload
                user={user}
                onAvatarUpdate={handleAvatarUpdate}
              />
            ) : (
              <Image
                src={'/user-img/avatar1.jpg'} // 如果沒有自定義頭像，使用預設頭像
                alt="會員頭像"
                roundedCircle // Bootstrap 圓形樣式
                width={120}
                height={120}
                className="border" // 添加邊框
              />
            )}
          </div>

          {/* 會員顯示名稱 */}
          {/* 優先顯示暱稱，其次是真實姓名，最後是預設文字 */}
          <h5 className={styles.name}>
            {user?.nickname || user?.name || '會員'}
          </h5>

          {/* 會員 Email */}
          <p className={styles.mail}>{user?.email}</p>
        </Card.Body>
      </Card>

      {/* ========== 功能選單卡片 ========== */}
      {isMobile ? (
        ''
      ) : (
        <Card>
          <Card.Body className={styles.itemGroup}>
            {' '}
            <Nav variant="pills" className="flex-column" activeKey={activeKey}>
              {/* 帳號設定 */}
              <Nav.Item className={`${styles.item} ${styles.btline}`}>
                <Nav.Link
                  as={Link} // 使用 Next.js Link 組件進行路由
                  href="/member/profile"
                  eventKey="profile"
                  className="d-flex align-items-center px-3 py-2 border-0 rounded-0"
                >
                  <FontAwesomeIcon icon={faCog} className="me-2" />
                  帳號設定
                </Nav.Link>
              </Nav.Item>

              {/* 訂單管理 */}
              <Nav.Item className={styles.item}>
                <Nav.Link
                  as={Link}
                  href="/member/orders"
                  eventKey="orders"
                  className="d-flex align-items-center px-3 py-2 border-0 rounded-0"
                >
                  <FontAwesomeIcon icon={faFileText} className="me-2" />
                  訂單管理
                </Nav.Link>
              </Nav.Item>

              {/* 我的收藏 */}
              <Nav.Item className={`${styles.item} ${styles.btline}`}>
                <Nav.Link
                  as={Link}
                  href="/member/wishlist"
                  eventKey="wishlist"
                  className="d-flex align-items-center px-3 py-2 border-0 rounded-0"
                >
                  <FontAwesomeIcon icon={faHeart} className="me-2" />
                  我的收藏
                </Nav.Link>
              </Nav.Item>

              {/* 我的優惠券 */}
              <Nav.Item className={styles.item}>
                <Nav.Link
                  as={Link}
                  href="/member/coupons"
                  eventKey="coupons"
                  className="d-flex align-items-center px-3 py-2 border-0 rounded-0"
                >
                  <FontAwesomeIcon icon={faTicket} className="me-2" />
                  我的優惠券
                </Nav.Link>
              </Nav.Item>
            </Nav>
          </Card.Body>
        </Card>
      )}
    </div>
  )
}
