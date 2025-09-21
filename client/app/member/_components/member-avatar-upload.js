/**
 * 頭像上傳組件 (AvatarUpload.js)
 *
 * 功能說明：
 * - 頭像預覽和上傳功能
 * - 檔案大小和格式驗證
 * - 上傳進度和錯誤處理
 * - 整合 useAuth hook
 */

import React, { useState, useRef } from 'react'
import { Button, Alert, Spinner } from 'react-bootstrap'
import Image from 'next/image'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faCamera, faUser } from '@fortawesome/free-solid-svg-icons'
import { useAuth } from '@/hooks/use-auth'

/**
 * 頭像上傳組件
 * @param {Object} user - 用戶資料
 * @param {Function} onAvatarUpdate - 頭像更新成功回調
 */
export default function MemberAvatarUpload({ user, onAvatarUpdate }) {
  const { uploadAvatar, getAvatarUrl } = useAuth()

  // 狀態管理
  const [isUploading, setIsUploading] = useState(false)
  const [previewUrl, setPreviewUrl] = useState(null)
  const [alert, setAlert] = useState({ show: false, type: '', message: '' })

  // 檔案輸入ref
  const fileInputRef = useRef(null)

  // 顯示提示訊息
  const showAlert = (type, message, duration = 3000) => {
    setAlert({ show: true, type, message })
    if (duration > 0) {
      setTimeout(
        () => setAlert({ show: false, type: '', message: '' }),
        duration
      )
    }
  }

  // 檔案選擇處理
  const handleFileSelect = (e) => {
    const file = e.target.files[0]
    if (!file) return

    // 檔案格式驗證
    const allowedTypes = [
      'image/jpeg',
      'image/jpg',
      'image/png',
      'image/gif',
      'image/webp',
    ]
    if (!allowedTypes.includes(file.type)) {
      showAlert('danger', '請上傳 JPG、PNG、GIF 或 WebP 格式的圖片')
      return
    }

    // 檔案大小驗證 (2MB)
    if (file.size > 2 * 1024 * 1024) {
      showAlert('danger', '檔案大小不能超過 2MB')
      return
    }

    // 顯示預覽
    const reader = new FileReader()
    reader.onload = (e) => {
      setPreviewUrl(e.target.result)
    }
    reader.readAsDataURL(file)

    // 自動上傳
    handleUpload(file)
  }

  // 處理上傳
  const handleUpload = async (file) => {
    if (!file) {
      const fileInput = fileInputRef.current
      const selectedFile = fileInput?.files[0]
      if (!selectedFile) {
        showAlert('danger', '請選擇要上傳的檔案')
        return
      }
      file = selectedFile
    }

    setIsUploading(true)

    try {
      const result = await uploadAvatar(file)

      if (result.success) {
        showAlert('success', result.message)
        setPreviewUrl(null) // 清除預覽

        // 通知父組件頭像已更新
        if (onAvatarUpdate) {
          onAvatarUpdate(result.user)
        }
      } else {
        showAlert('danger', result.message)
        setPreviewUrl(null)
      }
    } catch (error) {
      console.error('頭像上傳錯誤:', error)
      showAlert('danger', '上傳失敗，請稍後再試')
      setPreviewUrl(null)
    } finally {
      setIsUploading(false)
      // 清空檔案輸入
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  // 點擊頭像區域觸發檔案選擇
  const handleAvatarClick = () => {
    fileInputRef.current?.click()
  }

  return (
    <div className="text-center">
      {/* 提示訊息 */}
      {alert.show && (
        <Alert variant={alert.type} className="mb-3">
          {alert.message}
        </Alert>
      )}

      {/* 頭像顯示區域 */}
      <button
        type="button"
        className="position-relative d-inline-block border-0 bg-transparent p-0"
        style={{ cursor: isUploading ? 'not-allowed' : 'pointer' }}
        onClick={!isUploading ? handleAvatarClick : undefined}
        onKeyDown={(e) => {
          if ((e.key === 'Enter' || e.key === ' ') && !isUploading) {
            e.preventDefault()
            handleAvatarClick()
          }
        }}
        disabled={isUploading}
        aria-label="點擊更換頭像"
      >
        {/* 頭像圖片 */}
        <Image
          src={previewUrl || getAvatarUrl(user)}
          alt="用戶頭像"
          width={120}
          height={120}
          className="rounded-circle border d-inline-block"
          style={{
            objectFit: 'cover',
            opacity: isUploading ? 0.7 : 1,
            transition: 'opacity 0.3s ease',
          }}
        />

        {/* 上傳狀態覆蓋層 */}
        {isUploading && (
          <div
            className="position-absolute top-50 start-50 translate-middle"
            style={{ zIndex: 2 }}
          >
            <Spinner animation="border" variant="primary" />
          </div>
        )}

        {/* 相機圖示覆蓋層 */}
        {!isUploading && (
          <div
            className="position-absolute bottom-0 end-0 bg-primary text-white rounded-circle d-flex align-items-center justify-content-center"
            style={{
              width: '36px',
              height: '36px',
              transform: 'translate(25%, 25%)',
              border: '2px solid white',
            }}
          >
            <FontAwesomeIcon icon={faCamera} size="sm" />
          </div>
        )}
      </button>

      {/* 隱藏的檔案輸入 */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
        onChange={handleFileSelect}
        style={{ display: 'none' }}
        disabled={isUploading}
        aria-label="選擇頭像檔案"
      />

      {/* 上傳按鈕（備用） */}
      {/* <div className="mt-2">
        <Button
          variant="outline-secondary"
          size="sm"
          onClick={handleAvatarClick}
          disabled={isUploading}
          aria-label="選擇頭像檔案"
        >
          <FontAwesomeIcon icon={faUser} className="me-1" />
          {isUploading ? '上傳中...' : '更換頭像'}
        </Button>
      </div> */}

      {/* 使用說明 */}
      {/* <small className="text-muted d-block mt-2">
        支援 JPG、PNG、GIF、WebP 格式，檔案大小限制 2MB
      </small> */}
    </div>
  )
}
