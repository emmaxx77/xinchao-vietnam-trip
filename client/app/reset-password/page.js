'use client'
// 重設密碼頁面 - 用戶點擊郵件連結後的頁面

import { useState, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faEye,
  faEyeSlash,
  faLock,
  faSpinner,
} from '@fortawesome/free-solid-svg-icons'
import { useAuth } from '@/hooks/use-auth'

// 重設密碼主要組件
function ResetPasswordContent() {
  // Hooks
  const { resetPassword } = useAuth()
  const router = useRouter()
  const searchParams = useSearchParams()
  const token = searchParams.get('token')

  // 狀態管理
  const [formData, setFormData] = useState({
    newPassword: '',
    confirmPassword: '',
  })
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState({ type: '', content: '' })
  const [tokenValid, setTokenValid] = useState(null) // null, true, false

  // 檢查Token有效性
  useEffect(() => {
    if (!token) {
      setMessage({
        type: 'error',
        content: '無效的重設連結，請重新申請密碼重設',
      })
      setTokenValid(false)
      return
    }

    // Token存在，假設有效（在提交時才真正驗證）
    setTokenValid(true)
    console.log('🔐 重設密碼頁面載入，Token已接收')
  }, [token])

  // 顯示訊息提示
  const showAlert = (type, content, duration = 5000) => {
    setMessage({ type, content })
    if (duration > 0) {
      setTimeout(() => {
        setMessage({ type: '', content: '' })
      }, duration)
    }
  }

  // 處理輸入變化
  const handleInputChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }))

    // 清除錯誤訊息（當用戶開始輸入時）
    if (message.type === 'error') {
      setMessage({ type: '', content: '' })
    }
  }

  // 處理表單提交
  const handleSubmit = async (e) => {
    e.preventDefault()

    if (loading) return // 防止重複提交

    // 前端驗證
    if (!formData.newPassword || !formData.confirmPassword) {
      showAlert('error', '請填寫完整資訊')
      return
    }

    if (formData.newPassword !== formData.confirmPassword) {
      showAlert('error', '新密碼與確認密碼不一致')
      return
    }

    if (formData.newPassword.length < 6) {
      showAlert('error', '密碼至少需要 6 個字元')
      return
    }

    setLoading(true)

    try {
      console.log('🔐 提交重設密碼請求...')

      // 呼叫use-auth中的resetPassword函數
      const result = await resetPassword(token, formData.newPassword)

      if (result.success) {
        showAlert('success', result.message, 0) // 不自動消失
        console.log('✅ 密碼重設成功')

        // 2秒後跳轉到首頁
        setTimeout(() => {
          router.push('/')
        }, 2000)
      } else {
        showAlert('error', result.message)
        console.log('❌ 密碼重設失敗:', result.message)

        // 如果是token相關錯誤，標記為無效
        if (
          result.message.includes('過期') ||
          result.message.includes('無效')
        ) {
          setTokenValid(false)
        }
      }
    } catch (error) {
      console.error('重設密碼錯誤:', error)
      showAlert('error', '網路錯誤，請稍後再試')
    }

    setLoading(false)
  }

  return (
    <div
      className="min-vh-100"
      style={{
        backgroundColor: '#f8f9fa',
        // backgroundImage: `url('/home_img/home-banner.png')`,
      }}
    >
      <div className="container">
        <div className="row justify-content-center align-items-center min-vh-100">
          <div className="col-md-6 col-lg-5 col-xl-4">
            <div
              className="card shadow-lg border-0"
              style={{ borderRadius: '20px' }}
            >
              <div className="card-body p-5">
                {/* 頁面標題 */}
                <div className="text-center mb-4">
                  <div
                    style={{
                      width: '80px',
                      height: '80px',
                      background:
                        'linear-gradient(135deg, #D06224 0%, #ff8247 100%)',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      margin: '0 auto 20px auto',
                      boxShadow: '0 8px 20px rgba(208, 98, 36, 0.3)',
                    }}
                  >
                    <FontAwesomeIcon icon={faLock} size="2x" color="white" />
                  </div>
                  <h1
                    className="h3 mb-2"
                    style={{ color: '#333', fontWeight: '600' }}
                  >
                    重設密碼
                  </h1>
                  <p className="text-muted mb-0" style={{ fontSize: '14px' }}>
                    請輸入您的新密碼
                  </p>
                </div>

                {/* 訊息提示 */}
                {message.content && (
                  <div
                    className={`alert alert-${message.type === 'error' ? 'danger' : 'success'} mb-4`}
                    style={{
                      borderRadius: '12px',
                      border: 'none',
                      fontSize: '14px',
                    }}
                  >
                    {message.content}
                  </div>
                )}

                {/* 重設密碼表單 */}
                {tokenValid && (
                  <form onSubmit={handleSubmit}>
                    {/* 新密碼輸入 */}
                    <div className="mb-3">
                      <label
                        className="form-label fw-semibold"
                        style={{ color: '#555' }}
                      >
                        新密碼
                      </label>
                      <div className="input-group">
                        <span
                          className="input-group-text border-0"
                          style={{ backgroundColor: '#f8f9fa' }}
                        >
                          <FontAwesomeIcon icon={faLock} color="#999" />
                        </span>
                        <input
                          type={showPassword ? 'text' : 'password'}
                          className="form-control border-0 bg-light"
                          style={{
                            borderRadius: '0 12px 12px 0',
                            fontSize: '15px',
                            padding: '12px 15px',
                          }}
                          placeholder="請輸入新密碼（至少 6 字元）"
                          value={formData.newPassword}
                          onChange={(e) =>
                            handleInputChange('newPassword', e.target.value)
                          }
                          required
                          minLength={6}
                          disabled={loading}
                        />
                        <button
                          type="button"
                          className="btn btn-outline-secondary border-0"
                          style={{ backgroundColor: '#f8f9fa' }}
                          onClick={() => setShowPassword(!showPassword)}
                          disabled={loading}
                        >
                          <FontAwesomeIcon
                            icon={showPassword ? faEyeSlash : faEye}
                            color="#999"
                          />
                        </button>
                      </div>
                    </div>

                    {/* 確認密碼輸入 */}
                    <div className="mb-4">
                      <label
                        className="form-label fw-semibold"
                        style={{ color: '#555' }}
                      >
                        確認新密碼
                      </label>
                      <div className="input-group">
                        <span
                          className="input-group-text border-0"
                          style={{ backgroundColor: '#f8f9fa' }}
                        >
                          <FontAwesomeIcon icon={faLock} color="#999" />
                        </span>
                        <input
                          type={showConfirmPassword ? 'text' : 'password'}
                          className="form-control border-0 bg-light"
                          style={{
                            borderRadius: '0 12px 12px 0',
                            fontSize: '15px',
                            padding: '12px 15px',
                          }}
                          placeholder="請再次輸入新密碼"
                          value={formData.confirmPassword}
                          onChange={(e) =>
                            handleInputChange('confirmPassword', e.target.value)
                          }
                          required
                          disabled={loading}
                        />
                        <button
                          type="button"
                          className="btn btn-outline-secondary border-0"
                          style={{ backgroundColor: '#f8f9fa' }}
                          onClick={() =>
                            setShowConfirmPassword(!showConfirmPassword)
                          }
                          disabled={loading}
                        >
                          <FontAwesomeIcon
                            icon={showConfirmPassword ? faEyeSlash : faEye}
                            color="#999"
                          />
                        </button>
                      </div>
                    </div>

                    {/* 提交按鈕 */}
                    <div className="d-grid gap-2 mb-4">
                      <button
                        type="submit"
                        className="btn btn-lg border-0"
                        style={{
                          background: loading
                            ? '#ccc'
                            : 'linear-gradient(135deg, #D06224 0%, #ff8247 100%)',
                          color: 'white',
                          borderRadius: '12px',
                          fontWeight: '600',
                          padding: '12px',
                          boxShadow: loading
                            ? 'none'
                            : '0 4px 15px rgba(208, 98, 36, 0.3)',
                          transition: 'all 0.3s ease',
                        }}
                        disabled={loading}
                      >
                        {loading ? (
                          <>
                            <FontAwesomeIcon
                              icon={faSpinner}
                              className="spinner-border spinner-border-sm me-2"
                              spin
                            />
                            處理中...
                          </>
                        ) : (
                          <>
                            <FontAwesomeIcon icon={faLock} className="me-2" />
                            重設密碼
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                )}

                {/* Token無效時的提示 */}
                {tokenValid === false && (
                  <div className="text-center">
                    <div className="mb-4" style={{ color: '#666' }}>
                      <div style={{ fontSize: '48px', marginBottom: '16px' }}>
                        😞
                      </div>
                      <p className="mb-2">重設連結可能已過期或無效</p>
                      <small className="text-muted">
                        重設連結只能使用一次，且會在15分鐘後過期
                      </small>
                    </div>
                    <button
                      className="btn btn-outline-primary border-0"
                      style={{
                        borderRadius: '12px',
                        padding: '8px 24px',
                      }}
                      onClick={() => router.push('/')}
                    >
                      返回首頁重新申請
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* 返回首頁連結 */}
            <div className="text-center mt-4">
              <button
                type="button"
                className="btn btn-link text-decoration-none"
                style={{ color: '#666', fontSize: '14px' }}
                onClick={() => router.push('/')}
              >
                ← 返回首頁
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// 主要組件包裝Suspense
export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="min-vh-100 d-flex justify-content-center align-items-center">
          <div
            className="spinner-border"
            style={{ color: '#D06224' }}
            role="status"
          >
            <span className="visually-hidden">載入中...</span>
          </div>
        </div>
      }
    >
      <ResetPasswordContent />
    </Suspense>
  )
}
