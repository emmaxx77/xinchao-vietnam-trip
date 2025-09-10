/**
 * 認證模態框組件 (auth-modal.js) - 已整合 use-auth hooks
 *
 * 功能說明：
 * - 統一處理登入、註冊、忘記密碼功能
 * - 三種模式可以自由切換
 * - 包含表單驗證和錯誤處理
 * - 支援密碼顯示/隱藏切換
 * - 整合 use-auth hooks 進行 API 調用
 *
 * 使用方式：
 * <AuthModal show={showModal} onHide={closeModal} defaultMode="login" />
 */

import { useAuth } from '@/hooks/use-auth'
import { useState } from 'react'
import { Modal, Button, Form, Alert, Spinner } from 'react-bootstrap'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faLock, // 鎖頭圖示
} from '@fortawesome/free-solid-svg-icons'
import {
  faEye, // 顯示密碼圖示
  faEyeSlash, // 隱藏密碼圖示
  faUser, // 用戶圖示
  faEnvelope, // 信封圖示
  faFaceSmile, // 暱稱圖示
} from '@fortawesome/free-regular-svg-icons'
import {
  faGoogle, // Google 圖示
} from '@fortawesome/free-brands-svg-icons'
import styles from './auth-modal.module.scss'

/**
 * 認證模態框主組件
 * @param {boolean} show - 控制模態框顯示/隱藏
 * @param {function} onHide - 關閉模態框的回調函數
 * @param {string} defaultMode - 預設模式 ('login', 'register', 'forgot')
 */
