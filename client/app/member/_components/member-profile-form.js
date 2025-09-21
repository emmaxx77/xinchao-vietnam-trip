/**
 * 會員資料表單組件 (member-profile-form.js)
 *
 * 功能說明：
 * - 提供會員基本資料編輯功能
 * - 支援密碼修改功能
 * - 分頁式介面：基本資料 + 修改密碼
 * - 表單驗證與資料處理
 * - 響應式設計適配不同螢幕尺寸
 *
 * 新增功能：
 * - 整合 useAuth hook 的 updateProfile 功能
 * - 添加實際的提交狀態管理
 * - 錯誤處理和成功提示
 *
 * 使用方式：
 * <MemberProfileForm user={userInfo} />
 */

import { useState, useEffect } from 'react'
import {
  Card,
  Form,
  Button,
  Row,
  Col,
  Nav,
  Alert,
  Spinner,
} from 'react-bootstrap'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faPhone,
  faEye,
  faEyeSlash,
  faLock,
} from '@fortawesome/free-solid-svg-icons'
import { useAuth } from '@/hooks/use-auth'
import { useRouter } from 'next/navigation'
import MemberAvatarUpload from './member-avatar-upload'
import styles from './member-profile-form.module.scss'

/**
 * 會員資料表單主組件
 * @param {Object} user - 會員資料物件
 * @param {string} user.name - 會員真實姓名
 * @param {string} user.nickname - 會員暱稱
 * @param {string} user.email - 會員 Email（不可修改）
 * @param {string} user.phone - 會員電話
 * @param {string} user.gender - 會員性別
 * @param {string} user.birthday - 會員生日 (YYYY-MM-DD)
 * @param {string} user.address - 會員地址
 */
