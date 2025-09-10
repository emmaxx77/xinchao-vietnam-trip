'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useCart } from '@/hooks/use-cart'

export default function ClearCartPage() {
  const router = useRouter()
  const { clearCart } = useCart()

  useEffect(() => {
    // 使用 CartContext 清空購物車資料
    clearCart()

    // 重導向到購物車頁面（會顯示空購物車狀態）
    setTimeout(() => {
      router.push('/cart')
    }, 500)
  }, [router, clearCart])

  return (
    <div className="container py-5">
      <div className="text-center">
        <div className="spinner-border text-danger" role="status">
          <span className="visually-hidden">正在清空購物車...</span>
        </div>
        <p className="mt-3 text-muted">正在清空購物車並跳轉到購物車頁面</p>
      </div>
    </div>
  )
}
