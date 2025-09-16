'use client'

import { useState } from 'react'
import { useAuth } from './use-auth'

const API_BASE = process.env.NEXT_PUBLIC_API ?? 'http://localhost:3005'

// ========== 優惠券相關 Hook ==========
export function useCoupons() {
  const [loading, setLoading] = useState(false)

  // 從 use-auth 取得認證狀態和 token
  const { user, isLoading: authLoading } = useAuth()

  // 統一的 API 請求函數，依賴 use-auth 的認證狀態
  const makeAuthenticatedRequest = async (url, options = {}) => {
    const token = localStorage.getItem('reactLoginToken')

    const defaultHeaders = {
      'Content-Type': 'application/json',
    }

    // 如果有 token 就加上認證標頭
    if (token) {
      defaultHeaders['Authorization'] = `Bearer ${token}`
    }

    const config = {
      credentials: 'include',
      headers: {
        ...defaultHeaders,
        ...options.headers,
      },
      ...options,
    }

    const response = await fetch(url, config)
    return await response.json()
  }

  // ===== 工具函數 =====

  // 判斷優惠券是否過期
  const isExpired = (dateString) => {
    if (!dateString) return false
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    return new Date(dateString) < today
  }

  // 格式化折扣顯示
  const formatDiscount = (discountType, value) => {
    const numValue = parseFloat(value)

    if (discountType === 'percentage') {
      // 百分比：0.8 → 8折
      const discount = Math.round((1 - numValue) * 10)
      return `${discount}折`
    } else if (discountType === 'fixed') {
      // 固定金額：150 → 150元
      return `${numValue}元`
    }
    return ''
  }

  // ========== 取得可領取的優惠券列表 ==========
  const getAvailableCoupons = async (options = {}) => {
    console.log('載入可領取優惠券列表:', options)

    const { scope = 'all', page = 1 } = options
    const url = `${API_BASE}/api/coupons?scope=${scope}&page=${page}`

    try {
      setLoading(true)

      const result = await makeAuthenticatedRequest(url, { method: 'GET' })
      console.log('可領取優惠券回應:', result)

      if (result.status === 'success') {
        return {
          success: true,
          data: result.data || [],
          pagination: result.pagination || {},
        }
      } else {
        return {
          success: false,
          message: result.message || '取得優惠券列表失敗',
          data: [],
        }
      }
    } catch (error) {
      console.error('載入優惠券列表錯誤:', error)
      return {
        success: false,
        message: '網路錯誤，請稍後再試',
        data: [],
      }
    } finally {
      setLoading(false)
    }
  }

  // ========== 取得我的優惠券 ==========
  const getMyCoupons = async (options = {}) => {
    console.log('載入我的優惠券:', options)

    // 檢查認證狀態 - 依賴 use-auth
    if (!user && !authLoading) {
      return {
        success: false,
        message: '請先登入',
        data: [],
      }
    }

    const { status = 'all', page = 1 } = options
    const url = `${API_BASE}/api/coupons/my?status=${status}&page=${page}`

    try {
      setLoading(true)

      const result = await makeAuthenticatedRequest(url, { method: 'GET' })
      console.log('我的優惠券回應:', result)

      if (result.status === 'success') {
        return {
          success: true,
          data: result.data || [],
          message: result.message,
        }
      } else {
        return {
          success: false,
          message: result.message || '取得我的優惠券失敗',
          data: [],
        }
      }
    } catch (error) {
      console.error('載入我的優惠券錯誤:', error)
      return {
        success: false,
        message: '網路錯誤，請稍後再試',
        data: [],
      }
    } finally {
      setLoading(false)
    }
  }

  // ========== 領取優惠券 ==========
  const claimCoupon = async (couponId) => {
    console.log('領取優惠券:', couponId)

    // 檢查認證狀態 - 依賴 use-auth
    if (!user && !authLoading) {
      return {
        success: false,
        message: '請先登入',
      }
    }

    if (!couponId) {
      return {
        success: false,
        message: '請提供優惠券ID',
      }
    }

    const url = `${API_BASE}/api/coupons/claim`

    try {
      setLoading(true)

      const result = await makeAuthenticatedRequest(url, {
        method: 'POST',
        body: JSON.stringify({
          coupon_id: couponId,
        }),
      })

      console.log('領取優惠券回應:', result)

      if (result.status === 'success') {
        return {
          success: true,
          message: result.message || '優惠券領取成功！',
          data: result.data,
        }
      } else {
        return {
          success: false,
          message: result.message || '領取優惠券失敗',
        }
      }
    } catch (error) {
      console.error('領取優惠券錯誤:', error)
      return {
        success: false,
        message: '網路錯誤，請稍後再試',
      }
    } finally {
      setLoading(false)
    }
  }

  // ========== 領取心理測驗專屬優惠券 ==========
  const claimPsychCoupon = async (resultType) => {
    console.log('領取心理測驗優惠券:', resultType)

    // 檢查登入狀態
    if (!user && !authLoading) {
      return {
        success: false,
        message: '請先登入才能領取專屬優惠券',
      }
    }

    if (!resultType) {
      return {
        success: false,
        message: '缺少測驗結果',
      }
    }

    const url = `${API_BASE}/api/coupons/claim-psych`

    try {
      setLoading(true)

      const result = await makeAuthenticatedRequest(url, {
        method: 'POST',
        body: JSON.stringify({
          result_type: resultType,
        }),
      })

      console.log('心理測驗領券回應:', result)

      if (result.status === 'success') {
        return {
          success: true,
          message: result.message || '心理測驗優惠券領取成功！',
          data: result.data,
        }
      } else {
        return {
          success: false,
          message: result.message || '心理測驗優惠券領取失敗',
        }
      }
    } catch (error) {
      console.error('心理測驗領券錯誤:', error)
      return {
        success: false,
        message: '網路錯誤，請稍後再試',
      }
    } finally {
      setLoading(false)
    }
  }

  // ========== 驗證優惠券 ==========
  const validateCoupon = async (options = {}) => {
    console.log('驗證優惠券:', options)

    // 檢查認證狀態 - 依賴 use-auth
    if (!user && !authLoading) {
      return {
        success: false,
        message: '請先登入',
      }
    }

    const { userCouponId, orderAmount, orderType } = options
    if (!userCouponId || !orderAmount || !orderType) {
      return {
        success: false,
        message: '請提供完整的驗證資訊',
      }
    }

    const url = `${API_BASE}/api/coupons/validate`

    try {
      setLoading(true)

      const result = await makeAuthenticatedRequest(url, {
        method: 'POST',
        body: JSON.stringify({
          user_coupon_id: userCouponId,
          order_amount: orderAmount,
          order_type: orderType, // 1=行程, 2=票券
        }),
      })

      console.log('驗證優惠券回應:', result)

      if (result.status === 'success') {
        return {
          success: true,
          data: result.data,
          message: result.message,
        }
      } else {
        return {
          success: false,
          message: result.message || '優惠券驗證失敗',
        }
      }
    } catch (error) {
      console.error('驗證優惠券錯誤:', error)
      return {
        success: false,
        message: '網路錯誤，請稍後再試',
      }
    } finally {
      setLoading(false)
    }
  }

  // ========== 使用優惠券 ==========
  const useCoupon = async (options = {}) => {
    console.log('使用優惠券:', options)

    // 檢查認證狀態 - 依賴 use-auth
    if (!user && !authLoading) {
      return {
        success: false,
        message: '請先登入',
      }
    }

    const { userCouponId, orderAmount, orderType } = options
    if (!userCouponId || !orderAmount || !orderType) {
      return {
        success: false,
        message: '請提供完整的使用資訊',
      }
    }

    const url = `${API_BASE}/api/coupons/use`

    try {
      setLoading(true)

      const result = await makeAuthenticatedRequest(url, {
        method: 'POST',
        body: JSON.stringify({
          user_coupon_id: userCouponId,
          order_amount: orderAmount,
          order_type: orderType, // 1=行程, 2=票券
        }),
      })

      console.log('使用優惠券回應:', result)

      if (result.status === 'success') {
        return {
          success: true,
          data: result.data,
          message: result.message || '優惠券使用成功！',
        }
      } else {
        return {
          success: false,
          message: result.message || '使用優惠券失敗',
        }
      }
    } catch (error) {
      console.error('使用優惠券錯誤:', error)
      return {
        success: false,
        message: '網路錯誤，請稍後再試',
      }
    } finally {
      setLoading(false)
    }
  }

  // ========== 批量領取優惠券（一鍵領取）==========
  const claimBulkCoupons = async (couponIds) => {
    console.log('批量領取優惠券:', couponIds)

    // 檢查認證狀態 - 依賴 use-auth
    if (!user && !authLoading) {
      return {
        success: false,
        message: '請先登入',
      }
    }

    if (!couponIds || !Array.isArray(couponIds) || couponIds.length === 0) {
      return {
        success: false,
        message: '請提供優惠券ID列表',
      }
    }

    const url = `${API_BASE}/api/coupons/claim-bulk`

    try {
      setLoading(true)

      const result = await makeAuthenticatedRequest(url, {
        method: 'POST',
        body: JSON.stringify({
          coupon_ids: couponIds,
        }),
      })

      console.log('批量領取優惠券回應:', result)

      if (result.status === 'success') {
        return {
          success: true,
          data: result.data,
          message: result.message || '批量領取完成！',
        }
      } else {
        return {
          success: false,
          message: result.message || '批量領取失敗',
        }
      }
    } catch (error) {
      console.error('批量領取優惠券錯誤:', error)
      return {
        success: false,
        message: '網路錯誤，請稍後再試',
      }
    } finally {
      setLoading(false)
    }
  }

  // ========== 回傳 Hook 介面 ==========
  return {
    loading,
    authLoading, // 回傳 auth 狀態，讓組件知道是否還在載入認證
    user, // 回傳用戶狀態，讓組件可以做條件渲染

    // 工具函數
    isExpired,
    formatDiscount,

    // API 方法
    getAvailableCoupons,
    getMyCoupons,
    claimCoupon,
    claimBulkCoupons,
    validateCoupon,
    useCoupon,
    claimPsychCoupon,
  }
}

export default useCoupons
