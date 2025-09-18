'use client'

import { usePathname, useRouter } from 'next/navigation'
import { useContext, createContext, useState, use } from 'react'
import { useCart } from './use-cart'
import { Toast } from '../app/_components/toast.js'

const TripContext = createContext(null)
TripContext.displayName = 'TripContext'

export function TripProvider({ children }) {
  const [trips, setTrips] = useState([])
  const [pagination, setPagination] = useState({})
  const [trip, setTrip] = useState(null)
  const [img, setImg] = useState([])
  const [schedule, setSchedule] = useState([])
  const [notices, setNotices] = useState([])
  const [regions, setRegions] = useState([])
  const [categories, setCategories] = useState([])
  const [price, setPrice] = useState({})
  const [reviews, setReviews] = useState([])

  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)

  const router = useRouter()
  const pathname = usePathname()

  // 使用新的 Cart Context
  const { addToCart } = useCart()

  // 地區列表:獲取所有地區和城市(用於sidebar)
  const getRegions = async () => {
    const API = 'http://localhost:3005/api/trips/regions'

    try {
      const res = await fetch(API)
      const result = await res.json()

      if (result.status === 'success') {
        setRegions(result.data ?? [])
      } else {
        throw new Error(result.message)
      }
    } catch (error) {
      console.log(`地區列表取得失敗: ${error.message}`)
      setRegions([])
      setError(error)
      return { success: false, message: error.message }
    }
  }

  // 主分類、子分類列表: 獲取所有分類(用於sidebar)
  const getCategories = async () => {
    const API = 'http://localhost:3005/api/trips/categories'

    try {
      const res = await fetch(API)
      const result = await res.json()

      if (result.status === 'success') {
        setCategories(result.data ?? [])
      } else {
        throw new Error(result.message)
      }
    } catch (error) {
      console.log(`地區列表取得失敗: ${error.message}`)
      setCategories([])
      setError(error)
      return { success: false, message: error.message }
    }
  }

  // 行程列表: 獲取所有行程資訊(+分頁+搜尋)
  // 屬性設定為空字串，沒傳參數也會給一個空物件
  const getAllTrips = async ({
    page = 1,
    search = '',
    sort = '',
    region = [],
    city = [],
    maincate = [],
    subcate = [],
    date = '',
    minprice = '',
    maxprice = '',
  } = {}) => {
    const params = new URLSearchParams()

    // 單值參數
    if (search) params.set('search', search)
    if (sort) params.set('sort', sort)
    if (page) params.set('page', page)
    if (date) params.set('date', date)
    if (minprice) params.set('minprice', minprice)
    if (maxprice) params.set('maxprice', maxprice)

    // 多值參數（陣列）
    region.forEach((r) => params.append('region', r))
    city.forEach((c) => params.append('city', c))
    maincate.forEach((m) => params.append('maincate', m))
    subcate.forEach((s) => params.append('subcate', s))

    const API = `http://localhost:3005/api/trips?${params.toString()}`

    try {
      const res = await fetch(API)
      const result = await res.json()

      if (result.status === 'success') {
        const tripsWithMark = result.data.map((v) => ({
          ...v,
          img_path: v.file_name,
          productmarked: false, // 預設沒收藏
        }))
        setTrips(tripsWithMark)
        if (result.pagination) {
          setPagination(result.pagination)
        }
        if (result.price) {
          setPrice(result.price)
        }
        return {
          success: true,
          data: result.data,
          pagination: result.pagination,
          price: result.price,
        }
      } else {
        throw new Error(result.message)
      }
    } catch (error) {
      console.log(`行程列表取得失敗: ${error.message}`)
      setTrips([])
      setPagination({})
      setError(error)
      return { success: false, message: error.message }
    } finally {
      // 無論成功或失敗都會執行
      setIsLoading(false)
    }
  }

  // 行程詳細頁: 獲取單一行程資訊、封面圖輪播、注意事項、行程內容、評論
  const getOneTrip = async (id) => {
    const API = `http://localhost:3005/api/trips/${id}`
    try {
      const res = await fetch(API)
      const result = await res.json()
      if (result.status === 'success') {
        // 單筆資料
        // console.log(result.data)
        const images = (result.tripImg ?? []).map((item) => ({
          ...item,
          path: item.file_name, // 多加相同欄位改key值，用在輪播元件
        }))

        const groupedReviews = (result.tripReviews ?? []).reduce(
          (acc, review) => {
            const existing = acc.find((r) => r.id === review.id)
            if (existing) {
              if (review.file_name) existing.images.push(review.file_name)
            } else {
              acc.push({
                ...review,
                images: review.file_name ? [review.file_name] : [],
              })
            }
            return acc
          },
          []
        )

        setTrip(result.data ?? null)
        setImg(images ?? [])
        setSchedule(result.tripSchedule ?? [])
        setNotices(result.tripNotices ?? [])
        setReviews(groupedReviews)

        return {
          success: true,
          data: result.data,
          img: result.tripImg,
          schedule: result.tripSchedule,
          notices: result.tripNotices,
          reviews: groupedReviews,
        }
      } else {
        throw new Error(result.message)
      }
    } catch (error) {
      console.log(`行程詳細頁取得失敗: ${error.message}`)
      setTrip(null)
      setImg([])
      setSchedule([])
      setNotices([])
      setError(error)
      return { success: false, message: error.message }
    } finally {
      // 無論成功或失敗都會執行
      setIsLoading(false)
    }
  }

  // 詳細頁商品加入購物車(使用新的 Cart Context)
  const addTripToCart = (trip, quantity = 1, date = null) => {
    // 轉換日期，避免扣一天
    const formatDate = (date) => {
      if (!date) return null
      const y = date.getFullYear()
      const m = String(date.getMonth() + 1).padStart(2, '0')
      const d = String(date.getDate()).padStart(2, '0')
      return `${y}-${m}-${d}`
    }

    // 取得正確的圖片路徑
    const getImagePath = () => {
      // 使用 img state 中的第一張圖片
      if (img && img.length > 0 && img[0].file_name) {
        return `/trip_img/cover_images/${img[0].file_name}`
      }
      // 後備路徑（但這個可能不存在）
      return `/trip_img/cover_images/${trip.id}.jpg`
    }

    // 新商品資料
    const newItem = {
      id: trip.id,
      type: 'trip',
      name: trip.name,
      price: Number(trip.price) || 0,
      quantity,
      selectedDate: formatDate(date),
      specId: null,
      specText: null,
      image: getImagePath(),
      location: `${trip.region || ''} ${trip.city || ''}`.trim(),
    }

    // 使用 Cart Context 的 addToCart 方法
    addToCart(newItem)

    // 統一的成功提示
    Toast.success(`已加入購物車！`)
    console.log('選到的日期：', date, '格式化後：', formatDate(date))
  }

  // 後台新增行程
  const addTrip = async (formData) => {
    const API = `http://localhost:3005/api/trips`

    try {
      const res = await fetch(API, { method: 'POST', body: formData })

      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`)
      }

      const result = await res.json()
      return { success: true, data: result }
    } catch (error) {
      console.log(`新增行程失敗: ${error.message}`)
      setError(error)
      return { success: false, message: error.message }
    }
  }

  // 後台更新行程
  // hooks/use-trip.js

  // 後台編輯行程
  const updateTrip = async (id, formData) => {
    const API = `http://localhost:3005/api/trips/${id}`

    try {
      const res = await fetch(API, { method: 'PUT', body: formData })

      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`)
      }

      const result = await res.json()
      return { success: true, data: result }
    } catch (error) {
      console.log(`更新行程失敗: ${error.message}`)
      setError(error)
      return { success: false, message: error.message }
    }
  }

  // 後台刪除行程
  const deleteTrip = async (id) => {
    const API = `http://localhost:3005/api/trips/${id}`
    try {
      const res = await fetch(API, {
        method: 'DELETE',
      })
      if (!res.ok) throw new Error(`HTTP error! ${res.status}`)
      const result = await res.json()
      return { success: true, data: result }
    } catch (err) {
      setError(err)
      return { success: false, message: err.message }
    }
  }
  return (
    <TripContext.Provider
      value={{
        trips,
        pagination,
        trip,
        img,
        schedule,
        notices,
        isLoading,
        regions,
        categories,
        price,
        reviews,
        setTrips,
        getAllTrips,
        getOneTrip,
        getRegions,
        getCategories,
        addTripToCart,
        addTrip,
        updateTrip,
        deleteTrip,
      }}
    >
      {children}
    </TripContext.Provider>
  )
}

export const useTrip = () => useContext(TripContext)
