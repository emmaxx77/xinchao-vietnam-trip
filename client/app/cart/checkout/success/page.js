'use client'

import { Container, Row, Col, Button } from 'react-bootstrap'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faCheckCircle } from '@fortawesome/free-solid-svg-icons'
import { useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import Header from '@/app/_components/header'
import CartProgress from '@/app/_components/cart/cart-progress'

export default function CheckoutSuccessPage() {
  const [orderData, setOrderData] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const searchParams = useSearchParams()
  const orderId = searchParams.get('orderId')
  const merchantTradeNo = searchParams.get('MerchantTradeNo')

  useEffect(() => {
    // 如果沒有 orderId 和 merchantTradeNo，顯示錯誤狀態
    if (!orderId && !merchantTradeNo) {
      setOrderData(null)
      setIsLoading(false)
      return
    }

    // 從 API 獲取真實訂單資料
    const fetchOrderData = async () => {
      try {
        let response

        // 如果 orderId 是 processing_ 開頭，表示需要先建立訂單
        if (orderId && orderId.startsWith('processing_')) {
          const actualMerchantTradeNo = orderId.replace('processing_', '')

          // 從 sessionStorage 取得訂單資料
          const storedOrderData = sessionStorage.getItem(
            `orderData_${actualMerchantTradeNo}`
          )

          if (storedOrderData) {
            try {
              const orderDataForCreation = JSON.parse(storedOrderData)
              console.log(
                '從 sessionStorage 取得訂單資料:',
                orderDataForCreation
              )

              // 呼叫後端建立訂單
              const createResponse = await fetch(
                'http://localhost:3005/api/orders',
                {
                  method: 'POST',
                  headers: {
                    'Content-Type': 'application/json',
                  },
                  body: JSON.stringify(orderDataForCreation),
                }
              )

              const createResult = await createResponse.json()

              if (createResult.status === 'success') {
                console.log('訂單建立成功:', createResult.data)
                setOrderData(createResult.data)

                // 清理 sessionStorage
                sessionStorage.removeItem(`orderData_${actualMerchantTradeNo}`)
                return
              } else {
                console.error('建立訂單失敗:', createResult.message)
              }
            } catch (parseError) {
              console.error('解析 sessionStorage 資料失敗:', parseError)
            }
          }

          // 如果建立訂單失敗，嘗試查詢現有訂單
          response = await fetch(
            `http://localhost:3005/api/orders/merchant/${actualMerchantTradeNo}`
          )
        }
        // 優先使用 orderId，如果沒有則使用 merchantTradeNo
        else if (orderId && !orderId.startsWith('processing_')) {
          response = await fetch(`http://localhost:3005/api/orders/${orderId}`)
        } else if (merchantTradeNo) {
          response = await fetch(
            `http://localhost:3005/api/orders/merchant/${merchantTradeNo}`
          )
        } else {
          throw new Error('沒有提供 orderId 或 merchantTradeNo')
        }

        if (response) {
          const result = await response.json()

          if (result.status === 'success') {
            setOrderData(result.data)
          } else {
            console.error('獲取訂單資料失敗:', result.message)
            setOrderData(null)
          }
        }
      } catch (error) {
        console.error('API 請求失敗:', error)
        setOrderData(null)
      } finally {
        setIsLoading(false)
      }
    }

    fetchOrderData()
  }, [orderId, merchantTradeNo])

  // 載入中的畫面顯示
  if (isLoading) {
    return (
      <>
        <Header variant="dark" />
        <CartProgress currentStep={3} />
        <Container className="py-5">
          <div className="text-center">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">載入中...</span>
            </div>
            <p className="mt-3">正在載入訂單資料...</p>
          </div>
        </Container>
      </>
    )
  }

  // 如果沒有訂單資料，顯示錯誤頁面
  if (!orderData) {
    return (
      <>
        <Header variant="dark" />
        <CartProgress currentStep={3} />
        <Container className="py-5">
          <Row className="justify-content-center">
            <Col md={8}>
              <div className="text-center py-5">
                <h3 className="mb-3" style={{ color: 'var(--danger-500)' }}>
                  找不到訂單資料
                </h3>
                <p className="mb-4" style={{ color: 'var(--primary-700)' }}>
                  很抱歉，無法載入您的訂單資訊。請稍後再試或聯繫客服。
                </p>
                <Button
                  variant="primary"
                  size="lg"
                  href="/"
                  style={{ borderRadius: '25px', padding: '0.75rem 2rem' }}
                >
                  返回首頁
                </Button>
              </div>
            </Col>
          </Row>
        </Container>
      </>
    )
  }

  // 格式化日期顯示
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('zh-TW', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  return (
    <>
      <Header variant="dark" />

      {/* 進度條 - 顯示第3步驟完成狀態 */}
      <CartProgress currentStep={3} />

      <Container
        className="py-5"
        style={{
          backgroundColor: 'var(--background-main)',
        }}
      >
        <Row className="justify-content-center">
          <Col md={12}>
            <div
              className="text-center py-5"
              style={{
                backgroundColor: 'var(--info-50)',
                borderRadius: '10px',
                boxShadow: '0 0.125rem 0.25rem rgba(0, 0, 0, 0.075)',
              }}
            >
              {/* 成功圖示：橘色圓形背景 + 白色勾勾 */}
              <div className="d-inline-flex align-items-center justify-content-center mb-4">
                <FontAwesomeIcon
                  icon={faCheckCircle}
                  size="4x"
                  style={{ color: 'var(--warning-500)' }}
                />
              </div>

              {/* 成功標題：訂單已成功建立 */}
              <h2
                className="mb-4"
                style={{
                  color: 'var(--primary-900)',
                  fontWeight: 'bold',
                }}
              >
                訂單已成功建立！
              </h2>

              {/* 訂單資訊區塊 */}
              <div className="mb-4" style={{ color: 'var(--primary-700)' }}>
                <div className="mb-3">
                  <strong>訂單編號：</strong>
                  {orderData.order_number}
                </div>
                <div className="mb-3">
                  <strong>聯絡人：</strong>
                  {orderData.contact_name}
                </div>
                <div className="mb-3">
                  <strong>聯絡信箱：</strong>
                  {orderData.contact_email}
                </div>
                {/* 價格資訊區塊 */}
                <div className="mb-3">
                  <strong>訂單金額：</strong>NT${' '}
                  {Math.round(orderData.total_amount)?.toLocaleString()}
                </div>
                {orderData.discount_amount > 0 && (
                  <div className="mb-3 text-success">
                    <strong>優惠券折扣：</strong>-NT${' '}
                    {Math.round(orderData.discount_amount)?.toLocaleString()}
                  </div>
                )}
                <div className="mb-3">
                  <strong>實付金額：</strong>NT${' '}
                  {Math.round(orderData.final_amount)?.toLocaleString()}
                </div>
                <div className="mb-3">
                  <strong>建立時間：</strong>
                  {formatDate(orderData.created_at)}
                </div>
              </div>

              {/* 感謝訊息區塊：多行感謝文字 */}
              <div className="mb-4" style={{ color: 'var(--primary-900)' }}>
                <p className="mb-2">感謝您的訂購！</p>
                <p className="mb-2">我們會盡快處理您的訂單。</p>
                <p className="mb-2">
                  如果您有任何問題，請隨時聯繫我們的客服團隊。
                </p>
                <p className="mb-4">祝您旅途愉快的一天！</p>
              </div>

              {/* 操作按鈕區：查看訂單 + 返回首頁 */}
              <div className="d-flex justify-content-center gap-3">
                {/* 查看訂單按鈕：橘色實心按鈕 */}
                <Button
                  variant="warning"
                  size="lg"
                  href="/member/orders"
                  style={{
                    backgroundColor: 'var(--warning-500)',
                    borderColor: 'var(--warning-500)',
                    color: 'white',
                    fontWeight: 'bold',
                    borderRadius: '25px',
                    padding: '0.75rem 2rem',
                  }}
                >
                  查看訂單
                </Button>

                {/* 返回首頁按鈕：綠色實心按鈕 */}
                <Button
                  variant="success"
                  size="lg"
                  href="/"
                  style={{
                    borderColor: 'var(--success-500)',
                    color: 'white',
                    fontWeight: 'bold',
                    borderRadius: '25px',
                    padding: '0.75rem 2rem',
                  }}
                >
                  返回首頁
                </Button>
              </div>
            </div>
          </Col>
        </Row>
      </Container>
    </>
  )
}
