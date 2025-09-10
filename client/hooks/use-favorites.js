'use client'
import {
  useState,
  useEffect,
  useContext,
  createContext,
  useCallback,
} from 'react'
import { useAuth } from './use-auth'

const appKey = 'reactLoginToken' // 與 use-auth.js 保持一致

const FavoriteContext = createContext(null)
FavoriteContext.displayName = 'FavoriteContext'

export function FavoriteProvider({ children }) {
  const [favorites, setFavorites] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const { user, isLoading: isAuthLoading } = useAuth()
  const API = 'http://localhost:3005/api/users/favorites'

  const getToken = () => localStorage.getItem(appKey)

  // 取得收藏列表
  const getFavorites = useCallback(async () => {
    const token = getToken()
    if (!token) {
      setFavorites([])
      return
    }

    try {
      setLoading(true)
      const res = await fetch(API, {
        method: 'GET',
        cache: 'no-cache', // 確保每次都從伺服器獲取最新資料，避免瀏覽器拿快取資料拿到舊資料，導致
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      })

      const data = await res.json()
      if (res.ok) {
        setFavorites(data.data)
      } else {
        setFavorites([]) // 發生錯誤時也清除收藏，例如 token 過期
        throw new Error(data.message || '取得收藏失敗')
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [API])

  // 新增收藏
  const addFavorite = useCallback(
    async ({ ticket_id, trip_id }) => {
      const token = getToken()
      // 將 token 檢查邏輯統一移到 hook 內部
      if (!token) {
        return { success: false, message: '請先登入才能收藏商品' }
      }

      try {
        const res = await fetch(API, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ ticket_id, trip_id }),
        })

        const data = await res.json()
        if (res.ok) {
          getFavorites() // 重新取得收藏列表
          return { success: true, message: data.message || '收藏成功' }
        } else {
          throw new Error(data.message || '收藏失敗')
        }
      } catch (err) {
        setError(err.message)
        return { success: false, message: err.message }
      }
    },
    [getFavorites]
  )

  // 取消收藏
  const removeFavorite = useCallback(
    async ({ ticket_id, trip_id }) => {
      const token = getToken()
      if (!token) {
        return { success: false, message: '請先登入才能操作' }
      }

      try {
        // API URL 改為基礎路徑，要刪除的項目資訊放在 body 中
        const res = await fetch(API, {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ ticket_id, trip_id }),
        })

        if (res.ok) {
          getFavorites()
          return { success: true, message: '取消收藏成功' }
        } else {
          // 請求失敗，再嘗試解析 JSON 格式的錯誤訊息
          const data = await res.json()
          throw new Error(data.message || '移除收藏失敗')
        }
      } catch (err) {
        setError(err.message)
        return { success: false, message: err.message }
      }
    },
    [getFavorites]
  )

  // 當用戶認證狀態改變時，處理收藏列表
  useEffect(() => {
    if (!isAuthLoading) {
      if (user) {
        getFavorites()
      } else {
        // 用戶登出或未登入，清空收藏
        setFavorites([])
      }
    }
  }, [user, isAuthLoading, getFavorites])

  return (
    <FavoriteContext.Provider
      value={{
        favorites,
        loading,
        error,
        getFavorites,
        addFavorite,
        removeFavorite,
      }}
    >
      {children}
    </FavoriteContext.Provider>
  )
}

export const useFavorites = () => useContext(FavoriteContext)
