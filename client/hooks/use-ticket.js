'use client'

import { useSearchParams } from 'next/navigation'
import { useContext, createContext, useState, useEffect } from 'react'
import { useCart } from './use-cart'

const TicketContext = createContext({
  tickets: [],
  pagination: {},
  ticket: null,
  isLoadingList: false,
  isLoadingDetail: false,
  error: null,
  setTickets: () => {},
  getAllTickets: async () => {},
  getOneTicket: async () => {},
  addToCart: async () => {},
  addTicket: async () => {},
})
TicketContext.displayName = 'TicketContext'

export function TicketProvider({
  children,
  initialTickets,
  initialPagination,
}) {
  const [tickets, setTickets] = useState(initialTickets || [])
  const [pagination, setPagination] = useState(initialPagination || {})
  const [ticket, setTicket] = useState(null)
  const [reviews, setReviews] = useState([])
  const [regions, setRegions] = useState([])
  const [types, setTypes] = useState([])

  const [isLoadingList, setIsLoadingList] = useState(false) //列表頁用，拆開比較不容易互相干擾
  const [isLoadingDetail, setIsLoadingDetail] = useState(false) //詳細頁用
  const [error, setError] = useState(null)

  // 讓 Provider 直接讀取 URL 參數，作為觸發資料更新的依據
  const searchParams = useSearchParams()

  // 使用新的 Cart Context
  const { addToCart: addToCartContext } = useCart()

  // 當 URL 參數變化時，自動重新獲取票券資料
  useEffect(() => {
    const page = searchParams.get('page') || '1'
    const search = searchParams.get('search') || ''
    const sort = searchParams.get('sort') || ''
    const city = searchParams.get('city')
    const act = searchParams.get('act')
    const price = searchParams.get('price')

    getAllTickets({ page, search, sort, city, act, price })
  }, [searchParams])

  // 地區列表:獲取所有地區和城市(用於sidebar渲染)
  const getRegions = async () => {
    const API = 'http://localhost:3005/api/tickets/regions'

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

  // 活動列表:獲取所有類型和活動(用於sidebar渲染)
  const getTypes = async () => {
    const API = 'http://localhost:3005/api/tickets/types'

    try {
      const res = await fetch(API)
      const result = await res.json()

      if (result.status === 'success') {
        setTypes(result.data ?? [])
      } else {
        throw new Error(result.message)
      }
    } catch (error) {
      console.log(`活動列表取得失敗: ${error.message}`)
      setTypes([])
      setError(error)
      return { success: false, message: error.message }
    }
  }

  // 票券List: 獲取所有票券+分頁+searchbar+sidebar篩選按鈕+排序
  const getAllTickets = async ({
    page = 1,
    search = '',
    sort,
    city = [],
    act = [],
    price = '',
  } = {}) => {
    setIsLoadingList(true)

    const params = new URLSearchParams({ page, search })
    if (page) params.set('page', page)
    if (search) params.set('search', search)
    if (sort) params.append('sort', sort)
    if (city) params.append('city', city)
    if (act) params.append('act', act)
    if (price) params.set('price', price)

    const API = `http://localhost:3005/api/tickets?${params.toString()}`

    try {
      const res = await fetch(API)
      const result = await res.json()

      if (result.status === 'success') {
        const ticketsWithMark = result.data.map((v) => ({
          ...v,
          productmarked: false, // 預設沒收藏
        }))
        setTickets(ticketsWithMark)
        if (result.pagination) {
          setPagination(result.pagination)
        }
        return {
          success: true,
          data: result.data,
          pagination: result.pagination,
        }
      } else {
        throw new Error(result.message)
      }
    } catch (error) {
      console.log(`票券列表取得失敗: ${error.message}`)
      setTickets([])
      setPagination({})
      setError(error)
      return { success: false, message: error.message }
    } finally {
      // 無論成功或失敗都會執行
      setIsLoadingList(false)
    }
  }

  // 票券詳細頁: 獲取單一票券資訊
  const getOneTicket = async (id) => {
    setIsLoadingDetail(true)
    const API = `http://localhost:3005/api/tickets/${id}`

    try {
      const res = await fetch(API)
      const result = await res.json()

      if (result.status === 'success') {
        // 取每一個票券的評論+圖片
        const groupedReviews = (result.ticketReviews ?? []).reduce(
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

        setTicket(result.data)
        setReviews(groupedReviews)

        return { success: true, data: result.data, reviews: groupedReviews }
      } else {
        throw new Error(result.message)
      }
    } catch (error) {
      console.log(`票券列表取得失敗: ${error.message}`)
      setTicket(null)
      setError(error)
      return { success: false, message: error.message }
    } finally {
      // 無論成功或失敗都會執行
      setIsLoadingDetail(false)
    }
  }

  // 加入購物車:使用新的 Cart Context 並驗證商品
  const API = 'http://localhost:3005/api/tickets/cart'
  const addToCart = async (items) => {
    try {
      // 一次多個規格同時加入購物車，items要為陣列
      const itemsArray = Array.isArray(items) ? items : [items]
      const results = []

      //檢查每個商品規格並加入購物車
      for (const item of itemsArray) {
        // 呼叫 API 驗證商品和庫存
        const res = await fetch(API, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ticketId: item.id,
            specId: item.specId,
            quantity: item.quantity,
            currentQuantity: 0, // Cart Context 會處理重複商品
          }),
        })

        const data = await res.json()

        if (data.status === 'success') {
          // 構造標準化的購物車商品格式
          const cartItem = {
            id: data.item.id,
            type: 'ticket',
            name: data.item.name,
            price: Number(data.item.currentPrice) || 0,
            quantity: item.quantity,
            selectedDate: null,
            specId: data.item.specId,
            specText: data.item.specText,
            image: data.item.image,
            location: data.item.location,
          }

          // 使用 Cart Context 的 addToCart 方法
          addToCartContext(cartItem)
          results.push({ success: true, item: data.item })
        } else {
          results.push({ success: false, message: data.message })
        }
      }

      return {
        success: results.every((r) => r.success),
        results,
        message: '已處理加入購物車請求',
      }
    } catch (error) {
      console.error('加入購物車失敗:', error)
      return { success: false, message: '伺服器錯誤，請稍後再試' }
    }
  }

  // 移除購物車項目(不需要，先放著)
  // const removeFromCart = (id, specId) => {
  //   const newCart = cart.filter(
  //     (item) => !(item.id === id && item.specId === specId)
  //   )
  //   updateCart(newCart)
  // }

  //admin新增票券
  const addTicket = async (formData) => {
    const API = 'http://localhost:3005/api/tickets'

    try {
      const res = await fetch(API, {
        method: 'POST',
        body: formData,
      })

      // 如果回應不成功 (e.g., 404, 500)，就拋出錯誤
      if (!res.ok) {
        const errorText = await res.text()
        // 在瀏覽器 console 中印出後端回傳的 HTML 錯誤頁面內容
        console.error('Server Error Response:', errorText)
        throw new Error(`伺服器錯誤: ${res.status} ${res.statusText}`)
      }

      const result = await res.json()
      return result
    } catch (error) {
      console.log(`新增票券失敗: ${error.message}`)
      setError(error)
      return { success: false, message: error.message }
    }
  }

  //admin編輯票券
  const updateTicket = async (id, formData) => {
    const API = `http://localhost:3005/api/tickets/${id}`

    try {
      const res = await fetch(API, {
        method: 'PUT',
        body: formData,
      })

      // 如果回應不成功就拋出錯誤
      if (!res.ok) {
        const errorText = await res.text()
        // 在瀏覽器 console 中印出後端回傳的 HTML 錯誤頁面內容
        console.error('Server Error Response:', errorText)
        throw new Error(`伺服器錯誤: ${res.status} ${res.statusText}`)
      }

      const result = await res.json()
      return result
    } catch (error) {
      console.log(`更新票券失敗: ${error.message}`)
      setError(error)
      return { success: false, message: error.message }
    }
  }

  //admin刪除票券
  const deleteTicket = async (id) => {
    const API = `http://localhost:3005/api/tickets/${id}`
    try {
      const res = await fetch(API, {
        method: 'DELETE',
      })

      const result = await res.json()

      if (result.status === 'success') {
        return { success: true, message: result.message }
      } else {
        throw new Error(result.message || '刪除時發生未知錯誤')
      }
    } catch (error) {
      console.log(`刪除票券失敗: ${error.message}`)
      setError(error)
      return { success: false, message: error.message }
    }
  }

  return (
    <TicketContext.Provider
      value={{
        tickets,
        pagination,
        ticket,
        reviews,
        regions,
        types,
        isLoadingList,
        isLoadingDetail,
        error,
        setTickets,
        getAllTickets, // API 呼叫方法
        getRegions, // API 呼叫方法
        getTypes, // API 呼叫方法
        getOneTicket, // API 呼叫方法
        addToCart, // API 呼叫方法
        // removeFromCart, // API 呼叫方法
        addTicket, // API 呼叫方法
        updateTicket, // API 呼叫方法
        deleteTicket, // API 呼叫方法
      }}
    >
      {children}
    </TicketContext.Provider>
  )
}

export const useTicket = () => useContext(TicketContext)
