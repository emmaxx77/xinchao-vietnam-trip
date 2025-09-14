'use client'

import { Container, Row, Col, Button } from 'react-bootstrap'
import { useState, useEffect } from 'react'
import CartProgress from '@/app/_components/cart/cart-progress'
import CustomerInfoSection from './_components/customer-info-section'
import ProductSection from './_components/product-section'
import CouponSection from './_components/coupon-section'
import PaymentSection from './_components/payment-section'
import OrderSummary from './_components/order-summary'
import Header from '@/app/_components/header'
import CouponModal from './_components/coupon-modal'
import { useCart } from '@/hooks/use-cart'
import { useAuth } from '@/hooks/use-auth'

export default function CheckoutPage() {
  // 基本狀態
  const [checkoutData, setCheckoutData] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  // 使用 Cart Context 和 Auth Context
  const { cartData, clearCart } = useCart()
  const { user } = useAuth()

  // 客戶資料
  const [customerInfo, setCustomerInfo] = useState({
    name: '',
    phone: '',
    email: '',
  })

  // 優惠券狀態
  const [couponCode, setCouponCode] = useState('')
  const [showCoupon, setShowCoupon] = useState(false)
  const [selectedCoupon, setSelectedCoupon] = useState(null)
  const [discountAmount, setDiscountAmount] = useState(0)

  // 付款資料
  const [paymentInfo, setPaymentInfo] = useState({
    cardNumber: '',
    expiryMonth: '',
    expiryYear: '',
    cvv: '',
  })

  // 付款方式選擇
  const [useEcpay, setUseEcpay] = useState(false)

  // 各區域展開狀態
  const [sections, setSections] = useState({
    customer: true,
    product: { ticket: true, trip: true }, // 改為物件形式
    coupon: false,
    payment: false,
  })

  // 從 AuthContext 取得用戶 ID
  const userId = user?.id

  // 載入結帳資料 - 從 CartContext 取得
  useEffect(() => {
    if (cartData) {
      const checkoutData = {
        items: cartData.items || [],
        total: cartData.total || 0,
        discount: discountAmount || 0,
      }
      setCheckoutData(checkoutData)
      setIsLoading(false)
    }
  }, [cartData, discountAmount])

  // 載入選中的優惠券
  useEffect(() => {
    try {
      const savedCoupon = localStorage.getItem('selectedCoupon')
      if (savedCoupon) {
        const coupon = JSON.parse(savedCoupon)
        setSelectedCoupon(coupon)
        setCouponCode(coupon.code || '')

        // 計算折扣金額（使用新的驗證邏輯）
        if (cartData?.items && cartData.items.length > 0) {
          const validation = validateCouponApplicability(coupon, cartData.items)

          if (validation.isValid) {
            const discount = calculateDiscount(cartData.items, coupon)
            setDiscountAmount(discount)
          } else {
            alert(validation.reason)
            // 清除不適用的優惠券
            setSelectedCoupon(null)
            setCouponCode('')
            setDiscountAmount(0)
            localStorage.removeItem('selectedCoupon')
          }
        } else {
          setDiscountAmount(0)
        }
      } else {
        // 如果沒有選中優惠券，清空狀態
        setSelectedCoupon(null)
        setCouponCode('')
        setDiscountAmount(0)
      }
    } catch (e) {
      console.warn('讀取優惠券時發生錯誤:', e)
    }
  }, [cartData?.total, showCoupon]) // 當 showCoupon 變化時重新載入

  // 更新客戶資料
  const handleCustomerInfoChange = (field, value) => {
    setCustomerInfo((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  // 格式化信用卡號碼
  const formatCardNumber = (value) => {
    // 移除所有非數字字符
    const numericValue = value.replace(/\D/g, '')

    // 限制最多16位數字
    const limitedValue = numericValue.slice(0, 16)

    // 每4位加一個空格
    const formattedValue = limitedValue.replace(/(\d{4})(?=\d)/g, '$1 ')

    return formattedValue
  }

  // 更新付款資料
  const handlePaymentInfoChange = (field, value) => {
    let processedValue = value

    // 如果是信用卡號碼，進行格式化
    if (field === 'cardNumber') {
      processedValue = formatCardNumber(value)
    }

    setPaymentInfo((prev) => ({
      ...prev,
      [field]: processedValue,
    }))
  }

  // 檢查優惠券是否適用於購物車商品
  const validateCouponApplicability = (coupon, cartItems) => {
    if (!coupon || !cartItems || cartItems.length === 0) {
      return { isValid: false, reason: '無效的優惠券或購物車' }
    }

    const couponType = coupon.applicable_to // 1=僅行程, 2=僅票券
    const hasTrip = cartItems.some((item) => item.type === 'trip')
    const hasTicket = cartItems.some((item) => item.type === 'ticket')

    if (couponType === 1 && !hasTrip) {
      return {
        isValid: false,
        reason: '此優惠券僅適用於行程商品，您的購物車中沒有行程商品',
      }
    }

    if (couponType === 2 && !hasTicket) {
      return {
        isValid: false,
        reason: '此優惠券僅適用於票券商品，您的購物車中沒有票券商品',
      }
    }

    return { isValid: true }
  }

  // 計算適用商品的總金額
  const calculateApplicableTotal = (cartItems, couponType) => {
    if (couponType === 1) {
      // 僅行程：只計算 trip 商品的金額
      return cartItems
        .filter((item) => item.type === 'trip')
        .reduce((sum, item) => sum + item.price * item.quantity, 0)
    } else if (couponType === 2) {
      // 僅票券：只計算 ticket 商品的金額
      return cartItems
        .filter((item) => item.type === 'ticket')
        .reduce((sum, item) => sum + item.price * item.quantity, 0)
    }
    // 如果沒有特定類型限制，返回總金額
    return cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0)
  }

  // 計算折扣金額
  const calculateDiscount = (cartItems, coupon) => {
    if (!coupon || !cartItems) return 0

    // 檢查適用性
    const validation = validateCouponApplicability(coupon, cartItems)
    if (!validation.isValid) {
      return 0
    }

    // 計算適用商品的總金額
    const applicableTotal = calculateApplicableTotal(
      cartItems,
      coupon.applicable_to
    )

    if (coupon.discount_type === 'percentage') {
      // 百分比折扣：value = 0.8 代表8折，折扣金額 = 原價 * (1-0.8) = 原價 * 0.2
      const discountRate = 1 - coupon.value // 0.8折 → 0.2折扣率
      const discountAmount = Math.round(applicableTotal * discountRate)
      return discountAmount
    } else if (coupon.discount_type === 'fixed') {
      // 固定金額折扣：value = 100 代表折扣100元
      const discountAmount = Math.min(coupon.value, applicableTotal)
      return discountAmount
    }
    return 0
  }

  // 套用優惠券
  const applyCoupon = () => {
    if (!couponCode.trim()) {
      alert('請輸入優惠券代碼')
      return
    }

    // 如果已有選中的優惠券，先清除
    if (selectedCoupon) {
      setSelectedCoupon(null)
      setDiscountAmount(0)
      localStorage.removeItem('selectedCoupon')
    }

    // 這裡可以加入手動輸入優惠券代碼的驗證邏輯
    alert(
      '手動優惠券驗證功能尚未實作，請使用「使用優惠券折扣碼」按鈕選擇優惠券'
    )
  }

  // 清除優惠券
  const clearCoupon = () => {
    setSelectedCoupon(null)
    setCouponCode('')
    setDiscountAmount(0)
    localStorage.removeItem('selectedCoupon')
  }

  // 檢查客戶資料是否完整
  const isCustomerInfoComplete = () => {
    return (
      customerInfo.name.trim() &&
      customerInfo.phone.trim() &&
      customerInfo.email.trim()
    )
  }

  // 切換區域展開狀態
  const toggleSection = (section) => {
    if (typeof section === 'string' && section.includes('.')) {
      // 處理 product.ticket 或 product.trip 的情況
      const [mainSection, subSection] = section.split('.')
      setSections((prev) => ({
        ...prev,
        [mainSection]: {
          ...prev[mainSection],
          [subSection]: !prev[mainSection][subSection],
        },
      }))
    } else {
      setSections((prev) => ({
        ...prev,
        [section]: !prev[section],
      }))
    }
  }

  // 導航到下一區域
  const navigateToNext = (currentSection) => {
    const nextSections = {
      // customer: 'product',
      customer: 'coupon',
      product: 'coupon',
      coupon: 'payment',
    }

    const nextSection = nextSections[currentSection]
    if (nextSection) {
      setSections((prev) => ({
        ...prev,
        [currentSection]: false,
        [nextSection]: true,
      }))

      // 平滑滾動到下一區域
      setTimeout(() => {
        const element = document.querySelector(
          `[data-section="${nextSection}"]`
        )
        if (element) {
          element.scrollIntoView({
            behavior: 'smooth',
            block: 'center', // 改為 center，避免標題被遮擋
          })
        }
      }, 300)
    }
  }

  // 檢查付款資料是否完整
  const isPaymentInfoComplete = () => {
    if (useEcpay) {
      // 使用綠界支付時，不需要填寫信用卡資料
      return true
    } else {
      // 使用傳統信用卡付款時，需要完整填寫
      const cardNumberDigits = paymentInfo.cardNumber.replace(/\s/g, '') // 去除空格
      return (
        cardNumberDigits.length >= 13 && // 信用卡號碼至少13位
        cardNumberDigits.length <= 16 && // 最多16位
        /^\d+$/.test(cardNumberDigits) && // 只包含數字
        paymentInfo.expiryMonth &&
        paymentInfo.expiryYear &&
        paymentInfo.cvv.trim().length === 3 && // CVV必須是3位
        /^\d{3}$/.test(paymentInfo.cvv.trim()) // CVV只能是數字
      )
    }
  }

  // 處理繼續按鈕
  const handleContinue = (section) => {
    if (section === 'customer' && !isCustomerInfoComplete()) {
      alert('請填寫完整的聯絡資料')
      return
    }
    navigateToNext(section)
  }

  // 綠界支付處理
  const handleEcpayPayment = async () => {
    // 檢查登入狀態
    if (!userId) {
      alert('請先登入才能使用綠界支付')
      return
    }

    // 準備綠界支付資料
    const finalAmount = cartData.total - (discountAmount || 0)
    const paymentData = {
      totalAmount: Math.round(finalAmount), // 綠界不接受小數點，使用折扣後金額
      items: checkoutData.items.map((item) => ({
        name: item.name,
        price: item.price,
        quantity: item.quantity,
      })),
      customerInfo: {
        userId: userId, // 加入用戶 ID
        name: customerInfo.name,
        phone: customerInfo.phone,
        email: customerInfo.email,
      },
      orderData: {
        user_id: userId, // 從 localStorage 取得用戶 ID
        contact_name: customerInfo.name,
        contact_phone: customerInfo.phone,
        contact_email: customerInfo.email,
        items: checkoutData.items.map((item) => ({
          type: item.type,
          item_id: item.id,
          quantity: item.quantity,
          price: item.price,
          selected_date: item.selectedDate,
          spec_id: item.specId,
          specText: item.specText, // 加入規格文字
          name: item.name,
        })),
        total_amount: cartData.total,
        discount_amount: discountAmount || 0,
        final_amount: finalAmount,
        coupon_code: selectedCoupon?.code || couponCode || null,
        coupon_user_id: selectedCoupon?.user_coupon_id || null,
      },
    }

    // 呼叫後端綠界支付 API
    const response = await fetch('http://localhost:3005/api/payment/ecpay', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${localStorage.getItem('token')}`,
      },
      body: JSON.stringify(paymentData),
    })

    const result = await response.json()

    if (result.status === 'success') {
      // 先建立訂單（狀態為 pending）
      const orderResponse = await fetch('http://localhost:3005/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({
          ...paymentData.orderData,
          merchant_trade_no: result.data.merchantTradeNo,
        }),
      })

      // const orderResult = await orderResponse.json()

      // 建立隱藏表單，導向綠界付款頁面
      const form = document.createElement('form')
      form.method = 'POST'
      form.action = result.data.action
      form.style.display = 'none'

      // 加入所有綠界付款參數
      Object.entries(result.data.params).forEach(([key, value]) => {
        const input = document.createElement('input')
        input.name = key
        input.value = value.toString()
        form.appendChild(input)
      })

      document.body.appendChild(form)

      // 清空購物車和優惠券（在導向付款前）
      clearCart()
      localStorage.removeItem('selectedCoupon')

      // 自動提交表單，導向綠界付款頁面
      form.submit()
    } else {
      throw new Error(result.message || '建立綠界支付失敗')
    }
  }

  // 傳統模擬付款處理
  const handleTraditionalPayment = async () => {
    // 計算最終金額
    const finalAmount = cartData.total - (discountAmount || 0)

    // 整理訂單資料
    const orderData = {
      user_id: userId,
      contact_name: customerInfo.name,
      contact_phone: customerInfo.phone,
      contact_email: customerInfo.email,
      items: checkoutData.items.map((item) => ({
        type: item.type,
        item_id: item.id,
        quantity: item.quantity,
        price: item.price,
        selected_date: item.selectedDate,
        spec_id: item.specId,
        specText: item.specText, // 加入規格文字
        name: item.name,
      })),
      total_amount: cartData.total,
      discount_amount: discountAmount || 0,
      final_amount: finalAmount,
      coupon_code: selectedCoupon?.code || couponCode || null,
      coupon_user_id: selectedCoupon?.user_coupon_id || null,
      merchant_trade_no: `SIM${Date.now()}`, // 模擬交易編號
    }

    // 模擬 API 延遲
    await new Promise((resolve) => setTimeout(resolve, 2000))

    // 建立訂單
    const orderResponse = await fetch('http://localhost:3005/api/orders', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${localStorage.getItem('token')}`,
      },
      body: JSON.stringify(orderData),
    })

    const orderResult = await orderResponse.json()

    if (orderResult.status === 'success') {
      // 模擬付款成功，直接更新訂單狀態
      await fetch(
        `http://localhost:3005/api/orders/${orderResult.data.id}/status`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            status: 'paid',
            payment_info: {
              payment_method: 'credit_card',
              payment_date: new Date().toISOString(),
            },
          }),
        }
      )

      // 清空購物車和優惠券
      clearCart()
      localStorage.removeItem('selectedCoupon')

      // 跳轉到成功頁面
      window.location.href = `/cart/checkout/success?orderId=${orderResult.data.id}`
    } else {
      throw new Error(orderResult.message || '訂單建立失敗')
    }
  }

  // 處理付款按鈕點擊事件
  const handlePayment = async () => {
    // 第一步：驗證客戶聯絡資料是否完整
    if (!isCustomerInfoComplete()) {
      alert('請填寫完整的聯絡資料')
      return
    }

    // 第二步：驗證付款資料是否完整
    if (!isPaymentInfoComplete()) {
      alert('請填寫完整的付款資料')
      return
    }

    // 第三步：設定載入狀態，顯示處理中動畫
    setIsLoading(true)

    try {
      if (useEcpay) {
        // 使用綠界支付
        await handleEcpayPayment()
      } else {
        // 使用傳統模擬付款
        await handleTraditionalPayment()
      }
    } catch (error) {
      alert(`付款處理失敗：${error.message}`)
      setIsLoading(false)
    }
  }

  // 載入中
  if (isLoading) {
    return (
      <Container className="py-5">
        <div className="text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">載入中...</span>
          </div>
        </div>
      </Container>
    )
  }

  // 沒有結帳資料
  if (!checkoutData) {
    return (
      <Container className="py-5">
        <div className="text-center">
          <h3>沒有找到結帳資料</h3>
          <Button variant="primary" href="/cart">
            回到購物車
          </Button>
        </div>
      </Container>
    )
  }

  return (
    <>
      <Header variant="dark" />
      {/* 進度條 */}
      <CartProgress currentStep={2} />

      <Container
        className="py-4"
        style={{ backgroundColor: 'var(--background-main)' }}
      >
        <Row>
          {/* 左側：填寫資料區域 */}
          <Col lg={8} className="mb-4">
            {/* 客戶資料區域 */}
            <CustomerInfoSection
              customerInfo={customerInfo}
              onCustomerInfoChange={handleCustomerInfoChange}
              isExpanded={sections.customer}
              onToggle={() => toggleSection('customer')}
              onContinue={() => handleContinue('customer')}
              isComplete={isCustomerInfoComplete()}
            />

            {/* 商品詳情區域 */}
            <ProductSection
              items={checkoutData.items}
              isExpanded={sections.product}
              onToggle={toggleSection}
            />

            {/* 優惠券區域 */}
            <CouponSection
              couponCode={couponCode}
              onCouponCodeChange={setCouponCode}
              isExpanded={sections.coupon}
              onToggle={() => toggleSection('coupon')}
              onApplyCoupon={applyCoupon}
              onContinue={() => handleContinue('coupon')}
              selectedCoupon={selectedCoupon}
              discountAmount={discountAmount}
              onClearCoupon={clearCoupon}
              showCoupon={showCoupon}
              onShowCouponChange={setShowCoupon}
            />

            {/* 付款方式區域 */}
            <PaymentSection
              paymentInfo={paymentInfo}
              onPaymentInfoChange={handlePaymentInfoChange}
              isExpanded={sections.payment}
              onToggle={() => toggleSection('payment')}
              onPayment={handlePayment}
              useEcpay={useEcpay}
              onUseEcpayChange={setUseEcpay}
            />
          </Col>

          {/* 右側：訂單摘要 */}
          <Col lg={4}>
            <OrderSummary
              items={checkoutData.items}
              total={cartData.total}
              discountAmount={discountAmount}
              selectedCoupon={selectedCoupon}
              onPayment={handlePayment}
              isPaymentReady={
                isCustomerInfoComplete() && isPaymentInfoComplete()
              }
              isCustomerComplete={isCustomerInfoComplete()}
              isPaymentComplete={isPaymentInfoComplete()}
              useEcpay={useEcpay}
            />
          </Col>
        </Row>
      </Container>
      {/* Modal 放頁面底部；內部沒有關閉鍵 */}
      {showCoupon && userId && (
        <CouponModal
          key={userId}
          show={showCoupon}
          onHide={() => setShowCoupon(false)}
          userId={userId}
          onApply={applyCoupon}
        />
      )}
    </>
  )
}