export default function MemberProfileForm({ user }) {
  // 從 AuthContext 取得功能
  const { updateProfile, setUser } = useAuth()

  // ========== 狀態管理 ==========

  // 當前活躍的分頁 ('basic' | 'password')
  const [activeTab, setActiveTab] = useState('basic')

  // 基本資料表單狀態
  const [formData, setFormData] = useState({
    name: user?.name || '', // 真實姓名
    nickname: user?.nickname || '', // 暱稱
    gender: user?.gender || '', // 性別
    birthday: user?.birthday || '', // 出生日期
    phone: user?.phone || '', // 聯絡電話
    email: user?.email || '', // Email（只讀）
    address: user?.address || '', // 地址
  })

  // 防止重複提交表單
  const [isSubmitting, setIsSubmitting] = useState(false)

  // 提示Info
  const [alert, setAlert] = useState({ show: false, type: '', message: '' })

  // 更新 useEffect，添加更多test信息(debug用)
  useEffect(() => {
    if (user) {
      const userData = user
      console.log('useEffect 觸發，用戶資料:', userData)
      console.log('birthday 原始值:', userData.birthday)

      const formattedBirthday = formatDateForInput(userData.birthday)
      console.log('birthday 格式化結果:', formattedBirthday)

      setFormData({
        name: userData.name || '',
        nickname: userData.nickname || '',
        gender: userData.gender || '',
        birthday: formattedBirthday, // 使用格式化函數
        phone: userData.phone || '',
        email: userData.email || '',
        address: userData.address || '',
      })
    }
  }, [user])

  // ========== 事件處理函數 ==========

  // 頭像更新callback function
  const handleAvatarUpdate = (updatedUser) => {
    console.log('頭像更新成功，更新本地用戶資料:', updatedUser)
    setUser(updatedUser) // 更新 AuthContext 中的用戶資料
  }

  /**
   * 處理表單輸入變更
   * @param {Event} e - 輸入事件物件
   */
  const handleInputChange = (e) => {
    const { name, value } = e.target

    // 處理日期輸入，確保格式正確
    if (name === 'birthday') {
      console.log('🔍 日期輸入變更:', value)
      // HTML5 date input 已經保證是 YYYY-MM-DD 格式，直接使用
      setFormData((prev) => ({ ...prev, [name]: value }))
      return
    }

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  /**
   * 處理基本資料表單提交
   * @param {Event} e - 表單提交事件
   */
  const handleSubmit = async (e) => {
    e.preventDefault()

    if (isSubmitting) return
    setIsSubmitting(true)

    // debug用
    console.log('提交表單資料:', formData)
    console.log('提交的birthday:', formData.birthday)

    try {
      // 確保提交的日期格式正確
      const submitData = {
        ...formData,
        birthday: formData.birthday || null, // 如果為空字符串，轉為 null
      }

      // debug用
      console.log('🔍 實際提交資料:', submitData)

      // 呼叫 updateProfile API
      const result = await updateProfile(formData)

      if (result.success) {
        showAlert('success', result.message || '資料更新成功！')

        // 更新成功後，同步最新資料
        if (result.user && result.user.birthday) {
          const newBirthday = formatDateForInput(result.user.birthday)
          console.log(
            '🔍 更新後同步birthday:',
            result.user.birthday,
            '->',
            newBirthday
          )
          setFormData((prev) => ({
            ...prev,
            birthday: newBirthday,
          }))
        }
      } else {
        showAlert('danger', result.message || '更新失敗，請稍後再試')
      }
    } catch (error) {
      console.error('更新個人資料錯誤:', error)
      showAlert('danger', '網路錯誤，請稍後再試')
    } finally {
      setIsSubmitting(false)
    }
  }

  /**
   * 前端安全的日期格式化 - 避免時區轉換
   * @param {string|Date} dateValue - 輸入的日期值
   * @returns {string} - YYYY-MM-DD 格式的日期字符串
   */
  const formatDateForInput = (dateValue) => {
    if (!dateValue) return ''

    console.log('formatDateForInput 收到:', dateValue, typeof dateValue)

    // 如果已經是 YYYY-MM-DD 格式，直接返回
    if (
      typeof dateValue === 'string' &&
      /^\d{4}-\d{2}-\d{2}$/.test(dateValue)
    ) {
      console.log('✅ 已是正確格式:', dateValue)
      return dateValue
    }

    // 如果是 ISO 字符串，提取日期部分（避免時區轉換）
    if (typeof dateValue === 'string' && dateValue.includes('T')) {
      const datePart = dateValue.split('T')[0]
      if (/^\d{4}-\d{2}-\d{2}$/.test(datePart)) {
        console.log('✅ 從ISO字符串提取:', dateValue, '->', datePart)
        return datePart
      }
    }

    try {
      // 嘗試轉換為 Date 對象
      const date = new Date(dateValue)

      // 檢查是否為有效日期
      if (isNaN(date.getTime())) {
        console.log('無效日期:', dateValue)
        return ''
      }

      // 使用本地時間轉換（避免UTC時區問題）
      const year = date.getFullYear()
      const month = String(date.getMonth() + 1).padStart(2, '0')
      const day = String(date.getDate()).padStart(2, '0')

      const formatted = `${year}-${month}-${day}`
      console.log('local-time格式化完成:', dateValue, '->', formatted)
      return formatted
    } catch (error) {
      console.error('日期格式化錯誤:', error, '原始值:', dateValue)
      return ''
    }
  }

  // ========== 輔助函數 ==========

  // Show Alert Info Function
  const showAlert = (type, message, duration = 3000) => {
    setAlert({ show: true, type, message })
    if (duration > 0) {
      setTimeout(
        () => setAlert({ show: false, type: '', message: '' }),
        duration
      )
    }
  }

  // ========== 渲染組件 ==========
  return (
    <div className={styles.container}>
      {/* 卡片標題 */}
      <div className={styles.header}>
        <h4 className={styles.title}>帳號設定</h4>
      </div>

      {/* ========== 分頁導航區域 ========== */}
      <div className={styles.navContainer}>
        {/* 基本資料分頁 */}
        <Nav.Link
          active={activeTab === 'basic'}
          onClick={() => setActiveTab('basic')}
          className={`${styles.navItem} ${activeTab === 'basic' ? styles.navItemAct : ''}`}
        >
          基本資料
        </Nav.Link>

        {/* 密碼設定分頁（根據用戶類型顯示不同標題）*/}
        <Nav.Link
          active={activeTab === 'password'}
          onClick={() => {
            setActiveTab('password')
            // Debug: 檢查條件判斷
            console.log('🔍 分頁標籤 Debug:')
            console.log('user:', user)
            console.log('user.firebase_uid:', user?.firebase_uid)
            console.log('user.password:', user?.password)
            console.log('password 是否為 null:', !user?.password)
            console.log(
              '條件判斷結果:',
              user && user.firebase_uid && !user.password
            )
          }}
          className={`${styles.navItem} ${activeTab === 'password' ? styles.navItemAct : ''}`}
        >
          {user && user.firebase_uid && !user.password
            ? '設定密碼'
            : '修改密碼'}
        </Nav.Link>
      </div>

      <Card.Body className="p-4">
        {/* ========== 訊息提示 ========== */}
        {alert.show && (
          <Alert variant={alert.type} className="mb-3">
            {alert.message}
          </Alert>
        )}

        {/* ========== 基本資料分頁內容 ========== */}
        {activeTab === 'basic' && (
          <div className={styles.Form}>
            <Form onSubmit={handleSubmit}>
              <Row>
                {/* ========== 第一列：姓名、暱稱、性別 ========== */}
                <Col md={4}>
                  <Form.Group className="mb-3">
                    <Form.Label className={styles.FormLabel}>姓名</Form.Label>
                    <Form.Control
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      placeholder="請輸入姓名"
                      disabled={isSubmitting}
                      className={styles.CtrlPlaceholder}
                    />
                  </Form.Group>
                </Col>

                <Col md={4}>
                  <Form.Group className="mb-3">
                    <Form.Label className={styles.FormLabel}>暱稱</Form.Label>
                    <Form.Control
                      type="text"
                      name="nickname"
                      value={formData.nickname}
                      onChange={handleInputChange}
                      placeholder="請輸入暱稱"
                      disabled={isSubmitting}
                      className={styles.CtrlPlaceholder}
                    />
                  </Form.Group>
                </Col>

                <Col md={4}>
                  <Form.Group className="mb-3">
                    <Form.Label className={styles.FormLabel}>性別</Form.Label>
                    <Form.Select
                      name="gender"
                      value={formData.gender}
                      onChange={handleInputChange}
                      disabled={isSubmitting}
                    >
                      <option value="">請選擇</option>
                      <option value="男性">男性</option>
                      <option value="女性">女性</option>
                      <option value="其他">其他</option>
                    </Form.Select>
                  </Form.Group>
                </Col>
              </Row>

              <Row>
                {/* ========== 第二列：生日、電話 ========== */}
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label className={styles.FormLabel}>
                      出生日期
                    </Form.Label>
                    <Form.Control
                      type="date"
                      name="birthday"
                      value={formData.birthday}
                      onChange={handleInputChange}
                      disabled={isSubmitting}
                    />
                  </Form.Group>
                </Col>

                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label className={styles.FormLabel}>
                      聯絡電話
                    </Form.Label>
                    <div className="input-group">
                      {/* 電話圖示 */}
                      <span className="input-group-text">
                        <FontAwesomeIcon icon={faPhone} />
                      </span>
                      <Form.Control
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleInputChange}
                        placeholder="0912345678"
                        disabled={isSubmitting}
                        className={styles.CtrlPlaceholder}
                      />
                    </div>
                  </Form.Group>
                </Col>
              </Row>

              {/* ========== 第三列：Email（全寬，只讀） ========== */}
              <Form.Group className="mb-3">
                <Form.Label className={styles.FormLabel}>
                  聯絡 E-mail
                </Form.Label>
                <Form.Control
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  readOnly // 設為只讀，不允許修改
                  className="bg-light" // 背景色提示為只讀狀態
                  disabled={isSubmitting}
                />
                <Form.Text className="text-muted">
                  Email 不可修改，如需變更請聯絡客服
                </Form.Text>
              </Form.Group>

              {/* ========== 第四列：地址（全寬） ========== */}
              <Form.Group className="mb-4">
                <Form.Label className={styles.FormLabel}>地址</Form.Label>
                <Form.Control
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                  placeholder="請輸入地址"
                  disabled={isSubmitting}
                  className={styles.CtrlPlaceholder}
                />
              </Form.Group>

              {/* ========== 儲存按鈕 ========== */}
              <div className="text-end">
                <Button
                  type="submit"
                  size="lg"
                  className="px-4 py-2 fs-6"
                  style={{
                    backgroundColor: '#D06224', // 網站主題色
                    borderColor: '#D06224',
                    borderRadius: '100px', // 圓角按鈕
                  }}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <Spinner
                        as="span"
                        animation="border"
                        size="sm"
                        role="status"
                        aria-hidden="true"
                        className="me-2"
                      />
                      儲存中...
                    </>
                  ) : (
                    '儲存'
                  )}
                </Button>
              </div>
            </Form>
          </div>
        )}

        {/* ========== 密碼修改分頁內容 ========== */}
        {activeTab === 'password' && <PasswordChangeForm />}
      </Card.Body>
    </div>
  )
}

