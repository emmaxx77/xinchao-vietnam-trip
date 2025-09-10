'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function CartTestPage() {
  const router = useRouter()

  useEffect(() => {
    // 創建測試用的購物車假資料
    const mockCartData = [
      {
        id: 1,
        name: '越南｜巴山半島世界自然遺產｜西寧',
        location: '峴港',
        price: 4500,
        quantity: 1,
        type: 'trip',
        selectedDate: '2025-07-31',
        image: '/ticket_img/tk_2_01.jpg',
        description: 'VAN SON 巴山山脈奇景體驗團 (QR Code 憑證入場)',
      },
      {
        id: 2,
        name: '河內老城區文化探索一日遊',
        location: '河內',
        price: 3200,
        quantity: 2,
        type: 'trip',
        selectedDate: '2025-08-05',
        image: '/cart_img/cart_01.jpg',
        description: '深度體驗河內古城區的歷史文化',
      },
      {
        id: 3,
        name: '下龍灣遊船票券',
        location: '下龍灣',
        price: 2800,
        quantity: 1,
        type: 'ticket',
        selectedDate: '2025-08-10',
        image: '/ticket_img/tk_2_01.jpg',
        description: '世界自然遺產下龍灣遊船體驗',
      },
      {
        id: 4,
        name: '胡志明市美食街頭導覽',
        location: '胡志明市',
        price: 1800,
        quantity: 3,
        type: 'trip',
        selectedDate: '2025-08-15',
        image: '/cart_img/cart_01.jpg',
        description: '品嚐道地越南美食，體驗當地文化',
      },
      {
        id: 5,
        name: '湄公河三角洲生態之旅',
        location: '湄公河三角洲',
        price: 3800,
        quantity: 1,
        type: 'trip',
        selectedDate: '2025-08-20',
        image: '/ticket_img/tk_2_01.jpg',
        description: '探索湄公河豐富的自然生態與水上市場',
      },
      {
        id: 6,
        name: '湄公河三角洲生態之旅',
        location: '湄公河三角洲',
        price: 3800,
        quantity: 1,
        type: 'trip',
        selectedDate: '2025-08-20',
        image: '/ticket_img/tk_2_01.jpg',
        description: '探索湄公河豐富的自然生態與水上市場',
      },
    ]

    // 將假資料存入 localStorage
    localStorage.setItem('cart', JSON.stringify(mockCartData))

    // 重導向到購物車頁面
    router.push('/cart')
  }, [router])

  return (
    <div className="container py-5">
      <div className="text-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">正在載入購物車資料...</span>
        </div>
        <p className="mt-3 text-muted">正在設定測試資料並跳轉到購物車頁面</p>
      </div>
    </div>
  )
}