export default function AuthModal({ show, onHide, defaultMode = 'login' }) {
  // ========== Hooks ==========
  const {
    login,
    loginWithGoogle,
    register,
    forgotPassword,
    isAdmin,
    getDisplayName,
    redirectAfterLogin,
    setUser,
  } = useAuth()

  // ========== 狀態管理 ==========

  // 當前活躍的模式（登入、註冊、忘記密碼）
  const [activeMode, setActiveMode] = useState(defaultMode)

  // 提交狀態（防止重複提交）
  const [isSubmitting, setIsSubmitting] = useState(false)

  // 密碼顯示/隱藏控制
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  // 訊息提示狀態
  const [alert, setAlert] = useState({
    show: false, // 是否顯示訊息
    type: '', // 訊息類型 (success, danger, warning, info)
    message: '', // 訊息內容
  })

  // 登入表單資料
  const [loginData, setLoginData] = useState({
    email: '',
    password: '',
  })

  // 註冊表單資料
  const [registerData, setRegisterData] = useState({
    name: '', // 真實姓名
    email: '', // Email 地址
    password: '', // 密碼
    confirmPassword: '', // 確認密碼
    nickname: '', // 暱稱（選填）
  })

  // 忘記密碼表單資料
  const [forgotData, setForgotData] = useState({
    email: '',
  })

  // ========== 輔助函數 ==========

  /**
   * 重置所有表單資料
   * 在關閉模態框時調用，確保下次打開時是乾淨的狀態
   */
  const resetForms = () => {
    setLoginData({ email: '', password: '' })
    setRegisterData({
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
      nickname: '',
    })
    setForgotData({ email: '' })
    setAlert({ show: false, type: '', message: '' })
    setShowPassword(false)
    setShowConfirmPassword(false)
    setIsSubmitting(false)
  }

  /**
   * 關閉模態框處理函數
   * 重置表單並調用父組件的 onHide 回調
   */
  const handleClose = () => {
    resetForms()
    onHide()
  }

  /**
   * 切換模式（登入、註冊、忘記密碼）
   * @param {string} mode - 要切換到的模式
   */
  const switchMode = (mode) => {
    setActiveMode(mode)
    // 切換模式時清除訊息提示
    setAlert({ show: false, type: '', message: '' })
    setIsSubmitting(false)
  }

  /**
   * 顯示訊息提示
   * @param {string} type - 訊息類型 (success, danger, warning, info)
   * @param {string} message - 訊息內容
   * @param {number} duration - 顯示時間（毫秒），0 表示不自動隱藏
   */
  const showAlert = (type, message, duration = 3000) => {
    setAlert({ show: true, type, message })
    if (duration > 0) {
      setTimeout(
        () => setAlert({ show: false, type: '', message: '' }),
        duration
      )
    }
  }

  // ========== 表單處理函數 ==========

  /**
   * 處理 Google 登入
   */
  const handleGoogleLogin = async () => {
    if (isSubmitting) return
    setIsSubmitting(true)

    console.log('開始 Google 登入')

    try {
      const result = await loginWithGoogle()

      if (result.success) {
        console.log('Google 登入成功')
        const displayName = getDisplayName(result.user)
        const isAdminUser = isAdmin(result.user)
        const welcomeMessage = isAdminUser
          ? `歡迎回來，管理員 ${displayName}! 即將導向後台管理...`
          : `歡迎回來，${displayName}! 即將導向會員中心...`

        showAlert('success', welcomeMessage, 2500)

        setTimeout(() => {
          setUser(result.user)
          handleClose()
          redirectAfterLogin(result.user)
        }, 2000)
      } else {
        showAlert('danger', result.message)
        setIsSubmitting(false)
      }
    } catch (error) {
      console.error('Google 登入過程中發生錯誤:', error)
      showAlert('danger', 'Google 登入過程中發生錯誤，請稍後再試')
      setIsSubmitting(false)
    }
  }

  /**
   * 處理登入表單提交
   * @param {Event} e - 表單提交事件
   */
  const handleLogin = async (e) => {
    e.preventDefault()

    if (isSubmitting) return
    setIsSubmitting(true)

    console.log('登入資料:', loginData)

    // 基本驗證
    if (!loginData.email || !loginData.password) {
      showAlert('danger', '請填寫完整的登入資訊')
      setIsSubmitting(false)
      return
    }

    try {
      // 呼叫API
      const result = await login(loginData.email, loginData.password)

      // bug 待解決
      if (result.success) {
        console.log('登入成功，準備顯示訊息')
        // 根據用戶角色顯示不同歡迎訊息
        const tk = result.token || result.data?.token
        if (tk) localStorage.setItem('token', tk)
        const displayName = getDisplayName(result.user)
        const isAdminUser = isAdmin(result.user)
        const welcomeMessage = isAdminUser
          ? `歡迎回來，管理員 ${displayName}!即將導向後台管理...`
          : `歡迎回來，${displayName}!即將導向會員中心...`

        showAlert('success', welcomeMessage, 2500) // 訊息顯示 2.5 秒
        // showAlert('success', result.message, 2000)

        // 登入後，在登出會直接開啟modal，是否就代表在之前送出表單之前的狀態就還存在(開啟modal)
        // 這就代表我對react背後的機制我不是很明瞭
        // handleClose()

        setTimeout(() => {
          setUser(result.user)
          handleClose()
          redirectAfterLogin(result.user)
        }, 2000)

        // 3秒後自動關閉Modal（確保訊息顯示完成後再關閉）
        // setTimeout(() => {
        //   // handleClose()
        // }, 2000)
      } else {
        showAlert('danger', result.message)
        setIsSubmitting(false)
      }
    } catch (error) {
      showAlert('danger', '登入過程中發生錯誤，請稍後再試')
      setIsSubmitting(false)
    }
  }

  /**
   * 處理註冊表單提交
   * @param {Event} e - 表單提交事件
   */
  const handleRegister = async (e) => {
    e.preventDefault()

    if (isSubmitting) return
    setIsSubmitting(true)

    console.log('註冊資料:', registerData)

    // 密碼一致性驗證
    if (registerData.password !== registerData.confirmPassword) {
      showAlert('danger', '密碼與確認密碼不一致')
      setIsSubmitting(false)
      return
    }

    // 密碼長度驗證
    if (registerData.password.length < 6) {
      showAlert('danger', '密碼至少需要 6 個字元')
      setIsSubmitting(false)
      return
    }

    // 必填欄位驗證
    if (!registerData.name || !registerData.email || !registerData.password) {
      showAlert('danger', '請填寫完整的註冊資訊')
      setIsSubmitting(false)
      return
    }

    // Email 格式基本驗證
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(registerData.email)) {
      showAlert('danger', '請輸入正確的 Email 格式')
      setIsSubmitting(false)
      return
    }

    try {
      const result = await register(registerData)

      if (result.success) {
        showAlert('success', result.message, 2000)
        setTimeout(() => {
          switchMode('login') // 註冊成功後切換到登入modal
        }, 2000)
      } else {
        showAlert('danger', result.message)
        setIsSubmitting(false)
      }
    } catch (error) {
      showAlert('danger', '註冊過程中發生錯誤，請稍後再試')
      setIsSubmitting(false)
    }
  }

  /**
   * 處理忘記密碼表單提交
   * @param {Event} e - 表單提交事件
   */
  const handleForgotPassword = async (e) => {
    e.preventDefault()

    if (isSubmitting) return
    setIsSubmitting(true)

    console.log('忘記密碼:', forgotData)

    // Email 驗證
    if (!forgotData.email) {
      showAlert('danger', '請輸入您的 Email 地址')
      setIsSubmitting(false)
      return
    }

    // Email 格式基本驗證
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(forgotData.email)) {
      showAlert('danger', '請輸入正確的 Email 格式')
      setIsSubmitting(false)
      return
    }

    try {
      const result = await forgotPassword(forgotData.email)

      if (result.success) {
        showAlert('success', result.message, 2000)
        setTimeout(() => {
          handleClose()
        }, 2000)
      } else {
        showAlert('danger', result.message)
        setIsSubmitting(false)
      }
    } catch (error) {
      showAlert('danger', '發送重設連結時發生錯誤，請稍後再試')
      setIsSubmitting(false)
    }
  }

  // ========== 渲染組件 ==========

  return (
    <Modal show={show} onHide={handleClose} centered size="md">
      {/* 模態框標題 */}
      <Modal.Header className="border-0 pb-0">
        <Modal.Title className={styles.modalTitle}>
          {activeMode === 'login' && '會員登入'}
          {activeMode === 'register' && '註冊新帳號'}
          {activeMode === 'forgot' && '忘記密碼'}
        </Modal.Title>
      </Modal.Header>

      <Modal.Body className="px-4 pt-4 pb-5">
        {/* 訊息提示區域 */}
        {alert.show && (
          <Alert variant={alert.type} className="mb-3">
            {alert.message}
          </Alert>
        )}

        {/* ========== 登入表單 ========== */}
        {activeMode === 'login' && (
          <Form onSubmit={handleLogin}>
            <div className={styles.colorSec}>
              {/* Email 輸入欄位 */}
              <Form.Group className={styles.formGroup}>
                <div className="input-group">
                  <span className={styles['input-group-text']}>
                    <FontAwesomeIcon icon={faEnvelope} /> &nbsp;Email：
                  </span>
                  <Form.Control
                    type="email"
                    placeholder=""
                    value={loginData.email}
                    onChange={(e) =>
                      setLoginData({ ...loginData, email: e.target.value })
                    }
                    required
                    disabled={isSubmitting}
                    className={styles.formControl}
                  />
                </div>
              </Form.Group>

              {/* 密碼輸入欄位 */}
              <Form.Group className={styles.formGroup}>
                <div className="input-group">
                  <span className={styles['input-group-text']}>
                    <FontAwesomeIcon icon={faLock} /> &nbsp;密碼：
                  </span>
                  <Form.Control
                    type={showPassword ? 'text' : 'password'}
                    placeholder=""
                    value={loginData.password}
                    onChange={(e) =>
                      setLoginData({ ...loginData, password: e.target.value })
                    }
                    required
                    disabled={isSubmitting}
                    className={styles.formControl}
                  />
                  {/* 密碼顯示/隱藏切換按鈕 */}
                  <Button
                    variant="outline-secondary"
                    onClick={() => setShowPassword(!showPassword)}
                    disabled={isSubmitting}
                    className={styles.formBtn}
                  >
                    <FontAwesomeIcon
                      icon={showPassword ? faEyeSlash : faEye}
                      className={styles.faEye}
                    />
                  </Button>
                </div>
              </Form.Group>
            </div>

            {/* 登入按鈕 */}
            <div className="d-grid gap-2 mb-3">
              <Button
                type="submit"
                className={styles.loginBtn}
                size="lg"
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
                    登入中...
                  </>
                ) : (
                  '登入'
                )}
              </Button>
            </div>

            {/* Google 登入按鈕 */}
            <div className="d-grid gap-2 mb-3">
              <Button
                type="button"
                variant="outline-danger"
                size="lg"
                onClick={handleGoogleLogin}
                disabled={isSubmitting}
                className={styles.googleBTN}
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
                    Google 登入中...
                  </>
                ) : (
                  <>
                    <FontAwesomeIcon icon={faGoogle} className="me-2" />
                    使用 Google 登入
                  </>
                )}
              </Button>
            </div>

            {/* 切換連結 */}
            <div className="text-center">
              <button
                type="button"
                className="btn btn-link p-0 text-decoration-none"
                onClick={() => switchMode('forgot')}
                disabled={isSubmitting}
              >
                忘記密碼？
              </button>
              <span className="mx-2">|</span>
              <button
                type="button"
                className="btn btn-link p-0 text-decoration-none"
                onClick={() => switchMode('register')}
                disabled={isSubmitting}
              >
                立即註冊
              </button>
            </div>
          </Form>
        )}

        {/* ========== 註冊表單 ========== */}
        {activeMode === 'register' && (
          <Form onSubmit={handleRegister}>
            <div className={styles.colorSec}>
              {/* 姓名輸入欄位 */}
              <Form.Group className={styles.formGroup}>
                <div className="input-group">
                  <span className={styles['input-group-text']}>
                    <FontAwesomeIcon icon={faUser} />
                    &nbsp;姓名*：
                  </span>
                  <Form.Control
                    type="text"
                    placeholder=""
                    value={registerData.name}
                    onChange={(e) =>
                      setRegisterData({ ...registerData, name: e.target.value })
                    }
                    required
                    disabled={isSubmitting}
                    className={styles.formControl}
                  />
                </div>
              </Form.Group>

              {/* 暱稱輸入欄位（選填） */}
              <Form.Group className={styles.formGroup}>
                <div className="input-group">
                  <span className={styles['input-group-text']}>
                    <FontAwesomeIcon icon={faFaceSmile} />
                    &nbsp;暱稱：
                  </span>
                  <Form.Control
                    type="text"
                    placeholder="(選填)"
                    value={registerData.nickname}
                    onChange={(e) =>
                      setRegisterData({
                        ...registerData,
                        nickname: e.target.value,
                      })
                    }
                    disabled={isSubmitting}
                    className={styles.formControl}
                  />
                </div>
              </Form.Group>

              {/* Email 輸入欄位 */}
              <Form.Group className={styles.formGroup}>
                <div className="input-group">
                  <span className={styles['input-group-text']}>
                    <FontAwesomeIcon icon={faEnvelope} />
                    &nbsp;Email*：
                  </span>
                  <Form.Control
                    type="email"
                    placeholder=""
                    value={registerData.email}
                    onChange={(e) =>
                      setRegisterData({
                        ...registerData,
                        email: e.target.value,
                      })
                    }
                    required
                    disabled={isSubmitting}
                    className={styles.formControl}
                  />
                </div>
              </Form.Group>

              {/* 密碼輸入欄位 */}
              <Form.Group className={styles.formGroup}>
                <div className="input-group">
                  <span className={styles['input-group-text']}>
                    <FontAwesomeIcon icon={faLock} />
                    &nbsp;密碼*：
                  </span>
                  <Form.Control
                    type={showPassword ? 'text' : 'password'}
                    placeholder="請輸入密碼（至少 6 字元）"
                    value={registerData.password}
                    onChange={(e) =>
                      setRegisterData({
                        ...registerData,
                        password: e.target.value,
                      })
                    }
                    required
                    minLength={6}
                    disabled={isSubmitting}
                    className={styles.formControl}
                  />
                  <Button
                    variant="outline-secondary"
                    onClick={() => setShowPassword(!showPassword)}
                    disabled={isSubmitting}
                    className={styles.formBtn}
                  >
                    <FontAwesomeIcon
                      icon={showPassword ? faEyeSlash : faEye}
                      className={styles.faEye}
                    />
                  </Button>
                </div>
              </Form.Group>

              {/* 確認密碼輸入欄位 */}
              <Form.Group className={styles.formGroup}>
                <div className="input-group">
                  <span className={styles['input-group-text']}>
                    <FontAwesomeIcon icon={faLock} />
                    &nbsp;確認密碼*：
                  </span>
                  <Form.Control
                    type={showConfirmPassword ? 'text' : 'password'}
                    placeholder="請再次輸入密碼"
                    value={registerData.confirmPassword}
                    onChange={(e) =>
                      setRegisterData({
                        ...registerData,
                        confirmPassword: e.target.value,
                      })
                    }
                    required
                    disabled={isSubmitting}
                    className={styles.formControl}
                  />
                  <Button
                    variant="outline-secondary"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    disabled={isSubmitting}
                    className={styles.formBtn}
                  >
                    <FontAwesomeIcon
                      icon={showConfirmPassword ? faEyeSlash : faEye}
                      className={styles.faEye}
                    />
                  </Button>
                </div>
              </Form.Group>
            </div>

            {/* 註冊按鈕 */}
            <div className="d-grid gap-2 mb-3">
              <Button
                type="submit"
                className={styles.loginBtn}
                size="lg"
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
                    註冊中...
                  </>
                ) : (
                  '註冊'
                )}
              </Button>
            </div>

            {/* 切換連結 */}
            <div className="text-center d-flex justify-content-center align-items-center">
              <span className="text-muted">已有帳號？</span>
              <button
                type="button"
                className="btn btn-link p-0 text-decoration-none ms-1"
                onClick={() => switchMode('login')}
                disabled={isSubmitting}
              >
                立即登入
              </button>
            </div>
          </Form>
        )}

        {/* ========== 忘記密碼表單 ========== */}
        {activeMode === 'forgot' && (
          <Form onSubmit={handleForgotPassword}>
            {/* 說明文字 */}
            <div className="mb-3 text-muted small">
              請輸入您註冊時使用的 Email，我們將發送重設密碼的連結到您的信箱。
            </div>
            <div className={styles.colorSec}>
              {/* Email 輸入欄位 */}
              <Form.Group className={styles.formGroup}>
                <div className="input-group">
                  <span className={styles['input-group-text']}>
                    <FontAwesomeIcon icon={faEnvelope} />
                    &nbsp;Email*：
                  </span>
                  <Form.Control
                    type="email"
                    placeholder=""
                    value={forgotData.email}
                    onChange={(e) =>
                      setForgotData({ ...forgotData, email: e.target.value })
                    }
                    required
                    disabled={isSubmitting}
                    className={styles.formControl}
                  />
                </div>
              </Form.Group>
            </div>
            {/* 發送重設連結按鈕 */}
            <div className="d-grid gap-2 mb-3">
              <Button
                type="submit"
                className={styles.loginBtn}
                size="lg"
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
                    發送中...
                  </>
                ) : (
                  '發送重設連結'
                )}
              </Button>
            </div>

            {/* 返回登入連結 */}
            <div className="text-center">
              <button
                type="button"
                className="btn btn-link p-0 text-decoration-none"
                onClick={() => switchMode('login')}
                disabled={isSubmitting}
              >
                返回登入
              </button>
            </div>
          </Form>
        )}
      </Modal.Body>
    </Modal>
  )
}
