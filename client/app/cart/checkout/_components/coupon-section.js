'use client'

import { Card, Button } from 'react-bootstrap'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faChevronDown,
  faChevronRight,
} from '@fortawesome/free-solid-svg-icons'
import styles from './coupon-section.module.scss'

export default function CouponSection({
  isExpanded,
  onToggle,
  onContinue,
  selectedCoupon,
  discountAmount = 0,
  onClearCoupon,
  onShowCouponChange,
}) {
  return (
    <Card className={styles.section} data-section="coupon">
      <Card.Header className={styles.header} onClick={onToggle}>
        <div className="d-flex align-items-center">
          <FontAwesomeIcon
            icon={isExpanded ? faChevronDown : faChevronRight}
            className={`me-2 ${styles.icon}`}
          />
          <h5 className="mb-0">使用優惠折扣碼</h5>
        </div>
      </Card.Header>

      {/* SVG分隔線 */}
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="100%"
        height="4"
        viewBox="0 0 1280 4"
        fill="none"
        className={styles.separator}
        preserveAspectRatio="none"
      >
        <path
          d="M2 2H1278"
          stroke="#AE431E"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>

      {isExpanded && (
        <Card.Body>
          {/* 顯示選中的優惠券 */}
          {selectedCoupon && (
            <div className="mb-3 p-3 border rounded bg-light">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="mb-1 text-success">✓ 已選擇優惠券</h6>
                  <p className="mb-1 fw-bold">{selectedCoupon.name}</p>
                  <p className="mb-1 text-muted small">
                    適用:{' '}
                    {selectedCoupon.applicable_to === 1
                      ? '僅行程商品'
                      : '僅票券商品'}
                  </p>
                  <p className="mb-0 text-muted small">
                    折扣:{' '}
                    {/* {selectedCoupon.discount_type === 'percentage'
                      ? `${selectedCoupon.value}%`
                      : `$${selectedCoupon.value}`} */}
                    {selectedCoupon.title}
                    {discountAmount > 0 &&
                      ` (省下 $${discountAmount.toLocaleString()})`}
                  </p>
                </div>
                <Button variant="warning" size="sm" onClick={onClearCoupon}>
                  移除
                </Button>
              </div>
            </div>
          )}

          <Button
            variant="success"
            className={`mb-3 d-flex align-items-center ${styles.couponBtn}`}
            onClick={() => onShowCouponChange(true)}
          >
            選擇優惠券
          </Button>

          <Button
            variant="warning"
            className={`mt-3 ${styles.continueBtn}`}
            onClick={onContinue}
          >
            繼續
          </Button>
        </Card.Body>
      )}
    </Card>
  )
}
