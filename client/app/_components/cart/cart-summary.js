'use client'

import { Card, Button, Form, InputGroup, Alert } from 'react-bootstrap'
import { useState } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faTag,
  faCreditCard,
  faArrowRight,
} from '@fortawesome/free-solid-svg-icons'

export default function CartSummary({ items = [], total = 0, onCheckout }) {
  const [couponCode, setCouponCode] = useState('')
  const [couponDiscount, setCouponDiscount] = useState(0)
  const [couponError, setCouponError] = useState('')
  const [isApplyingCoupon, setIsApplyingCoupon] = useState(false)

  // 計算商品總數
  const totalItems = items.reduce((sum, item) => sum + (item.quantity || 1), 0)

  // 優惠券折扣金額
  const discountAmount = Math.round((total * couponDiscount) / 100)

  // 最終金額
  const finalAmount = total - discountAmount

  // 套用優惠券
  const applyCoupon = async () => {
    if (!couponCode.trim()) {
      setCouponError('請輸入優惠券代碼')
      return
    }

    setIsApplyingCoupon(true)
    setCouponError('')

    try {
      // 這裡會調用 API 驗證優惠券
      // const response = await fetch('/api/coupons/validate', {
      //   method: 'POST',
      //   body: JSON.stringify({ code: couponCode, total })
      // });

      // 模擬 API 調用
      await new Promise((resolve) => setTimeout(resolve, 1000))

      // 模擬優惠券驗證邏輯
      if (couponCode.toLowerCase() === 'welcome10') {
        setCouponDiscount(10)
        setCouponError('')
      } else if (couponCode.toLowerCase() === 'vip20') {
        setCouponDiscount(20)
        setCouponError('')
      } else {
        setCouponError('優惠券代碼無效或已過期')
        setCouponDiscount(0)
      }
    } catch (error) {
      setCouponError('驗證優惠券時發生錯誤，請稍後再試')
      setCouponDiscount(0)
    } finally {
      setIsApplyingCoupon(false)
    }
  }

  // 移除優惠券
  const removeCoupon = () => {
    setCouponCode('')
    setCouponDiscount(0)
    setCouponError('')
  }

  return (
    <Card className="shadow-sm">
      <Card.Header className="bg-light">
        <h5 className="mb-0">
          <FontAwesomeIcon icon={faCreditCard} className="me-2" />
          訂單摘要
        </h5>
      </Card.Header>

      <Card.Body>
        {/* 商品統計 */}
        <div className="d-flex justify-content-between align-items-center mb-3">
          <span>商品數量</span>
          <span className="fw-bold">{totalItems} 項</span>
        </div>

        <div className="d-flex justify-content-between align-items-center mb-3">
          <span>小計</span>
          <span>NT$ {total.toLocaleString()}</span>
        </div>

        <hr />

        {/* 優惠券區域 */}
        <div className="mb-3">
          <div className="d-flex align-items-center mb-2">
            <FontAwesomeIcon icon={faTag} className="me-2 text-warning" />
            <span className="fw-medium">優惠券</span>
          </div>

          {couponDiscount > 0 ? (
            // 已套用優惠券
            <Alert variant="success" className="py-2">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <small className="fw-bold">{couponCode}</small>
                  <div className="text-success small">
                    已節省 NT$ {discountAmount.toLocaleString()}
                  </div>
                </div>
                <Button
                  variant="outline-danger"
                  size="sm"
                  onClick={removeCoupon}
                >
                  移除
                </Button>
              </div>
            </Alert>
          ) : (
            // 輸入優惠券
            <div>
              <InputGroup className="mb-2">
                <Form.Control
                  placeholder="輸入優惠券代碼"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && applyCoupon()}
                />
                <Button
                  variant="outline-primary"
                  onClick={applyCoupon}
                  disabled={isApplyingCoupon}
                >
                  {isApplyingCoupon ? '驗證中...' : '套用'}
                </Button>
              </InputGroup>

              {couponError && (
                <Alert variant="danger" className="py-1 small">
                  {couponError}
                </Alert>
              )}

              <small className="text-muted">試試看：WELCOME10、VIP20</small>
            </div>
          )}
        </div>

        <hr />

        {/* 折扣明細 */}
        {couponDiscount > 0 && (
          <div className="d-flex justify-content-between align-items-center mb-2 text-success">
            <span>優惠折扣</span>
            <span>- NT$ {discountAmount.toLocaleString()}</span>
          </div>
        )}

        {/* 總計 */}
        <div className="d-flex justify-content-between align-items-center mb-4">
          <span className="h5 mb-0">總計</span>
          <span className="h4 mb-0 text-danger fw-bold">
            NT$ {finalAmount.toLocaleString()}
          </span>
        </div>

        {/* 結帳按鈕 */}
        <div className="d-grid">
          <Button
            variant="warning"
            size="lg"
            onClick={() =>
              onCheckout &&
              onCheckout({
                total: finalAmount,
                discount: discountAmount,
                couponCode: couponDiscount > 0 ? couponCode : null,
              })
            }
            disabled={items.length === 0}
            className="fw-bold text-white"
          >
            前往結帳
            <FontAwesomeIcon icon={faArrowRight} className="ms-2" />
          </Button>
        </div>
      </Card.Body>
    </Card>
  )
}
