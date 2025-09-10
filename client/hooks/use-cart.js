'use client'

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from 'react'
import { useAuth } from './use-auth'

const CartContext = createContext()
CartContext.displayName = 'CartContext'

export function CartProvider({ children }) {
  const [cartData, setCartData] = useState({
    items: [],
    total: 0,
    discount: 0,
    couponCode: null,
  })

  const { user, isLoading } = useAuth()

  // 產生唯一的商品識別符
  const getUniqueItemKey = useCallback((item) => {
    return `${item.type}-${item.id}-${item.selectedDate || 'no-date'}-${item.specId || 'no-spec'}`
  }, [])

  // 獲取當前購物車的 localStorage key
  const getCurrentCartKey = useCallback(() => {
    return user?.id ? `cart_user_${user.id}` : 'cart_guest'
  }, [user?.id])

  // 合併兩個購物車（用於登入時合併訪客購物車和用戶購物車）
  const mergeCartItems = useCallback((guestItems, userItems) => {
    const mergedItems = [...userItems] // 先放用戶的商品

    // 遍歷訪客商品，合併或新增
    guestItems.forEach((guestItem) => {
      const existingIndex = mergedItems.findIndex((userItem) => {
        if (guestItem.type === 'trip') {
          return (
            userItem.id === guestItem.id &&
            userItem.type === guestItem.type &&
            userItem.selectedDate === guestItem.selectedDate
          )
        } else if (guestItem.type === 'ticket') {
          return (
            userItem.id === guestItem.id &&
            userItem.type === guestItem.type &&
            userItem.specId === guestItem.specId
          )
        }
        return false
      })

      if (existingIndex !== -1) {
        // 如果商品已存在，增加數量
        mergedItems[existingIndex].quantity += guestItem.quantity
      } else {
        // 如果是新商品，直接加入
        mergedItems.push(guestItem)
      }
    })

    return mergedItems
  }, [])

  // 從 localStorage 載入購物車
  const loadCart = useCallback(() => {
    try {
      const cartKey = getCurrentCartKey()
      const savedCart = localStorage.getItem(cartKey)
      if (savedCart) {
        const cartData = JSON.parse(savedCart)

        // 處理不同格式的購物車資料
        if (Array.isArray(cartData)) {
          // 舊的陣列格式，轉換為物件格式
          const cartObj = {
            items: cartData,
            total: cartData.reduce(
              (sum, item) => sum + item.price * item.quantity,
              0
            ),
            discount: 0,
            couponCode: null,
          }
          setCartData(cartObj)
          localStorage.setItem(cartKey, JSON.stringify(cartObj))
        } else {
          // 新的物件格式
          setCartData({
            items: cartData.items || [],
            total: cartData.total || 0,
            discount: cartData.discount || 0,
            couponCode: cartData.couponCode || null,
          })
        }
      }
    } catch (error) {
      console.error('載入購物車資料失敗:', error)
      setCartData({
        items: [],
        total: 0,
        discount: 0,
        couponCode: null,
      })
    }
  }, [getCurrentCartKey])

  // 更新購物車並同步到 localStorage
  const updateCart = useCallback(
    (newCartData) => {
      const cartKey = getCurrentCartKey()
      setCartData(newCartData)
      localStorage.setItem(cartKey, JSON.stringify(newCartData))
    },
    [getCurrentCartKey]
  )

  // 新增商品到購物車
  const addToCart = useCallback(
    (newItem) => {
      setCartData((prevCart) => {
        const items = [...prevCart.items]
        const existingIndex = items.findIndex((item) => {
          if (newItem.type === 'trip') {
            return (
              item.id === newItem.id &&
              item.type === newItem.type &&
              item.selectedDate === newItem.selectedDate
            )
          } else if (newItem.type === 'ticket') {
            return (
              item.id === newItem.id &&
              item.type === newItem.type &&
              item.specId === newItem.specId
            )
          }
          return false
        })

        if (existingIndex !== -1) {
          // 如果商品已存在，增加數量
          items[existingIndex].quantity += newItem.quantity
        } else {
          // 如果是新商品，直接加入
          items.push(newItem)
        }

        const newCart = {
          items,
          total: items.reduce(
            (sum, item) => sum + item.price * item.quantity,
            0
          ),
          discount: prevCart.discount,
          couponCode: prevCart.couponCode,
        }

        const cartKey = getCurrentCartKey()
        localStorage.setItem(cartKey, JSON.stringify(newCart))
        return newCart
      })
    },
    [getCurrentCartKey]
  )

  // 從購物車移除商品
  const removeFromCart = useCallback(
    (itemKey) => {
      setCartData((prevCart) => {
        const items = prevCart.items.filter(
          (item) => getUniqueItemKey(item) !== itemKey
        )

        const newCart = {
          items,
          total: items.reduce(
            (sum, item) => sum + item.price * item.quantity,
            0
          ),
          discount: prevCart.discount,
          couponCode: prevCart.couponCode,
        }

        const cartKey = getCurrentCartKey()
        localStorage.setItem(cartKey, JSON.stringify(newCart))
        return newCart
      })
    },
    [getUniqueItemKey, getCurrentCartKey]
  )

  // 更新商品數量
  const updateItemQuantity = useCallback(
    (itemKey, newQuantity) => {
      if (newQuantity <= 0) {
        removeFromCart(itemKey)
        return
      }

      setCartData((prevCart) => {
        const items = prevCart.items.map((item) => {
          if (getUniqueItemKey(item) === itemKey) {
            return { ...item, quantity: newQuantity }
          }
          return item
        })

        const newCart = {
          items,
          total: items.reduce(
            (sum, item) => sum + item.price * item.quantity,
            0
          ),
          discount: prevCart.discount,
          couponCode: prevCart.couponCode,
        }

        const cartKey = getCurrentCartKey()
        localStorage.setItem(cartKey, JSON.stringify(newCart))
        return newCart
      })
    },
    [getUniqueItemKey, removeFromCart, getCurrentCartKey]
  )

  // 清空購物車
  const clearCart = useCallback(() => {
    const emptyCart = {
      items: [],
      total: 0,
      discount: 0,
      couponCode: null,
    }
    const cartKey = getCurrentCartKey()
    setCartData(emptyCart)
    localStorage.setItem(cartKey, JSON.stringify(emptyCart))
  }, [getCurrentCartKey])

  // 取得購物車統計資訊
  const getCartStats = useCallback(() => {
    const itemCount = cartData.items.length // 商品種類數量，不是張數
    const totalQuantity = cartData.items.reduce(
      (sum, item) => sum + item.quantity,
      0
    ) // 總張數
    const finalTotal = cartData.total - cartData.discount

    return {
      itemCount, // 商品種類數量（用於徽章（badge））
      totalQuantity, // 總張數（用於文字顯示）
      total: cartData.total,
      discount: cartData.discount,
      finalTotal: Math.max(0, finalTotal),
      isEmpty: cartData.items.length === 0,
    }
  }, [cartData])

  // 初始載入
  useEffect(() => {
    if (!isLoading) {
      loadCart()
    }
  }, [loadCart, isLoading])

  // 監聽用戶變化，處理購物車切換和合併
  useEffect(() => {
    if (isLoading) return // 等待用戶狀態載入完成

    const handleUserChange = () => {
      if (user?.id) {
        // 用戶登入：合併訪客購物車和用戶購物車
        try {
          const guestCart = localStorage.getItem('cart_guest')
          const userCart = localStorage.getItem(`cart_user_${user.id}`)

          let guestItems = []
          let userItems = []

          // 解析訪客購物車
          if (guestCart) {
            const guestData = JSON.parse(guestCart)
            guestItems = Array.isArray(guestData)
              ? guestData
              : guestData.items || []
          }

          // 解析用戶購物車
          if (userCart) {
            const userData = JSON.parse(userCart)
            userItems = Array.isArray(userData)
              ? userData
              : userData.items || []
          }

          // 合併購物車
          const mergedItems = mergeCartItems(guestItems, userItems)
          const mergedCart = {
            items: mergedItems,
            total: mergedItems.reduce(
              (sum, item) => sum + item.price * item.quantity,
              0
            ),
            discount: 0,
            couponCode: null,
          }

          // 儲存合併後的購物車到用戶購物車
          localStorage.setItem(
            `cart_user_${user.id}`,
            JSON.stringify(mergedCart)
          )
          setCartData(mergedCart)

          // 清空訪客購物車（已合併）
          localStorage.removeItem('cart_guest')

          console.log(`用戶 ${user.id} 登入，已合併購物車`)
        } catch (error) {
          console.error('合併購物車失敗:', error)
          loadCart(user.id)
        }
      } else {
        // 用戶登出：載入訪客購物車
        try {
          const guestCartKey = 'cart_guest'
          const savedCart = localStorage.getItem(guestCartKey)
          if (savedCart) {
            const cartData = JSON.parse(savedCart)
            const items = Array.isArray(cartData)
              ? cartData
              : cartData.items || []
            const guestCart = {
              items,
              total: items.reduce(
                (sum, item) => sum + item.price * item.quantity,
                0
              ),
              discount: cartData.discount || 0,
              couponCode: cartData.couponCode || null,
            }
            setCartData(guestCart)
          } else {
            // 沒有訪客購物車，設為空
            setCartData({
              items: [],
              total: 0,
              discount: 0,
              couponCode: null,
            })
          }
          console.log('用戶登出，已切換到訪客購物車')
        } catch (error) {
          console.error('載入訪客購物車失敗:', error)
          setCartData({
            items: [],
            total: 0,
            discount: 0,
            couponCode: null,
          })
        }
      }
    }

    handleUserChange()
  }, [user?.id, isLoading, mergeCartItems, loadCart])

  const value = {
    cartData,
    addToCart,
    removeFromCart,
    updateItemQuantity,
    clearCart,
    updateCart,
    loadCart,
    getCartStats,
    getUniqueItemKey,
  }

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export const useCart = () => {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error('useCart must be used within a CartProvider')
  }
  return context
}