/**
 * 密碼修改表單組件
 *
 * 功能說明：
 * - 提供密碼修改功能
 * - 包含目前密碼、新密碼、確認密碼欄位
 * - 表單驗證（密碼一致性、長度檢查）
 * - 安全的密碼更新流程
 */
function PasswordChangeForm() {
  // 從 AuthContext 獲取密碼功能和用戶狀態
  const { user, changePassword, setPassword, isGoogleOnlyUser } = useAuth()
  const router = useRouter()

  // 判斷是否為 Google 專用用戶（需要首次設定密碼）
  const isGoogleOnly = isGoogleOnlyUser()

  // 使用 useEffect 來監聽用戶狀態變化
  useEffect(() => {
    if (user) {
      console.log('🔍 PasswordChangeForm Debug:')
      console.log('用戶資料更新:', user)
      console.log('firebase_uid:', user?.firebase_uid)
      console.log('password:', user?.password)
      console.log('password type:', typeof user?.password)
      console.log('isGoogleOnly 結果:', isGoogleOnly)
    }
  }, [user, isGoogleOnly]) // 監聽 user 和 isGoogleOnly 變化

  // ========== 狀態管理 ==========

  // 密碼表單資料（根據用戶類型動態調整）
  const [passwordData, setPasswordData] = useState({
    currentPassword: '', // 目前密碼（Google 用戶不需要）
    newPassword: '', // 新密碼
    confirmPassword: '', // 確認新密碼
  })

  // 密碼顯示/隱藏控制
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  })

  // 防止重複提交表單
  const [isSubmitting, setIsSubmitting] = useState(false)

  // 提示Info
  const [alert, setAlert] = useState({ show: false, type: '', message: '' })

  // ========== 事件處理函數 ==========

  /**
   * 處理密碼欄位輸入變更
   * @param {Event} e - 輸入事件物件
   */
  const handlePasswordChange = (e) => {
    const { name, value } = e.target
    setPasswordData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  /**
   * 切換密碼顯示/隱藏
   */
  const togglePasswordVisibility = (field) => {
    setShowPasswords((prev) => ({
      ...prev,
      [field]: !prev[field],
    }))
  }

  /**
   * 處理密碼修改表單提交
   * @param {Event} e - 表單提交事件
   */
  const handlePasswordSubmit = async (e) => {
    e.preventDefault()

    if (isSubmitting) return
    setIsSubmitting(true)

    console.log('提交密碼修改表單')

    try {
      // Google 專用用戶：首次設定密碼
      if (isGoogleOnly) {
        // 前端驗證（不需要目前密碼）
        if (!passwordData.newPassword || !passwordData.confirmPassword) {
          showAlert('danger', '請填寫完整的密碼資訊')
          return
        }

        // 密碼一致性驗證
        if (passwordData.newPassword !== passwordData.confirmPassword) {
          showAlert('danger', '密碼與確認密碼不一致')
          return
        }

        // 新密碼長度驗證
        if (passwordData.newPassword.length < 6) {
          showAlert('danger', '密碼至少需要 6 個字元')
          return
        }

        // 呼叫設定密碼 API
        const result = await setPassword(
          passwordData.newPassword,
          passwordData.confirmPassword
        )

        if (result.success) {
          showAlert('success', result.message, 1500)

          // 清空表單
          setPasswordData({
            currentPassword: '',
            newPassword: '',
            confirmPassword: '',
          })

          // 如果需要重新登入，3秒後導向首頁
          if (result.requireRelogin) {
            setTimeout(() => {
              router.push('/')
            }, 1500)
          }
        } else {
          showAlert('danger', result.message)
        }
      } else {
        // 傳統用戶：修改密碼
        // 前端驗證
        if (
          !passwordData.currentPassword ||
          !passwordData.newPassword ||
          !passwordData.confirmPassword
        ) {
          showAlert('danger', '請填寫完整的密碼資訊')
          return
        }

        // 密碼一致性驗證
        if (passwordData.newPassword !== passwordData.confirmPassword) {
          showAlert('danger', '新密碼與確認密碼不一致')
          return
        }

        // 新密碼長度驗證
        if (passwordData.newPassword.length < 6) {
          showAlert('danger', '新密碼至少需要 6 個字元')
          return
        }

        // 檢查新密碼是否與目前密碼相同
        if (passwordData.currentPassword === passwordData.newPassword) {
          showAlert('danger', '新密碼不能與目前密碼相同')
          return
        }

        // 呼叫修改密碼 API
        const result = await changePassword(
          passwordData.currentPassword,
          passwordData.newPassword
        )

        if (result.success) {
          showAlert('success', result.message, 3000)

          // 清空表單
          setPasswordData({
            currentPassword: '',
            newPassword: '',
            confirmPassword: '',
          })

          // 如果需要重新登入，3秒後導向首頁
          if (result.requireRelogin) {
            setTimeout(() => {
              router.push('/')
            }, 3000)
          }
        } else {
          showAlert('danger', result.message)
        }
      }
    } catch (error) {
      console.error('修改密碼錯誤:', error)
      showAlert('danger', '修改密碼失敗，請稍後再試')
    } finally {
      setIsSubmitting(false)
    }
  }

  // ========== 輔助函數 ==========

  // Show Alert Info Function
  const showAlert = (type, message, duration = 3000) => {
    setAlert({ show: true, type, message })
    if (duration > 0) {
      setTimeout(
        () => setAlert({ show: false, type: '', message: '' }),
        duration
      )
    }
  }

  // ========== 渲染組件 ==========

  return (
    <Form onSubmit={handlePasswordSubmit}>
      <Row>
        <Col md={12}>
          {/* ========== 訊息提示 ========== */}
          {alert.show && (
            <Alert variant={alert.type} className="mb-3">
              {alert.message}
            </Alert>
          )}
          <div className={styles.Form}>
            {/* Google 用戶顯示說明文字 */}
            {isGoogleOnly && (
              <Alert variant="info" className="mb-3">
                <FontAwesomeIcon icon={faLock} className="me-2" />
                您目前使用 Google 登入，可以設定傳統密碼來支援雙重登入方式
              </Alert>
            )}

            {/* 目前密碼輸入欄位（僅傳統用戶顯示）*/}
            {!isGoogleOnly && (
              <Form.Group className="mb-3">
                <Form.Label className={styles.FormLabel}>目前密碼</Form.Label>
                <Form.Control
                  type="password"
                  name="currentPassword"
                  value={passwordData.currentPassword}
                  onChange={handlePasswordChange}
                  placeholder="請輸入目前密碼"
                  required
                  className={styles.CtrlPlaceholder}
                />
              </Form.Group>
            )}

            {/* 新密碼輸入欄位 */}
            <Form.Group className="mb-3">
              <Form.Label className={styles.FormLabel}>新密碼</Form.Label>
              <Form.Control
                type="password"
                name="newPassword"
                value={passwordData.newPassword}
                onChange={handlePasswordChange}
                placeholder="請輸入新密碼"
                required
                minLength={6} // 最少 6 個字元
                className={styles.CtrlPlaceholder}
              />
              <Form.Text className="text-muted">
                密碼至少需要 6 個字元
              </Form.Text>
            </Form.Group>

            {/* 確認新密碼輸入欄位 */}
            <Form.Group className="mb-4">
              <Form.Label className={styles.FormLabel}>確認新密碼</Form.Label>
              <Form.Control
                type="password"
                name="confirmPassword"
                value={passwordData.confirmPassword}
                onChange={handlePasswordChange}
                placeholder="請再次輸入新密碼"
                required
                className={styles.CtrlPlaceholder}
              />
            </Form.Group>

            {/* ========== 密碼設定/修改按鈕 ========== */}
            <div className="text-end">
              <Button
                type="submit"
                size="lg"
                className="px-4 py-2 fs-6"
                style={{
                  backgroundColor: '#D06224', // 網站主題色
                  borderColor: '#D06224',
                  borderRadius: '100px', // 圓角按鈕
                }}
                disabled={isSubmitting}
              >
                {isSubmitting
                  ? isGoogleOnly
                    ? '設定中...'
                    : '修改中...'
                  : isGoogleOnly
                    ? '設定密碼'
                    : '修改'}
              </Button>
            </div>
          </div>
        </Col>
      </Row>
    </Form>
  )
}
