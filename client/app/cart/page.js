'use client'

import { Container, Row, Col, Alert } from 'react-bootstrap'
import { useState, useEffect } from 'react'
import CartProgress from '../_components/cart/cart-progress'
import CartContainer from '../_components/cart/cart-container'
import EmptyCart from '../_components/cart/empty-cart'
import Header from '../_components/header'
import styles from './cart-page.module.scss'
import { useCart } from '../../hooks/use-cart'

export default function CartPage() {
  const [cartItems, setCartItems] = useState([])
  const [selectedItems, setSelectedItems] = useState(new Set())
  const [isLoading, setIsLoading] = useState(true)
  const [selectAll, setSelectAll] = useState(true)
  const [validationErrors, setValidationErrors] = useState([])
  const [isValidating, setIsValidating] = useState(false)

  // 使用 Cart Context
  const { cartData, removeFromCart, updateItemQuantity } = useCart()

  // API 呼叫函數
  const API_BASE_URL =
    process.env.NODE_ENV === 'production'
      ? 'https://your-api-domain.com'
      : 'http://localhost:3005'

  // 產生唯一的商品識別符
  const getUniqueItemKey = (item) => {
    return `${item.type}-${item.id}-${item.selectedDate || 'no-date'}-${item.specId || 'no-spec'}`
  }

  // 驗證購物車商品
  const validateCartItems = async (items) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/cart/validate-items`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ items }),
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      return await response.json()
    } catch (error) {
      console.error('驗證購物車商品失敗:', error)
      throw error
    }
  }

  // 轉換購物車格式給 API
  const convertCartItemsForAPI = (cartItems) => {
    return cartItems.map((item) => ({
      id: item.id,
      type: item.type || 'trip',
      quantity: item.quantity || 1,
      selectedDate: item.selectedDate || null,
      specId: item.specId || null,
    }))
  }

  // 合併前端資料與後端驗證結果
  const mergeValidatedItems = (originalItems, validatedItems) => {
    return validatedItems.map((validatedItem) => {
      const originalItem = originalItems.find(
        (item) => item.id === validatedItem.id
      )
      return {
        ...originalItem,
        ...validatedItem,
        price: validatedItem.currentPrice || originalItem.price,
        name: validatedItem.name || originalItem.name,
        availableStock: validatedItem.availableStock,
      }
    })
  }

  // 從 CartContext 載入購物車資料並驗證
  useEffect(() => {
    const loadAndValidateCart = async () => {
      try {
        // 直接使用 CartContext 的資料
        const items = cartData.items || []

        setCartItems(items)
        setSelectedItems(new Set(items.map((item) => getUniqueItemKey(item))))

        // 如果有商品，進行後端驗證
        if (items.length > 0) {
          setIsValidating(true)
          setValidationErrors([])

          try {
            const apiItems = convertCartItemsForAPI(items)
            const validationResult = await validateCartItems(apiItems)

            if (validationResult.status === 'success') {
              const { validItems, invalidItems } = validationResult.data

              if (validItems.length > 0) {
                // 合併驗證後的資料
                const mergedItems = mergeValidatedItems(items, validItems)
                setCartItems(mergedItems)
                // 注意：這裡不需要直接更新 localStorage，
                // 因為現在由 CartContext 管理
              }

              if (invalidItems.length > 0) {
                setValidationErrors(invalidItems)
                // 從選擇列表中移除無效商品
                const validKeys = validItems.map((item) =>
                  getUniqueItemKey(item)
                )
                setSelectedItems(new Set(validKeys))
              }
            }
          } catch (error) {
            console.error('驗證失敗:', error)
            setValidationErrors([
              {
                error: '無法連接到服務器，請檢查網路連線',
                item: null,
              },
            ])
          } finally {
            setIsValidating(false)
          }
        }
      } catch (error) {
        console.error('載入購物車失敗:', error)
      } finally {
        setIsLoading(false)
      }
    }

    loadAndValidateCart()
  }, [cartData])

  // 更新購物車數量
  const updateQuantity = (itemKey, newQuantity) => {
    // 使用 CartContext 更新數量
    updateItemQuantity(itemKey, newQuantity)

    // 更新本地狀態
    const updatedItems = cartItems.map((item) =>
      getUniqueItemKey(item) === itemKey
        ? { ...item, quantity: newQuantity }
        : item
    )
    setCartItems(updatedItems)
  }

  // 移除單一商品
  const removeItem = (itemKey) => {
    // 使用 CartContext 移除商品
    removeFromCart(itemKey)

    // 更新本地狀態
    const updatedItems = cartItems.filter(
      (item) => getUniqueItemKey(item) !== itemKey
    )
    setCartItems(updatedItems)
    setSelectedItems((prev) => {
      const newSet = new Set(prev)
      newSet.delete(itemKey)
      return newSet
    })

    // 清除該商品的驗證錯誤
    setValidationErrors((prev) =>
      prev.filter(
        (error) => !error.item || getUniqueItemKey(error.item) !== itemKey
      )
    )
  }

  // 切換商品選取狀態
  const toggleItemSelect = (itemKey, isSelected) => {
    setSelectedItems((prev) => {
      const newSet = new Set(prev)
      if (isSelected) {
        newSet.add(itemKey)
        // 檢查是否所有商品都被選中
        if (newSet.size === cartItems.length) {
          setSelectAll(true)
        }
      } else {
        newSet.delete(itemKey)
        setSelectAll(false)
      }
      return newSet
    })
  }

  // 全選/取消全選
  const toggleSelectAll = (isSelectAll) => {
    setSelectAll(isSelectAll)
    if (isSelectAll) {
      setSelectedItems(new Set(cartItems.map((item) => getUniqueItemKey(item))))
    } else {
      setSelectedItems(new Set())
    }
  }

  // 刪除已選項目
  const removeSelectedItems = () => {
    // 使用 CartContext 移除選中的商品
    selectedItems.forEach((itemKey) => {
      removeFromCart(itemKey)
    })

    // 更新本地狀態
    const updatedItems = cartItems.filter(
      (item) => !selectedItems.has(getUniqueItemKey(item))
    )
    setCartItems(updatedItems)
    setSelectedItems(new Set())
    setSelectAll(false)
  }

  // 計算選中商品的總金額
  const calculateSelectedTotal = () => {
    return cartItems
      .filter((item) => selectedItems.has(getUniqueItemKey(item)))
      .reduce((total, item) => total + item.price * item.quantity, 0)
  }

  // 前往結帳
  const handleCheckout = async () => {
    if (selectedItems.size === 0) {
      alert('請選擇要結帳的商品')
      return
    }

    // 檢查是否有驗證錯誤
    const selectedErrors = validationErrors.filter(
      (error) => error.item && selectedItems.has(getUniqueItemKey(error.item))
    )

    if (selectedErrors.length > 0) {
      alert('購物車中有無效商品，請先移除後再結帳')
      return
    }

    // 結帳前再次驗證選中的商品
    const selectedCartItems = cartItems.filter((item) =>
      selectedItems.has(getUniqueItemKey(item))
    )

    try {
      setIsValidating(true)
      const apiItems = convertCartItemsForAPI(selectedCartItems)
      const validationResult = await validateCartItems(apiItems)

      if (
        validationResult.status === 'success' &&
        validationResult.data.invalidItems.length === 0
      ) {
        // 將選中的商品資訊存到 sessionStorage
        const checkoutData = {
          items: selectedCartItems,
          total: calculateSelectedTotal(),
          discount: 0,
          couponCode: null,
        }
        sessionStorage.setItem('checkoutData', JSON.stringify(checkoutData))

        // 導向結帳頁面
        window.location.href = '/cart/checkout'
      } else {
        alert('部分商品已無法購買，請重新整理購物車')
        // 重新載入頁面以更新商品狀態
        window.location.reload()
      }
    } catch (error) {
      console.error('結帳前驗證失敗:', error)
      alert('網路連線異常，請稍後再試')
    } finally {
      setIsValidating(false)
    }
  }

  if (isLoading) {
    return (
      <>
        <Header variant="dark" />
        <Container className={styles.loadingContainer}>
          <div className="text-center">
            <div className="spinner-border text-primary" role="status">
              <span className={styles.loadingText}>載入中...</span>
            </div>
          </div>
        </Container>
      </>
    )
  }

  return (
    <>
      <Header variant="dark" />
      {/* 進度條 */}
      <CartProgress currentStep={1} />

      <Container className={styles.cartPageContainer}>
        {/* 顯示驗證錯誤 */}
        {validationErrors.length > 0 && (
          <Row className="mb-3">
            <Col>
              <Alert variant="warning">
                <Alert.Heading>購物車商品異常</Alert.Heading>
                <ul className="mb-0">
                  {validationErrors.map((error, index) => (
                    <li key={index}>
                      {error.item
                        ? `${error.item.name || `商品 ID: ${error.item.id}`}: `
                        : ''}
                      {error.error}
                    </li>
                  ))}
                </ul>
              </Alert>
            </Col>
          </Row>
        )}

        {/* 顯示驗證中狀態 */}
        {/* {isValidating && (
          <Row className="mb-3">
            <Col>
              <Alert variant="info">
                <div className="d-flex align-items-center">
                  <div
                    className="spinner-border spinner-border-sm me-2"
                    role="status"
                  >
                    <span className="visually-hidden">Loading...</span>
                  </div>
                  正在驗證商品資訊...
                </div>
              </Alert>
            </Col>
          </Row>
        )} */}

        {cartItems.length === 0 ? (
          <EmptyCart />
        ) : (
          /* 使用 CartContainer 組件 - 完整 Card 佈局 */
          <Row className="justify-content-center">
            <Col xs={12} sm={12} md={8} lg={10} xl={12}>
              <CartContainer
                cartItems={cartItems}
                selectedItems={selectedItems}
                selectAll={selectAll}
                onUpdateQuantity={updateQuantity}
                onRemoveItem={removeItem}
                onToggleItemSelect={toggleItemSelect}
                onToggleSelectAll={toggleSelectAll}
                onRemoveSelected={removeSelectedItems}
                onCheckout={handleCheckout}
                calculateSelectedTotal={calculateSelectedTotal}
              />
            </Col>
          </Row>
        )}
      </Container>
    </>
  )
}
