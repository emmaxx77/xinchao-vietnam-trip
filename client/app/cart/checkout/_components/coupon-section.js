'use client'

import { useState } from 'react'
import { Card, Form, Button, Row, Col } from 'react-bootstrap'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faChevronDown,
  faChevronRight,
} from '@fortawesome/free-solid-svg-icons'
import CouponModal from './coupon-modal'
import styles from './coupon-section.module.scss'

export default function CouponSection({
  couponCode,
  onCouponCodeChange,
  isExpanded,
  onToggle,
  onApplyCoupon,
  onContinue,
}) {
  const [showCouponModal, setShowCouponModal] = useState(false)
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
          <Button
            variant="success"
            className={`mb-3 d-flex align-items-center ${styles.couponBtn}`}
            onClick={() => setShowCouponModal(true)}
          >
            使用優惠券折扣碼
          </Button>

          <CouponModal
            show={showCouponModal}
            onHide={() => setShowCouponModal(false)}
            code={couponCode}
            onCodeChange={onCouponCodeChange}
            onApply={onApplyCoupon}
          />

          <Row>
            <Col md={8}>
              <Form.Control
                type="text"
                placeholder="請輸入優惠券代碼"
                value={couponCode}
                onChange={(e) => onCouponCodeChange(e.target.value)}
                className={styles.input}
              />
            </Col>
            <Col md={4}>
              <Button
                variant="outline-primary"
                onClick={onApplyCoupon}
                className={`w-100 ${styles.applyBtn}`}
              >
                套用
              </Button>
            </Col>
          </Row>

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
