'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import HeartSolid from '@/public/heart-solid.png'
import HeartOutline from '@/public/heart-outline.png'
import { useFavorites } from '@/hooks/use-favorites'

export default function FavoriteButton({
  ticketId,
  tripId,
  width = 28,
  height = 26,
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

  const toggleFavorite = async () => {
    let result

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
          alert('♡ 已取消收藏')
        } else {
          alert(`取消收藏失敗: ${result.message}`)
        }
      }
    } else {
      // 加入收藏
      result = await addFavorite({ ticket_id: ticketId, trip_id: tripId })
      if (result.success) {
        alert('♥ 收藏成功')
      } else {
        alert(`收藏失敗: ${result.message}`)
      }
    }
  }

  return (
    <Image
      onClick={toggleFavorite}
      src={isFavorited ? HeartSolid : HeartOutline}
      alt={isFavorited ? '已收藏' : '取消收藏'}
      width={width}
      height={height}
      style={{ cursor: 'pointer' }}
    />
  )
}
