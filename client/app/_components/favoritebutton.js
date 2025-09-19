'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import HeartSolid from '@/public/heart-solid.png'
import HeartOutline from '@/public/heart-outline.png'
import { useFavorites } from '@/hooks/use-favorites'

import { Alert } from '../_components/alert.js'
import { Toast } from '../_components/toast.js'

export default function FavoriteButton({
  ticketId,
  tripId,
  width = 28,
  height = 26,
  style, // 允許外部傳入 style
}) {
  const { favorites, addFavorite, removeFavorite } = useFavorites()
  const [isFavorited, setIsFavorited] = useState(false)

  // 判斷該商品是否已收藏
  useEffect(() => {
    if (ticketId) {
      setIsFavorited(favorites.some((fav) => fav.ticket_id === ticketId))
    } else if (tripId) {
      setIsFavorited(favorites.some((fav) => fav.trip_id === tripId))
    }
  }, [favorites, ticketId, tripId])

  const toggleFavorite = async (e) => {
    let result

    // 阻止事件冒泡，避免觸發外層 Link 的點擊事件
    e.stopPropagation()
    e.preventDefault()

    if (isFavorited) {
      // 取消收藏
      const fav = favorites.find((fav) =>
        ticketId ? fav.ticket_id === ticketId : fav.trip_id === tripId
      )
      if (fav) {
        // 直接使用 ticketId 或 tripId 即可，因為 hook 內部會處理
        result = await removeFavorite({
          ticket_id: fav.ticket_id,
          trip_id: fav.trip_id,
        })
        if (result.success) {
          Toast.success('♡ 已取消收藏')
        } else {
          Toast.error(`取消收藏失敗: ${result.message}`)
        }
      }
    } else {
      // 加入收藏
      result = await addFavorite({ ticket_id: ticketId, trip_id: tripId })
      if (result.success) {
        Toast.success('♥ 收藏成功')
      } else {
        Toast.error(`收藏失敗: ${result.message}`)
      }
    }
  }

  return (
    <button
      type="button"
      onClick={toggleFavorite}
      // 移除按鈕預設樣式，使其看起來像原本的圖片
      style={{
        background: 'none',
        border: 'none',
        padding: 0,
        cursor: 'pointer',
        ...style, // 合併外部傳入的 style
      }}
      aria-label={isFavorited ? '取消收藏' : '加入收藏'}
    >
      <Image
        src={isFavorited ? HeartSolid : HeartOutline}
        alt="" // alt 設為空，因為按鈕已有 aria-label，避免重複讀取
        width={width}
        height={height}
      />
    </button>
  )
}
