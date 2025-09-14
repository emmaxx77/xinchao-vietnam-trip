'use client'

import { Button } from 'react-bootstrap'
import styles from './order-summary.module.scss'

export default function OrderSummary({
  items,
  total,
  discountAmount = 0,
  selectedCoupon,
  onPayment,
  isPaymentReady = false,
  isCustomerComplete = false,
  isPaymentComplete = false,
  useEcpay = false,
}) {
  const finalAmount = total - discountAmount

  // // 測試用
  // console.log('📊 OrderSummary 資料:', {
  //   originalTotal: total,
  //   discountAmount,
  //   finalAmount,
  //   selectedCoupon,
  // })

  return (
    <div className={styles.summary}>
      <div className={styles.header}>
        <h5 className="mb-0">訂單摘要</h5>
      </div>

      <div className={styles.body}>
        <div className={styles.row}>
          <span>訂單金額(共{items.length}項商品)</span>
          <span>${total.toLocaleString()}</span>
        </div>

        {/* 優惠券折扣 */}
        {selectedCoupon && discountAmount > 0 && (
          <div className={styles.row}>
            <span className="text-success">
              優惠券折扣 ({selectedCoupon.name})
              <small className="d-block text-muted">
                {selectedCoupon.applicable_to === 1
                  ? '適用於行程商品'
                  : '適用於票券商品'}
              </small>
            </span>
            <span className="text-success">
              -${discountAmount.toLocaleString()}
            </span>
          </div>
        )}

        <div className={`${styles.row} ${styles.total}`}>
          <span>估算金額</span>
          <span className={styles.totalAmount}>
            NT${finalAmount.toLocaleString()}
          </span>
        </div>

        <hr />

        <div className={styles.disclaimer}>
          支付方式為 {useEcpay ? '綠界支付' : '信用卡/簽帳金融卡'}
          ，您可以重選付款方式。
        </div>

        {/* 進度提示 */}
        {!isPaymentReady && (
          <div className={styles.progressHint}>
            <p className="mb-2 text-muted small">完成以下步驟即可付款：</p>
            <div className="d-flex flex-column gap-1">
              <span
                className={`small ${isCustomerComplete ? 'text-success' : 'text-warning'}`}
              >
                {isCustomerComplete ? '✓' : '○'} 填寫聯絡資訊
              </span>
              <span
                className={`small ${isPaymentComplete ? 'text-success' : 'text-warning'}`}
              >
                {isPaymentComplete ? '✓' : '○'} 填寫付款資訊
              </span>
            </div>
          </div>
        )}

        <Button
          size="lg"
          variant={isPaymentReady ? 'primary' : 'secondary'}
          className={`w-100 ${styles.paymentBtn} ${!isPaymentReady ? styles.disabled : ''}`}
          onClick={isPaymentReady ? onPayment : undefined}
          disabled={!isPaymentReady}
        >
          {!isPaymentReady
            ? '請完成填寫資料'
            : useEcpay
              ? '前往綠界付款'
              : '確認付款'}
        </Button>
      </div>
    </div>
  )
}
